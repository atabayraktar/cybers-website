import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");
export const newId = () => randomBytes(12).toString("base64url");
export const newCode = () => String(randomInt(0, 1_000_000)).padStart(6, "0");

// OWASP's scrypt setting that needs 16 MB, well under a Worker's 128 MB
const COST = { N: 2 ** 14, r: 8, p: 5 };
const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((ok, fail) =>
    scrypt(password.normalize("NFKC"), salt, 32, COST, (e, key) => (e ? fail(e) : ok(key))),
  );

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("base64")}.${(await derive(password, salt)).toString("base64")}`;
}

/** Without a stored hash it does the same work, so response time does not tell who has an account. */
export async function checkPassword(password: string, stored?: string) {
  const [salt, key] = (stored ?? "").split(".").map((x) => Buffer.from(x, "base64"));
  const got = await derive(password, stored ? salt : Buffer.alloc(16));
  return !!stored && got.length === key.length && timingSafeEqual(got, key);
}
