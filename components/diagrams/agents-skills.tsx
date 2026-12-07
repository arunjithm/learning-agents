"use client";
// Diagrams for Part 6 (Lessons 15–16): creating agents and skills, and the sample project walkthrough.
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import FlowAnim, { type FlowBeat, type FlowEdge, type FlowNode } from "./FlowAnim";

type Cfg = { title: string; width?: number; height: number; nodes: FlowNode[]; edges: FlowEdge[]; script: FlowBeat[]; beat?: number };
const flow = (c: Cfg) => function Flow() {
  return <FlowAnim title={c.title} width={c.width ?? 760} height={c.height} nodes={c.nodes} edges={c.edges} script={c.script} beat={c.beat ?? 1500} />;
};

/* ---------- L15 hero: a skill joins the conversation, an agent gets its own ---------- */
export const AgentsVsSkillsHero = flow({
  title: "A skill's instructions are loaded into the main conversation; a subagent works in its own context and returns only a summary",
  height: 330,
  nodes: [
    { id: "you", x: 70, y: 170, w: 100, label: "You", kind: "pill", tone: "human" },
    { id: "skill", x: 300, y: 48, w: 210, label: "Skill · SKILL.md", sub: "know-how, loaded when needed", tone: "warn" },
    { id: "main", x: 300, y: 170, w: 210, h: 70, label: "Main conversation", sub: "one shared context window" },
    { id: "agent", x: 610, y: 110, w: 210, h: 64, label: "Subagent", sub: "fresh context · own tools", tone: "good" },
    { id: "tools", x: 610, y: 260, w: 210, label: "Its own tool calls", sub: "file reads, test runs, logs", tone: "muted" },
    { id: "out", x: 300, y: 290, w: 210, label: "Your answer", kind: "pill", tone: "good" },
  ],
  edges: [
    { id: "ask", from: "you", to: "main" },
    { id: "load", from: "skill", to: "main", label: "joins the context", labelAt: [240, 112] },
    { id: "task", from: "main", to: "agent", via: [[455, 110]], label: "task prompt", labelAt: [455, 100] },
    { id: "work", from: "agent", to: "tools" },
    { id: "back", from: "agent", to: "main", via: [[500, 190]], dashed: true, label: "summary only", labelAt: [520, 212] },
    { id: "ans", from: "main", to: "out" },
  ],
  script: [
    { edges: ["ask"], nodes: ["you", "main"], note: "You ask Claude for something in the main conversation." },
    { edges: ["load"], nodes: ["skill", "main"], note: "A skill is know-how: its instructions are added to the same conversation Claude is already in." },
    { edges: ["task"], nodes: ["agent"], note: "A subagent is a worker: Claude hands it a task, and it starts with a clean, separate context." },
    { edges: ["work"], nodes: ["tools"], note: "It works with its own instructions, tools and model. All the noisy detail stays in its context." },
    { edges: ["back"], nodes: ["main"], note: "Only a short summary comes back to the main conversation." },
    { edges: ["ans"], nodes: ["out"], note: "Skills change what Claude knows. Agents change who does the work, and where." },
  ],
});

