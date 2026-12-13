"use client";
// Beginner / intermediate / expert content for the FDE path.
// Every level is rendered into the HTML (so search, print and narration see it all);
// CSS hides the levels that don't match <html data-fde-level="...">. One choice
// applies to the whole site and is remembered in localStorage.
import { useEffect, useState, type ReactNode } from "react";

export const LEVELS = [
  { id: "beginner", label: "Beginner", color: "#38bdf8", hint: "New to AI or to building with Claude" },
  { id: "intermediate", label: "Intermediate", color: "#fbbf24", hint: "You build software and have used Claude" },
  { id: "expert", label: "Expert", color: "#f472b6", hint: "You ship Claude systems for customers" },
  { id: "all", label: "All levels", color: "var(--ink-soft)", hint: "Read every level, one after another" },
] as const;

export type LevelId = (typeof LEVELS)[number]["id"];
const KEY = "fde-level";
const EVENT = "fde-level-change";

function readLevel(): LevelId {
  if (typeof document === "undefined") return "beginner";
  const v = document.documentElement.dataset.fdeLevel;
  return LEVELS.some((l) => l.id === v) ? (v as LevelId) : "beginner";
}

export function setLevel(id: LevelId) {
  document.documentElement.dataset.fdeLevel = id;
  try { localStorage.setItem(KEY, id); } catch { /* private mode: the choice lasts for this page only */ }
  globalThis.dispatchEvent(new CustomEvent(EVENT, { detail: id }));
}

export function useLevel(): LevelId {
  const [level, set] = useState<LevelId>("beginner");
  useEffect(() => {
    set(readLevel());
    const on = () => set(readLevel());
    globalThis.addEventListener(EVENT, on);
    return () => globalThis.removeEventListener(EVENT, on);
  }, []);
  return level;
}

export function LevelPicker({ compact = false }: { compact?: boolean }) {
  const level = useLevel();
  return (
    <div className="not-prose flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Reading level">
      {!compact && <span className="mr-1 text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Reading level</span>}
      {LEVELS.map((l) => {
        const on = level === l.id;
        return (
          <button key={l.id} type="button" role="radio" aria-checked={on} title={l.hint} onClick={() => setLevel(l.id)}
            className="rounded-full border px-3 py-1 text-sm transition"
            style={{ borderColor: on ? l.color : "var(--line)", background: on ? `color-mix(in srgb, ${l.color} 16%, transparent)` : undefined, color: on ? "var(--ink)" : "var(--ink-soft)" }}>
            <span className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle" style={{ background: l.color }} />{l.label}
          </button>
        );
      })}
    </div>
  );
}

// <Levels> wraps a set of <Level> blocks with a small switcher on top.
export function Levels({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <div className="not-prose levels card my-8 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--bg-soft)] px-4 py-3">
        <span className="text-sm font-semibold">{title ?? "Choose your level"}</span>
        <LevelPicker compact />
      </div>
      <div className="px-4 py-5 sm:px-6">{children}</div>
    </div>
  );
}

export function Level({ name, children }: { name: "beginner" | "intermediate" | "expert"; children: ReactNode }) {
  const meta = LEVELS.find((l) => l.id === name) ?? LEVELS[0];
  return (
    <section className="fde-level" data-level={name}>
      <div className="fde-level-tag mb-3 inline-flex items-center gap-2 rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-widest"
        style={{ color: meta.color, background: `color-mix(in srgb, ${meta.color} 12%, transparent)` }}>
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta.color }} />{meta.label}
      </div>
      <div className="prose-lesson text-[1rem]">{children}</div>
    </section>
  );
}
