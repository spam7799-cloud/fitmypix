import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  HelpCircle,
  Lightbulb,
} from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { BackgroundEditor } from "@/components/background/BackgroundEditor";
import { FaqAccordion } from "@/components/seo/FaqAccordion";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title:
    "AI 사진 배경 제거·변경 무료 (투명 PNG 누끼·배경사진 합성·아웃포커싱) — 서버 전송 0%",
  description:
    "원본 비율 그대로 사진 배경을 투명 PNG로 제거하거나 단색·그라데이션·배경 흐림(아웃포커싱)·내 배경 사진으로 즉시 교체하세요. 사진은 외부 서버로 전송되지 않고 브라우저에서 100% 로컬 AI(MODNet)로 처리됩니다.",
  alternates: {
    canonical: `${SITE_URL}/remove-background`,
    languages: {
      ko: `${SITE_URL}/remove-background`,
      en: `${SITE_URL}/en/remove-background`,
      "x-default": `${SITE_URL}/en/remove-background`,
    },
  },
  openGraph: {
    title:
      "AI 사진 배경 제거·변경 무료 (투명 PNG·배경 합성·아웃포커싱) | FitMyPix",
    description:
      "서버 업로드 0%. 인물·프로필·일상 사진 배경 제거(투명 PNG), 단색·그라데이션 교체, 아웃포커싱, 배경 사진 합성까지 내 기기에서 완료.",
    url: `${SITE_URL}/remove-background`,
    siteName: "FitMyPix",
    type: "website",
    locale: "ko_KR",
  },
};

const FAQ_ITEMS = [
  {
    q: "사진 배경을 제거하거나 바꿀 때 이미지가 외부 서버로 전송되나요?",
    a: "사진 파일은 서버로 전송되지 않습니다 (기기 내 브라우저 처리). 경량 MODNet FP16(Apache 2.0) 모델이 사용자의 브라우저 Web Worker 안에서 직접 실행됩니다.",
  },
  {
    q: "투명 배경(누끼) PNG로 저장해서 PPT나 쇼핑몰 이미지에 바로 쓸 수 있나요?",
    a: "네. '투명(PNG)' 모드에서 '투명 배경 PNG 저장'을 누르면 알파 채널이 살아 있는 고해상도 PNG 파일이 저장되어 PPT, 미리캔버스, 썸네일, 상세페이지 등에 바로 합성할 수 있습니다.",
  },
  {
    q: "아이폰 HEIC 사진이나 가로로 긴 사진(16:9 등)도 비율이 깨지지 않나요?",
    a: "네. 아이폰 HEIC/HEIF 파일은 브라우저에서 자동 변환되며, 가로·세로 비율이 큰 사진도 비율을 유지한 채 가장자리 패딩으로 안전하게 추론하므로 인물이 찌그러지지 않습니다.",
  },
  {
    q: "이력서·운전면허·여권사진 규격과 함께 배경색을 바꾸고 싶으면 어떻게 하나요?",
    a: "FitMyPix의 각 규격 페이지(정부24 여권·주민등록증·큐넷·이력서 등) 2단계 크롭 화면에서 'AI 배경 변경' 옵션을 선택하시면 배경 교체와 정확한 px·KB·300DPI 변환을 한 번에 마칠 수 있습니다.",
  },
];

export default function RemoveBackgroundPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B7280] transition-colors hover:text-[#3B6EF6]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>전체 도구 목록으로</span>
      </Link>

      <header className="mt-5 mb-7">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
          <BadgeCheck className="h-3.5 w-3.5 text-[#3B6EF6]" />
          <span>투명 PNG 누끼 · 단색·그라데이션 · 아웃포커싱 · 서버 전송 0%</span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
          AI 사진 배경 제거 · 변경 (무료 로컬 누끼)
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#6B7280] sm:text-base">
          이력서·프로필·SNS 사진의 배경을 원본 비율 그대로 투명 PNG로 제거하거나
          단색·그라데이션·배경 흐림(아웃포커싱)·내 배경 사진으로 교체하세요.
          (공식 여권·신분증은 제출처 규정을 먼저 확인하세요.)
        </p>
      </header>

      <BackgroundEditor locale="ko" />

      <div className="mt-8">
        <AdSlot
          slotId="remove-bg-ko-mid"
          label="배경 제거 가이드 영역 광고"
        />
      </div>

      <section className="mt-8 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Lightbulb className="h-5 w-5" />
          </span>
          <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
            깔끔한 배경 제거·합성을 위한 4단계 활용 팁
          </h2>
        </div>

        <ol className="mt-5 space-y-3.5">
          {[
            "사진을 올리면 최초 1회만 경량 AI 모델(약 12.4MB)을 브라우저 캐시에 저장하며, 이후에는 오프라인에 가까운 속도로 즉시 배경을 분리합니다.",
            "투명(PNG) 모드에서는 배경이 완전히 제거된 누끼 파일을 받아 PPT, 유튜브 썸네일, 쇼핑몰 이미지, 메신저 스티커 등에 바로 활용할 수 있습니다.",
            "단색(자유 색상 피커)·그라데이션·배경 흐림(아웃포커싱)·배경 사진 탭을 오가며 원본 비교 버튼으로 전후 차이를 실시간으로 확인해 보세요.",
            "머리카락 주변 테두리가 거칠면 '테두리 제거 강도'와 '경계선 부드러움' 슬라이더로 자연스럽게 보정한 뒤 EXIF·GPS가 제거된 파일로 안전하게 저장하세요.",
          ].map((tip, i) => (
            <li
              key={tip}
              className="flex items-start gap-3.5 rounded-2xl bg-[#F4F6FA] p-4 sm:p-5"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3B6EF6] text-xs font-bold tabular-nums text-white">
                {i + 1}
              </span>
              <p className="text-sm leading-relaxed text-[#111827]/85 sm:text-base">
                {tip}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-3 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F4F6FA] text-[#111827]">
            <HelpCircle className="h-5 w-5" />
          </span>
          <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
            자주 묻는 질문 (FAQ)
          </h2>
        </div>
        <FaqAccordion items={FAQ_ITEMS} />
      </section>

      <section className="mt-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-base font-extrabold tracking-tight text-[#111827] sm:text-lg">
          함께 쓰기 좋은 로컬 사진 도구
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            {
              href: "/passport-photo",
              title: "여권사진 규격 크롭 · 4×6 배치",
              desc: "원본 배경 유지 크롭 · 4×6 인화지 8장 자동 배치",
            },
            {
              href: "/face-blur",
              title: "AI 얼굴 자동 모자이크",
              desc: "주인공만 남기고 행인 얼굴·GPS 자동 보호",
            },
            {
              href: "/compress-photo",
              title: "사진 용량 줄이기",
              desc: "50KB·100KB·200KB·500KB 정밀 압축",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex flex-col justify-between rounded-2xl border border-slate-100 bg-[#F4F6FA]/75 p-4 transition-colors hover:border-[#3B6EF6]/40 hover:bg-blue-50/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#111827] group-hover:text-[#3B6EF6]">
                  {item.title}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#6B7280] group-hover:translate-x-0.5 group-hover:text-[#3B6EF6]" />
              </div>
              <p className="mt-1.5 text-xs text-[#6B7280]">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
