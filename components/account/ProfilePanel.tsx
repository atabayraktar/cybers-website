"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Glitch } from "@/components/ui/Glitch";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { useAuth } from "@/lib/store/auth";
import { useAuthUi, type ProfileTab } from "@/lib/store/authUi";
import { AddressesTab } from "./AddressesTab";
import { CardsTab } from "./CardsTab";
import { OrdersTab } from "./OrdersTab";

const tabs: { id: ProfileTab; label: string }[] = [
  { id: "info", label: "bilgilerim" },
  { id: "addresses", label: "adreslerim" },
  { id: "cards", label: "kartlarım" },
  { id: "orders", label: "siparişlerim" },
];

function InfoTab() {
  const user = useAuth((s) => s.user);
  const [v, setV] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
  });
  const [pw, setPw] = useState({ now: "", next: "" });
  const [msg, setMsg] = useState("");
  const close = useAuthUi((s) => s.closeProfile);
  return (
    <div className="flex flex-col gap-6">
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          useAuth.getState().update(v);
          setMsg("kaydedildi.");
        }}
      >
        <Field
          label="ad soyad"
          value={v.name}
          onChange={(e) => setV({ ...v, name: e.target.value })}
          autoComplete="name"
        />
        <Field
          label="e-posta"
          type="email"
          value={v.email}
          onChange={(e) => setV({ ...v, email: e.target.value })}
          autoComplete="email"
        />
        <Field
          label="telefon"
          type="tel"
          value={v.phone}
          onChange={(e) => setV({ ...v, phone: e.target.value })}
          autoComplete="tel"
        />
        <Button type="submit" label="kaydet" pastel={3} className="self-start" />
      </form>
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          setPw({ now: "", next: "" });
          setMsg(
            pw.next.length >= 6
              ? "şifre güncellendi (mock)."
              : "yeni şifre en az 6 karakter olmalı.",
          );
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
      </form>
      <p role="status" className="min-h-5 font-mono text-xs">
        {msg}
      </p>
      <Button
        label="çıkış yap"
        variant="soft"
        pastel={6}
        className="self-start"
        onClick={() => {
          useAuth.getState().logout();
          close();
        }}
      />
    </div>
  );
}

/** Tabs and their bodies. Lives inside the anchored panel (ProfileMenu), so it stays narrow. */
export function ProfilePanel() {
  const tab = useAuthUi((s) => s.profile);
  const { setProfileTab } = useAuthUi();
  const [shown, setShown] = useState<ProfileTab>("info");
  if (tab && tab !== shown) setShown(tab);
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Hesap bölümleri">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`profile-tab-${t.id}`}
            aria-selected={shown === t.id}
            aria-controls="profile-tabpanel"
            onClick={() => setProfileTab(t.id)}
            className={`min-h-11 rounded-(--r) border-2 border-ink px-3 font-mono text-xs transition-colors duration-150 hover:bg-c3 hover:text-c3-on ${shown === t.id ? "bg-ink text-page" : "bg-page"}`}
          >
            <ScrambleText text={t.label} />
          </button>
        ))}
      </div>
      <div role="tabpanel" id="profile-tabpanel" aria-labelledby={`profile-tab-${shown}`}>
        <Glitch trigger={shown} rows=":scope > * > *">
          {shown === "info" && <InfoTab />}
          {shown === "addresses" && <AddressesTab />}
          {shown === "cards" && <CardsTab />}
          {shown === "orders" && <OrdersTab />}
        </Glitch>
      </div>
    </>
  );
}
