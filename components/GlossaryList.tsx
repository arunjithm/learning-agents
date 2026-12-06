"use client";
import { useState } from "react";
import Link from "next/link";
import { glossary } from "@/content/reference";
import { lessons, pad, partById } from "@/content/course";

export function GlossaryList() {
  const [q, setQ] = useState("");
  const items = glossary
    .filter((g) => (g.term + " " + g.meaning).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.term.localeCompare(b.term));
  return (
    <div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${glossary.length} terms…`} autoFocus
        className="mt-8 w-full rounded-xl border border-[var(--line)] bg-[var(--bg-elev)] px-4 py-3 outline-none focus:border-[#818cf8]" />
      <div className="mt-6 grid gap-3">
        {items.map((g) => {
          const l = lessons.find((x) => x.number === g.lesson)!;
          const p = partById(l.part);
          return (
            <div key={g.term} className="card flex flex-col gap-1 p-5 sm:flex-row sm:items-start sm:gap-6">
              <div className="w-48 shrink-0 font-semibold">{g.term}</div>
              <div className="flex-1 text-[var(--ink-soft)]">{g.meaning}</div>
              <Link href={`/lessons/${l.slug}`} className="shrink-0 text-sm" style={{ color: p.color }}>Lesson {pad(l.number)} →</Link>
            </div>
          );
        })}
        {!items.length && <p className="text-[var(--ink-soft)]">No terms match “{q}”.</p>}
      </div>
    </div>
  );
}
