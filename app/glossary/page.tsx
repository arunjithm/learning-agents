import type { Metadata } from "next";
import { GlossaryList } from "@/components/GlossaryList";

export const metadata: Metadata = { title: "Glossary" };

export default function Glossary() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-5 py-14">
      <h1 className="text-4xl font-bold tracking-tight">Glossary</h1>
      <p className="mt-3 text-[var(--ink-soft)]">Every term used in the course, in plain words, with a link to the lesson that teaches it.</p>
      <GlossaryList />
    </div>
  );
}
