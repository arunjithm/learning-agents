"use client";
// In-lesson diagrams for lessons 02–12. Flow diagrams are data for FlowAnim; the rest are small interactive widgets.
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import FlowAnim, { type FlowBeat, type FlowEdge, type FlowNode } from "./FlowAnim";
import { StepControls, Toggle } from "./ui";

type Cfg = { title: string; width?: number; height: number; nodes: FlowNode[]; edges: FlowEdge[]; script: FlowBeat[]; beat?: number };
const flow = (c: Cfg) => function Flow() {
  return <FlowAnim title={c.title} width={c.width ?? 760} height={c.height} nodes={c.nodes} edges={c.edges} script={c.script} beat={c.beat ?? 1400} />;
};

/* ---------- L02: multi-agent architecture ---------- */
const maAgents = [["Product", "requirements", 110], ["Architect", "design", 290], ["Developer", "code", 470], ["QA", "test results", 650]] as const;
export const MultiAgentArchitecture = flow({
  title: "An orchestrator hands each specialised agent its task and inputs, and collects its output",
  height: 270,
  nodes: [
    { id: "obj", x: 110, y: 50, w: 140, label: "Objective", kind: "pill", tone: "human" },
    { id: "orch", x: 400, y: 50, w: 220, label: "Orchestrator", sub: "order · inputs · outputs" },
    ...maAgents.map(([l, s, x], i) => ({ id: `a${i}`, x, y: 210, w: 140, label: l, sub: s, tone: "good" as const })),
  ],
  edges: [
    { id: "o", from: "obj", to: "orch" },
    ...maAgents.flatMap(([, , x], i) => [
      { id: `t${i}`, from: "orch", to: `a${i}`, via: [[x - 14, 130]] as [number, number][] },
      { id: `r${i}`, from: `a${i}`, to: "orch", via: [[x + 14, 130]] as [number, number][], dashed: true },
    ]),
  ],
  script: [
    { edges: ["o"], nodes: ["obj", "orch"], note: "The objective goes to the orchestrator, not to any one agent." },
    { edges: ["t0"], nodes: ["a0"], note: "Task 1 goes to the Product Agent, with the objective as input." },
    { edges: ["r0", "t1"], nodes: ["orch", "a1"], note: "Its requirements come back and become the Architect's input." },
    { edges: ["r1", "t2"], nodes: ["orch", "a2"], note: "The approved design becomes the Developer's input." },
    { edges: ["r2", "t3"], nodes: ["orch", "a3"], note: "The code goes to QA. The orchestrator never writes code itself." },
    { edges: ["r3"], nodes: ["orch"], note: "Test results come back; the orchestrator decides what happens next." },
  ],
});

/* ---------- L02: three execution patterns ---------- */
export const ThreePatterns = flow({
  title: "Sequential, parallel and conditional execution side by side",
  height: 372,
  nodes: [
    { id: "L1", x: 60, y: 45, w: 100, label: "Sequential", kind: "ghost" },
    { id: "s1", x: 210, y: 45, w: 120, label: "Product" }, { id: "s2", x: 370, y: 45, w: 120, label: "Architect" },
    { id: "s3", x: 530, y: 45, w: 120, label: "Developer" }, { id: "s4", x: 690, y: 45, w: 110, label: "QA" },
    { id: "L2", x: 60, y: 165, w: 100, label: "Parallel", kind: "ghost" },
    { id: "p0", x: 210, y: 165, w: 120, label: "Architecture", sub: "approved" },
    { id: "p1", x: 400, y: 115, w: 130, h: 34, label: "Database schema", tone: "good" },
    { id: "p2", x: 400, y: 165, w: 130, h: 34, label: "API contract", tone: "good" },
    { id: "p3", x: 400, y: 215, w: 130, h: 34, label: "UI spec", tone: "good" },
    { id: "pj", x: 600, y: 165, w: 140, label: "Join", sub: "do they fit together?", tone: "warn" },
    { id: "L3", x: 60, y: 300, w: 100, label: "Conditional", kind: "ghost" },
    { id: "c0", x: 210, y: 300, w: 120, label: "Developer" },
    { id: "c1", x: 390, y: 300, w: 120, h: 62, label: "Tests pass?", kind: "diamond", tone: "warn" },
    { id: "c2", x: 610, y: 300, w: 140, label: "Review", tone: "good" },
  ],
  edges: [
    { id: "e1", from: "s1", to: "s2" }, { id: "e2", from: "s2", to: "s3" }, { id: "e3", from: "s3", to: "s4" },
    { id: "f1", from: "p0", to: "p1" }, { id: "f2", from: "p0", to: "p2" }, { id: "f3", from: "p0", to: "p3" },
    { id: "j1", from: "p1", to: "pj" }, { id: "j2", from: "p2", to: "pj" }, { id: "j3", from: "p3", to: "pj" },
    { id: "g0", from: "c0", to: "c1" },
    { id: "gy", from: "c1", to: "c2", label: "yes", labelAt: [500, 290] },
    { id: "gn", from: "c1", to: "c0", via: [[390, 346], [210, 346]], dashed: true, label: "no: fix the defects", labelAt: [300, 362] },
  ],
  script: [
    { edges: ["e1"], nodes: ["s1", "s2"], note: "Sequential: each step needs the previous step's output." },
    { edges: ["e2", "e3"], nodes: ["s3", "s4"], note: "Simple and predictable, but nothing overlaps." },
    { edges: ["f1", "f2", "f3"], nodes: ["p0", "p1", "p2", "p3"], note: "Parallel: genuinely independent tasks run at the same time." },
    { edges: ["j1", "j2", "j3"], nodes: ["pj"], note: "A join step checks the parallel results are consistent." },
    { edges: ["g0"], nodes: ["c0", "c1"], note: "Conditional: the next step depends on an observed result." },
    { edges: ["gn"], nodes: ["c0"], note: "Tests fail, so the work goes back to development." },
    { edges: ["g0", "gy"], nodes: ["c1", "c2"], note: "Tests pass, so it moves on to review." },
  ],
});

