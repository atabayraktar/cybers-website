// @vitest-environment node
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as account from "./account";

// vite does not know node:sqlite yet, so it is loaded by hand
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite");

/** The few D1 calls the code uses, on an in-memory SQLite (D1 is SQLite too). */
function fakeEnv() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync("migrations/0001_account.sql", "utf8"));
  const prepare = (sql: string) => {
    const make = (args: unknown[]) => ({
      bind: (...a: unknown[]) => make(a),
      first: async () => db.prepare(sql).get(...args) ?? null,
      all: async () => ({ results: db.prepare(sql).all(...args) }),
      run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
    });
    return make([]);
  };
  const mails: { to: string; subject: string; text: string }[] = [];
  const env = {
    DB: {
      prepare,
      batch: async (l: { run: () => Promise<unknown> }[]) => {
        for (const s of l) await s.run();
      },
    },
    EMAIL: { send: async (m: (typeof mails)[number]) => void mails.push(m) },
  } as unknown as Parameters<typeof account.signup>[0];
  return { env, mails };
}
let env: ReturnType<typeof fakeEnv>["env"];
let mails: ReturnType<typeof fakeEnv>["mails"];
beforeEach(() => {
  vi.useRealTimers();
  ({ env, mails } = fakeEnv());
});

const ada = { name: "Ada", email: "Ada@x.com", password: "gizli-sifre" };
const code = () => mails.at(-1)!.subject.match(/\d{6}/)![0];
async function join(who = ada) {
  const { ticket } = await account.signup(env, who);
  return account.verifySignup(env, { ticket, code: code() });
}
const user = async (token: string) => (await account.userOf(env, token))!;
const address = {
  fullName: "Ada Lovelace",
  phone: "5551234567",
  city: "Çanakkale",
  district: "Merkez",
  line: "Deneme Sokak No 1",
};

describe("membership", () => {
  it("opens the account only after the right code, then logs in and out", async () => {
    const { ticket } = await account.signup(env, ada);
    await expect(account.login(env, ada)).rejects.toThrow("yanlış");
    const wrong = code() === "000000" ? "000001" : "000000";
    await expect(account.verifySignup(env, { ticket, code: wrong })).rejects.toThrow("Kod yanlış");
    const token = await account.verifySignup(env, { ticket, code: code() });
    expect((await user(token)).email).toBe("ada@x.com");
    await account.closeSession(env, token);
    expect(await account.userOf(env, token)).toBeNull();
    expect(await account.userOf(env, await account.login(env, ada))).toBeTruthy();
  });

  it("stops guessing codes after five tries, even with the right one", async () => {
    const { ticket } = await account.signup(env, ada);
    const wrong = code() === "000000" ? "000001" : "000000";
    for (let i = 0; i < 5; i++)
      await expect(account.verifySignup(env, { ticket, code: wrong })).rejects.toThrow();
    await expect(account.verifySignup(env, { ticket, code: code() })).rejects.toThrow("süresi");
  });

  it("does not accept a code with another person's ticket", async () => {
    const attacker = await account.signup(env, { ...ada, password: "saldirgan-sifre" });
    await account.signup(env, ada);
    await expect(
      account.verifySignup(env, { ticket: attacker.ticket, code: code() }),
    ).rejects.toThrow();
  });

  it("answers the same for a known address and does not change that account", async () => {
    await join();
    const r = await account.signup(env, { ...ada, password: "baska-bir-sifre" });
    expect(Object.keys(r)).toEqual(["ticket"]);
    expect(mails.at(-1)!.text).not.toMatch(/\b\d{6}\b/);
    await expect(account.login(env, { ...ada, password: "baska-bir-sifre" })).rejects.toThrow();
  });

  it("limits mails per address", async () => {
    for (let i = 0; i < 5; i++) await account.signup(env, ada);
    await expect(account.signup(env, ada)).rejects.toThrow("çok fazla kod");
  });

  it("locks login after ten wrong passwords", async () => {
    await join();
    for (let i = 0; i < 10; i++)
      await expect(account.login(env, { ...ada, password: "x" })).rejects.toThrow("yanlış");
    await expect(account.login(env, ada)).rejects.toThrow("Çok fazla deneme");
  });

  it("resets the password and signs out other devices", async () => {
    const old = await join();
    const sent: Promise<unknown>[] = [];
    const { ticket } = await account.forgot(env, ada, (p) => sent.push(p));
    await Promise.all(sent);
    await account.reset(env, { ticket, code: code(), password: "yepyeni-sifre" });
    expect(await account.userOf(env, old)).toBeNull();
    await expect(account.login(env, ada)).rejects.toThrow();
    expect(await account.login(env, { ...ada, password: "yepyeni-sifre" })).toBeTruthy();
  });

  it("sends nothing for an unknown address", async () => {
    const sent: unknown[] = [];
    expect((await account.forgot(env, ada, (p) => sent.push(p))).ticket).toBeTruthy();
    expect(sent).toHaveLength(0);
  });

  it("expires sessions", async () => {
    const token = await join();
    vi.useFakeTimers({ now: Date.now() + 31 * 24 * 3600_000, toFake: ["Date"] });
    expect(await account.userOf(env, token)).toBeNull();
  });
});

describe("addresses", () => {
  it("keeps exactly one default", async () => {
    const u = await user(await join());
    await account.saveAddress(env, u, address);
    await account.saveAddress(env, u, { ...address, city: "İzmir" });
    let list = (await account.readAccount(env, u)).addresses;
    expect(list.map((a) => a.isDefault)).toEqual([true, false]);
    await account.defaultAddress(env, u, { id: list[1].id });
    await account.removeAddress(env, u, { id: list[1].id });
    list = (await account.readAccount(env, u)).addresses;
    expect(list.map((a) => a.isDefault)).toEqual([true]);
  });

  it("does not let one member touch another's address", async () => {
    const a = await user(await join());
    const b = await user(await join({ ...ada, email: "bob@x.com" }));
    await account.saveAddress(env, a, address);
    const [{ id }] = (await account.readAccount(env, a)).addresses;
    await expect(account.saveAddress(env, b, { ...address, id })).rejects.toThrow("bulunamadı");
    await account.removeAddress(env, b, { id });
    await account.defaultAddress(env, b, { id });
    expect((await account.readAccount(env, a)).addresses).toHaveLength(1);
  });

  it("removes everything with the account", async () => {
    const token = await join();
    const u = await user(token);
    await account.saveAddress(env, u, address);
    await expect(account.removeAccount(env, u, { password: "x" })).rejects.toThrow("yanlış");
    await account.removeAccount(env, u, ada);
    expect(await account.userOf(env, token)).toBeNull();
    expect((await account.readAccount(env, u)).addresses).toHaveLength(0);
  });
});
