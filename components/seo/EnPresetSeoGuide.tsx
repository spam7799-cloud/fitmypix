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
import { getAllEnPresets } from "@/lib/presets.en";
import type { EnPreset } from "@/lib/types";

interface EnPresetSeoGuideProps {
  preset: EnPreset;
}

const GUIDE_TYPE_LABEL: Record<EnPreset["guideType"], string> = {
  passport: "Official passport face & shoulder overlay",
  square: "1:1 square head & eye-level guide overlay",
  portrait: "Vertical portrait head & shoulder guide overlay",
  none: "Original aspect ratio preserved",
};

const RELATED_SLUG_OVERRIDES: Record<string, string[]> = {
  "compress-20kb": [
    "signature-resizer",
    "compress-10kb",
    "compress-50kb",
    "ds-160-photo-tool",
  ],
  "compress-10kb": [
    "signature-resizer",
    "compress-20kb",
    "compress-50kb",
    "compress-100kb",
  ],
  "signature-resizer": [
    "compress-10kb",
    "compress-20kb",
    "compress-50kb",
    "compress-100kb",
  ],
  "compress-50kb": [
    "signature-resizer",
    "compress-20kb",
    "compress-100kb",
    "compress-10kb",
  ],
  "ds-160-photo-tool": [
    "us-visa-photo",
    "compress-100kb",
    "heic-to-jpg",
    "uk-eu-passport-photo",
  ],
};

export function EnPresetSeoGuide({ preset }: EnPresetSeoGuideProps) {
  const allPresets = getAllEnPresets();
  const overrideSlugs = RELATED_SLUG_OVERRIDES[preset.slug];
  const relatedPresets = overrideSlugs
    ? overrideSlugs
        .map((slug) => allPresets.find((p) => p.slug === slug))
        .filter((p): p is EnPreset => Boolean(p))
    : [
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
        .filter(
          (item, idx, arr) =>
            arr.findIndex((x) => x.slug === item.slug) === idx
        )
        .slice(0, 4);

  const specRows = [
    { label: "Recommended Dimensions", value: preset.specLabel },
    { label: "Target File Size", value: preset.sizeLabel },
    {
      label: "Resolution · Format",
      value: `${preset.dpi} DPI · Standard ${preset.format.toUpperCase()} (Clean English filename)`,
    },
    {
      label: "Processing Mode",
      value:
        preset.mode === "batch"
          ? "Single or Batch Conversion (Individual & ZIP Download)"
          : "Precision Aspect-Locked Crop · Binary Search Compression",
    },
    {
      label: "Face Alignment Guide",
      value: GUIDE_TYPE_LABEL[preset.guideType],
    },
    {
      label: "Privacy Protection",
      value: "Photo files are never uploaded to a server (local browser processing)",
    },
    {
      label: "Official Source",
      value: "[Official source verification needed]",
    },
    {
      label: "Last Verified Date",
      value: "[Verification needed]",
    },
  ];

  return (
    <div className="mt-8 space-y-6">
      {/* 1. Official Specification Table */}
      <section
        aria-labelledby="en-seo-spec-heading"
        className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-[#3B6EF6]">
            <FileCheck2 className="h-5 w-5" />
          </span>
          <div>
            <h2
              id="en-seo-spec-heading"
              className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl"
            >
              {preset.title} Official Specifications
            </h2>
            <p className="text-xs text-[#6B7280] sm:text-sm">
              FitMyPix automatically formats your image to match every rule below.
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

      {/* 2. Checklist & Approval Tips */}
      <section
        aria-labelledby="en-seo-tips-heading"
        className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Lightbulb className="h-5 w-5" />
          </span>
          <div>
            <h2
              id="en-seo-tips-heading"
              className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl"
            >
              How to Avoid Photo Rejection
            </h2>
            <p className="text-xs text-[#6B7280] sm:text-sm">
              Key guidelines to pass online passport, visa, and portal validators.
            </p>
          </div>
        </div>

        {preset.checkList.length > 0 && (
          <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
            <p className="flex items-center gap-1.5 text-sm font-bold text-emerald-800">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Pre-Submission Visual Checklist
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

      {/* Isolated SEO Mid AdSlot */}
      <AdSlot
        slotId={`en-seo-guide-mid-${preset.slug}`}
        locale="en"
        label="Guide section advertisement"
      />

      {/* 3. FAQ Accordion */}
      {preset.faq.length > 0 && (
        <section
          aria-labelledby="en-seo-faq-heading"
          className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F4F6FA] text-[#111827]">
              <HelpCircle className="h-5 w-5" />
            </span>
            <h2
              id="en-seo-faq-heading"
              className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl"
            >
              Frequently Asked Questions
            </h2>
          </div>

          <FaqAccordion items={preset.faq} />
        </section>
      )}

      {/* 4. Related Presets */}
      {relatedPresets.length > 0 && (
        <section
          aria-labelledby="en-related-presets-heading"
          className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2
            id="en-related-presets-heading"
            className="text-base font-bold text-[#111827]"
          >
            More Popular Photo Tools
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {relatedPresets.map((item) => (
              <Link
                key={item.slug}
                href={`/en/${item.slug}`}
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
