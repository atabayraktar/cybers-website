// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import type { Product } from "@/lib/api/types";
import { categories, site } from "@/lib/content";
import * as admin from "./admin";
import { readProducts, readSite } from "./content";
import { allMembers, login, signup, verifySignup } from "./account";
import { placeOrder } from "./orders";
import { fakeEnv } from "./testEnv";

let env: ReturnType<typeof fakeEnv>["env"];
let mails: ReturnType<typeof fakeEnv>["mails"];
let jobs: Promise<unknown>[];
beforeEach(() => {
  ({ env, mails } = fakeEnv());
  env.ADMIN_EMAILS = "Owner@x.com, two@x.com";
  jobs = [];
});
const ask = async (email: string) => {
  const r = await admin.askCode(env, { email }, (p) => void jobs.push(p));
  await Promise.all(jobs);
  return r;
};
const code = () => mails.at(-1)!.subject.match(/\d{6}/)![0];
const product = (id: string, more: Partial<Product> = {}): Product => ({
  id,
  slug: id,
  name: id,
  categoryId: categories[0].id,
  price: 500,
  stock: 1,
  sizeText: "",
  description: "",
  images: [{ src: "/a.webp", alt: "", transparent: false }],
  createdAt: "2026-01-01",
  published: true,
  ...more,
});
const add = (...list: Product[]) =>
  admin.saveChanges(env, { products: list.map((p) => ({ product: p, wasStock: 0 })) });

describe("panel sign-in", () => {
  it("lets a listed address in with the mailed code, until it is taken off the list", async () => {
    const { ticket } = await ask("owner@x.com");
    const token = await admin.enter(env, { ticket, code: code() });
    expect(await admin.adminOf(env, token)).toBe("owner@x.com");
    env.ADMIN_EMAILS = "two@x.com";
    expect(await admin.adminOf(env, token)).toBeNull();
  });
  it("sends nothing to anyone else and does not say so", async () => {
    expect((await ask("else@x.com")).ticket).toBeTruthy();
    expect(mails).toHaveLength(0);
  });
  it("refuses everybody when the list is missing", async () => {
    env.ADMIN_EMAILS = undefined;
    await ask("");
    await ask("owner@x.com");
    expect(mails).toHaveLength(0);
  });
  it("does not accept a member's session or a member's code", async () => {
    const who = { name: "Owner", email: "owner@x.com", password: "gizli-sifre" };
    const { ticket } = await signup(env, who);
    await expect(admin.enter(env, { ticket, code: code() })).rejects.toThrow();
    await verifySignup(env, { ticket, code: code() });
    expect(await admin.adminOf(env, await login(env, who))).toBeNull();
    expect(await admin.adminOf(env, undefined)).toBeNull();
  });
});

describe("saving", () => {
  it("does not bring back a piece that was sold while the panel was open", async () => {
    await add(product("a"));
    await env.DB.prepare("UPDATE products SET stock = 0 WHERE id = 'a'").run();
    await admin.saveChanges(env, {
      products: [{ product: product("a", { name: "Yeni ad" }), wasStock: 1 }],
    });
    expect((await readProducts(env))[0]).toMatchObject({ name: "Yeni ad", stock: 0 });
  });
  it("lets two products swap their addresses, removes, and keeps the rest", async () => {
    await add(product("a"), product("b"), product("c"));
    const { products } = await admin.saveChanges(env, {
      products: [
        { product: product("a", { slug: "b" }), wasStock: 1 },
        { product: product("b", { slug: "a" }), wasStock: 1 },
      ],
      removed: ["c"],
    });
    expect(products.map((p) => [p.id, p.slug])).toEqual([
      ["a", "b"],
      ["b", "a"],
    ]);
  });
  it("refuses what would break the site and writes nothing", async () => {
    await add(product("a"));
    await expect(add(product("z", { name: " " }), product("y"))).rejects.toThrow("adı boş");
    expect(await readProducts(env, true)).toHaveLength(1);
  });
  it("uses the shipping price the owner saved", async () => {
    await admin.saveChanges(env, {
      site: { ...site, shipping: { freeFrom: 9000, standard: 123 } },
    });
    expect((await readSite(env)).shipping.standard).toBe(123);
    await add(product("a"));
    const address = {
      fullName: "Ada Lovelace",
      email: "ada@x.com",
      phone: "5551234567",
      city: "Çanakkale",
      district: "Merkez",
      line: "Deneme Sokak No 1",
    };
    const o = await placeOrder(env, null, { ids: ["a"], address, visitor: "x".repeat(24) });
    expect(o.total).toBe(623);
    // three pieces: the discount the owner set, and an amount that adds up for iyzico
    await add(product("b"), product("c"), product("d"));
    const three = await placeOrder(env, null, {
      ids: ["b", "c", "d"],
      address,
      visitor: "y".repeat(24),
    });
    expect([three.discount, three.total]).toEqual([225, 1500 - 225 + 123]);
    expect(o.discount).toBe(0);
    // still shown as available while it is only held
    expect((await readProducts(env))[0].stock).toBe(1);
  });
});

describe("member list", () => {
  it("shows each member with paid orders only", async () => {
    const add = (sql: string) => env.DB.prepare(sql).run();
    await add(
      "INSERT INTO users (id, email, name, password_hash, created_at) VALUES ('a', 'a@x.com', 'A', 'h', 1), ('b', 'b@x.com', 'B', 'h', 2)",
    );
    const order = (id: string, status: string) =>
      add(
        `INSERT INTO orders (id, user_id, visitor, status, email, address, shipping_price, total, created_at, hold_until) VALUES ('${id}', 'a', 'v', '${status}', 'a@x.com', '{}', 0, 300, 1, 1)`,
      );
    await order("1", "received");
    await order("2", "shipped");
    await order("3", "expired");
    const list = await allMembers(env);
    expect(list.map((m) => [m.id, m.orders, m.spent])).toEqual([
      ["b", 0, 0],
      ["a", 2, 600],
    ]);
    expect(JSON.stringify(list)).not.toContain("password");
  });
});
