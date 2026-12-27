"use client";
import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import type { LegalDoc } from "@/lib/legal/docs";
import { useAuthUi } from "@/lib/store/authUi";
import { LegalDocument } from "./LegalDocument";

export function LegalModal() {
  const slug = useAuthUi((s) => s.legal);
  const close = useAuthUi((s) => s.closeLegal);
  const [doc, setDoc] = useState<LegalDoc | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!slug) return;
    const ctrl = new AbortController();
    fetch(`/api/yasal/${slug}`, { signal: ctrl.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        setDoc((await r.json()) as LegalDoc);
        setFailed(false);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setFailed(true);
      });
    return () => ctrl.abort();
  }, [slug]);
  // the last document stays while the window closes
  const ready = doc && (!slug || doc.slug === slug);
  return (
    <Modal open={slug !== null} onClose={close} title={ready ? doc.title : "yasal"}>
      {ready ? (
        <LegalDocument doc={doc} />
      ) : (
        <p className="font-mono text-sm">
          {failed ? "metin açılamadı. tekrar dene." : "yükleniyor…"}
        </p>
      )}
    </Modal>
  );
}
