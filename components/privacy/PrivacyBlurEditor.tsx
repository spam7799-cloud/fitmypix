"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Lock,
  RotateCcw,
  ScanFace,
  ShieldCheck,
  SlidersHorizontal,
  Square,
  Trash2,
  Undo2,
} from "lucide-react";
import {
  isHeicFile,
  prepareImagePreview,
  triggerBrowserDownload,
} from "@/lib/imageProcessor";
import {
  detectFacesLocally,
  exportCleanMaskedImage,
  renderMaskedCanvas,
  type MaskRegion,
  type MaskStyle,
} from "@/lib/privacyBlurEngine";

export type PrivacyEditorVariant = "face-blur" | "id-masking";

interface PrivacyBlurEditorProps {
  locale: "ko" | "en";
  variant: PrivacyEditorVariant;
}

interface Point {
  x: number;
  y: number;
}

const MAX_PREVIEW_DIM = 1280;

export function PrivacyBlurEditor({
  locale,
  variant,
}: PrivacyBlurEditorProps) {
  const isEn = locale === "en";
  const isIdMode = variant === "id-masking";

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const dragStartRef = useRef<Point | null>(null);
  const isDraggingBoxRef = useRef(false);

  const [hasImage, setHasImage] = useState(false);
  const [imageDims, setImageDims] = useState<{ w: number; h: number } | null>(
    null
  );
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState<string | null>(null);
  const [aiProgress, setAiProgress] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // 변형(variant)별 기본 옵션
  const [autoFaceEnabled, setAutoFaceEnabled] = useState<boolean>(!isIdMode);
  const [maskStyle, setMaskStyle] = useState<MaskStyle>(
    isIdMode ? "solid" : "pixelate"
  );
  const [intensity, setIntensity] = useState<number>(58);
  const [showOverlays, setShowOverlays] = useState<boolean>(true);
  const [regions, setRegions] = useState<MaskRegion[]>([]);
  const [history, setHistory] = useState<MaskRegion[][]>([]);
  const [draftRect, setDraftRect] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const faceCount = regions.filter((r) => r.source === "face").length;
  const activeFaceCount = regions.filter(
    (r) => r.source === "face" && r.enabled
  ).length;
  const manualCount = regions.filter((r) => r.source === "manual").length;

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const scale = Math.min(
      1,
      MAX_PREVIEW_DIM / Math.max(img.naturalWidth, img.naturalHeight)
    );
    const nextW = Math.max(1, Math.round(img.naturalWidth * scale));
    const nextH = Math.max(1, Math.round(img.naturalHeight * scale));
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
    }

    renderMaskedCanvas(canvas, img, regions, maskStyle, intensity, {
      showOverlays,
      draftRect,
      locale,
    });
  }, [regions, maskStyle, intensity, showOverlays, draftRect, locale]);

  useEffect(() => {
    if (hasImage) {
      redrawCanvas();
    }
  }, [hasImage, redrawCanvas]);

  const runFaceDetection = useCallback(
    async (img: HTMLImageElement, preserveManual = true) => {
      setErrorMsg(null);
      setAiProgress(8);
      setLoadingLabel(
        isEn
          ? "Loading local AI face detector..."
          : "로컬 AI 얼굴 탐지 모델 불러오는 중..."
      );

      try {
        const detected = await detectFacesLocally(img, (pct) => {
          setAiProgress(pct);
        });

        setRegions((prev) => {
          const manualOnly = preserveManual
            ? prev.filter((r) => r.source === "manual")
            : [];
          return [...detected, ...manualOnly];
        });
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : isEn
              ? "Could not load the local AI model. You can still drag to redact manually."
              : "로컬 AI 모델을 불러오지 못했어요. 수동 드래그 마스킹은 바로 사용할 수 있습니다."
        );
      } finally {
        setAiProgress(null);
        setLoadingLabel(null);
      }
    },
    [isEn]
  );

  const handleFileLoad = useCallback(
    async (file: File | undefined | null) => {
      if (!file) return;

      setErrorMsg(null);
      setExportNotice(null);
      setLoadingLabel(
        isHeicFile(file)
          ? isEn
            ? "Converting iPhone HEIC locally..."
            : "아이폰 HEIC 사진을 로컬에서 변환하는 중..."
          : isEn
            ? "Loading photo..."
            : "사진을 불러오는 중..."
      );

      try {
        const prepared = await prepareImagePreview(file);
        if (previewUrlRef.current) {
          URL.revokeObjectURL(previewUrlRef.current);
        }
        previewUrlRef.current = prepared.previewUrl;

        const img = new Image();
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () =>
            reject(
              new Error(
                isEn
                  ? "Unable to decode this image file."
                  : "이미지를 읽을 수 없어요. 다른 사진으로 시도해 주세요."
              )
            );
          img.src = prepared.previewUrl;
        });

        imgRef.current = img;
        setImageDims({ w: img.naturalWidth, h: img.naturalHeight });
        setRegions([]);
        setHistory([]);
        setDraftRect(null);
        setHasImage(true);
        setLoadingLabel(null);

        if (autoFaceEnabled) {
          await runFaceDetection(img, false);
        }
      } catch (err) {
        setLoadingLabel(null);
        setErrorMsg(
          err instanceof Error
            ? err.message
            : isEn
              ? "Could not open this image."
              : "사진을 열지 못했어요."
        );
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    },
    [autoFaceEnabled, isEn, runFaceDetection]
  );

  const getImageCoords = (
    event: ReactPointerEvent<HTMLCanvasElement>
  ): Point | null => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return null;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    const x = ((event.clientX - rect.left) / rect.width) * img.naturalWidth;
    const y = ((event.clientY - rect.top) / rect.height) * img.naturalHeight;
    return {
      x: Math.max(0, Math.min(img.naturalWidth, x)),
      y: Math.max(0, Math.min(img.naturalHeight, y)),
    };
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const pt = getImageCoords(event);
    if (!pt) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartRef.current = pt;
    isDraggingBoxRef.current = false;
    setDraftRect(null);
    setExportNotice(null);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    const pt = getImageCoords(event);
    if (!pt) return;

    const img = imgRef.current;
    const threshold = img ? Math.max(8, img.naturalWidth * 0.008) : 8;
    const dx = Math.abs(pt.x - start.x);
    const dy = Math.abs(pt.y - start.y);

    if (dx >= threshold || dy >= threshold) {
      isDraggingBoxRef.current = true;
      setDraftRect({
        x: Math.min(start.x, pt.x),
        y: Math.min(start.y, pt.y),
        width: dx,
        height: dy,
      });
    }
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    const pt = getImageCoords(event) ?? start;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (isDraggingBoxRef.current) {
      const width = Math.abs(pt.x - start.x);
      const height = Math.abs(pt.y - start.y);
      if (width >= 6 && height >= 6) {
        const nextBox: MaskRegion = {
          id: `manual-${Date.now()}-${Math.round(start.x)}`,
          source: "manual",
          x: Math.round(Math.min(start.x, pt.x)),
          y: Math.round(Math.min(start.y, pt.y)),
          width: Math.round(width),
          height: Math.round(height),
          enabled: true,
        };
        setHistory((prev) => [...prev.slice(-19), regions]);
        setRegions((prev) => [...prev, nextBox]);
      }
    } else {
      // 클릭/탭 처리: 1) 수동 박스 클릭 시 삭제, 2) 얼굴 박스 클릭 시 ON/OFF 토글
      const hitManualIndex = [...regions]
        .reverse()
        .findIndex(
          (r) =>
            r.source === "manual" &&
            pt.x >= r.x &&
            pt.x <= r.x + r.width &&
            pt.y >= r.y &&
            pt.y <= r.y + r.height
        );

      if (hitManualIndex !== -1) {
        const realIdx = regions.length - 1 - hitManualIndex;
        setHistory((prev) => [...prev.slice(-19), regions]);
        setRegions((prev) => prev.filter((_, idx) => idx !== realIdx));
      } else {
        const hitFace = regions.find(
          (r) =>
            r.source === "face" &&
            pt.x >= r.x &&
            pt.x <= r.x + r.width &&
            pt.y >= r.y &&
            pt.y <= r.y + r.height
        );
        if (hitFace) {
          setHistory((prev) => [...prev.slice(-19), regions]);
          setRegions((prev) =>
            prev.map((r) =>
              r.id === hitFace.id ? { ...r, enabled: !r.enabled } : r
            )
          );
        }
      }
    }

    dragStartRef.current = null;
    isDraggingBoxRef.current = false;
    setDraftRect(null);
  };

  const handlePointerCancel = () => {
    dragStartRef.current = null;
    isDraggingBoxRef.current = false;
    setDraftRect(null);
  };

  const handleToggleAutoFace = async (checked: boolean) => {
    setAutoFaceEnabled(checked);
    const img = imgRef.current;
    if (!img) return;

    if (checked) {
      const hasFaces = regions.some((r) => r.source === "face");
      if (hasFaces) {
        setHistory((prev) => [...prev.slice(-19), regions]);
        setRegions((prev) =>
          prev.map((r) => (r.source === "face" ? { ...r, enabled: true } : r))
        );
      } else {
        await runFaceDetection(img, true);
      }
    } else {
      setHistory((prev) => [...prev.slice(-19), regions]);
      setRegions((prev) =>
        prev.map((r) => (r.source === "face" ? { ...r, enabled: false } : r))
      );
    }
  };

  const handleUndo = () => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setRegions(previous);
      return prev.slice(0, -1);
    });
  };

  const handleClearManual = () => {
    if (manualCount === 0) return;
    setHistory((prev) => [...prev.slice(-19), regions]);
    setRegions((prev) => prev.filter((r) => r.source !== "manual"));
  };

  const handleResetPhoto = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    imgRef.current = null;
    setHasImage(false);
    setImageDims(null);
    setRegions([]);
    setHistory([]);
    setDraftRect(null);
    setErrorMsg(null);
    setExportNotice(null);
  };

  const handleDownload = async (format: "jpeg" | "png") => {
    const img = imgRef.current;
    if (!img) return;

    setIsExporting(true);
    setErrorMsg(null);
    try {
      const exported = await exportCleanMaskedImage(
        img,
        regions,
        maskStyle,
        intensity,
        format
      );
      triggerBrowserDownload(exported.blob, exported.filename);
      setExportNotice(
        isEn
          ? `Saved ${exported.filename} (${exported.width}×${exported.height}px · EXIF & GPS stripped)`
          : `${exported.filename} 저장 완료 (원본 ${exported.width}×${exported.height}px · EXIF·GPS 완전 삭제)`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? "Export failed."
            : "다운로드 생성에 실패했어요."
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
      {/* 100% 로컬 처리 신뢰 배지 */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200/80 bg-emerald-50/75 px-4 py-3 text-xs font-semibold text-emerald-800 sm:text-sm">
        <span className="inline-flex items-center gap-2">
          <Lock className="h-4 w-4 shrink-0 text-emerald-600" />
          {isEn
            ? "Your photo is never uploaded to any server — processed 100% locally on your device."
            : "사진은 서버로 전송되지 않으며 내 기기 안에서만 안전하게 처리됩니다."}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
          <ShieldCheck className="h-3.5 w-3.5" />
          {isEn ? "EXIF / GPS Auto-Strip" : "EXIF·GPS 자동 삭제"}
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.heic,.heif"
        className="hidden"
        onChange={(e) => void handleFileLoad(e.target.files?.[0])}
      />

      {errorMsg && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      {/* 업로드 전 드롭존 */}
      {!hasImage ? (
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
          {loadingLabel ? (
            <div className="flex flex-col items-center gap-3 py-6">
              <Loader2 className="h-10 w-10 animate-spin text-[#3B6EF6]" />
              <p className="text-base font-semibold text-[#111827]">
                {loadingLabel}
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
                className="mt-6 inline-flex h-14 w-full max-w-xs items-center justify-center gap-2 rounded-full bg-[#3B6EF6] px-8 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#2554D6] active:scale-[0.99] sm:text-lg"
              >
                {isEn ? "Select Photo to Redact" : "내 사진 고르기"}
              </button>

              <p className="mt-4 text-sm font-medium text-[#111827]/80">
                {isEn
                  ? "Or drag & drop JPG, PNG, WebP, or iPhone HEIC here"
                  : "사진을 끌어다 놓아도 돼요 (JPG · PNG · WebP · 아이폰 HEIC 지원)"}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                {isIdMode
                  ? isEn
                    ? "Default mode: Solid Black Box for ID cards, contracts & license plates"
                    : "기본 설정: 신분증·서류·번호판용 검은색 박스 + 수동 드래그 마스킹"
                  : isEn
                    ? "Default mode: Auto AI face blur — click any face to toggle ON/OFF"
                    : "기본 설정: AI 얼굴 자동 모자이크 ON — 얼굴 클릭으로 개별 해제 가능"}
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* AI 로딩 진행률 바 */}
          {aiProgress !== null && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4"
            >
              <div className="flex items-center justify-between text-xs font-bold text-[#111827] sm:text-sm">
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-[#3B6EF6]" />
                  {loadingLabel}
                </span>
                <span className="tabular-nums text-[#3B6EF6]">
                  {aiProgress}%
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-blue-100">
                <div
                  className="h-full rounded-full bg-[#3B6EF6] transition-all duration-200"
                  style={{ width: `${aiProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* 상단 상태 & 조작 힌트 바 */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F4F6FA] px-4 py-3 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold text-[#111827]">
              {imageDims && (
                <span className="tabular-nums text-[#6B7280]">
                  {imageDims.w}×{imageDims.h}px
                </span>
              )}
              <span className="tabular-nums text-[#3B6EF6]">
                {isEn
                  ? `Faces: ${activeFaceCount}/${faceCount} masked`
                  : `AI 얼굴: ${faceCount}명 탐지 (${activeFaceCount}명 가림)`}
              </span>
              <span className="tabular-nums text-amber-700">
                {isEn
                  ? `Manual boxes: ${manualCount}`
                  : `수동 박스: ${manualCount}개`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowOverlays((prev) => !prev)}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-[#111827] transition-colors hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
              >
                {showOverlays ? (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>{isEn ? "Guides ON" : "영역 표시 ON"}</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>{isEn ? "Guides OFF" : "영역 표시 OFF"}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={history.length === 0}
                onClick={handleUndo}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-[#111827] transition-colors hover:border-[#3B6EF6] hover:text-[#3B6EF6] disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span>{isEn ? "Undo" : "실행 취소"}</span>
              </button>

              {manualCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearManual}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{isEn ? "Clear Manual" : "수동 삭제"}</span>
                </button>
              )}
            </div>
          </div>

          {/* 인터랙티브 캔버스 스테이지 (모바일 터치 드래그 완벽 지원) */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-900/95 p-2 sm:p-3">
            <div className="flex justify-center">
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerCancel}
                aria-label={
                  isEn
                    ? "Interactive privacy redaction canvas. Click faces to toggle blur, or drag to add a manual mask."
                    : "프라이버시 모자이크 편집 캔버스. 얼굴을 클릭해 해제하거나 드래그해 수동 박스를 추가하세요."
                }
                className="max-h-[62vh] w-auto max-w-full cursor-crosshair touch-none select-none rounded-xl bg-slate-950"
              />
            </div>
            <p className="mt-2.5 text-center text-xs text-slate-300">
              {isEn
                ? "Tip: Tap/click a detected face to toggle ON/OFF · Drag anywhere to add a manual box · Tap a manual box to delete"
                : "조작 팁: 탐지된 얼굴을 클릭하면 개별 해제/적용 · 원하는 곳을 드래그하면 수동 박스 추가 · 수동 박스 클릭 시 삭제"}
            </p>
          </div>

          {/* 컨트롤 패널: 스타일 · 강도 · 옵션 체크박스 (2단계 확장 슬롯 포함) */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* 좌측: 마스킹 스타일 & 강도 */}
            <div className="space-y-4 rounded-2xl border border-slate-100 bg-[#F4F6FA]/75 p-4 sm:p-5">
              <div>
                <span className="flex items-center gap-1.5 text-sm font-bold text-[#111827]">
                  <Square className="h-4 w-4 text-[#3B6EF6]" />
                  {isEn ? "Masking Style" : "마스킹 스타일"}
                </span>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {(
                    [
                      {
                        id: "pixelate",
                        ko: "모자이크",
                        en: "Pixelate",
                      },
                      {
                        id: "blur",
                        ko: "블러",
                        en: "Blur",
                      },
                      {
                        id: "solid",
                        ko: "검은 박스",
                        en: "Solid Black",
                      },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMaskStyle(item.id)}
                      className={`h-10 rounded-full px-2 text-xs font-bold transition-colors sm:text-sm ${
                        maskStyle === item.id
                          ? "bg-[#3B6EF6] text-white shadow-xs"
                          : "border border-slate-200 bg-white text-[#111827] hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
                      }`}
                    >
                      {isEn ? item.en : item.ko}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200/70 pt-4">
                <div className="flex items-center justify-between text-xs font-bold text-[#111827] sm:text-sm">
                  <label
                    htmlFor="privacy-intensity"
                    className="inline-flex items-center gap-1.5"
                  >
                    <SlidersHorizontal className="h-4 w-4 text-[#3B6EF6]" />
                    <span>{isEn ? "Mask Intensity" : "마스킹 강도"}</span>
                  </label>
                  <span className="tabular-nums text-[#3B6EF6]">
                    {maskStyle === "solid"
                      ? isEn
                        ? "100% Opaque"
                        : "완전 불투명"
                      : `${intensity}%`}
                  </span>
                </div>
                <input
                  id="privacy-intensity"
                  type="range"
                  min={15}
                  max={100}
                  step={1}
                  disabled={maskStyle === "solid"}
                  value={intensity}
                  onChange={(e) => setIntensity(Number(e.target.value))}
                  className="mt-2.5 h-2 w-full cursor-pointer accent-[#3B6EF6] disabled:cursor-not-allowed disabled:opacity-40"
                />
              </div>
            </div>

            {/* 우측: 보호 옵션 & 2단계 확장 슬롯 */}
            <div className="space-y-2.5 rounded-2xl border border-slate-100 bg-[#F4F6FA]/75 p-4 sm:p-5">
              <span className="flex items-center gap-1.5 text-sm font-bold text-[#111827]">
                <ScanFace className="h-4 w-4 text-[#3B6EF6]" />
                {isEn ? "Privacy Protection Options" : "프라이버시 보호 옵션"}
              </span>

              <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 text-xs font-semibold text-[#111827] sm:text-sm">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={autoFaceEnabled}
                    disabled={aiProgress !== null}
                    onChange={(e) => void handleToggleAutoFace(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#3B6EF6]"
                  />
                  <span>
                    {isEn
                      ? "Auto Face Detection (AI)"
                      : "얼굴 자동 모자이크 (AI)"}
                  </span>
                </span>
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#3B6EF6]">
                  ON/OFF
                </span>
              </label>

              <label className="flex items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 text-xs font-semibold text-[#111827] sm:text-sm">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked
                    readOnly
                    className="h-4 w-4 rounded accent-emerald-600"
                  />
                  <span>
                    {isEn
                      ? "Strip EXIF & GPS Location"
                      : "EXIF · GPS 촬영 위치 자동 삭제"}
                  </span>
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                  {isEn ? "Always ON" : "항상 적용"}
                </span>
              </label>

              {/* 2단계 확장 슬롯 1 */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-slate-200 bg-white/60 px-3.5 py-2 text-xs text-[#6B7280]">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    disabled
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <span>
                    {isEn
                      ? "Auto ID & Phone Number OCR"
                      : "주민번호·전화번호 자동 인식"}
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                  {isEn ? "Coming Soon" : "준비 중"}
                </span>
              </div>

              {/* 2단계 확장 슬롯 2 */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-slate-200 bg-white/60 px-3.5 py-2 text-xs text-[#6B7280]">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    disabled
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <span>
                    {isEn
                      ? "Auto License Plate Detection"
                      : "차량 번호판 자동 인식"}
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                  {isEn ? "Coming Soon" : "준비 중"}
                </span>
              </div>
            </div>
          </div>

          {exportNotice && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 sm:text-sm"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{exportNotice}</span>
            </div>
          )}

          {/* 원본 해상도 다운로드 액션 버튼 */}
          <div className="flex flex-col gap-3 pt-1">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => void handleDownload("jpeg")}
                className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-[#3B6EF6] px-6 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#2554D6] disabled:opacity-60"
              >
                {isExporting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Download className="h-5 w-5" />
                )}
                <span>
                  {isEn
                    ? "Download Clean JPG (No EXIF)"
                    : "원본 해상도 JPG 저장 (EXIF 삭제)"}
                </span>
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={() => void handleDownload("png")}
                className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-[#3B6EF6] bg-white px-6 text-base font-bold text-[#3B6EF6] transition-colors hover:bg-blue-50 disabled:opacity-60"
              >
                <Download className="h-5 w-5" />
                <span>
                  {isEn
                    ? "Download Lossless PNG"
                    : "무손실 PNG 저장 (EXIF 삭제)"}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetPhoto}
              className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-[#111827] transition-colors hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{isEn ? "Choose Another Photo" : "다른 사진 선택하기"}</span>
            </button>
          </div>
        </div>
      )}

      {/* 오픈소스 모델 라이선스 고지 1줄 */}
      <p className="mt-6 border-t border-slate-100 pt-4 text-center text-[11px] leading-relaxed text-[#6B7280]">
        {isEn
          ? "Open-source notice: Local AI face detection uses Google MediaPipe FaceDetector (Apache 2.0 License). Zero images are sent to any external server."
          : "오픈소스 라이선스 고지: 로컬 AI 얼굴 탐지는 Google MediaPipe FaceDetector (Apache 2.0 License)를 사용하며 모든 처리는 브라우저 안에서 실행됩니다."}
      </p>
    </section>
  );
}
