import type { Metadata } from "next";
import { EnHomeDirectory } from "@/components/home/EnHomeDirectory";
import { getAllEnPresets } from "@/lib/presets.en";

export const metadata: Metadata = {
  title:
    "100% Local AI Photo & Privacy Toolkit — Face Blur, Passport Photo & Resizer",
  description:
    "Auto AI face blur, ID & document redaction, white-background passport photos (4×6 print sheet), KB compression, and HEIC to JPG—100% private inside your browser with zero server uploads.",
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
    title: "FitMyPix — 100% Local AI Photo & Privacy Toolkit (Zero Uploads)",
    description:
      "Auto face blur, ID redaction, white-background passport photos, and instant KB resizing. Everything runs privately inside your browser.",
    url: "https://fitmypix.com/en",
    siteName: "FitMyPix",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "FitMyPix — 100% Local AI Photo & Privacy Toolkit",
    description:
      "AI face blur, ID masking, white-background passport photo maker, and KB compression with zero server uploads.",
  },
};

export default function EnHomePage() {
  const presets = getAllEnPresets();

  return <EnHomeDirectory presets={presets} />;
}
