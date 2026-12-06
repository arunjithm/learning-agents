"use client";
import { useState } from "react";
import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import FlowAnim from "./FlowAnim";
import { StepControls } from "./ui";

/* ---------- Hero: each term adds a layer around the last ---------- */
const shells = [
  { label: "LLM", sub: "Generates text and code", add: "the intelligence engine", color: "#818cf8" },
  { label: "AI assistant", sub: "+ interface, instructions, history", add: "a usable product", color: "#38bdf8" },
  { label: "AI agent", sub: "+ tools, state, a decision loop", add: "works toward a goal", color: "#34d399" },
  { label: "Autonomous agent", sub: "+ multi-step independence within boundaries", add: "runs whole workflows", color: "#fbbf24" },
];

export function LadderHero() {
  const reduce = useReducedMotion();

  const W = 760, H = 380, cx = 380, cy = 200;
  return (
    <div className="diagram-scroll">
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Each step from LLM to autonomous agent adds a layer around the model" className="diagram-text diagram-wide h-auto w-full">
      {[...shells].reverse().map((s, ri) => {
        const i = shells.length - 1 - ri;
        const w = 200 + i * 150, h = 90 + i * 84;
        return (
          <g key={s.label} className="reveal" style={{ animationDelay: `${0.15 + i * 0.45}s` }}>
            <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={18 + i * 6}
              fill={s.color} fillOpacity={0.06 + (3 - i) * 0.02} stroke={s.color} strokeWidth={1.5} strokeDasharray={i === 3 ? "6 6" : undefined} />
            <text x={cx} y={i === 0 ? cy - 2 : cy - h / 2 + 22} textAnchor="middle" fontSize={i === 0 ? 20 : 14} fontWeight={700} fill={s.color}>{s.label}</text>
            <text x={cx} y={i === 0 ? cy + 18 : cy - h / 2 + 38} textAnchor="middle" fontSize="11.5" fill="var(--ink-soft)">{s.sub}</text>
          </g>
        );
      })}
    </svg>
    </div>
  );
}

/* ---------- Tokenisation step-through ---------- */
const promptText = "Explain how an EV battery management system works.";
const tokens = ["Explain", " how", " an", " EV", " battery", " management", " system", " works", "."];
const outTokens = ["A", " battery", " management", " system", " (BMS)", " monitors", " each", " cell's", " voltage", ",", " temperature", "…"];
const tokSteps = ["Input prompt", "Tokenisation", "Inference", "Generation"];

export function Tokenisation() {
  const [step, setStep] = useState(0);
  const hue = (i: number) => ["#818cf8", "#38bdf8", "#34d399", "#fbbf24", "#f472b6"][i % 5];
  return (
    <div>
      <div className="min-h-[190px] rounded-xl border border-[var(--line)] bg-[var(--bg-soft)] p-5">
        <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Step {step + 1}: {tokSteps[step]}</div>
        {step === 0 && <p className="font-mono text-[15px]">“{promptText}”</p>}
        {step >= 1 && (
          <div className="flex flex-wrap gap-1.5">
            {tokens.map((t, i) => (
              <motion.span key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, scale: step === 2 ? [1, 1.08, 1] : 1 }}
                transition={{ delay: step === 1 ? i * 0.08 : 0, duration: step === 2 ? 1.2 : 0.3, repeat: step === 2 ? Infinity : 0, repeatDelay: 0.4 }}
                className="rounded-md border px-2 py-0.5 font-mono text-sm"
                style={{ borderColor: hue(i), color: hue(i), background: `color-mix(in srgb, ${hue(i)} 12%, transparent)` }}>
                {t.replace(" ", "␣")}
              </motion.span>
            ))}
          </div>
        )}
        {step === 2 && <p className="mt-4 text-sm text-[var(--ink-soft)]">The network processes all 9 tokens at once, using the patterns it learned in training and the context it was given.</p>}
        {step === 3 && (
          <p className="mt-4 font-mono text-[15px]">
            {outTokens.map((t, i) => (
              <motion.span key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 * i }}>{t}</motion.span>
            ))}
            <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 0.9 }} className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-[var(--accent)]" />
          </p>
        )}
      </div>
      <StepControls step={step} total={tokSteps.length} onChange={setStep} labels={tokSteps} />
    </div>
  );
}

