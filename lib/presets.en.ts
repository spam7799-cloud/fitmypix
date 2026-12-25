import enPresetsData from "@/data/presets.en.json";
import type { EnPreset, EnPresetCategory } from "@/lib/types";

const EN_PRESETS: EnPreset[] = enPresetsData as EnPreset[];

export function getAllEnPresets(): EnPreset[] {
  return EN_PRESETS;
}

export function getFeaturedEnPresets(): EnPreset[] {
  return EN_PRESETS.filter((preset) => preset.featured);
}

export function getEnPresetBySlug(slug: string): EnPreset | undefined {
  return EN_PRESETS.find((preset) => preset.slug === slug);
}

export function getEnPresetsByCategory(
  category: EnPresetCategory | "all"
): EnPreset[] {
  if (category === "all") {
    return EN_PRESETS;
  }
  return EN_PRESETS.filter((preset) => preset.category === category);
}

export function getAllEnPresetSlugs(): string[] {
  return EN_PRESETS.map((preset) => preset.slug);
}

/** 한국어 슬러그 → 대응되는 영문 슬러그 매핑 (hreflang & 언어 전환용) */
export const KO_TO_EN_SLUG: Record<string, string> = {
  "us-visa-ds160": "us-visa-photo",
  "uk-visa-photo": "uk-eu-passport-photo",
  "k-eta-photo": "k-eta-photo",
  "custom-resize": "compress-100kb",
  "compress-photo": "compress-100kb",
  "heic-to-jpg": "heic-to-jpg",
};

/** 영문 슬러그 → 대응되는 한국어 슬러그 매핑 */
export const EN_TO_KO_SLUG: Record<string, string> = {
  "us-visa-photo": "us-visa-ds160",
  "ds-160-photo-tool": "us-visa-ds160",
  "uk-eu-passport-photo": "uk-visa-photo",
  "k-eta-photo": "k-eta-photo",
  "heic-to-jpg": "heic-to-jpg",
  "compress-10kb": "compress-photo",
  "compress-20kb": "compress-photo",
  "compress-50kb": "compress-photo",
  "compress-100kb": "compress-photo",
  "signature-resizer": "custom-resize",
};
