"use client";
import { useEffect, useState } from "react";
import { loadProgress, saveNote, setDone } from "@/lib/progress";

export function Worksheet({ id, prompt }: { id: string; prompt?: string }) {
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => setText(loadProgress().notes[id] ?? ""), [id]);
  return (
    <div className="card mt-4 p-5">
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold uppercase tracking-widest text-[var(--how)]">Your design notebook</div>
        <span className="text-xs text-[var(--ink-faint)]">{saved ? "Saved in this browser" : "Saved automatically"}</span>
      </div>
      <textarea value={text} placeholder={prompt ?? "Sketch your answer here. It stays in this browser and appears on your Progress page."}
        onChange={(e) => { setText(e.target.value); saveNote(id, e.target.value); setSaved(true); }}
        className="mt-3 h-40 w-full resize-y rounded-lg border border-[var(--line)] bg-[var(--bg-soft)] p-3 font-mono text-sm outline-none focus:border-[var(--accent)]" />
    </div>
  );
}

export function MarkDone({ lesson }: { lesson: number }) {
  const [done, setD] = useState(false);
  useEffect(() => setD(loadProgress().done.includes(lesson)), [lesson]);
  return (
    <button onClick={() => { setDone(lesson, !done); setD(!done); }}
      className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${done ? "border-[var(--how)] bg-[color-mix(in_srgb,var(--how)_15%,transparent)] text-[var(--how)]" : "border-[var(--line)] hover:border-[var(--how)]"}`}>
      {done ? "✓ Lesson completed" : "Mark lesson as completed"}
    </button>
  );
}
