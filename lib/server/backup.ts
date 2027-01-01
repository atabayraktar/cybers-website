import type { D1Database, KVNamespace } from "@cloudflare/workers-types";

/** Parents first. Sign-in sessions, mailed codes and cache marks are left out: they are worthless later. */
const TABLES = ["users", "addresses", "products", "orders", "order_items", "content", "shopier"];
const DAYS = 60;

const value = (v: unknown) =>
  v === null ? "NULL" : typeof v === "number" ? String(v) : `'${String(v).replaceAll("'", "''")}'`;

/** The shop's data as SQL that puts it back exactly as it was (`npm run db:restore`). */
export async function dump(db: D1Database) {
  // one batch: all tables from the same moment
  const read = await db.batch<Record<string, unknown>>(
    TABLES.map((t) => db.prepare(`SELECT * FROM ${t}`)),
  );
  return [
    ...TABLES.toReversed().map((t) => `DELETE FROM ${t};`),
    ...read.flatMap(({ results }, i) =>
      results.map(
        (r) =>
          `INSERT INTO ${TABLES[i]} (${Object.keys(r).join(", ")}) VALUES (${Object.values(r).map(value).join(", ")});`,
      ),
    ),
  ].join("\n");
}

/** Runs every week (wrangler.jsonc, worker.mjs). The store is private and drops copies after 60 days. */
export async function backup(env: { DB: D1Database; BACKUPS: KVNamespace }, now = new Date()) {
  const name = `${now.toISOString().slice(0, 10)}.sql`;
  await env.BACKUPS.put(name, await dump(env.DB), { expirationTtl: DAYS * 86400 });
  return name;
}
