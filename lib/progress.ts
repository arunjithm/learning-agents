"use client";
// Progress lives in the reader's browser (localStorage). No accounts, no server.
export type Progress = { quiz: Record<number, { correct: number; total: number }>; done: number[]; notes: Record<string, string> };
const KEY = "la-progress-v1";

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { quiz: {}, done: [], notes: {}, ...JSON.parse(raw) };
  } catch {}
  return { quiz: {}, done: [], notes: {} };
}
function save(p: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); window.dispatchEvent(new Event("la-progress")); } catch {}
}
export function saveQuiz(lesson: number, correct: number, total: number) {
  const p = loadProgress();
  p.quiz[lesson] = { correct, total };
  save(p);
}
export function setDone(lesson: number, done: boolean) {
  const p = loadProgress();
  p.done = done ? Array.from(new Set([...p.done, lesson])) : p.done.filter((d) => d !== lesson);
  save(p);
}
export function saveNote(id: string, text: string) {
  const p = loadProgress();
  p.notes[id] = text;
  save(p);
}
