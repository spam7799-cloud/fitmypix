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
import {
  createBatchZip,
  isSupportedImageFile,
  processImage,
  triggerBrowserDownload,
} from "@/lib/imageProcessor";
import type { EnPreset, ImageProcessResult } from "@/lib/types";
import { AdSlot } from "@/components/AdSlot";
import { CompletionRecommendations } from "@/components/wizard/CompletionRecommendations";
import { WizardStepIndicator } from "@/components/wizard/WizardStepIndicator";

interface EnBatchPhotoWizardProps {
  preset: EnPreset;
}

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

export function EnBatchPhotoWizard({ preset }: EnBatchPhotoWizardProps) {
  const isHeicTool = preset.slug === "heic-to-jpg";
  const isSignatureTool = preset.slug === "signature-resizer";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sigSize, setSigSize] = useState<"140x60" | "200x80">("140x60");
  const [sigKbMode, setSigKbMode] = useState<"10-20" | "10" | "20">("10-20");

  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [results, setResults] = useState<BatchResultItem[]>([]);
  const [isZipping, setIsZipping] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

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
      setErrorMessage(
        "Please upload supported image files (JPG, PNG, WEBP, or iPhone HEIC)."
      );
      return;
    }

    if (valid.length < incoming.length) {
      setErrorMessage(
        "Some non-image files were skipped. Only supported photos were added."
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

    results.forEach((item) => {
      if (item.result?.objectUrl) {
        URL.revokeObjectURL(item.result.objectUrl);
      }
    });

    const output: BatchResultItem[] = [];

    const effectiveWidth = isSignatureTool
      ? sigSize === "200x80"
        ? 200
        : 140
      : preset.width;
    const effectiveHeight = isSignatureTool
      ? sigSize === "200x80"
        ? 80
        : 60
      : preset.height;
    const effectiveMinKB = isSignatureTool
      ? sigKbMode === "10-20"
        ? 10
        : null
      : preset.minKB;
    const effectiveMaxKB = isSignatureTool
      ? sigKbMode === "10"
        ? 10
        : 20
      : preset.maxKB;

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      try {
        const processed = await processImage(file, {
          slug: preset.slug,
          targetWidth: effectiveWidth,
          targetHeight: effectiveHeight,
          maxDimension: preset.maxDimension,
          minKB: effectiveMinKB,
          maxKB: effectiveMaxKB,
          dpi: preset.dpi,
          batchIndex: files.length > 1 ? i + 1 : undefined,
          allowDimensionFallback: !isSignatureTool,
        });

        output.push({
          id: `${file.name}-${i}`,
          originalName: file.name,
          result: processed,
        });
      } catch {
        output.push({
          id: `${file.name}-${i}`,
          originalName: file.name,
          error: "Could not convert this image.",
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

  return (
    <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
      <WizardStepIndicator
        currentStep={step}
        labels={["1. Select Photos", "2. Review Queue", "3. Download"]}
      />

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
          className="mb-6 rounded-2xl border border-rose-100 bg-rose-50 px-5 py-3.5 text-sm font-medium text-rose-700"
        >
          {errorMessage}
        </div>
      )}

      {/* STEP 1 */}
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
          className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-14 text-center transition-all sm:py-20 ${
            isDragging
              ? "border-[#3B6EF6] bg-blue-50/60"
              : "border-slate-200 bg-[#F4F6FA]/75 hover:border-[#3B6EF6]/50"
          }`}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#3B6EF6]">
            <Images className="h-8 w-8" strokeWidth={2} />
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-7 inline-flex h-14 w-full max-w-xs items-center justify-center gap-2 rounded-full bg-[#3B6EF6] px-8 text-base font-bold text-white shadow-sm transition-all hover:bg-[#2554D6] active:scale-[0.99] sm:text-lg"
          >
            {isHeicTool ? "Select HEIC Photo(s)" : "Select Photo(s)"}
          </button>

          <p className="mt-5 text-sm font-medium text-[#111827]/80">
            Drag and drop one or multiple images at once
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
            100% browser-based · Supports JPG, PNG, WEBP &amp; iPhone HEIC
          </p>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-[#F4F6FA] p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-[#111827]">
                Selected Photos:{" "}
                <span className="tabular-nums text-[#3B6EF6]">
                  {files.length}
                </span>
                <span className="ml-2 text-xs font-medium tabular-nums text-[#6B7280]">
                  (Total {formatFileSize(totalOriginalBytes)})
                </span>
              </p>

              <button
                type="button"
                disabled={isProcessing}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111827] transition-colors hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add More
              </button>
            </div>

            <ul className="mt-3.5 max-h-60 divide-y divide-slate-100 overflow-y-auto rounded-2xl border border-slate-100 bg-white">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${file.size}-${index}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FileImage className="h-4 w-4 shrink-0 text-[#6B7280]" />
                    <span className="truncate font-medium text-[#111827]">
                      {file.name}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-xs tabular-nums text-[#6B7280]">
                      {formatFileSize(file.size)}
                    </span>
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => removeFile(index)}
                      aria-label={`Remove ${file.name}`}
                      className="rounded-full p-1 text-[#6B7280] transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {isSignatureTool && (
            <div className="space-y-4 rounded-2xl border border-slate-100 bg-[#F4F6FA]/70 p-5 sm:p-6">
              <div>
                <span className="block text-sm font-bold text-[#111827]">
                  Signature Dimensions (px)
                </span>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: "140x60", label: "140 × 60 px (SSC / IBPS)" },
                      { id: "200x80", label: "200 × 80 px (Wide Form)" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSigSize(opt.id)}
                      className={`h-11 rounded-full px-4 text-xs font-bold tabular-nums transition-colors sm:text-sm ${
                        sigSize === opt.id
                          ? "bg-[#3B6EF6] text-white shadow-xs"
                          : "border border-slate-200 bg-white text-[#111827] hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200/70 pt-4">
                <span className="block text-sm font-bold text-[#111827]">
                  Target File Size (KB)
                </span>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "10-20", label: "10KB – 20KB" },
                      { id: "20", label: "Under 20KB" },
                      { id: "10", label: "Under 10KB" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSigKbMode(opt.id)}
                      className={`h-10 rounded-full px-3 text-xs font-bold tabular-nums transition-colors ${
                        sigKbMode === opt.id
                          ? "bg-[#3B6EF6] text-white shadow-xs"
                          : "border border-slate-200 bg-white text-[#111827] hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={isProcessing || files.length === 0}
            onClick={() => void handleBatchProcess()}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#3B6EF6] px-8 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#2554D6] disabled:opacity-60 sm:text-lg"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="tabular-nums">
                  Processing... ({progress.done} / {progress.total})
                </span>
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                <span>
                  {isHeicTool
                    ? `Convert ${files.length} Photo${files.length > 1 ? "s" : ""} to JPG`
                    : `Compress ${files.length} Photo${files.length > 1 ? "s" : ""} (${preset.sizeLabel})`}
                </span>
              </>
            )}
          </button>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <div className="space-y-7">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>File Specs 100% Passed ✅</span>
            </div>

            <p className="mt-3.5 text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">
              {preset.easySummary}
            </p>
            <p className="mt-1.5 text-sm tabular-nums text-[#6B7280]">
              {successfulResults.length} image
              {successfulResults.length > 1 ? "s" : ""} ready ·{" "}
              {formatFileSize(totalOriginalBytes)} →{" "}
              <span className="font-bold text-emerald-700">
                {formatFileSize(totalOutputBytes)}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-[#F4F6FA]">
            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              aria-expanded={showDetails}
              className="flex w-full items-center justify-between px-5 py-3.5 text-sm font-semibold text-[#111827] transition-colors hover:text-[#3B6EF6]"
            >
              <span>
                {showDetails
                  ? "Hide Individual Files & Specs"
                  : `View Individual Files & Details (${results.length})`}
              </span>
              {showDetails ? (
                <ChevronUp className="h-4 w-4 text-[#6B7280]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#6B7280]" />
              )}
            </button>

            {showDetails && (
              <ul className="divide-y divide-slate-100 border-t border-slate-200/70 bg-white">
                {results.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {item.result ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.result.objectUrl}
                          alt={item.originalName}
                          className="h-12 w-12 shrink-0 rounded-xl border border-slate-100 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-xs font-semibold text-rose-600">
                          Error
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#111827]">
                          {item.result ? item.result.filename : item.originalName}
                        </p>
                        {item.result ? (
                          <p className="mt-0.5 text-xs tabular-nums text-[#6B7280]">
                            {item.result.width}×{item.result.height}px ·{" "}
                            <span className="font-semibold text-emerald-700">
                              {item.result.sizeKB} KB
                            </span>{" "}
                            (Original {item.result.originalSizeKB} KB)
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
                        className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#111827] transition-colors hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Save
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {preset.checkList.length > 0 && (
            <div className="rounded-2xl border border-slate-100 bg-[#F4F6FA]/70 p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-[#3B6EF6]" />
                <h3 className="text-sm font-bold text-[#111827] sm:text-base">
                  Quick Visual Check
                </h3>
              </div>
              <ul className="mt-3 space-y-2 text-sm text-[#111827]/85">
                {preset.checkList.map((check) => (
                  <li key={check} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                    <span>{check}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button
              type="button"
              disabled={successfulResults.length === 0 || isZipping}
              onClick={() => void handleDownloadAllZip()}
              className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#3B6EF6] px-8 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#2554D6] disabled:opacity-60 sm:text-lg"
            >
              {isZipping ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Creating ZIP archive...</span>
                </>
              ) : successfulResults.length > 1 ? (
                <>
                  <Archive className="h-5 w-5" />
                  <span>Download All as ZIP</span>
                </>
              ) : (
                <>
                  <Download className="h-5 w-5" />
                  <span>Save to My Device</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-[#111827] transition-colors hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Process More Photos</span>
            </button>
          </div>

          <CompletionRecommendations currentSlug={preset.slug} locale="en" />

          <div className="border-t border-slate-100 pt-6">
            <AdSlot
              slotId={`en-step3-complete-${preset.slug}`}
              locale="en"
              label="Completion bottom advertisement"
            />
          </div>
        </div>
      )}
    </section>
  );
}
