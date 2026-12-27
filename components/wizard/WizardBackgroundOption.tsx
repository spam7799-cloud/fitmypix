"use client";

import Link from "next/link";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";

interface WizardBackgroundOptionProps {
  locale: "ko" | "en";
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

export function WizardBackgroundOption({
  locale,
  value,
  onChange,
  disabled = false,
  progressPct = null,
}: WizardBackgroundOptionProps) {
  const isEn = locale === "en";
  const isCustom =
    value !== null &&
    !PRESET_COLORS.some((c) => c.hex.toLowerCase() === value.toLowerCase());

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-[#F4F6FA]/75 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111827] sm:text-sm">
          <Sparkles className="h-3.5 w-3.5 text-[#3B6EF6]" />
          <span>
            {isEn ? "AI Background Color (Optional)" : "AI 배경 변경 (선택)"}
          </span>
        </span>
        <Link
          href={isEn ? "/en/remove-background" : "/remove-background"}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B6EF6] transition-colors hover:underline"
        >
          <span>
            {isEn
              ? "Transparent PNG & photo BG"
              : "투명 PNG·배경사진 합성은 전용 도구"}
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
            aria-label={isEn ? "Pick custom background color" : "직접 배경색 선택"}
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
            ? "Runs 100% locally in your browser when you click Fit Official Specs (first use downloads ~12.4MB model once)."
            : "변환 버튼을 누르면 브라우저 로컬 AI가 배경을 바꾼 뒤 정확한 규격·용량으로 맞춰요 (최초 1회 약 12.4MB 캐시)."}
        </p>
      )}
    </div>
  );
}
