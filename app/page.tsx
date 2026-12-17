import type { Metadata } from "next";
import { HomeDirectory } from "@/components/home/HomeDirectory";
import { getAllPresets } from "@/lib/presets";

export const metadata: Metadata = {
  alternates: {
    canonical: "https://fitmypix.com",
    languages: {
      ko: "https://fitmypix.com",
      en: "https://fitmypix.com/en",
      "zh-Hans": "https://fitmypix.com/zh",
      "x-default": "https://fitmypix.com/en",
    },
  },
};

export default function HomePage() {
  const allPresets = getAllPresets();

  return <HomeDirectory presets={allPresets} />;
}
