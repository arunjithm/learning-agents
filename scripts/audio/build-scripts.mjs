// Step 1 of audio generation: MDX lessons -> narration scripts (.audio-build/<slug>.json).
// Usage: node scripts/audio/build-scripts.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import matter from "gray-matter";
import { narrate } from "../../lib/narration.ts";

const root = process.cwd();
const VOICE = JSON.parse(fs.readFileSync(path.join(root, "scripts", "audio", "voice.json"), "utf8"));
const dir = path.join(root, "content", "lessons");
const out = path.join(root, ".audio-build");
fs.mkdirSync(out, { recursive: true });

const files = fs.readdirSync(dir).filter((f) => f.endsWith(".mdx")).sort((a, b) => a.localeCompare(b));
for (const f of files) {
  const { content, data } = matter(fs.readFileSync(path.join(dir, f), "utf8"));
  const sections = narrate(content, data);
  const hash = crypto.createHash("sha256").update(JSON.stringify({ VOICE, sections })).digest("hex").slice(0, 16);
  fs.writeFileSync(path.join(out, `${data.slug}.json`), JSON.stringify({ slug: data.slug, number: data.number, hash, sections }, null, 2));
  const words = sections.reduce((n, s) => n + s.text.split(/\s+/).length, 0);
  console.log(`${f}: ${sections.length} sections, ${words} words, hash ${hash}`);
}
