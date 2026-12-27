"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, ChevronDown, Frame, Globe, Menu, X } from "lucide-react";
import messages from "@/data/messages.ko.json";
import { EN_TO_KO_SLUG, KO_TO_EN_SLUG } from "@/lib/presets.en";
import {
  EN_TO_ZH_SLUG,
  KO_TO_ZH_SLUG,
  ZH_TO_EN_SLUG,
  ZH_TO_KO_SLUG,
} from "@/lib/presets.zh";

type SiteLocale = "ko" | "en" | "zh";

const LANGUAGE_OPTIONS: {
  code: SiteLocale;
  shortLabel: string;
  nativeLabel: string;
  subLabel: string;
  hrefLang: string;
}[] = [
  {
    code: "ko",
    shortLabel: "한국어",
    nativeLabel: "한국어",
    subLabel: "Korean",
    hrefLang: "ko",
  },
  {
    code: "en",
    shortLabel: "EN",
    nativeLabel: "English",
    subLabel: "English",
    hrefLang: "en",
  },
  {
    code: "zh",
    shortLabel: "中文",
    nativeLabel: "简体中文",
    subLabel: "Chinese",
    hrefLang: "zh-Hans",
  },
];

export function Header() {
  const pathname = usePathname() || "/";
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const locale: SiteLocale =
    pathname === "/zh" || pathname.startsWith("/zh/")
      ? "zh"
      : pathname === "/en" || pathname.startsWith("/en/")
        ? "en"
        : "ko";

  useEffect(() => {
    setLangMenuOpen(false);
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!langMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLangMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [langMenuOpen]);

  const getSwitchHref = (target: SiteLocale): string => {
    if (target === locale) return pathname;

    if (locale === "ko") {
      const slug = pathname.replace(/^\/+|\/+$/g, "");
      if (
        slug === "about" ||
        slug === "privacy" ||
        slug === "terms" ||
        slug === "face-blur" ||
        slug === "id-masking" ||
        slug === "passport-photo"
      ) {
        return target === "en" ? `/en/${slug}` : "/zh";
      }
      if (target === "en") {
        const mapped = slug ? KO_TO_EN_SLUG[slug] : undefined;
        return mapped ? `/en/${mapped}` : "/en";
      }
      const mapped = slug ? KO_TO_ZH_SLUG[slug] : undefined;
      return mapped ? `/zh/${mapped}` : "/zh";
    }

    if (locale === "en") {
      const enSlug = pathname.replace(/^\/en\/?|\/+$/g, "");
      if (
        enSlug === "about" ||
        enSlug === "privacy" ||
        enSlug === "terms" ||
        enSlug === "face-blur" ||
        enSlug === "id-masking" ||
        enSlug === "passport-photo"
      ) {
        return target === "ko" ? `/${enSlug}` : "/zh";
      }
      if (target === "ko") {
        const mapped = enSlug ? EN_TO_KO_SLUG[enSlug] : undefined;
        return mapped ? `/${mapped}` : "/";
      }
      const mapped = enSlug ? EN_TO_ZH_SLUG[enSlug] : undefined;
      return mapped ? `/zh/${mapped}` : "/zh";
    }

    // locale === "zh"
    const zhSlug = pathname.replace(/^\/zh\/?|\/+$/g, "");
    if (target === "ko") {
      const mapped = zhSlug ? ZH_TO_KO_SLUG[zhSlug] : undefined;
      return mapped ? `/${mapped}` : "/";
    }
    const mapped = zhSlug ? ZH_TO_EN_SLUG[zhSlug] : undefined;
    return mapped ? `/en/${mapped}` : "/en";
  };

  const currentLang =
    LANGUAGE_OPTIONS.find((item) => item.code === locale) ??
    LANGUAGE_OPTIONS[0];

  const homeHref = locale === "zh" ? "/zh" : locale === "en" ? "/en" : "/";
  const passportHref =
    locale === "en" || locale === "zh" ? "/en/passport-photo" : "/passport-photo";
  const faceBlurHref =
    locale === "en" || locale === "zh" ? "/en/face-blur" : "/face-blur";
  const idMaskingHref =
    locale === "en" || locale === "zh" ? "/en/id-masking" : "/id-masking";
  const resizeHref =
    locale === "zh"
      ? "/zh#directory"
      : locale === "en"
        ? "/en#directory"
        : "/#directory";

  const labels =
    locale === "zh"
      ? {
          homeAria: "返回 FitMyPix 首页",
          navAria: "主导航",
          passport: "证件照",
          faceBlur: "人脸打码",
          idMasking: "证件打码",
          resize: "尺寸调整",
          langAria: "切换语言",
          menuAria: "打开菜单",
        }
      : locale === "en"
        ? {
            homeAria: "FitMyPix Home",
            navAria: "Main navigation",
            passport: "Passport",
            faceBlur: "Face Blur",
            idMasking: "ID Masking",
            resize: "Resize",
            langAria: "Switch language",
            menuAria: "Toggle navigation menu",
          }
        : {
            homeAria: "FitMyPix 홈으로 이동",
            navAria: "주요 메뉴",
            passport: "여권사진",
            faceBlur: "얼굴 모자이크",
            idMasking: "신분증 마스킹",
            resize: "리사이징",
            langAria: "언어 선택",
            menuAria: "메뉴 열기",
          };

  const navItems = [
    { href: passportHref, label: labels.passport, isNew: true },
    { href: faceBlurHref, label: labels.faceBlur, isNew: true },
    { href: idMaskingHref, label: labels.idMasking, isNew: true },
    { href: resizeHref, label: labels.resize, isNew: false },
  ];

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled
          ? "border-white/15 bg-[#07061a]/92 shadow-[0_8px_30px_rgba(4,3,20,0.35)]"
          : "border-white/8 bg-[#07061a]/82"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        {/* 좌측: FitMyPix 로고 */}
        <Link
          href={homeHref}
          className="inline-flex shrink-0 items-center gap-2.5 text-white transition-opacity hover:opacity-90"
          aria-label={labels.homeAria}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#3B6EF6] text-white shadow-[0_0_18px_rgba(99,102,241,0.45)] sm:h-9 sm:w-9">
            <Frame className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.2} />
          </span>
          <span className="text-base font-extrabold tracking-tight text-white sm:text-lg">
            {messages.brand.name}
          </span>
        </Link>

        {/* 중앙: 4대 핵심 메뉴 (데스크톱) */}
        <nav
          aria-label={labels.navAria}
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => {
            const isCurrent = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                  isCurrent
                    ? "bg-white/14 text-white"
                    : "text-indigo-100/85 hover:bg-white/8 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* 우측: 지구본 언어 드롭다운 + 모바일 햄버거 메뉴 */}
        <div className="flex items-center gap-2">
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={langMenuOpen}
              aria-label={labels.langAria}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 text-xs font-semibold text-indigo-100 transition-colors hover:border-white/30 hover:bg-white/12 hover:text-white sm:h-10 sm:px-3.5"
            >
              <Globe
                className="h-3.5 w-3.5 shrink-0 text-sky-300 sm:h-4 sm:w-4"
                strokeWidth={2}
              />
              <span>{currentLang.shortLabel}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-indigo-200/75 transition-transform duration-150 ${
                  langMenuOpen ? "rotate-180 text-white" : ""
                }`}
              />
            </button>

            {langMenuOpen && (
              <div
                role="menu"
                aria-label={labels.langAria}
                className="absolute right-0 z-50 mt-2 w-44 origin-top-right rounded-2xl border border-white/15 bg-[#0f0c2b]/95 p-1.5 shadow-2xl backdrop-blur-xl ring-1 ring-black/30"
              >
                {LANGUAGE_OPTIONS.map((option) => {
                  const isActive = option.code === locale;
                  return (
                    <Link
                      key={option.code}
                      role="menuitem"
                      href={getSwitchHref(option.code)}
                      hrefLang={option.hrefLang}
                      onClick={() => setLangMenuOpen(false)}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                        isActive
                          ? "bg-indigo-500/25 font-bold text-white"
                          : "font-medium text-indigo-100/85 hover:bg-white/8 hover:text-white"
                      }`}
                    >
                      <span className="flex flex-col leading-tight">
                        <span>{option.nativeLabel}</span>
                        <span className="mt-0.5 text-[11px] font-normal text-indigo-200/60">
                          {option.subLabel}
                        </span>
                      </span>
                      {isActive && (
                        <Check
                          className="h-4 w-4 shrink-0 text-[#F5B400]"
                          strokeWidth={2.5}
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            href={passportHref}
            className="cta-gold-sheen hidden h-9 items-center justify-center rounded-full bg-[#F5B400] px-4 text-xs font-bold text-[#07061A] shadow-[0_0_20px_rgba(245,180,0,0.28)] hover:bg-[#FFC629] sm:inline-flex sm:h-10 sm:px-5 sm:text-sm"
          >
            {labels.passport}
          </Link>

          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-expanded={mobileNavOpen}
            aria-label={labels.menuAria}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white transition-colors hover:bg-white/15 md:hidden"
          >
            {mobileNavOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* 모바일(390px) 드롭다운 4대 메뉴 */}
      {mobileNavOpen && (
        <nav
          aria-label={labels.navAria}
          className="border-t border-white/10 bg-[#0b0924]/98 px-4 py-3 backdrop-blur-xl md:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/12"
              >
                <span className="truncate">{item.label}</span>
                {item.isNew && (
                  <span className="ml-1.5 shrink-0 rounded-full bg-[#F5B400]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#F5B400]">
                    NEW
                  </span>
                )}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
