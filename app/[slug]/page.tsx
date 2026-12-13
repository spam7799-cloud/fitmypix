import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PresetSeoGuide } from "@/components/seo/PresetSeoGuide";
import { BatchPhotoWizard } from "@/components/wizard/BatchPhotoWizard";
import { SinglePhotoWizard } from "@/components/wizard/SinglePhotoWizard";
import { getAllPresetSlugs, getPresetBySlug } from "@/lib/presets";

const SITE_URL = "https://fitmypix.com";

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
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-blue-600"
      >
        <ArrowLeft className="h-4 w-4" />
        다른 제출처 고르기
      </Link>

      <header className="mt-5 mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {preset.title}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-slate-600">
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
