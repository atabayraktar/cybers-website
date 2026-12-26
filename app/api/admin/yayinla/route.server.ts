import { spawn } from "node:child_process";
import { refuse } from "@/lib/admin/guard";
import type { PublishState } from "@/lib/admin/types";

/** Kept on globalThis: dev reloads this module whenever content changes. */
const store = globalThis as typeof globalThis & { cybersPublish?: PublishState };
const get = (): PublishState => store.cybersPublish ?? { state: "idle", step: "" };

export function GET(req: Request) {
  return refuse(req) ?? Response.json(get());
}

/** Runs the same `npm run deploy` as the terminal: static build, then Firebase Hosting. */
export function POST(req: Request) {
  const no = refuse(req);
  if (no) return no;
  if (get().state === "running") return Response.json(get());
  store.cybersPublish = { state: "running", step: "site hazırlanıyor" };
  // the dev server's own switches must not leak into the production build
  const env = {
    ...Object.fromEntries(
      Object.entries(process.env).filter(([k]) => !/^(__NEXT|NEXT_|TURBOPACK|PORT$)/.test(k)),
    ),
    NODE_ENV: "production",
  } as NodeJS.ProcessEnv;
  const child = spawn("npm run deploy", { cwd: process.cwd(), shell: true, env });
  let log = "";
  const onData = (chunk: Buffer) => {
    log = (log + chunk.toString()).slice(-4000);
    const step = /hosting.*(upload|hashing|adding)/i.test(log)
      ? "dosyalar yükleniyor"
      : /Generating static|Collecting page/i.test(log)
        ? "sayfalar oluşturuluyor"
        : null;
    if (step && get().state === "running") store.cybersPublish = { state: "running", step };
  };
  child.stdout.on("data", onData);
  child.stderr.on("data", onData);
  const fail = () => {
    console.error("[admin] deploy failed\n", log);
    const login = /login|authenticat|credential/i.test(log);
    store.cybersPublish = {
      state: "error",
      step: login
        ? "Firebase girişi gerekiyor. Terminalde şunu çalıştır: npx firebase-tools login"
        : "Yayınlanamadı. Ayrıntı, npm run dev'in çalıştığı terminalde.",
    };
  };
  child.on("error", fail);
  child.on("close", (code) => {
    if (code === 0) store.cybersPublish = { state: "done", step: "yayında" };
    else fail();
  });
  return Response.json(get());
}
