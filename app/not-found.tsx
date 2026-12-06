import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <div className="font-mono text-sm text-[var(--ink-faint)]">404 · observation: page not found</div>
      <h1 className="mt-4 text-4xl font-bold tracking-tight">This page doesn&apos;t exist.</h1>
      <p className="mt-4 text-[var(--ink-soft)]">A good agent would re-plan instead of retrying the same action. Try one of these:</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-xl bg-[#818cf8] px-5 py-2.5 font-semibold text-[#0b1020]">Home</Link>
        <Link href="/#roadmap" className="rounded-xl border border-[var(--line)] px-5 py-2.5 font-semibold">All lessons</Link>
        <Link href="/glossary" className="rounded-xl border border-[var(--line)] px-5 py-2.5 font-semibold">Glossary</Link>
      </div>
    </div>
  );
}
