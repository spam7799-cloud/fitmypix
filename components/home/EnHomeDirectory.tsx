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
  CircleHelp,
  Flag,
  Globe,
  ImagePlus,
  Layers,
  Lock,
  MapPinOff,
  Palette,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  X,
  Zap,
} from "lucide-react";
import { useScrollReveal } from "@/components/motion/useScrollReveal";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import type { EnPreset, EnPresetCategory, PresetFaqItem } from "@/lib/types";

interface EnHomeDirectoryProps {
  presets: EnPreset[];
}

type EnFilterCategory = "all" | EnPresetCategory;

const CATEGORY_TABS: { id: EnFilterCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "us", label: "US" },
  { id: "uk-eu", label: "UK/EU" },
  { id: "india", label: "India" },
  { id: "global", label: "Global" },
  { id: "tools", label: "Tools" },
];

const EN_QUICK_DESTINATIONS = [
  { href: "/en/ds-160-photo-tool", label: "US Visa DS-160 Photo (Original BG · 600×600px · <240KB)" },
  { href: "/en/uk-eu-passport-photo", label: "UK / Schengen / AU Passport (35×45mm · <200KB)" },
  { href: "/en/passport-photo", label: "Passport 4×6 Print Sheet (Original BG · 6 or 8 photos)" },
  { href: "/en/compress-20kb", label: "Compress Image to 20KB (Exam & Form Portals)" },
  { href: "/en/compress-100kb", label: "Compress Image to 100KB (Passport & Documents)" },
  { href: "/en/id-masking", label: "ID & Document Redaction (Opaque Solid Black Box)" },
  { href: "/en/face-blur", label: "Auto Face Blur (Group & Travel Photos)" },
  { href: "/en/remove-background", label: "Background Editor — Resumes, Profiles & SNS" },
  { href: "/en/heic-to-jpg", label: "iPhone HEIC to JPG Converter" },
] as const;

const EN_CORE_SIX_TOOLS = [
  {
    num: "01",
    href: "/en/ds-160-photo-tool",
    icon: Flag,
    iconColor: "text-sky-300",
    glowClass: "icon-glow-sky",
    title: "US Visa / DS-160",
    subtitle: "Original BG · 600×600px · Under 240KB",
  },
  {
    num: "02",
    href: "/en/uk-eu-passport-photo",
    icon: Globe,
    iconColor: "text-violet-300",
    glowClass: "icon-glow-violet",
    title: "UK / EU Passport",
    subtitle: "Original BG · 35×45mm · Under 200KB",
  },
  {
    num: "03",
    href: "/en/compress-20kb",
    icon: SlidersHorizontal,
    iconColor: "text-amber-300",
    glowClass: "icon-glow-amber",
    title: "Exact KB Compression",
    subtitle: "10KB–100KB precision local compressor",
  },
  {
    num: "04",
    href: "/en/passport-photo",
    icon: UserCheck,
    iconColor: "text-cyan-300",
    glowClass: "icon-glow-cyan",
    title: "Passport 4×6 Sheet",
    subtitle: "Original BG crop · 6 or 8 cut print layout",
  },
  {
    num: "05",
    href: "/en/id-masking",
    icon: ShieldCheck,
    iconColor: "text-emerald-300",
    glowClass: "icon-glow-cyan",
    title: "ID & Face Redaction",
    subtitle: "Solid black boxes · Auto EXIF/GPS strip",
  },
  {
    num: "06",
    href: "/en/remove-background",
    icon: Palette,
    iconColor: "text-pink-300",
    glowClass: "icon-glow-violet",
    title: "Background Editor",
    subtitle: "Transparent PNG & colors (Resumes / SNS)",
  },
] as const;

const WHY_FITMYPIX = [
  {
    icon: Lock,
    title: "0% Privacy Leak Risk",
    desc: "Unlike cloud AI editors, all face detection, portrait matting, OCR, and compression run locally inside your browser (WebGPU/WASM).",
  },
  {
    icon: Layers,
    title: "All-in-One Photo Workflow",
    desc: "Handle face blurring, ID redaction, white-background passport photos, strict KB compression, and HEIC conversion in one workspace.",
  },
  {
    icon: Sparkles,
    title: "Free Core Tools Forever",
    desc: "No sign-up, no watermarks, and no paywalls—open your browser and download clean full-resolution results instantly.",
  },
];