/* ---------- Assistant flow ---------- */
export function AssistantFlow() {
  return (
    <FlowAnim title="An assistant sends your message to the model together with instructions and history" width={760} height={190}
      nodes={[
        { id: "user", x: 80, y: 95, label: "You", sub: "a message", kind: "pill", tone: "human", w: 120 },
        { id: "app", x: 290, y: 95, label: "Assistant app", sub: "instructions + history", w: 170, h: 58 },
        { id: "llm", x: 500, y: 95, label: "LLM", sub: "generates text", w: 130 },
        { id: "reply", x: 685, y: 95, label: "Reply", kind: "pill", tone: "good", w: 110 },
      ]}
      edges={[
        { id: "e1", from: "user", to: "app" },
        { id: "e2", from: "app", to: "llm", label: "full context", labelAt: [405, 56] },
        { id: "e3", from: "llm", to: "reply" },
        { id: "e4", from: "reply", to: "user", via: [[685, 160], [80, 160]], dashed: true, label: "you read it and write again", labelAt: [382, 176] },
      ]}
      script={[
        { nodes: ["user"], note: "You type a message." },
        { edges: ["e1"], nodes: ["app"], note: "The app adds its standing instructions and the conversation so far." },
        { edges: ["e2"], nodes: ["llm"], note: "Everything is sent to the model as one block of context." },
        { edges: ["e3"], nodes: ["reply"], note: "The model generates a reply, once." },
        { edges: ["e4"], nodes: ["user"], note: "Then it waits for you. The next step is yours, not its." },
      ]}
    />
  );
}

/* ---------- The agent loop ---------- */
const loopNodes = [
  { label: "Reason", sub: "What should I do next?" },
  { label: "Act", sub: "Call a tool" },
  { label: "Observe", sub: "What happened?" },
  { label: "Decide", sub: "Done, retry or ask?" },
];

export function AgentLoop({ compact = false }: { compact?: boolean }) {
  const reduce = useReducedMotion();

  const W = 760, H = compact ? 340 : 400, cx = 380, cy = H / 2 + 6, r = compact ? 118 : 140;
  const pos = (i: number) => {
    const a = (-90 + i * 90) * (Math.PI / 180);
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="The agent loop: reason, act, observe, decide, repeat" className="diagram-text h-auto w-full">
      <defs>
        <filter id="al-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <marker id="al-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ink-faint)" /></marker>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--line)" strokeWidth="2" strokeDasharray="3 7" />
      {!reduce && (
        <g className="orbit" style={{ transformOrigin: `${cx}px ${cy}px` }}>
          <circle cx={cx} cy={cy - r} r="7" fill="var(--accent)" filter="url(#al-glow)" />
        </g>
      )}
      <circle cx={cx} cy={cy} r="56" fill="var(--accent)" fillOpacity="0.12" stroke="var(--accent)" strokeWidth="1.5" />
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--ink)">Objective</text>
      <text x={cx} y={cy + 15} textAnchor="middle" fontSize="11" fill="var(--ink-soft)">e.g. a validated PRD</text>
      {loopNodes.map((n, i) => {
        const [x, y] = pos(i);
        return (
          <g key={n.label} className="reveal" style={{ animationDelay: `${0.2 + i * 0.2}s` }}>
            <rect x={x - 78} y={y - 27} width="156" height="54" rx="12" fill="var(--bg-elev)" stroke="var(--accent)" strokeWidth="1.5" />
            <text x={x} y={y - 3} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--ink)">{n.label}</text>
            <text x={x} y={y + 15} textAnchor="middle" fontSize="11" fill="var(--ink-soft)">{n.sub}</text>
          </g>
        );
      })}
      <path d={`M${pos(3)[0] - 78} ${pos(3)[1]} H 70`} stroke="var(--ink-faint)" strokeWidth="1.4" fill="none" strokeDasharray="5 5" markerEnd="url(#al-arrow)" />
      <text x="110" y={pos(3)[1] - 10} fontSize="11.5" fill="var(--ink-soft)">finish or</text>
      <text x="110" y={pos(3)[1] + 20} fontSize="11.5" fill="var(--ink-soft)">ask a human</text>
    </svg>
  );
}

/* ---------- Autonomy dial ---------- */
const levels = [
  { b: "Responds only", e: "Explains what a PRD is", who: "You do everything else." },
  { b: "Suggests actions", e: "Recommends requirements you may be missing", who: "You decide and act." },
  { b: "Executes single actions", e: "Creates the PRD file", who: "You check each result." },
  { b: "Executes multi-step tasks", e: "Creates, checks and revises the PRD", who: "You review the outcome." },
  { b: "Manages workflows", e: "Coordinates several development agents", who: "You approve key decisions." },
  { b: "Operates independently within boundaries", e: "Runs a whole development lifecycle under governance rules", who: "You set the boundaries and audit." },
];

