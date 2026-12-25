import type { LegalDoc } from "@/lib/api/mock/legal";

/** Shared by /yasal/[slug] and the checkout modal. The page owns the h1; the modal owns the h2. */
export function LegalDocument({ doc }: { doc: LegalDoc }) {
  return (
    <div className="flex max-w-prose flex-col gap-5 font-mono text-sm leading-relaxed">
      {doc.sections.map((s) => (
        <section key={s.heading}>
          <h3 className="mb-1 font-display text-xl">{s.heading}</h3>
          <p className="whitespace-pre-line [overflow-wrap:anywhere]">{s.body}</p>
        </section>
      ))}
    </div>
  );
}
