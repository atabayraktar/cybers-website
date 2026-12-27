import type { Account, User } from "@/lib/account/types";
import { MIN_PASSWORD } from "@/lib/account/types";
import { emptyAddress, isEmail, validateAddress, type AddressInput } from "@/lib/checkout/validate";
import { checkPassword, hashPassword, newCode, newId, newToken, sha256 } from "./crypto";
import type { Member } from "@/lib/api/types";
import type { Env } from "./env";
import { sendMail } from "./mail";

const MIN = 60_000;
export const SESSION_DAYS = 30;
const CODE_LIFE = 15 * MIN;
const CODE_TRIES = 5;
const MAILS_PER_HOUR = 5;
const FAILS = 10;
const FAIL_WINDOW = 15 * MIN;
const MAX_ADDRESSES = 20;

/** A problem to show to the visitor, in Turkish. */
export class Problem extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

type Db = Pick<Env, "DB">;
export type Services = Pick<Env, "DB" | "EMAIL">;
type Body = Record<string, unknown>;
type UserRow = User & { id: string; password_hash: string };

export const str = (b: Body, k: string, max = 200) => {
  const v = b[k];
  if (v !== undefined && typeof v !== "string") throw new Problem("Bilgiler okunamadı.");
  const s = (v ?? "").trim();
  if (s.length > max) throw new Problem("Yazdığın bilgi çok uzun.");
  return s;
};
const emailOf = (b: Body) => {
  const email = str(b, "email", 254).toLowerCase();
  if (!isEmail(email)) throw new Problem("Geçerli bir e-posta adresi yaz.");
  return email;
};
/** Not trimmed: spaces may be part of a password. */
const passwordOf = (b: Body, k = "password") => {
  const v = b[k];
  if (typeof v !== "string" || v.length < MIN_PASSWORD)
    throw new Problem(`Şifre en az ${MIN_PASSWORD} karakter olmalı.`);
  if (v.length > 200) throw new Problem("Şifre çok uzun.");
  return v;
};
const nameOf = (b: Body) => {
  const name = str(b, "name", 80);
  if (name.length < 2) throw new Problem("Adını yaz.");
  return name;
};

const findUser = (env: Db, email: string) =>
  env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first<UserRow>();

export async function openSession(env: Db, userId: string) {
  const token = newToken();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(Date.now()),
    env.DB.prepare("INSERT INTO sessions VALUES (?, ?, ?)").bind(
      sha256(token),
      userId,
      Date.now() + SESSION_DAYS * 24 * 60 * MIN,
    ),
  ]);
  return token;
}
export const closeSession = (env: Db, token: string) =>
  env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(sha256(token)).run();

export async function userOf(env: Db, token: string | undefined): Promise<UserRow | null> {
  if (!token) return null;
  return env.DB.prepare(
    "SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?",
  )
    .bind(sha256(token), Date.now())
    .first<UserRow>();
}

type AddressRow = { id: string; full_name: string; is_default: number } & Omit<
  AddressInput,
  "fullName" | "email"
>;
export async function readAccount(env: Db, u: UserRow): Promise<Account> {
  const { results } = await env.DB.prepare(
    "SELECT * FROM addresses WHERE user_id = ? ORDER BY created_at",
  )
    .bind(u.id)
    .all<AddressRow>();
  return {
    user: { name: u.name, email: u.email, phone: u.phone },
    addresses: results.map((a) => ({
      id: a.id,
      fullName: a.full_name,
      phone: a.phone,
      city: a.city,
      district: a.district,
      line: a.line,
      isDefault: !!a.is_default,
    })),
  };
}

/* ---- mailed codes ---- */

type Purpose = "signup" | "reset" | "panel";
export async function issueCode(env: Db, purpose: Purpose, email: string, payload: object = {}) {
  const now = Date.now();
  await env.DB.prepare("DELETE FROM codes WHERE created_at < ?")
    .bind(now - 60 * MIN)
    .run();
  const ticket = newToken();
  const code = newCode();
  // counted and written in one statement, so parallel requests can not slip past the limit
  const made = await env.DB.prepare(
    `INSERT INTO codes (ticket_hash, purpose, email, code_hash, payload, created_at)
     SELECT ?1, ?2, ?3, ?4, ?5, ?6 WHERE (SELECT COUNT(*) FROM codes WHERE email = ?3) < ?7`,
  )
    .bind(
      sha256(ticket),
      purpose,
      email,
      sha256(ticket + code),
      JSON.stringify(payload),
      now,
      MAILS_PER_HOUR,
    )
    .run();
  if (!made.meta.changes)
    throw new Problem("Bu adrese çok fazla kod gönderildi. Bir saat sonra tekrar dene.", 429);
  return { ticket, code };
}

