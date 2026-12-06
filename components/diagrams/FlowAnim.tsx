"use client";
// A small, reusable animated flow-diagram engine.
// Nodes and edges are plain data; a "script" lists which edges/nodes light up at each beat.
// Many lessons reuse this with different data, so new diagrams are mostly configuration.

import { useEffect, useMemo, useState } from "react";
import { useReducedMotion, useInView } from "motion/react";
import { useRef } from "react";

export type FlowNode = {
  id: string;
  x: number; // centre
  y: number; // centre
  w?: number;
  h?: number;
  label: string;
  sub?: string;
  kind?: "box" | "diamond" | "pill" | "ghost";
  tone?: "accent" | "good" | "bad" | "warn" | "human" | "muted";
};

export type FlowEdge = {
  id: string;
  from: string;
  to: string;
  via?: [number, number][]; // optional elbow points
  label?: string;
  labelAt?: [number, number];
  dashed?: boolean;
};

export type FlowBeat = { edges?: string[]; nodes?: string[]; note?: string };

const toneColor: Record<string, string> = {
  accent: "var(--accent)",
  good: "var(--how)",
  bad: "#f43f5e",
  warn: "var(--why)",
  human: "#f472b6",
  muted: "var(--ink-faint)",
};

function size(n: FlowNode) {
  const w = n.w ?? (n.kind === "diamond" ? 130 : 132);
  const h = n.h ?? (n.kind === "diamond" ? 70 : n.sub ? 54 : 42);
  return { w, h };
}

function anchor(n: FlowNode, toward: [number, number]): [number, number] {
  const { w, h } = size(n);
  const dx = toward[0] - n.x;
  const dy = toward[1] - n.y;
  if (Math.abs(dx) * h > Math.abs(dy) * w) return [n.x + Math.sign(dx) * (w / 2), n.y];
  return [n.x, n.y + Math.sign(dy) * (h / 2)];
}

export function edgePath(e: FlowEdge, nodes: Record<string, FlowNode>) {
  const a = nodes[e.from];
  const b = nodes[e.to];
  const pts: [number, number][] = [];
  const first = e.via?.[0] ?? [b.x, b.y];
  const last = e.via?.[e.via.length - 1] ?? [a.x, a.y];
  pts.push(anchor(a, first));
  e.via?.forEach((p) => pts.push(p));
  pts.push(anchor(b, last));
  return "M" + pts.map((p) => `${p[0]} ${p[1]}`).join(" L");
}

export default function FlowAnim({
  width,
  height,
  nodes,
  edges,
  script,
  beat = 1000,
  loop = true,
  title,
  showNotes = true,
}: {
  width: number;
  height: number;
  nodes: FlowNode[];
  edges: FlowEdge[];
  script: FlowBeat[];
  beat?: number;
  loop?: boolean;
  title: string;
  showNotes?: boolean;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const [step, setStep] = useState(-1);
  const byId = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);

  useEffect(() => {
    setStep(-1);
  }, [script]);

  useEffect(() => {
    if (reduce || !inView) return;
    const t = setTimeout(() => {
      setStep((s) => {
        if (s + 1 < script.length) return s + 1;
        return loop ? -1 : s;
      });
    }, step === script.length - 1 ? beat * 2.2 : step === -1 ? 500 : beat);
    return () => clearTimeout(t);
  }, [step, inView, reduce, script.length, beat, loop]);

  const shown = reduce ? script.length - 1 : step;
  const visitedNodes = new Set<string>();
  const visitedEdges = new Set<string>();
  script.slice(0, shown + 1).forEach((b) => {
    b.nodes?.forEach((n) => visitedNodes.add(n));
    b.edges?.forEach((e) => visitedEdges.add(e));
  });
  const current = shown >= 0 ? script[shown] : undefined;
  const activeNodes = new Set(current?.nodes ?? []);
  const activeEdges = new Set(current?.edges ?? []);
  const note = current?.note;

  return (
    <div ref={ref}>
      <div className="diagram-scroll">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title} className={`diagram-text h-auto w-full ${width > 560 ? "diagram-wide" : ""}`}>
        <defs>
          <marker id="fa-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="var(--ink-faint)" />
          </marker>
          <marker id="fa-arrow-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="var(--accent)" />
          </marker>
          <filter id="fa-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {edges.map((e) => {
          const d = edgePath(e, byId);
          const on = visitedEdges.has(e.id);
          const active = activeEdges.has(e.id);
          return (
            <g key={e.id}>
              <path d={d} fill="none" stroke={on ? "var(--accent)" : "var(--line)"} strokeWidth={active ? 2.4 : 1.6}
                strokeDasharray={e.dashed ? "5 5" : undefined} markerEnd={`url(#${on ? "fa-arrow-on" : "fa-arrow"})`}
                style={{ transition: "stroke 300ms, stroke-width 300ms" }} />
              {e.label && (
                <text x={e.labelAt?.[0]} y={e.labelAt?.[1]} fontSize="12" textAnchor="middle" fill={on ? "var(--accent)" : "var(--ink-faint)"}>
                  {e.label}
                </text>
              )}
              {active && !reduce && (
                <circle r="5" fill="var(--accent)" filter="url(#fa-glow)">
                  <animateMotion dur={`${Math.max(beat * 0.75, 300)}ms`} path={d} fill="freeze" />
                </circle>
              )}
            </g>
          );
        })}

        {nodes.map((n) => {
          const { w, h } = size(n);
          const active = activeNodes.has(n.id);
          const visited = visitedNodes.has(n.id);
          const col = n.tone ? toneColor[n.tone] : "var(--accent)";
          const stroke = active ? col : visited ? col : "var(--line)";
          const fillOp = active ? 0.22 : visited ? 0.1 : 0;
          const common = { stroke, strokeWidth: active ? 2.2 : 1.4, style: { transition: "all 300ms" } };
          return (
            <g key={n.id} filter={active ? "url(#fa-glow)" : undefined}>
              <rect x={n.x - w / 2} y={n.y - h / 2} width={w} height={h} rx={n.kind === "pill" ? h / 2 : 10}
                fill="var(--bg-elev)" stroke="none" opacity={n.kind === "diamond" || n.kind === "ghost" ? 0 : 1} />
              {n.kind === "diamond" ? (
                <polygon points={`${n.x - w / 2},${n.y} ${n.x},${n.y - h / 2} ${n.x + w / 2},${n.y} ${n.x},${n.y + h / 2}`}
                  fill={col} fillOpacity={fillOp} {...common} />
              ) : n.kind === "ghost" ? null : (
                <rect x={n.x - w / 2} y={n.y - h / 2} width={w} height={h} rx={n.kind === "pill" ? h / 2 : 10}
                  fill={col} fillOpacity={fillOp} {...common} />
              )}
              <text x={n.x} y={n.sub ? n.y - 3 : n.y + 4.5} textAnchor="middle" fontSize={n.kind === "diamond" ? 12 : 13}
                fontWeight={600} fill="var(--ink)">{n.label}</text>
              {n.sub && (
                <text x={n.x} y={n.y + 14} textAnchor="middle" fontSize="11" fill="var(--ink-soft)">{n.sub}</text>
              )}
            </g>
          );
        })}
      </svg>
      </div>
      {width > 560 && <p className="swipe-hint">Swipe sideways to see the whole diagram</p>}
      {showNotes && (
        <p className="mt-2 min-h-[1.5em] text-center text-sm text-[var(--ink-soft)]" aria-live="polite">
          {note ?? " "}
        </p>
      )}
    </div>
  );
}
