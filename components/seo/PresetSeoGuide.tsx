import Link from "next/link";
import {
  CheckCircle2,
  ChevronRight,
  FileCheck2,
  HelpCircle,
  Lightbulb,
  ShieldCheck,
} from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import messages from "@/data/messages.ko.json";
import { getAllPresets } from "@/lib/presets";
import type { Preset } from "@/lib/types";

interface PresetSeoGuideProps {
  preset: Preset;
}

const GUIDE_TYPE_LABEL: Record<Preset["guideType"], string> = {
  passport: "여권·신분증 공식 비율 가이드선 제공 (3.5×4.5cm)",
  square: "정사각형 비자·입국심사 가이드선 제공 (1:1)",
  portrait: "증명사진 상반신 정면 가이드선 제공",
  none: "자유 비율 / 원본 비율 유지",
};

export function PresetSeoGuide({ preset }: PresetSeoGuideProps) {
  const allPresets = getAllPresets();
  const relatedPresets = [
    ...allPresets.filter(
      (p) => p.category === preset.category && p.slug !== preset.slug
    ),
    ...allPresets.filter(
      (p) =>
        p.featured &&
        p.category !== preset.category &&
        p.slug !== preset.slug
    ),
  ].slice(0, 4);

  const specRows = [
    { label: "권장 픽셀 크기", value: preset.specLabel },
    { label: "허용 용량 제한", value: preset.sizeLabel },
    {
      label: "해상도(DPI) · 형식",
      value: `${preset.dpi} DPI · 표준 ${preset.format.toUpperCase()} (영문 파일명 자동 저장)`,
    },
    {
      label: "지원 변환 방식",
      value:
        preset.mode === "batch"
          ? "다중 일괄 압축 (개별 저장 및 ZIP 묶음 저장)"
          : "단일 정밀 크롭 · 자동 용량 탐색 압축",
    },
    {
      label: "가이드선 지원",
      value: GUIDE_TYPE_LABEL[preset.guideType],
    },
    {
      label: "개인정보 보안",
      value: "100% 브라우저 로컬 처리 (외부 서버 전송·저장 없음)",
    },
  ];

  return (
    <div className="mt-10 space-y-6">
      {/* ① 공식 규격 요약표 */}
      <section
        aria-labelledby="seo-spec-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FileCheck2 className="h-5 w-5" />
          </span>
          <div>
            <h2
              id="seo-spec-heading"
              className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl"
            >
              {preset.title} {messages.seo.specTableTitle}
            </h2>
            <p className="text-xs text-slate-500 sm:text-sm">
              아래 규격은 FitMyPix에서 업로드 시 자동으로 맞춰집니다.
            </p>
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
          <dl className="divide-y divide-slate-200">
            {specRows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-1 gap-1 bg-white px-4 py-3.5 sm:grid-cols-3 sm:gap-4"
              >
                <dt className="text-sm font-semibold text-slate-500">
                  {row.label}
                </dt>
                <dd className="text-sm font-bold tabular-nums text-slate-900 sm:col-span-2">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ② 반려 방지 체크리스트 및 상세 팁 */}
      <section
        aria-labelledby="seo-tips-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Lightbulb className="h-5 w-5" />
          </span>
          <div>
            <h2
              id="seo-tips-heading"
              className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl"
            >
              {messages.seo.tipsTitle}
            </h2>
            <p className="text-xs text-slate-500 sm:text-sm">
              온라인 접수 전 꼭 확인해야 할 핵심 기준을 정리했어요.
            </p>
          </div>
        </div>

        {/* 반려 방지 핵심 체크리스트 */}
        {preset.checkList.length > 0 && (
          <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
            <p className="flex items-center gap-1.5 text-sm font-bold text-emerald-800">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              제출 전 필수 육안 체크리스트
            </p>
            <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {preset.checkList.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-sm text-emerald-900"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 상세 팁 목록 */}
        <ol className="mt-6 space-y-4">
          {preset.tips.map((tip, index) => (
            <li
              key={tip}
              className="flex items-start gap-3.5 rounded-xl bg-slate-50/80 p-4"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold tabular-nums text-white">
                {index + 1}
              </span>
              <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
                {tip}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* 하단 SEO 가이드 영역 사이 광고 슬롯 (작업 청정구역과 완전 분리) */}
      <AdSlot
        slotId={`seo-guide-mid-${preset.slug}`}
        label="규격 가이드 영역 광고"
      />

      {/* ③ 자주 묻는 질문 (FAQ 아코디언) */}
      {preset.faq.length > 0 && (
        <section
          aria-labelledby="seo-faq-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <HelpCircle className="h-5 w-5" />
            </span>
            <h2
              id="seo-faq-heading"
              className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl"
            >
              {messages.seo.faqTitle}
            </h2>
          </div>

          <FaqAccordion items={preset.faq} />
        </section>
      )}

      {/* 관련 제출처 내부 링크 */}
      {relatedPresets.length > 0 && (
        <section
          aria-labelledby="related-presets-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2
            id="related-presets-heading"
            className="text-base font-bold text-slate-900"
          >
            다른 제출처 사진도 필요하신가요?
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {relatedPresets.map((item) => (
              <Link
                key={item.slug}
                href={`/${item.slug}`}
                className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm transition-colors hover:border-blue-500 hover:bg-blue-50/40"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-900 group-hover:text-blue-600">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs tabular-nums text-slate-500">
                    {item.specLabel} · {item.sizeLabel}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-blue-600" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
