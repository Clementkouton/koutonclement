import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { PROJECTS, SERVICE_POLES } from "@/lib/content";

/**
 * sitemap.xml dynamique — toutes les pages statiques + les études de cas
 * (`/projects/[slug]`) et fiches services (`/services/[slug]`), générées
 * depuis le catalogue centralisé (skill seo-google).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/projects`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/services`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/devis`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.7 },
  ];

  const projectPages: MetadataRoute.Sitemap = PROJECTS.map((p) => ({
    url: `${SITE_URL}/projects/${p.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const servicePages: MetadataRoute.Sitemap = SERVICE_POLES.map((s) => ({
    url: `${SITE_URL}/services/${s.id}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticPages, ...projectPages, ...servicePages].map((entry) => ({
    ...entry,
    lastModified,
  }));
}