export function AutonomyDial() {
  const [lv, setLv] = useState(2);
  const angle = -75 + lv * 30;
  const cx = 200, cy = 190, r = 150;
  const arc = (from: number, to: number) => {
    const p = (a: number) => [cx + r * Math.cos((a - 90) * Math.PI / 180), cy + r * Math.sin((a - 90) * Math.PI / 180)];
    const [x1, y1] = p(from), [x2, y2] = p(to);
    return `M${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
  };
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-6 md:grid-cols-[1.1fr_1fr]">
      <svg viewBox="0 0 400 230" role="img" aria-label={`Autonomy level ${lv}`} className="diagram-text h-auto w-full">
        {levels.map((_, i) => (
          <path key={i} d={arc(-90 + i * 30 + 2, -90 + (i + 1) * 30 - 2)} stroke={i <= lv ? (i >= 4 ? "#fb7185" : i >= 3 ? "#fbbf24" : "var(--accent)") : "var(--line)"}
            strokeWidth="18" fill="none" strokeLinecap="butt" style={{ transition: "stroke 300ms" }} />
        ))}
        {levels.map((_, i) => {
          const a = (-75 + i * 30 - 90) * Math.PI / 180;
          return <text key={i} x={cx + (r - 34) * Math.cos(a)} y={cy + (r - 34) * Math.sin(a) + 5} textAnchor="middle" fontSize="13" fontWeight={i === lv ? 700 : 400} fill={i === lv ? "var(--ink)" : "var(--ink-faint)"}>{i}</text>;
        })}
        <motion.line x1={cx} y1={cy} x2={cx} y2={cy - r + 40} stroke="var(--ink)" strokeWidth="3" strokeLinecap="round"
          animate={{ rotate: angle }} transition={{ type: "spring", stiffness: 120, damping: 14 }} style={{ transformOrigin: `${cx}px ${cy}px` }} />
        <circle cx={cx} cy={cy} r="9" fill="var(--ink)" />
      </svg>
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Level {lv}</div>
        <AnimatePresence mode="wait">
          <motion.div key={lv} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
            <div className="mt-1 text-xl font-semibold">{levels[lv].b}</div>
            <div className="mt-2 text-[var(--ink-soft)]">Example: {levels[lv].e}</div>
            <div className="mt-2 text-sm text-[var(--ink-soft)]">Human role: {levels[lv].who}</div>
            {lv >= 3 && <div className="mt-3 rounded-lg border border-[#fbbf24]/40 bg-[#fbbf24]/10 px-3 py-2 text-sm">More autonomy needs tighter permissions, checks and approval gates.</div>}
          </motion.div>
        </AnimatePresence>
        <input type="range" min={0} max={5} value={lv} onChange={(e) => setLv(Number(e.target.value))}
          aria-label="Autonomy level" className="mt-5 w-full accent-[var(--accent)]" />
      </div>
    </div>
  );
}

/* ---------- Anatomy preview ---------- */
const parts = [
  { k: "Model", d: "Provides the intelligence", ex: "Claude, Qwen Coder or another coding model", icon: "◆" },
  { k: "Instructions", d: "Defines role, objective and limits", ex: "“Implement only approved user stories. Follow the architecture spec.”", icon: "✎" },
  { k: "Tools", d: "Lets it act on real systems", ex: "File reader and editor, terminal, Git, test runner", icon: "⚒" },
  { k: "Memory", d: "Keeps useful knowledge across tasks", ex: "Last week's architecture decisions", icon: "◎" },
  { k: "State", d: "Tracks where the current work stands", ex: "“Implementation started; 2 of 5 tests passing; approval pending”", icon: "▤" },
  { k: "Control loop", d: "Decides what to do next", ex: "Continue, use a tool, ask, retry or finish", icon: "↻" },
];

export function AnatomyPreview() {
  const [sel, setSel] = useState(0);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-[1fr_1fr]">
      <div className="grid grid-cols-2 gap-3">
        {parts.map((p, i) => (
          <button key={p.k} onClick={() => setSel(i)} onMouseEnter={() => setSel(i)}
            className={`rounded-xl border px-3 py-3 text-left transition ${sel === i ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_14%,transparent)]" : "border-[var(--line)] hover:border-[var(--ink-faint)]"}`}>
            <div className="text-lg text-[var(--accent)]">{p.icon}</div>
            <div className="font-semibold">{p.k}</div>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={sel} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.2 }}
          className="flex flex-col justify-center rounded-xl border border-[var(--line)] bg-[var(--bg-soft)] p-5">
          <div className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Developer Agent · {parts[sel].k}</div>
          <div className="mt-2 text-xl font-semibold">{parts[sel].d}</div>
          <div className="mt-3 text-[var(--ink-soft)]">{parts[sel].ex}</div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
