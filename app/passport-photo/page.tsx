import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BadgeCheck, HelpCircle, Lightbulb } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { PassportPhotoMaker } from "@/components/passport/PassportPhotoMaker";
import { FaqAccordion } from "@/components/seo/FaqAccordion";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title:
    "여권사진 규격 크롭 · 4×6 인화지 8장 배치 무료 (원본 배경 유지 · 서버 미전송)",
  description:
    "흰색·단색 벽 앞에서 찍은 원본 배경을 그대로 유지한 채 한국 여권(35×45mm, 413×531px)·미국 여권(2×2인치)·운전면허 규격 크롭과 4×6 인화지 8장 배치(1800×1200px, 300DPI)를 브라우저에서 로컬 처리합니다.",
  alternates: {
    canonical: `${SITE_URL}/passport-photo`,
    languages: {
      ko: `${SITE_URL}/passport-photo`,
      en: `${SITE_URL}/en/passport-photo`,
      "x-default": `${SITE_URL}/en/passport-photo`,
    },
  },
  openGraph: {
    title: "여권사진 규격 크롭 · 4×6 인화지 8장 배치 (원본 배경 유지) | FitMyPix",
    description:
      "사진 파일은 서버로 전송되지 않습니다 (기기 내 브라우저 처리). 원본 배경 유지 여권 규격 크롭·300DPI 1장 & 4×6 인화지 8장 배치 생성.",
    url: `${SITE_URL}/passport-photo`,
    siteName: "FitMyPix",
    type: "website",
    locale: "ko_KR",
  },
};

const FAQ_ITEMS = [
  {
    q: "왜 여권·신분증 사진에서 AI 배경 제거/교체를 비활성화했나요?",
    a: "외교부 등 공식 여권·신분증 사진은 AI 편집·가공·배경 제거/합성 시 심사에서 반려될 수 있습니다. 흰색·단색 벽 앞에서 촬영한 원본 배경 그대로 규격(픽셀·비율·300 DPI·4×6 배치)만 맞추는 것이 안전합니다. [공식 출처 확인 필요]",
  },
  {
    q: "단체사진에서 나만 골라 여권 규격으로 자를 수 있나요?",
    a: "네. 사진을 올리면 로컬 AI(MediaPipe)가 얼굴 위치를 찾아주며, 2명 이상일 때 원하는 인물을 클릭하면 원본 배경을 유지한 채 여권 비율로 자동 크롭합니다.",
  },
  {
    q: "사진 파일이 외부 서버로 전송되나요?",
    a: "사진 파일은 서버로 전송되지 않습니다 (기기 내 브라우저 처리). 얼굴 위치 탐지와 크롭, 4×6 인화지 생성 모두 브라우저 메모리 안에서 실행됩니다.",
  },
  {
    q: "4×6 인화지 배치본은 편의점·사진관 키오스크에서 바로 인화할 수 있나요?",
    a: "네. 300 DPI 표준 4×6인치(1800×1200px) 크기에 한국 여권(35×45mm)·반명함(30×40mm)은 4×2 총 8장, 미국 여권(2×2인치)은 3×2 총 6장이 절취선과 함께 배치됩니다.",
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
          <span>원본 배경 유지 · 4×6 인화지 8장 배치 · 사진 파일 서버 미전송</span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
          여권사진 규격 크롭 · 4×6 인화지 배치
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#6B7280] sm:text-base">
          흰색·단색 벽 앞에서 찍은 원본 배경을 그대로 유지한 채 한국 여권(35×45mm)·미국 여권(2×2인치)·운전면허 규격 크롭과 4×6 인화지 8장 배치 파일을 브라우저에서 로컬로 완성합니다.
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
            "외교부 등 공식 여권·신분증 사진은 AI 편집·가공·배경 제거/합성 시 반려될 수 있습니다. 그림자가 적은 흰색·단색 벽 앞에서 정면 촬영한 원본 사진으로 규격만 맞추세요. (공식 출처: [공식 출처 확인 필요] · 최종 확인일: [확인 필요])",
            "2단계 크롭 화면에서 정수리선(상단 녹색선), 눈높이선(중앙 주황선), 턱선(하단 녹색선)에 얼굴을 맞추면 공식 머리 길이 비율을 쉽게 맞출 수 있습니다.",
            "이력서·프로필·SNS처럼 배경 제거가 허용되는 일반 사진은 전용 '배경 편집(/remove-background)' 도구에서 투명 PNG·단색 배경으로 편집하실 수 있습니다.",
            "완성된 사진은 온라인 제출용 300 DPI 1장 파일과 4×6 인화지(1800×1200px, 8장/6장) 배치본 2가지로 EXIF·GPS가 제거된 상태로 저장됩니다.",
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
