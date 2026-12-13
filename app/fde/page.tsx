import Link from "next/link";
import type { Metadata } from "next";
import { lessons, pad, partById } from "@/content/course";
import { availableLessons } from "@/lib/lessons";
import { DiagramView } from "@/components/diagrams/registry";
import { LevelPicker } from "@/components/Levels";

export const metadata: Metadata = {
  title: "Claude FDE path",
  description: "The Claude Forward Deployed Engineer path, explained at beginner, intermediate and expert level: AI fluency, the Claude platform, Claude Code, MCP, skills, delivery and enterprise adoption.",
};

const PATH_URL = "https://anthropic-partners.skilljar.com/path/claude-fde";
const ACADEMY = "https://anthropic.skilljar.com";

// The official path's courses, and where each one is covered here.
// "public" links go to the free Anthropic Academy version where one exists.
const courses: { name: string; covers: string; lesson: number; public?: string }[] = [
  { name: "AI Capabilities and Limitations", covers: "How models work and where they fail", lesson: 18, public: ACADEMY },
  { name: "AI Fluency for Builders", covers: "The 4D framework: delegation, description, discernment, diligence", lesson: 18, public: `${ACADEMY}/ai-fluency-for-builders` },
  { name: "Claude Platform & Model Foundations", covers: "Entry point, capability features, model, context", lesson: 19 },
  { name: "Choosing the right Claude model", covers: "Matching model to task, speed and volume", lesson: 19 },
  { name: "Claude Platform 101", covers: "API calls, the agent loop, tools, thinking, MCP, context", lesson: 19, public: `${ACADEMY}/claude-platform-101` },
  { name: "Claude Code 101", covers: "The agentic loop, workflows, CLAUDE.md, subagents, hooks", lesson: 20, public: `${ACADEMY}/claude-code-101` },
  { name: "Claude Code in Action", covers: "Steering long runs, permission modes, hooks, automation, verification", lesson: 20, public: `${ACADEMY}/claude-code-in-action` },
  { name: "Introduction to Model Context Protocol", covers: "Servers, clients, tools, resources, prompts", lesson: 21, public: `${ACADEMY}/introduction-to-model-context-protocol` },
  { name: "Introduction to Agent Skills", covers: "SKILL.md, progressive disclosure, sharing, troubleshooting", lesson: 22, public: `${ACADEMY}/introduction-to-agent-skills` },
  { name: "Delivery Methodology", covers: "Qualifying use cases, pilots, baselines, adoption risk", lesson: 23 },
  { name: "Driving Enterprise Adoption of Claude", covers: "A three-phase path from setup to everyday use", lesson: 24 },
];

const levelInfo = [
  { name: "Beginner", color: "#38bdf8", who: "You're curious about the FDE role, or new to building with AI.", get: "Plain-language explanations, analogies and one worked example per idea. No code needed." },
  { name: "Intermediate", color: "#fbbf24", who: "You write software and have used Claude or another assistant.", get: "How it works, real configuration and code, and the decisions you'd make on a project." },
  { name: "Expert", color: "#f472b6", who: "You already deliver AI systems for customers.", get: "Trade-offs, failure modes, governance and scale: what goes wrong in week six and how to prevent it." },
];

