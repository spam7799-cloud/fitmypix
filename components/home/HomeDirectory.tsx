"use client";

import {
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  CircleHelp,
  Download,
  FileImage,
  Lock,
  ScanFace,
  Search,
  SlidersHorizontal,
  Upload,
  X,
} from "lucide-react";
import { useScrollReveal } from "@/components/motion/useScrollReveal";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import messages from "@/data/messages.ko.json";
import type { Preset, PresetCategory, PresetFaqItem } from "@/lib/types";

interface HomeDirectoryProps {
  presets: Preset[];
}

type FilterCategory = "all" | "passport-visa" | PresetCategory;

const CATEGORY_TABS: {
  id: Exclude<FilterCategory, "passport-visa">;
  label: string;
}[] = [
  { id: "all", label: "전체" },
  { id: "gov", label: "정부·민원" },
  { id: "exam", label: "시험·자격증" },
  { id: "visa", label: "비자·입국" },
  { id: "daily", label: "일상·보험" },
];

const TRUST_METRICS = [
  { value: "0 byte", label: "서버 전송 사진" },
  { value: "29종", label: "한·영 공식 규격" },
  { value: "10KB~", label: "정밀 용량 압축" },
  { value: "0원", label: "가입·결제 없음" },
  { value: "로컬", label: "브라우저 즉시 처리" },
];

const GUIDE_STEPS = [
  {
    step: "01",
    icon: Upload,
    title: "사진 고르기 (HEIC 자동 지원)",
    desc: "아이폰 HEIC부터 고화질 JPG·PNG까지 별도 프로그램 없이 그대로 선택하세요.",
  },
  {
    step: "02",
    icon: ScanFace,
    title: "공식 가이드선 맞추기",
    desc: "여권·비자·자격증 제출처별 반투명 얼굴·어깨 가이드선에 맞춰 비율을 정확히 자릅니다.",
  },
  {
    step: "03",
    icon: Download,
    title: "목표 KB · 300DPI 즉시 저장",
    desc: "허용 KB 용량과 300DPI 규격으로 자동 압축해 내 기기에 바로 저장합니다.",
  },
];

const HOME_FAQ: PresetFaqItem[] = [
  {
    q: "정말 사진이 외부 서버에 전송되거나 저장되지 않나요?",
    a: "네, 100% 브라우저 로컬에서만 처리됩니다. 별도의 이미지 업로드 서버가 없으며, 페이지를 연 뒤 오프라인 상태에서도 동일하게 크롭과 용량 압축이 동작합니다.",
  },
  {
    q: "아이폰 HEIC 사진도 별도 앱 없이 바로 JPG 규격으로 바꿀 수 있나요?",
    a: "가능합니다. 아이폰에서 촬영한 .heic 파일을 그대로 올리면 브라우저 안에서 자동으로 JPG로 변환한 뒤 선택한 제출처의 픽셀·KB 규격에 맞춰 저장해 줍니다.",
  },
  {
    q: "여권·주민등록증·큐넷 사진이 업로드 반려되지 않게 어떤 규격이 자동 적용되나요?",
    a: "각 제출처 전용 페이지에서 공식 픽셀 비율 고정 크롭, 300DPI 메타데이터 삽입, 목표 KB 이하(중국 비자는 40~120KB 구간) 자동 이진 탐색 압축과 영문 파일명 정규화까지 한 번에 처리합니다.",
  },
];

function handleCardPointerMove(event: MouseEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty(
    "--mx",
    `${Math.round(event.clientX - rect.left)}px`
  );
  event.currentTarget.style.setProperty(
    "--my",
    `${Math.round(event.clientY - rect.top)}px`
  );
}