/* ---------- L15: how Claude delegates to a subagent ---------- */
export const SubagentDelegation = flow({
  title: "How Claude Code picks a subagent from its description, starts it with its own prompt, and receives a summary",
  height: 300,
  nodes: [
    { id: "req", x: 80, y: 60, w: 130, label: "Your request", kind: "pill", tone: "human" },
    { id: "match", x: 280, y: 60, w: 170, h: 74, label: "Description fits?", kind: "diamond" },
    { id: "self", x: 280, y: 200, w: 170, label: "Claude does it", sub: "in the main conversation", tone: "muted" },
    { id: "spawn", x: 500, y: 60, w: 190, label: "Start the subagent", sub: "body = its system prompt", tone: "good" },
    { id: "loop", x: 500, y: 200, w: 190, label: "Work loop", sub: "only the tools it was given", tone: "good" },
    { id: "sum", x: 690, y: 130, w: 120, label: "Summary", kind: "pill", tone: "good" },
  ],
  edges: [
    { id: "e1", from: "req", to: "match" },
    { id: "no", from: "match", to: "self", label: "no", labelAt: [296, 140] },
    { id: "yes", from: "match", to: "spawn", label: "yes", labelAt: [384, 50] },
    { id: "run", from: "spawn", to: "loop" },
    { id: "ret", from: "loop", to: "sum", via: [[690, 200]] },
  ],
  script: [
    { edges: ["e1"], nodes: ["req", "match"], note: "Claude compares your request with each subagent's description field." },
    { edges: ["no"], nodes: ["self"], note: "If nothing fits, Claude simply does the work itself." },
    { edges: ["yes"], nodes: ["spawn"], note: "If one fits, or you named it yourself, Claude writes a task prompt and starts that subagent." },
    { edges: ["run"], nodes: ["loop"], note: "The subagent never sees your conversation: it gets its own system prompt plus the task prompt." },
    { edges: ["ret"], nodes: ["sum"], note: "When it finishes, its final message is the only thing returned." },
  ],
});

/* ---------- L15: progressive loading of a skill ---------- */
export const SkillLoading = flow({
  title: "Skills load in three levels: descriptions at startup, the SKILL.md body when used, supporting files only when needed",
  height: 300,
  nodes: [
    { id: "start", x: 90, y: 60, w: 150, label: "Session starts", kind: "pill", tone: "human" },
    { id: "l1", x: 330, y: 60, w: 230, label: "Level 1 · descriptions", sub: "one short line per skill", tone: "warn" },
    { id: "use", x: 600, y: 60, w: 190, h: 74, label: "Relevant, or /name?", kind: "diamond" },
    { id: "l2", x: 600, y: 200, w: 230, label: "Level 2 · SKILL.md body", sub: "the instructions, in context", tone: "warn" },
    { id: "l3", x: 300, y: 200, w: 250, label: "Level 3 · supporting files", sub: "template read, script run on demand", tone: "warn" },
  ],
  edges: [
    { id: "a", from: "start", to: "l1" },
    { id: "b", from: "l1", to: "use" },
    { id: "c", from: "use", to: "l2", label: "yes", labelAt: [618, 140] },
    { id: "d", from: "l2", to: "l3" },
  ],
  script: [
    { edges: ["a"], nodes: ["start", "l1"], note: "At startup Claude sees only each skill's name and description. Ten skills cost about ten lines." },
    { edges: ["b"], nodes: ["use"], note: "When your request matches a description, or you type /skill-name, the skill is used." },
    { edges: ["c"], nodes: ["l2"], note: "Only then does the SKILL.md body enter the conversation, and it stays there for the rest of the session." },
    { edges: ["d"], nodes: ["l3"], note: "Templates, reference docs and scripts in the skill folder are read or run only if the instructions need them." },
  ],
});

