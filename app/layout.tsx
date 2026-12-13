import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: { type: "website", siteName: "Learning Agents" },
  twitter: { card: "summary_large_image" },
  title: { default: "Learning Agents", template: "%s · Learning Agents" },
  description: "An illustrated course on how AI agents work and how to build an agent-driven software engineering system, from first principles.",
};

const themeScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem('theme');if(t!=='light'){d.classList.add('dark')}var l=localStorage.getItem('fde-level');if(l){d.dataset.fdeLevel=l}}catch(e){d.classList.add('dark')}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-[var(--accent)] focus:px-3 focus:py-2 focus:text-[#0b1020]">Skip to content</a>
        <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--bg)_80%,transparent)] backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:gap-6 sm:px-5">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <Logo />
              <span className="whitespace-nowrap">Learning Agents</span>
            </Link>
            <nav className="ml-auto flex items-center gap-1 text-sm text-[var(--ink-soft)]">
              <Link href="/#roadmap" className="hidden rounded-lg px-3 py-1.5 hover:bg-[var(--bg-soft)] hover:text-[var(--ink)] sm:block">Lessons</Link>
              <Link href="/fde" className="hidden rounded-lg px-3 py-1.5 font-medium text-[#f97316] hover:bg-[var(--bg-soft)] sm:block">FDE path</Link>
              <Link href="/glossary" className="hidden rounded-lg px-3 py-1.5 hover:bg-[var(--bg-soft)] hover:text-[var(--ink)] sm:block">Glossary</Link>
              <Link href="/principles" className="hidden rounded-lg px-3 py-1.5 hover:bg-[var(--bg-soft)] hover:text-[var(--ink)] sm:block">Principles</Link>
              <Link href="/resources" className="hidden rounded-lg px-3 py-1.5 hover:bg-[var(--bg-soft)] hover:text-[var(--ink)] md:block">Code</Link>
              <Link href="/progress" className="hidden rounded-lg px-3 py-1.5 hover:bg-[var(--bg-soft)] hover:text-[var(--ink)] sm:block">Progress</Link>
              <ThemeToggle />
              <details className="mobile-menu relative sm:hidden">
                <summary aria-label="Menu" className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-[var(--bg-soft)]">
                  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                </summary>
                <div className="card absolute right-0 top-12 flex w-48 flex-col p-2 text-base shadow-xl">
                  <a href="/#roadmap" className="rounded-lg px-3 py-2.5 hover:bg-[var(--bg-soft)]">All lessons</a>
                  <a href="/fde" className="rounded-lg px-3 py-2.5 font-medium text-[#f97316] hover:bg-[var(--bg-soft)]">Claude FDE path</a>
                  <a href="/glossary" className="rounded-lg px-3 py-2.5 hover:bg-[var(--bg-soft)]">Glossary</a>
                  <a href="/principles" className="rounded-lg px-3 py-2.5 hover:bg-[var(--bg-soft)]">Principles</a>
                  <a href="/resources" className="rounded-lg px-3 py-2.5 hover:bg-[var(--bg-soft)]">Code samples</a>
                  <a href="/progress" className="rounded-lg px-3 py-2.5 hover:bg-[var(--bg-soft)]">My progress</a>
                </div>
              </details>
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="mt-24 border-t border-[var(--line)] py-10 text-center text-sm text-[var(--ink-faint)]">
          <div>Learning Agents · Understand the engineering, not just the tools.</div>
          <div className="mt-2 flex flex-wrap justify-center gap-4"><a href="/fde" className="hover:text-[var(--ink)]">FDE path</a><a href="/glossary" className="hover:text-[var(--ink)]">Glossary</a><a href="/principles" className="hover:text-[var(--ink)]">Principles</a><a href="/resources" className="hover:text-[var(--ink)]">Code samples</a><a href="/progress" className="hover:text-[var(--ink)]">My progress</a></div>
        </footer>
      </body>
    </html>
  );
}

function Logo() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="9" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeDasharray="4 3" />
      <circle cx="12" cy="3" r="2.4" fill="var(--accent)" />
      <circle cx="12" cy="12" r="3.2" fill="var(--ink)" />
    </svg>
  );
}
