"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, Loader2, Lock, Sparkles } from "lucide-react";

interface WizardBackgroundOptionProps {
  locale: "ko" | "en";
  presetSlug?: string;
  value: string | null;
  onChange: (hex: string | null) => void;
  disabled?: boolean;
  progressPct?: number | null;
}

const PRESET_COLORS = [
  { hex: "#FFFFFF", ko: "순백색", en: "White" },
  { hex: "#E8F4FA", ko: "연하늘", en: "Light Blue" },
  { hex: "#F2F2F2", ko: "연회색", en: "Light Gray" },
] as const;

/** 국내 여권·주민등록증·운전면허증: AI 배경 교체 완전 차단 */
const KR_OFFICIAL_ID_SLUGS = new Set([
  "gov24-passport",
  "gov24-id",
  "driver-license-photo",
]);

/** 해외 비자·여권·K-ETA: 국가별 규정 확인 전까지 기본 OFF/잠금 */
const FOREIGN_VISA_SLUGS = new Set([
  "us-visa-ds160",
  "china-visa-cova",
  "uk-visa-photo",
  "k-eta-photo",
  "korea-visa-photo",
  "us-visa-photo",
  "ds-160-photo-tool",
  "uk-eu-passport-photo",
  "india-visa-photo",
  "canada-passport-photo",
]);

export function WizardBackgroundOption({
  locale,
  presetSlug = "",
  value,
  onChange,
  disabled = false,
  progressPct = null,
}: WizardBackgroundOptionProps) {
  const isEn = locale === "en";
  const isKrOfficial = KR_OFFICIAL_ID_SLUGS.has(presetSlug);
  const isForeignVisa = FOREIGN_VISA_SLUGS.has(presetSlug);

  if (isKrOfficial) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div className="space-y-1 text-xs leading-relaxed text-amber-950">
            <p className="font-bold">
              {isEn
                ? "Official ID & Passport Compliance Notice (Original Background Only)"
                : "공식 여권·신분증 규정 안내 (AI 배경 교체 비활성화)"}
            </p>
            <p className="text-amber-900/90">
              {isEn
                ? "Official passport, ID, and driver's license photos may be rejected if edited or background-replaced with AI. Keep your original plain-wall background and adjust dimensions & KB size only."
                : "외교부 등 공식 신분증·여권 사진은 AI 편집·가공·배경 제거/합성 시 반려될 수 있습니다. 흰색/단색 벽 앞에서 찍은 원본 배경 그대로 규격(픽셀·용량)만 맞추세요."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isForeignVisa) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-[#F4F6FA]/90 p-4">
        <div className="flex items-start gap-2.5">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
          <div className="space-y-1 text-xs leading-relaxed text-[#374151]">
            <p className="font-bold text-[#111827]">
              {isEn
                ? "Visa & Travel Photo Policy (AI Background Edit Locked)"
                : "해외 비자 · K-ETA 규정 안내 (AI 배경 교체 잠금)"}
            </p>
            <p>
              {isEn
                ? "Please check each country's official guidelines on photo retouching or background replacement first. This preset preserves your original background to help avoid portal rejection."
                : "국가별 보정·배경 교체 허용 여부를 공식 안내에서 먼저 확인하세요. 반려 위험을 줄이기 위해 이 규격에서는 원본 배경을 그대로 유지합니다."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const isCustom =
    value !== null &&
    !PRESET_COLORS.some((c) => c.hex.toLowerCase() === value.toLowerCase());

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-[#F4F6FA]/75 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111827] sm:text-sm">
          <Sparkles className="h-3.5 w-3.5 text-[#3B6EF6]" />
          <span>
            {isEn
              ? "AI Background Color (Optional — Resume / Profile)"
              : "AI 배경 변경 (선택 — 이력서·프로필용)"}
          </span>
        </span>
        <Link
          href={isEn ? "/en/remove-background" : "/remove-background"}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B6EF6] transition-colors hover:underline"
        >
          <span>
            {isEn
              ? "Transparent PNG & photo BG"
              : "투명 PNG·배경사진 합성은 배경 편집 도구"}
          </span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(null)}
          className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
            value === null
              ? "border-[#3B6EF6] bg-[#3B6EF6] text-white"
              : "border-slate-200 bg-white text-[#111827] hover:border-[#3B6EF6]/50"
          }`}
        >
          {isEn ? "Keep Original" : "원본 유지"}
        </button>

        {PRESET_COLORS.map((color) => {
          const active =
            value !== null && value.toLowerCase() === color.hex.toLowerCase();
          return (
            <button
              key={color.hex}
              type="button"
              disabled={disabled}
              onClick={() => onChange(color.hex)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
                active
                  ? "border-[#3B6EF6] bg-blue-50 text-[#3B6EF6] ring-1 ring-[#3B6EF6]"
                  : "border-slate-200 bg-white text-[#111827] hover:border-[#3B6EF6]/50"
              }`}
            >
              <span
                className="h-3.5 w-3.5 rounded-full border border-slate-300"
                style={{ backgroundColor: color.hex }}
              />
              <span>{isEn ? color.en : color.ko}</span>
            </button>
          );
        })}

        <label
          className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
            disabled ? "pointer-events-none opacity-50" : ""
          } ${
            isCustom
              ? "border-[#3B6EF6] bg-blue-50 text-[#3B6EF6] ring-1 ring-[#3B6EF6]"
              : "border-slate-200 bg-white text-[#111827] hover:border-[#3B6EF6]/50"
          }`}
        >
          <input
            type="color"
            disabled={disabled}
            value={value ?? "#FFFFFF"}
            onChange={(e) => onChange(e.target.value)}
            aria-label={
              isEn ? "Pick custom background color" : "직접 배경색 선택"
            }
            className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
          />
          <span>{isEn ? "Custom Color" : "직접 색상"}</span>
        </label>
      </div>

      {progressPct !== null && (
        <div
          role="status"
          aria-live="polite"
          className="mt-3 rounded-xl border border-blue-100 bg-white px-3 py-2"
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-[#111827]">
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#3B6EF6]" />
              <span>
                {isEn
                  ? "Removing background locally (MODNet AI)..."
                  : "로컬 AI(MODNet)로 배경 교체 중..."}
              </span>
            </span>
            <span className="tabular-nums text-[#3B6EF6]">{progressPct}%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-blue-100">
            <div
              className="h-full rounded-full bg-[#3B6EF6] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {value !== null && progressPct === null && (
        <p className="mt-2 text-[11px] text-[#6B7280]">
          {isEn
            ? "Check your portal's retouching rules first. Processing time varies by device (first run caches ~12.4MB model locally)."
            : "제출처의 배경 편집 허용 규정을 먼저 확인하세요. 기기 환경에 따라 처리 시간이 달라질 수 있습니다."}
        </p>
      )}
    </div>
  );
}