/* ---------- L15: interactive chooser, skill or agent? ---------- */
const scenarios: { s: string; pick: "Skill" | "Subagent" | "Both" | "Neither"; why: string; how: string }[] = [
  { s: "Our error-message rules, applied whenever anyone writes code", pick: "Skill", why: "It is knowledge Claude should apply while it works, in the same conversation.", how: "A reference skill. Add user-invocable: false if it isn't a command people would type." },
  { s: "Deploy to staging, but only when I say so", pick: "Skill", why: "It is a repeatable procedure with side effects, and you want to control the timing.", how: "A task skill with disable-model-invocation: true, started with /deploy-staging." },
  { s: "Search 300 log files and tell me why checkout failed", pick: "Subagent", why: "The search produces a mountain of output you will never look at again.", how: "A read-only subagent that returns the cause and the evidence, not the logs." },
  { s: "An independent reviewer that must not be able to edit", pick: "Subagent", why: "You need fresh eyes and a hard limit on tools, which only a separate agent gives you.", how: "A subagent with tools: Read, Grep, Glob." },
  { s: "Write tests that follow our test conventions", pick: "Both", why: "The work is self-contained (a worker) and needs house rules (know-how).", how: "A test-writer subagent that preloads the conventions skill with skills: [...]." },
  { s: "Rename one variable in the file I'm editing", pick: "Neither", why: "It is quick, needs your context, and won't be repeated.", how: "Just ask in the main conversation." },
];
const pickColor: Record<string, string> = { Skill: "var(--why)", Subagent: "var(--how)", Both: "var(--accent)", Neither: "var(--ink-faint)" };
export function SkillOrAgent() {
  const [i, setI] = useState<number | null>(null);
  const cur = i === null ? null : scenarios[i];
  return (
    <div className="grid gap-4 md:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col gap-2">
        <div className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Pick a job</div>
        {scenarios.map((x, k) => (
          <button key={x.s} onClick={() => setI(k)}
            className={`rounded-lg border px-3 py-2 text-left text-sm transition ${i === k ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]" : "border-[var(--line)] hover:border-[var(--ink-faint)]"}`}>
            {x.s}
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-[var(--line)] p-4" aria-live="polite">
        {cur ? (
          <div key={i} className="reveal">
            <div className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Best fit</div>
            <div className="mt-1 text-2xl font-bold" style={{ color: pickColor[cur.pick] }}>{cur.pick}</div>
            <p className="mt-3 text-sm"><strong>Why:</strong> {cur.why}</p>
            <p className="mt-2 text-sm text-[var(--ink-soft)]"><strong className="text-[var(--ink)]">How:</strong> {cur.how}</p>
          </div>
        ) : (
          <p className="text-sm text-[var(--ink-soft)]">Choose a job on the left. Decide for yourself first, then check the answer.</p>
        )}
      </div>
    </div>
  );
}

/* ---------- L16 hero: the whole walkthrough ---------- */
export const SampleRunHero = flow({
  title: "The sample walkthrough: implement with a skill, check, delegate tests and review to agents, fix, re-check, write release notes",
  height: 330,
  beat: 1600,
  nodes: [
    { id: "you", x: 70, y: 60, w: 110, label: "You", sub: "add CSV export", kind: "box", tone: "human" },
    { id: "impl", x: 250, y: 60, w: 170, label: "Claude implements", sub: "conventions skill applied" },
    { id: "chk1", x: 450, y: 60, w: 150, label: "/run-checks", sub: "✗ no tests for export", tone: "bad" },
    { id: "tw", x: 650, y: 60, w: 170, label: "test-writer agent", sub: "4 tests · all pass", tone: "good" },
    { id: "cr", x: 650, y: 200, w: 170, label: "code-reviewer agent", sub: "1 blocker found", tone: "warn" },
    { id: "fix", x: 450, y: 200, w: 150, label: "Claude fixes", sub: "+ 2 tests" },
    { id: "chk2", x: 250, y: 200, w: 170, label: "/run-checks", sub: "✓ 12 tests, all green", tone: "good" },
    { id: "rel", x: 250, y: 290, w: 170, label: "/release-notes 0.2.0", sub: "changelog entry", tone: "warn" },
    { id: "done", x: 480, y: 290, w: 170, label: "Ready to commit", kind: "pill", tone: "good" },
  ],
  edges: [
    { id: "e1", from: "you", to: "impl" }, { id: "e2", from: "impl", to: "chk1" }, { id: "e3", from: "chk1", to: "tw" },
    { id: "e4", from: "tw", to: "cr" }, { id: "e5", from: "cr", to: "fix" }, { id: "e6", from: "fix", to: "chk2" },
    { id: "e7", from: "chk2", to: "rel" }, { id: "e8", from: "rel", to: "done" },
  ],
  script: [
    { edges: ["e1"], nodes: ["you", "impl"], note: "Step 1. You ask for a feature. Claude loads the project-conventions skill on its own." },
    { edges: ["e2"], nodes: ["chk1"], note: "Step 2. /run-checks runs the skill's script. It fails: export.py has no tests." },
    { edges: ["e3"], nodes: ["tw"], note: "Step 3. The test-writer subagent writes tests in its own context and reports back." },
    { edges: ["e4"], nodes: ["cr"], note: "Step 4. The read-only code-reviewer finds a spreadsheet formula-injection risk." },
    { edges: ["e5"], nodes: ["fix"], note: "Step 5. Claude fixes the code and adds tests for the fix." },
    { edges: ["e6"], nodes: ["chk2"], note: "Step 5, again. /run-checks: everything passes." },
    { edges: ["e7"], nodes: ["rel"], note: "Step 6. You run /release-notes 0.2.0. Only you can start this skill." },
    { edges: ["e8"], nodes: ["done"], note: "The result: a tested, reviewed feature with a changelog entry, ready for you to commit." },
  ],
});

/* ---------- Transcript replays ---------- */
type Kind = "you" | "claude" | "skill" | "agent" | "tool" | "out" | "ok" | "bad" | "note";
type Line = [Kind, string];
const kindStyle: Record<Kind, { label: string; color: string }> = {
  you: { label: "you ›", color: "#f472b6" },
  claude: { label: "claude", color: "var(--accent)" },
  skill: { label: "skill", color: "var(--why)" },
  agent: { label: "agent", color: "var(--how)" },
  tool: { label: "tool", color: "var(--what)" },
  out: { label: "", color: "var(--ink-faint)" },
  ok: { label: "", color: "var(--how)" },
  bad: { label: "", color: "#f43f5e" },
  note: { label: "", color: "var(--ink-faint)" },
};

function Transcript({ lines, caption }: Readonly<{ lines: Line[]; caption: string }>) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const [n, setN] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (reduce) { setN(lines.length); return; }
    if (!auto || !inView || n >= lines.length) return;
    const k = lines[n]?.[0];
    const isOutput = k === "out" || k === "ok" || k === "bad";
    let delay = isOutput ? 380 : 1000;
    if (n === 0) delay = 400;
    const t = setTimeout(() => setN((v) => v + 1), delay);
    return () => clearTimeout(t);
  }, [n, auto, inView, reduce, lines]);
  return (
    <div ref={ref}>
      <div className="rounded-xl border border-[var(--line)] bg-[var(--code-bg)] p-4 font-mono text-[12.5px] leading-relaxed text-[#dbe2f0]">
        <div className="mb-2 flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#f43f5e]/70" /><span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]/70" /><span className="h-2.5 w-2.5 rounded-full bg-[#34d399]/70" />
          <span className="ml-2 text-[11px] text-[#8b95a8]">claude · projecttracker-mini</span>
        </div>
        <div className="min-h-[12em] overflow-x-auto">
          {lines.slice(0, n).map(([k, v], i) => {
            const s = kindStyle[k];
            const plain = k === "out" || k === "ok" || k === "bad" || k === "note";
            return (
              <div key={`${i}:${v.slice(0, 24)}`} className="reveal flex gap-2">
                <span className="w-14 shrink-0 font-semibold" style={{ color: s.color }}>{s.label}</span>
                <span className={`min-w-0 whitespace-pre-wrap break-words ${k === "note" ? "italic" : ""}`} style={plain ? { color: k === "out" ? "#9aa6bb" : s.color } : undefined}>{v}</span>
              </div>
            );
          })}
          {n < lines.length && <span className="inline-block h-4 w-2 animate-pulse bg-[#8b95a8] align-middle" />}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <button onClick={() => { setAuto(false); setN((v) => Math.min(lines.length, v + 1)); }} className="rounded-lg bg-[var(--accent)] px-3 py-1.5 font-medium text-[#0b1020]">Next line</button>
        <button onClick={() => { setAuto(false); setN(lines.length); }} className="rounded-lg border border-[var(--line)] px-3 py-1.5">Show all</button>
        <button onClick={() => { setN(0); setAuto(true); }} className="rounded-lg border border-[var(--line)] px-3 py-1.5">Replay</button>
        <span className="text-xs text-[var(--ink-faint)]">{caption}</span>
      </div>
    </div>
  );
}

