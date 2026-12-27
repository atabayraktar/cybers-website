// Loaded before the Cloudflare build (see cf:* in package.json). On Windows, Node's fast fs.cpSync loses
// files when the path has letters like the "ü" in "Masaüstü". With a filter Node uses its other, correct
// copy code, so every call gets one.
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";

if (process.platform === "win32") {
  // for warm-files.mjs, which this build starts: enough threads to read many files side by side
  process.env.UV_THREADPOOL_SIZE ??= "48";
  const cpSync = fs.cpSync;
  fs.cpSync = (from, to, options = {}) => cpSync(from, to, { filter: () => true, ...options });
  syncBuiltinESMExports();
}
