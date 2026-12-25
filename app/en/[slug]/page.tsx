import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck } from "lucide-react";
import { EnPresetSeoGuide } from "@/components/seo/EnPresetSeoGuide";
import { EnBatchPhotoWizard } from "@/components/wizard/EnBatchPhotoWizard";
import { EnSinglePhotoWizard } from "@/components/wizard/EnSinglePhotoWizard";
import {
  EN_TO_KO_SLUG,
  getAllEnPresetSlugs,
  getEnPresetBySlug,
} from "@/lib/presets.en";
import { EN_TO_ZH_SLUG } from "@/lib/presets.zh";
import type { EnPresetCategory } from "@/lib/types";

const SITE_URL = "https://fitmypix.com";

const EN_CTR_SEO: Record<string, { title: string; description: string }> = {
  "us-visa-photo": {
    title: "Free US Passport & DS-160 Visa Photo Tool (2×2\", <240KB, No Upload)",
    description:
      "Free online US passport & DS-160 visa photo maker. Auto-crop to exact 600×600px (2×2 inch), 300 DPI JPG strictly under 240KB—100% private in your browser with zero server uploads.",
  },
  "uk-eu-passport-photo": {
    title: "Free UK, Schengen & AU Passport Photo Resizer (35×45mm, <200KB)",
    description:
      "Resize digital passport & visa photos to 35×45mm proportions (600×750px, 300 DPI JPG under 200KB) for UK, Schengen EU, and Australia portals. 100% local browser tool, no server upload.",
  },
  "india-visa-photo": {
    title: "Free India e-Visa Photo Resizer (2×2\", 600×600px, 10–300KB)",
    description:
      "Pass Indian e-Visa & Passport Seva photo checks in 3 seconds: square 600×600px, 300 DPI JPEG between 10KB and 300KB with clean filename. 100% private local browser processing.",
  },
  "canada-passport-photo": {
    title: "Free Canada Passport & IRCC Visa Photo Tool (50×70mm, <240KB)",
    description:
      "Resize Canadian Passport, PR Card, and IRCC visa photos to exact 50×70mm ratio (591×827px, 300 DPI JPG under 240KB) privately in your browser—zero server uploads.",
  },
  "k-eta-photo": {
    title: "Free Korea K-ETA Photo Resizer (700×700px, Under 100KB, No Upload)",
    description:
      "Fix South Korea K-ETA photo upload errors in 3 seconds. Auto-crop to 700×700px square and compress strictly under 100KB JPG locally in your browser—supports iPhone HEIC.",
  },
  "compress-50kb": {
    title: "Compress Image to 50KB Free — JPG, PNG & HEIC (No Server Upload)",
    description:
      "Shrink any photo, signature, or passport image strictly under 50KB in 3 seconds while preserving aspect ratio. Free 100% local browser compressor with batch ZIP download.",
  },
  "compress-100kb": {
    title: "Compress Image to 100KB Free — Exact <100KB Passport & Form Tool",
    description:
      "Compress JPG, PNG, WebP, or iPhone HEIC photos strictly under 100KB without losing clarity. Free 100% private browser-local batch compressor with instant ZIP download.",
  },
  "heic-to-jpg": {
    title: "Free iPhone HEIC to JPG Converter — 100% Local & No Upload",
    description:
      "Convert iPhone .HEIC and .HEIF photos to high-quality JPG directly inside your browser—single or batch ZIP download with zero server uploads.",
  },
  "compress-20kb": {
    title: "Compress Image to 20KB Free – No Upload, Local Browser Tool",
    description:
      "Free online tool to compress JPG, PNG, WebP, or iPhone HEIC images strictly under 20KB with zero server uploads. Built for exam portals, government forms, and e-signatures—100% private in your browser.",
  },
  "ds-160-photo-tool": {
    title: "Free US Visa DS-160 Photo Tool (600x600, Under 240KB) – No Upload",
    description:
      "Free US Visa DS-160 & CEAC online photo tool. Auto-crop to exact 600×600px square JPEG under 240KB with 300 DPI metadata—100% private local browser processing with zero server uploads.",
  },
  "signature-resizer": {
    title:
      "Free Signature Resizer (140x60, 200x80, 10KB–20KB) – No Upload Local Tool",
    description:
      "Resize handwritten signatures for online exams and government forms to exact 140×60px or 200×80px and 10KB–20KB JPG with 300 DPI—100% private in your browser with zero server uploads.",
  },
  "compress-10kb": {
    title: "Compress Image to 10KB Free – Ultra-Light Local Browser Tool (No Upload)",
    description:
      "Compress JPG, PNG, WebP, or HEIC images strictly under 10KB with maximum clarity for strict exam signatures, thumbprints, and legacy portals—100% private local browser processing.",
  },
};

