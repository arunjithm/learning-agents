// Server component: reads the sample project from samples/ at build time and hands it to the client explorer.
import fs from "node:fs";
import path from "node:path";
import RepoExplorerClient, { type RepoFile } from "./RepoExplorerClient";

const root = path.join(process.cwd(), "samples");

// One line on what each file is for, shown above the file's contents.
const notes: Record<string, string> = {
  "README.md": "How to run the project and try the walkthrough.",
  "CLAUDE.md": "Project memory. Loaded into every session, so keep it to short facts.",
  ".gitignore": "Keeps Python's cache files out of git.",
  ".claude/settings.json": "Permission rules for the project: what runs without asking, and what never runs.",
  ".claude/agents/test-writer.md": "A subagent. Frontmatter = configuration; the body below it = the agent's system prompt.",
  ".claude/agents/code-reviewer.md": "A read-only subagent: its tools list has no Write, Edit or Bash.",
  ".claude/skills/project-conventions/SKILL.md": "A reference skill. Claude loads it whenever it writes or reviews code here. Hidden from the / menu.",
  ".claude/skills/run-checks/SKILL.md": "A task skill with a bundled script that it may run without asking.",
  ".claude/skills/run-checks/scripts/check.sh": "Run by the skill, never loaded into context. Only its output is.",
  ".claude/skills/release-notes/SKILL.md": "A task skill only you can start. Lines starting with ! run before Claude reads it.",
  ".claude/skills/release-notes/template.md": "A supporting file, read only when the skill needs it.",
  "src/tracker/__init__.py": "The package's public names and version.",
  "src/tracker/tasks.py": "The app itself: tasks and a store.",
  "src/tracker/export.py": "The feature built in the walkthrough, including the reviewer's fix.",
  "tests/__init__.py": "Marks tests/ as a package so unittest can discover it.",
  "tests/test_tasks.py": "The starter tests.",
  "tests/test_export.py": "Written by the test-writer agent, plus 2 tests added after the review.",
  "docs/CHANGELOG.md": "Release history. The 0.2.0 entry came from /release-notes.",
};

function walk(dir: string, base = ""): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "__pycache__") return [];
    const rel = base ? `${base}/${e.name}` : e.name;
    return e.isDirectory() ? walk(path.join(dir, e.name), rel) : [rel];
  });
}

export function RepoExplorer() {
  const starterDir = path.join(root, "projecttracker-mini");
  const overlayDir = path.join(root, "finished-overlay");
  const starter = new Set(walk(starterDir));
  const overlay = new Set(walk(overlayDir));
  const all = Array.from(new Set([...starter, ...overlay])).sort((a, b) => a.localeCompare(b));
  const files: RepoFile[] = all.map((p) => {
    const before = starter.has(p) ? fs.readFileSync(path.join(starterDir, p), "utf8") : null;
    const after = overlay.has(p) ? fs.readFileSync(path.join(overlayDir, p), "utf8") : before;
    let status: RepoFile["status"] = "same";
    if (!starter.has(p)) status = "new";
    else if (overlay.has(p) && before !== after) status = "changed";
    return { path: p, before, after: after ?? "", status, note: notes[p] ?? "" };
  });
  return <div className="not-prose my-8 lg:-mx-16"><RepoExplorerClient files={files} /></div>;
}
