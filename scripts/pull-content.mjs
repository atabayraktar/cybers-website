/**
 * Copies the live database's content into /content, so the pages made at build time are up to date and
 * the repository keeps a copy. Runs at the start of `npm run deploy`. No customer data is read.
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const query = (sql) =>
  JSON.parse(
    execFileSync(
      process.execPath,
      [
        "node_modules/wrangler/bin/wrangler.js",
        "d1",
        "execute",
        "DB",
        "--remote",
        "--json",
        "--command",
        sql,
      ],
      { encoding: "utf8", maxBuffer: 1 << 28 },
    ),
  )[0].results;
const save = (name, data) =>
  writeFileSync(`content/${name}.json`, `${JSON.stringify(data, null, 2)}\n`);

const products = query("SELECT price, stock, data FROM products ORDER BY created_at DESC, id").map(
  (r) => ({ ...JSON.parse(r.data), price: r.price, stock: r.stock, published: undefined }),
);
const parts = query("SELECT key, value FROM content");
if (!products.length || parts.length !== 3) throw new Error("The live database looks empty");
save("products", products);
for (const { key, value } of parts) save(key, JSON.parse(value));
console.log(`content: ${products.length} products from the live database`);
