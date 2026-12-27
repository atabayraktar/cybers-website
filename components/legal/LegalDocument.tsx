import type { LegalDoc } from "@/lib/api/mock/legal";

/** Shared by /yasal/[slug] (under its h1) and the checkout modal (under the modal's h2, so h3). */
export function LegalDocument({ doc, as: H = "h3" }: { doc: LegalDoc; as?: "h2" | "h3" }) {
  return (
    <div className="flex max-w-prose flex-col gap-5 font-mono text-sm leading-relaxed">
      {doc.sections.map((s) => (
        <section key={s.heading}>
          <H className="mb-1 font-display text-xl">{s.heading}</H>
          <p className="whitespace-pre-line [overflow-wrap:anywhere]">{s.body}</p>
        </section>
      ))}
    </div>
  );
}
