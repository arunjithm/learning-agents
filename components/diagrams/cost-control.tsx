"use client";
// Diagrams for Lesson 17: controlling cost when agents loop.
import { useState } from "react";
import FlowAnim, { type FlowBeat, type FlowEdge, type FlowNode } from "./FlowAnim";
import { Toggle } from "./ui";

type Cfg = { title: string; width?: number; height: number; nodes: FlowNode[]; edges: FlowEdge[]; script: FlowBeat[]; beat?: number };
const flow = (c: Cfg) => function Flow() {
  return <FlowAnim title={c.title} width={c.width ?? 760} height={c.height} nodes={c.nodes} edges={c.edges} script={c.script} beat={c.beat ?? 1400} />;
};

/* Hero: the loop, with a guard that checks every lap */
export const CostGuardHero = flow({
  title: "An agent loop with a guard that checks steps, budget, time and repetition before every model call",
  height: 320,
  nodes: [
    { id: "task", x: 70, y: 160, w: 100, label: "Task", kind: "pill" },
    { id: "guard", x: 230, y: 160, w: 140, h: 76, label: "Guard check", kind: "diamond", tone: "warn" },
    { id: "model", x: 420, y: 70, w: 140, label: "Model call", sub: "tokens = money" },
    { id: "tool", x: 640, y: 160, w: 130, label: "Tool call" },
    { id: "obs", x: 420, y: 250, w: 160, label: "Context grows", sub: "every lap re-sends it" },
    { id: "done", x: 680, y: 70, w: 110, label: "Done", kind: "pill", tone: "good" },
    { id: "stop", x: 230, y: 292, w: 200, label: "Stop and hand over", sub: "reason, log, partial work", tone: "human" },
  ],
  edges: [
    { id: "in", from: "task", to: "guard" },
    { id: "ok", from: "guard", to: "model", via: [[230, 70]], label: "within limits", labelAt: [280, 56] },
    { id: "act", from: "model", to: "tool", via: [[500, 160]] },
    { id: "fin", from: "model", to: "done", label: "finished", labelAt: [560, 60] },
    { id: "back", from: "tool", to: "obs", via: [[640, 250]] },
    { id: "lap", from: "obs", to: "guard", via: [[330, 250], [330, 160]] },
    { id: "trip", from: "guard", to: "stop", label: "limit hit", labelAt: [262, 225] },
  ],
  script: [
    { edges: ["in"], nodes: ["task", "guard"], note: "Before any model call, a guard checks the run's limits." },
    { edges: ["ok"], nodes: ["model"], note: "Within limits: the model is called. Every call is billed by the token." },
    { edges: ["act", "back"], nodes: ["tool", "obs"], note: "The model asks for a tool; the result joins the context." },
    { edges: ["lap"], nodes: ["guard"], note: "Next lap, the whole bigger context is sent again. Cost per lap keeps rising." },
    { edges: ["ok", "act", "back", "lap"], nodes: ["model", "tool", "obs", "guard"], note: "A stuck agent repeats this lap. Without a guard, nothing ends it." },
    { edges: ["trip"], nodes: ["stop"], note: "Step cap, budget, timeout or a repeated call trips the guard: stop, save, hand over." },
    { edges: ["fin"], nodes: ["done"], note: "A healthy run finishes long before any limit." },
  ],
  beat: 1700,
});

/* Why a loop is expensive: cumulative cost grows faster than the number of steps */
const BASE = 12_000;            // starting context, tokens
const PRICE_IN = 3;             // illustrative $ per million input tokens
const PRICE_OUT = 15;           // illustrative $ per million output tokens
const OUT = 500;                // output tokens per step

function costs(steps: number, growth: number, cache: boolean) {
  const out: number[] = [];
  let total = 0;
  let prev = 0;
  for (let i = 0; i < steps; i++) {
    const ctx = BASE + growth * i;
    // With caching, the part already sent last step is read at 10% of the price.
    const cached = cache && i > 0 ? prev : 0;
    const inCost = ((ctx - cached) * PRICE_IN + cached * PRICE_IN * 0.1) / 1e6;
    total += inCost + (OUT * PRICE_OUT) / 1e6;
    out.push(total);
    prev = ctx;
  }
  return out;
}

