"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Info,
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
import { MobileSaveFallback } from "@/components/wizard/MobileSaveFallback";
import {
  isHeicFile,
  prepareImagePreview,
  triggerBrowserDownload,
} from "@/lib/imageProcessor";
import {
  buildRrnMaskBox,
  detectSensitiveNumbersLocally,
} from "@/lib/ocrMasking";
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
  const [infoToast, setInfoToast] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [fallbackImageUrl, setFallbackImageUrl] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // 경로(variant)별 기본 옵션: /id-masking은 주민번호 뒷자리 + 전화번호 + 검은 박스 ON
  const [autoFaceEnabled, setAutoFaceEnabled] = useState<boolean>(!isIdMode);
  const [autoRrnEnabled, setAutoRrnEnabled] = useState<boolean>(isIdMode);
  const [autoPhoneEnabled, setAutoPhoneEnabled] = useState<boolean>(isIdMode);
  const [rrnBackOnly, setRrnBackOnly] = useState<boolean>(true);
  const [ocrHasRun, setOcrHasRun] = useState<boolean>(false);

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
  const rrnCount = regions.filter((r) => r.source === "ocr-rrn").length;
  const activeRrnCount = regions.filter(
    (r) => r.source === "ocr-rrn" && r.enabled
  ).length;
  const phoneCount = regions.filter((r) => r.source === "ocr-phone").length;
  const activePhoneCount = regions.filter(
    (r) => r.source === "ocr-phone" && r.enabled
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
    async (img: HTMLImageElement, preserveOthers = true) => {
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
          const others = preserveOthers
            ? prev.filter((r) => r.source !== "face")
            : [];
          return [...detected, ...others];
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

  const runOcrDetection = useCallback(
    async (
      img: HTMLImageElement,
      detectRrn: boolean,
      detectPhone: boolean,
      backOnly: boolean
    ) => {
      if (!detectRrn && !detectPhone) return;

      setErrorMsg(null);
      setInfoToast(null);
      setAiProgress(6);
      setLoadingLabel(
        isEn
          ? "Scanning ID & phone numbers locally (OCR Web Worker)..."
          : "로컬 OCR로 주민번호·전화번호 인식 중 (Web Worker)..."
      );

      try {
        const detected = await detectSensitiveNumbersLocally(
          img,
          { detectRrn, detectPhone, rrnBackOnly: backOnly },
          (pct) => {
            setAiProgress(pct);
          }
        );

        setOcrHasRun(true);
        setRegions((prev) => {
          const nonOcr = prev.filter(
            (r) => r.source !== "ocr-rrn" && r.source !== "ocr-phone"
          );
          return [...nonOcr, ...detected];
        });

        if (detected.length === 0) {
          setInfoToast(
            isEn
              ? "No ID or phone numbers were auto-detected. Drag directly on the image to redact manually."
              : "자동 인식된 번호가 없습니다. 화면을 드래그해 직접 가려주세요."
          );
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : isEn
              ? "Local OCR failed to initialize. You can still drag to redact manually."
              : "로컬 OCR 초기화에 실패했어요. 화면을 드래그해 직접 가릴 수 있습니다."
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
      setInfoToast(null);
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
        setOcrHasRun(false);
        setHasImage(true);
        setLoadingLabel(null);

        if (autoFaceEnabled) {
          await runFaceDetection(img, false);
        }
        if (autoRrnEnabled || autoPhoneEnabled) {
          await runOcrDetection(
            img,
            autoRrnEnabled,
            autoPhoneEnabled,
            rrnBackOnly
          );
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
    [
      autoFaceEnabled,
      autoRrnEnabled,
      autoPhoneEnabled,
      rrnBackOnly,
      isEn,
      runFaceDetection,
      runOcrDetection,
    ]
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
        setInfoToast(null);
      }
    } else {
      // 클릭/탭 처리: 1) 수동 박스 클릭 시 삭제, 2) AI 얼굴·OCR 박스 클릭 시 ON/OFF 토글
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
        const hitAuto = [...regions]
          .reverse()
          .find(
            (r) =>
              (r.source === "face" ||
                r.source === "ocr-rrn" ||
                r.source === "ocr-phone") &&
              pt.x >= r.x &&
              pt.x <= r.x + r.width &&
              pt.y >= r.y &&
              pt.y <= r.y + r.height
          );
        if (hitAuto) {
          setHistory((prev) => [...prev.slice(-19), regions]);
          setRegions((prev) =>
            prev.map((r) =>
              r.id === hitAuto.id ? { ...r, enabled: !r.enabled } : r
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

  const handleToggleAutoRrn = async (checked: boolean) => {
    setAutoRrnEnabled(checked);
    const img = imgRef.current;
    if (!img) return;

    if (checked) {
      const hasRrn = regions.some((r) => r.source === "ocr-rrn");
      if (hasRrn) {
        setHistory((prev) => [...prev.slice(-19), regions]);
        setRegions((prev) =>
          prev.map((r) =>
            r.source === "ocr-rrn" ? { ...r, enabled: true } : r
          )
        );
      } else if (!ocrHasRun) {
        await runOcrDetection(img, true, autoPhoneEnabled, rrnBackOnly);
      } else {
        await runOcrDetection(img, true, autoPhoneEnabled, rrnBackOnly);
      }
    } else {
      setHistory((prev) => [...prev.slice(-19), regions]);
      setRegions((prev) =>
        prev.map((r) =>
          r.source === "ocr-rrn" ? { ...r, enabled: false } : r
        )
      );
    }
  };

  const handleToggleAutoPhone = async (checked: boolean) => {
    setAutoPhoneEnabled(checked);
    const img = imgRef.current;
    if (!img) return;

    if (checked) {
      const hasPhone = regions.some((r) => r.source === "ocr-phone");
      if (hasPhone) {
        setHistory((prev) => [...prev.slice(-19), regions]);
        setRegions((prev) =>
          prev.map((r) =>
            r.source === "ocr-phone" ? { ...r, enabled: true } : r
          )
        );
      } else {
        await runOcrDetection(img, autoRrnEnabled, true, rrnBackOnly);
      }
    } else {
      setHistory((prev) => [...prev.slice(-19), regions]);
      setRegions((prev) =>
        prev.map((r) =>
          r.source === "ocr-phone" ? { ...r, enabled: false } : r
        )
      );
    }
  };

  const handleToggleRrnScope = (nextBackOnly: boolean) => {
    setRrnBackOnly(nextBackOnly);
    const img = imgRef.current;
    if (!img) return;

    setRegions((prev) =>
      prev.map((r) => {
        if (r.source !== "ocr-rrn" || !r.rawBBox) return r;
        const recalculated = buildRrnMaskBox(
          r.rawBBox,
          nextBackOnly,
          img.naturalWidth,
          img.naturalHeight
        );
        return {
          ...r,
          x: recalculated.x,
          y: recalculated.y,
          width: recalculated.width,
          height: recalculated.height,
        };
      })
    );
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
    setOcrHasRun(false);
    setErrorMsg(null);
    setInfoToast(null);
    setExportNotice(null);
  };

  const handleDownload = async (format: "jpeg" | "png") => {
    const img = imgRef.current;
    if (!img) return;

    setIsExporting(true);
    setErrorMsg(null);
    try {
      const effectiveStyle: MaskStyle = isIdMode ? "solid" : maskStyle;
      const exported = await exportCleanMaskedImage(
        img,
        regions,
        effectiveStyle,
        intensity,
        format
      );
      triggerBrowserDownload(exported.blob, exported.filename);
      setFallbackImageUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(exported.blob);
      });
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
            ? "Your photo files are never uploaded to a server (processed locally in your browser)."
            : "사진 파일은 서버로 전송되지 않습니다 (기기 내 브라우저 처리)."}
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
                    ? "Default: Auto ID & Phone OCR + Solid Black Box (0 bytes uploaded)"
                    : "기본 설정: 주민번호 뒷자리·전화번호 로컬 OCR 자동 가리기 + 검은색 박스"
                  : isEn
                    ? "Default: Auto AI face blur — click any face to toggle ON/OFF"
                    : "기본 설정: AI 얼굴 자동 모자이크 ON — 얼굴 클릭으로 개별 해제 가능"}
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* AI / OCR 로딩 진행률 바 */}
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

          {/* 0건 탐지 안내 토스트 */}
          {infoToast && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900 sm:text-sm"
            >
              <Info className="h-4 w-4 shrink-0 text-amber-600" />
              <span>{infoToast}</span>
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
                  ? `Faces: ${activeFaceCount}/${faceCount}`
                  : `AI 얼굴: ${faceCount}명 (${activeFaceCount}명 가림)`}
              </span>
              <span className="tabular-nums text-rose-600">
                {isEn
                  ? `ID #: ${activeRrnCount}/${rrnCount}`
                  : `주민번호: ${rrnCount}건 (${activeRrnCount}건 가림)`}
              </span>
              <span className="tabular-nums text-violet-700">
                {isEn
                  ? `Phone: ${activePhoneCount}/${phoneCount}`
                  : `전화번호: ${phoneCount}건 (${activePhoneCount}건 가림)`}
              </span>
              <span className="tabular-nums text-amber-700">
                {isEn
                  ? `Manual: ${manualCount}`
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
                    ? "Interactive privacy redaction canvas. Click detected boxes to toggle ON/OFF, or drag to add a manual mask."
                    : "프라이버시 모자이크 편집 캔버스. 자동 탐지된 박스를 클릭해 해제하거나 드래그해 수동 박스를 추가하세요."
                }
                className="max-h-[62vh] w-auto max-w-full cursor-crosshair touch-none select-none rounded-xl bg-slate-950"
              />
            </div>
            <p className="mt-2.5 text-center text-xs text-slate-300">
              {isEn
                ? "Tip: Tap any auto-detected face/number box to toggle ON/OFF · Drag anywhere to add a manual box · Tap a manual box to delete"
                : "조작 팁: 자동 탐지된 얼굴·번호 박스를 클릭하면 개별 해제/적용 · 드래그하면 수동 박스 추가 · 수동 박스 클릭 시 삭제"}
            </p>
          </div>

          {/* 컨트롤 패널: 스타일 · 강도 · 보호 옵션(OCR 2단계 활성화 + 3단계 확장 슬롯) */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* 좌측: 마스킹 스타일 & 강도 */}
            <div className="space-y-4 rounded-2xl border border-slate-100 bg-[#F4F6FA]/75 p-4 sm:p-5">
              <div>
                <span className="flex items-center gap-1.5 text-sm font-bold text-[#111827]">
                  <Square className="h-4 w-4 text-[#3B6EF6]" />
                  {isEn ? "Masking Style" : "마스킹 스타일"}
                </span>
                {isIdMode ? (
                  <div className="mt-2.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#374151]">
                    <p className="font-bold text-[#111827]">
                      {isEn
                        ? "Solid Black Box Locked (Safest for IDs & Documents)"
                        : "완전 불투명 검은 박스 고정 (신분증·서류 안전 기본값)"}
                    </p>
                    <p className="mt-1 text-[#6B7280]">
                      {isEn
                        ? "Blur/mosaic can sometimes be partially reversed on text or digits. ID redaction uses 100% opaque pixel overwrite."
                        : "문자·신분증·번호판은 흐림(블러)보다 복원 우려가 적은 불투명 단색 박스로 픽셀을 완전히 덮어씁니다."}
                    </p>
                  </div>
                ) : (
                  <>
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
                    <p className="mt-2 text-[11px] leading-relaxed text-[#6B7280]">
                      {isEn
                        ? "Recommended: Use Solid Black Box for text, ID numbers, and license plates to prevent visual recovery."
                        : "권장: 문자·신분증·차량 번호판은 복원 우려가 적은 '검은 박스(불투명 단색)' 사용을 권장합니다."}
                    </p>
                  </>
                )}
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

            {/* 우측: 보호 옵션 (1단계 AI 얼굴 + 2단계 로컬 OCR 주민번호·전화번호 + 3단계 확장 슬롯) */}
            <div className="space-y-2.5 rounded-2xl border border-slate-100 bg-[#F4F6FA]/75 p-4 sm:p-5">
              <span className="flex items-center gap-1.5 text-sm font-bold text-[#111827]">
                <ScanFace className="h-4 w-4 text-[#3B6EF6]" />
                {isEn ? "Privacy Protection Options" : "프라이버시 보호 옵션"}
              </span>

              {/* 1단계: AI 얼굴 자동 모자이크 */}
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
                  AI
                </span>
              </label>

              {/* 2단계 활성화: 주민번호 뒷자리 / 전체 자동 가리기 */}
              <div className="rounded-xl bg-white px-3.5 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#111827] sm:text-sm">
                    <input
                      type="checkbox"
                      checked={autoRrnEnabled}
                      disabled={aiProgress !== null}
                      onChange={(e) =>
                        void handleToggleAutoRrn(e.target.checked)
                      }
                      className="h-4 w-4 rounded accent-rose-600"
                    />
                    <span>
                      {isEn
                        ? "Auto ID Number Redaction"
                        : "주민번호 뒷자리 자동 가리기"}
                    </span>
                  </label>

                  <div className="inline-flex rounded-full border border-slate-200 bg-[#F4F6FA] p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => handleToggleRrnScope(true)}
                      className={`rounded-full px-2 py-0.5 transition-colors ${
                        rrnBackOnly
                          ? "bg-rose-600 text-white"
                          : "text-[#6B7280] hover:text-[#111827]"
                      }`}
                    >
                      {isEn ? "Back 7" : "뒷자리만"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleRrnScope(false)}
                      className={`rounded-full px-2 py-0.5 transition-colors ${
                        !rrnBackOnly
                          ? "bg-rose-600 text-white"
                          : "text-[#6B7280] hover:text-[#111827]"
                      }`}
                    >
                      {isEn ? "Full ID" : "전체"}
                    </button>
                  </div>
                </div>
              </div>

              {/* 2단계 활성화: 전화번호 자동 가리기 */}
              <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 text-xs font-semibold text-[#111827] sm:text-sm">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={autoPhoneEnabled}
                    disabled={aiProgress !== null}
                    onChange={(e) =>
                      void handleToggleAutoPhone(e.target.checked)
                    }
                    className="h-4 w-4 rounded accent-violet-600"
                  />
                  <span>
                    {isEn
                      ? "Auto Phone Number Redaction"
                      : "전화번호 자동 가리기"}
                  </span>
                </span>
                <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-bold text-violet-700">
                  OCR
                </span>
              </label>

              {/* EXIF / GPS 자동 삭제 */}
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

              {/* 3단계 확장 슬롯 */}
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

          {/* 저장 전 직접 확인 필수 안내 */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed font-medium text-amber-950 sm:text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              {isEn
                ? "Auto-detection may miss some faces or text. Always inspect the preview carefully and drag to cover any missed area before saving."
                : "자동 탐지는 일부 얼굴·문자를 놓칠 수 있습니다. 저장 전 미리보기를 직접 확인하고 누락된 부분은 드래그해 가려주세요."}
            </span>
          </div>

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

            <MobileSaveFallback
              locale={locale}
              imageUrl={fallbackImageUrl}
              alt={
                isEn
                  ? "Redacted image preview for mobile save"
                  : "가리기 완료 이미지 저장용 미리보기"
              }
            />
          </div>
        </div>
      )}

      {/* 오픈소스 모델 라이선스 고지 1줄 */}
      <p className="mt-6 border-t border-slate-100 pt-4 text-center text-[11px] leading-relaxed text-[#6B7280]">
        {isEn
          ? "Open-source notice: Local AI face detection uses Google MediaPipe FaceDetector (Apache 2.0) and local number OCR uses Tesseract.js (Apache 2.0). Zero images are sent to any external server."
          : "오픈소스 라이선스 고지: 로컬 AI 얼굴 탐지는 Google MediaPipe FaceDetector (Apache 2.0), 로컬 숫자 OCR은 Tesseract.js (Apache 2.0)를 사용하며 모든 처리는 외부 서버 전송 없이 브라우저 안에서 실행됩니다."}
      </p>
    </section>
  );
}
