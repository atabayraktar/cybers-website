"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { MIN_PASSWORD } from "@/lib/account/types";
import { useAuth } from "@/lib/store/auth";

type Message = { text: string; bad?: boolean } | null;
const Status = ({ m }: { m: Message }) =>
  m && (
    <p
      role={m.bad ? "alert" : "status"}
      className={`font-mono text-xs ${m.bad ? "text-[#d92d20]" : ""}`}
    >
      {m.text}
    </p>
  );

/** Name and phone, password, sign out, delete the account. The e-mail is the login and stays fixed. */
export function InfoTab() {
  const { user, act, logout, remove } = useAuth();
  const [v, setV] = useState({ name: user?.name ?? "", phone: user?.phone ?? "" });
  const [pw, setPw] = useState({ now: "", next: "" });
  const [leaving, setLeaving] = useState(false);
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<Record<"info" | "pw" | "end", Message>>({
    info: null,
    pw: null,
    end: null,
  });
  const say = (where: keyof typeof msg, error: string | undefined, ok = "") =>
    setMsg((m) => ({ ...m, [where]: error ? { text: error, bad: true } : { text: ok } }));

  return (
    <div className="flex flex-col gap-6">
      <form
        className="grid gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          say("info", await act("bilgiler", v), "kaydedildi.");
        }}
      >
        <Field
          label="ad soyad"
          value={v.name}
          onChange={(e) => setV({ ...v, name: e.target.value })}
          autoComplete="name"
          maxLength={80}
        />
        <Field
          label="telefon"
          type="tel"
          value={v.phone}
          onChange={(e) => setV({ ...v, phone: e.target.value })}
          autoComplete="tel"
          maxLength={30}
        />
        <p className="font-mono text-xs [overflow-wrap:anywhere]">e-posta: {user?.email}</p>
        <Button type="submit" label="kaydet" pastel={3} className="self-start" />
        <Status m={msg.info} />
      </form>
      <form
        className="grid gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (pw.next.length < MIN_PASSWORD)
            return say("pw", `Yeni şifre en az ${MIN_PASSWORD} karakter olmalı.`);
          const error = await act("sifre", pw);
          say("pw", error, "şifren değişti, diğer cihazlardan çıkış yapıldı.");
          if (!error) setPw({ now: "", next: "" });
        }}
      >
        <Field
          label="mevcut şifre"
          type="password"
          value={pw.now}
          onChange={(e) => setPw({ ...pw, now: e.target.value })}
          autoComplete="current-password"
        />
        <Field
          label="yeni şifre"
          type="password"
          value={pw.next}
          onChange={(e) => setPw({ ...pw, next: e.target.value })}
          autoComplete="new-password"
        />
        <Button type="submit" label="şifreyi değiştir" variant="ghost" className="self-start" />
        <Status m={msg.pw} />
      </form>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          label="çıkış yap"
          variant="soft"
          pastel={6}
          onClick={async () => say("end", await logout())}
        />
        <Button
          type="button"
          label={leaving ? "vazgeç" : "hesabımı sil"}
          variant="ghost"
          aria-expanded={leaving}
          onClick={() => setLeaving(!leaving)}
        />
      </div>
      <div
        inert={!leaving}
        className={`-mt-6 grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${leaving ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"}`}
      >
        <form
          className="grid min-h-0 gap-4 overflow-hidden px-1"
          onSubmit={async (e) => {
            e.preventDefault();
            say("end", await remove(password));
          }}
        >
          <p className="pt-6 font-mono text-xs">
            Hesabın ve kayıtlı adreslerin kalıcı olarak silinir. Onaylamak için şifreni yaz.
          </p>
          <Field
            label="şifre"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          <Button type="submit" label="kalıcı olarak sil" className="mb-1 justify-self-start" />
        </form>
      </div>
      <Status m={msg.end} />
    </div>
  );
}
