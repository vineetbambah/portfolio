"use client";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

export type Command = { label: string; hint: string; href?: string; action?: "theme" | "copy-email" };

/** ⌘K / Ctrl+K / "/" opens a jump-to menu for posts, links and actions. */
export default function CommandPalette({ commands, email }: { commands: Command[]; email: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const { resolvedTheme, setTheme } = useTheme();

  const results = commands.filter((c) => `${c.label} ${c.hint}`.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable]");
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) {
        e.preventDefault();
        setQuery("");
        setActive(0);
        if (!dialog.current?.open) dialog.current?.showModal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Keep the arrow-key selection visible inside the scrolling list.
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const run = (c: Command | undefined) => {
    if (!c) return;
    dialog.current?.close();
    if (c.href) window.location.href = c.href;
    else if (c.action === "theme") setTheme(resolvedTheme === "dark" ? "light" : "dark");
    else if (c.action === "copy-email") navigator.clipboard?.writeText(email);
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Command menu"
      className="m-auto mt-[15vh] w-[min(36rem,90vw)] rounded-lg bg-paper text-ink border border-muted/30 shadow-2xl p-0 backdrop:bg-black/40"
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
    >
      <input
        autoFocus
        value={query}
        onChange={(e) => { setQuery(e.target.value); setActive(0); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          if (e.key === "Enter") run(results[active]);
        }}
        placeholder="Jump to a post, link or action…"
        aria-label="Search commands"
        className="w-full bg-transparent px-4 py-3 font-mono text-sm outline-none border-b border-muted/30"
      />
      <ul ref={list} className="max-h-80 overflow-y-auto py-2" role="listbox">
        {results.length === 0 && <li className="px-4 py-2 font-mono text-sm text-muted">Nothing here. Yet.</li>}
        {results.map((c, i) => (
          <li
            key={`${c.hint}-${c.label}`}
            role="option"
            aria-selected={i === active}
            onMouseEnter={() => setActive(i)}
            onClick={() => run(c)}
            className={`flex justify-between gap-4 px-4 py-2 cursor-pointer text-base ${i === active ? "bg-accent text-white" : ""}`}
          >
            <span className="truncate">{c.label}</span>
            <span className={`font-mono text-xs shrink-0 ${i === active ? "text-white/80" : "text-muted"}`}>{c.hint}</span>
          </li>
        ))}
      </ul>
    </dialog>
  );
}
