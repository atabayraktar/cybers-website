// The Cloudflare adapter reads every built page one after another. On Windows the first read of a new
// file takes about half a second (virus scan), minutes in total. Reading them side by side first makes it
// seconds. Changes nothing on disk. Also run on the finished files, which the upload reads the same way.
import { readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

if (process.platform === "win32") {
  const dirs =
    process.argv.length > 2 ? process.argv.slice(2) : [".next/standalone/.next", ".next/static"];
  const files = dirs
    .flatMap((dir) => readdirSync(dir, { recursive: true, withFileTypes: true }))
    .filter((e) => e.isFile())
    .map((e) => join(e.parentPath, e.name));
  const queue = files.values();
  await Promise.all(
    Array.from({ length: 48 }, async () => {
      for (const f of queue) await readFile(f);
    }),
  );
  console.log(`warm-files: ${files.length} files`);
}
