"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertTriangle,
  Aperture,
  CheckCircle2,
  Download,
  Eye,
  Grid,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Lock,
  Palette,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from "lucide-react";
import {
  GRADIENT_BG_PRESETS,
  SOLID_BG_SWATCHES,
  compositeBackground,
  exportCanvasAsFile,
  inferPortraitMatte,
  renderImageToWorkingCanvas,
  type AlphaMatteResult,
  type BackgroundFillMode,
} from "@/lib/backgroundEngine";
import { MobileSaveFallback } from "@/components/wizard/MobileSaveFallback";
import {
  isHeicFile,
  prepareImagePreview,
  triggerBrowserDownload,
} from "@/lib/imageProcessor";

interface BackgroundEditorProps {
  locale: "ko" | "en";
}

type BgTab = "transparent" | "solid" | "gradient" | "blur" | "image";

const CHECKERBOARD_STYLE = {
  backgroundColor: "#f1f5f9",
  backgroundImage:
    "linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)",
  backgroundSize: "16px 16px",
  backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
} as const;

export function BackgroundEditor({ locale }: BackgroundEditorProps) {
  const isEn = locale === "en";

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgFileInputRef = useRef<HTMLInputElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const matteRef = useRef<AlphaMatteResult | null>(null);
  const compositedRef = useRef<HTMLCanvasElement | null>(null);
  const srcPreviewUrlRef = useRef<string | null>(null);
  const bgPreviewUrlRef = useRef<string | null>(null);

  const [hasImage, setHasImage] = useState(false);
  const [imageDims, setImageDims] = useState<{ w: number; h: number } | null>(
    null
  );
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [busyLabel, setBusyLabel] = useState<string | null>(null);
  const [progressPct, setProgressPct] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [fallbackImageUrl, setFallbackImageUrl] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);

  // 배경 모드 및 옵션
  const [activeTab, setActiveTab] = useState<BgTab>("transparent");
  const [solidHex, setSolidHex] = useState<string>("#FFFFFF");
  const [gradientId, setGradientId] = useState<string>(
    GRADIENT_BG_PRESETS[0].id
  );
  const [blurPx, setBlurPx] = useState<number>(14);
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);
  const [bgImageName, setBgImageName] = useState<string | null>(null);

  // 경계선 다듬기 슬라이더
  const [edgeThreshold, setEdgeThreshold] = useState<number>(45);
  const [edgeSoftness, setEdgeSoftness] = useState<number>(35);

  const revokeUrl = (ref: React.MutableRefObject<string | null>) => {
    if (ref.current) {
      URL.revokeObjectURL(ref.current);
      ref.current = null;
    }
  };

  useEffect(() => {
    return () => {
      revokeUrl(srcPreviewUrlRef);
      revokeUrl(bgPreviewUrlRef);
    };
  }, []);

  const currentFillMode = useMemo<BackgroundFillMode>(() => {
    switch (activeTab) {
      case "transparent":
        return { kind: "transparent" };
      case "solid":
        return { kind: "solid", hex: solidHex };
      case "gradient": {
        const preset =
          GRADIENT_BG_PRESETS.find((g) => g.id === gradientId) ??
          GRADIENT_BG_PRESETS[0];
        return {
          kind: "gradient",
          from: preset.from,
          to: preset.to,
          angleDeg: preset.angleDeg,
        };
      }
      case "blur":
        return { kind: "blur", blurPx };
      case "image":
        return bgImage
          ? { kind: "image", image: bgImage }
          : { kind: "transparent" };
    }
  }, [activeTab, solidHex, gradientId, blurPx, bgImage]);

  const drawPreview = useCallback(() => {
    if (!hasImage) return;
    const targetCanvas = previewCanvasRef.current;
    const srcCanvas = sourceCanvasRef.current;
    const matte = matteRef.current;
    if (!targetCanvas || !srcCanvas || !matte) return;

    const composited = compositeBackground(
      srcCanvas,
      matte,
      currentFillMode,
      edgeThreshold,
      edgeSoftness
    );
    compositedRef.current = composited;

    const displayCanvas = showOriginal ? srcCanvas : composited;
    targetCanvas.width = displayCanvas.width;
    targetCanvas.height = displayCanvas.height;
    const ctx = targetCanvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
      ctx.drawImage(displayCanvas, 0, 0);
    }
  }, [hasImage, currentFillMode, edgeThreshold, edgeSoftness, showOriginal]);

  useEffect(() => {
    drawPreview();
  }, [drawPreview]);

  const loadImageElement = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () =>
        reject(
          new Error(
            isEn
              ? "Unable to decode this image file."
              : "이미지를 불러올 수 없어요. 다른 사진을 선택해 주세요."
          )
        );
      img.src = url;
    });

  const handleFileLoad = async (file: File | undefined | null) => {
    if (!file) return;
    setErrorMsg(null);
    setDownloadNotice(null);
    setShowOriginal(false);
    setProgressPct(5);
    setBusyLabel(
      isHeicFile(file)
        ? isEn
          ? "Converting iPhone HEIC locally..."
          : "아이폰 HEIC 사진 로컬 변환 중..."
        : isEn
          ? "Loading local MODNet AI model (12.4MB, cached in browser)..."
          : "로컬 AI 배경 분리 모델(MODNet FP16) 준비 중..."
    );

    try {
      const prepared = await prepareImagePreview(file);
      revokeUrl(srcPreviewUrlRef);
      srcPreviewUrlRef.current = prepared.previewUrl;

      const img = await loadImageElement(prepared.previewUrl);
      const workingCanvas = renderImageToWorkingCanvas(img, 2048);

      const matte = await inferPortraitMatte(workingCanvas, (pct, st) => {
        setProgressPct(pct);
        if (st === "inferring") {
          setBusyLabel(
            isEn
              ? "Separating subject from background locally..."
              : "피사체와 배경을 로컬에서 분리하는 중..."
          );
        }
      });

      sourceCanvasRef.current = workingCanvas;
      matteRef.current = matte;
      setImageDims({ w: workingCanvas.width, h: workingCanvas.height });
      setHasImage(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? "Background removal failed. Please try another photo."
            : "배경 분리 처리 중 오류가 발생했어요. 다시 시도해 주세요."
      );
    } finally {
      setBusyLabel(null);
      setProgressPct(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleBgImageLoad = async (file: File | undefined | null) => {
    if (!file) return;
    setErrorMsg(null);
    try {
      const prepared = await prepareImagePreview(file);
      revokeUrl(bgPreviewUrlRef);
      bgPreviewUrlRef.current = prepared.previewUrl;
      const img = await loadImageElement(prepared.previewUrl);
      setBgImage(img);
      setBgImageName(file.name);
      setActiveTab("image");
      setShowOriginal(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? "Could not load background image."
            : "배경 이미지를 불러오지 못했어요. 다른 이미지를 선택해 주세요."
      );
    } finally {
      if (bgFileInputRef.current) {
        bgFileInputRef.current.value = "";
      }
    }
  };

  const handleDownload = async (format: "png" | "jpg") => {
    const srcCanvas = sourceCanvasRef.current;
    const matte = matteRef.current;
    if (!srcCanvas || !matte) return;

    setIsExporting(true);
    setErrorMsg(null);
    try {
      const freshCanvas = compositeBackground(
        srcCanvas,
        matte,
        currentFillMode,
        edgeThreshold,
        edgeSoftness
      );
      const suffix =
        activeTab === "transparent"
          ? "transparent"
          : activeTab === "blur"
            ? "bg_blur"
            : activeTab === "image"
              ? "bg_custom"
              : activeTab === "gradient"
                ? "bg_gradient"
                : "bg_color";
      const out = await exportCanvasAsFile(
        freshCanvas,
        format,
        `fitmypix_${suffix}`
      );
      triggerBrowserDownload(out.blob, out.filename);
      setFallbackImageUrl(
        freshCanvas.toDataURL(
          format === "png" ? "image/png" : "image/jpeg",
          format === "png" ? undefined : 0.94
        )
      );
      setDownloadNotice(
        isEn
          ? `Saved ${out.filename} (${out.width}×${out.height}px · ${out.sizeKB}KB · EXIF/GPS stripped)`
          : `${out.filename} 저장 완료 (${out.width}×${out.height}px · ${out.sizeKB}KB · EXIF·GPS 삭제)`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to export image."
            : "이미지 저장 중 오류가 발생했어요."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleReset = () => {
    revokeUrl(srcPreviewUrlRef);
    sourceCanvasRef.current = null;
    matteRef.current = null;
    compositedRef.current = null;
    setHasImage(false);
    setImageDims(null);
    setShowOriginal(false);
    setErrorMsg(null);
    setDownloadNotice(null);
    setFallbackImageUrl(null);
  };

  const tabs: { id: BgTab; label: string; icon: typeof Grid }[] = [
    {
      id: "transparent",
      label: isEn ? "Transparent" : "투명(PNG)",
      icon: Grid,
    },
    { id: "solid", label: isEn ? "Color" : "단색", icon: Palette },
    { id: "gradient", label: isEn ? "Gradient" : "그라데이션", icon: Sparkles },
    { id: "blur", label: isEn ? "Blur" : "배경 흐림", icon: Aperture },
    { id: "image", label: isEn ? "Photo" : "배경 사진", icon: ImageIcon },
  ];

  const isTransparentPreview =
    !showOriginal &&
    (activeTab === "transparent" || (activeTab === "image" && !bgImage));

  return (
    <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
      {/* 이력서·프로필·SNS 전용 규정 안내 배지 */}
      <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/85 px-4 py-3 text-xs leading-relaxed text-amber-950 sm:text-sm">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p>
          {isEn
            ? "Recommended for resumes, profiles, and SNS. Official passport, ID, and visa photos may be rejected if edited or background-replaced with AI—always check official portal rules first."
            : "이력서·프로필·SNS 용도에 적합합니다. 여권·주민등록증·운전면허증 등 공식 신분증 사진은 AI 배경 제거·합성 시 반려될 수 있으니 제출처 규정을 먼저 확인하세요."}
        </p>
      </div>

      {/* 상단 100% 로컬 신뢰 배지 */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200/80 bg-emerald-50/75 px-4 py-3 text-xs font-semibold text-emerald-800 sm:text-sm">
        <span className="inline-flex items-center gap-2">
          <Lock className="h-4 w-4 shrink-0 text-emerald-600" />
          {isEn
            ? "Your photo files are never uploaded to a server (processed locally in your browser)."
            : "사진 파일은 서버로 전송되지 않습니다 (기기 내 브라우저 처리)."}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
          <ShieldCheck className="h-3.5 w-3.5" />
          {isEn ? "Original Ratio · EXIF Auto-Strip" : "원본 비율 · EXIF 자동 삭제"}
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.heic,.heif"
        className="hidden"
        onChange={(e) => void handleFileLoad(e.target.files?.[0])}
      />
      <input
        ref={bgFileInputRef}
        type="file"
        accept="image/*,.heic,.heif"
        className="hidden"
        onChange={(e) => void handleBgImageLoad(e.target.files?.[0])}
      />

      {errorMsg && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      {/* AI 모델 진행률 바 */}
      {progressPct !== null && (
        <div
          role="status"
          aria-live="polite"
          className="mb-5 rounded-2xl border border-blue-100 bg-blue-50/75 p-4"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[#111827] sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-[#3B6EF6]" />
              {busyLabel}
            </span>
            <span className="tabular-nums text-[#3B6EF6]">{progressPct}%</span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-blue-100">
            <div
              className="h-full rounded-full bg-[#3B6EF6] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {/* 업로드 영역 */}
      {!hasImage && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingFile(true);
          }}
          onDragLeave={() => setIsDraggingFile(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingFile(false);
            void handleFileLoad(e.dataTransfer.files?.[0]);
          }}
          className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-14 text-center transition-all sm:py-20 ${
            isDraggingFile
              ? "border-[#3B6EF6] bg-blue-50/60"
              : "border-slate-200 bg-[#F4F6FA]/75 hover:border-[#3B6EF6]/50"
          }`}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#3B6EF6]">
            <ImagePlus className="h-8 w-8" strokeWidth={2} />
          </div>

          <button
            type="button"
            disabled={progressPct !== null}
            onClick={() => fileInputRef.current?.click()}
            className="mt-6 inline-flex h-14 w-full max-w-xs items-center justify-center gap-2 rounded-full bg-[#3B6EF6] px-8 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#2554D6] disabled:opacity-60 sm:text-lg"
          >
            {isEn ? "Select Photo" : "배경 바꿀 사진 고르기"}
          </button>

          <p className="mt-4 text-sm font-medium text-[#111827]/80">
            {isEn
              ? "Drop any portrait, profile, or full-body photo — original aspect ratio preserved"
              : "인물·프로필·전신·일상 사진 모두 원본 비율 그대로 배경을 제거·교체해요"}
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
            {isEn
              ? "JPG, PNG, WebP & iPhone HEIC · Transparent PNG, solid colors, gradient, blur & custom photo"
              : "JPG · PNG · WebP · 아이폰 HEIC 지원 · 투명 PNG · 단색 · 그라데이션 · 아웃포커싱 · 배경 사진 합성"}
          </p>
        </div>
      )}

      {/* 결과 편집 UI (PC 2열 / 모바일 1열) */}
      {hasImage && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* 좌측: 실시간 미리보기 + 원본/결과 토글 */}
          <div className="space-y-3 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>
                  {imageDims ? `${imageDims.w}×${imageDims.h}px` : ""}{" "}
                  {showOriginal
                    ? isEn
                      ? "· Original"
                      : "· 원본"
                    : isEn
                      ? "· Result"
                      : "· 결과"}
                </span>
              </span>

              <button
                type="button"
                onClick={() => setShowOriginal((prev) => !prev)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                  showOriginal
                    ? "border-[#3B6EF6] bg-[#3B6EF6] text-white"
                    : "border-slate-200 bg-white text-[#111827] hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>
                  {showOriginal
                    ? isEn
                      ? "Show Result"
                      : "결과 보기"
                    : isEn
                      ? "Compare Original"
                      : "원본 보기"}
                </span>
              </button>
            </div>

            <div
              className="flex min-h-[260px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 p-3 shadow-xs sm:min-h-[340px]"
              style={
                isTransparentPreview
                  ? CHECKERBOARD_STYLE
                  : { backgroundColor: "#F4F6FA" }
              }
            >
              <canvas
                ref={previewCanvasRef}
                className="max-h-[440px] w-auto max-w-full rounded-xl"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-[#111827] transition-colors hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                <span>{isEn ? "Change Subject" : "다른 사진 선택"}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-xs font-semibold text-[#6B7280] transition-colors hover:bg-slate-100 hover:text-[#111827]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{isEn ? "Reset" : "처음으로"}</span>
              </button>
            </div>
          </div>

          {/* 우측: 5종 배경 모드 컨트롤 + 경계선 다듬기 + 저장 */}
          <div className="space-y-5 rounded-2xl border border-slate-100 bg-[#F4F6FA]/75 p-4 sm:p-5 lg:col-span-6">
            <div>
              <span className="block text-sm font-bold text-[#111827]">
                {isEn ? "Background Style" : "배경 모드 선택"}
              </span>

              {/* 5개 탭 (모바일에서도 가로 넘침 없이 래핑) */}
              <div
                role="tablist"
                aria-label={isEn ? "Background modes" : "배경 모드"}
                className="mt-2.5 flex flex-wrap gap-1.5"
              >
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setShowOriginal(false);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold transition-colors ${
                        active
                          ? "border-[#3B6EF6] bg-[#3B6EF6] text-white"
                          : "border-slate-200 bg-white text-[#111827] hover:border-[#3B6EF6]/50"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 탭별 세부 옵션 */}
            <div className="min-h-[84px] rounded-2xl border border-slate-200/70 bg-white p-4">
              {activeTab === "transparent" && (
                <p className="text-xs leading-relaxed text-[#6B7280] sm:text-sm">
                  {isEn
                    ? "Background is completely transparent (alpha channel). Save as PNG for slides, thumbnails, stickers, or design tools."
                    : "배경이 투명(알파 채널)으로 제거된 상태입니다. PPT·썸네일·쇼핑몰·디자인 합성용 투명 PNG로 저장해 보세요."}
                </p>
              )}

              {activeTab === "solid" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {SOLID_BG_SWATCHES.map((swatch) => {
                      const selected =
                        solidHex.toLowerCase() === swatch.hex.toLowerCase();
                      return (
                        <button
                          key={swatch.id}
                          type="button"
                          onClick={() => setSolidHex(swatch.hex)}
                          className={`flex flex-col items-center gap-1 rounded-xl border p-2 text-[11px] font-semibold transition-colors ${
                            selected
                              ? "border-[#3B6EF6] bg-blue-50/70 text-[#3B6EF6] ring-1 ring-[#3B6EF6]"
                              : "border-slate-200 bg-white text-[#111827] hover:border-[#3B6EF6]/50"
                          }`}
                        >
                          <span
                            className="h-6 w-6 rounded-full border border-slate-300"
                            style={{ backgroundColor: swatch.hex }}
                          />
                          <span className="truncate">
                            {isEn ? swatch.en : swatch.ko}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <label className="flex items-center justify-between gap-3 rounded-xl bg-[#F4F6FA] px-3 py-2 text-xs font-semibold text-[#111827]">
                    <span>
                      {isEn ? "Custom Color Picker" : "직접 색상 선택"}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="font-mono text-[11px] text-[#6B7280] uppercase">
                        {solidHex}
                      </span>
                      <input
                        type="color"
                        value={solidHex}
                        onChange={(e) => setSolidHex(e.target.value)}
                        aria-label={isEn ? "Custom background color" : "배경 색상 선택"}
                        className="h-7 w-9 cursor-pointer rounded border border-slate-300 bg-transparent p-0"
                      />
                    </span>
                  </label>
                </div>
              )}

              {activeTab === "gradient" && (
                <div className="grid grid-cols-2 gap-2">
                  {GRADIENT_BG_PRESETS.map((preset) => {
                    const selected = gradientId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setGradientId(preset.id)}
                        className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors ${
                          selected
                            ? "border-[#3B6EF6] bg-blue-50/70 ring-1 ring-[#3B6EF6]"
                            : "border-slate-200 bg-white hover:border-[#3B6EF6]/50"
                        }`}
                      >
                        <span
                          className="h-8 w-8 shrink-0 rounded-lg border border-slate-200"
                          style={{
                            background: `linear-gradient(${preset.angleDeg}deg, ${preset.from}, ${preset.to})`,
                          }}
                        />
                        <span className="min-w-0 truncate text-xs font-bold text-[#111827]">
                          {isEn ? preset.en : preset.ko}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeTab === "blur" && (
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#6B7280]">
                    <span>
                      {isEn
                        ? "Background Blur Strength (Bokeh)"
                        : "배경 흐림 강도 (아웃포커싱)"}
                    </span>
                    <span className="tabular-nums font-bold text-[#111827]">
                      {blurPx}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={28}
                    step={1}
                    value={blurPx}
                    onChange={(e) => setBlurPx(Number(e.target.value))}
                    className="mt-2.5 h-2 w-full cursor-pointer accent-[#3B6EF6]"
                  />
                </div>
              )}

              {activeTab === "image" && (
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#111827]">
                      {bgImageName
                        ? isEn
                          ? "Custom background loaded"
                          : "배경 이미지 적용됨"
                        : isEn
                          ? "Upload a background photo"
                          : "원하는 배경 사진을 올려 합성하세요"}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#6B7280]">
                      {bgImageName ??
                        (isEn
                          ? "JPG, PNG, WebP or iPhone HEIC"
                          : "JPG · PNG · WebP · 아이폰 HEIC 지원")}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => bgFileInputRef.current?.click()}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#3B6EF6] bg-white px-4 text-xs font-bold text-[#3B6EF6] transition-colors hover:bg-blue-50"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>
                      {bgImageName
                        ? isEn
                          ? "Change BG"
                          : "배경 변경"
                        : isEn
                          ? "Upload BG"
                          : "배경 선택"}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* 경계선 다듬기 슬라이더 */}
            <div className="space-y-3 border-t border-slate-200/70 pt-4">
              <span className="flex items-center gap-1.5 text-sm font-bold text-[#111827]">
                <SlidersHorizontal className="h-4 w-4 text-[#3B6EF6]" />
                {isEn
                  ? "Edge Refinement (Remove Halo)"
                  : "경계선 다듬기 (머리카락 테두리 보정)"}
              </span>

              <div>
                <div className="flex justify-between text-xs font-semibold text-[#6B7280]">
                  <span>
                    {isEn ? "Edge Threshold" : "테두리 제거 강도"}
                  </span>
                  <span className="tabular-nums font-bold text-[#111827]">
                    {edgeThreshold}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={edgeThreshold}
                  onChange={(e) => setEdgeThreshold(Number(e.target.value))}
                  className="mt-1.5 h-2 w-full cursor-pointer accent-[#3B6EF6]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-[#6B7280]">
                  <span>{isEn ? "Edge Softness" : "경계선 부드러움"}</span>
                  <span className="tabular-nums font-bold text-[#111827]">
                    {edgeSoftness}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={edgeSoftness}
                  onChange={(e) => setEdgeSoftness(Number(e.target.value))}
                  className="mt-1.5 h-2 w-full cursor-pointer accent-[#3B6EF6]"
                />
              </div>
            </div>

            {downloadNotice && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{downloadNotice}</span>
              </div>
            )}

            {/* 다운로드 버튼 */}
            <div className="space-y-2.5 pt-1">
              {isTransparentPreview || activeTab === "transparent" ? (
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => void handleDownload("png")}
                  className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#3B6EF6] px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#2554D6] disabled:opacity-60 sm:text-base"
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {isEn ? "Download Transparent PNG" : "투명 배경 PNG 저장"}
                  </span>
                </button>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => void handleDownload("jpg")}
                    className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-[#3B6EF6] px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#2554D6] disabled:opacity-60 sm:col-span-3 sm:text-base"
                  >
                    <Download className="h-4 w-4" />
                    <span>{isEn ? "Save High-Res JPG" : "고화질 JPG 저장"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => void handleDownload("png")}
                    className="inline-flex h-13 items-center justify-center gap-1.5 rounded-full border-2 border-[#3B6EF6] bg-white px-4 text-sm font-bold text-[#3B6EF6] transition-colors hover:bg-blue-50 disabled:opacity-60 sm:col-span-2"
                  >
                    <Download className="h-4 w-4" />
                    <span>{isEn ? "Save PNG" : "PNG 저장"}</span>
                  </button>
                </div>
              )}

              <MobileSaveFallback
                locale={locale}
                imageUrl={fallbackImageUrl}
                alt={
                  isEn
                    ? "Background edited photo preview"
                    : "배경 편집 완료 사진 미리보기"
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* 하단 안내 & 오픈소스 라이선스 고지 */}
      <div className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-center">
        <p className="text-xs font-medium text-[#111827]/80">
          {isEn
            ? "Tip: MODNet specializes in people and portrait photos. Clear separation between subject and background gives the cleanest cutout."
            : "안내: MODNet 모델은 인물·프로필·전신 사진 배경 분리에 최적화되어 있으며, 피사체와 배경의 명암 차이가 뚜렷할수록 더욱 깔끔합니다."}
        </p>
        <p className="text-[11px] leading-relaxed text-[#6B7280]">
          {isEn
            ? "Open-source notice: Local background matting uses MODNet (Apache 2.0) running on ONNX Runtime Web (MIT) entirely in your browser."
            : "오픈소스 라이선스 고지: 로컬 배경 분리는 MODNet (Apache 2.0), 추론 엔진은 ONNX Runtime Web (MIT)을 사용합니다."}
        </p>
      </div>
    </section>
  );
}
