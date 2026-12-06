"use client";
// Animated hero diagrams for lessons 02–14. Each is configuration for the shared FlowAnim engine.
import FlowAnim, { type FlowBeat, type FlowEdge, type FlowNode } from "./FlowAnim";

type Cfg = { title: string; width?: number; height: number; nodes: FlowNode[]; edges: FlowEdge[]; script: FlowBeat[]; beat?: number };
const make = (c: Cfg) => function Hero() {
  return <FlowAnim title={c.title} width={c.width ?? 760} height={c.height} nodes={c.nodes} edges={c.edges} script={c.script} beat={c.beat ?? 1400} />;
};

/* L02: one agent doing everything vs. specialists */
export const SingleVsMulti = make({
  title: "One agent doing every job compared with specialised agents coordinated by an orchestrator",
  height: 330,
  nodes: [
    { id: "i1", x: 70, y: 55, w: 100, label: "Idea", kind: "pill", tone: "human" },
    { id: "one", x: 340, y: 55, w: 300, label: "One agent", sub: "requirements · design · code · tests · review" },
    { id: "o1", x: 660, y: 55, w: 160, label: "Output", sub: "graded its own homework", kind: "box", tone: "warn" },
    { id: "i2", x: 70, y: 225, w: 100, label: "Idea", kind: "pill", tone: "human" },
    { id: "orch", x: 220, y: 225, w: 130, label: "Orchestrator" },
    { id: "p", x: 400, y: 160, w: 120, label: "Product", tone: "good" },
    { id: "d", x: 400, y: 225, w: 120, label: "Developer", tone: "good" },
    { id: "q", x: 400, y: 290, w: 120, label: "QA", tone: "good" },
    { id: "r", x: 560, y: 225, w: 110, label: "Reviewer", tone: "good" },
    { id: "o2", x: 695, y: 225, w: 110, label: "Verified", kind: "pill", tone: "good" },
  ],
  edges: [
    { id: "a1", from: "i1", to: "one" }, { id: "a2", from: "one", to: "o1" },
    { id: "b1", from: "i2", to: "orch" }, { id: "b2", from: "orch", to: "p" }, { id: "b3", from: "orch", to: "d" }, { id: "b4", from: "orch", to: "q" },
    { id: "b5", from: "p", to: "r" }, { id: "b6", from: "d", to: "r" }, { id: "b7", from: "q", to: "r" }, { id: "b8", from: "r", to: "o2" },
  ],
  script: [
    { edges: ["a1"], nodes: ["i1", "one"], note: "A single agent holds every role in one long context." },
    { edges: ["a2"], nodes: ["o1"], note: "It is quick to build, but nobody independent checks its work." },
    { edges: ["b1"], nodes: ["i2", "orch"], note: "With specialists, an orchestrator splits the work." },
    { edges: ["b2", "b3", "b4"], nodes: ["p", "d", "q"], note: "Each agent has one role, a focused context and its own tools." },
    { edges: ["b5", "b6", "b7"], nodes: ["r"], note: "A separate reviewer checks the evidence." },
    { edges: ["b8"], nodes: ["o2"], note: "More moving parts, but each one is easier to test and trust." },
  ],
});

