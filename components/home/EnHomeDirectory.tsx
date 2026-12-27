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
  CircleHelp,
  Download,
  FileImage,
  Flag,
  Globe,
  Lock,
  ScanFace,
  Search,
  SlidersHorizontal,
  Upload,
  X,
} from "lucide-react";
import { useScrollReveal } from "@/components/motion/useScrollReveal";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import type { EnPreset, EnPresetCategory, PresetFaqItem } from "@/lib/types";

interface EnHomeDirectoryProps {
  presets: EnPreset[];
}

type EnFilterCategory = "all" | "passport-visa" | EnPresetCategory;

const CATEGORY_TABS: {
  id: Exclude<EnFilterCategory, "passport-visa">;
  label: string;
}[] = [
  { id: "all", label: "All" },
  { id: "us", label: "US" },
  { id: "uk-eu", label: "UK/EU" },
  { id: "india", label: "India" },
  { id: "global", label: "Global" },
  { id: "tools", label: "Tools" },
];

const TRUST_METRICS = [
  { value: "0 byte", label: "Sent to Servers" },
  { value: "29+", label: "Official Presets" },
  { value: "10KB~", label: "Exact KB Compression" },
  { value: "$0", label: "No Sign-up Needed" },
  { value: "Local", label: "In-Browser Engine" },
];

const GUIDE_STEPS = [
  {
    step: "01",
    icon: Upload,
    title: "Select Any Photo (HEIC Ready)",
    desc: "Upload JPG, PNG, WebP, or iPhone .heic photos directly without installing any software.",
  },
  {
    step: "02",
    icon: ScanFace,
    title: "Align with Official Guides",
    desc: "Crop to exact 2×2 inch, 35×45mm, or square ratios using translucent head & eye guides.",
  },
  {
    step: "03",
    icon: Download,
    title: "Save 300DPI & Exact KB JPG",
    desc: "Hit strict KB limits automatically and save straight to your device.",
  },
];

