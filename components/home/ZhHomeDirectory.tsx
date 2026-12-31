"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CreditCard,
  FileImage,
  Globe,
  Minimize2,
  Plane,
  Search,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import type { ZhPreset, ZhPresetCategory } from "@/lib/types";

interface ZhHomeDirectoryProps {
  presets: ZhPreset[];
}

type ZhFilterCategory = "all" | ZhPresetCategory;
type ViewScope = "all" | "featured";

const CATEGORY_TABS: {
  id: ZhFilterCategory;
  label: string;
  icon: typeof Globe;
}[] = [
  { id: "all", label: "全部", icon: Sparkles },
  { id: "cn", label: "中国证件", icon: CreditCard },
  { id: "visa", label: "签证·护照", icon: Plane },
  { id: "tools", label: "实用工具", icon: Wrench },
];

const CATEGORY_STYLE: Record<
  ZhPresetCategory,
  {
    label: string;
    pillClass: string;
    iconBgClass: string;
    iconTextClass: string;
    defaultIcon: typeof Globe;
  }
> = {
  cn: {
    label: "中国证件",
    pillClass: "bg-blue-50 text-blue-700 ring-1 ring-blue-100",
    iconBgClass: "bg-blue-50",
    iconTextClass: "text-[#3B6EF6]",
    defaultIcon: CreditCard,
  },
  visa: {
    label: "签证·护照",
    pillClass: "bg-pink-50 text-pink-700 ring-1 ring-pink-100",
    iconBgClass: "bg-pink-50",
    iconTextClass: "text-pink-600",
    defaultIcon: Plane,
  },
  tools: {
    label: "实用工具",
    pillClass: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
    iconBgClass: "bg-emerald-50",
    iconTextClass: "text-emerald-600",
    defaultIcon: Wrench,
  },
};

const SLUG_ICON: Record<string, typeof Globe> = {
  "china-passport-photo": BookOpen,
  "china-id-1inch": CreditCard,
  "us-visa-photo": Globe,
  "uk-eu-passport-photo": Globe,
  "korea-visa-photo": Plane,
  "k-eta-photo": Plane,
  "compress-100kb": Minimize2,
  "heic-to-jpg": FileImage,
};

