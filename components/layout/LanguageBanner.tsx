"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, X } from "lucide-react";
import { KO_TO_EN_SLUG } from "@/lib/presets.en";

const DISMISS_KEY = "fitmypix_en_banner_dismissed";

/**
 * 비한국어 브라우저 사용자가 한국어 페이지(/)에 접속했을 때만 최상단에 표시하는
 * 닫기 가능한 얇은 제안 배너. (구글봇 크롤링을 방해하는 강제 리다이렉트 절대 금지)
 */
export function LanguageBanner() {
  const pathname = usePathname() || "/";
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pathname.startsWith("/en")) {
      setVisible(false);
      return;
    }

    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") {
        setVisible(false);
        return;
      }
    } catch {
      // sessionStorage 접근 불가 환경 무시
    }

    const browserLang = (navigator.language || "").toLowerCase();
    if (browserLang && !browserLang.startsWith("ko")) {
      setVisible(true);
    }
  }, [pathname]);

  if (!visible) {
    return null;
  }

  const currentSlug = pathname.replace(/^\/+|\/+$/g, "");
  const mappedEnSlug = currentSlug ? KO_TO_EN_SLUG[currentSlug] : undefined;
  const targetHref = mappedEnSlug ? `/en/${mappedEnSlug}` : "/en";

  const handleDismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // 무시
    }
  };

  return (
    <div
      role="region"
      aria-label="English language suggestion"
      className="border-b border-blue-800/30 bg-[#0F172A] px-4 py-2 text-xs text-white sm:text-sm"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center">
          <Globe className="h-3.5 w-3.5 shrink-0 text-sky-300" />
          <span className="text-slate-200">Looking for English version?</span>
          <Link
            href={targetHref}
            className="font-semibold text-sky-300 underline decoration-sky-300/60 underline-offset-2 transition-colors hover:text-white"
          >
            Switch to /en →
          </Link>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss language suggestion"
          className="shrink-0 rounded-full p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