const EN_HOME_FAQ: PresetFaqItem[] = [
  {
    q: "Are my photo files ever uploaded to a server?",
    a: "Your photo files are never uploaded to a server (processed locally in your browser). Cropping, KB compression, face detection, OCR, and background editing run directly inside your device memory.",
  },
  {
    q: "Why is AI background replacement disabled on official passport and visa presets?",
    a: "Many government and embassy portals reject AI-edited or background-replaced passport and visa photos. Keeping your original plain-wall background while formatting crop, DPI, and KB size reduces rejection risk. For resumes, profiles, and SNS, use our dedicated Background Editor.",
  },
  {
    q: "Does FitMyPix strip hidden GPS coordinates and EXIF camera data?",
    a: "Yes. All exported images are cleanly re-encoded through HTML5 Canvas, automatically stripping GPS location, camera model, and timestamps.",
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
  const router = useRouter();
  const mainRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [selectedDest, setSelectedDest] = useState<string>(
    EN_QUICK_DESTINATIONS[0].href
  );
  const [selectedCategory, setSelectedCategory] =
    useState<EnFilterCategory>("all");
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
      {/* 1. Hero Section + 2. New 3 AI Killer Showcase Cards */}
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
          <div className="mx-auto max-w-3xl text-center">
            <div className="hero-rise hero-rise-1 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-200 backdrop-blur-md">
                <Lock className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2.3} />
                <span>Photo Files Never Uploaded (Browser-Local)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-xs font-semibold text-sky-100 backdrop-blur-md">
                <MapPinOff className="h-3.5 w-3.5 text-sky-300" strokeWidth={2.2} />
                <span>Auto GPS/EXIF Strip</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1 text-xs font-semibold text-amber-100 backdrop-blur-md">
                <Zap className="h-3.5 w-3.5 text-amber-300" strokeWidth={2.2} />
                <span>Free · No Sign-Up</span>
              </span>
            </div>

            <h1 className="hero-rise hero-rise-2 mt-6 text-2xl leading-[1.2] font-extrabold tracking-tight text-white sm:text-4xl sm:leading-[1.15] lg:text-[46px]">
              Format &amp; Protect Photos Privately —{" "}
              <span className="bg-gradient-to-r from-white via-indigo-100 to-sky-200 bg-clip-text text-transparent">
                Without Uploading
              </span>
            </h1>

            <p className="hero-rise hero-rise-3 mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-indigo-100/82 sm:text-base lg:text-lg">
              Your photo files are never uploaded to a server (processed locally
              in your browser). Keep original backgrounds for official IDs,
              compress KB size, or redact sensitive details.
            </p>
          </div>

          {/* 1. Quick-Start Destination Selector */}
          <div className="hero-rise hero-rise-4 mx-auto mt-8 max-w-3xl rounded-3xl border border-white/15 bg-white/[0.07] p-4 shadow-2xl backdrop-blur-xl sm:p-6">
            <label
              htmlFor="en-home-destination-select"
              className="block text-left text-xs font-bold tracking-wide text-indigo-100/90 sm:text-sm"
            >
              Where are you submitting your photo?
            </label>
            <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
              <select
                id="en-home-destination-select"
                value={selectedDest}
                onChange={(e) => setSelectedDest(e.target.value)}
                className="h-12 flex-1 rounded-2xl border border-white/20 bg-[#0d0a2b] px-4 text-sm font-semibold text-white focus:border-[#F5B400] focus:outline-none"
              >
                {EN_QUICK_DESTINATIONS.map((dest) => (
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
                <span>Open Tool</span>
              </button>
            </div>
            <p className="mt-2.5 text-left text-[11px] text-indigo-200/75">
              Processing time may vary by device · Keep your original plain-wall background for official passport &amp; visa checks.
            </p>
          </div>

          {/* 2. Core 6 Tool Cards */}
          <div className="hero-rise hero-rise-5 mx-auto mt-6 grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3">
            {EN_CORE_SIX_TOOLS.map((item) => {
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
              <span>Browse all {presets.length} global formats</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10 sm:pb-20">
        {/* 3. Existing Core Resizing, KB Compression & HEIC Directory */}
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
                RESIZE · KB COMPRESS · HEIC TO JPG
              </span>
              <h2
                id="en-directory-heading"
                className="mt-1.5 text-xl font-extrabold tracking-tight text-[#111827] sm:text-2xl"
              >
                Passport Resizing, KB Compression &amp; HEIC Tools (
                {presets.length} Formats)
              </h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                Select any preset below to jump straight to its dedicated
                300 DPI converter.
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
                  placeholder="Search (DS-160, 20KB, Signature...)"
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

          <div
            role="tablist"
            aria-label="Category filter"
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
              aria-label="Supported photo formats"
              className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {filteredPresets.map((preset, idx) => (
                <Link
                  key={preset.slug}
                  href={`/en/${preset.slug}`}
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
                  className="inline-flex h-10 items-center rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-[#111827] hover:border-[#3B6EF6] hover:text-[#3B6EF6] sm:text-sm"
                >
                  Reset Filters
                </button>
                <Link
                  href="/en/compress-100kb"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#120d36] px-5 text-xs font-semibold text-white hover:bg-[#1d1654] sm:text-sm"
                >
                  <span>Compress to 100KB</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* 4. Why FitMyPix? 3-Column Comparison Section */}
        <section
          id="why-fitmypix"
          aria-labelledby="en-why-heading"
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
                id="en-why-heading"
                className="mt-1.5 text-xl font-extrabold tracking-tight text-[#111827] sm:text-2xl"
              >
                Why Choose FitMyPix?
              </h2>
            </div>
            <p className="text-sm text-[#6B7280]">
              Keep sensitive portraits and ID scans off third-party clouds.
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

        {/* FAQ Section */}
        <section
          id="faq"
          aria-labelledby="en-home-faq-heading"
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
