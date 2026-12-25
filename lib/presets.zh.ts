import zhPresetsData from "@/data/presets.zh.json";
import type { ZhPreset, ZhPresetCategory } from "@/lib/types";

const ZH_PRESETS: ZhPreset[] = zhPresetsData as ZhPreset[];

export function getAllZhPresets(): ZhPreset[] {
  return ZH_PRESETS;
}

export function getFeaturedZhPresets(): ZhPreset[] {
  return ZH_PRESETS.filter((preset) => preset.featured);
}

export function getZhPresetBySlug(slug: string): ZhPreset | undefined {
  return ZH_PRESETS.find((preset) => preset.slug === slug);
}

export function getZhPresetsByCategory(
  category: ZhPresetCategory | "all"
): ZhPreset[] {
  if (category === "all") {
    return ZH_PRESETS;
  }
  return ZH_PRESETS.filter((preset) => preset.category === category);
}

export function getAllZhPresetSlugs(): string[] {
  return ZH_PRESETS.map((preset) => preset.slug);
}

/** 한국어 슬러그 → 대응되는 중국어 슬러그 매핑 */
export const KO_TO_ZH_SLUG: Record<string, string> = {
  "china-visa-cova": "china-passport-photo",
  "resume-photo": "china-id-1inch",
  "us-visa-ds160": "us-visa-photo",
  "uk-visa-photo": "uk-eu-passport-photo",
  "korea-visa-photo": "korea-visa-photo",
  "k-eta-photo": "k-eta-photo",
  "custom-resize": "compress-100kb",
  "heic-to-jpg": "heic-to-jpg",
};

/** 영문 슬러그 → 대응되는 중국어 슬러그 매핑 */
export const EN_TO_ZH_SLUG: Record<string, string> = {
  "us-visa-photo": "us-visa-photo",
  "ds-160-photo-tool": "us-visa-photo",
  "uk-eu-passport-photo": "uk-eu-passport-photo",
  "k-eta-photo": "k-eta-photo",
  "compress-100kb": "compress-100kb",
  "heic-to-jpg": "heic-to-jpg",
};

/** 중국어 슬러그 → 대응되는 한국어 슬러그 매핑 */
export const ZH_TO_KO_SLUG: Record<string, string> = {
  "china-passport-photo": "china-visa-cova",
  "china-id-1inch": "resume-photo",
  "us-visa-photo": "us-visa-ds160",
  "uk-eu-passport-photo": "uk-visa-photo",
  "korea-visa-photo": "korea-visa-photo",
  "k-eta-photo": "k-eta-photo",
  "compress-100kb": "custom-resize",
  "heic-to-jpg": "heic-to-jpg",
};

/** 중국어 슬러그 → 대응되는 영문 슬러그 매핑 */
export const ZH_TO_EN_SLUG: Record<string, string> = {
  "us-visa-photo": "us-visa-photo",
  "uk-eu-passport-photo": "uk-eu-passport-photo",
  "k-eta-photo": "k-eta-photo",
  "compress-100kb": "compress-100kb",
  "heic-to-jpg": "heic-to-jpg",
};
