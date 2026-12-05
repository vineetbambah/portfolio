"use client";
import { useEffect, useRef, useState } from "react";
import StickerArt, { hasArt } from "@/components/sticker-art";

// icon: one of the illustrations in sticker-art (coffee, football, mtb, nitj); otherwise a text pill.
export type Sticker = { text: string; icon?: string; bg?: string; fg?: string };
// x: 0-100 across one gutter (0 = outer edge side, 100 = touching the gap), y: px from top
type Pos = { side: "l" | "r"; x: number; y: number };
const KEY = "stickers-v2"; // v1 saved page-wide x, which could put stickers over the content

// A gutter is the space beside .column (50% wide, max 42rem: keep in sync with globals.css) minus a 1rem gap.
const GUTTER = "calc((100% - min(50%, 42rem)) / 2 - 1rem)";
const clamp = (v: number) => Math.min(100, Math.max(0, v));

// Default spots alternate between the left and right gutters.
const home = (i: number): Pos => ({ side: i % 2 ? "r" : "l", x: [25, 70, 45][i % 3], y: 140 + Math.floor(i / 2) * 170 });
const tilt = (i: number) => ((i * 37) % 17) - 8;

function Face({ s, i, lifted }: { s: Sticker; i: number; lifted?: boolean }) {
  if (hasArt(s.icon)) {
    return (
      <span className="sticker-wrap" style={{ rotate: lifted ? "0deg" : `${tilt(i)}deg` }} data-lifted={lifted || undefined}>
        <StickerArt icon={s.icon!} label={s.text} />
      </span>
    );
  }
  return (
    <span
      className="sticker"
      style={{ background: s.bg ?? "var(--accent)", color: s.fg ?? "#fff", rotate: lifted ? "0deg" : `${tilt(i)}deg` }}
      data-lifted={lifted || undefined}
    >
      {s.text}
    </span>
  );
}

/** Desktop: draggable stickers in the page gutters, positions remembered per visitor. */
export function StickerBoard({ stickers }: { stickers: Sticker[] }) {
  const board = useRef<HTMLDivElement>(null);
  const grab = useRef<{ key: string; dx: number; dy: number; w: number } | null>(null);
  const [pos, setPos] = useState<Record<string, Pos>>({});
  const [lifted, setLifted] = useState<string | null>(null);

  useEffect(() => {
    try { setPos(JSON.parse(localStorage.getItem(KEY) ?? "{}")); } catch { /* bad saved data: use defaults */ }
    localStorage.removeItem("stickers-v1");
  }, []);

  const move = (e: React.PointerEvent) => {
    const g = grab.current, r = board.current?.getBoundingClientRect();
    if (!g || !r) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const gutter = (r.width - Math.min(r.width / 2, 42 * rem)) / 2 - rem;
    const side = e.clientX - r.left < r.width / 2 ? "l" : "r";
    const start = side === "l" ? 0 : r.width - gutter;
    // Same maths as the CSS below: left = gutter * x%, shifted back by x% of the sticker's own width.
    const x = gutter > g.w ? clamp(((e.clientX - r.left - start - g.dx) / (gutter - g.w)) * 100) : 0;
    const y = Math.max(0, e.clientY - r.top - g.dy);
    setPos((p) => ({ ...p, [g.key]: { side, x, y } }));
  };

  const drop = () => {
    grab.current = null;
    setLifted(null);
    setPos((p) => { localStorage.setItem(KEY, JSON.stringify(p)); return p; });
  };

  return (
    <div ref={board} className="absolute inset-0 hidden md:block pointer-events-none overflow-hidden" aria-hidden>
      {stickers.map((s, i) => {
        const p = pos[s.text] ?? home(i);
        const left = p.side === "l" ? `calc(${GUTTER} * ${p.x / 100})` : `calc(100% - ${GUTTER} + ${GUTTER} * ${p.x / 100})`;
        return (
          <div
            key={s.text}
            className="absolute pointer-events-auto touch-none cursor-grab active:cursor-grabbing select-none"
            style={{ left, translate: `-${p.x}% 0`, top: p.y, zIndex: lifted === s.text ? 50 : 10 }}
            onPointerDown={(e) => {
              const el = e.currentTarget.getBoundingClientRect();
              e.currentTarget.setPointerCapture(e.pointerId);
              grab.current = { key: s.text, dx: e.clientX - el.left, dy: e.clientY - el.top, w: el.width };
              setLifted(s.text);
            }}
            onPointerMove={move}
            onPointerUp={drop}
            onPointerCancel={drop}
          >
            <Face s={s} i={i} lifted={lifted === s.text} />
          </div>
        );
      })}
    </div>
  );
}

/** Mobile: the same stickers as a static row. */
export function StickerRow({ stickers }: { stickers: Sticker[] }) {
  return (
    <ul className="md:hidden flex flex-wrap gap-3 mt-12" aria-label="Things I like">
      {stickers.map((s, i) => <li key={s.text}><Face s={s} i={i} /></li>)}
    </ul>
  );
}
