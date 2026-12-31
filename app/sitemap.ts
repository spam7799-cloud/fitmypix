import type { MetadataRoute } from "next";
import { getAllPresets } from "@/lib/presets";
import { getAllEnPresets } from "@/lib/presets.en";
import { getAllZhPresets } from "@/lib/presets.zh";

export const dynamic = "force-static";

const SITE_URL = "https://fitmypix.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-27T00:00:00.000Z");
  const koPresets = getAllPresets();
  const enPresets = getAllEnPresets();
  const zhPresets = getAllZhPresets();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/en`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/zh`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/face-blur`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/id-masking`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/en/face-blur`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/en/id-masking`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/passport-photo`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/en/passport-photo`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/remove-background`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/en/remove-background`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/en/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/en/privacy`,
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
    {
      url: `${SITE_URL}/en/terms`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/refund`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/en/refund`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const koPresetRoutes: MetadataRoute.Sitemap = koPresets.map((preset) => ({
    url: `${SITE_URL}/${preset.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: preset.featured ? 0.9 : 0.8,
  }));

  const enPresetRoutes: MetadataRoute.Sitemap = enPresets.map((preset) => ({
    url: `${SITE_URL}/en/${preset.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: preset.featured ? 0.9 : 0.8,
  }));

  const zhPresetRoutes: MetadataRoute.Sitemap = zhPresets.map((preset) => ({
    url: `${SITE_URL}/zh/${preset.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: preset.featured ? 0.9 : 0.8,
  }));

  return [
    ...staticRoutes,
    ...koPresetRoutes,
    ...enPresetRoutes,
    ...zhPresetRoutes,
  ];
}