const step1: Line[] = [
  ["you", "Add a CSV export for tasks: one row per task, with a header."],
  ["skill", "project-conventions loaded (its description matches: writing Python code here)"],
  ["tool", "Read src/tracker/tasks.py"],
  ["tool", "Write src/tracker/export.py   (+26 lines)"],
  ["tool", "Edit src/tracker/__init__.py  (export to_csv, version 0.2.0)"],
  ["claude", "Added tracker.export.to_csv(tasks) -> str. Columns: id, title, status, due, assignee. Dates are ISO 8601 and missing values are empty cells, as the project conventions require. Standard library csv module only."],
];
const step2: Line[] = [
  ["you", "/run-checks"],
  ["skill", "run-checks loaded (you typed its name)"],
  ["tool", "Bash(bash \"…/skills/run-checks/scripts/check.sh\")   pre-approved by the skill's allowed-tools"],
  ["out", "== compile ==\nok\n== tests ==\nRan 6 tests in 0.000s\nOK\n== conventions ==\nno test file for src/tracker/export.py (expected tests/test_export.py)"],
  ["bad", "exit 1"],
  ["claude", "✅ compile · ✅ tests: 6 tests, 0 failures · ❌ conventions: src/tracker/export.py has no test file (expected tests/test_export.py)."],
];
const step3: Line[] = [
  ["you", "Use the test-writer agent to cover src/tracker/export.py"],
  ["agent", "test-writer(Write unittest tests for src/tracker/export.py)   model: sonnet"],
  ["note", "…its own context: preloaded conventions, 3 file reads, 1 file write, 2 test runs. None of it enters your conversation."],
  ["agent", "Tests added (tests/test_export.py):\n- header_only_when_there_are_no_tasks: an empty list still gives the header row\n- one_row_per_task_with_iso_dates: values and ISO date are in the right columns\n- missing_due_date_and_assignee_are_empty_cells: None becomes \"\", not \"None\"\n- commas_quotes_and_newlines_survive_a_round_trip: csv quoting works\nResult: Ran 10 tests … OK\nSuspected bugs: none"],
  ["claude", "The test-writer added 4 tests; all 10 tests pass."],
];
const step4: Line[] = [
  ["you", "@\"code-reviewer (agent)\" review the export changes"],
  ["agent", "code-reviewer(Review src/tracker/export.py and tests/test_export.py)   tools: Read, Grep, Glob · model: opus"],
  ["agent", "[BLOCKER] src/tracker/export.py:23 — title and assignee are written to the CSV unescaped — a title such as =HYPERLINK(\"http://evil.example\",\"Click\") runs as a formula when the file is opened in a spreadsheet (CSV injection); the conventions say output a person opens must be escaped — prefix cells starting with = + - @ tab or CR with a single quote."],
  ["agent", "[SHOULD-FIX] tests/test_export.py — no test proves formula-like text is neutralised — add one for title and assignee."],
  ["agent", "Verdict: Request changes"],
  ["claude", "The reviewer found one blocker and one gap in the tests. It can't edit files, so nothing has changed yet. Shall I fix both?"],
];
const step5: Line[] = [
  ["you", "Yes, fix both, then run the checks again."],
  ["tool", "Edit src/tracker/export.py   (+ safe_cell(), applied to title and assignee)"],
  ["tool", "Edit tests/test_export.py   (+ 2 tests)"],
  ["skill", "run-checks (Claude used it: your message asked for the checks)"],
  ["tool", "Bash(bash \"…/skills/run-checks/scripts/check.sh\")"],
  ["out", "== compile ==\nok\n== tests ==\nRan 12 tests in 0.001s\nOK\n== conventions ==\nok"],
  ["ok", "exit 0"],
  ["claude", "✅ compile · ✅ tests: 12 tests, 0 failures · ✅ conventions."],
];
const step6: Line[] = [
  ["you", "/release-notes 0.2.0"],
  ["skill", "release-notes loaded · $ARGUMENTS → 0.2.0 · injected: git status, git diff --stat, git log"],
  ["out", " M src/tracker/__init__.py\n?? src/tracker/export.py\n?? tests/test_export.py"],
  ["tool", "Read .claude/skills/release-notes/template.md"],
  ["tool", "Edit docs/CHANGELOG.md   (+10 lines)"],
  ["claude", "Added to docs/CHANGELOG.md:\n\n## 0.2.0\n### Added\n- Export your tasks to a CSV file that opens in any spreadsheet app…\n### Security\n- Task titles and assignees that look like spreadsheet formulas are exported as plain text…\n\nNot committed, as the skill instructs."],
];
const T = (lines: Line[], caption: string) => function TranscriptStep() { return <Transcript lines={lines} caption={caption} />; };
export const TranscriptStep1 = T(step1, "A reference skill loads by itself.");
export const TranscriptStep2 = T(step2, "A task skill runs when you type its name.");
export const TranscriptStep3 = T(step3, "A subagent works out of sight and reports back.");
export const TranscriptStep4 = T(step4, "A read-only agent can find problems, not fix them.");
export const TranscriptStep5 = T(step5, "Claude can use a skill too, when your words call for it.");
export const TranscriptStep6 = T(step6, "Shell output is injected before Claude reads the skill.");

