import type { TriMesh } from "./tri";

/**
 * WebGL2 renderer for the hero ASCII scene, after donut-studio.com's technique:
 * 1. scene pass: real triangle meshes, depth-tested, lit per pixel (key + wrap diffuse, tight glaze
 *    highlight, back fill, cavity AO) into an offscreen target at SS x SS pixels per character cell;
 *    red = luminance, green = coverage;
 * 2. cell pass: one fragment per cell averages its SS x SS block (linear sample at the block centre),
 *    drops cells under 30 % coverage and quantises luminance (contrast, gamma) to a ramp level;
 * 3. the levels are read back and drawn as text by engine.ts (so colour, overlay and fonts stay in CSS).
 * Level 0 = empty cell, 1..levels = dark..bright.
 */
export type GLBody = { mesh: number; x: number; y: number; r: number; rot: Float32Array };
export type GLRenderer = {
  /** Renders the bodies into a cols x rows grid covering gridW x gridH CSS px. Rows top to bottom. */
  render(bodies: GLBody[], cols: number, rows: number, gridW: number, gridH: number): Uint8Array;
  destroy(): void;
};

const SS = 2;
const CONTRAST = 1.4;
const GAMMA = 0.8;
const COVER = 0.3;

const SCENE_VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNor;
layout(location=2) in float aAo;
uniform mat4 uVP; uniform mat3 uRot; uniform vec3 uT; uniform float uS;
out vec3 vN; out vec3 vW; out float vAo;
void main(){
  vec3 w = uRot * aPos * uS + uT;
  vW = w; vN = uRot * aNor; vAo = aAo;
  gl_Position = uVP * vec4(w, 1.0);
}`;

const SCENE_FS = `#version 300 es
precision highp float;
in vec3 vN; in vec3 vW; in float vAo;
uniform vec3 uCam;
out vec4 o;
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(uCam - vW);
  // two-sided: a face seen from behind (inside a cup past the rim) is lit as its visible side
  if (dot(N, V) < 0.0) N = -N;
  vec3 L = normalize(vec3(-0.55, 0.62, 0.78));
  float nl = dot(N, L);
  float diff = mix(max(nl, 0.0), max((nl + 0.3) / 1.3, 0.0), 0.25);
  float spec = pow(max(dot(N, normalize(L + V)), 0.0), 46.0);
  float fill = max(dot(N, normalize(vec3(0.75, -0.5, 0.35))), 0.0) * 0.14;
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.12;
  float lum = (0.1 + 0.8 * diff + fill + rim) * vAo + 0.6 * spec;
  o = vec4(clamp(lum, 0.0, 1.0), 1.0, 0.0, 1.0);
}`;

const FS_TRI_VS = `#version 300 es
void main(){
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const CELL_FS = `#version 300 es
precision highp float;
uniform sampler2D uScene; uniform vec2 uGrid; uniform float uLevels;
out vec4 o;
void main(){
  vec4 s = texture(uScene, gl_FragCoord.xy / uGrid);
  float c = s.g;
  float lum = c > 0.001 ? s.r / c : 0.0;
  float l = clamp((pow(lum, ${GAMMA.toFixed(2)}) - 0.5) * ${CONTRAST.toFixed(2)} + 0.5, 0.0, 1.0);
  float level = c < ${COVER.toFixed(2)} ? 0.0 : 1.0 + floor(l * (uLevels - 1.0) + 0.5);
  o = vec4(level / 255.0, 0.0, 0.0, 1.0);
}`;

/** Lets the page breathe between two pieces of setup work. */
const pause = (ms = 0) => new Promise<void>((r) => setTimeout(r, ms));
const MAX_POLLS = 200;

/** Starts compiling; asking for the result right away would freeze the page, so see `finish`. */
function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  return p;
}

/** Waits for the driver to compile in the background where it can tell us, then checks the result. */
async function finish(gl: WebGL2RenderingContext, programs: WebGLProgram[]) {
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  for (const p of programs) {
    for (let i = 0; ext && i < MAX_POLLS; i++) {
      if (gl.isContextLost() || gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) break;
      await pause(16);
    }
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "");
  }
}

/** Waits until the GPU has done everything sent so far, without blocking the page. */
async function settled(gl: WebGL2RenderingContext) {
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  if (!sync) return;
  for (let i = 0; i < MAX_POLLS && !gl.isContextLost(); i++) {
    await pause(16);
    if (gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED) break;
  }
  gl.deleteSync(sync);
}

/**
 * Setup runs in small steps with pauses, so opening the home page never freezes scrolling or taps.
 * `meshes` are builders, called one per step.
 */
