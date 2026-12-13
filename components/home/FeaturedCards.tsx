import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CreditCard,
  ReceiptText,
} from "lucide-react";
import type { Preset } from "@/lib/types";

interface FeaturedCardsProps {
  presets: Preset[];
}

const FEATURED_VISUALS: Record<
  string,
  {
    icon: typeof BookOpen;
    bgClass: string;
    iconClass: string;
    subtitle: string;
    badge?: string;
  }
> = {
  "gov24-passport": {
    icon: BookOpen,
    bgClass: "bg-blue-50",
    iconClass: "text-blue-600",
    subtitle: "정부24 온라인 재발급 규격 자동 맞춤",
    badge: "인기",
  },
  "gov24-id": {
    icon: CreditCard,
    bgClass: "bg-sky-50",
    iconClass: "text-sky-600",
    subtitle: "까다로운 100KB 제한 한 번에 통과",
  },
  "qnet-photo": {
    icon: Award,
    bgClass: "bg-amber-50",
    iconClass: "text-amber-600",
    subtitle: "기사·산업기사·기능사 원서접수용",
  },
  "insurance-receipt": {
    icon: ReceiptText,
    bgClass: "bg-emerald-50",
    iconClass: "text-emerald-600",
    subtitle: "병원 영수증 여러 장 한 번에 가볍게",
    badge: "다중 압축",
  },
};

export function FeaturedCards({ presets }: FeaturedCardsProps) {
  return (
    <section aria-labelledby="featured-heading">
      <div className="mb-4 flex items-center justify-between">
        <h2
          id="featured-heading"
          className="text-lg font-bold tracking-tight text-slate-900"
        >
          가장 많이 찾는 제출처
        </h2>
        <span className="text-sm font-medium text-slate-500">
          터치 한 번으로 바로 시작
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {presets.map((preset) => {
          const visual = FEATURED_VISUALS[preset.slug] ?? {
            icon: BookOpen,
            bgClass: "bg-blue-50",
            iconClass: "text-blue-600",
            subtitle: preset.easySummary,
          };
          const Icon = visual.icon;

          return (
            <Link
              key={preset.slug}
              href={`/${preset.slug}`}
              className="group relative flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-500 hover:shadow-md active:translate-y-0 sm:p-6"
            >
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${visual.bgClass}`}
              >
                <Icon className={`h-7 w-7 ${visual.iconClass}`} strokeWidth={2} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="truncate text-lg font-bold text-slate-900 group-hover:text-blue-600">
                    {preset.shortTitle}
                  </h3>
                  {visual.badge && (
                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {visual.badge}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm leading-snug text-slate-600">
                  {visual.subtitle}
                </p>
              </div>

              <ArrowRight
                className="h-5 w-5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600"
                strokeWidth={2.2}
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