export function LoopCostMeter() {
  const [steps, setSteps] = useState(40);
  const [cache, setCache] = useState(false);
  const [trim, setTrim] = useState(false);
  const [cap, setCap] = useState(false);
  const growth = trim ? 800 : 4_000;
  const run = Math.min(steps, cap ? 15 : steps);
  const series = costs(run, growth, cache);
  const worst = costs(60, 4_000, false);
  const maxY = worst[worst.length - 1];
  const W = 760, H = 300, L = 60, R = 740, T = 24, B = 250;
  const bw = (R - L) / 60;
  const total = series[series.length - 1] ?? 0;
  const lastCtx = BASE + growth * (run - 1);
  return (
    <div>
      <div className="diagram-scroll">
        <svg viewBox={`0 0 ${W} ${H}`} className="diagram-text diagram-wide h-auto w-full" role="img"
          aria-label="Bar chart of cumulative run cost by step. The bars curve upward because each step re-sends a larger context.">
          <line x1={L} y1={B} x2={R} y2={B} stroke="var(--ink-faint)" />
          <line x1={L} y1={B} x2={L} y2={T} stroke="var(--ink-faint)" />
          {[0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <line x1={L} x2={R} y1={B - f * (B - T)} y2={B - f * (B - T)} stroke="var(--line)" strokeDasharray="3 4" />
              <text x={L - 8} y={B - f * (B - T) + 4} textAnchor="end" fontSize="11" fill="var(--ink-faint)">${(f * maxY).toFixed(2)}</text>
            </g>
          ))}
          {series.map((c, i) => {
            const h = (c / maxY) * (B - T);
            return <rect key={i} x={L + i * bw + 1} y={B - h} width={bw - 2} height={h} rx="2"
              fill={i >= 25 ? "#f43f5e" : "var(--accent)"} fillOpacity={0.85} />;
          })}
          {cap && <line x1={L + 15 * bw} x2={L + 15 * bw} y1={T} y2={B} stroke="var(--why)" strokeWidth="2" strokeDasharray="5 4" />}
          {cap && <text x={L + 15 * bw + 6} y={T + 12} fontSize="12" fill="var(--why)">step cap</text>}
          <text x={(L + R) / 2} y={B + 32} textAnchor="middle" fontSize="12" fill="var(--ink-soft)">step (model call) →</text>
          <text x={18} y={(B + T) / 2} textAnchor="middle" fontSize="12" fill="var(--ink-soft)" transform={`rotate(-90 18 ${(B + T) / 2})`}>total spent so far</text>
        </svg>
        <p className="swipe-hint">Swipe sideways to see the whole diagram</p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 rounded-lg border border-[var(--line)] px-3 py-2 text-sm">
          <span>Steps the agent takes before it stops: <b>{steps}</b></span>
          <input type="range" min={5} max={60} value={steps} onChange={(e) => setSteps(Number(e.target.value))} />
        </label>
        <div className="rounded-lg border border-[var(--line)] px-3 py-2 text-sm">
          <div>Spent: <b className="text-[var(--ink)]">${total.toFixed(2)}</b> over {run} steps</div>
          <div className="text-[var(--ink-soft)]">Last call sent {Math.round(lastCtx / 1000)}k tokens</div>
        </div>
        <Toggle label="Prompt caching (repeat prefix at 10% price)" value={cache} onChange={setCache} />
        <Toggle label="Trim tool output (800 instead of 4,000 tokens a step)" value={trim} onChange={setTrim} />
        <Toggle label="Step cap at 15" value={cap} onChange={setCap} />
      </div>
      <p className="mt-3 text-xs text-[var(--ink-faint)]">Illustrative prices: $3 per million input tokens, $15 per million output tokens, 12k-token starting context. Red bars are steps past 25.</p>
    </div>
  );
}

