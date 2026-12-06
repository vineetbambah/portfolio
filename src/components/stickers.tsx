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
  const els = useRef<(HTMLDivElement | null)[]>([]);
  // Per sticker: drift offset (px) and velocity on top of its saved spot, applied as a transform outside React.
  const drift = useRef<{ ox: number; oy: number; vx: number; vy: number }[]>([]);

  useEffect(() => {
    try { setPos(JSON.parse(localStorage.getItem(KEY) ?? "{}")); } catch { /* bad saved data: use defaults */ }
    localStorage.removeItem("stickers-v1");
  }, []);

  // Wander slowly around the saved spot, and flee the cursor when it comes close.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let mx = -1e4, my = -1e4, raf = 0;
    const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    const onLeave = () => { mx = my = -1e4; };
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const r = board.current?.getBoundingClientRect();
      if (!r || !r.width) return; // hidden on mobile
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const gutter = (r.width - Math.min(r.width / 2, 42 * rem)) / 2 - rem;
      const s = t / 1000;
      els.current.forEach((el, i) => {
        if (!el || grab.current?.key === stickers[i]?.text) return; // hold still while dragged
        const m = (drift.current[i] ??= { ox: 0, oy: 0, vx: 0, vy: 0 });
        const b = el.getBoundingClientRect();
        // Spring towards a slowly orbiting target, each sticker on its own rhythm.
        let fx = (Math.sin(s * (0.3 + i * 0.07) + i * 2) * 24 - m.ox) * 0.01;
        let fy = (Math.cos(s * (0.25 + i * 0.05) + i) * 24 - m.oy) * 0.01;
        const dx = b.left + b.width / 2 - mx, dy = b.top + b.height / 2 - my, d = Math.hypot(dx, dy) || 1;
        if (d < 140) { const f = (1 - d / 140) * 1.5; fx += (dx / d) * f; fy += (dy / d) * f; }
        m.vx = (m.vx + fx) * 0.9;
        m.vy = (m.vy + fy) * 0.9;
        // Keep it inside its own gutter so it never runs over the content.
        const baseL = b.left - r.left - m.ox, baseT = b.top - r.top - m.oy;
        const start = baseL + b.width / 2 < r.width / 2 ? 0 : r.width - gutter;
        m.ox = Math.min(start + gutter - b.width - baseL, Math.max(start - baseL, m.ox + m.vx));
        m.oy = Math.max(-baseT, m.oy + m.vy);
        el.style.transform = `translate(${m.ox}px, ${m.oy}px) rotate(${m.vx * 3}deg)`;
      });
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [stickers]);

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
            ref={(el) => { els.current[i] = el; }}
            className="absolute pointer-events-auto touch-none cursor-grab active:cursor-grabbing select-none"
            style={{ left, translate: `-${p.x}% 0`, top: p.y, zIndex: lifted === s.text ? 50 : 10 }}
            onPointerDown={(e) => {
              const el = e.currentTarget.getBoundingClientRect();
              e.currentTarget.setPointerCapture(e.pointerId);
              const m = drift.current[i];
              // Measure from the saved spot, not the drifted one, so the sticker doesn't jump when grabbed.
              grab.current = { key: s.text, dx: e.clientX - el.left + (m?.ox ?? 0), dy: e.clientY - el.top + (m?.oy ?? 0), w: el.width };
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