export default function FdePage() {
  const part = partById("fde");
  const items = lessons.filter((l) => l.part === "fde");
  const ready = availableLessons();
  return (
    <div style={{ ["--accent" as string]: part.color }}>
      <header className="relative overflow-hidden border-b border-[var(--line)]">
        <div className="pointer-events-none absolute inset-0 opacity-70" style={{ background: `radial-gradient(60% 80% at 15% 0%, color-mix(in srgb, ${part.color} 24%, transparent), transparent 70%)` }} />
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-5 sm:pt-14">
          <Link href="/#fde" className="text-sm text-[var(--ink-soft)] hover:text-[var(--ink)]">← Roadmap</Link>
          <div className="mt-6 text-sm font-semibold uppercase tracking-widest" style={{ color: part.color }}>Part {part.number} · Learning path · {items.length} lessons · 3 levels</div>
          <h1 className="mt-3 max-w-4xl text-[2.2rem] font-bold leading-[1.1] tracking-tight sm:text-5xl">Becoming a Claude Forward Deployed Engineer</h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-[var(--ink-soft)]">
            A Forward Deployed Engineer (FDE) sits with a customer, finds the problem worth solving, builds the Claude solution inside their systems, proves it works, and helps the whole company adopt it.
            This path walks through the skills Anthropic&apos;s Claude FDE learning path covers, rewritten in our own words, with diagrams you can play with and three reading levels.
          </p>
          <div className="mt-7"><LevelPicker /></div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 sm:px-5">
        <section className="py-10">
          <div className="card p-3 sm:p-6"><DiagramView id="fde-loop" /></div>
        </section>

        <section className="py-6">
          <h2 className="text-2xl font-bold tracking-tight">Pick your level once</h2>
          <p className="mt-2 max-w-3xl text-[var(--ink-soft)]">Every lesson in this path has the same sections at three depths. Your choice above applies to every lesson and is remembered on this device. Switch at any time, or choose &quot;All levels&quot; to read them in order.</p>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {levelInfo.map((l) => (
              <div key={l.name} className="card relative overflow-hidden p-5">
                <span className="absolute inset-x-0 top-0 h-0.5" style={{ background: l.color }} />
                <div className="font-semibold" style={{ color: l.color }}>{l.name}</div>
                <p className="mt-2 text-sm">{l.who}</p>
                <p className="mt-2 text-sm text-[var(--ink-soft)]">{l.get}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="py-10">
          <h2 className="text-2xl font-bold tracking-tight">The lessons</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {items.map((l) => {
              const ok = ready.includes(l.number);
              return (
                <Link key={l.slug} href={`/lessons/${l.slug}`} className="group card relative overflow-hidden p-5 transition hover:-translate-y-0.5"
                  style={{ borderColor: ok ? `color-mix(in srgb, ${part.color} 35%, var(--line))` : undefined }}>
                  <span className="absolute inset-x-0 top-0 h-0.5" style={{ background: ok ? part.color : "var(--line)" }} />
                  <div className="font-mono text-xs text-[var(--ink-faint)]">Lesson {pad(l.number)}</div>
                  <div className="mt-1.5 font-semibold leading-snug">{l.title}</div>
                  <p className="mt-1.5 text-sm text-[var(--ink-soft)]">{l.question}</p>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="py-6">
          <h2 className="text-2xl font-bold tracking-tight">How the official path maps to these lessons</h2>
          <p className="mt-2 max-w-3xl text-[var(--ink-soft)]">The official path has 11 short courses (about 9.5 hours). We grouped them into 7 lessons by the job they help you do.</p>
          <div className="table-wrap mt-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[var(--ink-faint)]"><th className="py-2 pr-4">Official course</th><th className="py-2 pr-4">What it covers</th><th className="py-2 pr-4">Here</th><th className="py-2">Free version</th></tr>
              </thead>
              <tbody>
                {courses.map((c) => {
                  const l = lessons.find((x) => x.number === c.lesson);
                  return (
                    <tr key={c.name} className="border-t border-[var(--line)] align-top">
                      <td className="py-2.5 pr-4 font-medium">{c.name}</td>
                      <td className="py-2.5 pr-4 text-[var(--ink-soft)]">{c.covers}</td>
                      <td className="py-2.5 pr-4">{l && <Link href={`/lessons/${l.slug}`} className="whitespace-nowrap underline" style={{ color: part.color }}>Lesson {pad(l.number)}</Link>}</td>
                      <td className="py-2.5">{c.public ? <a href={c.public} className="underline" rel="noopener noreferrer" target="_blank">Anthropic Academy</a> : <span className="text-[var(--ink-faint)]">Partners only</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="py-10">
          <div className="card p-6 sm:p-8">
            <div className="text-xs font-semibold uppercase tracking-widest text-[var(--why)]">Sources and honesty</div>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[var(--ink-soft)]">
              <li>The official <a href={PATH_URL} className="underline" rel="noopener noreferrer" target="_blank">Claude Forward Deployed Engineer path</a> is on Anthropic&apos;s partner academy, open to people whose employer is in the Claude Partner Network. Completing it here does not give you a badge or certificate.</li>
              <li>Seven of its courses have free versions on <a href={ACADEMY} className="underline" rel="noopener noreferrer" target="_blank">Anthropic Academy</a>. We worked from their public outlines and from Anthropic&apos;s documentation, and wrote every explanation, example and diagram ourselves.</li>
              <li>&quot;Delivery Methodology&quot;, &quot;Driving Enterprise Adoption&quot; and &quot;Platform &amp; Model Foundations&quot; have no public syllabus. Lessons 23 and 24, and parts of Lesson 19, follow the course descriptions and common delivery practice, and say so where they do.</li>
              <li>Claude&apos;s products change quickly. Facts were checked in December 2026; check the linked documentation before relying on a specific setting or price.</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
