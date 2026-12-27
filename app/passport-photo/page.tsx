import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BadgeCheck, HelpCircle, Lightbulb } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { PassportPhotoMaker } from "@/components/passport/PassportPhotoMaker";
import { FaqAccordion } from "@/components/seo/FaqAccordion";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title:
    "AI 여권사진 무료 만들기 (화이트 배경 제거 · 4×6 인화지 8장) — 서버 전송 0%",
  description:
    "단체사진·셀카에서 원하는 사람을 클릭하면 여권 규격(35×45mm, 413×531px) 자동 크롭, AI 화이트 배경 합성(MODNet), 4×6 인화지 8장 배치(1800×1200px, 300DPI)까지 브라우저에서 100% 로컬 처리합니다.",
  alternates: {
    canonical: `${SITE_URL}/passport-photo`,
    languages: {
      ko: `${SITE_URL}/passport-photo`,
      en: `${SITE_URL}/en/passport-photo`,
      "x-default": `${SITE_URL}/en/passport-photo`,
    },
  },
  openGraph: {
    title: "AI 여권사진 무료 만들기 (화이트 배경 · 4×6 8장 배치) | FitMyPix",
    description:
      "서버 업로드 0%. 클릭 한 번으로 인물 선택·자동 크롭·순백색 배경 교체·300DPI 온라인 1장 & 4×6 인화지 8장 생성까지 내 기기에서 완료.",
    url: `${SITE_URL}/passport-photo`,
    siteName: "FitMyPix",
    type: "website",
    locale: "ko_KR",
  },
};

const FAQ_ITEMS = [
  {
    q: "단체사진에서 나만 골라 여권사진으로 만들 수 있나요?",
    a: "네. 사진을 올리면 로컬 AI(MediaPipe)가 모든 얼굴을 탐지하며, 2명 이상일 때 원하는 사람의 얼굴을 클릭하면 그 인물만 여권 규격(35×45mm 등)으로 자동 크롭해 화이트 배경을 합성합니다.",
  },
  {
    q: "AI 배경 제거(누끼) 시 얼굴 사진이 외부 서버로 전송되나요?",
    a: "절대 전송되지 않습니다. 경량 MODNet FP16(Apache 2.0) 모델이 사용자의 브라우저 Web Worker 안에서 직접 추론하므로 얼굴 사진은 외부 서버로 단 1바이트도 업로드되지 않습니다.",
  },
  {
    q: "4×6 인화지 배치본은 편의점·사진관 키오스크에서 바로 인화할 수 있나요?",
    a: "네. 300 DPI 표준 4×6인치(1800×1200px) 크기에 한국 여권(35×45mm)·반명함(30×40mm)은 4×2 총 8장, 미국 여권(2×2인치)은 3×2 총 6장이 절취선과 함께 배치되어 즉시 인화할 수 있습니다.",
  },
  {
    q: "머리카락 주변에 회색 테두리가 보일 때는 어떻게 보정하나요?",
    a: "결과 화면의 '테두리 제거 강도'와 '경계선 부드러움' 슬라이더를 조절하면 실시간으로 머리카락 경계선(Halo)이 깔끔하게 정리됩니다.",
  },
];

export default function PassportPhotoPage() {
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
          <span>로컬 AI 배경 제거 · 4×6 인화지 8장 배치 · 서버 전송 0%</span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
          AI 여권사진 메이커 (화이트 배경 · 4×6 인화)
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#6B7280] sm:text-base">
          사진 속 원하는 사람을 클릭하면 한국 여권(35×45mm)·미국 여권(2×2인치)·운전면허 규격으로 자동 크롭하고, 순백색 배경 교체와 4×6 인화지 8장 배치 파일까지 내 기기에서 바로 완성합니다.
        </p>
      </header>

      <PassportPhotoMaker locale="ko" />

      <div className="mt-8">
        <AdSlot slotId="passport-maker-ko-mid" label="여권사진 가이드 영역 광고" />
      </div>

      <section className="mt-8 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Lightbulb className="h-5 w-5" />
          </span>
          <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
            외교부·정부24 온라인 심사 통과율을 높이는 촬영 팁
          </h2>
        </div>

        <ol className="mt-5 space-y-3.5">
          {[
            "그림자가 적은 단색 벽 앞에서 정면으로 촬영한 사진이 외교부·정부24 온라인 여권 재발급 심사 통과율이 가장 높습니다. 안경 빛 반사나 머리카락이 눈썹을 가리지 않도록 확인해 주세요.",
            "2단계 크롭 화면에서 정수리선(상단 녹색선), 눈높이선(중앙 주황선), 턱선(하단 녹색선)에 얼굴을 맞추면 공식 머리 길이 비율(약 70~80%)을 쉽게 맞출 수 있습니다.",
            "3단계에서 MODNet FP16 로컬 AI가 인물을 분리해 순백색(#FFFFFF) 배경을 합성하며, 운전면허·이력서 용도라면 연하늘(#E8F4FA)이나 연회색(#F2F2F2) 배경도 클릭 한 번으로 바꿀 수 있습니다.",
            "완성된 사진은 정부24·비자 포털용 300 DPI 1장 파일과 편의점·사진관 4×6 인화지(1800×1200px, 8장/6장) 배치본 2가지로 EXIF·GPS가 완전 삭제된 상태로 즉시 저장됩니다.",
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
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              href: "/remove-background",
              title: "일반 사진 배경 제거·변경",
              desc: "원본 비율 유지 · 투명 PNG · 아웃포커싱 · 배경 합성",
            },
            {
              href: "/gov24-passport",
              title: "정부24 여권 용량 맞추기",
              desc: "이미 완성된 여권사진을 500KB 이하로 정밀 압축",
            },
            {
              href: "/driver-license-photo",
              title: "운전면허증 사진 변환",
              desc: "안전운전 통합민원 350×450px · 250KB 규격",
            },
            {
              href: "/id-masking",
              title: "신분증 주민번호 가리기",
              desc: "로컬 OCR 주민번호 뒷자리·전화번호 자동 마스킹",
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