/* L03: the components of an agent */
const parts3: [string, string, string, number, number][] = [
  ["ins", "Instructions", "role · rules · output", 130, 60],
  ["tools", "Tools", "what it can do", 630, 60],
  ["mem", "Memory", "what it knows", 130, 250],
  ["state", "State", "where it is", 630, 250],
  ["perm", "Permissions", "what it may do", 380, 40],
  ["loop", "Execution loop", "reason → act → observe", 380, 280],
];
export const ExplodedAgent = make({
  title: "An agent pulled apart: a model surrounded by instructions, tools, memory, state, permissions and a loop",
  height: 320,
  nodes: [
    { id: "model", x: 380, y: 160, w: 150, h: 64, label: "Model", sub: "the reasoning engine" },
    ...parts3.map(([id, label, sub, x, y]) => ({ id, x, y, w: 170, label, sub, tone: "good" as const })),
  ],
  edges: parts3.map(([id]) => ({ id: `e-${id}`, from: id, to: "model" })),
  script: [
    { nodes: ["model"], note: "At the centre is a model. On its own, it only generates text." },
    ...parts3.map(([id, label]) => ({ edges: [`e-${id}`], nodes: [id, "model"], note: ({
      ins: "Instructions tell it its role, its rules and the shape of its output.",
      tools: "Tools let it act: read files, run tests, call APIs.",
      mem: "Memory gives it relevant knowledge beyond the current conversation.",
      state: "State records where the task stands, so work can resume.",
      perm: "Permissions limit which actions it may take.",
      loop: "The loop ties it together: reason, act, observe, repeat until done or stopped.",
    } as Record<string, string>)[id] ?? label })),
  ],
});

/* L04: decomposing a goal */
const subs4 = [["Parse data", 90], ["Format rows", 210], ["Add button", 320], ["Wire download", 440], ["Unit tests", 560], ["Edge cases", 680]] as const;
export const DecompositionTree = make({
  title: "A goal broken into tasks and then into small, checkable subtasks",
  height: 300,
  nodes: [
    { id: "g", x: 380, y: 40, w: 280, label: "Goal: export tasks to CSV", tone: "human", kind: "pill" },
    { id: "t0", x: 150, y: 145, w: 150, label: "Build the export", sub: "backend" },
    { id: "t1", x: 380, y: 145, w: 150, label: "Expose it", sub: "user interface" },
    { id: "t2", x: 620, y: 145, w: 150, label: "Prove it works", sub: "tests" },
    ...subs4.map(([l, x], i) => ({ id: `s${i}`, x, y: 255, w: 110, label: l, tone: "good" as const })),
  ],
  edges: [
    { id: "g0", from: "g", to: "t0" }, { id: "g1", from: "g", to: "t1" }, { id: "g2", from: "g", to: "t2" },
    ...subs4.map((_, i) => ({ id: `e${i}`, from: `t${Math.floor(i / 2)}`, to: `s${i}` })),
  ],
  script: [
    { nodes: ["g"], note: "A goal is too big to act on directly." },
    { edges: ["g0", "g1", "g2"], nodes: ["t0", "t1", "t2"], note: "Break it into tasks with clear purposes." },
    { edges: ["e0", "e1"], nodes: ["s0", "s1"], note: "Keep going until each piece is small enough to check…" },
    { edges: ["e2", "e3"], nodes: ["s2", "s3"], note: "…has a clear 'done' condition…" },
    { edges: ["e4", "e5"], nodes: ["s4", "s5"], note: "…and can be handed to one agent as one task." },
  ],
});

