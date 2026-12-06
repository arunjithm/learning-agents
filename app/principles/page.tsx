import type { Metadata } from "next";
import Link from "next/link";
import { principles } from "@/content/reference";
import { lessons, pad, partById } from "@/content/course";

export const metadata: Metadata = { title: "Design principles" };

export default function Principles() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-14">
      <h1 className="text-4xl font-bold tracking-tight">15 design principles</h1>
      <p className="mt-3 max-w-2xl text-[var(--ink-soft)]">The ideas to carry through every design decision in an agent-driven system. Each links to the lesson that explains it.</p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {principles.map((p, i) => {
          const l = lessons.find((x) => x.number === p.lesson)!;
          const part = partById(l.part);
          return (
            <div key={i} className="card relative flex flex-col justify-between overflow-hidden p-6">
              <span className="absolute inset-x-0 top-0 h-0.5" style={{ background: part.color }} />
              <div>
                <div className="font-mono text-3xl font-bold" style={{ color: part.color }}>{pad(i + 1)}</div>
                <p className="mt-3 text-lg font-medium leading-snug">{p.text}</p>
              </div>
              <Link href={`/lessons/${l.slug}`} className="mt-5 text-sm text-[var(--ink-soft)] hover:text-[var(--ink)]">Lesson {pad(l.number)}: {l.short} →</Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
