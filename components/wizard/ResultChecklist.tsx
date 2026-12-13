"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
} from "lucide-react";
import messages from "@/data/messages.ko.json";
import type { ImageProcessResult } from "@/lib/types";

interface ResultChecklistProps {
  result: ImageProcessResult;
  easySummary: string;
  checkList: string[];
}

export function ResultChecklist({
  result,
  easySummary,
  checkList,
}: ResultChecklistProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  const toggleItem = (index: number) => {
    setCheckedItems((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        {result.metSizeConstraint ? (
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>{messages.wizard.result.passBadge}</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-1.5 text-sm font-semibold text-amber-800 ring-1 ring-amber-200">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>{messages.wizard.result.warningBadge}</span>
          </div>
        )}

        <p className="mt-3.5 text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">
          {easySummary}
        </p>

        {result.notice && (
          <p className="mx-auto mt-3 max-w-lg rounded-2xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            {result.notice}
          </p>
        )}
      </div>

      {/* 접이식 상세 규격 수치 */}
      <div className="rounded-2xl border border-slate-100 bg-[#F4F6FA]">
        <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          aria-expanded={showDetails}
          className="flex w-full items-center justify-between px-5 py-3.5 text-sm font-semibold text-[#6B7280] transition-colors hover:text-[#111827]"
        >
          <span>
            {showDetails
              ? messages.wizard.result.detailsToggleClose
              : messages.wizard.result.detailsToggleOpen}
          </span>
          {showDetails ? (
            <ChevronUp className="h-4 w-4 text-[#6B7280]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#6B7280]" />
          )}
        </button>

        {showDetails && (
          <div className="grid grid-cols-2 gap-4 border-t border-slate-200/70 px-5 py-4 text-sm sm:grid-cols-4">
            <div>
              <span className="block text-xs text-[#6B7280]">이미지 크기</span>
              <span className="mt-0.5 block font-bold tabular-nums text-[#111827]">
                {result.width} × {result.height} px
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#6B7280]">변환 용량</span>
              <span className="mt-0.5 block font-bold tabular-nums text-emerald-700">
                {result.sizeKB} KB
              </span>
              <span className="block text-[11px] tabular-nums text-[#6B7280]">
                원본 {result.originalSizeKB} KB
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#6B7280]">해상도 정보</span>
              <span className="mt-0.5 block font-bold tabular-nums text-[#111827]">
                {result.dpi} DPI (JPG)
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="block text-xs text-[#6B7280]">저장 파일명</span>
              <span className="mt-0.5 block truncate font-mono text-xs font-semibold text-[#111827]">
                {result.filename}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 2초 눈 확인 체크리스트 */}
      {checkList.length > 0 && (
        <div className="rounded-2xl border border-slate-100 bg-[#F4F6FA]/70 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-[#3B6EF6]" />
            <h3 className="text-sm font-bold text-[#111827] sm:text-base">
              {messages.wizard.result.checklistTitle}
            </h3>
          </div>
          <p className="mt-1 text-xs text-[#6B7280] sm:text-sm">
            {messages.wizard.result.checklistSubtitle}
          </p>

          <ul className="mt-3.5 space-y-1.5">
            {checkList.map((item, idx) => {
              const checked = Boolean(checkedItems[idx]);
              return (
                <li key={item}>
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors hover:bg-white">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(idx)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#3B6EF6]"
                    />
                    <span
                      className={
                        checked
                          ? "text-[#6B7280] line-through"
                          : "text-[#111827]"
                      }
                    >
                      {item}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
