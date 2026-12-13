import presetsData from "@/data/presets.json";
import type { Preset, PresetCategory } from "@/lib/types";

const PRESETS: Preset[] = presetsData as Preset[];

export function getAllPresets(): Preset[] {
  return PRESETS;
}

export function getFeaturedPresets(): Preset[] {
  return PRESETS.filter((preset) => preset.featured);
}

export function getPresetBySlug(slug: string): Preset | undefined {
  return PRESETS.find((preset) => preset.slug === slug);
}

export function getPresetsByCategory(category: PresetCategory | "all"): Preset[] {
  if (category === "all") {
    return PRESETS;
  }
  return PRESETS.filter((preset) => preset.category === category);
}

export function getAllPresetSlugs(): string[] {
  return PRESETS.map((preset) => preset.slug);
}
