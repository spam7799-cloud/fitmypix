import type { Metadata } from "next";
import { EnHomeDirectory } from "@/components/home/EnHomeDirectory";
import { getAllEnPresets } from "@/lib/presets.en";

export const metadata: Metadata = {
  title: "Passport, Visa Photo Resizer & KB Compressor (100% Local)",
  description:
    "Resize and compress US Visa, UK/Schengen Passport, India e-Visa, Canada Passport, Korea K-ETA photos, or convert iPhone HEIC to JPG—100% locally in your browser with zero server uploads.",
  alternates: {
    canonical: "https://fitmypix.com/en",
    languages: {
      ko: "https://fitmypix.com",
      en: "https://fitmypix.com/en",
      "zh-Hans": "https://fitmypix.com/zh",
      "x-default": "https://fitmypix.com/en",
    },
  },
  openGraph: {
    title: "FitMyPix — Free Local Passport & Visa Photo Resizer",
    description:
      "Pass official passport, visa, and KB file-size limits in 3 seconds. 100% private browser processing with zero server uploads.",
    url: "https://fitmypix.com/en",
    siteName: "FitMyPix",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "FitMyPix — Free Local Passport & Visa Photo Resizer",
    description:
      "Resize US, UK/EU, India, Canada, K-ETA photos or compress to 50KB/100KB locally in your browser.",
  },
};

export default function EnHomePage() {
  const presets = getAllEnPresets();

  return <EnHomeDirectory presets={presets} />;
}
