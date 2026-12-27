"use client";
import { useState } from "react";
import { Glitch } from "@/components/ui/Glitch";
import { useAuth } from "@/lib/store/auth";
import { useAuthUi, type ProfileTab } from "@/lib/store/authUi";
import { AddressesTab } from "./AddressesTab";
import { InfoTab } from "./InfoTab";
import { OrdersTab } from "./OrdersTab";

/**
 * icon: 24x24 stroke paths, same drawing style as the favourite heart.
 * color: fixed pastels, since the shuffled pool can hand out near-black slots.
 */
const tabs: { id: ProfileTab; label: string; icon: string; color: string }[] = [
  {
    id: "info",
    label: "bilgilerim",
    color: "bg-[#c9b6ff]",
    icon: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4 3.5-6 8-6s8 2 8 6",
  },
  {
    id: "addresses",
    label: "adreslerim",
    color: "bg-[#ff8a8a]",
    icon: "M12 21s-7-6-7-11.5a7 7 0 0 1 14 0C19 15 12 21 12 21zM12 7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  },
  {
    id: "orders",
    label: "siparişlerim",
    color: "bg-[#a8d8ff]",
    icon: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  },
];

/** Tabs and their bodies. Lives inside the anchored panel (ProfileMenu), so it stays narrow. */
export function ProfilePanel() {
  const tab = useAuthUi((s) => s.profile);
  const { setProfileTab } = useAuthUi();
  // the panel is mounted before anyone signs in; a new member gets fresh fields
  const email = useAuth((s) => s.user?.email);
  const [shown, setShown] = useState<ProfileTab>("info");
  if (tab && tab !== shown) setShown(tab);
  return (
    <>
      <div className="mb-4 grid grid-cols-3" role="tablist" aria-label="Hesap bölümleri">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`profile-tab-${t.id}`}
            aria-selected={shown === t.id}
            aria-controls="profile-tabpanel"
            onClick={() => setProfileTab(t.id)}
            className="group flex flex-col items-center gap-1"
          >
            <span
              className={`grid size-11 place-items-center rounded-(--r) border-2 transition-colors duration-150 ${t.color} ${shown === t.id ? "border-ink" : "border-transparent"}`}
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="size-6 transition-transform duration-150 group-hover:scale-115 motion-reduce:transition-none"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={t.icon} />
              </svg>
            </span>
            {/* The open tab keeps its name (touch has no hover); the others show theirs on hover or focus. */}
            <span
              className={`whitespace-nowrap font-mono text-[11px] transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 ${shown === t.id ? "" : "opacity-0"}`}
            >
              {t.label}
            </span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id="profile-tabpanel" aria-labelledby={`profile-tab-${shown}`}>
        <Glitch trigger={shown} rows=":scope > * > *">
          {shown === "info" && <InfoTab key={email} />}
          {shown === "addresses" && <AddressesTab />}
          {shown === "orders" && <OrdersTab />}
        </Glitch>
      </div>
    </>
  );
}