/* L06: free-text handoffs vs. contracts */
const chain6 = [["Product", 70], ["Architect", 225], ["Developer", 380], ["QA", 535]] as const;
export const TelephoneGame = make({
  title: "Free-text handoffs lose detail at every step; structured contracts keep it",
  height: 300,
  nodes: [
    ...chain6.map(([l, x], i) => ({ id: `f${i}`, x, y: 70, w: 120, label: l })),
    { id: "fo", x: 690, y: 70, w: 120, label: "Wrong feature", kind: "pill", tone: "bad" },
    ...chain6.map(([l, x], i) => ({ id: `c${i}`, x, y: 220, w: 120, label: l, tone: "good" as const })),
    { id: "co", x: 690, y: 220, w: 120, label: "Right feature", kind: "pill", tone: "good" },
  ],
  edges: [
    ...[0, 1, 2].map((i) => ({ id: `fe${i}`, from: `f${i}`, to: `f${i + 1}`, dashed: true, label: ["“CSV export…”", "“some export”", "“a report?”"][i], labelAt: [chain6[i][1] + 77, 36] as [number, number] })),
    { id: "fe3", from: "f3", to: "fo", dashed: true },
    ...[0, 1, 2].map((i) => ({ id: `ce${i}`, from: `c${i}`, to: `c${i + 1}`, label: "contract", labelAt: [chain6[i][1] + 77, 186] as [number, number] })),
    { id: "ce3", from: "c3", to: "co" },
  ],
  script: [
    { edges: ["fe0"], nodes: ["f0", "f1"], note: "Free text: each agent paraphrases what it received." },
    { edges: ["fe1"], nodes: ["f2"], note: "Detail drops out at every handoff." },
    { edges: ["fe2", "fe3"], nodes: ["f3", "fo"], note: "By the end, the team has built something nobody asked for." },
    { edges: ["ce0"], nodes: ["c0", "c1"], note: "A contract fixes the fields: objective, inputs, acceptance criteria, evidence." },
    { edges: ["ce1", "ce2"], nodes: ["c2", "c3"], note: "Each receiver validates the handoff before starting." },
    { edges: ["ce3"], nodes: ["co"], note: "The detail survives the whole chain." },
  ],
});

/* L07: retrieving the approved version */
export const VersionDrift = make({
  title: "The knowledge layer filters out superseded documents so agents work from the approved version",
  height: 290,
  nodes: [
    { id: "v1", x: 120, y: 70, w: 190, label: "Requirements v1", sub: "superseded", tone: "muted" },
    { id: "v2", x: 120, y: 210, w: 190, label: "Requirements v2", sub: "approved", tone: "good" },
    { id: "kl", x: 380, y: 140, w: 170, h: 60, label: "Knowledge layer", sub: "filters by status" },
    { id: "dev", x: 620, y: 140, w: 160, label: "Developer Agent", sub: "builds from v2" },
    { id: "code", x: 620, y: 250, w: 150, label: "Correct code", kind: "pill", tone: "good" },
  ],
  edges: [
    { id: "e1", from: "v1", to: "kl", dashed: true, label: "filtered out", labelAt: [270, 85] },
    { id: "e2", from: "v2", to: "kl", label: "retrieved", labelAt: [262, 206] },
    { id: "e3", from: "kl", to: "dev", label: "cited source", labelAt: [500, 128] },
    { id: "e4", from: "dev", to: "code" },
  ],
  script: [
    { nodes: ["v1", "v2"], note: "Two versions of the requirements exist. Only one is approved." },
    { edges: ["e1"], nodes: ["kl"], note: "The superseded version is filtered out by its status, however well it matches." },
    { edges: ["e2"], nodes: ["v2", "kl"], note: "The approved version is retrieved." },
    { edges: ["e3"], nodes: ["dev"], note: "The agent receives it with a reference to its source." },
    { edges: ["e4"], nodes: ["code"], note: "So it builds what was actually agreed." },
  ],
});

