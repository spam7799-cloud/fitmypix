"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import {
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
import messages from "@/data/messages.ko.json";
import {
  isHeicFile,
  prepareImagePreview,
  processImage,
  triggerBrowserDownload,
  type PreparedPreview,
} from "@/lib/imageProcessor";
import type { CropAreaPixels, ImageProcessResult, Preset } from "@/lib/types";
import { AdSlot } from "@/components/AdSlot";
import { FaceGuideOverlay } from "@/components/wizard/FaceGuideOverlay";
import { ResultChecklist } from "@/components/wizard/ResultChecklist";
import { WizardStepIndicator } from "@/components/wizard/WizardStepIndicator";

interface SinglePhotoWizardProps {
  preset: Preset;
}

export function SinglePhotoWizard({ preset }: SinglePhotoWizardProps) {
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

  const aspect = useMemo(() => {
    if (preset.width && preset.height) {
      return preset.width / preset.height;
    }
    return 3 / 4;
  }, [preset.width, preset.height]);

  // react-easy-crop 컨테이너 크기를 실측해 크롭 박스 크기와 SVG 가이드선 크기를 100% 일치시킨다.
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

  // 컴포넌트 언마운트 시 Object URL 정리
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
        ? messages.wizard.upload.convertingHeic
        : messages.wizard.upload.processing
    );

    try {
      const nextPrepared = await prepareImagePreview(file);
      setPrepared(nextPrepared);
      setResult(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedAreaPixels(null);
      setStep(2);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : messages.wizard.errors.decodeFailed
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
    setBusyMessage(messages.wizard.upload.processing);

    try {
      const processed = await processImage(prepared.sourceBlob, {
        slug: preset.slug,
        targetWidth: preset.width,
        targetHeight: preset.height,
        maxDimension: preset.maxDimension,
        cropArea: croppedAreaPixels,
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
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "사진 변환 중 문제가 생겼어요. 다시 시도해 주세요."
      );
    } finally {
      setBusyMessage(null);
    }
  };

  const handleReset = () => {
    setErrorMessage(null);
    setPrepared(null);
    setResult(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setStep(1);
  };

  const handleDownload = () => {
    if (!result) return;
    triggerBrowserDownload(result.blob, result.filename);
  };

  const stepLabels: [string, string, string] = [
    messages.wizard.stepLabels.step1,
    messages.wizard.stepLabels.step2,
    messages.wizard.stepLabels.step3,
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <WizardStepIndicator currentStep={step} labels={stepLabels} />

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
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {errorMessage}
        </div>
      )}

      {/* STEP 1: 사진 선택 */}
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
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors sm:py-16 ${
            isDragging
              ? "border-blue-500 bg-blue-50/70"
              : "border-slate-300 bg-slate-50/60 hover:border-blue-400"
          }`}
        >
          {busyMessage ? (
            <div className="flex flex-col items-center gap-3 py-6">
              <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
              <p className="text-base font-semibold text-slate-800">
                {busyMessage}
              </p>
            </div>
          ) : (
            <>
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <ImagePlus className="h-8 w-8" strokeWidth={2} />
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-6 inline-flex h-14 w-full max-w-xs items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 text-lg font-bold text-white shadow-sm transition-colors hover:bg-blue-700 active:scale-[0.99]"
              >
                {messages.wizard.upload.singleButton}
              </button>

              <p className="mt-4 text-sm font-medium text-slate-600">
                {messages.wizard.upload.dropHint}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {messages.wizard.upload.heicHint}
              </p>
            </>
          )}
        </div>
      )}

      {/* STEP 2: 수동 가이드선 맞춤 */}
      {step === 2 && prepared && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-slate-600">
              {preset.showFaceGuide
                ? messages.wizard.crop.hint
                : "사진을 움직이거나 확대해 원하는 구도로 맞춰보세요."}
            </p>

            {preset.showFaceGuide && (
              <button
                type="button"
                onClick={() => setShowGuide((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  showGuide
                    ? "border-blue-200 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {showGuide ? (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    {messages.wizard.crop.guideToggleOn}
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    {messages.wizard.crop.guideToggleOff}
                  </>
                )}
              </button>
            )}
          </div>

          {/* 중앙 크롭 캔버스 + 공식 SVG 가이드선 오버레이 */}
          <div
            ref={cropStageRef}
            className="relative h-[360px] w-full overflow-hidden rounded-2xl bg-slate-900 sm:h-[430px]"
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
                />
              </div>
            )}
          </div>

          {/* 확대/축소 슬라이더 */}
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
              aria-label="축소"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/70"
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
              aria-label={messages.wizard.crop.zoomLabel}
              className="h-2 flex-1 cursor-pointer accent-blue-600"
            />
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))))}
              aria-label="확대"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/70"
            >
              <ZoomIn className="h-5 w-5" />
            </button>
            <span className="w-12 text-right text-xs font-semibold tabular-nums text-slate-500">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          {/* 핵심 실행 버튼 */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={Boolean(busyMessage)}
              onClick={() => void handleGenerate()}
              className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 text-lg font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
            >
              {busyMessage ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>{busyMessage}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  <span>{messages.wizard.crop.confirmButton}</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={Boolean(busyMessage)}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-14 items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 text-base font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              {messages.wizard.crop.changePhotoButton}
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: 완료 및 저장 */}
      {step === 3 && result && (
        <div className="space-y-6">
          <div className="flex justify-center">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-2 shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={result.objectUrl}
                alt={`${preset.title} 변환 결과 미리보기`}
                className="max-h-72 w-auto rounded-xl object-contain"
              />
            </div>
          </div>

          <ResultChecklist
            result={result}
            easySummary={preset.easySummary}
            checkList={preset.checkList}
          />

          <div className="flex flex-col gap-3 pt-1">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 text-lg font-bold text-white shadow-sm transition-colors hover:bg-blue-700 active:scale-[0.99]"
            >
              <Download className="h-5 w-5" />
              <span>{messages.wizard.result.downloadButton}</span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                위치 다시 맞추기
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{messages.wizard.result.retryButton}</span>
              </button>
            </div>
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
