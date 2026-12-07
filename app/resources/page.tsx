import type { Metadata } from "next";
import Link from "next/link";
import { lessons, pad } from "@/content/course";

export const metadata: Metadata = { title: "Code samples", description: "Small, runnable Python programs that accompany the lessons. No framework and no API key needed." };

const samples = [
  { file: "mini_agent.py", lesson: 1, what: "A complete agent loop (reason, act, observe) with a scripted model, so it runs offline." },
  { file: "mini_orchestrator.py", lesson: 5, what: "Explicit workflow state, transitions, a retry limit and a human approval gate." },
  { file: "toy_retriever.py", lesson: 7, what: "Retrieval that filters by status, so superseded documents are never used." },
  { file: "tiny_evals.py", lesson: 10, what: "An eval runner with test cases, expected behaviour and hard gates." },
  { file: "policy_gate.py", lesson: 11, what: "A policy check outside the model: allow, ask for approval, or deny." },
  { file: "router.py", lesson: 12, what: "A rule-based model router with sensitivity rules and a fallback." },
  { file: "budget_guard.py", lesson: 17, what: "A run guard that stops a looping agent on step count, time, dollars or repeated tool calls." },
];

export default function Resources() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-5 sm:py-16">
      <h1 className="text-4xl font-bold tracking-tight">Code samples</h1>
      <p className="mt-3 max-w-2xl text-lg text-[var(--ink-soft)]">
        Six short Python programs that make the course ideas concrete. Each runs with plain Python 3, with no framework, no packages and no API key:
      </p>
      <pre className="mt-4 w-fit rounded-xl border border-[var(--line)] bg-[var(--code-bg)] px-4 py-3 font-mono text-sm">python3 mini_agent.py</pre>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {samples.map((s) => {
          const l = lessons.find((x) => x.number === s.lesson)!;
          return (
            <div key={s.file} className="card flex flex-col p-5">
              <div className="font-mono text-sm font-semibold">{s.file}</div>
              <p className="mt-2 flex-1 text-sm text-[var(--ink-soft)]">{s.what}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                <a href={`/code/${s.file}`} download className="rounded-lg bg-[var(--accent)] px-3 py-1.5 font-medium text-[#0b1020]">Download</a>
                <a href={`/code/${s.file}`} target="_blank" rel="noreferrer" className="rounded-lg border border-[var(--line)] px-3 py-1.5 hover:border-[var(--ink-faint)]">View</a>
                <Link href={`/lessons/${l.slug}`} className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Lesson {pad(l.number)} →</Link>
              </div>
            </div>
          );
        })}
      </div>
      <h2 className="mt-14 text-2xl font-bold tracking-tight">Sample project: agents and skills</h2>
      <p className="mt-2 max-w-2xl text-[var(--ink-soft)]">
        ProjectTracker Mini, the repository used in Lesson 16: two Claude Code subagents, three skills, project memory, permissions, a small Python app and its tests.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {[
          { file: "projecttracker-mini-starter.zip", what: "The starting point. Unzip it, run the tests, then follow the Lesson 16 walkthrough with Claude Code." },
          { file: "projecttracker-mini-finished.zip", what: "The state after the walkthrough: CSV export, its tests, the security fix and the 0.2.0 changelog entry." },
        ].map((z) => (
          <div key={z.file} className="card flex flex-col p-5">
            <div className="font-mono text-sm font-semibold">{z.file}</div>
            <p className="mt-2 flex-1 text-sm text-[var(--ink-soft)]">{z.what}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
              <a href={`/samples/${z.file}`} download className="rounded-lg bg-[var(--accent)] px-3 py-1.5 font-medium text-[#0b1020]">Download</a>
              <Link href="/lessons/sample-project-walkthrough" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Lesson 16 →</Link>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-8 text-sm text-[var(--ink-faint)]">
        The &quot;models&quot; in these programs are scripted stand-ins. Once you understand the loop, replace them with a real model call from the provider of your choice.
      </p>
    </div>
  );
}
