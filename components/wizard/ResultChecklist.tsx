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
      {/* 상단 안심 배지 + 쉬운 결과 문구 */}
      <div className="text-center">
        {result.metSizeConstraint ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700 sm:text-base">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <span>{messages.wizard.result.passBadge}</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-bold text-amber-800 sm:text-base">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <span>{messages.wizard.result.warningBadge}</span>
          </div>
        )}

        <p className="mt-3 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
          {easySummary}
        </p>

        {result.notice && (
          <p className="mx-auto mt-2 max-w-lg rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-800">
            {result.notice}
          </p>
        )}
      </div>

      {/* 접이식 상세 규격 수치 (기본 숨김 — 숫자는 뒤로, 결과는 앞으로) */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70">
        <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          aria-expanded={showDetails}
          className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold text-slate-600 transition-colors hover:text-slate-900"
        >
          <span>
            {showDetails
              ? messages.wizard.result.detailsToggleClose
              : messages.wizard.result.detailsToggleOpen}
          </span>
          {showDetails ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </button>

        {showDetails && (
          <div className="grid grid-cols-2 gap-3 border-t border-slate-200 px-4 py-3.5 text-sm sm:grid-cols-4">
            <div>
              <span className="block text-xs text-slate-500">이미지 크기</span>
              <span className="mt-0.5 block font-bold tabular-nums text-slate-900">
                {result.width} × {result.height} px
              </span>
            </div>
            <div>
              <span className="block text-xs text-slate-500">변환 용량</span>
              <span className="mt-0.5 block font-bold tabular-nums text-emerald-700">
                {result.sizeKB} KB
              </span>
              <span className="block text-[11px] tabular-nums text-slate-400">
                원본 {result.originalSizeKB} KB
              </span>
            </div>
            <div>
              <span className="block text-xs text-slate-500">해상도 정보</span>
              <span className="mt-0.5 block font-bold tabular-nums text-slate-900">
                {result.dpi} DPI (JPG)
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="block text-xs text-slate-500">저장 파일명</span>
              <span className="mt-0.5 block truncate font-mono text-xs font-semibold text-slate-700">
                {result.filename}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 2초 눈 확인 체크리스트 */}
      {checkList.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900 sm:text-base">
              {messages.wizard.result.checklistTitle}
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            {messages.wizard.result.checklistSubtitle}
          </p>

          <ul className="mt-3 space-y-2">
            {checkList.map((item, idx) => {
              const checked = Boolean(checkedItems[idx]);
              return (
                <li key={item}>
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-xl px-2.5 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(idx)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span
                      className={
                        checked ? "text-slate-400 line-through" : "text-slate-700"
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
