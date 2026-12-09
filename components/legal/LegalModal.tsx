"use client";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { getLegalDoc } from "@/lib/api/mock/legal";
import { useAuthUi } from "@/lib/store/authUi";
import { LegalDocument } from "./LegalDocument";

export function LegalModal() {
  const slug = useAuthUi((s) => s.legal);
  const close = useAuthUi((s) => s.closeLegal);
  const [shown, setShown] = useState(slug);
  if (slug && slug !== shown) setShown(slug);
  const doc = shown ? getLegalDoc(shown) : undefined;
  return (
    <Modal open={slug !== null} onClose={close} title={doc?.title ?? "yasal"}>
      {doc && <LegalDocument doc={doc} />}
    </Modal>
  );
}
