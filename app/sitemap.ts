import type { MetadataRoute } from "next";
import { getAllPresets } from "@/lib/presets";

export const dynamic = "force-static";

const SITE_URL = "https://fitmypix.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-13T00:00:00.000Z");
  const presets = getAllPresets();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const presetRoutes: MetadataRoute.Sitemap = presets.map((preset) => ({
    url: `${SITE_URL}/${preset.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: preset.featured ? 0.9 : 0.8,
  }));

  return [...staticRoutes, ...presetRoutes];
}