export async function createGLRenderer(
  meshes: readonly (() => TriMesh)[],
  levels: number,
): Promise<GLRenderer | null> {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
  });
  if (!gl) return null;
  let scene: WebGLProgram, cell: WebGLProgram;
  try {
    scene = program(gl, SCENE_VS, SCENE_FS);
    cell = program(gl, FS_TRI_VS, CELL_FS);
    await finish(gl, [scene, cell]);
  } catch {
    return null;
  }
  const U = {
    vp: gl.getUniformLocation(scene, "uVP"),
    rot: gl.getUniformLocation(scene, "uRot"),
    t: gl.getUniformLocation(scene, "uT"),
    s: gl.getUniformLocation(scene, "uS"),
    cam: gl.getUniformLocation(scene, "uCam"),
    tex: gl.getUniformLocation(cell, "uScene"),
    grid: gl.getUniformLocation(cell, "uGrid"),
    levels: gl.getUniformLocation(cell, "uLevels"),
  };

  const upload = (m: TriMesh) => {
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    const attr = (loc: number, data: Float32Array, size: number) => {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    attr(0, m.pos, 3);
    attr(1, m.nor, 3);
    attr(2, m.ao, 1);
    const ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
    return { vao, count: m.idx.length };
  };
  const vaos: ReturnType<typeof upload>[] = [];
  for (const build of meshes) {
    await pause();
    vaos.push(upload(build()));
  }
  const empty = gl.createVertexArray();
  gl.bindVertexArray(null);

  const sceneFbo = gl.createFramebuffer();
  const cellFbo = gl.createFramebuffer();
  const depth = gl.createRenderbuffer();
  let sceneTex: WebGLTexture | null = null;
  let cellTex: WebGLTexture | null = null;
  let tw = 0,
    th = 0;
  let out = new Uint8Array(0);
  let px = new Uint8Array(0);

  const tex = (w: number, h: number, filter: number) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    return t;
  };

  const alloc = (cols: number, rows: number) => {
    if (cols === tw && rows === th) return;
    tw = cols;
    th = rows;
    if (sceneTex) gl.deleteTexture(sceneTex);
    if (cellTex) gl.deleteTexture(cellTex);
    sceneTex = tex(cols * SS, rows * SS, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTex, 0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, cols * SS, rows * SS);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    cellTex = tex(cols, rows, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, cellFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cellTex, 0);
    px = new Uint8Array(cols * rows * 4);
    out = new Uint8Array(cols * rows);
  };

  // perspective camera centred on the grid, looking down -z; the z = 0 plane maps 1:1 to CSS px
  const FOV = (30 * Math.PI) / 180;
  const vp = new Float32Array(16);
  const camera = (w: number, h: number) => {
    const D = h / 2 / Math.tan(FOV / 2);
    const near = D * 0.4,
      far = D * 1.8;
    const f = 1 / Math.tan(FOV / 2),
      aspect = w / h;
    // projection * view(translate 0,0,-D), column-major
    vp.fill(0);
    vp[0] = f / aspect;
    vp[5] = f;
    vp[10] = (far + near) / (near - far);
    vp[11] = -1;
    vp[14] = (2 * far * near) / (near - far) + -D * vp[10];
    vp[15] = D;
    return D;
  };

  const draw = (bodies: GLBody[], cols: number, rows: number, gridW: number, gridH: number) => {
    alloc(cols, rows);
    const D = camera(gridW, gridH);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFbo);
    gl.viewport(0, 0, cols * SS, rows * SS);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(scene);
    gl.uniformMatrix4fv(U.vp, false, vp);
    gl.uniform3f(U.cam, 0, 0, D);
    for (const b of bodies) {
      const m = vaos[b.mesh];
      if (!m) continue;
      gl.uniformMatrix3fv(U.rot, false, b.rot);
      gl.uniform3f(U.t, b.x - gridW / 2, gridH / 2 - b.y, 0);
      gl.uniform1f(U.s, b.r);
      gl.bindVertexArray(m.vao);
      gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0);
    }
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, cellFbo);
    gl.viewport(0, 0, cols, rows);
    gl.useProgram(cell);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sceneTex);
    gl.uniform1i(U.tex, 0);
    gl.uniform2f(U.grid, cols, rows);
    gl.uniform1f(U.levels, levels);
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // the first draw makes the driver build its pipelines: do a tiny one now and wait for it in the background
  const rot = rotation(new Float32Array(9), 0, 0, 0);
  draw([{ mesh: 0, x: 8, y: 8, r: 4, rot }], 16, 16, 16, 16);
  await settled(gl);

  return {
    render(bodies, cols, rows, gridW, gridH) {
      draw(bodies, cols, rows, gridW, gridH);
      gl.readPixels(0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, px);
      // GL rows run bottom-up
      for (let y = 0; y < rows; y++) {
        const src = (rows - 1 - y) * cols * 4,
          dst = y * cols;
        for (let x = 0; x < cols; x++) out[dst + x] = px[src + x * 4];
      }
      return out;
    },
    destroy() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/** Rotation matrix (column-major mat3): spin `yaw` about the model's up axis, tip `pitch` toward the
 * viewer (top comes forward), then `roll` in the picture plane. */
export function rotation(out: Float32Array, pitch: number, roll: number, yaw: number) {
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch),
    cr = Math.cos(roll),
    sr = Math.sin(roll);
  // Ry(yaw)
  const a = [cy, 0, -sy, 0, 1, 0, sy, 0, cy];
  // Rx(pitch): y' = y cos - z sin, z' = y sin + z cos  (+y tips toward +z, the camera)
  const bx = [1, 0, 0, 0, cp, sp, 0, -sp, cp];
  // Rz(roll)
  const c = [cr, sr, 0, -sr, cr, 0, 0, 0, 1];
  const mul = (m: number[], n: number[]) => {
    const r = new Array(9).fill(0);
    for (let col = 0; col < 3; col++)
      for (let row = 0; row < 3; row++)
        for (let k = 0; k < 3; k++) r[col * 3 + row] += m[k * 3 + row] * n[col * 3 + k];
    return r;
  };
  const r = mul(c, mul(bx, a));
  for (let k = 0; k < 9; k++) out[k] = r[k];
  return out;
}
