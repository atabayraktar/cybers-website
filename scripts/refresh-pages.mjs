/** After a deploy: marks the pages made at build time as old, so changes saved meanwhile show up. */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const id = readFileSync(".next/BUILD_ID", "utf8").trim();
const now = Date.now();
execFileSync(
  process.execPath,
  [
    "node_modules/wrangler/bin/wrangler.js",
    "d1",
    "execute",
    "DB",
    "--remote",
    "--yes",
    "--command",
    `DELETE FROM revalidations WHERE tag NOT LIKE '${id}/%'; INSERT INTO revalidations (tag, revalidatedAt, stale) VALUES ('${id}/_N_T_/layout', ${now}, ${now})`,
  ],
  { stdio: ["ignore", "ignore", "inherit"] },
);
console.log("pages refreshed");
