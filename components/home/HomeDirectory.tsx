"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  CreditCard,
  Globe,
  GraduationCap,
  Landmark,
  Layers,
  Plane,
  ReceiptText,
  Search,
  SlidersHorizontal,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import messages from "@/data/messages.ko.json";
import type { Preset, PresetCategory } from "@/lib/types";

interface HomeDirectoryProps {
  presets: Preset[];
}

type FilterCategory = "all" | PresetCategory;
type ViewScope = "all" | "featured";

const CATEGORY_TABS: {
  id: FilterCategory;
  label: string;
  icon: typeof Layers;
}[] = [
  { id: "all", label: "전체", icon: Sparkles },
  { id: "gov", label: "정부·민원", icon: Landmark },
  { id: "exam", label: "시험·자격증", icon: GraduationCap },
  { id: "visa", label: "비자·입국", icon: Globe },
  { id: "daily", label: "일상·보험", icon: Layers },
];

const CATEGORY_STYLE: Record<
  PresetCategory,
  {
    label: string;
    pillClass: string;
    iconBgClass: string;
    iconTextClass: string;
    defaultIcon: typeof Landmark;
  }
> = {
  gov: {
    label: "정부·민원",
    pillClass: "bg-blue-50 text-blue-700 ring-1 ring-blue-100",
    iconBgClass: "bg-blue-50",
    iconTextClass: "text-[#3B6EF6]",
    defaultIcon: Landmark,
  },
  exam: {
    label: "시험·자격증",
    pillClass: "bg-violet-50 text-violet-700 ring-1 ring-violet-100",
    iconBgClass: "bg-violet-50",
    iconTextClass: "text-violet-600",
    defaultIcon: GraduationCap,
  },
  visa: {
    label: "비자·입국",
    pillClass: "bg-pink-50 text-pink-700 ring-1 ring-pink-100",
    iconBgClass: "bg-pink-50",
    iconTextClass: "text-pink-600",
    defaultIcon: Plane,
  },
  daily: {
    label: "일상·보험",
    pillClass: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
    iconBgClass: "bg-emerald-50",
    iconTextClass: "text-emerald-600",
    defaultIcon: Layers,
  },
};

const SLUG_ICON: Record<string, typeof BookOpen> = {
  "gov24-passport": BookOpen,
  "gov24-id": CreditCard,
  "qnet-photo": Award,
  "gosi-photo": Landmark,
  "history-exam": GraduationCap,
  "resume-photo": Briefcase,
  "us-visa-ds160": Globe,
  "china-visa-cova": Globe,
  "uk-visa-photo": Globe,
  "k-eta-photo": Plane,
  "korea-visa-photo": Plane,
  "youtube-thumbnail": Video,
  "insurance-receipt": ReceiptText,
  "custom-resize": SlidersHorizontal,
};

