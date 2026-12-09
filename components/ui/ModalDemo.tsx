"use client";
import { useState } from "react";
import { Button } from "./Button";
import { Modal } from "./Modal";

export function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button label="Modal aç" onClick={() => setOpen(true)} />
      <Modal open={open} onClose={() => setOpen(false)} title="Merhaba şığİçöü">
        <p className="font-mono text-sm">ESC, dışarı tıklama ve kapat butonu çalışır.</p>
      </Modal>
    </>
  );
}
