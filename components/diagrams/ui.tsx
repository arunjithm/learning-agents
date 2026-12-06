"use client";

export function StepControls({ step, total, onChange, labels }: { step: number; total: number; onChange: (n: number) => void; labels?: string[] }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <button onClick={() => onChange(Math.max(0, step - 1))} disabled={step === 0}
        className="rounded-lg border border-[var(--line)] px-3 py-1.5 text-sm disabled:opacity-40 hover:border-[var(--ink-faint)]">← Back</button>
      <div className="flex gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <button key={i} onClick={() => onChange(i)} aria-label={labels?.[i] ?? `Step ${i + 1}`}
            className={`h-2 rounded-full transition-all ${i === step ? "w-7 bg-[var(--accent)]" : "w-2 bg-[var(--line)] hover:bg-[var(--ink-faint)]"}`} />
        ))}
      </div>
      <button onClick={() => onChange(Math.min(total - 1, step + 1))} disabled={step === total - 1}
        className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-[#0b1020] disabled:opacity-40">Next →</button>
    </div>
  );
}

export function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--line)] px-3 py-2 text-sm">
      <span>{label}</span>
      <span className="flex overflow-hidden rounded-md border border-[var(--line)] text-xs">
        <button type="button" onClick={() => onChange(true)} className={`px-2 py-1 ${value ? "bg-[var(--how)] text-black" : ""}`}>Yes</button>
        <button type="button" onClick={() => onChange(false)} className={`px-2 py-1 ${!value ? "bg-[#f43f5e] text-white" : ""}`}>No</button>
      </span>
    </div>
  );
}
