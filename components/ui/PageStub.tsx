import { ScrambleText } from "./ScrambleText";

export function PageStub({
  title,
  text = "Bu sayfa yapım aşamasında.",
}: {
  title: string;
  text?: string;
}) {
  return (
    <div className="lane-pad py-16">
      <h1 className="font-display text-[clamp(2.5rem,7vw,6rem)] leading-none">
        <ScrambleText text={title} />
      </h1>
      <p className="mt-6 max-w-prose font-mono text-sm">{text}</p>
    </div>
  );
}