export function ZhHomeDirectory({ presets }: ZhHomeDirectoryProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [selectedCategory, setSelectedCategory] =
    useState<ZhFilterCategory>("all");
  const [viewScope, setViewScope] = useState<ViewScope>("all");
  const [query, setQuery] = useState("");

  const filteredPresets = useMemo(() => {
    const normalized = query.trim().toLowerCase().replace(/\s+/g, "");

    return presets.filter((preset) => {
      if (viewScope === "featured" && !preset.featured) {
        return false;
      }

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
  }, [presets, viewScope, selectedCategory, query]);

  const handleSearchIconClick = () => {
    searchInputRef.current?.focus();
    const el = document.getElementById("directory");
    if (el && query.trim()) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main className="w-full">
      {/* 顶部深蓝渐变 Hero 横幅 (与下方面板无硬边界过渡) */}
      <section className="hero-dark-glow relative overflow-hidden text-white">
        <div
          aria-hidden="true"
          className="hero-glow-orb-a pointer-events-none absolute -top-24 left-1/2 h-[30rem] w-[48rem] -translate-x-1/2 rounded-full"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage:
              "radial-gradient(ellipse 75% 65% at 50% 20%, black 15%, transparent 78%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 75% 65% at 50% 20%, black 15%, transparent 78%)",
          }}
        />
        <div
          aria-hidden="true"
          className="hero-bottom-fade pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[140px] sm:h-[200px]"
        />

        <div className="relative z-10 mx-auto max-w-2xl px-4 pt-12 pb-24 text-center sm:px-6 sm:pt-16 sm:pb-32">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-medium text-blue-100 backdrop-blur-sm">
            <BadgeCheck className="h-3.5 w-3.5 text-sky-300" />
            100% 浏览器本地处理 · 照片绝不上传服务器
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.15]">
            您需要哪种证件照规格？
          </h1>
          <p className="mt-3 text-sm font-normal text-blue-100/90 sm:text-lg">
            照片文件绝不上传服务器（浏览器本地处理），轻松完成官方像素裁剪与 KB 压缩
          </p>

          {/* 半透明暗色胶囊搜索栏 */}
          <div className="mx-auto mt-8 max-w-xl">
            <div className="flex items-center gap-2.5 rounded-full border border-white/15 bg-black/45 p-1.5 shadow-lg backdrop-blur-md transition-all focus-within:border-white/35 focus-within:bg-black/55">
              <button
                type="button"
                onClick={handleSearchIconClick}
                aria-label="聚焦搜索框"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#111827] shadow-sm transition-transform hover:scale-105 sm:h-11 sm:w-11"
              >
                <Search className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.4} />
              </button>

              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索：中国护照、一寸、美国签证、韩国签证、K-ETA、100KB、HEIC..."
                aria-label="搜索证件照规格"
                className="h-10 min-w-0 flex-1 bg-transparent pr-2 text-sm text-white placeholder:text-white/60 focus:outline-none sm:h-11 sm:text-base"
              />

              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="清空搜索词"
                  className="mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 分类筛选栏与热门切换 */}
      <div className="mx-auto max-w-6xl px-4 pt-2 pb-12 sm:px-6 sm:pt-4">
      <section
        id="directory"
        aria-label="证件照与压缩工具目录"
        className="scroll-mt-20"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="按分类筛选"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORY_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = selectedCategory === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-[#3B6EF6] text-white shadow-xs"
                      : "text-[#6B7280] hover:bg-white hover:text-[#111827]"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="切换热门或全部规格"
            className="inline-flex self-start rounded-full border border-slate-200/80 bg-white p-1 shadow-2xs lg:self-auto"
          >
            <button
              type="button"
              onClick={() => setViewScope("featured")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                viewScope === "featured"
                  ? "bg-[#3B6EF6] text-white shadow-xs"
                  : "text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              热门 4 种
            </button>
            <button
              type="button"
              onClick={() => setViewScope("all")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                viewScope === "all"
                  ? "bg-[#3B6EF6] text-white shadow-xs"
                  : "text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              全部 {presets.length} 种
            </button>
          </div>
        </div>

        {/* 白色圆角列表卡片 */}
        <div className="mt-4 rounded-3xl border border-slate-100 bg-white p-2 shadow-sm sm:p-4">
          {filteredPresets.length > 0 ? (
            <>
              <div className="hidden grid-cols-[96px_minmax(0,1fr)_110px_220px_118px] items-center gap-4 border-b border-slate-100 px-4 pt-1 pb-3 text-xs font-semibold text-[#6B7280] md:grid">
                <span>编号</span>
                <span>证件类型 · 官方规格</span>
                <span>分类</span>
                <span>推荐像素 · 体积限制</span>
                <span className="text-right">操作</span>
              </div>

              <div className="divide-y divide-slate-100">
                {filteredPresets.map((preset, index) => {
                  const cat = CATEGORY_STYLE[preset.category];
                  const RowIcon = SLUG_ICON[preset.slug] ?? cat.defaultIcon;
                  const rowNum = String(index + 1).padStart(2, "0");

                  return (
                    <Link
                      key={preset.slug}
                      href={`/zh/${preset.slug}`}
                      className="group flex flex-col gap-3 rounded-2xl p-4 transition-colors hover:bg-[#F4F6FA]/80 md:grid md:grid-cols-[96px_minmax(0,1fr)_110px_220px_118px] md:items-center md:gap-4 md:px-4 md:py-3.5"
                    >
                      <div className="flex items-center justify-between gap-3 md:contents">
                        <div className="flex items-center gap-3">
                          <span className="w-6 text-sm font-bold tabular-nums text-[#6B7280]">
                            {rowNum}
                          </span>
                          <span
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${cat.iconBgClass} ${cat.iconTextClass}`}
                          >
                            <RowIcon className="h-5 w-5" strokeWidth={2} />
                          </span>

                          <div className="min-w-0 md:hidden">
                            <div className="flex items-center gap-1.5">
                              <h2 className="truncate text-base font-bold text-[#111827] group-hover:text-[#3B6EF6]">
                                {preset.title}
                              </h2>
                              <BadgeCheck
                                className="h-4 w-4 shrink-0 text-[#3B6EF6]"
                                aria-label="官方规格认证"
                              />
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cat.pillClass}`}
                              >
                                {cat.label}
                              </span>
                              {preset.featured && (
                                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-100">
                                  热门
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="hidden min-w-0 md:block">
                        <div className="flex items-center gap-1.5">
                          <h2 className="truncate text-base font-bold text-[#111827] transition-colors group-hover:text-[#3B6EF6]">
                            {preset.title}
                          </h2>
                          <BadgeCheck
                            className="h-4 w-4 shrink-0 text-[#3B6EF6]"
                            aria-label="官方规格认证"
                          />
                          {preset.featured && (
                            <span className="ml-1 shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-100">
                              热门
                            </span>
                          )}
                          {preset.mode === "batch" && (
                            <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-[#6B7280]">
                              批量 / ZIP
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[#6B7280]">
                          {preset.easySummary}
                        </p>
                      </div>

                      <div className="hidden md:block">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${cat.pillClass}`}
                        >
                          {cat.label}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 md:contents md:border-t-0 md:pt-0">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold tabular-nums text-[#111827] sm:text-sm">
                            {preset.specLabel}
                          </p>
                          <p className="mt-0.5 text-xs font-semibold tabular-nums text-[#3B6EF6]">
                            {preset.sizeLabel}
                          </p>
                        </div>

                        <div className="shrink-0 md:text-right">
                          <span className="inline-flex h-10 items-center justify-center gap-1 rounded-full bg-[#F4F6FA] px-4 text-xs font-bold text-[#111827] transition-all group-hover:bg-[#3B6EF6] group-hover:text-white sm:text-sm">
                            <span>去制作</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                              strokeWidth={2.4}
                            />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="px-6 py-14 text-center">
              <p className="text-base font-semibold text-[#111827]">
                未找到匹配的规格，请换个关键词或直接使用“压图至 100KB”。
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedCategory("all");
                    setViewScope("all");
                  }}
                  className="inline-flex h-11 items-center rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-[#111827] transition-colors hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
                >
                  重置筛选
                </button>
                <Link
                  href="/zh/compress-100kb"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#3B6EF6] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#2554D6]"
                >
                  压图至 100KB
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
      </div>
    </main>
  );
}
