"use client";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import FlowAnim, { type FlowBeat, type FlowEdge, type FlowNode } from "./FlowAnim";
import { Toggle } from "./ui";

/* ---------- Hero: the orchestrator dispatching work ---------- */
const agentNames = [
  ["Product", "requirements"],
  ["Architect", "design"],
  ["Developer", "code"],
  ["QA", "tests"],
  ["Reviewer", "verification"],
  ["Release", "readiness"],
];
const agentX = [66, 192, 318, 444, 570, 696];

export function OrchestraHero({ intro }: { intro?: boolean }) {
  const nodes: FlowNode[] = [
    { id: "po", x: 380, y: 36, w: 230, label: "Human Product Owner", sub: "goals and approvals", tone: "human", kind: "pill" },
    { id: "orch", x: 380, y: 134, w: 380, h: 56, label: "Orchestrator", sub: "routing · state · dependencies · policies" },
    ...agentNames.map(([n, s], i) => ({ id: `a${i}`, x: agentX[i], y: 262, w: 108, h: 54, label: n, sub: s, tone: "good" as const })),
    { id: "kb", x: 380, y: 346, w: 712, h: 34, label: "Shared project knowledge: requirements · decisions · code · tests · evidence", kind: "pill", tone: "warn" },
  ];
  const edges: FlowEdge[] = [
    { id: "po-orch", from: "po", to: "orch" },
    ...agentX.map((x, i) => ({ id: `o${i}`, from: "orch", to: `a${i}`, via: [[x, 206]] as [number, number][] })),
    { id: "orch-po", from: "orch", to: "po", via: [[560, 134], [560, 36]], dashed: true },
  ];
  const notes = [
    "The Product Agent turns the idea into requirements.",
    "The Architect Agent designs the solution.",
    "The Developer Agent implements it.",
    "The QA Agent tests it against the acceptance criteria.",
    "The Reviewer Agent checks the evidence independently.",
    "The Release Agent assembles the readiness report.",
  ];
  const script: FlowBeat[] = [
    { edges: ["po-orch"], nodes: ["po", "orch"], note: intro ? "You describe an idea. The orchestrator plans the work." : "The objective arrives at the orchestrator." },
    ...agentX.map((_, i) => ({ edges: [`o${i}`], nodes: ["orch", `a${i}`, "kb"], note: notes[i] })),
    { edges: ["orch-po"], nodes: ["po"], note: "A human approves the release. Verified software ships." },
  ];
  return <FlowAnim title="An orchestrator routes work from the Product Owner through six specialised agents" width={760} height={372} nodes={nodes} edges={edges} script={script} beat={1300} />;
}

/* ---------- Pattern gallery ---------- */
type Pattern = { key: string; name: string; when: string; nodes: FlowNode[]; edges: FlowEdge[]; script: FlowBeat[] };

