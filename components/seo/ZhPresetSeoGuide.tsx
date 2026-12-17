import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  HelpCircle,
  Lightbulb,
  ShieldCheck,
} from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { getAllZhPresets } from "@/lib/presets.zh";
import type { ZhPreset } from "@/lib/types";

interface ZhPresetSeoGuideProps {
  preset: ZhPreset;
}

const GUIDE_TYPE_LABEL: Record<ZhPreset["guideType"], string> = {
  passport: "提供官方护照/签证人像比例辅助线",
  square: "提供 1:1 正方形头部与眼部齐平辅助线",
  portrait: "提供标准竖版证件照人像辅助线",
  none: "严格保留原图宽高比例",
};

export function ZhPresetSeoGuide({ preset }: ZhPresetSeoGuideProps) {
  const allPresets = getAllZhPresets();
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
    ...allPresets.filter((p) => p.slug !== preset.slug),
  ]
    .filter((item, idx, arr) => arr.findIndex((x) => x.slug === item.slug) === idx)
    .slice(0, 4);

  const specRows = [
    { label: "推荐像素尺寸", value: preset.specLabel },
    { label: "文件体积限制", value: preset.sizeLabel },
    {
      label: "分辨率 · 格式",
      value: `${preset.dpi} DPI · 标准 ${preset.format.toUpperCase()}（自动规范英文文件名）`,
    },
    {
      label: "处理模式",
      value:
        preset.mode === "batch"
          ? "单张或批量转换（支持逐张保存与 ZIP 打包）"
          : "锁定比例精准裁剪 · 二分查找智能压图",
    },
    {
      label: "对齐辅助线",
      value: GUIDE_TYPE_LABEL[preset.guideType],
    },
    {
      label: "隐私与安全",
      value: "100% 浏览器本地处理（绝不上传或保存任何图片）",
    },
  ];

  return (
    <div className="mt-8 space-y-6">
      {/* 1. 官方规格摘要表 */}
      <section
        aria-labelledby="zh-seo-spec-heading"
        className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-[#3B6EF6]">
            <FileCheck2 className="h-5 w-5" />
          </span>
          <div>
            <h2
              id="zh-seo-spec-heading"
              className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl"
            >
              {preset.title} 官方文件规格汇总
            </h2>
            <p className="text-xs text-[#6B7280] sm:text-sm">
              上传照片后，FitMyPix 将自动按以下标准完成转换。
            </p>
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-100 bg-[#F4F6FA]/50">
          <dl className="divide-y divide-slate-100">
            {specRows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-1 gap-1 bg-white px-5 py-3.5 sm:grid-cols-3 sm:gap-4"
              >
                <dt className="text-sm font-semibold text-[#6B7280]">
                  {row.label}
                </dt>
                <dd className="text-sm font-bold tabular-nums text-[#111827] sm:col-span-2">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 2. 防退件核对清单与拍摄建议 */}
      <section
        aria-labelledby="zh-seo-tips-heading"
        className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Lightbulb className="h-5 w-5" />
          </span>
          <div>
            <h2
              id="zh-seo-tips-heading"
              className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl"
            >
              避免证件照被退件的核心技巧
            </h2>
            <p className="text-xs text-[#6B7280] sm:text-sm">
              在线提交审核前，请重点留意以下常见驳回原因。
            </p>
          </div>
        </div>

        {preset.checkList.length > 0 && (
          <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
            <p className="flex items-center gap-1.5 text-sm font-bold text-emerald-800">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              提交前必查清单
            </p>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {preset.checkList.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-sm text-emerald-950/90"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ol className="mt-6 space-y-3.5">
          {preset.tips.map((tip, index) => (
            <li
              key={tip}
              className="flex items-start gap-3.5 rounded-2xl bg-[#F4F6FA] p-4 sm:p-5"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3B6EF6] text-xs font-bold tabular-nums text-white">
                {index + 1}
              </span>
              <p className="text-sm leading-relaxed text-[#111827]/85 sm:text-base">
                {tip}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <AdSlot
        slotId={`zh-seo-guide-mid-${preset.slug}`}
        locale="zh"
        label="指南区广告"
      />

      {/* 3. 常见问题 FAQ */}
      {preset.faq.length > 0 && (
        <section
          aria-labelledby="zh-seo-faq-heading"
          className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F4F6FA] text-[#111827]">
              <HelpCircle className="h-5 w-5" />
            </span>
            <h2
              id="zh-seo-faq-heading"
              className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl"
            >
              常见问题 (FAQ)
            </h2>
          </div>

          <FaqAccordion items={preset.faq} />
        </section>
      )}

      {/* 4. 更多常用规格 */}
      {relatedPresets.length > 0 && (
        <section
          aria-labelledby="zh-related-presets-heading"
          className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2
            id="zh-related-presets-heading"
            className="text-base font-bold text-[#111827]"
          >
            其他常用证件照与图片工具
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {relatedPresets.map((item) => (
              <Link
                key={item.slug}
                href={`/zh/${item.slug}`}
                className="group flex items-center justify-between gap-2 rounded-2xl bg-[#F4F6FA] px-5 py-4 text-sm transition-colors hover:bg-blue-50/70"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-[#111827] group-hover:text-[#3B6EF6]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs tabular-nums text-[#6B7280]">
                    {item.specLabel} · {item.sizeLabel}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#6B7280]/60 transition-transform group-hover:translate-x-0.5 group-hover:text-[#3B6EF6]" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