export async function takeCode(env: Db, purpose: Purpose, b: Body) {
  const ticket = str(b, "ticket");
  const code = str(b, "code", 20).replace(/\s/g, "");
  // the try is counted before the code is compared
  const row = await env.DB.prepare(
    `UPDATE codes SET attempts = attempts + 1
     WHERE ticket_hash = ? AND purpose = ? AND attempts < ? AND created_at > ? RETURNING *`,
  )
    .bind(sha256(ticket), purpose, CODE_TRIES, Date.now() - CODE_LIFE)
    .first<{ email: string; code_hash: string; payload: string }>();
  if (!row) throw new Problem("Kodun süresi doldu. Yeni kod iste.", 410);
  if (row.code_hash !== sha256(ticket + code)) throw new Problem("Kod yanlış.");
  const gone = await env.DB.prepare("DELETE FROM codes WHERE ticket_hash = ?")
    .bind(sha256(ticket))
    .run();
  if (!gone.meta.changes) throw new Problem("Bu kod kullanıldı. Yeni kod iste.", 410);
  return { email: row.email, payload: JSON.parse(row.payload) as Record<string, string> };
}

/* ---- without a session ---- */

/** The account is made only after the code is typed in. The answer is the same for known addresses. */
export async function signup(env: Services, b: Body) {
  const name = nameOf(b);
  const email = emailOf(b);
  const passwordHash = await hashPassword(passwordOf(b));
  const known = await findUser(env, email);
  const { ticket, code } = await issueCode(env, "signup", email, { name, passwordHash });
  await sendMail(
    env,
    email,
    known
      ? {
          subject: "Zaten bir hesabın var",
          lines: [
            "Bu e-posta adresiyle yeni bir üyelik açılmak istendi, ama zaten bir hesabın var.",
            "Giriş yapabilir, şifreni hatırlamıyorsan giriş penceresindeki şifremi unuttum bağlantısını kullanabilirsin. Bunu sen yapmadıysan bir şey yapmana gerek yok.",
          ],
        }
      : {
          subject: `Üyelik kodun: ${code}`,
          code,
          lines: [
            `Merhaba ${name}, üyeliğini tamamlamak için bu kodu siteye yaz:`,
            "Kod 15 dakika geçerli. Bunu sen istemediysen bu maili silebilirsin.",
          ],
        },
  );
  return { ticket };
}

export async function verifySignup(env: Db, b: Body) {
  const { email, payload } = await takeCode(env, "signup", b);
  const id = newId();
  const made = await env.DB.prepare(
    "INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(email) DO NOTHING",
  )
    .bind(id, email, payload.name, payload.passwordHash, Date.now())
    .run();
  if (!made.meta.changes) throw new Problem("Bu adresle zaten bir hesap var. Giriş yap.", 409);
  return openSession(env, id);
}

export async function login(env: Db, b: Body) {
  const email = emailOf(b);
  const password = typeof b.password === "string" ? b.password.slice(0, 200) : "";
  const now = Date.now();
  // written first and removed on success, so parallel guesses all count
  await env.DB.batch([
    env.DB.prepare("DELETE FROM login_fails WHERE at < ?").bind(now - FAIL_WINDOW),
    env.DB.prepare("INSERT INTO login_fails VALUES (?, ?)").bind(email, now),
  ]);
  const fails = await env.DB.prepare("SELECT COUNT(*) n FROM login_fails WHERE email = ?")
    .bind(email)
    .first<{ n: number }>();
  if (fails!.n > FAILS)
    throw new Problem("Çok fazla deneme yapıldı. 15 dakika sonra tekrar dene.", 429);
  const user = await findUser(env, email);
  if (!(await checkPassword(password, user?.password_hash)))
    throw new Problem("E-posta veya şifre yanlış.", 401);
  await env.DB.prepare("DELETE FROM login_fails WHERE email = ?").bind(email).run();
  return openSession(env, user!.id);
}

/** `later` sends the mail after the answer, so timing does not tell whether the account exists. */
export async function forgot(env: Services, b: Body, later: (p: Promise<unknown>) => void) {
  const email = emailOf(b);
  const { ticket, code } = await issueCode(env, "reset", email);
  if (await findUser(env, email))
    later(
      sendMail(env, email, {
        subject: `Şifre sıfırlama kodun: ${code}`,
        code,
        lines: [
          "Yeni şifre belirlemek için bu kodu siteye yaz:",
          "Kod 15 dakika geçerli. Bunu sen istemediysen şifren değişmedi, bu maili silebilirsin.",
        ],
      }).catch((e) => console.error("reset mail failed", e)),
    );
  return { ticket };
}

/** Also signs out every other device. */
export async function reset(env: Db, b: Body) {
  const password = passwordOf(b);
  const { email } = await takeCode(env, "reset", b);
  const user = await findUser(env, email);
  if (!user) throw new Problem("Kod yanlış.");
  await setPassword(env, user.id, password);
  await env.DB.prepare("DELETE FROM login_fails WHERE email = ?").bind(email).run();
  return openSession(env, user.id);
}

