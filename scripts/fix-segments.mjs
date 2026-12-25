// Windows only: `next build` writes prefetch segments as folders (__next.a/b/__PAGE__.txt) while the
// client asks for dotted names (__next.a.b.__PAGE__.txt), so every prefetch would 404. Rename them.
import { readdirSync, renameSync, rmSync } from "node:fs";
import { join, relative, sep } from "node:path";

let moved = 0;
function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name === "_next") continue;
    const path = join(dir, e.name);
    if (!e.name.startsWith("__next.")) {
      walk(path);
      continue;
    }
    for (const f of readdirSync(path, { recursive: true, withFileTypes: true })) {
      if (!f.isFile()) continue;
      const file = join(f.parentPath, f.name);
      renameSync(file, join(dir, relative(dir, file).split(sep).join(".")));
      moved++;
    }
    rmSync(path, { recursive: true });
  }
}
walk("out");
console.log(`fix-segments: ${moved} files renamed`);
