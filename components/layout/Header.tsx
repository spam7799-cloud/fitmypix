"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Frame, Lock } from "lucide-react";
import messages from "@/data/messages.ko.json";
import { EN_TO_KO_SLUG, KO_TO_EN_SLUG } from "@/lib/presets.en";

export function Header() {
  const pathname = usePathname() || "/";
  const isEn = pathname === "/en" || pathname.startsWith("/en/");

  // 언어 전환 시 대응 슬러그가 있으면 해당 페이지로, 없으면 각 언어 메인으로 이동
  const getSwitchHref = (targetLocale: "ko" | "en"): string => {
    if (targetLocale === "en") {
      if (isEn) return pathname;
      const slug = pathname.replace(/^\/+|\/+$/g, "");
      const mapped = slug ? KO_TO_EN_SLUG[slug] : undefined;
      return mapped ? `/en/${mapped}` : "/en";
    }
    if (!isEn) return pathname;
    const enSlug = pathname.replace(/^\/en\/?|\/+$/g, "");
    const mapped = enSlug ? EN_TO_KO_SLUG[enSlug] : undefined;
    return mapped ? `/${mapped}` : "/";
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href={isEn ? "/en" : "/"}
            className="inline-flex items-center gap-2.5 text-[#111827] transition-opacity hover:opacity-85"
            aria-label={isEn ? "FitMyPix Home" : "FitMyPix 홈으로 이동"}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3B6EF6] text-white shadow-xs">
              <Frame className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-[#111827]">
              {messages.brand.name}
            </span>
          </Link>

          <nav
            aria-label={isEn ? "Main navigation" : "주요 메뉴"}
            className="hidden items-center gap-1 md:flex"
          >
            <Link
              href={isEn ? "/en#directory" : "/#directory"}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-[#6B7280] transition-colors hover:bg-[#F4F6FA] hover:text-[#111827]"
            >
              {isEn ? "All Presets" : "전체 규격"}
            </Link>
            <Link
              href={isEn ? "/en/heic-to-jpg" : "/custom-resize"}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-[#6B7280] transition-colors hover:bg-[#F4F6FA] hover:text-[#111827]"
            >
              {isEn ? "HEIC to JPG" : "자유 압축"}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* 100% 로컬 처리 안심 배지 */}
          <div
            className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex"
            title={
              isEn
                ? "All images are processed 100% locally in your browser. Zero server uploads."
                : "모든 이미지 변환은 브라우저 내에서만 처리되며 서버로 전송되지 않습니다."
            }
          >
            <Lock
              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
              strokeWidth={2.3}
            />
            <span>{isEn ? "100% Local" : "100% 로컬 처리"}</span>
          </div>

          {/* 깔끔한 언어 전환 스위치 (KR | EN) */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-full border border-slate-200/90 bg-[#F4F6FA] p-0.5 text-xs font-bold"
          >
            <Link
              href={getSwitchHref("ko")}
              hrefLang="ko"
              aria-current={!isEn ? "page" : undefined}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                !isEn
                  ? "bg-white text-[#111827] shadow-2xs"
                  : "text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              KR
            </Link>
            <Link
              href={getSwitchHref("en")}
              hrefLang="en"
              aria-current={isEn ? "page" : undefined}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                isEn
                  ? "bg-white text-[#111827] shadow-2xs"
                  : "text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              EN
            </Link>
          </div>

          <Link
            href={isEn ? "/en/us-visa-photo" : "/gov24-passport"}
            className="inline-flex h-9 items-center justify-center rounded-full bg-[#3B6EF6] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#2554D6] sm:h-10 sm:px-5 sm:text-sm"
          >
            {isEn ? "Start Now" : "바로 시작"}
          </Link>
        </div>
      </div>
    </header>
  );
}
