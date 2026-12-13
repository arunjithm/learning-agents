import Link from "next/link";
import { lessons, parts, pad, type Part } from "@/content/course";
import { availableLessons } from "@/lib/lessons";
import { HomeHero } from "@/components/HomeHero";

const method = [
  { k: "WHY", d: "Why does this exist? What problem does it solve?", c: "var(--why)" },
  { k: "WHAT", d: "What exactly is it, and how is it different from similar ideas?", c: "var(--what)" },
  { k: "HOW", d: "How does it work inside, and how would you build it?", c: "var(--how)" },
  { k: "PRACTICE", d: "An exercise and a design deliverable for your own system.", c: "#c084fc" },
  { k: "CHECK", d: "A short quiz with explanations for every answer.", c: "#fb7185" },
];

export default function Home() {
  const ready = availableLessons();
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(50% 60% at 70% 10%, color-mix(in srgb, #818cf8 22%, transparent), transparent 70%), radial-gradient(40% 50% at 10% 30%, color-mix(in srgb, #2dd4bf 14%, transparent), transparent 70%)" }} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-5 pb-12 pt-10 sm:pb-16 sm:pt-16 lg:grid-cols-[1fr_1.15fr]">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg-elev)] px-3 py-1 text-xs text-[var(--ink-soft)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--how)]" /> {lessons.length} lessons · {parts.length} parts · no framework required
            </div>
            <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">
              Learn how AI agents <span className="bg-gradient-to-r from-[#818cf8] via-[#2dd4bf] to-[#fbbf24] bg-clip-text text-transparent">really work</span>.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--ink-soft)]">
              Imagine a small software company inside your computer: you are the Product Owner, and a team of specialised AI agents turns your idea into tested software.
              This course explains every part of that system, why it exists and how it works, before you choose a single framework.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/lessons/${lessons[0].slug}`} className="rounded-xl bg-[#818cf8] px-4 sm:px-5 py-3 font-semibold text-[#0b1020] transition hover:-translate-y-0.5">Start Lesson 01 →</Link>
              <Link href="#roadmap" className="rounded-xl border border-[var(--line)] px-4 sm:px-5 py-3 font-semibold transition hover:border-[var(--ink-faint)]">See the roadmap</Link>
            </div>
          </div>
          <div className="card min-w-0 p-3 sm:p-5"><HomeHero /></div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-5 py-12">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--ink-faint)]">How every lesson works</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
          {method.map((m, i) => (
            <div key={m.k} className="card relative p-4 last:col-span-2 sm:p-5 lg:last:col-span-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold tracking-widest" style={{ color: m.c }}>{m.k}</span>
                <span className="font-mono text-xs text-[var(--ink-faint)]">{i + 1}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">{m.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="roadmap" className="mx-auto max-w-6xl scroll-mt-20 px-4 sm:px-5 py-12">
        <h2 className="text-3xl font-bold tracking-tight">The roadmap</h2>
        <p className="mt-2 max-w-2xl text-[var(--ink-soft)]">From the difference between a model and an agent, to a working multi-agent system you design and build yourself.</p>
        <div className="mt-10 flex flex-col gap-10">
          {parts.filter((p) => !p.track).map((p) => (
            <div key={p.id} className="grid gap-5 lg:grid-cols-[240px_1fr]">
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: p.color }}>Part {p.number}</div>
                <div className="mt-1 text-xl font-semibold">{p.title}</div>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">{p.blurb}</p>
              </div>
              <LessonCards part={p} ready={ready} />
            </div>
          ))}
        </div>

        {parts.filter((p) => p.track).map((p) => (
          <details key={p.id} id={p.id} className="track card group mt-12 scroll-mt-20 overflow-hidden" style={{ borderColor: `color-mix(in srgb, ${p.color} 45%, var(--line))` }}>
            <summary className="relative flex cursor-pointer list-none flex-wrap items-center gap-4 p-5 sm:p-6">
              <span className="pointer-events-none absolute inset-0 opacity-70" style={{ background: `radial-gradient(60% 120% at 0% 0%, color-mix(in srgb, ${p.color} 18%, transparent), transparent 70%)` }} />
              <div className="relative min-w-0 flex-1">
                <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: p.color }}>Part {p.number} · Learning path · 3 levels</div>
                <div className="mt-1 text-2xl font-bold tracking-tight">{p.title}</div>
                <p className="mt-1 max-w-3xl text-sm text-[var(--ink-soft)]">{p.blurb}</p>
              </div>
              <span className="relative rounded-full border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--ink-soft)]">
                <span className="group-open:hidden">Show {lessons.filter((l) => l.part === p.id).length} lessons ▾</span>
                <span className="hidden group-open:inline">Hide lessons ▴</span>
              </span>
            </summary>
            <div className="border-t border-[var(--line)] p-5 sm:p-6">
              <LessonCards part={p} ready={ready} />
              {p.track && <Link href={p.track.href} className="mt-5 inline-block text-sm font-semibold underline" style={{ color: p.color }}>Open the {p.track.label} hub: overview, levels and sources →</Link>}
            </div>
          </details>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-5 py-12">
        <div className="card grid gap-6 p-8 md:grid-cols-[1fr_1fr]">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-[var(--why)]">The running example</div>
            <h2 className="mt-2 text-2xl font-bold">One project, start to finish</h2>
            <p className="mt-3 text-[var(--ink-soft)]">Every lesson moves the same app forward: <strong className="text-[var(--ink)]">ProjectTracker</strong>, a task management tool with sign-up, projects and tasks. By Lesson 14 you will have designed the agents, workflow, knowledge store, tools, evaluations and guardrails that build it.</p>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-[var(--how)]">One rule</div>
            <p className="mt-2 text-lg leading-relaxed">No framework, library or technology is recommended before we explain what problem it solves, why we need it and what the alternatives are.</p>
            <Link href="/principles" className="mt-4 inline-block text-sm text-[#818cf8] underline">Read the 15 design principles →</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function LessonCards({ part: p, ready }: { part: Part; ready: number[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {lessons.filter((l) => l.part === p.id).map((l) => {
        const ok = ready.includes(l.number);
        return (
          <Link key={l.slug} href={`/lessons/${l.slug}`}
            className="group card relative overflow-hidden p-5 transition hover:-translate-y-0.5"
            style={{ borderColor: ok ? `color-mix(in srgb, ${p.color} 35%, var(--line))` : undefined }}>
            <span className="absolute inset-x-0 top-0 h-0.5" style={{ background: ok ? p.color : "var(--line)" }} />
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[var(--ink-faint)]">Lesson {pad(l.number)}</span>
              {ok ? <span style={{ color: p.color }}>Ready</span> : <span className="text-[var(--ink-faint)]">Coming soon</span>}
            </div>
            <div className="mt-1.5 font-semibold leading-snug">{l.title}</div>
            <p className="mt-1.5 text-sm text-[var(--ink-soft)]">{l.question}</p>
          </Link>
        );
      })}
    </div>
  );
}
