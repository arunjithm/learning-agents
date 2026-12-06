"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { lessons, pad, partById } from "@/content/course";
import { deliverables } from "@/content/reference";
import { loadProgress, type Progress } from "@/lib/progress";

export function ProgressBoard() {
  const [p, setP] = useState<Progress | null>(null);
  useEffect(() => {
    const read = () => setP(loadProgress());
    read();
    window.addEventListener("la-progress", read);
    return () => window.removeEventListener("la-progress", read);
  }, []);
  if (!p) return null;
  const done = p.done.length;
  return (
    <div>
      <div className="mt-8 card p-6">
        <div className="flex items-end justify-between">
          <div><div className="text-4xl font-bold">{done}<span className="text-xl text-[var(--ink-faint)]"> / {lessons.length}</span></div><div className="text-sm text-[var(--ink-soft)]">lessons completed</div></div>
          <div className="text-right text-sm text-[var(--ink-soft)]">{Object.keys(p.quiz).length} quizzes taken</div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-[var(--bg-soft)]">
          <div className="h-full rounded-full bg-gradient-to-r from-[#818cf8] via-[#2dd4bf] to-[#fbbf24] transition-all" style={{ width: `${(done / lessons.length) * 100}%` }} />
        </div>
      </div>
      <div className="mt-6 grid gap-3">
        {lessons.map((l) => {
          const part = partById(l.part);
          const q = p.quiz[l.number];
          const isDone = p.done.includes(l.number);
          const notes = Object.entries(p.notes).filter(([k, v]) => k.startsWith(pad(l.number) + "-") && v.trim());
          return (
            <div key={l.slug} className="card p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className={`flex h-7 w-7 items-center justify-center rounded-full border text-sm ${isDone ? "border-transparent text-[#0b1020]" : "border-[var(--line)] text-[var(--ink-faint)]"}`} style={{ background: isDone ? part.color : undefined }}>{isDone ? "✓" : pad(l.number)}</span>
                <Link href={`/lessons/${l.slug}`} className="font-semibold hover:underline">{l.title}</Link>
                <span className="ml-auto text-sm text-[var(--ink-soft)]">{q ? `Quiz ${q.correct}/${q.total}` : "Quiz not taken"}</span>
              </div>
              <div className="mt-2 pl-10 text-sm text-[var(--ink-soft)]">Deliverable: {deliverables[l.number]}</div>
              {notes.map(([k, v]) => <pre key={k} className="ml-10 mt-2 whitespace-pre-wrap rounded-lg bg-[var(--bg-soft)] p-3 font-mono text-xs">{v}</pre>)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
