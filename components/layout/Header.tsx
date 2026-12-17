"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, ChevronDown, Frame, Globe, Lock } from "lucide-react";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const locale: SiteLocale =
    pathname === "/zh" || pathname.startsWith("/zh/")
      ? "zh"
      : pathname === "/en" || pathname.startsWith("/en/")
        ? "en"
        : "ko";

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  // 현재 경로에 맞춰 대상 언어의 최적 대응 페이지 URL 계산
  const getSwitchHref = (target: SiteLocale): string => {
    if (target === locale) return pathname;

    if (locale === "ko") {
      const slug = pathname.replace(/^\/+|\/+$/g, "");
      if (target === "en") {
        const mapped = slug ? KO_TO_EN_SLUG[slug] : undefined;
        return mapped ? `/en/${mapped}` : "/en";
      }
      const mapped = slug ? KO_TO_ZH_SLUG[slug] : undefined;
      return mapped ? `/zh/${mapped}` : "/zh";
    }

    if (locale === "en") {
      const enSlug = pathname.replace(/^\/en\/?|\/+$/g, "");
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
  const directoryHref =
    locale === "zh"
      ? "/zh#directory"
      : locale === "en"
        ? "/en#directory"
        : "/#directory";
  const toolHref =
    locale === "zh"
      ? "/zh/heic-to-jpg"
      : locale === "en"
        ? "/en/heic-to-jpg"
        : "/custom-resize";
  const startHref =
    locale === "zh"
      ? "/zh/china-passport-photo"
      : locale === "en"
        ? "/en/us-visa-photo"
        : "/gov24-passport";

  const labels =
    locale === "zh"
      ? {
          homeAria: "返回 FitMyPix 首页",
          navAria: "主导航",
          allPresets: "全部规格",
          quickTool: "HEIC 转 JPG",
          localBadge: "100% 本地处理",
          localTitle: "所有图片均在您的浏览器本地处理，绝不上传服务器。",
          startNow: "立即开始",
          langAria: "切换语言",
        }
      : locale === "en"
        ? {
            homeAria: "FitMyPix Home",
            navAria: "Main navigation",
            allPresets: "All Presets",
            quickTool: "HEIC to JPG",
            localBadge: "100% Local",
            localTitle:
              "All images are processed 100% locally in your browser. Zero server uploads.",
            startNow: "Start Now",
            langAria: "Switch language",
          }
        : {
            homeAria: "FitMyPix 홈으로 이동",
            navAria: "주요 메뉴",
            allPresets: "전체 규격",
            quickTool: "자유 압축",
            localBadge: "100% 로컬 처리",
            localTitle:
              "모든 이미지 변환은 브라우저 내에서만 처리되며 서버로 전송되지 않습니다.",
            startNow: "바로 시작",
            langAria: "언어 선택",
          };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href={homeHref}
            className="inline-flex items-center gap-2.5 text-[#111827] transition-opacity hover:opacity-85"
            aria-label={labels.homeAria}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3B6EF6] text-white shadow-xs">
              <Frame className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-[#111827]">
              {messages.brand.name}
            </span>
          </Link>

          <nav
            aria-label={labels.navAria}
            className="hidden items-center gap-1 md:flex"
          >
            <Link
              href={directoryHref}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-[#6B7280] transition-colors hover:bg-[#F4F6FA] hover:text-[#111827]"
            >
              {labels.allPresets}
            </Link>
            <Link
              href={toolHref}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-[#6B7280] transition-colors hover:bg-[#F4F6FA] hover:text-[#111827]"
            >
              {labels.quickTool}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* 100% 로컬 처리 안심 배지 */}
          <div
            className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex"
            title={labels.localTitle}
          >
            <Lock
              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
              strokeWidth={2.3}
            />
            <span>{labels.localBadge}</span>
          </div>

          {/* 지구본 아이콘 다국어 드롭다운 선택기 */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={labels.langAria}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/90 bg-[#F4F6FA] px-3 text-xs font-bold text-[#111827] transition-colors hover:border-[#3B6EF6]/40 hover:bg-white sm:h-10 sm:px-3.5"
            >
              <Globe
                className="h-4 w-4 shrink-0 text-[#3B6EF6]"
                strokeWidth={2.1}
              />
              <span>{currentLang.shortLabel}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#6B7280] transition-transform duration-150 ${
                  menuOpen ? "rotate-180 text-[#3B6EF6]" : ""
                }`}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label={labels.langAria}
                className="absolute right-0 z-50 mt-2 w-44 origin-top-right rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xl ring-1 ring-black/5"
              >
                {LANGUAGE_OPTIONS.map((option) => {
                  const isActive = option.code === locale;
                  return (
                    <Link
                      key={option.code}
                      role="menuitem"
                      href={getSwitchHref(option.code)}
                      hrefLang={option.hrefLang}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                        isActive
                          ? "bg-blue-50/80 font-bold text-[#3B6EF6]"
                          : "font-medium text-[#111827] hover:bg-[#F4F6FA]"
                      }`}
                    >
                      <span className="flex flex-col leading-tight">
                        <span>{option.nativeLabel}</span>
                        <span className="mt-0.5 text-[11px] font-normal text-[#6B7280]">
                          {option.subLabel}
                        </span>
                      </span>
                      {isActive && (
                        <Check
                          className="h-4 w-4 shrink-0 text-[#3B6EF6]"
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
            href={startHref}
            className="inline-flex h-9 items-center justify-center rounded-full bg-[#3B6EF6] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#2554D6] sm:h-10 sm:px-5 sm:text-sm"
          >
            {labels.startNow}
          </Link>
        </div>
      </div>
    </header>
  );
}