const patterns: Pattern[] = [
  {
    key: "seq", name: "Sequential", when: "Each step needs the previous step's approved output.",
    nodes: [
      { id: "r", x: 95, y: 100, label: "Requirements" }, { id: "a", x: 285, y: 100, label: "Architecture" },
      { id: "d", x: 475, y: 100, label: "Development" }, { id: "t", x: 665, y: 100, label: "Testing" },
    ],
    edges: [{ id: "1", from: "r", to: "a" }, { id: "2", from: "a", to: "d" }, { id: "3", from: "d", to: "t" }],
    script: [{ nodes: ["r"], note: "Requirements are approved first." }, { edges: ["1"], nodes: ["a"], note: "Only then can architecture begin." }, { edges: ["2"], nodes: ["d"], note: "Development builds on the approved design." }, { edges: ["3"], nodes: ["t"], note: "Testing checks the finished build." }],
  },
  {
    key: "par", name: "Parallel", when: "Tasks are genuinely independent; a join step checks they fit together.",
    nodes: [
      { id: "s", x: 100, y: 110, w: 150, label: "Architecture", sub: "approved" },
      { id: "db", x: 380, y: 30, label: "Database schema" }, { id: "api", x: 380, y: 83, label: "API contracts" },
      { id: "ui", x: 380, y: 136, label: "UI specification" }, { id: "sec", x: 380, y: 189, label: "Security analysis" },
      { id: "j", x: 660, y: 110, w: 150, label: "Join", sub: "check consistency", tone: "warn" },
    ],
    edges: [
      ...["db", "api", "ui", "sec"].map((n) => ({ id: `f-${n}`, from: "s", to: n, via: [[220, [30, 83, 136, 189][["db", "api", "ui", "sec"].indexOf(n)]]] as [number, number][] })),
      ...["db", "api", "ui", "sec"].map((n) => ({ id: `j-${n}`, from: n, to: "j", via: [[540, [30, 83, 136, 189][["db", "api", "ui", "sec"].indexOf(n)]]] as [number, number][] })),
    ],
    script: [{ nodes: ["s"], note: "The architecture is approved." }, { edges: ["f-db", "f-api", "f-ui", "f-sec"], nodes: ["db", "api", "ui", "sec"], note: "Four agents start at the same time." }, { edges: ["j-db", "j-api", "j-ui", "j-sec"], nodes: ["j"], note: "A join step collects the results and checks they don't conflict." }],
  },
  {
    key: "cond", name: "Conditional", when: "The next step depends on an observed result.",
    nodes: [
      { id: "run", x: 95, y: 110, label: "Run tests" }, { id: "q", x: 320, y: 110, label: "Tests pass?", kind: "diamond" },
      { id: "rev", x: 590, y: 45, w: 170, label: "Reviewer Agent", sub: "independent review", tone: "good" },
      { id: "dev", x: 590, y: 175, w: 170, label: "Developer Agent", sub: "fix the defects", tone: "bad" },
    ],
    edges: [
      { id: "1", from: "run", to: "q" },
      { id: "y", from: "q", to: "rev", via: [[320, 45]], label: "yes", labelAt: [345, 62] },
      { id: "n", from: "q", to: "dev", via: [[320, 175]], label: "no", labelAt: [342, 164] },
    ],
    script: [{ nodes: ["run"], note: "QA runs the tests." }, { edges: ["1"], nodes: ["q"], note: "The orchestrator reads the result." }, { edges: ["n"], nodes: ["dev"], note: "Failed: the defects go back to development." }, { nodes: ["run"], note: "After the fix, the tests run again." }, { edges: ["1"], nodes: ["q"] }, { edges: ["y"], nodes: ["rev"], note: "Passed: the work moves on to review." }],
  },
  {
    key: "iter", name: "Iterative", when: "Repeat until a condition is met, or a limit is reached.",
    nodes: [
      { id: "impl", x: 95, y: 90, label: "Implement" }, { id: "test", x: 280, y: 90, label: "Test" },
      { id: "q", x: 470, y: 90, label: "Pass?", kind: "diamond", w: 110 },
      { id: "done", x: 665, y: 50, label: "Done", tone: "good", kind: "pill", w: 120 },
      { id: "esc", x: 665, y: 175, w: 150, label: "Escalate", sub: "limit of 3 reached", tone: "human" },
    ],
    edges: [
      { id: "1", from: "impl", to: "test" }, { id: "2", from: "test", to: "q" },
      { id: "fix", from: "q", to: "impl", via: [[470, 175], [95, 175]], label: "no: diagnose and fix", labelAt: [282, 192] },
      { id: "y", from: "q", to: "done", via: [[560, 50]], label: "yes", labelAt: [540, 42] },
      { id: "lim", from: "q", to: "esc", via: [[580, 90], [580, 175]], dashed: true },
    ],
    script: [
      { nodes: ["impl"], note: "Attempt 1: implement." }, { edges: ["1"], nodes: ["test"] }, { edges: ["2"], nodes: ["q"] },
      { edges: ["fix"], nodes: ["impl"], note: "Attempt 2: the test failed, so diagnose and fix." }, { edges: ["1"], nodes: ["test"] }, { edges: ["2"], nodes: ["q"] },
      { edges: ["y"], nodes: ["done"], note: "Passed. Had it failed 3 times, the loop would stop and escalate to a human." },
    ],
  },
  {
    key: "hyb", name: "Hybrid", when: "Real systems: sequential phases, parallel inside, conditional at the checks.",
    nodes: [
      { id: "r", x: 80, y: 110, w: 120, label: "Requirements" }, { id: "a", x: 225, y: 110, w: 120, label: "Architecture" },
      { id: "api", x: 380, y: 50, w: 120, label: "Build API" }, { id: "ui", x: 380, y: 170, w: 120, label: "Build UI" },
      { id: "q", x: 540, y: 110, w: 110, label: "Tests pass?", kind: "diamond" }, { id: "rev", x: 690, y: 110, w: 110, label: "Review", tone: "good" },
    ],
    edges: [
      { id: "1", from: "r", to: "a" },
      { id: "2", from: "a", to: "api", via: [[300, 50]] }, { id: "3", from: "a", to: "ui", via: [[300, 170]] },
      { id: "4", from: "api", to: "q", via: [[540, 50]] }, { id: "5", from: "ui", to: "q", via: [[540, 170]] },
      { id: "6", from: "q", to: "rev", label: "yes", labelAt: [612, 100] },
    ],
    script: [{ nodes: ["r"], note: "Sequential between phases…" }, { edges: ["1"], nodes: ["a"] }, { edges: ["2", "3"], nodes: ["api", "ui"], note: "…parallel inside a phase…" }, { edges: ["4", "5"], nodes: ["q"], note: "…and conditional at the quality check." }, { edges: ["6"], nodes: ["rev"] }],
  },
];

