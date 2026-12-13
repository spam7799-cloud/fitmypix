"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Globe,
  GraduationCap,
  Landmark,
  Layers,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import messages from "@/data/messages.ko.json";
import type { Preset, PresetCategory } from "@/lib/types";

interface PresetDirectoryProps {
  presets: Preset[];
}

type FilterCategory = "all" | PresetCategory;

const CATEGORY_TABS: { id: FilterCategory; label: string }[] = [
  { id: "all", label: messages.home.categories.all },
  { id: "gov", label: messages.home.categories.gov },
  { id: "exam", label: messages.home.categories.exam },
  { id: "visa", label: messages.home.categories.visa },
  { id: "daily", label: messages.home.categories.daily },
];

const CATEGORY_META: Record<
  PresetCategory,
  { label: string; icon: typeof Landmark; badgeClass: string }
> = {
  gov: {
    label: messages.home.categories.gov,
    icon: Landmark,
    badgeClass: "bg-blue-50 text-blue-700",
  },
  exam: {
    label: messages.home.categories.exam,
    icon: GraduationCap,
    badgeClass: "bg-amber-50 text-amber-700",
  },
  visa: {
    label: messages.home.categories.visa,
    icon: Globe,
    badgeClass: "bg-emerald-50 text-emerald-700",
  },
  daily: {
    label: messages.home.categories.daily,
    icon: Layers,
    badgeClass: "bg-slate-100 text-slate-700",
  },
};

export function PresetDirectory({ presets }: PresetDirectoryProps) {
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>("all");
  const [query, setQuery] = useState("");

  const filteredPresets = useMemo(() => {
    const normalized = query.trim().toLowerCase().replace(/\s+/g, "");

    return presets.filter((preset) => {
      if (selectedCategory !== "all" && preset.category !== selectedCategory) {
        return false;
      }

      if (!normalized) {
        return true;
      }

      const haystack = [
        preset.title,
        preset.shortTitle,
        preset.slug,
        preset.description,
        preset.specLabel,
        preset.sizeLabel,
      ]
        .join(" ")
        .toLowerCase()
        .replace(/\s+/g, "");

      return haystack.includes(normalized);
    });
  }, [presets, selectedCategory, query]);

  return (
    <section aria-labelledby="all-presets-heading" className="mt-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="all-presets-heading"
            className="text-xl font-extrabold tracking-tight text-slate-900"
          >
            {messages.home.allHeading}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            정부 포털, 국가시험, 해외·한국 비자, 일상 압축까지 한 번에 찾으세요.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={messages.home.searchPlaceholder}
            aria-label="제출처 빠른 검색"
            className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition-colors focus:border-blue-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="검색어 지우기"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* 카테고리 탭 */}
      <div
        role="tablist"
        aria-label="제출처 카테고리 필터"
        className="mt-5 flex flex-wrap gap-2"
      >
        {CATEGORY_TABS.map((tab) => {
          const isActive = selectedCategory === tab.id;
          const count =
            tab.id === "all"
              ? presets.length
              : presets.filter((p) => p.category === tab.id).length;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedCategory(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                isActive
                  ? "bg-blue-600 text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`tabular-nums text-xs ${
                  isActive ? "text-blue-100" : "text-slate-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 프리셋 카드 그리드 */}
      {filteredPresets.length > 0 ? (
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filteredPresets.map((preset) => {
            const cat = CATEGORY_META[preset.category];
            const CatIcon = cat.icon;

            return (
              <Link
                key={preset.slug}
                href={`/${preset.slug}`}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-2xs transition-all hover:border-blue-500 hover:shadow-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold ${cat.badgeClass}`}
                    >
                      <CatIcon className="h-3 w-3" />
                      {cat.label}
                    </span>
                    {preset.mode === "batch" && (
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                        다중 압축
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 truncate text-base font-bold text-slate-900 group-hover:text-blue-600">
                    {preset.title}
                  </h3>

                  <p className="mt-1 tabular-nums text-xs font-medium text-slate-500">
                    {preset.specLabel} · {preset.sizeLabel}
                  </p>
                </div>

                <ChevronRight className="h-5 w-5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
          <p className="text-base font-medium text-slate-700">
            {messages.home.emptySearch}
          </p>
          <Link
            href="/custom-resize"
            className="mt-4 inline-flex h-12 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white transition-colors hover:bg-blue-700"
          >
            <SlidersHorizontal className="h-4 w-4" />
            자유 크기·용량(KB) 맞추기로 이동
          </Link>
        </div>
      )}
    </section>
  );
}
