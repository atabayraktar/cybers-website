import { api } from "@/lib/api";
import { InfoBarTrack } from "./InfoBarTrack";

export function InfoBarShell({ children }: { children?: React.ReactNode }) {
  return (
    <div className="sticky top-0 z-50 h-(--infobar-h) overflow-hidden bg-infobar font-mono text-xs text-infobar-on">
      <div className="h-full animate-[float-wave_3s_ease-in-out_infinite]">{children}</div>
    </div>
  );
}

export async function InfoBar() {
  const { infoBar } = await api.getContent();
  return (
    <InfoBarShell>
      <InfoBarTrack texts={infoBar} />
    </InfoBarShell>
  );
}