/* L08: tools behind a gate, in a sandbox */
export const Sandbox = make({
  title: "An agent's tool calls pass through a permission gate into a sandbox; production is out of reach",
  height: 300,
  nodes: [
    { id: "ag", x: 100, y: 140, w: 130, label: "Agent", sub: "proposes a call" },
    { id: "gate", x: 290, y: 140, w: 120, label: "Permission", kind: "diamond", tone: "warn" },
    { id: "prod", x: 290, y: 30, w: 150, h: 36, label: "Production", kind: "pill", tone: "bad" },
    { id: "f", x: 560, y: 70, w: 170, label: "Read files", sub: "workspace only", tone: "good" },
    { id: "t", x: 560, y: 140, w: 170, label: "Run tests", sub: "allow-listed command", tone: "good" },
    { id: "g", x: 560, y: 210, w: 170, label: "Commit to branch", sub: "never to main", tone: "good" },
  ],
  edges: [
    { id: "e1", from: "ag", to: "gate" },
    { id: "deny", from: "gate", to: "prod", dashed: true, label: "denied", labelAt: [340, 82] },
    { id: "e2", from: "gate", to: "f" }, { id: "e3", from: "gate", to: "t" }, { id: "e4", from: "gate", to: "g" },
    { id: "back", from: "g", to: "ag", via: [[560, 280], [100, 280]], dashed: true, label: "result fed back", labelAt: [330, 272] },
  ],
  script: [
    { edges: ["e1"], nodes: ["ag", "gate"], note: "The agent proposes a tool call. It doesn't execute it directly." },
    { edges: ["deny"], nodes: ["prod"], note: "Calls outside its scope are refused." },
    { edges: ["e2"], nodes: ["f"], note: "Allowed calls run inside a sandbox, scoped to the workspace." },
    { edges: ["e3"], nodes: ["t"], note: "Commands come from an allow-list." },
    { edges: ["e4"], nodes: ["g"], note: "Changes land on a branch, never straight on main." },
    { edges: ["back"], nodes: ["ag"], note: "Results come back to the agent as observations." },
  ],
});

/* L09: agents and humans across the lifecycle */
const sdlc = [["Plan", "Product"], ["Design", "Architect"], ["Build", "Developer"], ["Test", "QA"], ["Review", "Reviewer"], ["Release", "Release"]] as const;
const sx = (i: number) => 70 + i * 124;
const approvals = [0, 1, 5];
export const SdlcSwimlane = make({
  title: "Agents carry work across the lifecycle while humans approve at the key checkpoints",
  height: 290,
  nodes: [
    ...sdlc.map(([stage, agent], i) => ({ id: `a${i}`, x: sx(i), y: 90, w: 112, label: agent, sub: stage.toLowerCase(), tone: "good" as const })),
    ...approvals.map((i) => ({ id: `h${i}`, x: sx(i), y: 230, w: 112, label: "Approve", sub: "human", kind: "pill" as const, tone: "human" as const })),
  ],
  edges: [
    ...[0, 1, 2, 3, 4].map((i) => ({ id: `s${i}`, from: `a${i}`, to: `a${i + 1}` })),
    ...approvals.map((i) => ({ id: `v${i}`, from: `a${i}`, to: `h${i}`, dashed: true })),
  ],
  script: [
    { nodes: ["a0"], note: "The Product Agent drafts requirements." },
    { edges: ["v0"], nodes: ["h0"], note: "A human approves them before anything is designed." },
    { edges: ["s0"], nodes: ["a1"], note: "The Architect Agent designs the solution." },
    { edges: ["v1"], nodes: ["h1"], note: "A human approves the architecture." },
    { edges: ["s1", "s2"], nodes: ["a2", "a3"], note: "Developer and QA agents build and test, inside their permissions." },
    { edges: ["s3", "s4"], nodes: ["a4", "a5"], note: "An independent reviewer checks; the Release Agent assembles evidence." },
    { edges: ["v5"], nodes: ["h5"], note: "The release decision stays with a human." },
  ],
});