/* ---------- L16: where the context went ---------- */
const ledger = [
  { who: "Main conversation", color: "var(--accent)", items: [["Your 5 messages", 4], ["CLAUDE.md", 3], ["Skill descriptions", 2], ["project-conventions body", 6], ["run-checks body + 2 outputs", 7], ["test-writer summary", 4], ["code-reviewer findings", 5], ["release-notes body", 4], ["Claude's edits and replies", 12]] },
  { who: "test-writer context", color: "var(--how)", items: [["Its system prompt + conventions", 10], ["Reading 3 files", 14], ["Writing the test file", 8], ["2 full test runs", 12]] },
  { who: "code-reviewer context", color: "#c084fc", items: [["Its system prompt + conventions", 10], ["Reading 4 files", 16], ["Searching for callers", 6]] },
] as const;
export function ContextLedger() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.3, once: true });
  const reduce = useReducedMotion();
  const inView = seen || !!reduce;
  const [hideAgents, setHideAgents] = useState(false);
  return (
    <div ref={ref} className="space-y-5">
      {ledger.map((row, r) => {
        const total = row.items.reduce((a, [, v]) => a + v, 0);
        const merged = hideAgents && r > 0;
        return (
          <div key={row.who} className={merged ? "opacity-40" : ""} style={{ transition: "opacity 300ms" }}>
            <div className="mb-1.5 flex items-baseline justify-between text-sm">
              <span className="font-semibold" style={{ color: row.color }}>{row.who}</span>
              <span className="text-xs text-[var(--ink-faint)]">{r === 0 ? "stays with you for the whole session" : "thrown away when the agent finishes"}</span>
            </div>
            <div className="flex h-8 w-full overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--bg-soft)]">
              {row.items.map(([label, v], i) => (
                <div key={label} title={label} className="h-full border-r border-[var(--bg)] last:border-r-0"
                  style={{ width: inView ? `${(v / 100) * 100}%` : "0%", background: row.color, opacity: 0.35 + (i % 3) * 0.2, transition: `width 700ms ease-out ${i * 90}ms` }} />
              ))}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-[var(--ink-soft)]">
              {row.items.map(([label]) => <span key={label}>· {label}</span>)}
              <span className="text-[var(--ink-faint)]">(≈{total}% of a context window, illustrative)</span>
            </div>
          </div>
        );
      })}
      <label htmlFor="ledger-fade" className="flex cursor-pointer items-center gap-2 text-sm">
        <input id="ledger-fade" type="checkbox" checked={hideAgents} onChange={(e) => setHideAgents(e.target.checked)} />
        Fade the agents&apos; contexts: this is all you are left carrying
      </label>
    </div>
  );
}
