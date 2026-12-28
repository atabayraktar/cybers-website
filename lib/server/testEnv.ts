import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import type { Env } from "./env";

// vite does not know node:sqlite yet, so it is loaded by hand
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite");

/** For tests: the few D1 calls the code uses, on an in-memory SQLite (D1 is SQLite too). */
export function fakeEnv() {
  const db = new DatabaseSync(":memory:");
  for (const f of readdirSync("migrations").sort())
    db.exec(readFileSync(`migrations/${f}`, "utf8"));
  const prepare = (sql: string) => {
    const make = (args: unknown[]) => {
      const run = () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } });
      return {
        bind: (...a: unknown[]) => make(a),
        first: async () => db.prepare(sql).get(...args) ?? null,
        all: async () => ({ results: db.prepare(sql).all(...args) }),
        run: async () => run(),
        // in a batch a SELECT gives its rows
        now: () => (/^\s*SELECT/i.test(sql) ? { results: db.prepare(sql).all(...args) } : run()),
      };
    };
    return make([]);
  };
  const mails: { to: string; subject: string; text: string; html: string }[] = [];
  const env = {
    DB: {
      prepare,
      // one transaction, like D1
      batch: async (l: { now: () => unknown }[]) => {
        db.exec("BEGIN");
        try {
          const done = l.map((s) => s.now());
          db.exec("COMMIT");
          return done;
        } catch (e) {
          db.exec("ROLLBACK");
          throw e;
        }
      },
    },
    EMAIL: { send: async (m: (typeof mails)[number]) => void mails.push(m) },
  } as unknown as Env;
  // several statements at once, for the backup test
  return { env: Object.assign(env, { exec: (sql: string) => void db.exec(sql) }), mails };
}