const setPassword = async (env: Db, id: string, password: string) =>
  env.DB.batch([
    env.DB.prepare("UPDATE users SET password_hash = ? WHERE id = ?").bind(
      await hashPassword(password),
      id,
    ),
    env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id),
  ]);

/* ---- signed in ---- */

export async function updateProfile(env: Db, u: UserRow, b: Body) {
  const phone = str(b, "phone", 30);
  await env.DB.prepare("UPDATE users SET name = ?, phone = ? WHERE id = ?")
    .bind(nameOf(b), phone, u.id)
    .run();
}

export async function changePassword(env: Db, u: UserRow, b: Body) {
  const next = passwordOf(b, "next");
  if (!(await checkPassword(String(b.now ?? "").slice(0, 200), u.password_hash)))
    throw new Problem("Mevcut şifre yanlış.");
  await setPassword(env, u.id, next);
  return openSession(env, u.id);
}

export async function removeAccount(env: Db, u: UserRow, b: Body) {
  if (!(await checkPassword(String(b.password ?? "").slice(0, 200), u.password_hash)))
    throw new Problem("Şifre yanlış.");
  // written out, not left to ON DELETE CASCADE
  await env.DB.batch([
    // the law wants sales records kept; they only lose their tie to the member
    env.DB.prepare("UPDATE orders SET user_id = NULL WHERE user_id = ?").bind(u.id),
    env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(u.id),
    env.DB.prepare("DELETE FROM addresses WHERE user_id = ?").bind(u.id),
    env.DB.prepare("DELETE FROM codes WHERE email = ?").bind(u.email),
    env.DB.prepare("DELETE FROM users WHERE id = ?").bind(u.id),
  ]);
}

/** For the panel: newest first, with what each has bought so far. */
export async function allMembers(env: Db): Promise<Member[]> {
  const { results } = await env.DB.prepare(
    `SELECT u.id, u.name, u.email, u.phone, u.created_at AS createdAt,
       COUNT(o.id) AS orders, COALESCE(SUM(o.total), 0) AS spent
     FROM users u LEFT JOIN orders o
       ON o.user_id = u.id AND o.status IN ('received', 'preparing', 'shipped', 'delivered')
     GROUP BY u.id ORDER BY u.created_at DESC`,
  ).all<Member>();
  return results;
}

export async function saveAddress(env: Db, u: UserRow, b: Body) {
  const a: AddressInput = {
    ...emptyAddress,
    fullName: str(b, "fullName", 100),
    phone: str(b, "phone", 30),
    city: str(b, "city", 60),
    district: str(b, "district", 60),
    line: str(b, "line", 400),
  };
  const bad = Object.values(validateAddress(a, false))[0];
  if (bad) throw new Problem(bad);
  const id = str(b, "id");
  const values = [a.fullName, a.phone, a.city, a.district, a.line];
  if (id) {
    const done = await env.DB.prepare(
      "UPDATE addresses SET full_name = ?, phone = ?, city = ?, district = ?, line = ? WHERE id = ? AND user_id = ?",
    )
      .bind(...values, id, u.id)
      .run();
    if (!done.meta.changes) throw new Problem("Adres bulunamadı.", 404);
    return;
  }
  const done = await env.DB.prepare(
    `INSERT INTO addresses (id, user_id, full_name, phone, city, district, line, created_at, is_default)
     SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, (SELECT COUNT(*) = 0 FROM addresses WHERE user_id = ?2)
     WHERE (SELECT COUNT(*) FROM addresses WHERE user_id = ?2) < ?9`,
  )
    .bind(newId(), u.id, ...values, Date.now(), MAX_ADDRESSES)
    .run();
  if (!done.meta.changes) throw new Problem(`En fazla ${MAX_ADDRESSES} adres kaydedebilirsin.`);
}

export const defaultAddress = (env: Db, u: UserRow, b: Body) =>
  env.DB.prepare(
    `UPDATE addresses SET is_default = (id = ?1) WHERE user_id = ?2
     AND EXISTS (SELECT 1 FROM addresses WHERE id = ?1 AND user_id = ?2)`,
  )
    .bind(str(b, "id"), u.id)
    .run();

/** The oldest remaining address becomes the default when the default one goes. */
export const removeAddress = (env: Db, u: UserRow, b: Body) =>
  env.DB.batch([
    env.DB.prepare("DELETE FROM addresses WHERE id = ? AND user_id = ?").bind(str(b, "id"), u.id),
    env.DB.prepare(
      `UPDATE addresses SET is_default = 1 WHERE id =
       (SELECT id FROM addresses WHERE user_id = ?1 ORDER BY created_at LIMIT 1)
       AND NOT EXISTS (SELECT 1 FROM addresses WHERE user_id = ?1 AND is_default = 1)`,
    ).bind(u.id),
  ]);
