import type { Metadata } from "next";
import { ProgressBoard } from "@/components/ProgressBoard";

export const metadata: Metadata = { title: "My progress" };

export default function ProgressPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-5 py-14">
      <h1 className="text-4xl font-bold tracking-tight">My progress</h1>
      <p className="mt-3 max-w-2xl text-[var(--ink-soft)]">Your lessons, quiz scores and design deliverables. Everything is stored only in this browser.</p>
      <ProgressBoard />
    </div>
  );
}
