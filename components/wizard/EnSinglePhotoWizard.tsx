"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  isHeicFile,
  loadImageFromBlob,
  prepareImagePreview,
  processImage,
  resolveOutputDimensions,
  triggerBrowserDownload,
  type PreparedPreview,
} from "@/lib/imageProcessor";
import type { CropAreaPixels, EnPreset, ImageProcessResult } from "@/lib/types";
import { AdSlot } from "@/components/AdSlot";
import { CompletionRecommendations } from "@/components/wizard/CompletionRecommendations";
import { FaceGuideOverlay } from "@/components/wizard/FaceGuideOverlay";
import { MobileSaveFallback } from "@/components/wizard/MobileSaveFallback";
import { WizardBackgroundOption } from "@/components/wizard/WizardBackgroundOption";
import { WizardStepIndicator } from "@/components/wizard/WizardStepIndicator";

interface EnSinglePhotoWizardProps {
  preset: EnPreset;
}

export function EnSinglePhotoWizard({ preset }: EnSinglePhotoWizardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cropStageRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isDragging, setIsDragging] = useState(false);
  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [prepared, setPrepared] = useState<PreparedPreview | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] =
    useState<CropAreaPixels | null>(null);
  const [showGuide, setShowGuide] = useState(preset.showFaceGuide);
  const [stageDims, setStageDims] = useState({ width: 320, height: 380 });
  const [result, setResult] = useState<ImageProcessResult | null>(null);
  const [bgColorHex, setBgColorHex] = useState<string | null>(null);
  const [bgProgressPct, setBgProgressPct] = useState<number | null>(null);

  const [showDetails, setShowDetails] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  const aspect = useMemo(() => {
    if (preset.width && preset.height) {
      return preset.width / preset.height;
    }
    return 1;
  }, [preset.width, preset.height]);

  useEffect(() => {
    if (step !== 2 || !cropStageRef.current) {
      return;
    }

    const updateSize = () => {
      if (!cropStageRef.current) return;
      const rect = cropStageRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageDims({ width: rect.width, height: rect.height });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(cropStageRef.current);
    return () => observer.disconnect();
  }, [step]);

  const cropBoxSize = useMemo(() => {
    const padding = 28;
    const availW = Math.max(120, stageDims.width - padding * 2);
    const availH = Math.max(120, stageDims.height - padding * 2);

    if (availW / availH > aspect) {
      const h = Math.round(availH);
      return { width: Math.round(h * aspect), height: h };
    }
    const w = Math.round(availW);
    return { width: w, height: Math.round(w / aspect) };
  }, [stageDims, aspect]);

  useEffect(() => {
    return () => {
      if (prepared?.previewUrl) {
        URL.revokeObjectURL(prepared.previewUrl);
      }
    };
  }, [prepared]);

  useEffect(() => {
    return () => {
      if (result?.objectUrl) {
        URL.revokeObjectURL(result.objectUrl);
      }
    };
  }, [result]);

  const handleFileSelect = useCallback(async (file: File | undefined | null) => {
    if (!file) return;

    setErrorMessage(null);
    setBusyMessage(
      isHeicFile(file)
        ? "Converting iPhone HEIC photo locally..."
        : "Loading your photo..."
    );

    try {
      const nextPrepared = await prepareImagePreview(file);
      setPrepared(nextPrepared);
      setResult(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedAreaPixels(null);
      setShowDetails(false);
      setCheckedItems({});
      setBgColorHex(null);
      setBgProgressPct(null);
      setStep(2);
    } catch {
      setErrorMessage(
        isHeicFile(file)
          ? "Could not read this HEIC file. Please try another photo or JPEG/PNG image."
          : "Please choose a valid image file (JPG, PNG, WEBP, or iPhone HEIC)."
      );
    } finally {
      setBusyMessage(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }, []);

  const handleCropComplete = useCallback(
    (_croppedArea: Area, areaPixels: Area) => {
      setCroppedAreaPixels({
        x: areaPixels.x,
        y: areaPixels.y,
        width: areaPixels.width,
        height: areaPixels.height,
      });
    },
    []
  );

  const handleGenerate = async () => {
    if (!prepared) return;

    setErrorMessage(null);
    setBusyMessage(
      bgColorHex
        ? "Replacing background & fitting specs locally..."
        : "Fitting dimensions & target KB locally..."
    );

    try {
      let inputBlob: Blob = prepared.sourceBlob;
      let cropAreaForProcess: CropAreaPixels | null = croppedAreaPixels;

      if (bgColorHex) {
        setBgProgressPct(5);
        const img = await loadImageFromBlob(prepared.sourceBlob);
        const srcW = croppedAreaPixels?.width ?? img.naturalWidth;
        const srcH = croppedAreaPixels?.height ?? img.naturalHeight;
        const dims = resolveOutputDimensions(srcW, srcH, {
          targetWidth: preset.width,
          targetHeight: preset.height,
          maxDimension: preset.maxDimension,
        });

        const croppedCanvas = document.createElement("canvas");
        croppedCanvas.width = dims.width;
        croppedCanvas.height = dims.height;
        const ctx = croppedCanvas.getContext("2d");
        if (!ctx) {
          throw new Error("Canvas context unavailable.");
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, dims.width, dims.height);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        if (croppedAreaPixels) {
          const sx = Math.max(0, Math.round(croppedAreaPixels.x));
          const sy = Math.max(0, Math.round(croppedAreaPixels.y));
          const sw = Math.max(
            1,
            Math.min(img.naturalWidth - sx, Math.round(croppedAreaPixels.width))
          );
          const sh = Math.max(
            1,
            Math.min(
              img.naturalHeight - sy,
              Math.round(croppedAreaPixels.height)
            )
          );
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dims.width, dims.height);
        } else {
          ctx.drawImage(img, 0, 0, dims.width, dims.height);
        }

        const { compositeBackground, inferPortraitMatte } = await import(
          "@/lib/backgroundEngine"
        );
        const matte = await inferPortraitMatte(croppedCanvas, (pct) => {
          setBgProgressPct(pct);
        });
        const composited = compositeBackground(
          croppedCanvas,
          matte,
          { kind: "solid", hex: bgColorHex },
          45,
          35
        );
        const bgBlob = await new Promise<Blob>((resolve, reject) => {
          composited.toBlob(
            (b) =>
              b
                ? resolve(b)
                : reject(new Error("Failed to composite background.")),
            "image/png"
          );
        });
        inputBlob = bgBlob;
        cropAreaForProcess = null;
      }

      const processed = await processImage(inputBlob, {
        slug: preset.slug,
        targetWidth: preset.width,
        targetHeight: preset.height,
        maxDimension: preset.maxDimension,
        cropArea: cropAreaForProcess,
        minKB: preset.minKB,
        maxKB: preset.maxKB,
        dpi: preset.dpi,
        allowDimensionFallback: false,
      });

      setResult({
        ...processed,
        wasHeic: prepared.wasHeic,
      });
      setStep(3);
    } catch {
      setErrorMessage(
        "Something went wrong while processing your photo. Please try again."
      );
    } finally {
      setBusyMessage(null);
      setBgProgressPct(null);
    }
  };

  const handleReset = () => {
    setErrorMessage(null);
    setPrepared(null);
    setResult(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setShowDetails(false);
    setCheckedItems({});
    setBgColorHex(null);
    setBgProgressPct(null);
    setStep(1);
  };

  const handleDownload = () => {
    if (!result) return;
    triggerBrowserDownload(result.blob, result.filename);
  };

  const englishNotice = result && !result.metSizeConstraint
    ? preset.maxKB && result.sizeKB > preset.maxKB
      ? "This photo has dense background detail and slightly exceeded the target KB limit. Using a plain white background reduces file size further."
      : "This photo is very simple and came out slightly below the minimum KB guideline. Try a higher-resolution original."
    : null;

  return (
    <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
      <WizardStepIndicator
        currentStep={step}
        labels={["1. Select Photo", "2. Align Guide", "3. Download"]}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.heic,.heif"
        className="hidden"
        onChange={(e) => void handleFileSelect(e.target.files?.[0])}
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
            void handleFileSelect(e.dataTransfer.files?.[0]);
          }}
          className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-14 text-center transition-all sm:py-20 ${
            isDragging
              ? "border-[#3B6EF6] bg-blue-50/60"
              : "border-slate-200 bg-[#F4F6FA]/75 hover:border-[#3B6EF6]/50"
          }`}
        >
          {busyMessage ? (
            <div className="flex flex-col items-center gap-3.5 py-6">
              <Loader2 className="h-10 w-10 animate-spin text-[#3B6EF6]" />
              <p className="text-base font-semibold text-[#111827]">
                {busyMessage}
              </p>
            </div>
          ) : (
            <>
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#3B6EF6]">
                <ImagePlus className="h-8 w-8" strokeWidth={2} />
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-7 inline-flex h-14 w-full max-w-xs items-center justify-center gap-2 rounded-full bg-[#3B6EF6] px-8 text-base font-bold text-white shadow-sm transition-all hover:bg-[#2554D6] active:scale-[0.99] sm:text-lg"
              >
                Choose My Photo
              </button>

              <p className="mt-5 text-sm font-medium text-[#111827]/80">
                Or drag and drop your image right here
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Supports JPG, PNG, WEBP &amp; iPhone HEIC (processed 100% locally)
              </p>
            </>
          )}
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && prepared && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-[#6B7280]">
              Drag and zoom to center your face inside the official guide lines.
            </p>

            {preset.showFaceGuide && (
              <button
                type="button"
                onClick={() => setShowGuide((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  showGuide
                    ? "bg-[#3B6EF6] text-white"
                    : "border border-slate-200 bg-[#F4F6FA] text-[#111827] hover:bg-slate-200/70"
                }`}
              >
                {showGuide ? (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    Face Guide On
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Face Guide Off
                  </>
                )}
              </button>
            )}
          </div>

          <div
            ref={cropStageRef}
            className="relative h-[360px] w-full overflow-hidden rounded-3xl bg-[#0F172A] sm:h-[430px]"
          >
            <Cropper
              image={prepared.previewUrl}
              crop={crop}
              zoom={zoom}
              minZoom={1}
              maxZoom={3}
              aspect={aspect}
              cropSize={cropBoxSize}
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={handleCropComplete}
            />

            {preset.showFaceGuide && showGuide && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <FaceGuideOverlay
                  guideType={preset.guideType}
                  width={cropBoxSize.width}
                  height={cropBoxSize.height}
                  locale="en"
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 rounded-full bg-[#F4F6FA] px-5 py-3">
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))
              }
              aria-label="Zoom out"
              className="rounded-full p-1 text-[#6B7280] transition-colors hover:bg-white hover:text-[#111827]"
            >
              <ZoomOut className="h-5 w-5" />
            </button>
            <input
              type="range"
              min={1}
              max={3}
              step={0.02}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              aria-label="Zoom"
              className="h-1.5 flex-1 cursor-pointer accent-[#3B6EF6]"
            />
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))))
              }
              aria-label="Zoom in"
              className="rounded-full p-1 text-[#6B7280] transition-colors hover:bg-white hover:text-[#111827]"
            >
              <ZoomIn className="h-5 w-5" />
            </button>
            <span className="w-12 text-right text-xs font-semibold tabular-nums text-[#6B7280]">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          <WizardBackgroundOption
            locale="en"
            presetSlug={preset.slug}
            value={bgColorHex}
            onChange={setBgColorHex}
            disabled={Boolean(busyMessage)}
            progressPct={bgProgressPct}
          />

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={Boolean(busyMessage)}
              onClick={() => void handleGenerate()}
              className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-[#3B6EF6] px-7 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#2554D6] disabled:opacity-60 sm:text-lg"
            >
              {busyMessage ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>{busyMessage}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  <span>Fit Official Specs</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={Boolean(busyMessage)}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-14 items-center justify-center rounded-full border border-slate-200 bg-white px-6 text-base font-semibold text-[#111827] transition-colors hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
            >
              Change Photo
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && result && (
        <div className="space-y-7">
          <div className="flex justify-center">
            <div className="overflow-hidden rounded-3xl border border-slate-100 bg-[#F4F6FA] p-3 shadow-2xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={result.objectUrl}
                alt={`${preset.title} converted preview`}
                className="max-h-72 w-auto rounded-2xl object-contain"
              />
            </div>
          </div>

          <div className="space-y-5">
            <div className="text-center">
              {result.metSizeConstraint ? (
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>File Specs 100% Passed ✅</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-1.5 text-sm font-semibold text-amber-800 ring-1 ring-amber-200">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span>Please double-check the target file size</span>
                </div>
              )}

              <p className="mt-3.5 text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">
                {preset.easySummary}
              </p>

              {englishNotice && (
                <p className="mx-auto mt-3 max-w-lg rounded-2xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                  {englishNotice}
                </p>
              )}
            </div>

            {/* Collapsible Technical Specs */}
            <div className="rounded-2xl border border-slate-100 bg-[#F4F6FA]">
              <button
                type="button"
                onClick={() => setShowDetails((prev) => !prev)}
                aria-expanded={showDetails}
                className="flex w-full items-center justify-between px-5 py-3.5 text-sm font-semibold text-[#6B7280] transition-colors hover:text-[#111827]"
              >
                <span>
                  {showDetails
                    ? "Hide Technical Details"
                    : "View Technical Details (px · KB · DPI)"}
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
                    <span className="block text-xs text-[#6B7280]">
                      Dimensions
                    </span>
                    <span className="mt-0.5 block font-bold tabular-nums text-[#111827]">
                      {result.width} × {result.height} px
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-[#6B7280]">
                      File Size
                    </span>
                    <span className="mt-0.5 block font-bold tabular-nums text-emerald-700">
                      {result.sizeKB} KB
                    </span>
                    <span className="block text-[11px] tabular-nums text-[#6B7280]">
                      Original {result.originalSizeKB} KB
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-[#6B7280]">
                      Resolution
                    </span>
                    <span className="mt-0.5 block font-bold tabular-nums text-[#111827]">
                      {result.dpi} DPI (JPG)
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="block text-xs text-[#6B7280]">
                      Filename
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-xs font-semibold text-[#111827]">
                      {result.filename}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 2-Second Visual Checklist */}
            {preset.checkList.length > 0 && (
              <div className="rounded-2xl border border-slate-100 bg-[#F4F6FA]/70 p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-[#3B6EF6]" />
                  <h3 className="text-sm font-bold text-[#111827] sm:text-base">
                    2-Second Visual Check Before Submitting
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#6B7280] sm:text-sm">
                  Dimensions and KB size are already handled. Quickly verify the
                  visual items below:
                </p>

                <ul className="mt-3.5 space-y-1.5">
                  {preset.checkList.map((item, idx) => {
                    const checked = Boolean(checkedItems[idx]);
                    return (
                      <li key={item}>
                        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors hover:bg-white">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setCheckedItems((prev) => ({
                                ...prev,
                                [idx]: !prev[idx],
                              }))
                            }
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

          <div className="flex flex-col gap-3 pt-1">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#3B6EF6] px-8 text-base font-bold text-white shadow-sm transition-all hover:bg-[#2554D6] active:scale-[0.99] sm:text-lg"
            >
              <Download className="h-5 w-5" />
              <span>Save to My Device</span>
            </button>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex h-12 items-center justify-center rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-[#111827] transition-colors hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
              >
                Adjust Crop Again
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-12 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-[#111827] transition-colors hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Try Another Photo</span>
              </button>
            </div>
          </div>

          <MobileSaveFallback
            locale="en"
            imageUrl={result.objectUrl}
            alt={`${preset.title} converted image for mobile save`}
          />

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
