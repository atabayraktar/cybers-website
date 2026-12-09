"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { btn, inp } from "@/components/admin/ui";
import { useAdmin, useAdminHydrated } from "@/lib/store/admin";

export default function Page() {
  const router = useRouter();
  const hydrated = useAdminHydrated();
  const [error, setError] = useState("");
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-xl font-semibold">Admin girişi</h1>
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          if (useAdmin.getState().login(String(f.get("email")), String(f.get("password"))))
            router.replace("/admin");
          else setError("E-posta veya şifre hatalı.");
        }}
      >
        <label className="flex flex-col gap-1 text-sm">
          E-posta
          <input name="email" type="email" required className={inp} autoComplete="username" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Şifre
          <input
            name="password"
            type="password"
            required
            className={inp}
            autoComplete="current-password"
          />
        </label>
        {error && (
          <p role="alert" className="text-sm font-semibold">
            {error}
          </p>
        )}
        <button type="submit" disabled={!hydrated} className={btn}>
          Giriş
        </button>
      </form>
    </main>
  );
}
