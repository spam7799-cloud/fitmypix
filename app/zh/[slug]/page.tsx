import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck } from "lucide-react";
import { ZhPresetSeoGuide } from "@/components/seo/ZhPresetSeoGuide";
import { ZhBatchPhotoWizard } from "@/components/wizard/ZhBatchPhotoWizard";
import { ZhSinglePhotoWizard } from "@/components/wizard/ZhSinglePhotoWizard";
import {
  ZH_TO_EN_SLUG,
  ZH_TO_KO_SLUG,
  getAllZhPresetSlugs,
  getZhPresetBySlug,
} from "@/lib/presets.zh";
import type { ZhPresetCategory } from "@/lib/types";

const SITE_URL = "https://fitmypix.com";

const CATEGORY_BADGE: Record<
  ZhPresetCategory,
  { label: string; pillClass: string }
> = {
  cn: {
    label: "中国证件",
    pillClass: "bg-blue-50 text-blue-700 ring-1 ring-blue-100",
  },
  visa: {
    label: "签证·护照",
    pillClass: "bg-pink-50 text-pink-700 ring-1 ring-pink-100",
  },
  tools: {
    label: "实用工具",
    pillClass: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
  },
};

interface ZhPresetPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllZhPresetSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ZhPresetPageProps): Promise<Metadata> {
  const { slug } = await params;
  const preset = getZhPresetBySlug(slug);

  if (!preset) {
    return {
      title: "页面未找到",
    };
  }

  const pageUrl = `${SITE_URL}/zh/${preset.slug}`;
  const koSlug = ZH_TO_KO_SLUG[preset.slug];
  const enSlug = ZH_TO_EN_SLUG[preset.slug];
  const koUrl = koSlug ? `${SITE_URL}/${koSlug}` : SITE_URL;
  const enUrl = enSlug ? `${SITE_URL}/en/${enSlug}` : `${SITE_URL}/en`;
  const fullTitle = `${preset.title} 在线裁剪与压缩 (${preset.sizeLabel})`;

  return {
    title: fullTitle,
    description: preset.description,
    keywords: [
      preset.title,
      preset.shortTitle,
      "证件照尺寸裁剪",
      "图片压缩KB",
      "护照照片制作",
      preset.specLabel,
      preset.sizeLabel,
      "FitMyPix",
    ],
    alternates: {
      canonical: pageUrl,
      languages: {
        "zh-Hans": pageUrl,
        ko: koUrl,
        en: enUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      title: `${preset.title} | FitMyPix`,
      description: preset.description,
      url: pageUrl,
      siteName: "FitMyPix",
      type: "website",
      locale: "zh_CN",
    },
    twitter: {
      card: "summary",
      title: `${preset.title} | FitMyPix`,
      description: preset.description,
    },
  };
}

export default async function ZhPresetPage({ params }: ZhPresetPageProps) {
  const { slug } = await params;
  const preset = getZhPresetBySlug(slug);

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
        href="/zh"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B7280] transition-colors hover:text-[#3B6EF6]"
      >
        <ArrowLeft className="h-4 w-4" />
        返回全部规格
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
            aria-label="官方规格认证"
          />
        </div>

        <p className="mt-2 text-base leading-relaxed text-[#6B7280]">
          {preset.description}
        </p>
      </header>

      {preset.mode === "batch" ? (
        <ZhBatchPhotoWizard preset={preset} />
      ) : (
        <ZhSinglePhotoWizard preset={preset} />
      )}

      <ZhPresetSeoGuide preset={preset} />
    </main>
  );
}
