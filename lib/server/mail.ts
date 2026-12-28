import { readSite } from "./content";
import type { Env } from "./env";

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Every mail has the same look: blue band with the logo name, a title, short lines, maybe a big code. */
export async function sendMail(
  env: Pick<Env, "DB" | "EMAIL">,
  to: string,
  m: { subject: string; lines: string[]; code?: string },
) {
  // a line that is nothing but an address is a link
  const html = (l: string) =>
    /^https:\/\/\S+$/.test(l) ? `<a href="${esc(l)}" style="color:#0000ff">${esc(l)}</a>` : esc(l);
  const p = (l: string) =>
    `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;overflow-wrap:anywhere">${html(l)}</p>`;
  const code = m.code
    ? `<p style="margin:0 0 18px;padding:16px;background:#fff06b;font-size:32px;font-weight:700;letter-spacing:8px;text-align:center">${m.code}</p>`
    : "";
  return env.EMAIL.send({
    to,
    from: { email: "merhaba@cybers.studio", name: "cyber's studio" },
    replyTo: (await readSite(env)).seller.email,
    subject: m.subject,
    text: [m.lines[0], m.code, ...m.lines.slice(1), "cyber's studio, https://cybers.studio"]
      .filter(Boolean)
      .join("\n\n"),
    html: `<!doctype html><html lang="tr"><body style="margin:0;background:#faf8f1;color:#111;font-family:'Courier New',monospace"><div style="max-width:480px;margin:0 auto;padding:24px 16px"><div style="background:#0000ff;color:#fff;padding:20px;font-family:Georgia,serif;font-size:28px;font-weight:700">&lt;cyber's&gt;</div><div style="border:2px solid #111;background:#fff;padding:22px 20px 8px"><h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:22px">${esc(m.subject)}</h1>${p(m.lines[0])}${code}${m.lines.slice(1).map(p).join("")}</div></div></body></html>`,
  });
}
