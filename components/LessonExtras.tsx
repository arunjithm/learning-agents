"use client";
import { useEffect, useState } from "react";

/** Thin bar under the header showing how far through the lesson you are. */
export function ReadingProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setP(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);
  return <div aria-hidden className="fixed left-0 top-14 z-40 h-0.5 bg-[var(--accent)] transition-[width] duration-150" style={{ width: `${p * 100}%` }} />;
}

/** Adds a Copy button to every highlighted code block in the lesson. */
export function CodeCopy() {
  useEffect(() => {
    const figs = document.querySelectorAll<HTMLElement>(".prose-lesson figure[data-rehype-pretty-code-figure]");
    const added: HTMLButtonElement[] = [];
    figs.forEach((fig) => {
      if (fig.querySelector(".copy-btn")) return;
      const pre = fig.querySelector("pre");
      if (!pre) return;
      fig.style.position = "relative";
      const b = document.createElement("button");
      b.type = "button";
      b.className = "copy-btn";
      b.textContent = "Copy";
      b.setAttribute("aria-label", "Copy code to clipboard");
      b.onclick = async () => {
        try {
          await navigator.clipboard.writeText(pre.innerText);
          b.textContent = "Copied ✓";
        } catch {
          b.textContent = "Press Ctrl+C";
        }
        setTimeout(() => (b.textContent = "Copy"), 1600);
      };
      fig.appendChild(b);
      added.push(b);
    });
    return () => added.forEach((b) => b.remove());
  }, []);
  return null;
}

/** Section list for the current lesson, highlighting the section on screen. */
export function OnThisPage({ items }: { items: { id: string; text: string }[] }) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const obs = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" }
    );
    els.forEach((e) => obs.observe(e));
    return () => obs.disconnect();
  }, [items]);
  if (!items.length) return null;
  return (
    <div className="mb-2 mt-1 border-l border-[var(--line)] pl-3">
      {items.map((i) => (
        <a key={i.id} href={`#${i.id}`} className={`block truncate py-0.5 text-[12.5px] ${active === i.id ? "font-medium text-[var(--accent)]" : "text-[var(--ink-faint)] hover:text-[var(--ink)]"}`}>{i.text}</a>
      ))}
    </div>
  );
}