export function HomeDirectory({ presets }: HomeDirectoryProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>("all");
  const [viewScope, setViewScope] = useState<ViewScope>("all");
  const [query, setQuery] = useState("");

  const filteredPresets = useMemo(() => {
    const normalized = query.trim().toLowerCase().replace(/\s+/g, "");

    return presets.filter((preset) => {
      if (viewScope === "featured" && !preset.featured) {
        return false;
      }

      if (selectedCategory !== "all" && preset.category !== selectedCategory) {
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
  }, [presets, viewScope, selectedCategory, query]);

  const handleSearchIconClick = () => {
    searchInputRef.current?.focus();
    const el = document.getElementById("directory");
    if (el && query.trim()) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-8 sm:px-6 sm:pt-8">
      {/* 상단 딥블루 다크 히어로 배너 */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E298B] to-[#1D4ED8] px-5 py-12 text-center text-white shadow-md sm:px-10 sm:py-16">
        {/* 은은한 그리드 & 원형 글로우 패턴 오버레이 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-20 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -bottom-28 h-80 w-80 rounded-full bg-indigo-400/25 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-medium text-blue-100 backdrop-blur-sm">
            <BadgeCheck className="h-3.5 w-3.5 text-sky-300" />
            국내·해외 공식 사진 규격 {presets.length}종 지원
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.15]">
            {messages.home.heroTitle}
          </h1>
          <p className="mt-3 text-sm font-normal text-blue-100/90 sm:text-lg">
            {messages.home.heroSubtitle}
          </p>

          {/* 반투명 다크 알약 실시간 검색창 + 좌측 흰색 원형 돋보기 버튼 */}
          <div className="mx-auto mt-8 max-w-xl">
            <div className="flex items-center gap-2.5 rounded-full border border-white/15 bg-black/45 p-1.5 shadow-lg backdrop-blur-md transition-all focus-within:border-white/35 focus-within:bg-black/55">
              <button
                type="button"
                onClick={handleSearchIconClick}
                aria-label="검색창 포커스"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#111827] shadow-sm transition-transform hover:scale-105 sm:h-11 sm:w-11"
              >
                <Search className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.4} />
              </button>

              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={messages.home.searchPlaceholder}
                aria-label="제출처 실시간 검색"
                className="h-10 min-w-0 flex-1 bg-transparent pr-2 text-sm text-white placeholder:text-white/60 focus:outline-none sm:h-11 sm:text-base"
              />

              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="검색어 지우기"
                  className="mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 카테고리 필터 바 & [대표 4대장 / 전체 14종] 토글 */}
      <section
        id="directory"
        aria-label="제출처 규격 디렉터리"
        className="mt-7 scroll-mt-20"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* 좌측 가로 카테고리 탭 */}
          <div
            role="tablist"
            aria-label="카테고리 필터"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORY_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = selectedCategory === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-[#3B6EF6] text-white shadow-xs"
                      : "text-[#6B7280] hover:bg-white hover:text-[#111827]"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* 우측 [대표 4대장 / 전체 14종] 전환 필 토글 */}
          <div
            role="group"
            aria-label="보기 범위 전환"
            className="inline-flex self-start rounded-full border border-slate-200/80 bg-white p-1 shadow-2xs lg:self-auto"
          >
            <button
              type="button"
              onClick={() => setViewScope("featured")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                viewScope === "featured"
                  ? "bg-[#3B6EF6] text-white shadow-xs"
                  : "text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              대표 4대장
            </button>
            <button
              type="button"
              onClick={() => setViewScope("all")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                viewScope === "all"
                  ? "bg-[#3B6EF6] text-white shadow-xs"
                  : "text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              전체 {presets.length}종
            </button>
          </div>
        </div>

        {/* 단일 화이트 라운드 카드 리스트 */}
        <div className="mt-4 rounded-3xl border border-slate-100 bg-white p-2 shadow-sm sm:p-4">
          {filteredPresets.length > 0 ? (
            <>
              {/* PC 컬럼 헤더 */}
              <div className="hidden grid-cols-[96px_minmax(0,1fr)_120px_220px_118px] items-center gap-4 border-b border-slate-100 px-4 pt-1 pb-3 text-xs font-semibold text-[#6B7280] md:grid">
                <span>번호</span>
                <span>제출처 · 공식 규격</span>
                <span>분류</span>
                <span>권장 픽셀 · 용량 제한</span>
                <span className="text-right">바로가기</span>
              </div>

              <div className="divide-y divide-slate-100">
                {filteredPresets.map((preset, index) => {
                  const cat = CATEGORY_STYLE[preset.category];
                  const RowIcon = SLUG_ICON[preset.slug] ?? cat.defaultIcon;
                  const rowNum = String(index + 1).padStart(2, "0");

                  return (
                    <Link
                      key={preset.slug}
                      href={`/${preset.slug}`}
                      className="group flex flex-col gap-3 rounded-2xl p-4 transition-colors hover:bg-[#F4F6FA]/80 md:grid md:grid-cols-[96px_minmax(0,1fr)_120px_220px_118px] md:items-center md:gap-4 md:px-4 md:py-3.5"
                    >
                      {/* 모바일 상단 / PC 1·2열 통합 대응 */}
                      <div className="flex items-center justify-between gap-3 md:contents">
                        {/* ① 순번 + 둥근 사각 아이콘 */}
                        <div className="flex items-center gap-3">
                          <span className="w-6 text-sm font-bold tabular-nums text-[#6B7280]">
                            {rowNum}
                          </span>
                          <span
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${cat.iconBgClass} ${cat.iconTextClass}`}
                          >
                            <RowIcon className="h-5 w-5" strokeWidth={2} />
                          </span>

                          {/* 모바일 전용 제목 블록 (md 이상에서는 숨김) */}
                          <div className="min-w-0 md:hidden">
                            <div className="flex items-center gap-1.5">
                              <h2 className="truncate text-base font-bold text-[#111827] group-hover:text-[#3B6EF6]">
                                {preset.title}
                              </h2>
                              <BadgeCheck
                                className="h-4 w-4 shrink-0 text-[#3B6EF6]"
                                aria-label="공식 규격 인증"
                              />
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cat.pillClass}`}
                              >
                                {cat.label}
                              </span>
                              {preset.featured && (
                                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-100">
                                  인기
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* ② PC 전용 프리셋명 + 파란 공식규격 인증 체크 배지 */}
                      <div className="hidden min-w-0 md:block">
                        <div className="flex items-center gap-1.5">
                          <h2 className="truncate text-base font-bold text-[#111827] transition-colors group-hover:text-[#3B6EF6]">
                            {preset.title}
                          </h2>
                          <BadgeCheck
                            className="h-4 w-4 shrink-0 text-[#3B6EF6]"
                            aria-label="공식 규격 인증"
                          />
                          {preset.featured && (
                            <span className="ml-1 shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-100">
                              인기
                            </span>
                          )}
                          {preset.mode === "batch" && (
                            <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-[#6B7280]">
                              다중 압축
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[#6B7280]">
                          {preset.easySummary}
                        </p>
                      </div>

                      {/* ③ PC 전용 파스텔톤 카테고리 알약 태그 */}
                      <div className="hidden md:block">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${cat.pillClass}`}
                        >
                          {cat.label}
                        </span>
                      </div>

                      {/* ④ 권장 픽셀 & 용량 제한 + ⑤ [맞추기 →] (모바일은 하단 1줄 배치, PC는 개별 열) */}
                      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 md:contents md:border-t-0 md:pt-0">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold tabular-nums text-[#111827] sm:text-sm">
                            {preset.specLabel}
                          </p>
                          <p className="mt-0.5 text-xs font-semibold tabular-nums text-[#3B6EF6]">
                            {preset.sizeLabel}
                          </p>
                        </div>

                        <div className="shrink-0 md:text-right">
                          <span className="inline-flex h-10 items-center justify-center gap-1 rounded-full bg-[#F4F6FA] px-4 text-xs font-bold text-[#111827] transition-all group-hover:bg-[#3B6EF6] group-hover:text-white sm:text-sm">
                            <span>맞추기</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                              strokeWidth={2.4}
                            />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="px-6 py-14 text-center">
              <p className="text-base font-semibold text-[#111827]">
                {messages.home.emptySearch}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedCategory("all");
                    setViewScope("all");
                  }}
                  className="inline-flex h-11 items-center rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-[#111827] transition-colors hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
                >
                  필터 초기화
                </button>
                <Link
                  href="/custom-resize"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#3B6EF6] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#2554D6]"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  자유 크기·용량(KB) 맞추기
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