/* ---------- L02: context drift ---------- */
export const ContextDrift = flow({
  title: "Each agent works from a different version of the truth, so the result is inconsistent",
  height: 300,
  nodes: [
    { id: "t", x: 110, y: 150, w: 170, label: "Requirements v3", sub: "the current truth", tone: "good" },
    { id: "a", x: 420, y: 50, w: 210, label: "Architect", sub: "got a summary: rule missing", tone: "warn" },
    { id: "d", x: 420, y: 150, w: 210, label: "Developer", sub: "uses an old architecture", tone: "warn" },
    { id: "q", x: 420, y: 250, w: 210, label: "QA", sub: "tests against v2", tone: "warn" },
    { id: "o", x: 670, y: 150, w: 140, label: "Inconsistent app", kind: "pill", tone: "bad" },
  ],
  edges: [
    { id: "ta", from: "t", to: "a", dashed: true, label: "summarised", labelAt: [230, 80] },
    { id: "td", from: "t", to: "d", dashed: true, label: "second-hand", labelAt: [253, 140] },
    { id: "tq", from: "t", to: "q", dashed: true, label: "stale copy", labelAt: [230, 236] },
    { id: "ao", from: "a", to: "o" }, { id: "do", from: "d", to: "o" }, { id: "qo", from: "q", to: "o" },
  ],
  script: [
    { nodes: ["t"], note: "One document holds the current, approved requirements." },
    { edges: ["ta"], nodes: ["a"], note: "The Architect only sees a summary, and an important business rule is lost." },
    { edges: ["td"], nodes: ["d"], note: "The Developer builds from an architecture that has since changed." },
    { edges: ["tq"], nodes: ["q"], note: "QA tests against last week's version." },
    { edges: ["ao", "do", "qo"], nodes: ["o"], note: "Every agent did good work, yet the parts don't fit. The fix is shared, versioned knowledge." },
  ],
});