export function PatternGallery() {
  const [i, setI] = useState(0);
  const p = patterns[i];
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2" role="tablist">
        {patterns.map((x, j) => (
          <button key={x.key} role="tab" aria-selected={i === j} onClick={() => setI(j)}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition ${i === j ? "border-[var(--accent)] bg-[var(--accent)] text-[#0b1020]" : "border-[var(--line)] hover:border-[var(--ink-faint)]"}`}>
            {String.fromCharCode(65 + j)}. {x.name}
          </button>
        ))}
      </div>
      <p className="mb-2 text-sm text-[var(--ink-soft)]"><span className="font-semibold text-[var(--ink)]">Use when:</span> {p.when}</p>
      <FlowAnim key={p.key} title={`${p.name} workflow pattern`} width={760} height={220} nodes={p.nodes} edges={p.edges} script={p.script} beat={1100} />
    </div>
  );
}

/* ---------- The workflow graph with decisions ---------- */
const wgNodes: FlowNode[] = [
  { id: "A", x: 60, y: 60, w: 90, label: "Start", kind: "pill" },
  { id: "B", x: 225, y: 60, w: 150, label: "Product analysis" },
  { id: "C", x: 420, y: 60, w: 150, label: "Requirements OK?", kind: "diamond" },
  { id: "D", x: 640, y: 60, w: 160, label: "Human clarification", tone: "human" },
  { id: "E", x: 420, y: 180, w: 140, label: "Architecture" },
  { id: "F", x: 640, y: 180, w: 150, label: "Architecture OK?", kind: "diamond" },
  { id: "G", x: 640, y: 300, w: 140, label: "Development" },
  { id: "H", x: 430, y: 300, w: 150, label: "Automated tests" },
  { id: "I", x: 225, y: 300, w: 130, label: "Tests pass?", kind: "diamond" },
  { id: "J", x: 70, y: 300, w: 110, label: "Fix defect", tone: "bad" },
  { id: "K", x: 225, y: 420, w: 160, label: "Independent review" },
  { id: "L", x: 430, y: 420, w: 140, label: "Review OK?", kind: "diamond" },
  { id: "M", x: 430, y: 530, w: 160, label: "Release assessment" },
  { id: "N", x: 640, y: 530, w: 160, label: "Human release approval", tone: "human" },
  { id: "O", x: 640, y: 625, w: 120, label: "Complete", kind: "pill", tone: "good" },
];
const wgEdges: FlowEdge[] = [
  { id: "AB", from: "A", to: "B" }, { id: "BC", from: "B", to: "C" },
  { id: "CD", from: "C", to: "D", label: "no", labelAt: [520, 50] },
  { id: "DB", from: "D", to: "B", via: [[640, 16], [225, 16]] },
  { id: "CE", from: "C", to: "E", label: "yes", labelAt: [438, 128] },
  { id: "EF", from: "E", to: "F" },
  { id: "FE", from: "F", to: "E", via: [[640, 130], [455, 130]], label: "no", labelAt: [548, 122] },
  { id: "FG", from: "F", to: "G", label: "yes", labelAt: [658, 248] },
  { id: "GH", from: "G", to: "H" }, { id: "HI", from: "H", to: "I" },
  { id: "IJ", from: "I", to: "J", label: "no", labelAt: [142, 290] },
  { id: "JH", from: "J", to: "H", via: [[70, 252], [430, 252]] },
  { id: "IK", from: "I", to: "K", label: "yes", labelAt: [243, 368] },
  { id: "KL", from: "K", to: "L" },
  { id: "LG", from: "L", to: "G", via: [[640, 420]], label: "no", labelAt: [560, 410] },
  { id: "LM", from: "L", to: "M", label: "yes", labelAt: [448, 488] },
  { id: "MN", from: "M", to: "N" }, { id: "NO", from: "N", to: "O" },
];

export function WorkflowGraph() {
  const [req, setReq] = useState(true);
  const [arch, setArch] = useState(true);
  const [tests, setTests] = useState(false);
  const [review, setReview] = useState(true);
  const script = useMemo(() => {
    const s: FlowBeat[] = [{ nodes: ["A"], note: "The objective arrives." }, { edges: ["AB"], nodes: ["B"], note: "The Product Agent analyses the idea." }, { edges: ["BC"], nodes: ["C"] }];
    if (!req) s.push({ edges: ["CD"], nodes: ["D"], note: "Requirements are unclear: a human clarifies." }, { edges: ["DB"], nodes: ["B"], note: "Back to product analysis with the answers." }, { edges: ["BC"], nodes: ["C"] });
    s.push({ edges: ["CE"], nodes: ["E"], note: "Requirements approved: architecture can start." }, { edges: ["EF"], nodes: ["F"] });
    if (!arch) s.push({ edges: ["FE"], nodes: ["E"], note: "Architecture rejected: revise the design." }, { edges: ["EF"], nodes: ["F"] });
    s.push({ edges: ["FG"], nodes: ["G"], note: "Design approved: development begins." }, { edges: ["GH"], nodes: ["H"] }, { edges: ["HI"], nodes: ["I"] });
    if (!tests) s.push({ edges: ["IJ"], nodes: ["J"], note: "Tests fail: a defect-fix task is created." }, { edges: ["JH"], nodes: ["H"], note: "Re-run the tests after the fix." }, { edges: ["HI"], nodes: ["I"] });
    s.push({ edges: ["IK"], nodes: ["K"], note: "Tests pass: an independent reviewer checks the work." }, { edges: ["KL"], nodes: ["L"] });
    if (!review) s.push({ edges: ["LG"], nodes: ["G"], note: "Review rejected: back to development." }, { edges: ["GH"], nodes: ["H"] }, { edges: ["HI"], nodes: ["I"] }, { edges: ["IK"], nodes: ["K"] }, { edges: ["KL"], nodes: ["L"] });
    s.push({ edges: ["LM"], nodes: ["M"], note: "Review approved: assess release readiness." }, { edges: ["MN"], nodes: ["N"], note: "A human makes the release decision." }, { edges: ["NO"], nodes: ["O"], note: "Complete." });
    return s;
  }, [req, arch, tests, review]);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_230px]">
      <FlowAnim key={`${req}${arch}${tests}${review}`} title="Workflow graph from product analysis to release" width={760} height={660} nodes={wgNodes} edges={wgEdges} script={script} beat={850} loop={false} />
      <div className="flex flex-col gap-2">
        <div className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Choose what happens</div>
        <Toggle label="Requirements approved first time?" value={req} onChange={setReq} />
        <Toggle label="Architecture approved first time?" value={arch} onChange={setArch} />
        <Toggle label="Tests pass first time?" value={tests} onChange={setTests} />
        <Toggle label="Review approved first time?" value={review} onChange={setReview} />
        <p className="mt-2 text-xs text-[var(--ink-soft)]">Change an answer and the run replays along the new path. Every loop you see needs a limit in a real system.</p>
      </div>
    </div>
  );
}

/* ---------- State machine with live JSON ---------- */
type WState = Record<string, string>;
const initial: WState = { current_stage: "requirements", requirements: "in_progress", architecture: "pending", development: "pending", testing: "pending", review: "pending", release: "blocked" };
const actions: { label: string; when: (s: WState) => boolean; apply: (s: WState) => WState; tone?: "bad" }[] = [
  { label: "Approve requirements", when: (s) => s.requirements === "in_progress", apply: (s) => ({ ...s, requirements: "approved", architecture: "in_progress", current_stage: "architecture" }) },
  { label: "Approve architecture", when: (s) => s.architecture === "in_progress", apply: (s) => ({ ...s, architecture: "approved", development: "in_progress", current_stage: "development" }) },
  { label: "Development finished", when: (s) => s.development === "in_progress", apply: (s) => ({ ...s, development: "completed", testing: "in_progress", current_stage: "testing" }) },
  { label: "Tests pass", when: (s) => s.testing === "in_progress", apply: (s) => ({ ...s, testing: "passed", review: "in_progress", current_stage: "review" }) },
  { label: "Tests fail", tone: "bad", when: (s) => s.testing === "in_progress", apply: (s) => ({ ...s, testing: "failed", development: "in_progress", current_stage: "development" }) },
  { label: "Review approved", when: (s) => s.review === "in_progress", apply: (s) => ({ ...s, review: "approved", release: "awaiting_human_approval", current_stage: "release" }) },
  { label: "Human approves release", when: (s) => s.release === "awaiting_human_approval", apply: (s) => ({ ...s, release: "released", current_stage: "complete" }) },
];

export function StateMachine() {
  const [s, setS] = useState<WState>(initial);
  const [prev, setPrev] = useState<WState>(initial);
  const [last, setLast] = useState<string>("");
  const go = (a: (typeof actions)[number]) => { setPrev(s); setS(a.apply(s)); setLast(a.label); };
  const color = (v: string) => (v === "approved" || v === "passed" || v === "completed" || v === "released" ? "var(--how)" : v === "failed" ? "#f43f5e" : v.includes("progress") || v.includes("awaiting") ? "var(--why)" : "var(--ink-faint)");
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
      <div>
        <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Allowed transitions now</div>
        <div className="flex flex-col gap-2">
          {actions.filter((a) => a.when(s)).map((a) => (
            <button key={a.label} onClick={() => go(a)}
              className={`rounded-lg border px-3 py-2 text-left text-sm transition hover:-translate-y-0.5 ${a.tone === "bad" ? "border-[#f43f5e]/50 hover:bg-[#f43f5e]/10" : "border-[var(--line)] hover:border-[var(--accent)] hover:bg-[color-mix(in_srgb,var(--accent)_10%,transparent)]"}`}>
              → {a.label}
            </button>
          ))}
          {s.current_stage === "complete" && <div className="text-sm text-[var(--how)]">Workflow complete.</div>}
          <button onClick={() => { setS(initial); setPrev(initial); setLast(""); }} className="mt-1 self-start text-xs text-[var(--ink-soft)] underline">Reset</button>
        </div>
        <p className="mt-4 text-xs text-[var(--ink-soft)]">Only transitions valid for the current state are offered. That is the point: the orchestrator decides which changes are legal.</p>
      </div>
      <div className="rounded-xl border border-[var(--line)] bg-[var(--code-bg)] p-4 font-mono text-[13px] leading-6 text-slate-200">
        <div className="mb-1 text-xs text-slate-500">workflow-state.json {last && <span>· after “{last}”</span>}</div>
        <div>{"{"}</div>
        {Object.entries(s).map(([k, v]) => (
          <motion.div key={k + v} initial={prev[k] !== v ? { backgroundColor: "rgba(129,140,248,0.35)" } : false} animate={{ backgroundColor: "rgba(0,0,0,0)" }} transition={{ duration: 1.4 }} className="rounded pl-4">
            <span className="text-sky-300">&quot;{k}&quot;</span>: <span style={{ color: color(v) }}>&quot;{v}&quot;</span>,
          </motion.div>
        ))}
        <div>{"}"}</div>
      </div>
    </div>
  );
}

/* ---------- Failure router ---------- */
const failures = [
  { key: "temp", label: "Network timeout", type: "Temporary", resp: "retry", note: "A temporary failure: wait, then retry, up to a limit." },
  { key: "wrong", label: "Tests fail", type: "Wrong result", resp: "route", note: "A wrong result: route it back to the responsible agent with the evidence." },
  { key: "judge", label: "Security review rejects design", type: "Rejected decision", resp: "escalate", note: "A judgement failure: retrying the same thing won't help. Escalate for a new decision." },
  { key: "partial", label: "Migration half-applied", type: "Partial change", resp: "compensate", note: "A partial change: undo it first (compensate), then escalate." },
];

export function FailureRouter() {
  const [f, setF] = useState(0);
  const sel = failures[f];
  const respY: Record<string, number> = { retry: 40, route: 110, escalate: 180, compensate: 250 };
  const respLabel: Record<string, [string, string]> = { retry: ["Retry", "with a limit"], route: ["Route back", "to the responsible agent"], escalate: ["Escalate", "to a human"], compensate: ["Compensate", "undo, then escalate"] };
  const nodes: FlowNode[] = [
    { id: "f", x: 110, y: 145, w: 170, label: sel.label.length > 20 ? sel.label.slice(0, 19) + "…" : sel.label, sub: "failure", tone: "bad" },
    { id: "c", x: 350, y: 145, w: 150, label: sel.type, sub: "what kind?", kind: "box", tone: "warn" },
    ...Object.keys(respY).map((k) => ({ id: k, x: 625, y: respY[k], w: 190, label: respLabel[k][0], sub: respLabel[k][1], tone: k === sel.resp ? ("good" as const) : ("muted" as const) })),
  ];
  const edges: FlowEdge[] = [
    { id: "fc", from: "f", to: "c" },
    ...Object.keys(respY).map((k) => ({ id: `c-${k}`, from: "c", to: k, via: [[480, respY[k]]] as [number, number][] })),
  ];
  const script: FlowBeat[] = [{ nodes: ["f"], note: `Failure: ${sel.label}.` }, { edges: ["fc"], nodes: ["c"], note: "First, classify the failure." }, { edges: [`c-${sel.resp}`], nodes: [sel.resp], note: sel.note }];
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {failures.map((x, i) => (
          <button key={x.key} onClick={() => setF(i)}
            className={`rounded-full border px-3.5 py-1.5 text-sm ${i === f ? "border-[#f43f5e] bg-[#f43f5e]/15" : "border-[var(--line)] hover:border-[var(--ink-faint)]"}`}>{x.label}</button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={f} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <FlowAnim title="Failure routing" width={760} height={290} nodes={nodes} edges={edges} script={script} beat={1100} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
