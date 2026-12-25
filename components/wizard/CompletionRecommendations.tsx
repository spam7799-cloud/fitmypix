import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { getAllPresets } from "@/lib/presets";
import { getAllEnPresets } from "@/lib/presets.en";

interface CompletionRecommendationsProps {
  currentSlug: string;
  locale: "ko" | "en";
}

const KO_COMPLETION_MAP: Record<string, string[]> = {
  "gov24-passport": ["driver-license-photo", "gov24-id", "heic-to-jpg"],
  "gov24-id": ["driver-license-photo", "gov24-passport", "compress-photo"],
  "driver-license-photo": ["gov24-passport", "gov24-id", "compress-photo"],
  "qnet-photo": ["resume-photo", "compress-photo", "heic-to-jpg"],
  "gosi-photo": ["history-exam", "qnet-photo", "compress-photo"],
  "history-exam": ["gosi-photo", "qnet-photo", "compress-photo"],
  "resume-photo": ["qnet-photo", "compress-photo", "heic-to-jpg"],
  "us-visa-ds160": ["gov24-passport", "china-visa-cova", "heic-to-jpg"],
  "china-visa-cova": ["gov24-passport", "us-visa-ds160", "compress-photo"],
  "uk-visa-photo": ["gov24-passport", "us-visa-ds160", "heic-to-jpg"],
  "k-eta-photo": ["korea-visa-photo", "gov24-passport", "heic-to-jpg"],
  "korea-visa-photo": ["k-eta-photo", "gov24-passport", "compress-photo"],
  "insurance-receipt": ["compress-photo", "heic-to-jpg", "custom-resize"],
  "compress-photo": ["heic-to-jpg", "custom-resize", "insurance-receipt"],
  "heic-to-jpg": ["gov24-passport", "compress-photo", "driver-license-photo"],
  "custom-resize": ["compress-photo", "heic-to-jpg", "gov24-passport"],
  "youtube-thumbnail": ["compress-photo", "custom-resize", "heic-to-jpg"],
};

const EN_COMPLETION_MAP: Record<string, string[]> = {
  "compress-20kb": ["signature-resizer", "compress-10kb", "compress-50kb"],
  "compress-10kb": ["signature-resizer", "compress-20kb", "compress-50kb"],
  "signature-resizer": ["compress-10kb", "compress-20kb", "compress-50kb"],
  "compress-50kb": ["signature-resizer", "compress-20kb", "compress-100kb"],
  "compress-100kb": ["compress-50kb", "compress-20kb", "heic-to-jpg"],
  "heic-to-jpg": ["us-visa-photo", "compress-100kb", "compress-50kb"],
  "us-visa-photo": ["ds-160-photo-tool", "uk-eu-passport-photo", "heic-to-jpg"],
  "ds-160-photo-tool": ["us-visa-photo", "compress-100kb", "heic-to-jpg"],
  "uk-eu-passport-photo": [
    "us-visa-photo",
    "canada-passport-photo",
    "compress-100kb",
  ],
  "india-visa-photo": ["signature-resizer", "compress-20kb", "us-visa-photo"],
  "canada-passport-photo": [
    "us-visa-photo",
    "uk-eu-passport-photo",
    "compress-100kb",
  ],
  "k-eta-photo": ["compress-100kb", "us-visa-photo", "heic-to-jpg"],
};

export function CompletionRecommendations({
  currentSlug,
  locale,
}: CompletionRecommendationsProps) {
  const items =
    locale === "en"
      ? (() => {
          const all = getAllEnPresets();
          const preferred = EN_COMPLETION_MAP[currentSlug] ?? [];
          const picked = preferred
            .map((slug) => all.find((p) => p.slug === slug))
            .filter((p): p is NonNullable<typeof p> => Boolean(p));
          const fallback = all.filter(
            (p) =>
              p.slug !== currentSlug &&
              !picked.some((existing) => existing.slug === p.slug)
          );
          return [...picked, ...fallback].slice(0, 3).map((p) => ({
            href: `/en/${p.slug}`,
            title: p.shortTitle,
            meta: `${p.specLabel} · ${p.sizeLabel}`,
          }));
        })()
      : (() => {
          const all = getAllPresets();
          const preferred = KO_COMPLETION_MAP[currentSlug] ?? [];
          const picked = preferred
            .map((slug) => all.find((p) => p.slug === slug))
            .filter((p): p is NonNullable<typeof p> => Boolean(p));
          const fallback = all.filter(
            (p) =>
              p.slug !== currentSlug &&
              !picked.some((existing) => existing.slug === p.slug)
          );
          return [...picked, ...fallback].slice(0, 3).map((p) => ({
            href: `/${p.slug}`,
            title: p.shortTitle,
            meta: `${p.specLabel} · ${p.sizeLabel}`,
          }));
        })();

  if (items.length === 0) return null;

  return (
    <div className="mt-8 border-t border-slate-100 pt-7">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-[#3B6EF6]" />
        <h3 className="text-sm font-bold text-[#111827]">
          {locale === "en"
            ? "Need another photo size next?"
            : "함께 많이 찾는 연관 규격"}
        </h3>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex flex-col justify-between rounded-2xl border border-slate-100 bg-[#F4F6FA]/75 px-4 py-3.5 transition-colors hover:border-[#3B6EF6]/40 hover:bg-blue-50/40"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-bold text-[#111827] group-hover:text-[#3B6EF6]">
                {item.title}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#6B7280] transition-transform group-hover:translate-x-0.5 group-hover:text-[#3B6EF6]" />
            </div>
            <span className="mt-1 truncate text-[11px] font-medium tabular-nums text-[#6B7280]">
              {item.meta}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
