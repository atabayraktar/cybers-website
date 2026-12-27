/**
 * Copies content/*.json into the database: `npm run db:seed` (this computer) or
 * `npm run db:seed -- --remote`. For the first fill only: it overwrites prices, stock and texts.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const q = (v) => (typeof v === "string" ? `'${v.replaceAll("'", "''")}'` : Number(v));
const rows = ["products", "products-archive"].flatMap((f) =>
  JSON.parse(readFileSync(`content/${f}.json`, "utf8")),
);
const file = ".wrangler/seed.sql";
writeFileSync(
  file,
  rows
    .map(
      (p) =>
        `INSERT OR REPLACE INTO products VALUES (${[p.id, p.slug, p.price, p.stock, p.published, p.createdAt, JSON.stringify(p)].map(q).join(", ")});`,
    )
    .concat(
      ["categories", "events", "site"].map(
        (k) =>
          `INSERT OR REPLACE INTO content VALUES ('${k}', ${q(JSON.stringify(JSON.parse(readFileSync(`content/${k}.json`, "utf8"))))});`,
      ),
    )
    .join("\n"),
);
const where = process.argv.includes("--remote") ? "--remote" : "--local";
execFileSync(
  process.execPath,
  ["node_modules/wrangler/bin/wrangler.js", "d1", "execute", "DB", where, "--yes", "--file", file],
  { stdio: "inherit" },
);
console.log(`${rows.length} products`);