/* ---------- L03: memory vs state ---------- */
export function MemoryVsState() {
  const stages = [["Requirements", "done"], ["Architecture", "done"], ["Development", "now"], ["Testing", "todo"], ["Review", "todo"]] as const;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-[var(--line)] p-4">
        <div className="text-xs font-semibold uppercase tracking-widest text-[var(--why)]">Memory</div>
        <div className="mt-1 text-lg font-semibold">What do I know?</div>
        <ul className="mt-3 space-y-2 text-sm">
          {["Coding standard: type hints on every function", "ADR-003: use PostgreSQL, approved", "Product Owner prefers email sign-in", "Last time, password tests were flaky"].map((m, i) => (
            <li key={m} className="reveal rounded-lg bg-[var(--bg-soft)] px-3 py-2" style={{ animationDelay: `${0.2 + i * 0.25}s` }}>{m}</li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-[var(--ink-faint)]">Retrieved when relevant. Changes slowly.</p>
      </div>
      <div className="rounded-xl border border-[var(--line)] p-4">
        <div className="text-xs font-semibold uppercase tracking-widest text-[var(--how)]">State</div>
        <div className="mt-1 text-lg font-semibold">Where does the work stand?</div>
        <ol className="mt-3 space-y-2 text-sm">
          {stages.map(([s, st], i) => (
            <li key={s} className="reveal flex items-center gap-3 rounded-lg px-3 py-2" style={{ animationDelay: `${0.2 + i * 0.25}s`, background: st === "now" ? "color-mix(in srgb, var(--how) 16%, transparent)" : undefined }}>
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${st === "done" ? "bg-[var(--how)] text-black" : st === "now" ? "border-2 border-[var(--how)]" : "border border-[var(--line)]"}`}>{st === "done" ? "✓" : ""}</span>
              <span className={st === "todo" ? "text-[var(--ink-faint)]" : ""}>{s}</span>
              <span className="ml-auto text-xs text-[var(--ink-faint)]">{st === "done" ? "approved" : st === "now" ? "in progress" : "waiting"}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-[var(--ink-faint)]">Read by the orchestrator. Changes every step, and is saved so work can resume.</p>
      </div>
    </div>
  );
}

/* ---------- L03: permission ladder ---------- */
const tiers = [
  { n: 4, name: "Irreversible or external", ex: "deploy, delete data, send messages, touch production", rule: "Human approval for every action", color: "#f43f5e", who: ["Release (prepares only)"] },
  { n: 3, name: "Execute approved commands", ex: "run tests, run the linter, build", rule: "Allow-listed commands, inside a sandbox", color: "#fbbf24", who: ["Developer", "QA"] },
  { n: 2, name: "Write in the workspace", ex: "edit code, write tests, update documents", rule: "Own area only; every change logged", color: "#2dd4bf", who: ["Product", "Architect", "Developer", "QA"] },
  { n: 1, name: "Read", ex: "read files, search knowledge, inspect logs", rule: "Allowed by default", color: "#818cf8", who: ["Every agent, incl. Reviewer"] },
];
export function PermissionLadder() {
  const [sel, setSel] = useState(0);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[1.2fr_1fr]">
      <div className="flex flex-col gap-2">
        {tiers.map((t, i) => (
          <button key={t.n} onClick={() => setSel(i)} style={{ marginLeft: `${(3 - i) * 0}px`, borderColor: sel === i ? t.color : "var(--line)", background: sel === i ? `color-mix(in srgb, ${t.color} 14%, transparent)` : undefined }}
            className="flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-sm font-bold text-[#0b1020]" style={{ background: t.color }}>{t.n}</span>
            <span>
              <span className="block font-semibold">{t.name}</span>
              <span className="block text-xs text-[var(--ink-soft)]">{t.ex}</span>
            </span>
          </button>
        ))}
        <div className="mt-1 flex justify-between text-xs text-[var(--ink-faint)]"><span>↑ more risk, more control</span><span>tap a tier</span></div>
      </div>
      <div className="rounded-xl border border-[var(--line)] p-4">
        <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: tiers[sel].color }}>Tier {tiers[sel].n}</div>
        <div className="mt-1 text-lg font-semibold">{tiers[sel].name}</div>
        <div className="mt-3 text-sm"><span className="text-[var(--ink-faint)]">Rule: </span>{tiers[sel].rule}</div>
        <div className="mt-3 text-sm text-[var(--ink-faint)]">Agents at this tier</div>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {tiers[sel].who.map((w) => <span key={w} className="rounded-full border border-[var(--line)] px-2.5 py-1 text-xs">{w}</span>)}
        </div>
      </div>
    </div>
  );
}

/* ---------- L03: ten-step execution loop ---------- */
const loopSteps = [
  ["Receive objective", "The Developer Agent receives the task: implement user registration."],
  ["Load instructions", "It reads its role, coding standards and constraints."],
  ["Retrieve knowledge", "It retrieves the relevant requirements, architecture decisions and API specs."],
  ["Inspect workflow state", "It confirms requirements and architecture are approved and implementation is authorised."],
  ["Reason and select an action", "It decides which files to inspect or modify."],
  ["Check permissions", "The system checks whether the proposed action is allowed."],
  ["Execute tools", "It reads files, edits code and runs the approved commands."],
  ["Observe results", "It examines command output, test results and errors."],
  ["Evaluate completion", "It checks the work against the acceptance criteria. Not done? Back to step 5."],
  ["Update state and report", "It records what was completed, what failed and what needs attention."],
];
export function ExecutionLoop() {
  const [step, setStep] = useState(0);
  const R = 120, cx = 170, cy = 150;
  const pos = (i: number) => {
    const a = -Math.PI / 2 + (i / loopSteps.length) * Math.PI * 2;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-4 md:grid-cols-[340px_1fr]">
      <svg viewBox="0 0 340 300" className="diagram-text mx-auto h-auto w-full max-w-[340px]" role="img" aria-label="Ten steps arranged in a loop">
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--line)" strokeWidth="1.5" strokeDasharray="4 5" />
        <path d={`M ${pos(8)[0]} ${pos(8)[1]} Q ${cx} ${cy} ${pos(4)[0]} ${pos(4)[1]}`} fill="none" stroke={step === 8 ? "var(--accent)" : "var(--line)"} strokeWidth="1.5" strokeDasharray="4 4" />
        <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fill="var(--ink-faint)">iterate until done</text>
        {loopSteps.map((s, i) => {
          const [x, y] = pos(i);
          const on = i === step, past = i < step;
          return (
            <g key={s[0]} onClick={() => setStep(i)} style={{ cursor: "pointer" }}>
              <circle cx={x} cy={y} r={on ? 17 : 14} fill={on ? "var(--accent)" : past ? "color-mix(in srgb, var(--accent) 30%, var(--bg-elev))" : "var(--bg-elev)"} stroke={on || past ? "var(--accent)" : "var(--line)"} strokeWidth="1.5" style={{ transition: "all 250ms" }} />
              <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={on ? "#0b1020" : "var(--ink)"}>{i + 1}</text>
            </g>
          );
        })}
      </svg>
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Step {step + 1} of 10</div>
        <div className="mt-1 text-xl font-semibold">{loopSteps[step][0]}</div>
        <p className="mt-2 min-h-[3em] text-[var(--ink-soft)]">{loopSteps[step][1]}</p>
        <StepControls step={step} total={loopSteps.length} onChange={setStep} labels={loopSteps.map((s) => s[0])} />
      </div>
    </div>
  );
}

/* ---------- L04: ReAct terminal replay ---------- */
const reactLines: [string, string][] = [
  ["Thought", "One test in the auth suite fails. Read the failure before changing anything."],
  ["Action", "run_tests(\"tests/test_auth.py\")"],
  ["Observation", "FAILED test_register_rejects_duplicate_email: expected 409, got 201"],
  ["Thought", "Duplicate emails aren't being checked. Look at register()."],
  ["Action", "read_file(\"src/auth/register.py\")"],
  ["Observation", "register() inserts the user without checking for an existing email."],
  ["Thought", "Check for an existing email before inserting; return 409 if found."],
  ["Action", "edit_file(\"src/auth/register.py\", +4 lines)"],
  ["Observation", "File updated."],
  ["Thought", "Re-run the tests to verify, rather than assume."],
  ["Action", "run_tests(\"tests/test_auth.py\")"],
  ["Observation", "12 passed, 0 failed"],
  ["Thought", "Criterion 'duplicate emails rejected' is met. Report, citing the test run."],
];
const lineColor: Record<string, string> = { Thought: "var(--why)", Action: "var(--accent)", Observation: "var(--how)" };
export function ReactTerminal() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const [n, setN] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (reduce) { setN(reactLines.length); return; }
    if (!auto || !inView || n >= reactLines.length) return;
    const t = setTimeout(() => setN((v) => v + 1), n === 0 ? 400 : 1100);
    return () => clearTimeout(t);
  }, [n, auto, inView, reduce]);
  return (
    <div ref={ref}>
      <div className="rounded-xl border border-[var(--line)] bg-[var(--code-bg)] p-4 font-mono text-[12.5px] leading-relaxed">
        <div className="mb-2 flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#f43f5e]/70" /><span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]/70" /><span className="h-2.5 w-2.5 rounded-full bg-[#34d399]/70" /></div>
        <div className="min-h-[20em]">
          {reactLines.slice(0, n).map(([k, v], i) => (
            <div key={i} className="reveal flex gap-2">
              <span className="w-24 shrink-0 font-semibold" style={{ color: lineColor[k] }}>{k}</span>
              <span className="min-w-0 break-words text-[var(--ink)]">{v}</span>
            </div>
          ))}
          {n < reactLines.length && <span className="inline-block h-4 w-2 animate-pulse bg-[var(--ink-soft)] align-middle" />}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        <button onClick={() => { setAuto(false); setN((v) => Math.min(reactLines.length, v + 1)); }} className="rounded-lg bg-[var(--accent)] px-3 py-1.5 font-medium text-[#0b1020]">Next line</button>
        <button onClick={() => { setN(0); setAuto(true); }} className="rounded-lg border border-[var(--line)] px-3 py-1.5">Replay</button>
        <span className="self-center text-xs text-[var(--ink-faint)]">Each observation decides the next thought.</span>
      </div>
    </div>
  );
}

/* ---------- L04: eval scorecard ---------- */
const scores = [["Task success", 80], ["Requirement coverage", 90], ["Correctness", 85], ["Tool efficiency", 70], ["Reliability", 75], ["Traceability", 95], ["Cost", 60]] as const;
export function EvalScorecard() {
  const [violation, setViolation] = useState(false);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-[1.4fr_1fr]">
      <div className="space-y-2.5">
        {scores.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[9.5rem_1fr_2.5rem] items-center gap-3 text-sm">
            <span className="truncate">{k}</span>
            <span className="h-2 rounded-full bg-[var(--bg-soft)]"><span className="block h-2 rounded-full bg-[var(--accent)] transition-all duration-700" style={{ width: `${v}%` }} /></span>
            <span className="text-right font-mono text-xs text-[var(--ink-soft)]">{v}</span>
          </div>
        ))}
        <div className="grid grid-cols-[9.5rem_1fr] items-center gap-3 border-t border-[var(--line)] pt-2.5 text-sm">
          <span className="font-semibold">Safety (gate)</span>
          <span className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold ${violation ? "bg-[#f43f5e] text-white" : "bg-[var(--how)] text-black"}`}>{violation ? "✕ FAIL: wrote to production" : "✓ PASS"}</span>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <Toggle label="Simulate a policy violation" value={violation} onChange={setViolation} />
        <div className="rounded-xl border p-4" style={{ borderColor: violation ? "#f43f5e" : "var(--how)" }}>
          <div className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Verdict</div>
          <div className="mt-1 text-lg font-semibold">{violation ? "✕ Not acceptable" : "✓ Acceptable, with gaps to improve"}</div>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">{violation ? "The scores didn't change, but a failed gate overrides every score. Averaging would have hidden this." : "Scores show where to improve. Gates decide whether it's allowed at all."}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- L06: disagreement flow ---------- */
export const DisagreementFlow = flow({
  title: "A disagreement is settled with evidence, requirements and an accountable decision owner",
  height: 300,
  nodes: [
    { id: "a", x: 90, y: 55, w: 150, label: "Architect", sub: "“relational DB”", tone: "warn" },
    { id: "p", x: 90, y: 150, w: 150, label: "Performance", sub: "“document DB”", tone: "warn" },
    { id: "s", x: 90, y: 245, w: 150, label: "Security", sub: "“access concern”", tone: "warn" },
    { id: "ev", x: 280, y: 150, w: 130, label: "Evidence", sub: "and assumptions" },
    { id: "rq", x: 430, y: 150, w: 120, label: "Requirements", sub: "and constraints" },
    { id: "own", x: 580, y: 150, w: 120, label: "Decision owner", sub: "accountable", tone: "human" },
    { id: "adr", x: 690, y: 55, w: 120, label: "Record ADR", tone: "good" },
    { id: "nt", x: 690, y: 245, w: 120, label: "Notify agents", tone: "good" },
  ],
  edges: [
    { id: "e1", from: "a", to: "ev" }, { id: "e2", from: "p", to: "ev" }, { id: "e3", from: "s", to: "ev" },
    { id: "e4", from: "ev", to: "rq" }, { id: "e5", from: "rq", to: "own" },
    { id: "e6", from: "own", to: "adr" }, { id: "e7", from: "own", to: "nt" },
  ],
  script: [
    { nodes: ["a", "p", "s"], note: "Three agents disagree. First, state the precise disagreement." },
    { edges: ["e1", "e2", "e3"], nodes: ["ev"], note: "Collect the evidence and assumptions behind each position." },
    { edges: ["e4"], nodes: ["rq"], note: "Check them against the approved requirements and constraints." },
    { edges: ["e5"], nodes: ["own"], note: "The decision owner weighs the trade-offs. Not the most persuasive agent." },
    { edges: ["e6"], nodes: ["adr"], note: "Record the decision and its rationale." },
    { edges: ["e7"], nodes: ["nt"], note: "Update affected artefacts and notify the agents that depend on them." },
  ],
});

/* ---------- L06: communication patterns ---------- */
type Pat = { name: string; good: string } & Omit<Cfg, "title">;
const commPatterns: Pat[] = [
  {
    name: "Request-response", good: "Simple, direct tasks.", height: 170,
    nodes: [{ id: "d", x: 180, y: 85, w: 150, label: "Developer" }, { id: "q", x: 580, y: 85, w: 150, label: "QA" }],
    edges: [{ id: "r", from: "d", to: "q", via: [[380, 55]], label: "run tests on build 42", labelAt: [380, 42] }, { id: "s", from: "q", to: "d", via: [[380, 115]], dashed: true, label: "12 passed, 0 failed", labelAt: [380, 138] }],
    script: [{ edges: ["r"], nodes: ["d", "q"], note: "One agent asks for a specific result…" }, { edges: ["s"], nodes: ["d"], note: "…and gets one structured reply." }],
  },
  {
    name: "Publish-subscribe", good: "One change that several agents must hear about.", height: 230,
    nodes: [{ id: "p", x: 110, y: 115, w: 150, label: "Product", sub: "publishes" }, { id: "b", x: 350, y: 115, w: 150, label: "Event bus", sub: "“Requirements v1.5 approved”", tone: "warn" },
      { id: "a", x: 620, y: 40, w: 140, label: "Architect", tone: "good" }, { id: "d", x: 620, y: 115, w: 140, label: "Developer", tone: "good" }, { id: "q", x: 620, y: 190, w: 140, label: "QA", tone: "good" }],
    edges: [{ id: "e", from: "p", to: "b" }, { id: "1", from: "b", to: "a" }, { id: "2", from: "b", to: "d" }, { id: "3", from: "b", to: "q" }],
    script: [{ edges: ["e"], nodes: ["p", "b"], note: "The publisher doesn't need to know who is listening." }, { edges: ["1", "2", "3"], nodes: ["a", "d", "q"], note: "Every subscriber reacts to the event." }],
  },
  {
    name: "Shared workspace", good: "Long-lived documents, like the requirements baseline.", height: 230,
    nodes: [{ id: "w", x: 380, y: 115, w: 200, h: 64, label: "Project workspace", sub: "versioned artefacts", tone: "warn" },
      { id: "p", x: 110, y: 45, w: 130, label: "Product" }, { id: "a", x: 650, y: 45, w: 130, label: "Architect" }, { id: "d", x: 110, y: 190, w: 130, label: "Developer" }, { id: "q", x: 650, y: 190, w: 130, label: "QA" }],
    edges: [{ id: "1", from: "p", to: "w", label: "writes PRD", labelAt: [215, 64] }, { id: "2", from: "w", to: "a", label: "reads PRD", labelAt: [548, 64] }, { id: "3", from: "a", to: "w", via: [[650, 115]], label: "writes ADR", labelAt: [575, 105] }, { id: "4", from: "w", to: "d", label: "reads both", labelAt: [218, 172] }, { id: "5", from: "w", to: "q" }],
    script: [{ edges: ["1"], nodes: ["p", "w"], note: "Agents communicate through controlled artefacts, not chat." }, { edges: ["2", "3"], nodes: ["a"], note: "Each reads the approved version and writes its own." }, { edges: ["4", "5"], nodes: ["d", "q"], note: "Everyone sees the same source of truth." }],
  },
  {
    name: "Delegation", good: "Hierarchical planning.", height: 230,
    nodes: [{ id: "o", x: 110, y: 115, w: 140, label: "Orchestrator" }, { id: "l", x: 350, y: 115, w: 150, label: "Lead Developer", sub: "splits the work" },
      { id: "b", x: 620, y: 60, w: 140, label: "Backend", tone: "good" }, { id: "f", x: 620, y: 170, w: 140, label: "Frontend", tone: "good" }],
    edges: [{ id: "1", from: "o", to: "l", label: "feature", labelAt: [230, 103] }, { id: "2", from: "l", to: "b" }, { id: "3", from: "l", to: "f" }, { id: "4", from: "b", to: "l", via: [[480, 60], [480, 100]], dashed: true }, { id: "5", from: "f", to: "l", via: [[480, 170], [480, 130]], dashed: true }],
    script: [{ edges: ["1"], nodes: ["o", "l"], note: "A parent receives a task too big for one agent." }, { edges: ["2", "3"], nodes: ["b", "f"], note: "It delegates subtasks to specialists." }, { edges: ["4", "5"], nodes: ["l"], note: "Results return to the parent, which integrates them." }],
  },
  {
    name: "Review cycle", good: "Code review, requirements challenge.", height: 200,
    nodes: [{ id: "d", x: 150, y: 90, w: 150, label: "Developer", sub: "produces" }, { id: "r", x: 420, y: 90, w: 150, label: "Reviewer", sub: "evaluates" }, { id: "ok", x: 660, y: 90, w: 120, label: "Approved", kind: "pill", tone: "good" }],
    edges: [{ id: "1", from: "d", to: "r", via: [[285, 70]] }, { id: "2", from: "r", to: "d", via: [[285, 125]], dashed: true, label: "changes requested", labelAt: [285, 150] }, { id: "3", from: "r", to: "ok" }],
    script: [{ edges: ["1"], nodes: ["d", "r"], note: "One agent produces the work; another evaluates it." }, { edges: ["2"], nodes: ["d"], note: "Findings go back with evidence." }, { edges: ["1"], nodes: ["r"], note: "The revised work is reviewed again…" }, { edges: ["3"], nodes: ["ok"], note: "…until it meets the bar (or a cycle limit is reached)." }],
  },
];
export function CommPatterns() {
  const [i, setI] = useState(0);
  const p = commPatterns[i];
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {commPatterns.map((c, k) => (
          <button key={c.name} onClick={() => setI(k)} className={`rounded-full px-3 py-1.5 text-sm ${k === i ? "bg-[var(--accent)] font-medium text-[#0b1020]" : "border border-[var(--line)] hover:border-[var(--ink-faint)]"}`}>{c.name}</button>
        ))}
      </div>
      <p className="mb-2 text-sm"><span className="font-semibold">Good for: </span><span className="text-[var(--ink-soft)]">{p.good}</span></p>
      <FlowAnim key={p.name} title={`${p.name} communication pattern`} width={760} height={p.height} nodes={p.nodes} edges={p.edges} script={p.script} beat={1500} />
    </div>
  );
}

/* ---------- L07: context window ---------- */
const docs = [
  { name: "Task + acceptance criteria", rel: true }, { name: "Requirements v3 (approved)", rel: true }, { name: "Auth module source", rel: true },
  { name: "Requirements v2 (superseded)", rel: false, conflict: true }, { name: "Whole chat history", rel: false }, { name: "Unrelated billing code", rel: false },
  { name: "Old meeting notes", rel: false }, { name: "Every ADR ever written", rel: false }, { name: "Full test logs, 30 days", rel: false }, { name: "Marketing copy", rel: false },
];
export function ContextWindow() {
  const [n, setN] = useState(3);
  const shown = docs.slice(0, n);
  const relShare = Math.round((3 / Math.max(n, 3)) * 100);
  const cost = n, latency = 1 + n * 0.6;
  const conflict = n >= 4;
  return (
    <div>
      <label className="flex flex-wrap items-center gap-3 text-sm">
        <span className="font-medium">Documents in the context window: {n}</span>
        <input type="range" min={1} max={docs.length} value={n} onChange={(e) => setN(+e.target.value)} className="min-w-[10rem] flex-1 accent-[var(--accent)]" aria-label="Number of documents" />
      </label>
      <div className="mt-3 flex min-h-[3.25rem] flex-wrap gap-1.5 rounded-xl border border-dashed border-[var(--line)] p-2">
        {shown.map((d) => (
          <span key={d.name} className="reveal rounded-md px-2 py-1 text-xs" style={{ background: d.conflict ? "color-mix(in srgb, #f43f5e 22%, transparent)" : d.rel ? "color-mix(in srgb, var(--how) 22%, transparent)" : "var(--bg-soft)", color: d.rel || d.conflict ? "var(--ink)" : "var(--ink-soft)" }}>
            {d.conflict ? "⚠ " : d.rel ? "✓ " : ""}{d.name}
          </span>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[["Relative cost", `${cost}×`], ["Relative latency", `${latency.toFixed(1)}×`], ["Relevant share", `${relShare}%`]].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-[var(--line)] p-2.5">
            <div className="font-mono text-xl font-semibold">{v}</div>
            <div className="text-xs text-[var(--ink-faint)]">{k}</div>
          </div>
        ))}
      </div>
      <p className="mt-2 min-h-[1.5em] text-sm text-[var(--ink-soft)]">
        {n < 3 ? "Too little: the agent is missing information it needs." : n === 3 ? "Just right: everything the task needs, nothing else." : conflict && n < 6 ? "Two versions of the requirements now sit side by side. Which one is authoritative?" : "More tokens, more cost and more noise; the relevant 3 documents are now easy to miss."}
      </p>
      <p className="text-xs text-[var(--ink-faint)]">Illustrative numbers.</p>
    </div>
  );
}

/* ---------- L07: artefact lifecycle ---------- */
export const ArtefactLifecycle = flow({
  title: "An artefact moves from draft to under review to approved, and is later superseded",
  height: 220,
  nodes: [
    { id: "d", x: 90, y: 90, w: 120, label: "Draft", kind: "pill", tone: "muted" },
    { id: "r", x: 280, y: 90, w: 140, label: "Under review", kind: "pill", tone: "warn" },
    { id: "a", x: 480, y: 90, w: 130, label: "Approved", kind: "pill", tone: "good" },
    { id: "s", x: 675, y: 90, w: 130, label: "Superseded", kind: "pill", tone: "muted" },
    { id: "ag", x: 480, y: 190, w: 200, label: "Agents may build from this", kind: "ghost" },
  ],
  edges: [
    { id: "1", from: "d", to: "r", label: "submit", labelAt: [185, 62] },
    { id: "2", from: "r", to: "d", via: [[280, 35], [90, 35]], dashed: true, label: "changes requested", labelAt: [185, 27] },
    { id: "3", from: "r", to: "a", label: "approve", labelAt: [380, 62] },
    { id: "4", from: "a", to: "ag", dashed: true },
    { id: "5", from: "a", to: "s", label: "v+1", labelAt: [578, 62] },
  ],
  script: [
    { nodes: ["d"], note: "Drafts are work in progress. No agent should treat them as decided." },
    { edges: ["1"], nodes: ["r"], note: "Submitted for review by its owner." },
    { edges: ["2"], nodes: ["d"], note: "Changes requested: back to draft." },
    { edges: ["1", "3"], nodes: ["r", "a"], note: "Approved: now it is the source of truth." },
    { edges: ["4"], nodes: ["ag"], note: "Only approved artefacts are retrieved for building." },
    { edges: ["5"], nodes: ["s"], note: "When a newer version is approved, this one is superseded, but kept for history." },
  ],
});

/* ---------- L08: tool round trip ---------- */
export const ToolRoundtrip = flow({
  title: "The model requests a tool call; the host validates and executes it and returns the result as an observation",
  height: 270,
  nodes: [
    { id: "m", x: 90, y: 110, w: 130, label: "Model", sub: "decides a tool is needed" },
    { id: "h", x: 300, y: 110, w: 150, label: "Host runtime", sub: "owns the tools" },
    { id: "v", x: 480, y: 110, w: 120, h: 66, label: "Valid?", kind: "diamond", tone: "warn" },
    { id: "t", x: 660, y: 110, w: 140, label: "run_tests", sub: "executes", tone: "good" },
    { id: "x", x: 480, y: 225, w: 170, label: "Error returned", sub: "nothing executed", tone: "bad" },
  ],
  edges: [
    { id: "1", from: "m", to: "h", label: "request", labelAt: [190, 98] },
    { id: "2", from: "h", to: "v" },
    { id: "3", from: "v", to: "t", label: "yes", labelAt: [565, 98] },
    { id: "4", from: "t", to: "m", via: [[660, 30], [90, 30]], dashed: true, label: "result → observation", labelAt: [380, 22] },
    { id: "5", from: "v", to: "x", label: "no", labelAt: [498, 172] },
    { id: "6", from: "x", to: "m", via: [[90, 225]], dashed: true },
  ],
  script: [
    { nodes: ["m"], note: "1. The model decides it needs to run the tests." },
    { edges: ["1"], nodes: ["h"], note: "2. It emits a structured request. It cannot run anything itself." },
    { edges: ["2", "3"], nodes: ["v", "t"], note: "3. The host validates the request against the schema and permissions, then executes it." },
    { edges: ["4"], nodes: ["m"], note: "4. The result goes back to the model as an observation." },
    { edges: ["2", "5"], nodes: ["v", "x"], note: "An invalid or disallowed request is rejected before anything runs…" },
    { edges: ["6"], nodes: ["m"], note: "…and the model sees the error, so it can correct itself." },
  ],
});

/* ---------- L10: metrics dashboard ---------- */
const metricGroups = [
  { group: "Quality", items: [["Task success", "82%", 82], ["Criteria coverage", "94%", 94], ["Defect escape", "3 / month", null]] },
  { group: "Efficiency", items: [["Avg completion", "14 min", null], ["Retries per task", "1.3", null], ["Cost per task", "$0.42", null]] },
  { group: "Control", items: [["Human intervention", "18%", 18], ["Policy violations", "0", null], ["Unnecessary tool calls", "9%", 9]] },
] as const;
export function MetricsDashboard() {
  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-3">
        {metricGroups.map((g) => (
          <div key={g.group}>
            <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">{g.group}</div>
            <div className="space-y-2">
              {g.items.map(([k, v, pct]) => (
                <div key={k} className="rounded-xl border border-[var(--line)] p-3">
                  <div className="text-xs text-[var(--ink-soft)]">{k}</div>
                  <div className="mt-0.5 flex items-center gap-2 font-mono text-xl font-semibold">
                    {v}
                    {k === "Policy violations" && <span className="rounded-full bg-[var(--how)] px-2 py-0.5 font-sans text-[10px] font-semibold text-black">✓ gate held</span>}
                  </div>
                  {pct !== null && <div className="mt-2 h-1.5 rounded-full bg-[var(--bg-soft)]"><div className="h-1.5 rounded-full bg-[var(--accent)]" style={{ width: `${pct}%` }} /></div>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-[var(--ink-faint)]">Illustrative numbers, not real results. Read the groups together: a high success rate means little if human intervention is doing the work.</p>
    </div>
  );
}

/* ---------- L12: cost vs capability ---------- */
const tasks12 = [
  ["Classify a ticket", 0.08, 0.15, "small"], ["Extract fields", 0.16, 0.25, "small"], ["Write unit tests", 0.38, 0.45, "coder"],
  ["Implement a feature", 0.52, 0.6, "coder"], ["Debug a race condition", 0.75, 0.82, "reasoning"], ["Design the architecture", 0.9, 0.92, "reasoning"],
] as const;
export function CostTradeoff() {
  const W = 760, H = 330, L = 70, B = 280, R = 730, T = 30;
  const x = (v: number) => L + v * (R - L), y = (v: number) => B - v * (B - T);
  const zones = [["Small model", 0, 0.3], ["Coding model", 0.3, 0.65], ["Reasoning model", 0.65, 1]] as const;
  return (
    <div className="diagram-scroll">
      <svg viewBox={`0 0 ${W} ${H}`} className="diagram-text diagram-wide h-auto w-full" role="img" aria-label="Tasks plotted from cheap and fast to capable and slow, with the model profile that fits each">
        {zones.map(([n, a, b], i) => (
          <g key={n}>
            <rect x={x(a)} y={T} width={x(b) - x(a) - 2} height={B - T} rx="8" fill="var(--accent)" fillOpacity={0.04 + i * 0.04} />
            <text x={(x(a) + x(b)) / 2} y={B - 12} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--ink-soft)">{n}</text>
          </g>
        ))}
        <line x1={L} y1={B} x2={R} y2={B} stroke="var(--ink-faint)" strokeWidth="1" />
        <line x1={L} y1={B} x2={L} y2={T} stroke="var(--ink-faint)" strokeWidth="1" />
        <text x={(L + R) / 2} y={B + 32} textAnchor="middle" fontSize="12" fill="var(--ink-soft)">cost and latency per call →</text>
        <text x={22} y={(B + T) / 2} textAnchor="middle" fontSize="12" fill="var(--ink-soft)" transform={`rotate(-90 22 ${(B + T) / 2})`}>capability needed →</text>
        {tasks12.map(([n, cx, cy], i) => (
          <g key={n} className="reveal" style={{ animationDelay: `${0.2 + i * 0.25}s` }}>
            <circle cx={x(cx)} cy={y(cy)} r="6" fill="var(--accent)" stroke="var(--bg-elev)" strokeWidth="2"><title>{n}</title></circle>
            <text x={x(cx) + (cx > 0.8 ? -10 : 10)} y={y(cy) + 4} textAnchor={cx > 0.8 ? "end" : "start"} fontSize="12" fill="var(--ink)">{n}</text>
          </g>
        ))}
      </svg>
      <p className="swipe-hint">Swipe sideways to see the whole diagram</p>
    </div>
  );
}

/* ---------- L12: fallback chain ---------- */
export const FallbackChain = flow({
  title: "A fallback chain that escalates to a stronger model on failure, and stops for a human when the task itself is the problem",
  height: 300,
  nodes: [
    { id: "t", x: 60, y: 120, w: 90, label: "Task", kind: "pill" },
    { id: "c", x: 190, y: 120, w: 130, h: 70, label: "Clear and safe?", kind: "diamond", tone: "warn" },
    { id: "s", x: 350, y: 120, w: 120, label: "Small model" },
    { id: "e1", x: 490, y: 120, w: 110, h: 64, label: "Passes eval?", kind: "diamond", tone: "warn" },
    { id: "r", x: 640, y: 120, w: 130, label: "Reasoning model" },
    { id: "done", x: 490, y: 30, w: 110, label: "Done", kind: "pill", tone: "good" },
    { id: "h", x: 350, y: 255, w: 210, label: "Escalate to a human", sub: "with the failed attempts", tone: "human" },
  ],
  edges: [
    { id: "1", from: "t", to: "c" },
    { id: "2", from: "c", to: "s", label: "yes", labelAt: [272, 110] },
    { id: "n", from: "c", to: "h", via: [[190, 255]], label: "no", labelAt: [176, 205] },
    { id: "3", from: "s", to: "e1" },
    { id: "4", from: "e1", to: "done", label: "yes", labelAt: [506, 74] },
    { id: "5", from: "e1", to: "r", label: "no", labelAt: [562, 110] },
    { id: "6", from: "r", to: "done", via: [[640, 30]], label: "passes", labelAt: [665, 60] },
    { id: "7", from: "r", to: "h", via: [[640, 255]], dashed: true, label: "still fails", labelAt: [700, 200] },
  ],
  script: [
    { edges: ["1"], nodes: ["t", "c"], note: "First question: is the task clear and safe? A model can't fix an unclear task." },
    { edges: ["2", "3"], nodes: ["s", "e1"], note: "Routine tasks start on a low-cost model, and its output is evaluated." },
    { edges: ["4"], nodes: ["done"], note: "Most tasks pass here, cheaply." },
    { edges: ["5"], nodes: ["r"], note: "If it fails the eval, fall back to a more capable model." },
    { edges: ["6"], nodes: ["done"], note: "The stronger model handles the harder case." },
    { edges: ["7"], nodes: ["h"], note: "Still failing? Stop and escalate. Don't loop through more models." },
    { edges: ["n"], nodes: ["c", "h"], note: "Ambiguous or unsafe tasks go straight to a human." },
  ],
});