const CATEGORY_BADGE: Record<
  EnPresetCategory,
  { label: string; pillClass: string }
> = {
  us: {
    label: "US",
    pillClass: "bg-blue-50 text-blue-700 ring-1 ring-blue-100",
  },
  "uk-eu": {
    label: "UK / EU",
    pillClass: "bg-violet-50 text-violet-700 ring-1 ring-violet-100",
  },
  india: {
    label: "India",
    pillClass: "bg-amber-50 text-amber-700 ring-1 ring-amber-100",
  },
  global: {
    label: "Global",
    pillClass: "bg-pink-50 text-pink-700 ring-1 ring-pink-100",
  },
  tools: {
    label: "Tools",
    pillClass: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
  },
};

interface EnPresetPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllEnPresetSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: EnPresetPageProps): Promise<Metadata> {
  const { slug } = await params;
  const preset = getEnPresetBySlug(slug);

  if (!preset) {
    return {
      title: "Page Not Found",
    };
  }

  const pageUrl = `${SITE_URL}/en/${preset.slug}`;
  const koSlug = EN_TO_KO_SLUG[preset.slug];
  const koUrl = koSlug ? `${SITE_URL}/${koSlug}` : SITE_URL;
  const zhSlug = EN_TO_ZH_SLUG[preset.slug];
  const zhUrl = zhSlug ? `${SITE_URL}/zh/${zhSlug}` : `${SITE_URL}/zh`;
  const ctrSeo = EN_CTR_SEO[preset.slug];
  const fullTitle =
    ctrSeo?.title ?? `${preset.title} Resizer & Compressor (${preset.sizeLabel})`;
  const metaDescription = ctrSeo?.description ?? preset.description;

  return {
    title: fullTitle,
    description: metaDescription,
    keywords: [
      preset.title,
      preset.shortTitle,
      "passport photo resizer",
      "visa photo tool",
      "compress image KB",
      preset.specLabel,
      preset.sizeLabel,
      "FitMyPix",
    ],
    alternates: {
      canonical: pageUrl,
      languages: {
        en: pageUrl,
        ko: koUrl,
        "zh-Hans": zhUrl,
        "x-default": pageUrl,
      },
    },
    openGraph: {
      title: `${fullTitle} | FitMyPix`,
      description: metaDescription,
      url: pageUrl,
      siteName: "FitMyPix",
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary",
      title: `${fullTitle} | FitMyPix`,
      description: metaDescription,
    },
  };
}

export default async function EnPresetPage({ params }: EnPresetPageProps) {
  const { slug } = await params;
  const preset = getEnPresetBySlug(slug);

  if (!preset) {
    notFound();
  }

  const cat = CATEGORY_BADGE[preset.category];

  const faqJsonLd =
    preset.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: preset.faq.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.a,
            },
          })),
        }
      : null;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <Link
        href="/en"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B7280] transition-colors hover:text-[#3B6EF6]"
      >
        <ArrowLeft className="h-4 w-4" />
        All Global Presets
      </Link>

      <header className="mt-5 mb-7">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${cat.pillClass}`}
          >
            {cat.label}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold tabular-nums text-[#6B7280] ring-1 ring-slate-200/70">
            {preset.specLabel} · {preset.sizeLabel}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
            {preset.title}
          </h1>
          <BadgeCheck
            className="h-6 w-6 shrink-0 text-[#3B6EF6]"
            aria-label="Verified official spec"
          />
        </div>

        <p className="mt-2 text-base leading-relaxed text-[#6B7280]">
          {preset.description}
        </p>
      </header>

      {preset.mode === "batch" ? (
        <EnBatchPhotoWizard preset={preset} />
      ) : (
        <EnSinglePhotoWizard preset={preset} />
      )}

      <EnPresetSeoGuide preset={preset} />
    </main>
  );
}
