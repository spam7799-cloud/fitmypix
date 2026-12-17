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
  const fullTitle = `${preset.title} Resizer & Compressor (${preset.sizeLabel})`;

  return {
    title: fullTitle,
    description: preset.description,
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
      title: `${preset.title} | FitMyPix`,
      description: preset.description,
      url: pageUrl,
      siteName: "FitMyPix",
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary",
      title: `${preset.title} | FitMyPix`,
      description: preset.description,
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
