"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Check,
  ChevronDown,
  Frame,
  Globe,
  Lock,
  Menu,
  ScanFace,
  ShieldCheck,
  Square,
  X,
} from "lucide-react";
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
  const [privacyMenuOpen, setPrivacyMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const privacyDropdownRef = useRef<HTMLDivElement>(null);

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
    setPrivacyMenuOpen(false);
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!langMenuOpen && !privacyMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        langDropdownRef.current &&
        !langDropdownRef.current.contains(target)
      ) {
        setLangMenuOpen(false);
      }
      if (
        privacyDropdownRef.current &&
        !privacyDropdownRef.current.contains(target)
      ) {
        setPrivacyMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLangMenuOpen(false);
        setPrivacyMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [langMenuOpen, privacyMenuOpen]);

  const getSwitchHref = (target: SiteLocale): string => {
    if (target === locale) return pathname;

    if (locale === "ko") {
      const slug = pathname.replace(/^\/+|\/+$/g, "");
      if (
        slug === "about" ||
        slug === "privacy" ||
        slug === "terms" ||
        slug === "refund" ||
        slug === "face-blur" ||
        slug === "id-masking" ||
        slug === "passport-photo" ||
        slug === "remove-background"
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
        enSlug === "refund" ||
        enSlug === "face-blur" ||
        enSlug === "id-masking" ||
        enSlug === "passport-photo" ||
        enSlug === "remove-background"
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
  const removeBgHref =
    locale === "en" || locale === "zh"
      ? "/en/remove-background"
      : "/remove-background";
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
          removeBg: "抠图换背景",
          privacyMenu: "隐私打码",
          resize: "尺寸调整",
          langAria: "切换语言",
          menuAria: "打开菜单",
          trustFooter: "🔒 无需上传服务器，全部在本地设备安全打码",
          subItems: [
            {
              href: faceBlurHref,
              icon: ScanFace,
              title: "人脸自动打码",
              desc: "智能保护人物照片隐私",
            },
            {
              href: idMaskingHref,
              icon: ShieldCheck,
              title: "证件号·文档遮挡",
              desc: "身份证·合同敏感信息遮盖",
            },
            {
              href: `${idMaskingHref}#manual`,
              icon: Square,
              title: "自由区域模糊/马赛克",
              desc: "车牌号·背景等手动涂抹",
            },
          ],
        }
      : locale === "en"
        ? {
            homeAria: "FitMyPix Home",
            navAria: "Main navigation",
            passport: "Passport",
            removeBg: "Remove BG",
            privacyMenu: "Blur & Mask",
            resize: "Resize",
            langAria: "Switch language",
            menuAria: "Toggle navigation menu",
            trustFooter:
              "🔒 Redacted safely on your device — zero server uploads",
            subItems: [
              {
                href: faceBlurHref,
                icon: ScanFace,
                title: "Auto Face Blur",
                desc: "Protect faces in group & travel photos",
              },
              {
                href: idMaskingHref,
                icon: ShieldCheck,
                title: "ID & Document Redaction",
                desc: "Hide ID numbers, phones & sensitive text",
              },
              {
                href: `${idMaskingHref}#manual`,
                icon: Square,
                title: "Freeform Blur & Mosaic",
                desc: "License plates, backgrounds & custom boxes",
              },
            ],
          }
        : {
            homeAria: "FitMyPix 홈으로 이동",
            navAria: "주요 메뉴",
            passport: "여권사진",
            removeBg: "배경 제거·변경",
            privacyMenu: "모자이크·가리기",
            resize: "리사이징",
            langAria: "언어 선택",
            menuAria: "메뉴 열기",
            trustFooter: "🔒 서버 전송 없이 내 기기에서 안전하게 가려집니다",
            subItems: [
              {
                href: faceBlurHref,
                icon: ScanFace,
                title: "얼굴 자동 모자이크",
                desc: "인물 사진 보호",
              },
              {
                href: idMaskingHref,
                icon: ShieldCheck,
                title: "주민번호·서류 가리기",
                desc: "신분증·문서 민감정보",
              },
              {
                href: `${idMaskingHref}#manual`,
                icon: Square,
                title: "자유 영역 블러/모자이크",
                desc: "번호판·배경 등",
              },
            ],
          };

  const isPrivacyActive =
    pathname === faceBlurHref || pathname === idMaskingHref;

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

        {/* 중앙: 핵심 GNB 메뉴 (모자이크·가리기 호버 드롭다운 + NEW 배지 포함) */}
        <nav
          aria-label={labels.navAria}
          className="hidden items-center gap-1 md:flex"
        >
          <Link
            href={passportHref}
            className={`rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
              pathname === passportHref
                ? "bg-white/14 text-white"
                : "text-indigo-100/85 hover:bg-white/8 hover:text-white"
            }`}
          >
            {labels.passport}
          </Link>

          <Link
            href={removeBgHref}
            className={`rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
              pathname === removeBgHref
                ? "bg-white/14 text-white"
                : "text-indigo-100/85 hover:bg-white/8 hover:text-white"
            }`}
          >
            {labels.removeBg}
          </Link>

          {/* 모자이크·가리기 호버/클릭 드롭다운 */}
          <div
            ref={privacyDropdownRef}
            className="relative"
            onMouseEnter={() => setPrivacyMenuOpen(true)}
            onMouseLeave={() => setPrivacyMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setPrivacyMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={privacyMenuOpen}
              className={`relative inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                isPrivacyActive || privacyMenuOpen
                  ? "bg-white/14 text-white"
                  : "text-indigo-100/85 hover:bg-white/8 hover:text-white"
              }`}
            >
              <span>{labels.privacyMenu}</span>
              <span className="-mt-3 ml-0.5 rounded-full bg-[#F5B400] px-1.5 py-[1px] text-[9px] leading-tight font-extrabold tracking-wide text-[#07061A] shadow-xs">
                NEW
              </span>
              <ChevronDown
                className={`ml-0.5 h-3.5 w-3.5 text-indigo-200/75 transition-transform duration-150 ${
                  privacyMenuOpen ? "rotate-180 text-white" : ""
                }`}
              />
            </button>

            {privacyMenuOpen && (
              <div className="absolute left-1/2 z-50 w-72 -translate-x-1/2 pt-2">
                <div
                  role="menu"
                  aria-label={labels.privacyMenu}
                  className="overflow-hidden rounded-2xl border border-white/15 bg-[#0f0c2b]/96 p-2 shadow-2xl backdrop-blur-xl ring-1 ring-black/40"
                >
                  <div className="space-y-1">
                    {labels.subItems.map((sub) => {
                      const Icon = sub.icon;
                      return (
                        <Link
                          key={sub.title}
                          role="menuitem"
                          href={sub.href}
                          onClick={() => setPrivacyMenuOpen(false)}
                          className="group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/10"
                        >
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-emerald-300 transition-colors group-hover:bg-indigo-500/35">
                            <Icon className="h-4 w-4" strokeWidth={2.1} />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-bold text-white">
                              {sub.title}
                            </span>
                            <span className="mt-0.5 block text-xs text-indigo-200/70">
                              {sub.desc}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>

                  {/* 드롭다운 하단 로컬 보안 신뢰 안내 */}
                  <div className="mt-2 border-t border-white/10 px-3 pt-2.5 pb-1">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-300/90">
                      <Lock className="h-3 w-3 shrink-0" strokeWidth={2.3} />
                      <span>
                        {labels.trustFooter.replace(/^🔒\s*/, "")}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            href={resizeHref}
            className="rounded-full px-3.5 py-2 text-sm font-semibold text-indigo-100/85 transition-colors hover:bg-white/8 hover:text-white"
          >
            {labels.resize}
          </Link>
        </nav>

        {/* 우측: 지구본 언어 드롭다운 + CTA + 모바일 햄버거 메뉴 */}
        <div className="flex items-center gap-2">
          <div ref={langDropdownRef} className="relative">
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

      {/* 모바일(390px) 드롭다운 메뉴 */}
      {mobileNavOpen && (
        <nav
          aria-label={labels.navAria}
          className="border-t border-white/10 bg-[#0b0924]/98 px-4 py-3.5 backdrop-blur-xl md:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            <Link
              href={passportHref}
              onClick={() => setMobileNavOpen(false)}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-white/12"
            >
              <span>{labels.passport}</span>
              <span className="rounded-full bg-[#F5B400]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#F5B400]">
                NEW
              </span>
            </Link>
            <Link
              href={removeBgHref}
              onClick={() => setMobileNavOpen(false)}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-white/12"
            >
              <span>{labels.removeBg}</span>
              <span className="rounded-full bg-[#F5B400]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#F5B400]">
                NEW
              </span>
            </Link>
            <Link
              href={resizeHref}
              onClick={() => setMobileNavOpen(false)}
              className="col-span-2 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-white/12"
            >
              <span>{labels.resize}</span>
            </Link>
          </div>

          <div className="mt-2.5 rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
            <p className="flex items-center gap-1.5 px-1 text-xs font-bold text-[#FCD34D]">
              <span>{labels.privacyMenu}</span>
              <span className="rounded-full bg-[#F5B400] px-1.5 py-[1px] text-[9px] font-extrabold text-[#07061A]">
                NEW
              </span>
            </p>
            <div className="mt-2 space-y-1">
              {labels.subItems.map((sub) => (
                <Link
                  key={sub.title}
                  href={sub.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="block rounded-lg px-2.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
                >
                  <span>{sub.title}</span>
                  <span className="ml-1.5 font-normal text-indigo-200/70">
                    ({sub.desc})
                  </span>
                </Link>
              ))}
            </div>
            <p className="mt-2 border-t border-white/10 px-1 pt-2 text-[11px] font-medium text-emerald-300/90">
              {labels.trustFooter}
            </p>
          </div>
        </nav>
      )}
    </header>
  );
}
