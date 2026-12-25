"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Glitch } from "@/components/ui/Glitch";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { Modal } from "@/components/ui/Modal";
import { isEmail } from "@/lib/checkout/validate";
import { useAuth } from "@/lib/store/auth";
import { useAuthUi, type AuthTab } from "@/lib/store/authUi";

const titles: Record<AuthTab, string> = {
  login: "giriş yap",
  signup: "üye ol",
  forgot: "şifremi unuttum",
  sent: "mail gönderildi",
  reset: "yeni şifre belirle",
};
type Errors = Partial<Record<"name" | "email" | "password" | "again", string>>;
const link = "font-mono text-xs underline-offset-4 hover:underline";

function Body({ tab }: { tab: AuthTab }) {
  const { setAuthTab, closeAuth } = useAuthUi();
  const [v, setV] = useState({ name: "", email: "", password: "", again: "" });
  const [errors, setErrors] = useState<Errors>({});
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV({ ...v, [k]: e.target.value });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Errors = {};
    if (tab === "signup" && v.name.trim().length < 2) er.name = "Adını yaz.";
    if (tab !== "reset" && !isEmail(v.email)) er.email = "Geçerli bir e-posta adresi yaz.";
    if ((tab === "login" || tab === "signup" || tab === "reset") && v.password.length < 6)
      er.password = "Şifre en az 6 karakter olmalı.";
    if (tab === "reset" && v.again !== v.password) er.again = "Şifreler aynı değil.";
    setErrors(er);
    if (Object.keys(er).length) return;
    if (tab === "login") useAuth.getState().login(v.email);
    if (tab === "signup") useAuth.getState().signup(v.name.trim(), v.email);
    if (tab === "login" || tab === "signup") return closeAuth();
    if (tab === "forgot") return setAuthTab("sent");
    history.replaceState(null, "", location.pathname);
    setAuthTab("login");
  }

  if (tab === "sent")
    return (
      <div className="flex flex-col items-start gap-4 font-mono text-sm">
        <p>Şifre sıfırlama bağlantısı {v.email || "e-posta adresine"} gönderildi (mock).</p>
        <Button label="girişe dön" onClick={() => setAuthTab("login")} />
      </div>
    );
  const auth = tab === "login" || tab === "signup";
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
              onClick={() => setAuthTab(t)}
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
            />
          </div>
        </div>
      )}
      {tab !== "reset" && (
        <Field
          label="e-posta"
          type="email"
          value={v.email}
          onChange={set("email")}
          error={errors.email}
          autoComplete="email"
        />
      )}
      {tab !== "forgot" && (
        <Field
          label={tab === "reset" ? "yeni şifre" : "şifre"}
          type="password"
          value={v.password}
          onChange={set("password")}
          error={errors.password}
          autoComplete={tab === "login" ? "current-password" : "new-password"}
        />
      )}
      {tab === "reset" && (
        <Field
          label="yeni şifre (tekrar)"
          type="password"
          value={v.again}
          onChange={set("again")}
          error={errors.again}
          autoComplete="new-password"
        />
      )}
      <Button
        type="submit"
        label={
          tab === "forgot" ? "bağlantı gönder" : tab === "reset" ? "şifreyi kaydet" : titles[tab]
        }
        pastel={3}
      />
      {tab === "login" && (
        <button type="button" className={`${link} self-start`} onClick={() => setAuthTab("forgot")}>
          şifremi unuttum
        </button>
      )}
      {tab === "forgot" && (
        <button type="button" className={`${link} self-start`} onClick={() => setAuthTab("login")}>
          girişe dön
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
