import Link from "next/link";
import type { ReactNode } from "react";
import { DiagramView } from "./diagrams/registry";
import { diagramIds } from "./diagrams/ids";
import { Worksheet } from "./Worksheet";
import { RepoExplorer } from "./RepoExplorer";
import { Levels, Level } from "./Levels";
import { lessons, pad, partById } from "@/content/course";

const calloutStyle: Record<string, { label: string; color: string; icon: string }> = {
  analogy: { label: "Analogy", color: "#c084fc", icon: "◐" },
  misconception: { label: "Misconception", color: "#f43f5e", icon: "✗" },
  insight: { label: "Insight", color: "var(--what)", icon: "✦" },
  principle: { label: "Principle", color: "var(--accent)", icon: "◆" },
  warning: { label: "Warning", color: "var(--why)", icon: "!" },
  hint: { label: "Hint", color: "var(--how)", icon: "?" },
  note: { label: "Note", color: "var(--ink-faint)", icon: "i" },
};

export function Callout({ type = "note", title, children }: { type?: string; title?: string; children: ReactNode }) {
  const s = calloutStyle[type] ?? calloutStyle.note;
  return (
    <aside className="callout relative overflow-hidden rounded-2xl border p-5 pl-6" style={{ borderColor: `color-mix(in srgb, ${s.color} 40%, transparent)`, background: `color-mix(in srgb, ${s.color} 7%, transparent)` }}>
      <span className="absolute inset-y-0 left-0 w-1" style={{ background: s.color }} />
      <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold" style={{ color: s.color }}>
        <span aria-hidden>{s.icon}</span>{title ?? s.label}
      </div>
      <div className="[&>p:first-child]:mt-0 [&>p+p]:mt-2 text-[1rem]">{children}</div>
    </aside>
  );
}

export function Compare({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 md:grid-cols-2">{children}</div>;
}
export function CompareItem({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="card p-5">
      <div className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">{title}</div>
      <div className="mt-2 [&>p]:mt-0">{children}</div>
    </div>
  );
}

function Figure({ caption, children, wide = true }: { caption?: string; children: ReactNode; wide?: boolean }) {
  return (
    <figure className={`not-prose card -mx-1 my-8 p-3 sm:mx-0 sm:p-6 ${wide ? "lg:-mx-16" : ""}`}>
      {children}
      {caption && <figcaption className="mt-3 border-t border-[var(--line)] pt-3 text-center text-sm text-[var(--ink-soft)]">{caption}</figcaption>}
    </figure>
  );
}

// <Diagram id="..."> renders the registered visual, or its MDX content as a styled fallback.
export function Diagram({ id, caption, children }: { id: string; caption?: string; children?: ReactNode; interactive?: boolean; animated?: boolean; loop?: boolean }) {
  const has = diagramIds.includes(id);
  if (!has && !children) return null;
  return (
    <Figure caption={caption}>
      {has ? <DiagramView id={id} /> : <div className="prose-lesson diagram-fallback text-[0.98rem]">{children}</div>}
    </Figure>
  );
}

export function StepThrough({ diagram, children }: { diagram: string; children: ReactNode }) {
  const has = diagramIds.includes(diagram);
  return (
    <Figure>
      {has ? <DiagramView id={diagram} /> : null}
      <div className={`prose-lesson text-[0.98rem] ${has ? "mt-5 border-t border-[var(--line)] pt-4" : ""}`}>{children}</div>
    </Figure>
  );
}

export function Hero({ diagram }: { diagram: string }) {
  if (!diagramIds.includes(diagram)) return null;
  return <div className="not-prose my-6 lg:-mx-16"><DiagramView id={diagram} /></div>;
}

export function Takeaway({ children }: { children: ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--accent)]/40 bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] p-6 text-xl font-medium leading-relaxed">
      <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Remember this</div>
      <div className="[&>p]:mt-0">{children}</div>
    </div>
  );
}

export function NextLesson({ number, teaser }: { number: number; teaser: string }) {
  const l = lessons.find((x) => x.number === number);
  if (!l) return null;
  const part = partById(l.part);
  return (
    <Link href={`/lessons/${l.slug}`} className="not-prose group mt-10 block rounded-2xl border border-[var(--line)] p-6 no-underline transition hover:-translate-y-0.5 hover:border-[var(--accent)]">
      <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: part.color }}>Next · Lesson {pad(l.number)}</div>
      <div className="mt-1 text-xl font-semibold text-[var(--ink)]">{l.title} <span className="inline-block transition group-hover:translate-x-1">→</span></div>
      <p className="mt-2 text-[var(--ink-soft)]">{teaser}</p>
    </Link>
  );
}

function Table(props: React.ComponentProps<"table">) {
  return <div className="table-wrap"><table {...props} /></div>;
}

export const baseComponents = { Callout, Compare, CompareItem, Diagram, StepThrough, Hero, Takeaway, NextLesson, Worksheet, RepoExplorer, Levels, Level, table: Table };
