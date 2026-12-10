/**
 * Silhouette placeholders with a white cut-out outline, until real photos arrive (.pipeline/TODO_ASSETS.md).
 * The white die-cut outline is a fat white stroke of the outer shapes drawn behind them (Outline).
 * It used to be eight stacked CSS drop-shadows, which made the page so expensive to repaint that the
 * product-image morph froze when leaving the home page. Only the soft shadow is still a filter (.cutout).
 */
const INK = "rgb(17 17 17 / 0.82)";

/** White silhouette behind the figure; `w` is the stroke in viewBox units (half of it shows outside). */
function Outline({ w, children }: { w: number; children: React.ReactNode }) {
  return (
    <g fill="#fff" stroke="#fff" strokeWidth={w} strokeLinejoin="round" strokeLinecap="round">
      {children}
    </g>
  );
}

export function PersonCutout({
  who,
  color,
  className = "",
}: {
  who: "ata" | "ekin";
  /** Any CSS color for the clothing. */
  color: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 270"
      role="img"
      aria-label={who === "ata" ? "Ata" : "Ekin"}
      className={`cutout ${className}`}
    >
      <Outline w={3.8}>
        {who === "ekin" && (
          <path d="M54 104C44 30 156 30 146 104L160 206C140 192 142 150 140 118H60C58 150 60 192 40 206Z" />
        )}
        <path d="M8 270C8 196 48 168 100 168s92 28 92 102z" />
        <path d="M84 138h32v40a16 16 0 0 1-32 0z" />
        <ellipse cx="100" cy="100" rx="42" ry="50" />
        {who === "ata" ? (
          <path d="M56 98C50 36 150 36 144 98C136 70 118 62 100 62S64 70 56 98Z" />
        ) : (
          <>
            <circle cx="100" cy="36" r="17" />
            <path d="M58 100C56 52 144 52 142 100C130 78 116 70 100 70S70 78 58 100Z" />
          </>
        )}
      </Outline>
      {who === "ekin" && (
        <path
          d="M54 104C44 30 156 30 146 104L160 206C140 192 142 150 140 118H60C58 150 60 192 40 206Z"
          fill={INK}
        />
      )}
      <path d="M8 270C8 196 48 168 100 168s92 28 92 102z" fill={color} />
      <path d="M84 138h32v40a16 16 0 0 1-32 0z" fill="#e9b999" />
      <ellipse cx="100" cy="100" rx="42" ry="50" fill="#f2c6a6" />
      {who === "ata" ? (
        <path d="M56 98C50 36 150 36 144 98C136 70 118 62 100 62S64 70 56 98Z" fill={INK} />
      ) : (
        <>
          <circle cx="100" cy="36" r="17" fill={INK} />
          <path d="M58 100C56 52 144 52 142 100C130 78 116 70 100 70S70 78 58 100Z" fill={INK} />
        </>
      )}
      <ellipse cx="85" cy="104" rx="3.2" ry="4.6" fill="#111" />
      <ellipse cx="115" cy="104" rx="3.2" ry="4.6" fill="#111" />
      <path
        d="M88 124q12 9 24 0"
        fill="none"
        stroke="#111"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {who === "ata" && (
        <path d="M68 102h18M114 102h18M86 102h28" fill="none" stroke="#111" strokeWidth="2.5" />
      )}
    </svg>
  );
}

const CATS = {
  edi: { fur: "#C9A27A", mark: "#6b4a2b", belly: "#C9A27A", name: "Edi" },
  budu: { fur: "#F2A23C", mark: "#c0701a", belly: "#F2A23C", name: "Büdü" },
  minike: { fur: "#FFE27A", mark: "#FFE27A", belly: "#fff", name: "Minike" },
} as const;

export function CatCutout({ cat, className = "" }: { cat: keyof typeof CATS; className?: string }) {
  const c = CATS[cat];
  return (
    <svg viewBox="0 0 130 150" role="img" aria-label={c.name} className={`cutout ${className}`}>
      <Outline w={6}>
        <path d="M96 134C132 130 128 88 108 84" fill="none" strokeWidth={19} />
        <path d="M26 150C14 108 32 74 62 74s48 34 36 76z" />
        <path d="M34 42L30 8l28 18zM92 42l4-34-28 18z" />
        <ellipse cx="62" cy="52" rx="33" ry="28" />
      </Outline>
      <path
        d="M96 134C132 130 128 88 108 84"
        fill="none"
        stroke={c.fur}
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path d="M26 150C14 108 32 74 62 74s48 34 36 76z" fill={c.fur} />
      <ellipse cx="62" cy="122" rx="17" ry="26" fill={c.belly} />
      <path d="M34 42L30 8l28 18zM92 42l4-34-28 18z" fill={c.fur} />
      <path d="M38 36l-1-14 12 8zM88 36l1-14-12 8z" fill="#f59ab4" />
      <ellipse cx="62" cy="52" rx="33" ry="28" fill={c.fur} />
      {cat === "edi" && (
        <path
          d="M62 26v12M52 28l2 10M72 28l-2 10M36 54h10M78 54h10"
          stroke={c.mark}
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}
      {cat === "budu" && (
        <path
          d="M62 26v10M50 28l3 9M74 28l-3 9"
          stroke={c.mark}
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}
      {cat === "minike" && <path d="M62 24q-12 8-6 22h12q6-14-6-22z" fill="#fff" />}
      <ellipse cx="49" cy="54" rx="4" ry="6" fill="#111" />
      <ellipse cx="75" cy="54" rx="4" ry="6" fill="#111" />
      <path
        d="M58 65h8l-4 5zM62 70q-5 7-10 3M62 70q5 7 10 3"
        fill="#f59ab4"
        stroke="#111"
        strokeWidth="2.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
