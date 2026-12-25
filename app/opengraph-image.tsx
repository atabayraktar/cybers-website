import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "cyber's atelier — ceramic.exe";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Brand colors are literal here: ImageResponse cannot read CSS variables.
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        background: "#f6f1e7",
        color: "#111",
        border: "16px solid #111",
      }}
    >
      <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: -4 }}>cyber&apos;s atelier</div>
      <div style={{ fontSize: 40, marginTop: 24, fontFamily: "monospace" }}>
        ceramic.exe — unique pieces — handbuilt
      </div>
    </div>,
    size,
  );
}
