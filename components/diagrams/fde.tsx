"use client";
// Diagrams for Part 8, the Claude FDE path (Lessons 18-24).
import { useState } from "react";
import FlowAnim, { type FlowBeat, type FlowEdge, type FlowNode } from "./FlowAnim";

type Cfg = { title: string; width?: number; height: number; nodes: FlowNode[]; edges: FlowEdge[]; script: FlowBeat[]; beat?: number };
const flow = (c: Cfg) => function Flow() {
  return <FlowAnim title={c.title} width={c.width ?? 760} height={c.height} nodes={c.nodes} edges={c.edges} script={c.script} beat={c.beat ?? 1500} />;
};

const pill = (on: boolean) =>
  `rounded-lg border px-3 py-2 text-left text-sm transition ${on ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]" : "border-[var(--line)] hover:border-[var(--ink-faint)]"}`;

/* ---------- Hero: the FDE delivery loop (hub page and Lesson 18) ---------- */
export const FdeLoopHero = flow({
  title: "The FDE delivery loop: a customer problem is qualified, prototyped with Claude, connected to real systems, packaged, piloted and measured, then scaled",
  height: 330,
  beat: 1700,
  nodes: [
    { id: "prob", x: 80, y: 60, w: 130, label: "Customer problem", sub: "in their words", tone: "human" },
    { id: "qual", x: 260, y: 60, w: 140, label: "Qualify", sub: "value · fit · risk", kind: "diamond", h: 74, tone: "warn" },
    { id: "proto", x: 450, y: 60, w: 150, label: "Prototype", sub: "Claude Code, API" },
    { id: "conn", x: 650, y: 60, w: 150, label: "Connect", sub: "MCP to their systems" },
    { id: "pack", x: 650, y: 180, w: 150, label: "Package", sub: "skills, plugins" },
    { id: "pilot", x: 450, y: 180, w: 150, label: "Pilot + measure", sub: "against a baseline", tone: "good" },
    { id: "scale", x: 260, y: 180, w: 150, label: "Drive adoption", sub: "champions, enablement", tone: "good" },
    { id: "next", x: 80, y: 180, w: 130, label: "Next workload", kind: "pill", tone: "accent" },
    { id: "stop", x: 230, y: 290, w: 170, label: "Say no, early", sub: "and explain why", tone: "muted" },
  ],
  edges: [
    { id: "a", from: "prob", to: "qual" },
    { id: "b", from: "qual", to: "proto", label: "go", labelAt: [352, 50] },
    { id: "c", from: "proto", to: "conn" },
    { id: "d", from: "conn", to: "pack" },
    { id: "e", from: "pack", to: "pilot" },
    { id: "f", from: "pilot", to: "scale" },
    { id: "g", from: "scale", to: "next" },
    { id: "h", from: "next", to: "prob", dashed: true },
    { id: "no", from: "qual", to: "stop", via: [[260, 120], [355, 120], [355, 290]], label: "not a fit", labelAt: [400, 250] },
  ],
  script: [
    { edges: ["a"], nodes: ["prob", "qual"], note: "It starts with a customer problem, not with a model or a demo." },
    { edges: ["b"], nodes: ["proto"], note: "If the use case is worth it, prototype fast: Claude Code in their repo, or the API." },
    { edges: ["c"], nodes: ["conn"], note: "Connect Claude to their real tools and data with MCP servers." },
    { edges: ["d"], nodes: ["pack"], note: "Package what works as skills and plugins, so their team can repeat it." },
    { edges: ["e"], nodes: ["pilot"], note: "Run a pilot with real users and compare against the baseline you captured first." },
    { edges: ["f"], nodes: ["scale"], note: "Proved value earns the right to scale: enablement, champions, launch." },
    { edges: ["g", "h"], nodes: ["next", "prob"], note: "Success opens the next workload, and the loop starts again." },
    { edges: ["no"], nodes: ["stop"], note: "A good FDE also says no early, when a use case won't pay off." },
  ],
});

