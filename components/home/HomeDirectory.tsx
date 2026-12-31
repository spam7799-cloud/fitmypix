"use client";

import {
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Car,
  CircleHelp,
  ImagePlus,
  Layers,
  Lock,
  MapPinOff,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
  Zap,
} from "lucide-react";
import { useScrollReveal } from "@/components/motion/useScrollReveal";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import messages from "@/data/messages.ko.json";
import type { Preset, PresetCategory, PresetFaqItem } from "@/lib/types";

interface HomeDirectoryProps {
  presets: Preset[];
}

type FilterCategory = "all" | PresetCategory;

const CATEGORY_TABS: { id: FilterCategory; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "gov", label: "정부·민원" },
  { id: "exam", label: "시험·자격증" },
  { id: "visa", label: "비자·입국" },
  { id: "daily", label: "용량·HEIC·일상" },
];

const QUICK_DESTINATIONS = [
  { href: "/gov24-passport", label: "정부24 온라인 여권사진 (원본 배경 · 413×531px)" },
  { href: "/gov24-id", label: "정부24 주민등록증 재발급 (원본 배경 · 100KB)" },
  { href: "/driver-license-photo", label: "운전면허증 갱신·재발급 (원본 배경 · 350×450px)" },
  { href: "/qnet-photo", label: "큐넷(Q-Net) 국가자격증 원서 (300×400px)" },
  { href: "/resume-photo", label: "이력서·채용 증명사진 (3:4 · 500KB)" },
  { href: "/passport-photo", label: "여권·반명함 4×6 인화지 8장 배치 (원본 배경)" },
  { href: "/id-masking", label: "신분증·서류 가리기 (불투명 검은 박스)" },
  { href: "/face-blur", label: "얼굴 자동 모자이크 (단체·여행 사진)" },
  { href: "/remove-background", label: "배경 편집 — 이력서·프로필·SNS용 투명 PNG/합성" },
  { href: "/compress-photo", label: "사진 용량 줄이기 (50~500KB)" },
  { href: "/heic-to-jpg", label: "아이폰 HEIC → JPG 변환" },
] as const;

const CORE_SIX_TOOLS = [
  {
    num: "01",
    href: "/gov24-passport",
    icon: BookOpen,
    iconColor: "text-sky-300",
    glowClass: "icon-glow-sky",
    title: "정부24 여권사진",
    subtitle: "원본 배경 유지 · 413×531px · 500KB",
  },
  {
    num: "02",
    href: "/driver-license-photo",
    icon: Car,
    iconColor: "text-amber-300",
    glowClass: "icon-glow-amber",
    title: "운전면허증 사진",
    subtitle: "원본 배경 유지 · 350×450px · 250KB",
  },
  {
    num: "03",
    href: "/qnet-photo",
    icon: Award,
    iconColor: "text-violet-300",
    glowClass: "icon-glow-violet",
    title: "큐넷·자격증 원서",
    subtitle: "300×400px · 200KB 이하 자동 맞춤",
  },
  {
    num: "04",
    href: "/passport-photo",
    icon: UserCheck,
    iconColor: "text-cyan-300",
    glowClass: "icon-glow-cyan",
    title: "여권·4×6 인화 배치",
    subtitle: "원본 배경 크롭 · 4×6 인화지 8장",
  },
  {
    num: "05",
    href: "/id-masking",
    icon: ShieldCheck,
    iconColor: "text-emerald-300",
    glowClass: "icon-glow-cyan",
    title: "신분증·얼굴 가리기",
    subtitle: "불투명 검은 박스 · EXIF/GPS 자동 삭제",
  },
  {
    num: "06",
    href: "/remove-background",
    icon: Palette,
    iconColor: "text-pink-300",
    glowClass: "icon-glow-violet",
    title: "배경 편집 (프로필·SNS)",
    subtitle: "투명 PNG·단색·흐림 (이력서·프로필용)",
  },
] as const;

const WHY_FITMYPIX = [
  {
    icon: Lock,
    title: "개인정보 유출 0%",
    desc: "클라우드 AI와 달리 모든 얼굴 탐지·배경 분리·OCR·압축 연산이 사용자 브라우저(WebGPU/WASM)에서 100% 로컬 실행됩니다.",
  },
  {
    icon: Layers,
    title: "원스톱 업무 해결",
    desc: "얼굴 모자이크, 신분증 주민번호 가리기, AI 여권사진 화이트 배경, KB 용량 압축, HEIC 변환을 사이트 이동 없이 한곳에서 해결합니다.",
  },
  {
    icon: Sparkles,
    title: "평생 무료 핵심 기능",
    desc: "회원가입·로그인·워터마크·결제 유도 없이 브라우저만 열면 누구나 즉시 원본 해상도로 안전하게 저장할 수 있습니다.",
  },
];

