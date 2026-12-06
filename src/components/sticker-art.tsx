// Flat illustrations for the illustrated stickers, drawn on a 64x64 canvas.
const ink = "#1c1917";
const line = { fill: "none", stroke: ink, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const art: Record<string, { bg: string; draw: React.ReactNode }> = {
  coffee: {
    bg: "#f3e3cf",
    draw: (
      <>
        <path d="M24 19 q3 -4 0 -8 M31 19 q3 -4 0 -8 M38 19 q3 -4 0 -8" {...line} strokeWidth={2.5} />
        <path d="M17 25 h28 v14 a10 10 0 0 1 -10 10 h-8 a10 10 0 0 1 -10 -10 z" fill="#fff" {...{ stroke: ink, strokeWidth: 3, strokeLinejoin: "round" }} />
        <path d="M19 28 h24" stroke="#6f4e37" strokeWidth={4} />
        <path d="M45 29 h3 a6 6 0 0 1 0 12 h-4" {...line} />
        <path d="M12 54 h38" {...line} />
      </>
    ),
  },
  football: {
    bg: "#d9f2e3",
    draw: (
      <>
        <circle cx="32" cy="32" r="20" fill="#fff" stroke={ink} strokeWidth={3} />
        <polygon points="32,25 38.7,29.8 36.1,37.7 27.9,37.7 25.3,29.8" fill={ink} />
        <path d="M32 25 V14 M38.7 29.8 L48.5 26.5 M36.1 37.7 L42 46.5 M27.9 37.7 L22 46.5 M25.3 29.8 L15.5 26.5" {...line} strokeWidth={2} />
        <path d="M27 13.5 L32 14 L37 13.5 M50 31 L48.5 26.5 L45 21.5 M45.5 48 L42 46.5 L37 50 M27 50 L22 46.5 L18.5 48 M14 31 L15.5 26.5 L19 21.5" {...line} strokeWidth={2} />
      </>
    ),
  },
  mtb: {
    bg: "#cfe3f7",
    draw: (
      <>
        <path d="M2 40 L16 22 L26 33 L38 16 L62 40 Z" fill="#9fc3e6" />
        <circle cx="17" cy="42" r="10" {...line} strokeDasharray="3 2" />
        <circle cx="47" cy="42" r="10" {...line} strokeDasharray="3 2" />
        <circle cx="17" cy="42" r="2" fill={ink} />
        <circle cx="47" cy="42" r="2" fill={ink} />
        <path d="M17 42 L26 29 L40 29 L47 42 M26 29 L31 42 L40 29 M31 42 L17 42 M26 29 L24 23 M20 23 h8 M40 29 L38 22 h6" {...line} />
      </>
    ),
  },
  // Drawn from NITJ's main building: pink sandstone floors, angled corner wings, yellow college bus.
  nitj: {
    bg: "#cfe3f7",
    draw: (
      <>
        {/* <rect x="-12" y="45" width="88" height="31" fill="#8cc56a" /> */}
        <path d="M36 17 h12 v3 h-12 z" fill="#fff" stroke={ink} strokeWidth={1} />
        <path d="M5 26 L10 21 H14 V45 H5 Z M59 26 L54 21 H50 V45 H59 Z" fill="#c98f7c" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
        <rect x="14" y="20" width="36" height="25" fill="#dca896" stroke={ink} strokeWidth={2} />
        <path d="M12 28 H52 M12 36 H52" stroke={ink} strokeWidth={1.5} />
        <path d="M17 23 h3 v3 h-3z M23 23 h3 v3 h-3z M29 23 h3 v3 h-3z M35 23 h3 v3 h-3z M41 23 h3 v3 h-3z M46 23 h2 v3 h-2z M17 31 h3 v3 h-3z M23 31 h3 v3 h-3z M29 31 h3 v3 h-3z M35 31 h3 v3 h-3z M41 31 h3 v3 h-3z M46 31 h2 v3 h-2z M17 39 h3 v3 h-3z M23 39 h3 v3 h-3z M7 29 h3 v3 h-3z M7 37 h3 v3 h-3z M54 29 h3 v3 h-3z M54 37 h3 v3 h-3z" fill="#5b4a44" />
        <rect x="31" y="39" width="22" height="8" rx="1.5" fill="#f2c230" stroke={ink} strokeWidth={1.5} />
        <path d="M33 41 h3 v2 h-3z M38 41 h3 v2 h-3z M43 41 h3 v2 h-3z M48 41 h3 v2 h-3z" fill="#3d3d3d" />
        {/* <path d="M31.5 45 H52.5" stroke="#2f8f4e" strokeWidth={1} /> */}
        <circle cx="36" cy="47.5" r="1.8" fill={ink} />
        <circle cx="48" cy="47.5" r="1.8" fill={ink} />
      </>
    ),
  },
};

export const hasArt = (icon?: string) => !!icon && icon in art;

export default function StickerArt({ icon, label }: { icon: string; label: string }) {
  const a = art[icon];
  return (
    <span className="sticker-art" style={{ background: a.bg }} title={label}>
      <svg viewBox="0 0 64 64" width="100%" height="100%" role="img" aria-label={label} overflow="visible">
        {a.draw}
      </svg>
    </span>
  );
}