/* ---------- Lesson 18: the 4D framework, applied to building ---------- */
const fourD = [
  {
    d: "Delegation", c: "#38bdf8",
    what: "Deciding what work goes to the AI, what stays with you, and what you do together.",
    ex: "You keep the customer conversation and the final architecture call. Claude drafts the integration code, test cases and the first version of the runbook.",
    fail: "Handing over a decision you are accountable for, such as whether to store customer data, because the AI answered confidently.",
    ask: "If this goes wrong, who answers for it? Keep that part.",
  },
  {
    d: "Description", c: "#fbbf24",
    what: "Telling the AI clearly what you want: the goal, the context, the constraints and what good looks like.",
    ex: "'Write a Python function that maps Zendesk ticket fields to our schema. Here are 3 sample tickets and the schema. Unknown fields go to metadata. Add tests.'",
    fail: "'Make this better.' With no finish line, the AI guesses what you meant, and you can't check it.",
    ask: "Could a new colleague do this task from my message alone?",
  },
  {
    d: "Discernment", c: "#34d399",
    what: "Judging what comes back: is it correct, complete, safe, and does it actually fit the customer?",
    ex: "You run the generated code against real tickets, notice it drops attachments, and ask for a fix before anyone else sees it.",
    fail: "Shipping code because it looks right and compiles, without running it on the customer's real data.",
    ask: "How would I know if this were wrong?",
  },
  {
    d: "Diligence", c: "#f472b6",
    what: "Taking responsibility: being honest about AI use, protecting data, and standing behind what you ship.",
    ex: "You tell the customer which parts Claude drafted, keep secrets out of prompts, and sign off on the code as your own work.",
    fail: "Pasting a customer's production credentials into a chat, or presenting AI output you haven't checked as reviewed.",
    ask: "Would I be comfortable explaining exactly how this was made?",
  },
];

