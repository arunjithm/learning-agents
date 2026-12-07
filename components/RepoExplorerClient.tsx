"use client";
import { useMemo, useState } from "react";

export type RepoFile = { path: string; before: string | null; after: string; status: "same" | "new" | "changed"; note: string };

type Node = { name: string; path: string; children?: Node[] };

function buildTree(paths: string[]): Node[] {
  const root: Node = { name: "", path: "", children: [] };
  for (const p of paths) {
    let cur = root;
    p.split("/").forEach((part, i, arr) => {
      const sub = arr.slice(0, i + 1).join("/");
      let next = cur.children!.find((c) => c.name === part);
      if (!next) { next = { name: part, path: sub, children: i < arr.length - 1 ? [] : undefined }; cur.children!.push(next); }
      cur = next;
    });
  }
  const rank = (n: Node) => (n.children ? 0 : 1);
  const byFolderThenName = (a: Node, b: Node) => rank(a) - rank(b) || a.name.localeCompare(b.name);
  const sort = (n: Node[]): Node[] => [...n].sort(byFolderThenName).map((x) => (x.children ? { ...x, children: sort(x.children) } : x));
  return sort(root.children!);
}

const badge = { new: ["new", "var(--how)"], changed: ["changed", "var(--why)"] } as const;
function kindOf(p: string): [string, string] | null {
  if (p.includes("/agents/")) return ["agent", "var(--how)"];
  if (p.includes("/skills/")) return ["skill", "var(--why)"];
  return null;
}

export default function RepoExplorerClient({ files }: Readonly<{ files: RepoFile[] }>) {
  const [after, setAfter] = useState(true);
  const [sel, setSel] = useState(".claude/agents/test-writer.md");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const visible = useMemo(() => files.filter((f) => after || f.before !== null), [files, after]);
  const tree = useMemo(() => buildTree(visible.map((f) => f.path)), [visible]);
  const cur = visible.find((f) => f.path === sel) ?? visible[0];
  const text = after ? cur.after : cur.before ?? "";

  const render = (nodes: Node[], depth: number) => nodes.map((n) => {
    if (n.children) {
      const isOpen = open[n.path] ?? true;
      return (
        <div key={n.path}>
          <button onClick={() => setOpen({ ...open, [n.path]: !isOpen })} className="flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left hover:bg-[var(--bg-soft)]" style={{ paddingLeft: 6 + depth * 14 }}>
            <span className="w-3 text-[var(--ink-faint)]">{isOpen ? "▾" : "▸"}</span>
            <span className={n.name === ".claude" ? "font-semibold text-[var(--accent)]" : "text-[var(--ink-soft)]"}>{n.name}/</span>
          </button>
          {isOpen && render(n.children, depth + 1)}
        </div>
      );
    }
    const f = files.find((x) => x.path === n.path)!;
    const b = after && f.status !== "same" ? badge[f.status] : null;
    const k = kindOf(n.path);
    return (
      <button key={n.path} onClick={() => setSel(n.path)}
        className={`flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left ${cur.path === n.path ? "bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[var(--ink)]" : "text-[var(--ink-soft)] hover:bg-[var(--bg-soft)]"}`}
        style={{ paddingLeft: 6 + depth * 14 + 14 }}>
        <span className="truncate">{n.name}</span>
        {k && n.name.endsWith(".md") && n.name !== "template.md" && <span className="rounded px-1 text-[10px] font-semibold uppercase" style={{ color: k[1], border: `1px solid ${k[1]}` }}>{k[0]}</span>}
        {b && <span className="ml-auto rounded-full px-1.5 text-[10px] font-semibold" style={{ background: b[1], color: "#0b1020" }}>{b[0]}</span>}
      </button>
    );
  });

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3">
        <div className="font-mono text-sm font-semibold">projecttracker-mini/</div>
        <div className="flex overflow-hidden rounded-lg border border-[var(--line)] text-xs">
          <button onClick={() => setAfter(false)} className={`px-3 py-1.5 ${!after ? "bg-[var(--accent)] font-semibold text-[#0b1020]" : ""}`}>Starter</button>
          <button onClick={() => setAfter(true)} className={`px-3 py-1.5 ${after ? "bg-[var(--accent)] font-semibold text-[#0b1020]" : ""}`}>After the walkthrough</button>
        </div>
      </div>
      <div className="grid md:grid-cols-[250px_minmax(0,1fr)]">
        <nav className="max-h-72 overflow-y-auto border-b border-[var(--line)] p-2 font-mono text-[12.5px] md:max-h-[34rem] md:border-b-0 md:border-r" aria-label="Files in the sample project">
          {render(tree, 0)}
        </nav>
        <div className="min-w-0">
          <div className="border-b border-[var(--line)] px-4 py-2.5">
            <div className="font-mono text-xs text-[var(--ink-faint)]">{cur.path}</div>
            {cur.note && <div className="mt-0.5 text-sm text-[var(--ink-soft)]">{cur.note}</div>}
          </div>
          <section aria-label={`Contents of ${cur.path}`} tabIndex={0} className="max-h-[30rem] overflow-auto whitespace-pre-wrap break-words bg-[var(--code-bg)] p-4 font-mono text-[12.5px] leading-relaxed text-[#dbe2f0]">{text || "(empty file)"}</section>
        </div>
      </div>
    </div>
  );
}
