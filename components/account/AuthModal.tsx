"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Glitch } from "@/components/ui/Glitch";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { Modal } from "@/components/ui/Modal";
import { post } from "@/lib/account/client";
import { MIN_PASSWORD } from "@/lib/account/types";
import { isEmail } from "@/lib/checkout/validate";
import { useAuth } from "@/lib/store/auth";
import { useAuthUi, type AuthTab } from "@/lib/store/authUi";

const titles: Record<AuthTab, string> = {
  login: "giriş yap",
  signup: "üye ol",
  verify: "maildeki kodu yaz",
  forgot: "şifremi unuttum",
  reset: "yeni şifre belirle",
};
const actions: Record<AuthTab, string> = {
  login: "giriş yap",
  signup: "üye ol",
  verify: "üyeliği tamamla",
  forgot: "kod gönder",
  reset: "şifreyi kaydet",
};
type Values = { name: string; email: string; password: string; code: string };
type Errors = Partial<Record<keyof Values, string>>;
const link = "font-mono text-xs underline underline-offset-4";

function Body({ tab }: { tab: AuthTab }) {
  const { setAuthTab, closeAuth } = useAuthUi();
  const act = useAuth((s) => s.act);
  const [v, setV] = useState<Values>({ name: "", email: "", password: "", code: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  /** Came with the mailed code; the server accepts the code only together with it. */
  const [ticket, setTicket] = useState("");
  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV({ ...v, [k]: e.target.value });
  const go = (t: AuthTab) => {
    setErrors({});
    setProblem("");
    setNote("");
    setAuthTab(t);
  };

  async function sendCode(action: "kayit" | "sifre-kodu") {
    const { data, error } = await post<{ ticket: string }>(action, v);
    if (error) return error;
    setTicket(data!.ticket);
    setV((x) => ({ ...x, code: "", password: action === "kayit" ? x.password : "" }));
  }

  async function run(): Promise<string | undefined> {
    if (tab === "signup" || tab === "forgot") {
      const error = await sendCode(tab === "signup" ? "kayit" : "sifre-kodu");
      if (!error) go(tab === "signup" ? "verify" : "reset");
      return error;
    }
    const error =
      tab === "login"
        ? await act("giris", v)
        : tab === "verify"
          ? await act("dogrula", { ticket, code: v.code })
          : await act("sifre-yenile", { ticket, code: v.code, password: v.password });
    if (!error) closeAuth();
    return error;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const er: Errors = {};
    if (tab === "signup" && v.name.trim().length < 2) er.name = "Adını yaz.";
    if (tab !== "verify" && tab !== "reset" && !isEmail(v.email))
      er.email = "Geçerli bir e-posta adresi yaz.";
    if ((tab === "signup" || tab === "reset") && v.password.length < MIN_PASSWORD)
      er.password = `En az ${MIN_PASSWORD} karakter olmalı.`;
    if (tab === "login" && !v.password) er.password = "Şifreni yaz.";
    if ((tab === "verify" || tab === "reset") && !/^\d{6}$/.test(v.code.replace(/\s/g, "")))
      er.code = "Kod 6 haneli.";
    setErrors(er);
    setProblem("");
    setNote("");
    if (Object.keys(er).length) return;
    setBusy(true);
    setProblem((await run()) ?? "");
    setBusy(false);
  }

  async function again() {
    if (busy) return;
    setBusy(true);
    const error = await sendCode(tab === "verify" ? "kayit" : "sifre-kodu");
    setProblem(error ?? "");
    setNote(error ? "" : "Yeni kod gönderildi.");
    setBusy(false);
  }

  const auth = tab === "login" || tab === "signup";
  const coded = tab === "verify" || tab === "reset";
  return (
    <form
      noValidate
      onSubmit={submit}
      className="flex flex-col gap-4 land:grid land:grid-cols-2 land:items-end land:gap-x-4 land:gap-y-3"
    >
      {auth && (
        <div data-still className="flex gap-2 land:col-span-2" role="tablist">
          {(["login", "signup"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => go(t)}
              className={`min-h-11 flex-1 rounded-(--r) border-2 border-ink font-mono text-sm transition-colors duration-200 land:min-h-10 ${tab === t ? "bg-ink text-page" : "bg-page"}`}
            >
              <ScrambleText text={titles[t]} />
            </button>
          ))}
        </div>
      )}
      {auth && (
        // stays mounted so it folds open and shut and the modal grows smoothly instead of jumping
        <div
          inert={tab !== "signup"}
          className={`grid transition-[grid-template-rows,margin,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${tab === "signup" ? "grid-rows-[1fr]" : "-mt-4 grid-rows-[0fr] opacity-0 land:hidden"}`}
        >
          <div className={tab === "signup" ? "min-h-0" : "min-h-0 overflow-hidden"}>
            <Field
              label="ad soyad"
              value={v.name}
              onChange={set("name")}
              error={errors.name}
              autoComplete="name"
              maxLength={80}
            />
          </div>
        </div>
      )}
      {coded && (
        <p className="font-mono text-sm land:col-span-2">
          {tab === "verify"
            ? `${v.email} adresine 6 haneli bir kod gönderdik.`
            : `${v.email} adresiyle bir hesap varsa 6 haneli bir kod gönderdik.`}{" "}
          Gelmediyse spam klasörüne de bak.
        </p>
      )}
      {!coded && (
        <Field
          label="e-posta"
          type="email"
          value={v.email}
          onChange={set("email")}
          error={errors.email}
          autoComplete="email"
        />
      )}
      {coded && (
        <Field
          label="kod"
          inputMode="numeric"
          value={v.code}
          onChange={set("code")}
          error={errors.code}
          autoComplete="one-time-code"
          maxLength={7}
        />
      )}
      {tab !== "forgot" && tab !== "verify" && (
        <Field
          label={tab === "reset" ? "yeni şifre" : "şifre"}
          type="password"
          value={v.password}
          onChange={set("password")}
          error={errors.password}
          autoComplete={tab === "login" ? "current-password" : "new-password"}
        />
      )}
      {tab === "signup" && (
        <p className="font-mono text-xs land:col-span-2">
          Bilgilerini nasıl kullandığımız{" "}
          <Link
            href="/yasal/kvkk-aydinlatma-metni"
            target="_blank"
            className="underline underline-offset-4"
          >
            KVKK Aydınlatma Metni
          </Link>
          &apos;nde yazıyor.
        </p>
      )}
      {(problem || note) && (
        <p
          role={problem ? "alert" : "status"}
          className={`font-mono text-sm land:col-span-2 ${problem ? "text-[#d92d20]" : ""}`}
        >
          {problem || note}
        </p>
      )}
      <Button type="submit" label={busy ? "bir saniye…" : actions[tab]} pastel={3} />
      {tab === "login" && (
        <button type="button" className={`${link} self-start`} onClick={() => go("forgot")}>
          şifremi unuttum
        </button>
      )}
      {coded && (
        <button type="button" className={`${link} self-start`} onClick={again}>
          kodu tekrar gönder
        </button>
      )}
      {!auth && (
        <button
          type="button"
          className={`${link} self-start`}
          onClick={() => go(tab === "verify" ? "signup" : "login")}
        >
          {tab === "verify" ? "bilgilerimi düzelt" : "girişe dön"}
        </button>
      )}
    </form>
  );
}

export function AuthModal() {
  const tab = useAuthUi((s) => s.auth);
  const close = useAuthUi((s) => s.closeAuth);
  const [shown, setShown] = useState<AuthTab>("login");
  if (tab && tab !== shown) setShown(tab);
  return (
    <Modal open={tab !== null} onClose={close} title={titles[shown]}>
      <Glitch trigger={shown} rows=":scope > * > :not([data-still])">
        <Body tab={shown} />
      </Glitch>
    </Modal>
  );
}
