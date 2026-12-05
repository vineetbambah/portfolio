"use client";
import { useEffect, useRef, useState } from "react";
import StickerArt, { hasArt } from "@/components/sticker-art";

// icon: one of the illustrations in sticker-art (coffee, football, mtb, nitj); otherwise a text pill.
export type Sticker = { text: string; icon?: string; bg?: string; fg?: string };
type Pos = { x: number; y: number }; // x: % of page width, y: px from top
const KEY = "stickers-v1";

// Default spots alternate between the left and right gutters.
const home = (i: number): Pos => ({ x: i % 2 ? 80 + (i % 3) * 3 : 3 + (i % 3) * 3, y: 140 + Math.floor(i / 2) * 170 });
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
  const grab = useRef<{ key: string; dx: number; dy: number } | null>(null);
  const [pos, setPos] = useState<Record<string, Pos>>({});
  const [lifted, setLifted] = useState<string | null>(null);

  useEffect(() => {
    try { setPos(JSON.parse(localStorage.getItem(KEY) ?? "{}")); } catch { /* bad saved data: use defaults */ }
  }, []);

  const move = (e: React.PointerEvent) => {
    const g = grab.current, r = board.current?.getBoundingClientRect();
    if (!g || !r) return;
    const x = Math.min(95, Math.max(0, ((e.clientX - r.left - g.dx) / r.width) * 100));
    const y = Math.max(0, e.clientY - r.top - g.dy);
    setPos((p) => ({ ...p, [g.key]: { x, y } }));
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
        return (
          <div
            key={s.text}
            className="absolute pointer-events-auto touch-none cursor-grab active:cursor-grabbing select-none"
            style={{ left: `${p.x}%`, top: p.y, zIndex: lifted === s.text ? 50 : 10 }}
            onPointerDown={(e) => {
              const el = e.currentTarget.getBoundingClientRect();
              e.currentTarget.setPointerCapture(e.pointerId);
              grab.current = { key: s.text, dx: e.clientX - el.left, dy: e.clientY - el.top };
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
