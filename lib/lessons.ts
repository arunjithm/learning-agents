import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { lessons, pad, type LessonEntry } from "@/content/course";

export type QuizQuestion = { q: string; options: string[]; answer: number; explain: string };

export type LessonFrontmatter = {
  number: number;
  slug: string;
  part: string;
  title: string;
  mainQuestion: string;
  readingTime?: number;
  status?: "draft" | "published";
  objectives?: string[];
  quiz?: QuizQuestion[];
};

const dir = path.join(process.cwd(), "content", "lessons");

export const lessonFile = (l: LessonEntry) => path.join(dir, `${pad(l.number)}-${l.slug}.mdx`);

export const hasContent = (l: LessonEntry) => fs.existsSync(lessonFile(l));

export function getLessonSource(slug: string) {
  const entry = lessons.find((l) => l.slug === slug);
  if (!entry) return null;
  if (!hasContent(entry)) return { entry, source: null as string | null, data: null as LessonFrontmatter | null };
  const raw = fs.readFileSync(lessonFile(entry), "utf8");
  const { content, data } = matter(raw);
  return { entry, source: content, data: data as LessonFrontmatter };
}

export const availableLessons = () => lessons.filter(hasContent).map((l) => l.number);
