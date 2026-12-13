// Turns a lesson's MDX into a narration script for text-to-speech.
// Plain code, no AI: runs at build time (for the device-voice fallback) and in
// scripts/audio/ when the MP3s are generated. Keep this file free of imports from
// the app so Node can run it directly (type stripping only, no enums).
import GithubSlugger from "github-slugger";

export type NarrationSection = { id: string; title: string; text: string };

type Quiz = { q: string; options: string[]; answer: number; explain: string }[];
type Meta = { number: number; title: string; mainQuestion?: string; objectives?: string[]; quiz?: Quiz };

const LETTERS = ["A", "B", "C", "D", "E", "F"];

// Inline markdown and symbols → speakable text.
export function speakable(s: string): string {
  return s
    .replace(/<!--.*?-->/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, (_x, c: string) => c.replace(/<([^>]+)>/g, "$1").replace(/^~\//, "home folder ").replace(/\//g, " slash ").replace(/(^|\s)\./g, "$1dot ").replace(/\s+slash\s*$/, ""))
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/(^|[\s(])[*_]([^*_\n]+)[*_](?=[\s).,;:!?]|$)/g, "$1$2")
    .replace(/<[^>]+>/g, "")
    .replace(/\s*(→|->|⟶)\s*/g, ", then ")
    .replace(/\s*(←|<-)\s*/g, ", from ")
    .replace(/\s*&\s*/g, " and ")
    .replace(/\s*\/\s*/g, " or ")
    .replace(/\bvs\.?\s/gi, "versus ")
    .replace(/\be\.g\.\s*/gi, "for example, ")
    .replace(/\bi\.e\.\s*/gi, "that is, ")
    .replace(/[·•]/g, ",")
    .replace(/(≈|~(?=\d))\s*/g, "about ")
    .replace(/\s+/g, " ")
    .trim();
}

const end = (s: string) => (!s || /[.!?:;]$/.test(s) ? s : `${s}.`);

const attr = (tag: string, name: string) => {
  const m = new RegExp(String.raw`${name}=(?:"([^"]*)"|\{([^}]*)\})`).exec(tag);
  return m ? (m[1] ?? m[2]) : undefined;
};

// Heading text as rehype-slug sees it, so section ids match the page's heading ids.
const headingText = (raw: string) => raw.replace(/\*\*|`|\[([^\]]+)\]\([^)]*\)/g, (_x, a) => a ?? "").trim();

export function narrate(body: string, meta: Meta): NarrationSection[] {
  const slugger = new GithubSlugger();
  const sections: NarrationSection[] = [];
  let cur: NarrationSection = { id: "intro", title: "Introduction", text: "" };
  const parts: string[] = [];
  const say = (s: string) => {
    const t = end(speakable(s));
    if (t) parts.push(t);
  };
  const flush = () => {
    cur.text = parts.splice(0).join(" ").trim();
    if (cur.text) sections.push(cur);
  };

  say(`Lesson ${meta.number}. ${meta.title}`);
  if (meta.mainQuestion) say(meta.mainQuestion);
  if (meta.objectives?.length) {
    say("By the end of this lesson you can");
    meta.objectives.forEach(say);
  }

  const lines = body.split("\n");
  let inCode = false;
  let codeSaid = false;
  let table: string[][] = [];
  let tag = ""; // accumulates a multi-line JSX opening tag

  const flushTable = () => {
    if (!table.length) return;
    const [head, ...rows] = table;
    for (const r of rows) {
      const cells = r.map(speakable).filter(Boolean);
      if (!cells.length) continue;
      const rest = cells.slice(1).map((c, i) => (head[i + 1] && head[i + 1] !== "#" ? `${speakable(head[i + 1])}: ${c}` : c));
      say(rest.length ? `${cells[0]}. ${rest.map(end).join(" ")}` : cells[0]);
    }
    table = [];
  };

  const handleTag = (t: string) => {
    const name = /^<\/?([A-Za-z]+)/.exec(t)?.[1] ?? "";
    if (t.startsWith("</")) return;
    switch (name) {
      case "Callout":
      case "CompareItem": {
        const title = attr(t, "title");
        if (title) say(title);
        break;
      }
      case "Diagram": {
        const caption = attr(t, "caption");
        if (caption) say(`Diagram. ${caption}`);
        break;
      }
      case "Level": {
        const level = attr(t, "name");
        if (level) say(`${level.charAt(0).toUpperCase()}${level.slice(1)} level`);
        break;
      }
      case "Worksheet":
        say("Pause here and write your answer in the notebook on the page");
        break;
      case "NextLesson": {
        const n = attr(t, "number");
        const teaser = attr(t, "teaser");
        const which = n ? ", lesson " + n : "";
        say(`Coming up next${which}. ${teaser ?? ""}`);
        break;
      }
      case "Quiz":
        (meta.quiz ?? []).forEach((q, i) => {
          say(`Question ${i + 1}. ${q.q}`);
          say(q.options.map((o, j) => `${LETTERS[j]}: ${end(speakable(o))}`).join(" "));
          say(`The answer is ${LETTERS[q.answer]}: ${end(speakable(q.options[q.answer] ?? ""))} ${q.explain}`);
        });
        break;
      default:
        break; // Hero, RepoExplorer, Takeaway, Compare, StepThrough: visual only or read through children
    }
  };

  for (const raw of lines) {
    const line = raw.trim();

    if (line.startsWith("```")) {
      if (!inCode && !codeSaid) {
        flushTable();
        say("There's a code example here; you can read it on the page");
        codeSaid = true;
      }
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;

    if (tag) {
      tag += ` ${line}`;
      if (/\/?>$/.test(line)) { handleTag(tag); tag = ""; }
      continue;
    }

    if (line.startsWith("|")) {
      if (/^\|[\s:|-]+\|$/.test(line)) continue;
      table.push(line.slice(1, line.endsWith("|") ? -1 : undefined).split("|").map((c) => c.trim()));
      continue;
    }
    flushTable();
    if (line) codeSaid = false;

    const h = /^(#{2,4}) (.+)$/.exec(line);
    if (h) {
      const text = headingText(h[2]);
      const id = h[1].length <= 3 ? slugger.slug(text) : "";
      if (h[1] === "##") {
        flush();
        cur = { id, title: text.replace(/^(\d+)\. /, "$1 · "), text: "" };
      }
      say(text.replace(/^(\d+)\. /, "Part $1. "));
      continue;
    }

    if (/^<[A-Za-z/]/.test(line)) {
      if (line.endsWith(">")) handleTag(line);
      else tag = line;
      continue;
    }
    if (!line || /^(---|\*\*\*|import |export )/.test(line)) continue;

    say(line.replace(/^>\s?/, "").replace(/^([-*+]|\d+\.)\s+(\[[ x]\]\s+)?/, ""));
  }
  flushTable();
  flush();
  return sections;
}
