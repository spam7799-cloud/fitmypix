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

const KO_CTR_SEO: Record<string, { title: string; description: string }> = {
  "gov24-passport": {
    title: "정부24 여권사진 사이즈 변환·500KB 용량 줄이기 무료 (413×531px)",
    description:
      "정부24 온라인 여권 재발급 사진 규격(413×531px, 3.5×4.5cm, 500KB 이하, 300DPI JPG)을 설치·회원가입 없이 3초 만에 무료 변환. 사진은 서버에 저장되지 않고 브라우저에서 100% 로컬 처리됩니다.",
  },
  "gov24-id": {
    title: "정부24 주민등록증 사진 100KB 이하 용량 줄이기 무료 (413×531px)",
    description:
      "정부24 주민등록증 온라인 재발급 필수 규격(413×531px, 100KB 이하, 300DPI JPG)을 화질 저하 없이 3초 만에 무료 변환. 외부 서버 전송 없는 100% 브라우저 로컬 처리.",
  },
  "qnet-photo": {
    title: "큐넷(Q-Net) 사진 크기·200KB 용량 줄이기 무료 (300×400px)",
    description:
      "기사·산업기사·기능사 큐넷(Q-Net) 원서접수 증명사진(300×400px, 3:4 비율, 200KB 이하 JPG)을 3초 만에 무료 변환. 모바일 큐넷 앱 지원, 서버 전송 없이 안전하게 처리됩니다.",
  },
  "resume-photo": {
    title: "이력서 사진 사이즈(3:4)·용량 줄이기 무료 (300×400px·500KB)",
    description:
      "사람인·잡코리아·기업 채용 사이트 이력서 증명사진 규격(3:4, 300×400px, 500KB 이하 JPG)을 설치 없이 3초 만에 무료 변환. 사진은 서버에 업로드되지 않고 내 기기에서만 처리됩니다.",
  },
  "history-exam": {
    title: "한능검(한국사능력검정시험) 사진 크기·100KB 맞추기 무료 (120×160px)",
    description:
      "한국사능력검정시험(한능검) 원서접수 공식 사진 규격(120×160px, 3:4, 100KB 이하 JPG)을 3초 만에 무료 변환. 서버 저장 없이 브라우저에서 바로 저장하세요.",
  },
  "gosi-photo": {
    title: "사이버국가고시센터 공무원 사진 크기·100KB 줄이기 무료 (137×177px)",
    description:
      "5급·7급·9급 국가공무원 및 지방직 원서접수 증명사진 규격(137×177px, 100KB 이하 JPG)을 3초 만에 무료 변환. 외부 서버 전송 없는 100% 브라우저 로컬 처리.",
  },
  "insurance-receipt": {
    title: "실손보험 영수증 사진 용량 줄이기 무료 (500KB 일괄 압축·ZIP)",
    description:
      "병원 진료비 영수증·진단서 여러 장을 글자 선명도는 살리고 500KB 이하로 한 번에 무료 압축. 민감한 의료 서류가 서버로 절대 전송되지 않는 100% 브라우저 로컬 처리.",
  },
  "custom-resize": {
    title: "사진 크기(px)·용량(KB) 자유 조절 무료 — 50KB·100KB 일괄 압축",
    description:
      "원하는 픽셀 크기와 목표 용량(50KB·100KB·200KB·500KB)을 직접 입력해 한 장부터 여러 장까지 3초 만에 무료 변환. 서버 업로드 없는 100% 브라우저 로컬 처리.",
  },
  "heic-to-jpg": {
    title:
      "아이폰 HEIC JPG 무료 변환 — 서버 저장 없음 · 정부24·관공서 업로드 오류 해결",
    description:
      "아이폰 HEIC·HEIF 사진을 설치·회원가입 없이 3초 만에 고화질 JPG로 무료 변환하세요. 정부24·큐넷·채용 사이트 업로드 오류를 해결하며 사진은 서버에 저장되지 않고 브라우저에서 100% 로컬 처리됩니다.",
  },
  "compress-photo": {
    title:
      "사진 용량 줄이기 무료 — 50KB·100KB·200KB·500KB 원클릭 압축 (서버 전송 없음)",
    description:
      "정부24·채용 사이트·블로그 첨부 사진 용량 초과를 50KB·100KB·200KB·500KB 원클릭 버튼으로 3초 만에 무료 해결. 사진은 서버에 저장되지 않고 브라우저에서 100% 로컬 압축됩니다.",
  },
  "driver-license-photo": {
    title:
      "운전면허증 사진 크기·250KB 용량 줄이기 무료 — 안전운전 통합민원 (350×450px)",
    description:
      "한국도로교통공단 안전운전 통합민원 운전면허증 온라인 갱신·적성검사·재발급 공식 사진 규격(3.5×4.5cm, 350×450px, 250KB 이하, 300DPI JPG)을 서버 전송 없이 3초 만에 무료 변환하세요.",
  },
};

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
  const ctrSeo = KO_CTR_SEO[preset.slug];
  const fullTitle =
    ctrSeo?.title ?? `${preset.title} 사진 크기·용량 맞추기 (${preset.sizeLabel})`;
  const metaDescription = ctrSeo?.description ?? preset.description;

  return {
    title: fullTitle,
    description: metaDescription,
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
      title: `${fullTitle} | FitMyPix`,
      description: metaDescription,
      url: pageUrl,
      siteName: "FitMyPix",
      type: "website",
      locale: "ko_KR",
    },
    twitter: {
      card: "summary",
      title: `${fullTitle} | FitMyPix`,
      description: metaDescription,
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