/* The layered defence */
const layers = [
  ["1. Stop conditions", "step cap, timeout, done criteria"],
  ["2. Run budget", "tokens and dollars, checked every call"],
  ["3. Loop detection", "same call, same error, ping-pong"],
  ["4. Circuit breakers", "a failing tool or provider is cut off"],
  ["5. Cheaper steps", "routing, caching, trimming, batch"],
  ["6. Watch and alert", "cost per run, anomalies, kill switch"],
] as const;
export const CostDefenceLayers = flow({
  title: "Six layers of defence against runaway agent cost, from per-call limits to organisation-wide alerts",
  height: 330,
  nodes: [
    ...layers.map(([l, s], i) => ({ id: `l${i}`, x: 250, y: 30 + i * 54, w: 360, h: 44, label: l, sub: s, tone: (i < 4 ? "warn" : "good") as "warn" | "good" })),
    { id: "loop", x: 630, y: 165, w: 160, label: "Looping agent", sub: "spend climbing", tone: "bad" },
  ],
  edges: layers.map((_, i) => ({ id: `e${i}`, from: "loop", to: `l${i}`, via: [[520, 165], [520, 30 + i * 54]] as [number, number][], dashed: true })),
  script: [
    { nodes: ["loop"], note: "An agent is stuck. Which layer catches it?" },
    { edges: ["e0"], nodes: ["l0"], note: "A step cap or timeout ends any run, stuck or not. Crude, but it always works." },
    { edges: ["e1"], nodes: ["l1"], note: "A per-run budget stops it in dollars, which is what you actually care about." },
    { edges: ["e2"], nodes: ["l2"], note: "Loop detection catches it early: the same call three times means no progress." },
    { edges: ["e3"], nodes: ["l3"], note: "A circuit breaker stops everyone hammering a tool or provider that is down." },
    { edges: ["e4"], nodes: ["l4"], note: "Cheaper steps make every lap, looping or not, cost less." },
    { edges: ["e5"], nodes: ["l5"], note: "Monitoring catches what the other layers missed, across all runs." },
  ],
  beat: 1800,
});

/* Loop detection: three signals */
export const LoopSignals = flow({
  title: "Three signals that an agent is looping: repeated calls, repeated errors, and agents bouncing work back and forth",
  height: 280,
  nodes: [
    { id: "a1", x: 110, y: 60, w: 170, label: "run_tests(api.py)", tone: "muted" },
    { id: "a2", x: 110, y: 130, w: 170, label: "run_tests(api.py)", tone: "muted" },
    { id: "a3", x: 110, y: 200, w: 170, label: "run_tests(api.py)", tone: "bad" },
    { id: "s1", x: 110, y: 255, w: 190, label: "Same call ×3", kind: "pill", tone: "warn" },
    { id: "e1", x: 380, y: 60, w: 180, label: "ConnectionError", tone: "muted" },
    { id: "e2", x: 380, y: 130, w: 180, label: "ConnectionError", tone: "muted" },
    { id: "e3", x: 380, y: 200, w: 180, label: "ConnectionError", tone: "bad" },
    { id: "s2", x: 380, y: 255, w: 190, label: "Same error ×3", kind: "pill", tone: "warn" },
    { id: "dev", x: 650, y: 80, w: 120, label: "Developer" },
    { id: "rev", x: 650, y: 190, w: 120, label: "Reviewer" },
    { id: "s3", x: 650, y: 255, w: 190, label: "Bounced ×3", kind: "pill", tone: "warn" },
  ],
  edges: [
    { id: "x1", from: "a1", to: "a2" }, { id: "x2", from: "a2", to: "a3" },
    { id: "y1", from: "e1", to: "e2" }, { id: "y2", from: "e2", to: "e3" },
    { id: "z1", from: "dev", to: "rev", via: [[620, 135]], label: "fix", labelAt: [596, 140] },
    { id: "z2", from: "rev", to: "dev", via: [[680, 135]], label: "reject", labelAt: [712, 140] },
  ],
  script: [
    { edges: ["x1", "x2"], nodes: ["a1", "a2", "a3", "s1"], note: "Same tool, same arguments, again: hash each call and count." },
    { edges: ["y1", "y2"], nodes: ["e1", "e2", "e3", "s2"], note: "Different calls, same error: the agent is not getting closer." },
    { edges: ["z1", "z2"], nodes: ["dev", "rev", "s3"], note: "Two agents passing work back and forth: count round trips per artefact." },
  ],
  beat: 1900,
});
