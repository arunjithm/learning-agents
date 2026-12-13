import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode from "rehype-pretty-code";
import rehypePhase from "@/lib/rehype-phase";
import { getLessonSource, availableLessons, type LessonFrontmatter } from "@/lib/lessons";
import { lessons, pad, partById, parts } from "@/content/course";
import { baseComponents } from "@/components/mdx";
import Quiz from "@/components/Quiz";
import { MarkDone } from "@/components/Worksheet";
import { ReadingProgress, CodeCopy, OnThisPage } from "@/components/LessonExtras";
import GithubSlugger from "github-slugger";
import LessonAudio from "@/components/LessonAudio";
import { LevelPicker } from "@/components/Levels";
import { getLessonAudio } from "@/lib/audio";
import { narrate } from "@/lib/narration";

function outline(src: string) {
  const slugger = new GithubSlugger();
  const out: { id: string; text: string }[] = [];
  let inCode = false;
  for (const line of src.split("\n")) {
    if (line.startsWith("```")) inCode = !inCode;
    if (inCode) continue;
    const m = /^(#{2,3}) (.+)$/.exec(line);
    if (!m) continue;
    const text = m[2].replace(/\*\*|`|\[([^\]]+)\]\([^)]*\)/g, (_x, a) => a ?? "").trim();
    const id = slugger.slug(text);
    if (m[1] === "##") out.push({ id, text: text.replace(/^(\d+)\. /, "$1 · ") });
  }
  return out;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return lessons.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const l = lessons.find((x) => x.slug === slug);
  return l ? { title: `Lesson ${pad(l.number)}: ${l.title}`, description: l.question } : {};
}

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = getLessonSource(slug);
  if (!found) notFound();
  const { entry, source, data } = found;
  const part = partById(entry.part);
  const idx = lessons.findIndex((l) => l.slug === slug);
  const prev = lessons[idx - 1];
  const next = lessons[idx + 1];
  const ready = availableLessons();

  let content: React.ReactNode = null;
  const audio = getLessonAudio(slug);
  // Lessons without a generated MP3 yet fall back to the reader's device voice.
  const speech = !audio && source && data ? narrate(source, data) : undefined;
  const toc = source ? outline(source) : [];
  if (source && data) {
    const fm = data as LessonFrontmatter;
    const compiled = await compileMDX({
      source,
      components: { ...baseComponents, Quiz: () => <Quiz questions={fm.quiz ?? []} lesson={entry.number} /> },
      options: {
        blockJS: false,
        mdxOptions: {
          remarkPlugins: [remarkGfm],
          rehypePlugins: [rehypeSlug, rehypePhase, [rehypePrettyCode, { theme: "github-dark-dimmed", keepBackground: false }]],
        },
      },
    });
    content = compiled.content;
  }

  return (
    <div style={{ ["--accent" as string]: part.color }}>
      <ReadingProgress />
      {content && <CodeCopy />}
      {/* Header */}
      <header className="relative overflow-hidden border-b border-[var(--line)]">
        <div className="pointer-events-none absolute inset-0 opacity-60" style={{ background: `radial-gradient(60% 80% at 15% 0%, color-mix(in srgb, ${part.color} 22%, transparent), transparent 70%)` }} />
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-5 sm:pb-12 sm:pt-14">
          <Link href="/#roadmap" className="text-sm text-[var(--ink-soft)] hover:text-[var(--ink)]">← All lessons</Link>
          <div className="mt-6 flex items-center gap-3 text-sm font-semibold uppercase tracking-widest" style={{ color: part.color }}>
            <span>Part {part.number} · {part.title}</span>
          </div>
          <h1 className="mt-3 max-w-4xl text-[2rem] font-bold leading-[1.1] tracking-tight sm:text-5xl">
            <span className="mr-3 font-mono text-[0.6em] align-middle text-[var(--ink-faint)]">{pad(entry.number)}</span>{entry.title}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed sm:mt-5 sm:text-xl text-[var(--ink-soft)]">{data?.mainQuestion ?? entry.question}</p>
          {part.track && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <LevelPicker />
              <Link href={part.track.href} className="text-sm underline" style={{ color: part.color }}>About this path</Link>
            </div>
          )}
          {data?.readingTime && <div className="mt-5 text-sm text-[var(--ink-faint)]">{data.readingTime} min read · WHY → WHAT → HOW · exercise · knowledge check</div>}
          {source && (
            <div>
              <LessonAudio slug={slug} lesson={entry.number} title={entry.title}
                src={audio ? `/audio/${slug}.mp3?v=${audio.hash}` : undefined}
                duration={audio?.duration} sections={audio?.sections ?? []} speech={speech} />
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-5 lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* Rail */}
        <aside className="hidden lg:block">
          <nav className="sticky top-20 mt-12 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2 text-sm">
            {parts.map((p) => (
              <div key={p.id} className="mb-5">
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest" style={{ color: p.color }}>Part {p.number} · {p.title}</div>
                {lessons.filter((l) => l.part === p.id).map((l) => (
                  <div key={l.slug}>
                    <Link href={`/lessons/${l.slug}`}
                      className={`flex gap-2 rounded-md px-2 py-1 ${l.slug === slug ? "bg-[var(--bg-soft)] font-medium text-[var(--ink)]" : "text-[var(--ink-soft)] hover:text-[var(--ink)]"} ${ready.includes(l.number) ? "" : "opacity-50"}`}>
                      <span className="font-mono text-[var(--ink-faint)]">{pad(l.number)}</span>{l.short}
                    </Link>
                    {l.slug === slug && <div className="ml-4"><OnThisPage items={toc} /></div>}
                  </div>
                ))}
              </div>
            ))}
          </nav>
        </aside>

        <article className="min-w-0 max-w-3xl pb-10 pt-6 sm:pt-10">
          <details className="mobile-menu card mb-6 lg:hidden">
            <summary className="flex items-center justify-between px-4 py-3 text-sm font-medium">
              <span>Lesson {entry.number} of {lessons.length} · jump to another lesson</span><span aria-hidden>▾</span>
            </summary>
            <div className="border-t border-[var(--line)] px-2 py-2 text-sm">
              {lessons.map((l) => (
                <Link key={l.slug} href={`/lessons/${l.slug}`}
                  className={`flex gap-2 rounded-md px-2 py-2 ${l.slug === slug ? "bg-[var(--bg-soft)] font-medium text-[var(--ink)]" : "text-[var(--ink-soft)]"}`}>
                  <span className="font-mono text-[var(--ink-faint)]">{pad(l.number)}</span>{l.short}
                </Link>
              ))}
            </div>
          </details>
          {data?.objectives && (
            <div className="card mb-10 p-5 sm:p-6">
              <div className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">By the end of this lesson you can</div>
              <ul className="mt-3 space-y-2">
                {data.objectives.map((o) => (
                  <li key={o} className="flex gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" /><span>{o}</span></li>
                ))}
              </ul>
            </div>
          )}

          {content ? (
            <div className="prose-lesson">{content}</div>
          ) : (
            <div className="card p-8 text-center">
              <div className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Coming soon</div>
              <p className="mt-3 text-lg">This lesson is being written. It will answer: <em>{entry.question}</em></p>
            </div>
          )}

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-8">
            {content ? <MarkDone lesson={entry.number} /> : <span />}
            <div className="flex w-full flex-wrap gap-3 text-sm sm:w-auto">
              {prev && <Link href={`/lessons/${prev.slug}`} className="rounded-lg border border-[var(--line)] px-3 py-2 hover:border-[var(--ink-faint)]">← {pad(prev.number)} {prev.short}</Link>}
              {next && <Link href={`/lessons/${next.slug}`} className="rounded-lg border border-[var(--line)] px-3 py-2 hover:border-[var(--ink-faint)]">{pad(next.number)} {next.short} →</Link>}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
