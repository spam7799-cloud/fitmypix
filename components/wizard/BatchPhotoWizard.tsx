"use client";

import { useEffect, useRef, useState } from "react";
import {
  Archive,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  FileImage,
  Images,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import messages from "@/data/messages.ko.json";
import {
  createBatchZip,
  isSupportedImageFile,
  processImage,
  triggerBrowserDownload,
} from "@/lib/imageProcessor";
import type { ImageProcessResult, Preset } from "@/lib/types";
import { AdSlot } from "@/components/AdSlot";
import { WizardStepIndicator } from "@/components/wizard/WizardStepIndicator";

interface BatchPhotoWizardProps {
  preset: Preset;
}

type CustomResizeMode = "keep" | "maxDimension" | "exact";

interface BatchResultItem {
  id: string;
  originalName: string;
  result?: ImageProcessResult;
  error?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function BatchPhotoWizard({ preset }: BatchPhotoWizardProps) {
  const isCustom = preset.slug === "custom-resize";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // custom-resize 전용 옵션 상태
  const [resizeMode, setResizeMode] = useState<CustomResizeMode>("maxDimension");
  const [customMaxDim, setCustomMaxDim] = useState("1200");
  const [customWidth, setCustomWidth] = useState("800");
  const [customHeight, setCustomHeight] = useState("");
  const [customMaxKB, setCustomMaxKB] = useState("300");

  // 압축 진행 및 결과 상태
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [results, setResults] = useState<BatchResultItem[]>([]);
  const [isZipping, setIsZipping] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  // 결과 Object URL 메모리 해제
  useEffect(() => {
    return () => {
      results.forEach((item) => {
        if (item.result?.objectUrl) {
          URL.revokeObjectURL(item.result.objectUrl);
        }
      });
    };
  }, [results]);

  const addFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const incoming = Array.from(fileList);
    const valid = incoming.filter((file) => isSupportedImageFile(file));

    if (valid.length === 0) {
      setErrorMessage(messages.wizard.errors.invalidFile);
      return;
    }

    if (valid.length < incoming.length) {
      setErrorMessage(
        "이미지가 아닌 일부 파일은 제외하고 지원되는 사진만 담았어요."
      );
    } else {
      setErrorMessage(null);
    }

    setFiles((prev) => [...prev, ...valid]);
    setStep(2);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (next.length === 0) {
        setStep(1);
      }
      return next;
    });
  };

  const handleBatchProcess = async () => {
    if (files.length === 0) return;

    setErrorMessage(null);
    setIsProcessing(true);
    setProgress({ done: 0, total: files.length });

    // 기존 결과 URL 정리
    results.forEach((item) => {
      if (item.result?.objectUrl) {
        URL.revokeObjectURL(item.result.objectUrl);
      }
    });

    const parsedMaxKB = isCustom
      ? Number(customMaxKB) > 0
        ? Number(customMaxKB)
        : null
      : preset.maxKB;

    const parsedMaxDim =
      isCustom && resizeMode === "maxDimension" && Number(customMaxDim) > 0
        ? Number(customMaxDim)
        : isCustom
          ? null
          : preset.maxDimension;

    const parsedWidth =
      isCustom && resizeMode === "exact" && Number(customWidth) > 0
        ? Number(customWidth)
        : preset.width;

    const parsedHeight =
      isCustom && resizeMode === "exact" && Number(customHeight) > 0
        ? Number(customHeight)
        : preset.height;

    const output: BatchResultItem[] = [];

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      try {
        const processed = await processImage(file, {
          slug: preset.slug,
          targetWidth: parsedWidth,
          targetHeight: parsedHeight,
          maxDimension: parsedMaxDim,
          minKB: preset.minKB,
          maxKB: parsedMaxKB,
          dpi: preset.dpi,
          batchIndex: files.length > 1 ? i + 1 : undefined,
          allowDimensionFallback: true,
        });

        output.push({
          id: `${file.name}-${i}`,
          originalName: file.name,
          result: processed,
        });
      } catch (error) {
        output.push({
          id: `${file.name}-${i}`,
          originalName: file.name,
          error:
            error instanceof Error
              ? error.message
              : "변환에 실패했어요.",
        });
      }
      setProgress({ done: i + 1, total: files.length });
    }

    setResults(output);
    setIsProcessing(false);
    setStep(3);
  };

  const successfulResults = results
    .map((item) => item.result)
    .filter((item): item is ImageProcessResult => Boolean(item));

  const totalOriginalBytes = files.reduce((sum, f) => sum + f.size, 0);
  const totalOutputBytes = successfulResults.reduce(
    (sum, r) => sum + r.sizeBytes,
    0
  );

  const handleDownloadAllZip = async () => {
    if (successfulResults.length === 0) return;

    if (successfulResults.length === 1) {
      triggerBrowserDownload(
        successfulResults[0].blob,
        successfulResults[0].filename
      );
      return;
    }

    setIsZipping(true);
    try {
      const { blob, filename } = await createBatchZip(
        successfulResults,
        preset.slug
      );
      triggerBrowserDownload(blob, filename);
    } finally {
      setIsZipping(false);
    }
  };

  const handleReset = () => {
    results.forEach((item) => {
      if (item.result?.objectUrl) {
        URL.revokeObjectURL(item.result.objectUrl);
      }
    });
    setResults([]);
    setFiles([]);
    setErrorMessage(null);
    setShowDetails(false);
    setStep(1);
  };

  const stepLabels: [string, string, string] = [
    "1. 사진 고르기",
    isCustom ? "2. 크기·용량 설정" : "2. 목록 확인",
    "3. 한 번에 저장",
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <WizardStepIndicator currentStep={step} labels={stepLabels} />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.heic,.heif"
        multiple
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />

      {errorMessage && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {errorMessage}
        </div>
      )}

      {/* STEP 1: 다중 사진 선택 */}
      {step === 1 && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            addFiles(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors sm:py-16 ${
            isDragging
              ? "border-blue-500 bg-blue-50/70"
              : "border-slate-300 bg-slate-50/60 hover:border-blue-400"
          }`}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Images className="h-8 w-8" strokeWidth={2} />
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-6 inline-flex h-14 w-full max-w-xs items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 text-lg font-bold text-white shadow-sm transition-colors hover:bg-blue-700 active:scale-[0.99]"
          >
            {messages.wizard.upload.batchButton}
          </button>

          <p className="mt-4 text-sm font-medium text-slate-600">
            영수증이나 사진 여러 장을 한꺼번에 끌어다 놓아도 돼요
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {messages.wizard.upload.heicHint}
          </p>
        </div>
      )}

      {/* STEP 2: 파일 목록 확인 및 (자유 모드 시) 옵션 설정 */}
      {step === 2 && (
        <div className="space-y-5">
          {/* 선택된 파일 목록 */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-slate-900">
                선택된 사진{" "}
                <span className="tabular-nums text-blue-600">
                  {files.length}장
                </span>
                <span className="ml-2 text-xs font-medium tabular-nums text-slate-500">
                  (총 {formatFileSize(totalOriginalBytes)})
                </span>
              </p>

              <button
                type="button"
                disabled={isProcessing}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                사진 더 추가
              </button>
            </div>

            <ul className="mt-3 max-h-60 divide-y divide-slate-200/80 overflow-y-auto rounded-xl border border-slate-200 bg-white">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${file.size}-${index}`}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FileImage className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate font-medium text-slate-800">
                      {file.name}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="text-xs font-medium tabular-nums text-slate-500">
                      {formatFileSize(file.size)}
                    </span>
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => removeFile(index)}
                      aria-label={`${file.name} 제거`}
                      className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* 자유 크기·용량 모드 전용 설정 패널 */}
          {isCustom && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div>
                <label
                  htmlFor="custom-max-kb"
                  className="block text-sm font-bold text-slate-900"
                >
                  목표 최대 용량 (KB)
                </label>
                <p className="mt-0.5 text-xs text-slate-500">
                  비워두면 용량 제한 없이 고화질 JPG로 변환해요.
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <input
                    id="custom-max-kb"
                    type="number"
                    min={10}
                    max={10000}
                    value={customMaxKB}
                    onChange={(e) => setCustomMaxKB(e.target.value)}
                    placeholder="예: 300"
                    className="h-11 w-32 rounded-xl border border-slate-200 px-3.5 text-sm font-semibold tabular-nums text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                  <span className="text-sm font-medium text-slate-500">KB 이하</span>
                  <div className="flex flex-wrap gap-1.5 sm:ml-2">
                    {["100", "200", "500", "1000"].map((kb) => (
                      <button
                        key={kb}
                        type="button"
                        onClick={() => setCustomMaxKB(kb)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                          customMaxKB === kb
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {kb}KB
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <span className="block text-sm font-bold text-slate-900">
                  사진 크기(픽셀) 조절
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {[
                    { id: "maxDimension" as const, label: "긴 변 기준 축소" },
                    { id: "exact" as const, label: "가로·세로 직접 입력" },
                    { id: "keep" as const, label: "원본 크기 유지" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setResizeMode(opt.id)}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        resizeMode === opt.id
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {resizeMode === "maxDimension" && (
                  <div className="mt-3 flex items-center gap-2">
                    <input
                      type="number"
                      min={100}
                      max={6000}
                      value={customMaxDim}
                      onChange={(e) => setCustomMaxDim(e.target.value)}
                      aria-label="긴 변 최대 픽셀"
                      className="h-11 w-32 rounded-xl border border-slate-200 px-3.5 text-sm font-semibold tabular-nums text-slate-900 focus:border-blue-500 focus:outline-none"
                    />
                    <span className="text-sm text-slate-500">
                      px 이하로 비율 유지 축소
                    </span>
                  </div>
                )}

                {resizeMode === "exact" && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min={50}
                      max={6000}
                      value={customWidth}
                      onChange={(e) => setCustomWidth(e.target.value)}
                      placeholder="가로(px)"
                      aria-label="가로 픽셀"
                      className="h-11 w-28 rounded-xl border border-slate-200 px-3 text-sm font-semibold tabular-nums text-slate-900 focus:border-blue-500 focus:outline-none"
                    />
                    <span className="text-slate-400">×</span>
                    <input
                      type="number"
                      min={50}
                      max={6000}
                      value={customHeight}
                      onChange={(e) => setCustomHeight(e.target.value)}
                      placeholder="세로(자동)"
                      aria-label="세로 픽셀"
                      className="h-11 w-28 rounded-xl border border-slate-200 px-3 text-sm font-semibold tabular-nums text-slate-900 focus:border-blue-500 focus:outline-none"
                    />
                    <span className="text-xs text-slate-500">
                      한쪽만 입력하면 비율을 유지해요
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 압축 실행 버튼 */}
          <button
            type="button"
            disabled={isProcessing || files.length === 0}
            onClick={() => void handleBatchProcess()}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 text-lg font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="tabular-nums">
                  압축 중... ({progress.done} / {progress.total}장)
                </span>
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                <span>{files.length}장 한 번에 규격 맞추기</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* STEP 3: 완료 및 개별/ZIP 다운로드 */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700 sm:text-base">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <span>{messages.wizard.result.passBadge}</span>
            </div>

            <p className="mt-3 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              {preset.easySummary}
            </p>
            <p className="mt-1 text-sm font-medium tabular-nums text-slate-500">
              총 {successfulResults.length}장 변환 완료 ·{" "}
              {formatFileSize(totalOriginalBytes)} →{" "}
              <span className="font-bold text-emerald-700">
                {formatFileSize(totalOutputBytes)}
              </span>
            </p>
          </div>

          {/* 접이식 개별 결과 및 상세 수치 */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70">
            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              aria-expanded={showDetails}
              className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold text-slate-700 hover:text-slate-900"
            >
              <span>
                {showDetails
                  ? "개별 사진 미리보기 및 수치 접기"
                  : `개별 사진 저장 및 상세 수치 보기 (${results.length}장)`}
              </span>
              {showDetails ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {showDetails && (
              <ul className="divide-y divide-slate-200 border-t border-slate-200 bg-white">
                {results.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {item.result ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.result.objectUrl}
                          alt={item.originalName}
                          className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-xs font-bold text-rose-600">
                          오류
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {item.result ? item.result.filename : item.originalName}
                        </p>
                        {item.result ? (
                          <p className="mt-0.5 text-xs tabular-nums text-slate-500">
                            {item.result.width}×{item.result.height}px ·{" "}
                            <span className="font-semibold text-emerald-700">
                              {item.result.sizeKB} KB
                            </span>{" "}
                            (원본 {item.result.originalSizeKB} KB)
                          </p>
                        ) : (
                          <p className="mt-0.5 text-xs text-rose-600">
                            {item.error}
                          </p>
                        )}
                      </div>
                    </div>

                    {item.result && (
                      <button
                        type="button"
                        onClick={() =>
                          triggerBrowserDownload(
                            item.result!.blob,
                            item.result!.filename
                          )
                        }
                        className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-blue-500 hover:text-blue-600"
                      >
                        <Download className="h-3.5 w-3.5" />
                        저장
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 2초 눈 확인 체크리스트 */}
          {preset.checkList.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                  {messages.wizard.result.checklistTitle}
                </h3>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700">
                {preset.checkList.map((check) => (
                  <li key={check} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span>{check}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 핵심 저장 버튼 */}
          <div className="flex flex-col gap-3">
            <button
              type="button"
              disabled={successfulResults.length === 0 || isZipping}
              onClick={() => void handleDownloadAllZip()}
              className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 text-lg font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
            >
              {isZipping ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>ZIP 파일 묶는 중...</span>
                </>
              ) : successfulResults.length > 1 ? (
                <>
                  <Archive className="h-5 w-5" />
                  <span>{messages.wizard.result.downloadZipButton}</span>
                </>
              ) : (
                <>
                  <Download className="h-5 w-5" />
                  <span>{messages.wizard.result.downloadButton}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{messages.wizard.result.retryButton}</span>
            </button>
          </div>

          <div className="border-t border-slate-100 pt-5">
            <AdSlot
              slotId={`step3-complete-${preset.slug}`}
              label="완료 화면 하단 광고"
            />
          </div>
        </div>
      )}
    </section>
  );
}
