"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { QuizQuestion } from "@/lib/lessons";
import { saveQuiz } from "@/lib/progress";

export default function Quiz({ questions, lesson }: { questions: QuizQuestion[]; lesson: number }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const answered = picked.filter((p) => p !== null).length;
  const correct = picked.filter((p, i) => p === questions[i].answer).length;
  useEffect(() => {
    if (answered === questions.length) saveQuiz(lesson, correct, questions.length);
  }, [answered, correct, lesson, questions.length]);
  if (!questions.length) return null;
  return (
    <div className="not-prose mt-4 flex flex-col gap-4">
      {questions.map((q, i) => {
        const p = picked[i];
        return (
          <div key={i} className="card p-5">
            <div className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">Question {i + 1} of {questions.length}</div>
            <div className="mt-1.5 font-medium leading-snug">{q.q}</div>
            <div className="mt-3 flex flex-col gap-2">
              {q.options.map((o, j) => {
                const isPicked = p === j, isRight = j === q.answer, show = p !== null;
                const cls = !show ? "border-[var(--line)] hover:border-[var(--accent)]"
                  : isRight ? "border-[var(--how)] bg-[color-mix(in_srgb,var(--how)_14%,transparent)]"
                  : isPicked ? "border-[#f43f5e] bg-[#f43f5e]/10" : "border-[var(--line)] opacity-60";
                return (
                  <button key={j} disabled={show} onClick={() => setPicked((a) => a.map((v, k) => (k === i ? j : v)))}
                    className={`rounded-lg border px-3.5 py-2.5 text-left text-[15px] transition ${cls}`}>
                    <span className="mr-2 font-mono text-xs text-[var(--ink-faint)]">{String.fromCharCode(65 + j)}</span>{o}
                    {show && isRight && <span className="ml-2 text-[var(--how)]">✓</span>}
                    {show && isPicked && !isRight && <span className="ml-2 text-[#f43f5e]">✗</span>}
                  </button>
                );
              })}
            </div>
            {p !== null && (
              <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-3 text-sm text-[var(--ink-soft)]">
                <span className={p === q.answer ? "font-semibold text-[var(--how)]" : "font-semibold text-[#f43f5e]"}>{p === q.answer ? "Correct. " : "Not quite. "}</span>{q.explain}
              </motion.p>
            )}
          </div>
        );
      })}
      <div className="flex items-center justify-between rounded-xl border border-[var(--line)] px-5 py-3 text-sm">
        <span>{answered < questions.length ? `${answered} of ${questions.length} answered` : `Score: ${correct} of ${questions.length}`}</span>
        {answered > 0 && <button onClick={() => setPicked(questions.map(() => null))} className="text-[var(--accent)] underline">Try again</button>}
      </div>
    </div>
  );
}