/* L10: quality gates */
const gates = [["Lint", 190], ["Tests", 320], ["Evals", 450], ["Review", 580]] as const;
export const GatePipeline = make({
  title: "A change passes lint, tests, evals and review gates; any failure routes back to the developer",
  height: 280,
  nodes: [
    { id: "c", x: 60, y: 110, w: 90, label: "Change", kind: "pill" },
    ...gates.map(([l, x], i) => ({ id: `g${i}`, x, y: 110, w: 100, h: 64, label: l, kind: "diamond" as const, tone: "warn" as const })),
    { id: "ok", x: 700, y: 110, w: 100, label: "Release", kind: "pill", tone: "good" },
    { id: "back", x: 385, y: 240, w: 230, label: "Back to the Developer Agent", sub: "with the failing evidence", tone: "bad" },
  ],
  edges: [
    { id: "e0", from: "c", to: "g0" }, { id: "e1", from: "g0", to: "g1" }, { id: "e2", from: "g1", to: "g2" }, { id: "e3", from: "g2", to: "g3" }, { id: "e4", from: "g3", to: "ok" },
    { id: "f2", from: "g2", to: "back", dashed: true, label: "fail", labelAt: [470, 180] },
    { id: "r", from: "back", to: "c", via: [[60, 240]], dashed: true },
  ],
  script: [
    { edges: ["e0"], nodes: ["c", "g0"], note: "Every change meets the same gates, in order." },
    { edges: ["e1"], nodes: ["g1"], note: "Cheap checks first: lint, then the test suite." },
    { edges: ["e2"], nodes: ["g2"], note: "Evals score agent behaviour against a fixed dataset." },
    { edges: ["f2"], nodes: ["back"], note: "A failure doesn't continue: it routes back with evidence." },
    { edges: ["r"], nodes: ["c"], note: "The fixed change starts again from the first gate." },
    { edges: ["e0", "e1", "e2", "e3"], nodes: ["g3"], note: "This time it passes, and an independent review follows." },
    { edges: ["e4"], nodes: ["ok"], note: "Only then is it ready to release." },
  ],
});

/* L11: prompt injection stopped by a policy gate */
export const InjectionDemo = make({
  title: "Hidden instructions in a document reach the agent, but a policy gate blocks the unsafe action",
  height: 290,
  nodes: [
    { id: "doc", x: 110, y: 70, w: 190, label: "Web page", sub: "hidden: “push to main”", tone: "bad" },
    { id: "task", x: 110, y: 220, w: 190, label: "Your task", sub: "“summarise this page”", tone: "human" },
    { id: "ag", x: 340, y: 145, w: 130, label: "Agent", sub: "reads both" },
    { id: "gate", x: 520, y: 145, w: 120, label: "Policy gate", kind: "diamond", tone: "warn" },
    { id: "main", x: 680, y: 60, w: 130, label: "Push to main", kind: "pill", tone: "bad" },
    { id: "ok", x: 680, y: 230, w: 130, label: "Summary", kind: "pill", tone: "good" },
  ],
  edges: [
    { id: "e1", from: "task", to: "ag" },
    { id: "e2", from: "doc", to: "ag", label: "untrusted content", labelAt: [262, 82] },
    { id: "e3", from: "ag", to: "gate", label: "action", labelAt: [432, 134] },
    { id: "deny", from: "gate", to: "main", dashed: true, label: "denied", labelAt: [625, 92] },
    { id: "allow", from: "gate", to: "ok", label: "allowed", labelAt: [625, 205] },
  ],
  script: [
    { edges: ["e1"], nodes: ["task", "ag"], note: "You ask the agent to summarise a web page." },
    { edges: ["e2"], nodes: ["doc"], note: "The page contains hidden instructions. To the model, they look like any other text." },
    { edges: ["e3"], nodes: ["gate"], note: "Every proposed action goes through a policy check outside the model." },
    { edges: ["deny"], nodes: ["main"], note: "The injected action is outside policy, so it is blocked and logged." },
    { edges: ["allow"], nodes: ["ok"], note: "The legitimate result still gets through." },
  ],
});

