import type { MetadataRoute } from "next";
import { lessons } from "@/content/course";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/glossary", "/principles", "/resources", "/progress", "/fde"];
  return [...pages.map((p) => ({ url: `${SITE_URL}${p}` })), ...lessons.map((l) => ({ url: `${SITE_URL}/lessons/${l.slug}` }))];
}
