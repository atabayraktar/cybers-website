import type { AdminData, Changes } from "@/lib/admin/types";
import { findProblem } from "@/lib/admin/validate";
import { issueCode, Problem, SESSION_DAYS, str, takeCode, type Services } from "./account";
import { readParts, readProducts } from "./content";
import { newToken, sha256 } from "./crypto";
import type { Env } from "./env";
import { sendMail } from "./mail";

type Db = Pick<Env, "DB">;
type Owners = Pick<Env, "ADMIN_EMAILS">;
type Body = Record<string, unknown>;

const allowed = (env: Owners, email: string) =>
  (env.ADMIN_EMAILS ?? "")
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean)
    .includes(email);

/* ---- entering: a code to one of the owners' mailboxes, no password ---- */

/** The answer is the same for every address, so it does not tell who may enter. */
export async function askCode(
  env: Services & Owners,
  b: Body,
  later: (p: Promise<unknown>) => void,
) {
  const email = str(b, "email", 254).toLowerCase();
  const { ticket, code } = await issueCode(env, "panel", email);
  if (allowed(env, email))
    later(
      sendMail(env, email, {
        subject: `Panel kodun: ${code}`,
        code,
        lines: [
          "Atölye paneline girmek için bu kodu yaz:",
          "Kod 15 dakika geçerli. Bunu sen istemediysen kodu kimseyle paylaşma.",
        ],
      }).catch((e) => console.error("panel mail failed", e)),
    );
  return { ticket };
}

export async function enter(env: Db & Owners, b: Body) {
  const { email } = await takeCode(env, "panel", b);
  if (!allowed(env, email)) throw new Problem("Kod yanlış.");
  const token = newToken();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM admin_sessions WHERE expires_at < ?").bind(Date.now()),
    env.DB.prepare("INSERT INTO admin_sessions VALUES (?, ?, ?)").bind(
      sha256(token),
      email,
      Date.now() + SESSION_DAYS * 24 * 60 * 60_000,
    ),
  ]);
  return token;
}

/** The list is checked every time: an address taken off it is out at once. */
export async function adminOf(env: Db & Owners, token: string | undefined) {
  if (!token) return null;
  const s = await env.DB.prepare(
    "SELECT email FROM admin_sessions WHERE token_hash = ? AND expires_at > ?",
  )
    .bind(sha256(token), Date.now())
    .first<{ email: string }>();
  return s && allowed(env, s.email) ? s.email : null;
}
export const leave = (env: Db, token: string) =>
  env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").bind(sha256(token)).run();

/* ---- the shop's content ---- */

export async function readAll(env: Db): Promise<AdminData> {
  const [products, parts] = await Promise.all([readProducts(env, true), readParts(env)]);
  return { products, ...parts };
}

/**
 * Writes only what the owner changed. Stock is sent as "was, is" and applied as a difference, so a piece
 * sold while the panel was open does not come back into the shop.
 */
export async function saveChanges(env: Db, c: Changes) {
  const now = await readAll(env);
  const changed = c.products ?? [];
  const gone = new Set(c.removed ?? []);
  const touched = new Set(changed.map((x) => x.product.id));
  const problem = findProblem({
    products: [
      ...now.products.filter((p) => !touched.has(p.id) && !gone.has(p.id)),
      ...changed.map((x) => x.product),
    ],
    categories: c.categories ?? now.categories,
    events: c.events ?? now.events,
    site: c.site ?? now.site,
  });
  if (problem) throw new Problem(problem, 422);
  const parts = (["categories", "events", "site"] as const).filter((k) => c[k]);
  const jobs = [
    ...[...gone].map((id) => env.DB.prepare("DELETE FROM products WHERE id = ?").bind(id)),
    // free the old names first, so two products can swap theirs
    ...changed.map((x) =>
      env.DB.prepare("UPDATE products SET slug = 'tmp:' || id WHERE id = ?").bind(x.product.id),
    ),
    ...changed.map(({ product: p, wasStock }) =>
      env.DB.prepare(
        `INSERT INTO products (id, slug, price, stock, published, created_at, data)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
         ON CONFLICT(id) DO UPDATE SET slug = ?2, price = ?3, published = ?5, created_at = ?6, data = ?7,
           stock = MAX(0, stock + ?8)`,
      ).bind(
        p.id,
        p.slug,
        p.price,
        p.stock,
        p.published ? 1 : 0,
        p.createdAt,
        JSON.stringify(p),
        p.stock - wasStock,
      ),
    ),
    ...parts.map((k) =>
      env.DB.prepare("INSERT OR REPLACE INTO content VALUES (?, ?)").bind(k, JSON.stringify(c[k])),
    ),
  ];
  if (jobs.length) await env.DB.batch(jobs);
  return readAll(env);
}