const HOME_FAQ: PresetFaqItem[] = [
  {
    q: "여권·신분증·모자이크 작업 시 사진 파일이 외부 서버로 전송되나요?",
    a: "사진 파일은 서버로 전송되지 않습니다 (기기 내 브라우저 처리). 크롭·압축·얼굴 탐지·OCR·배경 분리 모두 사용자의 브라우저 메모리 안에서 직접 실행됩니다.",
  },
  {
    q: "공식 여권·주민등록증·운전면허 사진에서 AI 배경 교체를 지원하지 않는 이유는 무엇인가요?",
    a: "외교부 등 공식 신분증·여권 사진은 AI 편집·가공·배경 제거/합성 시 심사에서 반려될 수 있습니다. 흰색·단색 벽 앞에서 찍은 원본 배경 그대로 픽셀·용량·4×6 인화 배치만 맞추는 것이 안전합니다. 이력서·프로필·SNS용 배경 편집은 전용 배경 편집 도구에서 이용하실 수 있습니다.",
  },
  {
    q: "저장된 사진의 촬영 위치(GPS)와 기기 EXIF 정보도 삭제되나요?",
    a: "네. 모든 결과물은 HTML5 Canvas에서 새롭게 재인코딩되어 저장되므로 GPS 좌표, 스마트폰 기종, 촬영 시각 등 숨겨진 EXIF 메타데이터가 자동으로 제거됩니다.",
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
  const router = useRouter();
  const mainRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [selectedDest, setSelectedDest] = useState<string>(
    QUICK_DESTINATIONS[0].href
  );
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>("all");
  const [query, setQuery] = useState("");

  useScrollReveal(mainRef);

  const filteredPresets = useMemo(() => {
    const normalized = query.trim().toLowerCase().replace(/\s+/g, "");

    return presets.filter((preset) => {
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
  }, [presets, selectedCategory, query]);

  return (
    <main ref={mainRef} className="w-full">
      {/* ① Hero 섹션 + ② 신규 AI 킬러 기능 3종 쇼케이스 */}
      <section className="hero-dark-glow relative overflow-hidden text-white">
        <div
          aria-hidden="true"
          className="hero-glow-orb-a pointer-events-none absolute -top-24 left-1/2 h-[34rem] w-[52rem] -translate-x-1/2 rounded-full"
        />
        <div
          aria-hidden="true"
          className="hero-glow-orb-b pointer-events-none absolute top-1/3 left-1/2 h-[26rem] w-[44rem] -translate-x-1/2 rounded-full"
        />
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

        <div
          aria-hidden="true"
          className="hero-bottom-fade pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[160px] sm:h-[220px] lg:h-[260px]"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-12 pb-20 sm:px-6 sm:pt-16 sm:pb-28">
          {/* 중앙 Hero 헤드라인 + 3종 신뢰 배지 */}
          <div className="mx-auto max-w-3xl text-center">
            <div className="hero-rise hero-rise-1 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-200 backdrop-blur-md">
                <Lock className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2.3} />
                <span>사진 파일 서버 미전송 (브라우저 처리)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-xs font-semibold text-sky-100 backdrop-blur-md">
                <MapPinOff className="h-3.5 w-3.5 text-sky-300" strokeWidth={2.2} />
                <span>GPS/EXIF 자동 삭제</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1 text-xs font-semibold text-amber-100 backdrop-blur-md">
                <Zap className="h-3.5 w-3.5 text-amber-300" strokeWidth={2.2} />
                <span>회원가입·설치 없이 무료</span>
              </span>
            </div>

            <h1 className="hero-rise hero-rise-2 mt-6 text-2xl leading-[1.24] font-extrabold tracking-tight text-white sm:text-4xl sm:leading-[1.18] lg:text-[46px]">
              사진을 올리지 않고,{" "}
              <span className="bg-gradient-to-r from-white via-indigo-100 to-sky-200 bg-clip-text text-transparent">
                제출처에 맞게 끝낸다
              </span>
            </h1>

            <p className="hero-rise hero-rise-3 mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-indigo-100/82 sm:text-base lg:text-lg">
              사진 파일은 서버로 전송되지 않습니다 (기기 내 브라우저 처리). 원본
              배경을 유지한 여권·신분증 규격 맞춤, KB 용량 압축, 개인정보
              가리기를 한곳에서 처리하세요.
            </p>
          </div>

          {/* ① 최상단 빠른 시작: "어디에 제출하나요?" 선택기 + 파일 진입 */}
          <div className="hero-rise hero-rise-4 mx-auto mt-8 max-w-3xl rounded-3xl border border-white/15 bg-white/[0.07] p-4 shadow-2xl backdrop-blur-xl sm:p-6">
            <label
              htmlFor="home-destination-select"
              className="block text-left text-xs font-bold tracking-wide text-indigo-100/90 sm:text-sm"
            >
              어디에 제출하나요?
            </label>
            <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
              <select
                id="home-destination-select"
                value={selectedDest}
                onChange={(e) => setSelectedDest(e.target.value)}
                className="h-12 flex-1 rounded-2xl border border-white/20 bg-[#0d0a2b] px-4 text-sm font-semibold text-white focus:border-[#F5B400] focus:outline-none"
              >
                {QUICK_DESTINATIONS.map((dest) => (
                  <option key={dest.href} value={dest.href}>
                    {dest.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => router.push(selectedDest)}
                className="cta-gold-sheen inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#F5B400] px-6 text-sm font-extrabold text-[#07061A] shadow-sm hover:bg-[#FFC629]"
              >
                <ImagePlus className="h-4 w-4" />
                <span>사진 고르러 가기</span>
              </button>
            </div>
            <p className="mt-2.5 text-left text-[11px] text-indigo-200/75">
              기기 환경에 따라 처리 시간이 달라질 수 있습니다 · 공식 여권·신분증은 원본 배경 그대로 규격만 맞추세요.
            </p>
          </div>

          {/* ② 자주 쓰는 핵심 6개 도구 카드 */}
          <div className="hero-rise hero-rise-5 mx-auto mt-6 grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3">
            {CORE_SIX_TOOLS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.num}
                  href={item.href}
                  onMouseMove={handleCardPointerMove}
                  className="glass-hero-card glass-hero-card-float group flex flex-col items-start justify-between rounded-2xl p-4 text-left sm:p-5"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="chrome-kicker text-indigo-200/60 transition-colors group-hover:text-white">
                      {item.num}
                    </span>
                    <Icon
                      className={`${item.glowClass} h-5 w-5 ${item.iconColor} transition-transform duration-300 group-hover:scale-110`}
                      strokeWidth={1.9}
                    />
                  </div>
                  <div className="mt-3">
                    <span className="block text-sm font-extrabold tracking-tight text-white sm:text-base">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-[11px] leading-snug text-indigo-200/80 sm:text-xs">
                      {item.subtitle}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-5 text-center">
            <a
              href="#directory"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-100/90 transition-colors hover:text-white sm:text-sm"
            >
              <span>전체 {presets.length}개 제출처 규격 목록 보기</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10 sm:pb-20">
        {/* ③ 기존 핵심 기능 섹션 (리사이징 · KB 압축 · HEIC 변환 17종) */}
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
                RESIZE · KB COMPRESS · HEIC TO JPG
              </span>
              <h2
                id="directory-heading"
                className="mt-1.5 text-xl font-extrabold tracking-tight text-[#111827] sm:text-2xl"
              >
                제출처별 사진 리사이징 · 용량 압축 · HEIC 변환 ({presets.length}종)
              </h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                정부24·큐넷·운전면허·해외 비자 규격을 클릭 한 번으로 맞추세요.
              </p>
            </div>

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
                  placeholder="양식 검색 (여권, 큐넷, 100KB, HEIC...)"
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
          </div>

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
                      "--reveal-delay": `${Math.min(idx, 11) * 40}ms`,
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
                  className="inline-flex h-10 items-center rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-[#111827] hover:border-[#3B6EF6] hover:text-[#3B6EF6] sm:text-sm"
                >
                  필터 초기화
                </button>
                <Link
                  href="/custom-resize"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#120d36] px-5 text-xs font-semibold text-white hover:bg-[#1d1654] sm:text-sm"
                >
                  <span>자유 크기·용량(KB) 맞추기</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* ④ '왜 FitMyPix인가?' 3단 홍보 섹션 */}
        <section
          id="why-fitmypix"
          aria-labelledby="why-heading"
          className="mt-16 scroll-mt-24 sm:mt-20"
        >
          <div
            data-reveal
            className="flex flex-col gap-1 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <span className="chrome-kicker text-[#6B7280]">
                WHY FITMYPIX · 100% ON-DEVICE AI
              </span>
              <h2
                id="why-heading"
                className="mt-1.5 text-xl font-extrabold tracking-tight text-[#111827] sm:text-2xl"
              >
                왜 FitMyPix인가요?
              </h2>
            </div>
            <p className="text-sm text-[#6B7280]">
              민감한 얼굴·신분증 사진을 외부 서버에 맡기지 마세요.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {WHY_FITMYPIX.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  data-reveal
                  style={{ "--reveal-delay": `${idx * 70}ms` } as CSSProperties}
                  className="rounded-2xl border border-slate-200/75 bg-white p-6 shadow-2xs transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-sm"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-[#3B6EF6]">
                    <Icon className="h-5 w-5" strokeWidth={2.1} />
                  </span>
                  <h3 className="mt-4 text-base font-extrabold text-[#111827] sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* FAQ 섹션 (애드센스 여백 유지) */}
        <section
          id="faq"
          aria-labelledby="home-faq-heading"
          className="mt-16 scroll-mt-24 sm:mt-24"
        >
          <div className="rounded-3xl border border-slate-200/75 bg-white p-6 shadow-xs sm:p-8">
            <div className="mb-2 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F6FA] text-[#111827]">
                <CircleHelp className="h-5 w-5" strokeWidth={2} />
              </span>
              <div>
                <span className="chrome-kicker block text-[#6B7280]">
                  FREQUENTLY ASKED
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