const EN_HOME_FAQ: PresetFaqItem[] = [
  {
    q: "Are my passport or visa photos ever uploaded to a server?",
    a: "Never. FitMyPix processes every crop, HEIC conversion, and KB compression 100% locally inside your browser memory. Even if you disconnect from the internet after loading the page, conversion continues to work privately.",
  },
  {
    q: "Can I convert iPhone HEIC photos directly without installing an app?",
    a: "Yes. Simply pick any .heic image from your iPhone or Mac—FitMyPix converts it to standard 300 DPI JPG locally and matches your chosen portal's pixel and KB limits in one step.",
  },
  {
    q: "How does FitMyPix guarantee exact pixel dimensions and KB file-size limits?",
    a: "Each preset page locks the official aspect ratio, outputs exact target pixels with 300 DPI JFIF metadata, and runs binary-search JPG compression so your file stays strictly under limits like 50KB, 100KB, or 240KB.",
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

export function EnHomeDirectory({ presets }: EnHomeDirectoryProps) {
  const mainRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [selectedCategory, setSelectedCategory] =
    useState<EnFilterCategory>("all");
  const [query, setQuery] = useState("");

  useScrollReveal(mainRef);

  const filteredPresets = useMemo(() => {
    const normalized = query.trim().toLowerCase().replace(/\s+/g, "");

    return presets.filter((preset) => {
      if (selectedCategory === "passport-visa") {
        if (preset.category === "tools") {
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

  const scrollToDirectory = (nextCategory?: EnFilterCategory) => {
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
      {/* 1. Above the Fold: Lightweight Kinetic Dark Glow Hero + 4 Glass Cards + 5-Column Trust Bar */}
      <section className="hero-dark-glow relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden text-white">
        {/* Pure-CSS GPU-composited breathing ambient glow orbs */}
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

        <div className="relative z-10 mx-auto my-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <div className="hero-rise hero-rise-1 inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-indigo-100/95 backdrop-blur-md">
              <span
                aria-hidden="true"
                className="live-dot-pulse h-2 w-2 rounded-full bg-emerald-400"
              />
              <Lock className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2.3} />
              <span>100% Local Browser Processing · Zero Server Uploads</span>
            </div>

            <h1 className="hero-rise hero-rise-2 mt-6 text-3xl leading-[1.16] font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12] lg:text-[54px]">
              5-Second Passport &amp; Visa
              <br />
              <span className="bg-gradient-to-r from-white via-indigo-100 to-sky-200 bg-clip-text text-transparent">
                Photo Resizer — 100% Local
              </span>
            </h1>

            <p className="hero-rise hero-rise-3 mx-auto mt-5 max-w-xl text-sm leading-relaxed text-indigo-100/78 sm:text-base sm:leading-relaxed lg:text-lg">
              Match official pixel dimensions, 300 DPI, and strict KB limits automatically.
              <br className="hidden sm:inline" /> Your photos never leave your device—everything runs privately in your browser.
            </p>

            {/* Dual Pill CTA Buttons */}
            <div className="hero-rise hero-rise-4 mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => scrollToDirectory("all")}
                className="inline-flex h-12 min-w-[164px] items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-6 text-sm font-semibold text-white backdrop-blur-md transition-[transform,background-color,border-color] duration-200 hover:-translate-y-0.5 hover:border-white/45 hover:bg-white/10 active:scale-[0.98] sm:h-13 sm:px-7 sm:text-base"
              >
                <span>View All Presets</span>
              </button>

              <Link
                href="/en/us-visa-photo"
                className="cta-gold-sheen inline-flex h-12 min-w-[164px] items-center justify-center gap-2 rounded-full bg-[#F5B400] px-7 text-sm font-bold text-[#07061A] shadow-[0_0_30px_rgba(245,180,0,0.34)] hover:bg-[#FFC629] hover:shadow-[0_0_40px_rgba(245,180,0,0.5)] sm:h-13 sm:px-8 sm:text-base"
              >
                <Upload className="h-4 w-4" strokeWidth={2.4} />
                <span>Upload Photo</span>
              </Link>
            </div>
          </div>

          {/* 4 Pointer-Spotlight Glassmorphism Feature Cards (4 cols desktop, 2x2 mobile) */}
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
              <Globe
                className="icon-glow-sky h-7 w-7 text-sky-300 transition-transform duration-300 group-hover:scale-110 sm:h-8 sm:w-8"
                strokeWidth={1.85}
              />
              <span className="text-sm font-semibold tracking-tight text-white sm:text-[15px]">
                Passport &amp; Visa
              </span>
            </button>

            <Link
              href="/en/us-visa-photo"
              onMouseMove={handleCardPointerMove}
              className="glass-hero-card group flex flex-col items-center justify-center gap-3.5 rounded-2xl px-4 py-6 text-center sm:py-7"
            >
              <span className="chrome-kicker absolute top-3 left-3.5 text-indigo-200/45 transition-colors duration-200 group-hover:text-violet-300/90">
                02
              </span>
              <Flag
                className="icon-glow-violet h-7 w-7 text-violet-300 transition-transform duration-300 group-hover:scale-110 sm:h-8 sm:w-8"
                strokeWidth={1.85}
              />
              <span className="text-sm font-semibold tracking-tight text-white sm:text-[15px]">
                US 2x2 / DS-160
              </span>
            </Link>

            <Link
              href="/en/heic-to-jpg"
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
                HEIC to JPG
              </span>
            </Link>

            <Link
              href="/en/compress-100kb"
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
                Custom KB Resize
              </span>
            </Link>
          </div>
        </div>

        {/* Bottom Trust Metrics Strip (5 cols desktop, 2-3 cols mobile) */}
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

      {/* Generous steady spacing between Hero & Directory (future AdSense ready, no fixed px boxes) */}
      <div className="mx-auto max-w-6xl px-4 pt-16 pb-16 sm:px-6 sm:pt-24 sm:pb-20 lg:pt-28">
        {/* 2. Slim 4-Column Single-Line Pill Links (all <a> tags rendered in initial HTML) */}
        <section
          id="directory"
          aria-labelledby="en-directory-heading"
          className="scroll-mt-24"
        >
          <div
            data-reveal
            className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 md:flex-row md:items-end md:justify-between"
          >
            <div>
              <span className="chrome-kicker text-[#6B7280]">
                01 / OFFICIAL DIRECTORY · {presets.length} PRESETS
              </span>
              <h2
                id="en-directory-heading"
                className="mt-1.5 text-xl font-extrabold tracking-tight text-[#111827] sm:text-2xl"
              >
                All Supported Photo Presets ({presets.length})
              </h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                Select any format to open its dedicated resizer and spec guide.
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
                  placeholder="Search US, UK, India, 50KB, HEIC..."
                  aria-label="Search photo presets"
                  className="h-8 min-w-0 flex-1 bg-transparent text-sm text-[#111827] placeholder:text-[#6B7280]/70 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[#6B7280] transition-colors hover:bg-slate-200 hover:text-[#111827]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Slim Category Filter Chips */}
          <div
            role="tablist"
            aria-label="Filter presets by country or tool"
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
                <span>Passport &amp; Visa Only</span>
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* 4-Column Slim Single-Line Pill Links (55ms staggered scroll reveal, unique URL routing) */}
          {filteredPresets.length > 0 ? (
            <nav
              aria-label="Supported photo presets links"
              className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {filteredPresets.map((preset, idx) => (
                <Link
                  key={preset.slug}
                  href={`/en/${preset.slug}`}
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
                No matching preset found. Try another keyword or use our 100KB
                compressor.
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
                  Reset Filters
                </button>
                <Link
                  href="/en/compress-100kb"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#120d36] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#1d1654] sm:text-sm"
                >
                  <span>Compress to 100KB</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}

          {/* New Local AI Passport & Privacy Redaction Tools */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Link
              href="/en/passport-photo"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-amber-200/90 bg-white px-5 py-4 shadow-2xs transition-colors hover:border-amber-500 hover:bg-amber-50/35"
            >
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                  NEW · Local AI White BG
                </span>
                <p className="mt-1.5 text-sm font-extrabold text-[#111827] group-hover:text-amber-700 sm:text-base">
                  AI Passport Photo Maker (4×6)
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  Pick person · Auto crop · White BG · 4×6 print sheet
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-amber-600" />
            </Link>

            <Link
              href="/en/face-blur"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-white px-5 py-4 shadow-2xs transition-colors hover:border-[#3B6EF6] hover:bg-indigo-50/35"
            >
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#3B6EF6]">
                  NEW · Local AI Privacy
                </span>
                <p className="mt-1.5 text-sm font-extrabold text-[#111827] group-hover:text-[#3B6EF6] sm:text-base">
                  Private Online Face Blur &amp; Pixelate
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  Auto AI face detection · Click to unblur · EXIF/GPS auto-strip
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#3B6EF6]" />
            </Link>

            <Link
              href="/en/id-masking"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-white px-5 py-4 shadow-2xs transition-colors hover:border-emerald-500 hover:bg-emerald-50/35"
            >
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  NEW · Document Security
                </span>
                <p className="mt-1.5 text-sm font-extrabold text-[#111827] group-hover:text-emerald-700 sm:text-base">
                  ID Card, Document &amp; Plate Redaction
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  Solid black box drag masking · 0 bytes uploaded · Strip EXIF
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-emerald-600" />
            </Link>
          </div>
        </section>

        {/* 3. Concise 3-Step Local Guide */}
        <section
          id="guide"
          aria-labelledby="en-home-guide-heading"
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
                id="en-home-guide-heading"
                className="mt-1.5 text-xl font-extrabold tracking-tight text-[#111827] sm:text-2xl"
              >
                3 Steps to Pass Official Photo Portals
              </h2>
            </div>
            <p className="text-sm text-[#6B7280]">
              Everything runs privately inside your browser memory.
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

        {/* Generous steady spacing above FAQ (future AdSense ready, no distracting motion) */}
        <section
          id="faq"
          aria-labelledby="en-home-faq-heading"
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
                  id="en-home-faq-heading"
                  className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl"
                >
                  Frequently Asked Questions
                </h2>
              </div>
            </div>

            <FaqAccordion items={EN_HOME_FAQ} />
          </div>
        </section>
      </div>
    </main>
  );
}