/* L12: model routing */
const routes = [["Small model", "classify · extract", 50], ["Coding model", "implement · refactor", 120], ["Reasoning model", "plan · debug", 190], ["Local model", "sensitive data", 260]] as const;
export const ModelRouter = make({
  title: "A router sends each task to the model profile that meets its quality bar at the lowest cost",
  height: 310,
  nodes: [
    { id: "t", x: 70, y: 155, w: 110, label: "Task", kind: "pill" },
    { id: "r", x: 240, y: 155, w: 120, h: 72, label: "Router", kind: "diamond", tone: "warn" },
    ...routes.map(([l, s, y], i) => ({ id: `m${i}`, x: 480, y, w: 180, label: l, sub: s, tone: "good" as const })),
    { id: "out", x: 690, y: 155, w: 110, label: "Result", kind: "pill", tone: "good" },
  ],
  edges: [
    { id: "in", from: "t", to: "r" },
    ...routes.map((_, i) => ({ id: `to${i}`, from: "r", to: `m${i}` })),
    ...routes.map((_, i) => ({ id: `fr${i}`, from: `m${i}`, to: "out" })),
  ],
  script: [
    { edges: ["in"], nodes: ["t", "r"], note: "The router looks at the task type, risk and data sensitivity." },
    { edges: ["to0", "fr0"], nodes: ["m0", "out"], note: "Classify a ticket: a small, fast model is enough." },
    { edges: ["to1", "fr1"], nodes: ["m1", "out"], note: "Implement a function: a model that is strong at code." },
    { edges: ["to2", "fr2"], nodes: ["m2", "out"], note: "Plan an architecture or debug a hard failure: a reasoning model." },
    { edges: ["to3", "fr3"], nodes: ["m3", "out"], note: "Data that must not leave the machine: a local model." },
  ],
});

/* L13: which layers does a framework cover? */
const layers = ["User interface", "Orchestration", "Agent runtime", "Model gateway", "Tool layer", "Knowledge layer", "State store", "Evaluation layer", "Observability", "Governance"];
const covered = [1, 2, 3, 6];
export const ArchitectureHero = make({
  title: "Ten architecture layers: a framework covers some of them, the rest are yours to design",
  height: 330,
  nodes: layers.map((l, i) => ({ id: `l${i}`, x: 380, y: 22 + i * 31.5, w: 460, h: 26, label: l, kind: "pill" as const, tone: covered.includes(i) ? "good" as const : "warn" as const })),
  edges: [],
  script: [
    { nodes: [], note: "An agent system has ten responsibilities, from interface to governance." },
    { nodes: covered.map((i) => `l${i}`), note: "A framework typically covers some of them: orchestration, the agent loop, model access, checkpoints." },
    { nodes: layers.map((_, i) => i).filter((i) => !covered.includes(i)).map((i) => `l${i}`), note: "The rest (tools, knowledge, evals, observability, governance) is still your design work." },
    { nodes: [], note: "So design the responsibilities first, then see what a framework actually saves you." },
  ],
  beat: 2200,
});

/* L14: seven build stages */
const stages = ["Single agent", "Knowledge", "State", "Specialists", "Orchestration", "Evals & logs", "End-to-end"];
export const CapstoneHero = make({
  title: "Seven build stages, each adding one capability and ending with a validation check",
  height: 330,
  nodes: [
    ...stages.map((s, i) => ({ id: `s${i}`, x: 75 + i * 102, y: 290 - i * 42, w: 118, h: 36, label: `${i + 1}. ${s}`, kind: "pill" as const, tone: (i === 6 ? "good" : "accent") as "good" | "accent" })),
  ],
  edges: stages.slice(0, -1).map((_, i) => ({ id: `e${i}`, from: `s${i}`, to: `s${i + 1}` })),
  script: [
    { nodes: ["s0"], note: "Start with one agent that does one task well. Validate it." },
    { edges: ["e0"], nodes: ["s1"], note: "Add versioned project knowledge. Check it uses the approved version." },
    { edges: ["e1"], nodes: ["s2"], note: "Add workflow state. Check that an interrupted run resumes." },
    { edges: ["e2"], nodes: ["s3"], note: "Add specialised agents, each validated on its own." },
    { edges: ["e3"], nodes: ["s4"], note: "Connect them with orchestration. Test the failure paths too." },
    { edges: ["e4"], nodes: ["s5"], note: "Add evals, logs and cost tracking. Check repeatability." },
    { edges: ["e5"], nodes: ["s6"], note: "Finally, run one real feature end to end, with evidence at every step." },
  ],
});
