import { PASTELS, SURFACES } from "./palette";
import { computeTheme } from "./seed";

/**
 * Runs before first paint: picks a seed, writes the --c-* and --p-* vars on :root, stores dataset.seed.
 * The Cloudflare bundler wraps inner functions in its own __name helper, which the serialized copy
 * would miss in the browser, so the script brings its own.
 */
export const themeScript = `(function(){try{var __name=function(f){return f};var s=Math.floor(Math.random()*4294967295);var v=(${computeTheme.toString()})(s,${JSON.stringify(SURFACES)},${JSON.stringify(
  PASTELS.map(({ bg, on }) => ({ bg, on })),
)});var r=document.documentElement;for(var k in v)r.style.setProperty(k,v[k]);r.dataset.seed=String(s);}catch(e){}})();`;