export function HomeDirectory({ presets }: HomeDirectoryProps) {
  const mainRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>("all");
  const [query, setQuery] = useState("");

  useScrollReveal(mainRef);

  const filteredPresets = useMemo(() => {
    const normalized = query.trim().toLowerCase().replace(/\s+/g, "");

    return presets.filter((preset) => {
      if (selectedCategory === "passport-visa") {
        if (preset.category !== "gov" && preset.category !== "visa") {
          return false;
        }
      } else if (
        selectedCategory !== "all" &&
        preset.category !== selectedCategory
      ) {
        return false;
      }

      if (!normalized) {
        return true;
      }

      const haystack = [
        preset.title,
        preset.shortTitle,
        preset.slug,
        preset.description,
        preset.specLabel,
        preset.sizeLabel,
      ]
        .join(" ")
        .toLowerCase()
        .replace(/\s+/g, "");

      return haystack.includes(normalized);
    });
  }, [presets, selectedCategory, query]);

  const scrollToDirectory = (nextCategory?: FilterCategory) => {
    if (nextCategory) {
      setSelectedCategory(nextCategory);
      setQuery("");
    }
    const el = document.getElementById("directory");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main ref={mainRef} className="w-full">
      {/* 1. 첫 화면(Above the Fold): 경량 다크 글로우 히어로 + 대표 4단 글래스 카드 + 5개 스펙 바 */}
      <section className="hero-dark-glow relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden text-white">
        {/* 순수 CSS 브리딩 스포트라이트 글로우 (transform + opacity GPU 합성 전용) */}
        <div
          aria-hidden="true"
          className="hero-glow-orb-a pointer-events-none absolute -top-24 left-1/2 h-[34rem] w-[52rem] -translate-x-1/2 rounded-full"
        />
        <div
          aria-hidden="true"
          className="hero-glow-orb-b pointer-events-none absolute top-1/3 left-1/2 h-[26rem] w-[44rem] -translate-x-1/2 rounded-full"
        />

        {/* 아주 은은한 상단 원형 광원 마스크 그리드 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage:
              "radial-gradient(ellipse 75% 65% at 50% 20%, black 15%, transparent 78%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 75% 65% at 50% 20%, black 15%, transparent 78%)",
          }}
        />

        <div className="relative z-10 mx-auto my-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          {/* 중앙 히어로 콘텐츠 (65ms 스태거 등장) */}
          <div className="mx-auto max-w-3xl text-center">
            <div className="hero-rise hero-rise-1 inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-indigo-100/95 backdrop-blur-md">
              <span
                aria-hidden="true"
                className="live-dot-pulse h-2 w-2 rounded-full bg-emerald-400"
              />
              <Lock className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2.3} />
              <span>100% 브라우저 로컬 처리 · 외부 서버 전송 없음</span>
            </div>

            <h1 className="hero-rise hero-rise-2 mt-6 text-3xl leading-[1.18] font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.14] lg:text-[56px]">
              서버 저장 없는 5초
              <br />
              <span className="bg-gradient-to-r from-white via-indigo-100 to-sky-200 bg-clip-text text-transparent">
                증명·비자 사진 변환
              </span>
            </h1>

            <p className="hero-rise hero-rise-3 mx-auto mt-5 max-w-xl text-sm leading-relaxed text-indigo-100/78 sm:text-base sm:leading-relaxed lg:text-lg">
              여권·주민등록증·큐넷·해외 비자의 공식 픽셀과 KB 용량을 자동으로 맞춥니다.
              <br className="hidden sm:inline" /> 사진은 외부 서버로 전송되지 않고 내 기기 브라우저에서만 안전하게 처리됩니다.
            </p>

            {/* 나란히 배치한 2개 Pill CTA 버튼 */}
            <div className="hero-rise hero-rise-4 mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => scrollToDirectory("all")}
                className="inline-flex h-12 min-w-[156px] items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-6 text-sm font-semibold text-white backdrop-blur-md transition-[transform,background-color,border-color] duration-200 hover:-translate-y-0.5 hover:border-white/45 hover:bg-white/10 active:scale-[0.98] sm:h-13 sm:px-7 sm:text-base"
              >
                <span>전체 규격 보기</span>
              </button>

              <Link
                href="/gov24-passport"
                className="cta-gold-sheen inline-flex h-12 min-w-[156px] items-center justify-center gap-2 rounded-full bg-[#F5B400] px-7 text-sm font-bold text-[#07061A] shadow-[0_0_30px_rgba(245,180,0,0.34)] hover:bg-[#FFC629] hover:shadow-[0_0_40px_rgba(245,180,0,0.5)] sm:h-13 sm:px-8 sm:text-base"
              >
                <Upload className="h-4 w-4" strokeWidth={2.4} />
                <span>사진 올리기</span>
              </Link>
            </div>
          </div>

          {/* 히어로 하단 4단 포인터-스포트라이트 글래스 대표 카드 (가로 4열, 모바일 2x2) */}
          <div className="hero-rise hero-rise-5 mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-3 sm:mt-14 sm:gap-4 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => scrollToDirectory("passport-visa")}
              onMouseMove={handleCardPointerMove}
              className="glass-hero-card group flex flex-col items-center justify-center gap-3.5 rounded-2xl px-4 py-6 text-center sm:py-7"
            >
              <span className="chrome-kicker absolute top-3 left-3.5 text-indigo-200/45 transition-colors duration-200 group-hover:text-sky-300/90">
                01
              </span>
              <BookOpen
                className="icon-glow-sky h-7 w-7 text-sky-300 transition-transform duration-300 group-hover:scale-110 sm:h-8 sm:w-8"
                strokeWidth={1.85}
              />
              <span className="text-sm font-semibold tracking-tight text-white sm:text-[15px]">
                여권·비자 사진
              </span>
            </button>

            <button
              type="button"
              onClick={() => scrollToDirectory("exam")}
              onMouseMove={handleCardPointerMove}
              className="glass-hero-card group flex flex-col items-center justify-center gap-3.5 rounded-2xl px-4 py-6 text-center sm:py-7"
            >
              <span className="chrome-kicker absolute top-3 left-3.5 text-indigo-200/45 transition-colors duration-200 group-hover:text-violet-300/90">
                02
              </span>
              <Award
                className="icon-glow-violet h-7 w-7 text-violet-300 transition-transform duration-300 group-hover:scale-110 sm:h-8 sm:w-8"
                strokeWidth={1.85}
              />
              <span className="text-sm font-semibold tracking-tight text-white sm:text-[15px]">
                자격증·원서(큐넷 등)
              </span>
            </button>

            <Link
              href="/heic-to-jpg"
              onMouseMove={handleCardPointerMove}
              className="glass-hero-card group flex flex-col items-center justify-center gap-3.5 rounded-2xl px-4 py-6 text-center sm:py-7"
            >
              <span className="chrome-kicker absolute top-3 left-3.5 text-indigo-200/45 transition-colors duration-200 group-hover:text-cyan-300/90">
                03
              </span>
              <FileImage
                className="icon-glow-cyan h-7 w-7 text-cyan-300 transition-transform duration-300 group-hover:scale-110 sm:h-8 sm:w-8"
                strokeWidth={1.85}
              />
              <span className="text-sm font-semibold tracking-tight text-white sm:text-[15px]">
                HEIC → JPG 변환
              </span>
            </Link>

            <Link
              href="/custom-resize"
              onMouseMove={handleCardPointerMove}
              className="glass-hero-card group flex flex-col items-center justify-center gap-3.5 rounded-2xl px-4 py-6 text-center sm:py-7"
            >
              <span className="chrome-kicker absolute top-3 left-3.5 text-indigo-200/45 transition-colors duration-200 group-hover:text-amber-300/90">
                04
              </span>
              <SlidersHorizontal
                className="icon-glow-amber h-7 w-7 text-amber-300 transition-transform duration-300 group-hover:scale-110 sm:h-8 sm:w-8"
                strokeWidth={1.85}
              />
              <span className="text-sm font-semibold tracking-tight text-white sm:text-[15px]">
                자유 크기·용량 조절
              </span>
            </Link>
          </div>
        </div>

        {/* 하단 신뢰 지표 바 (반투명 다크 스트립, 가로 5열 / 모바일 2~3열) */}
        <div className="relative z-10 border-t border-white/10 bg-[#050414]/55 backdrop-blur-md">
          <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-5 text-center sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-white/10">
              {TRUST_METRICS.map((metric, idx) => (
                <div
                  key={metric.value}
                  className={`flex flex-col items-center justify-center px-2 ${
                    idx === TRUST_METRICS.length - 1
                      ? "col-span-2 sm:col-span-1"
                      : ""
                  }`}
                >
                  <dt className="order-2 mt-1 text-xs font-medium text-indigo-200/70 sm:text-[13px]">
                    {metric.label}
                  </dt>
                  <dd className="order-1 text-xl font-extrabold tracking-tight tabular-nums text-white sm:text-2xl">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 히어로 ↔ 하단 규격 디렉터리 사이: 추후 광고 삽입 대비 넉넉한 고정 안정 여백 */}
      <div className="mx-auto max-w-6xl px-4 pt-16 pb-16 sm:px-6 sm:pt-24 sm:pb-20 lg:pt-28">
        {/* 2. 하단 14종 전체 지원 양식: 4열 슬림 1줄 pill 링크 목록 (초기 HTML에 모든 <a> 포함) */}
        <section
          id="directory"
          aria-labelledby="directory-heading"
          className="scroll-mt-24"
        >
          <div
            data-reveal
            className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 md:flex-row md:items-end md:justify-between"
          >
            <div>
              <span className="chrome-kicker text-[#6B7280]">
                01 / OFFICIAL DIRECTORY · {presets.length} FORMATS
              </span>
              <h2
                id="directory-heading"
                className="mt-1.5 text-xl font-extrabold tracking-tight text-[#111827] sm:text-2xl"
              >
                지원 양식 전체 목록 ({presets.length}종)
              </h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                제출처를 선택하면 전용 규격 변환 페이지로 바로 이동합니다.
              </p>
            </div>

            {/* 얇은 인라인 검색 입력 */}
            <div className="w-full md:max-w-xs">
              <div className="flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1 shadow-2xs transition-all focus-within:border-[#3B6EF6] focus-within:ring-2 focus-within:ring-[#3B6EF6]/15">
                <Search
                  className="h-3.5 w-3.5 shrink-0 text-[#6B7280]"
                  strokeWidth={2.2}
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="양식 검색 (여권, 큐넷, 비자...)"
                  aria-label="지원 양식 검색"
                  className="h-8 min-w-0 flex-1 bg-transparent text-sm text-[#111827] placeholder:text-[#6B7280]/70 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="검색어 지우기"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[#6B7280] transition-colors hover:bg-slate-200 hover:text-[#111827]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 초간결 카테고리 필터 칩 */}
          <div
            role="tablist"
            aria-label="카테고리 필터"
            className="mt-5 flex flex-wrap items-center gap-1.5"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 sm:text-sm ${
                    isActive
                      ? "bg-[#120d36] text-white"
                      : "border border-slate-200/80 bg-white text-[#6B7280] hover:border-slate-300 hover:text-[#111827]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}

            {selectedCategory === "passport-visa" && (
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className="inline-flex items-center gap-1 rounded-full bg-[#3B6EF6] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#2554D6]"
              >
                <span>여권·비자 모아보기</span>
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* 4열 슬림 1줄 텍스트 pill 링크 그리드 (55ms 스태거 스크롤 리빌, 고유 URL 직행) */}
          {filteredPresets.length > 0 ? (
            <nav
              aria-label="지원 양식 바로가기 목록"
              className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {filteredPresets.map((preset, idx) => (
                <Link
                  key={preset.slug}
                  href={`/${preset.slug}`}
                  data-reveal
                  style={
                    {
                      "--reveal-delay": `${Math.min(idx, 11) * 45}ms`,
                    } as CSSProperties
                  }
                  className="slim-preset-pill group flex min-w-0 items-center justify-between gap-2 rounded-full border border-slate-200/85 bg-white px-4 py-2.5 text-sm font-semibold text-[#111827] shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-[#3B6EF6]/50 hover:bg-indigo-50/40 hover:text-[#3B6EF6] hover:shadow-[0_6px_18px_rgba(59,110,246,0.1)]"
                >
                  <span className="truncate">{preset.title}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#3B6EF6]"
                    strokeWidth={2.2}
                  />
                </Link>
              ))}
            </nav>
          ) : (
            <div className="mt-5 rounded-2xl border border-slate-200/80 bg-white px-6 py-10 text-center">
              <p className="text-sm font-semibold text-[#111827]">
                {messages.home.emptySearch}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedCategory("all");
                  }}
                  className="inline-flex h-10 items-center rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-[#111827] transition-colors hover:border-[#3B6EF6] hover:text-[#3B6EF6] sm:text-sm"
                >
                  필터 초기화
                </button>
                <Link
                  href="/custom-resize"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#120d36] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#1d1654] sm:text-sm"
                >
                  <span>자유 크기·용량(KB) 맞추기</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}

          {/* 신규 로컬 AI 여권사진 · 프라이버시 모자이크 · 신분증 가리기 바로가기 */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Link
              href="/passport-photo"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-amber-200/90 bg-white px-5 py-4 shadow-2xs transition-colors hover:border-amber-500 hover:bg-amber-50/35"
            >
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                  NEW · AI 화이트 배경
                </span>
                <p className="mt-1.5 text-sm font-extrabold text-[#111827] group-hover:text-amber-700 sm:text-base">
                  AI 여권사진 메이커 (4×6 8장)
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  인물 클릭 · 자동 크롭 · 순백 배경 · 300DPI 인화
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-amber-600" />
            </Link>

            <Link
              href="/face-blur"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-white px-5 py-4 shadow-2xs transition-colors hover:border-[#3B6EF6] hover:bg-indigo-50/35"
            >
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#3B6EF6]">
                  NEW · AI 로컬 모자이크
                </span>
                <p className="mt-1.5 text-sm font-extrabold text-[#111827] group-hover:text-[#3B6EF6] sm:text-base">
                  사진 얼굴 자동 모자이크 · 블러
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  AI 얼굴 자동 탐지 · 클릭 개별 해제 · EXIF/GPS 자동 삭제
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#3B6EF6]" />
            </Link>

            <Link
              href="/id-masking"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-white px-5 py-4 shadow-2xs transition-colors hover:border-emerald-500 hover:bg-emerald-50/35"
            >
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  NEW · 신분증·서류 보안
                </span>
                <p className="mt-1.5 text-sm font-extrabold text-[#111827] group-hover:text-emerald-700 sm:text-base">
                  신분증 주민번호 · 계약서 · 번호판 가리기
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  드래그 검은색 박스 마스킹 · 서버 전송 0% · EXIF 삭제
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-emerald-600" />
            </Link>
          </div>
        </section>

        {/* 3. 간결한 3단계 이용 가이드 (70ms 스태거 리빌) */}
        <section
          id="guide"
          aria-labelledby="home-guide-heading"
          className="mt-16 scroll-mt-24 sm:mt-20"
        >
          <div
            data-reveal
            className="flex flex-col gap-1 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <span className="chrome-kicker text-[#6B7280]">
                02 / LOCAL ENGINE WORKFLOW
              </span>
              <h2
                id="home-guide-heading"
                className="mt-1.5 text-xl font-extrabold tracking-tight text-[#111827] sm:text-2xl"
              >
                설치 없이 3단계로 끝나는 로컬 사진 변환
              </h2>
            </div>
            <p className="text-sm text-[#6B7280]">
              모든 작업은 브라우저 메모리에서만 처리됩니다.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {GUIDE_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  data-reveal
                  style={
                    { "--reveal-delay": `${idx * 75}ms` } as CSSProperties
                  }
                  className="rounded-2xl border border-slate-200/75 bg-white p-5 shadow-2xs transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#3B6EF6]">
                      <Icon className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <span className="chrome-kicker text-indigo-400">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-[#111827]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6B7280]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* FAQ 위쪽: 추후 애드센스 광고 삽입 대비 넉넉한 고정 안정 여백 (애니메이션 배제) */}
        <section
          id="faq"
          aria-labelledby="home-faq-heading"
          className="mt-16 scroll-mt-24 sm:mt-24 lg:mt-28"
        >
          <div className="rounded-3xl border border-slate-200/75 bg-white p-6 shadow-xs sm:p-8">
            <div className="mb-2 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F6FA] text-[#111827]">
                <CircleHelp className="h-5 w-5" strokeWidth={2} />
              </span>
              <div>
                <span className="chrome-kicker block text-[#6B7280]">
                  03 / FREQUENTLY ASKED
                </span>
                <h2
                  id="home-faq-heading"
                  className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl"
                >
                  자주 묻는 질문 (FAQ)
                </h2>
              </div>
            </div>

            <FaqAccordion items={HOME_FAQ} />
          </div>
        </section>
      </div>
    </main>
  );
}
