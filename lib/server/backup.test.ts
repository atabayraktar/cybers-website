// @vitest-environment node
import { expect, it } from "vitest";
import { backup } from "./backup";
import { fakeEnv } from "./testEnv";

it("puts back exactly what was there", async () => {
  const { env } = fakeEnv();
  const run = (sql: string) => env.DB.prepare(sql).run();
  await run(
    "INSERT INTO users (id, email, name, password_hash, created_at) VALUES ('u', 'a@x.com', 'O''Ata; DROP', 'h', 1)",
  );
  await run("INSERT INTO sessions VALUES ('secret', 'u', 9)");
  await run(
    "INSERT INTO addresses VALUES ('a', 'u', 'Ata', '5', 'Ç', 'M', 'satır 1\nsatır 2', 1, 1)",
  );
  await run("INSERT INTO content VALUES ('site', '{\"a\":\"it''s\"}')");
  const kept = new Map<string, string>();
  const BACKUPS = { put: async (k: string, v: string) => void kept.set(k, v) } as never;
  const name = await backup({ DB: env.DB, BACKUPS }, new Date("2027-01-04T03:00:00Z"));
  expect(name).toBe("2027-01-04.sql");
  const sql = kept.get(name)!;
  expect(sql).not.toContain("secret");

  const all = async () =>
    Promise.all(
      ["users", "addresses", "content"].map(
        async (t) => (await env.DB.prepare(`SELECT * FROM ${t}`).all()).results,
      ),
    );
  const before = await all();
  await run("DELETE FROM users");
  await run("UPDATE content SET value = 'broken'");
  env.exec(sql);
  expect(await all()).toEqual(before);
});
