"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Smartphone } from "lucide-react";

interface MobileSaveFallbackProps {
  locale: "ko" | "en";
  imageUrl: string | null;
  alt: string;
}

function detectBrowserEnv(): { isInApp: boolean; isIos: boolean } {
  if (typeof navigator === "undefined") {
    return { isInApp: false, isIos: false };
  }
  const ua = navigator.userAgent || "";
  const isInApp =
    /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\/|BAND|DaumApps/i.test(ua);
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  return { isInApp, isIos };
}

export function MobileSaveFallback({
  locale,
  imageUrl,
  alt,
}: MobileSaveFallbackProps) {
  const isEn = locale === "en";
  const [env, setEnv] = useState<{ isInApp: boolean; isIos: boolean }>({
    isInApp: false,
    isIos: false,
  });
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const detected = detectBrowserEnv();
    setEnv(detected);
    if (detected.isInApp || detected.isIos) {
      setExpanded(true);
    }
  }, []);

  if (!imageUrl) return null;

  return (
    <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 sm:text-sm">
          <Smartphone className="h-4 w-4 shrink-0 text-amber-700" />
          <span>
            {isEn
              ? "Having trouble saving on iPhone Safari or an in-app browser?"
              : "아이폰 사파리·카카오톡 인앱 브라우저에서 저장이 안 되나요?"}
          </span>
        </p>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="text-xs font-bold text-amber-800 underline underline-offset-2 hover:text-amber-950"
        >
          {expanded
            ? isEn
              ? "Hide Preview"
              : "미리보기 닫기"
            : isEn
              ? "Long-Press Save Guide"
              : "길게 눌러 저장하기"}
        </button>
      </div>

      {env.isInApp && (
        <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-white/80 px-3 py-2 text-xs leading-relaxed font-medium text-amber-950">
          <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
          <span>
            {isEn
              ? "In-app browsers often block automatic file downloads. Tap the top-right menu and choose 'Open in Safari / Chrome', or press and hold the image below to save it to Photos."
              : "카카오톡·네이버 등 인앱 브라우저는 파일 자동 저장이 막힐 수 있어요. 우측 상단 메뉴(⋮)에서 '외부 브라우저(Safari/Chrome)로 열기'를 이용하거나, 아래 이미지를 길게 눌러 사진 앱에 저장하세요."}
          </span>
        </p>
      )}

      {expanded && (
        <div className="mt-3 space-y-2.5">
          <p className="text-xs leading-relaxed text-amber-900/90">
            {isEn
              ? "Press and hold the image below, then select 'Save to Photos' (or 'Download Image')."
              : "저장이 안 될 경우 아래 이미지를 길게 눌러 '사진에 저장'을 선택해 주세요."}
          </p>
          <div className="flex justify-center rounded-xl border border-amber-200/70 bg-white p-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={alt}
              className="max-h-60 w-auto rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
