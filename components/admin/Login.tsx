"use client";
import { useState } from "react";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Glitch } from "@/components/ui/Glitch";
import { adminFetch, useAdmin } from "@/lib/store/admin";

/** Two steps, no password: a code goes to the owner's mailbox. */
export function Login() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [ticket, setTicket] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (!ticket) setTicket((await adminFetch<{ ticket: string }>("giris/kod", { email })).ticket);
      else {
        await adminFetch("giris/dogrula", { ticket, code });
        await useAdmin.getState().load();
      }
    } catch (x) {
      setError((x as Error).message);
    }
    setBusy(false);
  }
  return (
    <main className="grid min-h-dvh place-items-center bg-[#c9b6ff] p-5 text-ink">
      <form
        noValidate
        onSubmit={submit}
        className="w-full max-w-sm border-2 border-ink bg-page p-6 sm:p-8"
      >
        <Glitch trigger={ticket} rows=":scope > * > *">
          <div className="flex flex-col gap-5">
            <Logo aria-hidden className="h-auto w-40" />
            <h1 className="font-display text-2xl leading-tight">
              {ticket ? "maildeki kodu yaz" : "panele gir"}
            </h1>
            {ticket ? (
              <>
                <p className="font-mono text-sm [overflow-wrap:anywhere]">
                  {email} panele girebiliyorsa birazdan 6 haneli bir kod gelecek.
                </p>
                <Field
                  key="code"
                  label="kod"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={7}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </>
            ) : (
              <Field
                key="email"
                label="e-posta"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            )}
            {error && (
              <p role="alert" className="font-mono text-sm text-[#d92d20]">
                {error}
              </p>
            )}
            <Button
              type="submit"
              label={busy ? "bir saniye…" : ticket ? "gir" : "kod gönder"}
              pastel={3}
            />
            {ticket && (
              <button
                type="button"
                className="min-h-11 self-start font-mono text-xs underline underline-offset-4"
                onClick={() => {
                  setTicket("");
                  setCode("");
                  setError("");
                }}
              >
                başka adres ya da yeni kod
              </button>
            )}
          </div>
        </Glitch>
      </form>
    </main>
  );
}