export function FourD() {
  const [i, setI] = useState(0);
  const cur = fourD[i];
  return (
    <div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {fourD.map((x, k) => (
          <button key={x.d} type="button" onClick={() => setI(k)} aria-pressed={i === k}
            className="rounded-xl border p-3 text-left transition"
            style={{ borderColor: i === k ? x.c : "var(--line)", background: i === k ? `color-mix(in srgb, ${x.c} 14%, transparent)` : undefined }}>
            <div className="font-mono text-xs text-[var(--ink-faint)]">D{k + 1}</div>
            <div className="font-semibold" style={{ color: x.c }}>{x.d}</div>
          </button>
        ))}
      </div>
      <div key={i} className="reveal mt-4 grid gap-3 md:grid-cols-2" aria-live="polite">
        <div className="rounded-xl border border-[var(--line)] p-4">
          <div className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">What it means</div>
          <p className="mt-1 text-sm">{cur.what}</p>
          <div className="mt-3 text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Ask yourself</div>
          <p className="mt-1 text-sm font-medium" style={{ color: cur.c }}>{cur.ask}</p>
        </div>
        <div className="flex flex-col gap-3">
          <div className="rounded-xl border p-4" style={{ borderColor: "color-mix(in srgb, var(--how) 40%, var(--line))" }}>
            <div className="text-xs font-semibold uppercase tracking-widest text-[var(--how)]">✓ On an FDE project</div>
            <p className="mt-1 text-sm">{cur.ex}</p>
          </div>
          <div className="rounded-xl border p-4" style={{ borderColor: "color-mix(in srgb, #f43f5e 40%, var(--line))" }}>
            <div className="text-xs font-semibold uppercase tracking-widest text-[#f43f5e]">✗ How it goes wrong</div>
            <p className="mt-1 text-sm">{cur.fail}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Lesson 19: the four decisions before the first prompt ---------- */
const decisionNames = ["Entry point", "Capability features", "Model", "Context"];
const tasks = [
  {
    t: "A finance team reviews 40 supplier contracts a quarter",
    a: ["Claude app (Projects) for the team, no code needed", "File upload, Projects with the contract template as knowledge, citations on", "The most capable model: few documents, high stakes, a person reads every answer", "One Project per quarter; the playbook and template stay as Project knowledge so nobody re-explains them"],
  },
  {
    t: "Triage 50,000 support tickets a day into 12 queues",
    a: ["Claude API inside the ticketing pipeline", "Structured outputs (fixed JSON with the queue name), prompt caching for the long instructions, Batch API for the backlog", "The smallest, fastest model that passes your eval; escalate unclear tickets to a bigger one", "A cached system prompt with the queue definitions and 20 labelled examples; each ticket is only the new part"],
  },
  {
    t: "Modernise a legacy billing service in the customer's repo",
    a: ["Claude Code in the repository", "Plan mode, a CLAUDE.md with build and test commands, hooks that run the tests, subagents for exploration", "A top model for planning and hard changes; let Claude Code pick a lighter one for simple sub-tasks", "CLAUDE.md for lasting facts; /compact or /clear between phases so each phase starts focused"],
  },
  {
    t: "A weekly competitor brief for the sales team",
    a: ["Claude app with Research, or an API job on a schedule once the format is stable", "Web search, connectors to the CRM, a skill that holds the brief's format", "A strong mid-tier model; quality matters but the volume is low and the format is fixed", "The skill carries the format and sources list; each week only the new findings are added"],
  },
];

export function FourDecisions() {
  const [i, setI] = useState<number | null>(null);
  const cur = i === null ? null : tasks[i];
  return (
    <div className="grid gap-4 md:grid-cols-[1fr_1.3fr]">
      <div className="flex flex-col gap-2">
        <div className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Pick a customer task</div>
        {tasks.map((x, k) => (
          <button key={x.t} type="button" onClick={() => setI(k)} className={pill(i === k)}>{x.t}</button>
        ))}
      </div>
      <div className="rounded-xl border border-[var(--line)] p-4" aria-live="polite">
        {cur ? (
          <ol key={i} className="reveal space-y-3">
            {cur.a.map((ans, k) => (
              <li key={decisionNames[k]} className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-[#0b1020]">{k + 1}</span>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">{decisionNames[k]}</div>
                  <div className="text-sm">{ans}</div>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-[var(--ink-soft)]">Choose a task. Decide the entry point, features, model and context yourself first, then compare.</p>
        )}
      </div>
    </div>
  );
}

/* ---------- Lesson 19: the agent loop on the API ---------- */
export const ApiAgentLoop = flow({
  title: "The agent loop on the Claude API: your code sends messages and tool definitions, runs any tool Claude asks for, sends the result back, and stops when Claude ends its turn",
  height: 300,
  nodes: [
    { id: "app", x: 90, y: 150, w: 130, label: "Your app", sub: "owns the loop", tone: "human" },
    { id: "api", x: 330, y: 70, w: 170, label: "Messages API", sub: "Claude reasons" },
    { id: "sr", x: 560, y: 70, w: 150, h: 74, label: "stop_reason?", kind: "diamond", tone: "warn" },
    { id: "tool", x: 560, y: 230, w: 160, label: "Your tool runs", sub: "CRM lookup, SQL…" },
    { id: "res", x: 330, y: 230, w: 170, label: "tool_result", sub: "appended to messages" },
    { id: "done", x: 700, y: 150, w: 100, label: "Answer", kind: "pill", tone: "good" },
  ],
  edges: [
    { id: "send", from: "app", to: "api", via: [[90, 70]], label: "messages + tools", labelAt: [170, 56] },
    { id: "out", from: "api", to: "sr" },
    { id: "use", from: "sr", to: "tool", label: "tool_use", labelAt: [600, 160] },
    { id: "back", from: "tool", to: "res" },
    { id: "again", from: "res", to: "app", via: [[90, 230]] },
    { id: "end", from: "sr", to: "done", via: [[700, 70]], label: "end_turn", labelAt: [700, 56] },
  ],
  script: [
    { edges: ["send"], nodes: ["app", "api"], note: "Your code sends the conversation and the tool definitions." },
    { edges: ["out"], nodes: ["sr"], note: "Claude answers. Your code checks why it stopped." },
    { edges: ["use"], nodes: ["tool"], note: "stop_reason is tool_use: Claude wants a tool. Your code runs it, not Claude." },
    { edges: ["back", "again"], nodes: ["res", "app"], note: "The result goes back as a tool_result, and the loop goes round again." },
    { edges: ["send", "out"], nodes: ["api", "sr"], note: "Claude now has the data it asked for, and reasons again." },
    { edges: ["end"], nodes: ["done"], note: "stop_reason is end_turn: the answer is ready. The loop ends." },
  ],
});

/* ---------- Lesson 20: the everyday Claude Code workflow ---------- */
export const CcWorkflow = flow({
  title: "The Claude Code workflow: explore, plan, code, verify, commit, with CLAUDE.md and hooks around it",
  height: 280,
  beat: 1500,
  nodes: [
    { id: "md", x: 380, y: 40, w: 260, label: "CLAUDE.md", sub: "build, test, conventions: read every session", tone: "muted" },
    { id: "ex", x: 80, y: 140, w: 120, label: "Explore", sub: "read, don't edit" },
    { id: "pl", x: 230, y: 140, w: 120, label: "Plan", sub: "plan mode", tone: "warn" },
    { id: "co", x: 380, y: 140, w: 120, label: "Code", sub: "small steps" },
    { id: "ve", x: 530, y: 140, w: 120, label: "Verify", sub: "tests, lint", tone: "good" },
    { id: "cm", x: 680, y: 140, w: 120, label: "Commit", sub: "clear message", kind: "box", tone: "good" },
    { id: "hook", x: 530, y: 245, w: 220, label: "Hooks", sub: "run automatically, every time", tone: "bad" },
    { id: "you", x: 230, y: 245, w: 150, label: "You approve", sub: "the plan", tone: "human" },
  ],
  edges: [
    { id: "a", from: "ex", to: "pl" }, { id: "b", from: "pl", to: "co" }, { id: "c", from: "co", to: "ve" }, { id: "d", from: "ve", to: "cm" },
    { id: "ctx", from: "md", to: "co", dashed: true },
    { id: "ok", from: "you", to: "pl" },
    { id: "h", from: "hook", to: "ve" },
    { id: "fail", from: "ve", to: "co", via: [[530, 95], [380, 95]], label: "fails: fix", labelAt: [455, 88] },
  ],
  script: [
    { nodes: ["md"], edges: ["ctx"], note: "Every session starts by reading CLAUDE.md: how to build, test and what the team expects." },
    { nodes: ["ex"], note: "Explore first. Ask Claude to read the relevant code and explain it, without editing." },
    { nodes: ["pl", "you"], edges: ["a", "ok"], note: "Plan mode: Claude proposes a plan. You correct it while it's cheap to change." },
    { nodes: ["co"], edges: ["b"], note: "Code in small steps that each leave the project working." },
    { nodes: ["ve", "hook"], edges: ["c", "h"], note: "Verify: tests and linters. A hook can run them automatically after every edit." },
    { edges: ["fail"], nodes: ["co"], note: "If a check fails, Claude sees the error and fixes it before moving on." },
    { nodes: ["cm"], edges: ["d"], note: "Then commit, with a message that explains why." },
  ],
});

/* ---------- Lesson 20: permission modes ---------- */
const modes = [
  { m: "Plan", c: "#38bdf8", can: "Read and search only. Proposes a plan; changes nothing.", when: "The first session in an unfamiliar customer repo, or any change you want to agree before it starts." },
  { m: "Default (ask)", c: "#a3e635", can: "Reads freely. Asks you before each file edit or shell command it doesn't have a rule for.", when: "Everyday work, when you're at the keyboard and want to see each step." },
  { m: "Accept edits", c: "#fbbf24", can: "Edits files without asking; still asks before shell commands that aren't allowed by your rules.", when: "A plan you've approved, in a branch, with tests that will catch mistakes." },
  { m: "Auto", c: "#fb923c", can: "Runs without stopping for each approval; a safety check reviews riskier actions and can block them.", when: "Longer hands-off runs on a trusted task, where you'll review the result rather than every step. Check your version's docs for what it covers." },
  { m: "Bypass permissions", c: "#f43f5e", can: "Does anything the tools allow, with no prompts at all.", when: "Only inside a throwaway sandbox or container with no secrets and no network you care about. Never on a laptop with customer credentials." },
];

export function PermissionModes() {
  const [i, setI] = useState(1);
  const cur = modes[i];
  return (
    <div>
      <label htmlFor="pm" className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Slide from most careful to least careful</label>
      <input id="pm" type="range" min={0} max={modes.length - 1} value={i} onChange={(e) => setI(Number(e.target.value))}
        className="mt-3 w-full accent-[var(--accent)]" aria-valuetext={cur.m} />
      <div className="mt-1 flex justify-between text-[11px] text-[var(--ink-faint)]">
        {modes.map((x, k) => <button key={x.m} type="button" onClick={() => setI(k)} className={k === i ? "font-semibold text-[var(--ink)]" : ""}>{x.m}</button>)}
      </div>
      <div key={i} className="reveal mt-4 rounded-xl border p-4" style={{ borderColor: cur.c }} aria-live="polite">
        <div className="text-xl font-bold" style={{ color: cur.c }}>{cur.m}</div>
        <p className="mt-2 text-sm"><strong>What Claude can do:</strong> {cur.can}</p>
        <p className="mt-1 text-sm text-[var(--ink-soft)]"><strong className="text-[var(--ink)]">Use it for:</strong> {cur.when}</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--bg-soft)]">
          <div className="h-full rounded-full transition-all" style={{ width: `${((i + 1) / modes.length) * 100}%`, background: cur.c }} />
        </div>
        <div className="mt-1 text-right text-[11px] text-[var(--ink-faint)]">autonomy</div>
      </div>
    </div>
  );
}

/* ---------- Lesson 20: a hands-off run you can trust ---------- */
export const HandsOffRun = flow({
  title: "A hands-off Claude Code run: a trigger starts it, hooks enforce the rules, the result arrives as a pull request, and review depth matches how little you watched",
  height: 300,
  nodes: [
    { id: "trig", x: 90, y: 70, w: 150, label: "Trigger", sub: "schedule · PR · CI" },
    { id: "run", x: 300, y: 70, w: 170, label: "Claude Code run", sub: "headless, scoped task" },
    { id: "hook", x: 520, y: 70, w: 160, h: 74, label: "Hook gate", sub: "tests must pass", kind: "diamond", tone: "bad" },
    { id: "pr", x: 680, y: 170, w: 130, label: "Pull request", sub: "diff + summary", tone: "good" },
    { id: "rev", x: 460, y: 250, w: 210, label: "Review", sub: "deeper when less was watched", tone: "human" },
    { id: "merge", x: 200, y: 250, w: 120, label: "Merge", kind: "pill", tone: "good" },
  ],
  edges: [
    { id: "a", from: "trig", to: "run" },
    { id: "b", from: "run", to: "hook" },
    { id: "loop", from: "hook", to: "run", via: [[520, 150], [300, 150]], label: "blocked: keep fixing", labelAt: [410, 165] },
    { id: "c", from: "hook", to: "pr", via: [[680, 70]], label: "green", labelAt: [640, 56] },
    { id: "d", from: "pr", to: "rev", via: [[680, 250]] },
    { id: "e", from: "rev", to: "merge" },
  ],
  script: [
    { edges: ["a"], nodes: ["trig", "run"], note: "A schedule, a new PR or a CI job starts a headless run with a narrow task." },
    { edges: ["b"], nodes: ["hook"], note: "Before Claude can finish, a hook runs the tests. The model can't talk its way past it." },
    { edges: ["loop"], nodes: ["run"], note: "Tests fail: the hook blocks the stop and sends the errors back. Claude keeps working." },
    { edges: ["b", "c"], nodes: ["hook", "pr"], note: "Tests pass: the work arrives as a pull request with a summary." },
    { edges: ["d"], nodes: ["rev"], note: "A person reviews it. The less you watched the run, the more carefully you check." },
    { edges: ["e"], nodes: ["merge"], note: "Only then does it merge." },
  ],
});

/* ---------- Lesson 21: MCP architecture ---------- */
export const McpArchitecture = flow({
  title: "MCP architecture: a host application runs one MCP client per server; each server wraps one external system and offers tools, resources and prompts",
  height: 320,
  beat: 1500,
  nodes: [
    { id: "user", x: 70, y: 160, w: 100, label: "User", kind: "pill", tone: "human" },
    { id: "host", x: 230, y: 160, w: 150, h: 120, label: "Host app", sub: "Claude Code, apps" },
    { id: "c1", x: 400, y: 70, w: 110, label: "MCP client" },
    { id: "c2", x: 400, y: 160, w: 110, label: "MCP client" },
    { id: "c3", x: 400, y: 250, w: 110, label: "MCP client" },
    { id: "s1", x: 560, y: 70, w: 130, label: "CRM server", tone: "warn" },
    { id: "s2", x: 560, y: 160, w: 130, label: "Docs server", tone: "warn" },
    { id: "s3", x: 560, y: 250, w: 130, label: "Warehouse server", tone: "warn" },
    { id: "x1", x: 700, y: 70, w: 90, label: "CRM", kind: "pill", tone: "muted" },
    { id: "x2", x: 700, y: 160, w: 90, label: "Wiki", kind: "pill", tone: "muted" },
    { id: "x3", x: 700, y: 250, w: 90, label: "SQL DB", kind: "pill", tone: "muted" },
  ],
  edges: [
    { id: "u", from: "user", to: "host" },
    { id: "h1", from: "host", to: "c1" }, { id: "h2", from: "host", to: "c2" }, { id: "h3", from: "host", to: "c3" },
    { id: "p1", from: "c1", to: "s1", label: "JSON-RPC", labelAt: [475, 32] }, { id: "p2", from: "c2", to: "s2" }, { id: "p3", from: "c3", to: "s3" },
    { id: "q1", from: "s1", to: "x1" }, { id: "q2", from: "s2", to: "x2" }, { id: "q3", from: "s3", to: "x3" },
  ],
  script: [
    { edges: ["u"], nodes: ["user", "host"], note: "The user works in a host: Claude Code, the Claude app, or your own application." },
    { edges: ["h1", "h2", "h3"], nodes: ["c1", "c2", "c3"], note: "The host starts one MCP client for each server it connects to." },
    { edges: ["p1", "p2", "p3"], nodes: ["s1", "s2", "s3"], note: "Each client talks to one server over a standard protocol (stdio locally, HTTP remotely)." },
    { edges: ["q1", "q2", "q3"], nodes: ["x1", "x2", "x3"], note: "Each server wraps one real system, and decides exactly what Claude may do there." },
    { edges: ["p1", "q1"], nodes: ["s1", "x1"], note: "Write the CRM server once, and every MCP host can use it. That's the point." },
  ],
});

/* ---------- Lesson 21: the three primitives ---------- */
const prims = [
  { p: "Tools", who: "The model decides", c: "#f97316", what: "Functions Claude can call to act or to fetch live data.", ex: "search_accounts(query), create_ticket(title, priority), run_sql(query)", tip: "Write the description for the model: when to use it, what it returns, what it must not be used for." },
  { p: "Resources", who: "The application decides", c: "#38bdf8", what: "Read-only data the host app can attach as context, addressed by a URI.", ex: "docs://handbook/refunds, crm://accounts/{id} (a template with a parameter)", tip: "Use for things a user picks or the app attaches, such as '@' mentioning a document." },
  { p: "Prompts", who: "The user decides", c: "#a78bfa", what: "Ready-made, parameterised instructions a user starts on purpose, often as a slash command.", ex: "/summarise_account account_id=123, /draft_qbr quarter=Q3", tip: "Use to package a workflow your customer runs often, so everyone runs it the same way." },
];

export function McpPrimitives() {
  const [i, setI] = useState(0);
  const cur = prims[i];
  return (
    <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
      <div className="flex flex-col gap-2">
        {prims.map((x, k) => (
          <button key={x.p} type="button" onClick={() => setI(k)} aria-pressed={i === k}
            className="rounded-xl border p-3 text-left transition"
            style={{ borderColor: i === k ? x.c : "var(--line)", background: i === k ? `color-mix(in srgb, ${x.c} 12%, transparent)` : undefined }}>
            <div className="font-semibold" style={{ color: x.c }}>{x.p}</div>
            <div className="text-xs text-[var(--ink-soft)]">{x.who}</div>
          </button>
        ))}
      </div>
      <div key={i} className="reveal rounded-xl border border-[var(--line)] p-4" aria-live="polite">
        <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: cur.c }}>{cur.who}</div>
        <p className="mt-2 text-sm">{cur.what}</p>
        <div className="mt-3 rounded-lg bg-[var(--bg-soft)] p-3 font-mono text-xs">{cur.ex}</div>
        <p className="mt-3 text-sm text-[var(--ink-soft)]"><strong className="text-[var(--ink)]">Tip:</strong> {cur.tip}</p>
      </div>
    </div>
  );
}

/* ---------- Lesson 22: which extension fits? ---------- */
const extColor: Record<string, string> = {
  "CLAUDE.md": "#a3e635", Skill: "#38bdf8", Hook: "#f43f5e", Subagent: "#c084fc", "MCP server": "#f97316", Plugin: "#fbbf24",
};
const extJobs = [
  { s: "Every session should know the build command is `make test-all`", pick: "CLAUDE.md", why: "A short fact needed in every session belongs in always-loaded memory. It costs a few tokens and is never missed." },
  { s: "Write release notes in the customer's exact house format, with a template", pick: "Skill", why: "A repeatable procedure with supporting files, needed only sometimes. The skill's description loads always; the body and template load only when relevant." },
  { s: "Never allow edits to the migrations folder, no exceptions", pick: "Hook", why: "A rule that must hold every time is code, not a request. A PreToolUse hook can block the edit; an instruction can be ignored." },
  { s: "Search 400 files for every use of the old billing API and report back", pick: "Subagent", why: "Lots of reading that would flood the main conversation. A subagent works in its own context and returns a short summary." },
  { s: "Let Claude look up live customer records in Salesforce", pick: "MCP server", why: "Live access to an external system is a connection, not instructions. An MCP server exposes it as tools with their own permissions." },
  { s: "Give all 60 of the customer's developers the same skills, hooks and servers", pick: "Plugin", why: "A plugin bundles skills, agents, hooks and MCP servers so a team installs one thing from a marketplace and gets the same setup." },
];

export function ExtensionPicker() {
  const [i, setI] = useState<number | null>(null);
  const cur = i === null ? null : extJobs[i];
  return (
    <div className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
      <div className="flex flex-col gap-2">
        <div className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Pick a need</div>
        {extJobs.map((x, k) => (
          <button key={x.s} type="button" onClick={() => setI(k)} className={pill(i === k)}>{x.s}</button>
        ))}
      </div>
      <div className="rounded-xl border border-[var(--line)] p-4" aria-live="polite">
        {cur ? (
          <div key={i} className="reveal">
            <div className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Best fit</div>
            <div className="mt-1 text-2xl font-bold" style={{ color: extColor[cur.pick] }}>{cur.pick}</div>
            <p className="mt-3 text-sm">{cur.why}</p>
          </div>
        ) : (
          <p className="text-sm text-[var(--ink-soft)]">Choose a need on the left. Guess first: CLAUDE.md, skill, hook, subagent, MCP server or plugin?</p>
        )}
      </div>
    </div>
  );
}

/* ---------- Lesson 23: score a use case ---------- */
const criteria = [
  { k: "value", label: "Business value", hint: "Hours saved, revenue, risk reduced, at real volume" },
  { k: "fit", label: "Fit for Claude", hint: "Language-heavy, judgement with clear examples, tolerant of review" },
  { k: "data", label: "Data and access", hint: "Can you get the documents, systems and permissions in weeks, not months?" },
  { k: "measure", label: "Measurable", hint: "Is there a baseline today, and a number everyone agrees on?" },
  { k: "sponsor", label: "Sponsor and users", hint: "A named owner who wants it, and real users who will try it" },
];

export function UseCaseScorer() {
  const [v, setV] = useState<Record<string, number>>({ value: 4, fit: 4, data: 2, measure: 3, sponsor: 4 });
  const total = Object.values(v).reduce((a, b) => a + b, 0);
  const weakest = criteria.reduce((a, c) => (v[c.k] < v[a.k] ? c : a), criteria[0]);
  let verdict = { t: "Go: design the pilot", c: "var(--how)" };
  if (v[weakest.k] <= 1) verdict = { t: `Stop or fix first: ${weakest.label.toLowerCase()} is a blocker`, c: "#f43f5e" };
  else if (total < 17) verdict = { t: `Not yet: strengthen ${weakest.label.toLowerCase()}`, c: "var(--why)" };
  return (
    <div className="grid gap-5 md:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-3">
        {criteria.map((c) => (
          <div key={c.k}>
            <div className="flex items-center justify-between text-sm">
              <label htmlFor={`uc-${c.k}`} className="font-medium">{c.label}</label>
              <span className="font-mono text-[var(--ink-soft)]">{v[c.k]} / 5</span>
            </div>
            <input id={`uc-${c.k}`} type="range" min={0} max={5} value={v[c.k]} onChange={(e) => setV({ ...v, [c.k]: Number(e.target.value) })}
              className="w-full accent-[var(--accent)]" />
            <div className="text-xs text-[var(--ink-faint)]">{c.hint}</div>
          </div>
        ))}
      </div>
      <div className="flex flex-col justify-center rounded-xl border border-[var(--line)] p-5 text-center" aria-live="polite">
        <div className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Score</div>
        <div className="text-5xl font-bold">{total}<span className="text-xl text-[var(--ink-faint)]"> / 25</span></div>
        <div className="mt-3 text-lg font-semibold" style={{ color: verdict.c }}>{verdict.t}</div>
        <p className="mt-3 text-xs text-[var(--ink-soft)]">Any score of 0 or 1 is a blocker, however high the total. A high total with weak data access still fails in week three.</p>
      </div>
    </div>
  );
}

/* ---------- Lesson 23: the pilot timeline ---------- */
export const PilotTimeline = flow({
  title: "A pilot from baseline to decision: capture the baseline, build, run with a small cohort, measure the same numbers, then scale, iterate or stop",
  height: 300,
  beat: 1600,
  nodes: [
    { id: "base", x: 90, y: 80, w: 140, label: "Week 0", sub: "capture baseline", tone: "warn" },
    { id: "crit", x: 90, y: 200, w: 140, label: "Success criteria", sub: "agreed, written", tone: "warn" },
    { id: "build", x: 270, y: 140, w: 130, label: "Weeks 1–2", sub: "build + eval" },
    { id: "cohort", x: 440, y: 140, w: 150, label: "Weeks 3–6", sub: "pilot cohort uses it", tone: "human" },
    { id: "meas", x: 600, y: 140, w: 120, h: 74, label: "Measure", sub: "same metrics", kind: "diamond", tone: "accent" },
    { id: "scale", x: 700, y: 50, w: 100, label: "Scale", kind: "pill", tone: "good" },
    { id: "iter", x: 700, y: 140, w: 100, label: "Iterate", kind: "pill", tone: "warn" },
    { id: "stop", x: 700, y: 230, w: 100, label: "Stop", kind: "pill", tone: "bad" },
  ],
  edges: [
    { id: "a", from: "base", to: "build" }, { id: "a2", from: "crit", to: "build" },
    { id: "b", from: "build", to: "cohort" }, { id: "c", from: "cohort", to: "meas" },
    { id: "s", from: "meas", to: "scale", via: [[600, 50]] }, { id: "i", from: "meas", to: "iter" }, { id: "x", from: "meas", to: "stop", via: [[600, 230]] },
    { id: "back", from: "iter", to: "cohort", via: [[700, 192], [440, 192]], dashed: true },
  ],
  script: [
    { nodes: ["base", "crit"], note: "Before building anything: measure how the work is done today, and agree what success means." },
    { edges: ["a", "a2"], nodes: ["build"], note: "Build the smallest useful version, with an eval set from real examples." },
    { edges: ["b"], nodes: ["cohort"], note: "A small, named group of real users does real work with it." },
    { edges: ["c"], nodes: ["meas"], note: "Measure the same numbers as the baseline, the same way." },
    { edges: ["s"], nodes: ["scale"], note: "Criteria met: you have evidence, not anecdotes, to scale." },
    { edges: ["i", "back"], nodes: ["iter"], note: "Close: fix the biggest gap and run another short cycle." },
    { edges: ["x"], nodes: ["stop"], note: "Far off: stop, write down why, and move to a better use case. That's a success too." },
  ],
});

/* ---------- Lesson 24: three phases of adoption ---------- */
export const AdoptionPhases = flow({
  title: "Three phases of enterprise adoption: set up the foundation, enable people, then embed and expand into the next workloads",
  height: 300,
  beat: 1700,
  nodes: [
    { id: "p1", x: 120, y: 70, w: 190, label: "1 · Set up", sub: "access, security, success team", tone: "warn" },
    { id: "p2", x: 380, y: 70, w: 190, label: "2 · Enable", sub: "training, champions, launch", tone: "accent" },
    { id: "p3", x: 640, y: 70, w: 190, label: "3 · Embed + expand", sub: "workflows, metrics, next use case", tone: "good" },
    { id: "m1", x: 120, y: 200, w: 190, label: "SSO, data policy, admin", sub: "'Can we use it safely?'", tone: "muted" },
    { id: "m2", x: 380, y: 200, w: 190, label: "Weekly active users", sub: "'Do people use it?'", tone: "muted" },
    { id: "m3", x: 640, y: 200, w: 190, label: "Outcomes per team", sub: "'Is it changing the work?'", tone: "muted" },
    { id: "next", x: 380, y: 275, w: 180, label: "New workloads", kind: "pill", tone: "good" },
  ],
  edges: [
    { id: "a", from: "p1", to: "p2" }, { id: "b", from: "p2", to: "p3" },
    { id: "q1", from: "p1", to: "m1", dashed: true }, { id: "q2", from: "p2", to: "m2", dashed: true }, { id: "q3", from: "p3", to: "m3", dashed: true },
    { id: "loop", from: "m3", to: "next", via: [[640, 275]] },
    { id: "loop2", from: "next", to: "p2", via: [[270, 275], [270, 120], [380, 120]], dashed: true },
  ],
  script: [
    { nodes: ["p1", "m1"], edges: ["q1"], note: "Set up: identity, security review, data policies and a named customer success team." },
    { nodes: ["p2", "m2"], edges: ["a", "q2"], note: "Enable: role-based training, a champions network and a real launch, measured by active use." },
    { nodes: ["p3", "m3"], edges: ["b", "q3"], note: "Embed: Claude becomes part of named workflows, measured by outcomes, not logins." },
    { nodes: ["next"], edges: ["loop"], note: "Measured outcomes uncover the next workload, often in another team." },
    { nodes: ["p2"], edges: ["loop2"], note: "Each new workload goes back through enablement. Adoption is a loop, not a launch." },
  ],
});
