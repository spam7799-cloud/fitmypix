import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck } from "lucide-react";
import { PresetSeoGuide } from "@/components/seo/PresetSeoGuide";
import { BatchPhotoWizard } from "@/components/wizard/BatchPhotoWizard";
import { SinglePhotoWizard } from "@/components/wizard/SinglePhotoWizard";
import { getAllPresetSlugs, getPresetBySlug } from "@/lib/presets";
import { KO_TO_EN_SLUG } from "@/lib/presets.en";
import { KO_TO_ZH_SLUG } from "@/lib/presets.zh";
import type { PresetCategory } from "@/lib/types";

const SITE_URL = "https://fitmypix.com";

const CATEGORY_BADGE: Record<
  PresetCategory,
  { label: string; pillClass: string }
> = {
  gov: {
    label: "정부·민원",
    pillClass: "bg-blue-50 text-blue-700 ring-1 ring-blue-100",
  },
  exam: {
    label: "시험·자격증",
    pillClass: "bg-violet-50 text-violet-700 ring-1 ring-violet-100",
  },
  visa: {
    label: "비자·입국",
    pillClass: "bg-pink-50 text-pink-700 ring-1 ring-pink-100",
  },
  daily: {
    label: "일상·보험",
    pillClass: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
  },
};

interface PresetPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllPresetSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PresetPageProps): Promise<Metadata> {
  const { slug } = await params;
  const preset = getPresetBySlug(slug);

  if (!preset) {
    return {
      title: "페이지를 찾을 수 없습니다",
    };
  }

  const pageUrl = `${SITE_URL}/${preset.slug}`;
  const enSlug = KO_TO_EN_SLUG[preset.slug];
  const enUrl = enSlug ? `${SITE_URL}/en/${enSlug}` : `${SITE_URL}/en`;
  const zhSlug = KO_TO_ZH_SLUG[preset.slug];
  const zhUrl = zhSlug ? `${SITE_URL}/zh/${zhSlug}` : `${SITE_URL}/zh`;
  const fullTitle = `${preset.title} 사진 크기·용량 맞추기 (${preset.sizeLabel})`;

  return {
    title: fullTitle,
    description: preset.description,
    keywords: [
      preset.title,
      preset.shortTitle,
      "사진 용량 줄이기",
      "사진 크기 조절",
      "증명사진 규격",
      preset.specLabel,
      preset.sizeLabel,
      "FitMyPix",
    ],
    alternates: {
      canonical: pageUrl,
      languages: {
        ko: pageUrl,
        en: enUrl,
        "zh-Hans": zhUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      title: `${preset.title} 사진 규격 맞추기 | FitMyPix`,
      description: preset.description,
      url: pageUrl,
      siteName: "FitMyPix",
      type: "website",
      locale: "ko_KR",
    },
    twitter: {
      card: "summary",
      title: `${preset.title} 사진 규격 맞추기 | FitMyPix`,
      description: preset.description,
    },
  };
}

export default async function PresetPage({ params }: PresetPageProps) {
  const { slug } = await params;
  const preset = getPresetBySlug(slug);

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
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B7280] transition-colors hover:text-[#3B6EF6]"
      >
        <ArrowLeft className="h-4 w-4" />
        전체 규격 목록으로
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
            aria-label="공식 규격 인증"
          />
        </div>

        <p className="mt-2 text-base leading-relaxed text-[#6B7280]">
          {preset.description}
        </p>
      </header>

      {preset.mode === "batch" ? (
        <BatchPhotoWizard preset={preset} />
      ) : (
        <SinglePhotoWizard preset={preset} />
      )}

      <PresetSeoGuide preset={preset} />
    </main>
  );
}
