/**
 * npm run db:restore                      lists the copies
 * npm run db:restore -- 2027-01-04        puts that copy into the local database, to look at it
 * npm run db:restore -- 2027-01-04 --remote   puts it into the live shop: later orders and members are lost
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const run = (...a) =>
  execFileSync(process.execPath, ["node_modules/wrangler/bin/wrangler.js", ...a], {
    encoding: "utf8",
    maxBuffer: 1e8,
    stdio: ["ignore", "pipe", "inherit"],
  });
const [day, where = "--local"] = process.argv.slice(2);
const store = ["--binding", "BACKUPS", "--remote"];
if (!day) {
  const out = run("kv", "key", "list", ...store);
  const list = JSON.parse(out.slice(out.indexOf("[")));
  console.log(list.map((k) => k.name.replace(".sql", "")).join("\n") || "no copies yet");
} else {
  const dir = mkdtempSync(join(tmpdir(), "cybers-"));
  try {
    const file = join(dir, "backup.sql");
    // copies from before this table existed do not empty it; the next check then goes by Shopier's stock
    const sql = run("kv", "key", "get", `${day}.sql`, ...store, "--text");
    writeFileSync(file, `DELETE FROM shopier;\n${sql}`);
    run("d1", "execute", "DB", where, "--yes", "--file", file);
    console.log(`${day} restored (${where.slice(2)})`);
  } finally {
    // it holds members' data
    rmSync(dir, { recursive: true });
  }
}
