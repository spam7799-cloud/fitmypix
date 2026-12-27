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
  Grid2x2,
  ImagePlus,
  Loader2,
  Lock,
  RotateCcw,
  ScanFace,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
  ZoomIn,
} from "lucide-react";
import {
  isHeicFile,
  prepareImagePreview,
  triggerBrowserDownload,
} from "@/lib/imageProcessor";
import {
  BG_PRESETS,
  PASSPORT_SPECS,
  compositePassportBackground,
  computeAutoPassportCrop,
  export4x6PrintSheetJpg,
  exportSinglePassportJpg,
  getCropRectFromTransform,
  inferModnetAlphaMatte,
  renderCroppedSourceCanvas,
  type CropTransform,
  type PassportSpec,
  type PassportSpecId,
} from "@/lib/passportPhotoEngine";
import {
  detectFacesLocally,
  type MaskRegion,
} from "@/lib/privacyBlurEngine";

interface PassportPhotoMakerProps {
  locale: "ko" | "en";
}

type MakerStage = "upload" | "pick-face" | "crop" | "result";

export function PassportPhotoMaker({ locale }: PassportPhotoMakerProps) {
  const isEn = locale === "en";

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pickCanvasRef = useRef<HTMLCanvasElement>(null);
  const cropCanvasRef = useRef<HTMLCanvasElement>(null);
  const resultCanvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const croppedSourceRef = useRef<HTMLCanvasElement | null>(null);
  const matteRef = useRef<{
    matte: Float32Array;
    width: number;
    height: number;
  } | null>(null);
  const panStartRef = useRef<{
    clientX: number;
    clientY: number;
    centerX: number;
    centerY: number;
  } | null>(null);

  const [stage, setStage] = useState<MakerStage>("upload");
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [busyLabel, setBusyLabel] = useState<string | null>(null);
  const [progressPct, setProgressPct] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // 1단계: 탐지된 얼굴 목록 & 선택된 얼굴
  const [faces, setFaces] = useState<MaskRegion[]>([]);
  const [selectedFace, setSelectedFace] = useState<MaskRegion | null>(null);

  // 2단계: 공식 규격 & 크롭 미세 조정
  const [specId, setSpecId] = useState<PassportSpecId>(
    isEn ? "us-passport" : "kr-passport"
  );
  const [cropTransform, setCropTransform] = useState<CropTransform | null>(
    null
  );
  const [showGuide, setShowGuide] = useState<boolean>(true);

  // 3단계: 배경색 & 경계선 다듬기 슬라이더
  const [bgHex, setBgHex] = useState<string>("#FFFFFF");
  const [edgeThreshold, setEdgeThreshold] = useState<number>(45);
  const [edgeSoftness, setEdgeSoftness] = useState<number>(35);

  const currentSpec: PassportSpec =
    PASSPORT_SPECS.find((s) => s.id === specId) ?? PASSPORT_SPECS[0];

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  // 1단계: 다중 인물 클릭 선택 캔버스 렌더링
  useEffect(() => {
    if (stage !== "pick-face") return;
    const canvas = pickCanvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const maxSide = 1100;
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, w, h);

    faces.forEach((face, idx) => {
      const rx = Math.round(face.x * scale);
      const ry = Math.round(face.y * scale);
      const rw = Math.round(face.width * scale);
      const rh = Math.round(face.height * scale);

      ctx.save();
      ctx.strokeStyle = "#3B6EF6";
      ctx.lineWidth = Math.max(3, Math.round(w / 240));
      ctx.fillStyle = "rgba(59, 110, 246, 0.14)";
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeRect(rx, ry, rw, rh);

      const label = isEn ? `Person ${idx + 1}` : `인물 ${idx + 1} 선택`;
      const fontSize = Math.max(13, Math.round(w / 54));
      ctx.font = `700 ${fontSize}px Pretendard, system-ui, sans-serif`;
      const tw = ctx.measureText(label).width;
      const bh = fontSize + 10;
      const by = ry > bh + 4 ? ry - bh - 4 : ry + 4;
      ctx.fillStyle = "#3B6EF6";
      ctx.fillRect(rx, by, tw + 14, bh);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(label, rx + 7, by + fontSize + 2);
      ctx.restore();
    });
  }, [stage, faces, isEn]);

  // 2단계: 공식 규격 크롭 + 반투명 가이드선 렌더링
  const drawCropPreview = useCallback(() => {
    if (stage !== "crop") return;
    const canvas = cropCanvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !cropTransform) return;

    canvas.width = currentSpec.width;
    canvas.height = currentSpec.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { sx, sy, sw, sh } = getCropRectFromTransform(
      img,
      cropTransform,
      currentSpec
    );

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

    if (showGuide) {
      const w = canvas.width;
      const h = canvas.height;
      ctx.save();

      // 반투명 얼굴 타원 가이드
      ctx.strokeStyle = "rgba(59, 110, 246, 0.85)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.44, w * 0.27, h * 0.31, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 정수리선 (약 11%)
      ctx.strokeStyle = "rgba(16, 185, 129, 0.85)";
      ctx.beginPath();
      ctx.moveTo(w * 0.12, h * 0.11);
      ctx.lineTo(w * 0.88, h * 0.11);
      ctx.stroke();

      // 눈높이 기준선 (약 42%)
      ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
      ctx.beginPath();
      ctx.moveTo(w * 0.12, h * 0.42);
      ctx.lineTo(w * 0.88, h * 0.42);
      ctx.stroke();

      // 턱선 (약 77%)
      ctx.strokeStyle = "rgba(16, 185, 129, 0.85)";
      ctx.beginPath();
      ctx.moveTo(w * 0.12, h * 0.77);
      ctx.lineTo(w * 0.88, h * 0.77);
      ctx.stroke();

      // 가이드 라벨
      ctx.setLineDash([]);
      ctx.font = "700 12px Pretendard, system-ui, sans-serif";
      ctx.fillStyle = "rgba(5, 150, 105, 0.95)";
      ctx.fillText(isEn ? "Crown" : "정수리", w * 0.13, h * 0.095);
      ctx.fillStyle = "rgba(217, 119, 6, 0.95)";
      ctx.fillText(isEn ? "Eye Line" : "눈높이", w * 0.13, h * 0.405);
      ctx.fillStyle = "rgba(5, 150, 105, 0.95)";
      ctx.fillText(isEn ? "Chin" : "턱선", w * 0.13, h * 0.755);

      ctx.restore();
    }
  }, [stage, cropTransform, currentSpec, showGuide, isEn]);

  useEffect(() => {
    drawCropPreview();
  }, [drawCropPreview]);

  // 3단계: MODNet 알파 매트 기반 실시간 배경 합성 & 경계선 다듬기 렌더링
  const drawResultPreview = useCallback(() => {
    if (stage !== "result") return;
    const targetCanvas = resultCanvasRef.current;
    const srcCanvas = croppedSourceRef.current;
    const matte = matteRef.current;
    if (!targetCanvas || !srcCanvas || !matte) return;

    const composited = compositePassportBackground(
      srcCanvas,
      matte,
      bgHex,
      edgeThreshold,
      edgeSoftness
    );
    targetCanvas.width = composited.width;
    targetCanvas.height = composited.height;
    const ctx = targetCanvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
      ctx.drawImage(composited, 0, 0);
    }
  }, [stage, bgHex, edgeThreshold, edgeSoftness]);

  useEffect(() => {
    drawResultPreview();
  }, [drawResultPreview]);

  const handleFileLoad = async (file: File | undefined | null) => {
    if (!file) return;
    setErrorMsg(null);
    setDownloadNotice(null);
    setProgressPct(10);
    setBusyLabel(
      isHeicFile(file)
        ? isEn
          ? "Converting iPhone HEIC locally..."
          : "아이폰 HEIC 사진 로컬 변환 중..."
        : isEn
          ? "Detecting faces locally..."
          : "로컬 AI로 얼굴 위치를 찾는 중..."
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
                : "이미지를 불러올 수 없어요. 다른 사진을 선택해 주세요."
            )
          );
        img.src = prepared.previewUrl;
      });
      imgRef.current = img;

      const detected = await detectFacesLocally(img, (pct) => {
        setProgressPct(pct);
      });
      setFaces(detected);

      if (detected.length >= 2) {
        setSelectedFace(null);
        setStage("pick-face");
      } else {
        const single = detected[0] ?? null;
        setSelectedFace(single);
        setCropTransform(computeAutoPassportCrop(img, single, currentSpec));
        setStage("crop");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? "Could not load photo."
            : "사진을 처리하는 중 오류가 발생했어요."
      );
    } finally {
      setBusyLabel(null);
      setProgressPct(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSelectFace = (face: MaskRegion) => {
    const img = imgRef.current;
    if (!img) return;
    setSelectedFace(face);
    setCropTransform(computeAutoPassportCrop(img, face, currentSpec));
    setStage("crop");
  };

  const handlePickCanvasClick = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = pickCanvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || faces.length === 0) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const x = ((event.clientX - rect.left) / rect.width) * img.naturalWidth;
    const y = ((event.clientY - rect.top) / rect.height) * img.naturalHeight;

    const hit = faces.find(
      (f) => x >= f.x && x <= f.x + f.width && y >= f.y && y <= f.y + f.height
    );
    if (hit) {
      handleSelectFace(hit);
    }
  };

  const handleSpecChange = (nextId: PassportSpecId) => {
    setSpecId(nextId);
    const img = imgRef.current;
    const nextSpec =
      PASSPORT_SPECS.find((s) => s.id === nextId) ?? PASSPORT_SPECS[0];
    if (img) {
      setCropTransform(computeAutoPassportCrop(img, selectedFace, nextSpec));
    }
  };

  // 2단계 드래그 패닝
  const handleCropPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!cropTransform) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    panStartRef.current = {
      clientX: event.clientX,
      clientY: event.clientY,
      centerX: cropTransform.centerX,
      centerY: cropTransform.centerY,
    };
  };

  const handleCropPointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const start = panStartRef.current;
    const canvas = cropCanvasRef.current;
    const img = imgRef.current;
    if (!start || !canvas || !img || !cropTransform) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const { sw, sh } = getCropRectFromTransform(img, cropTransform, currentSpec);
    const dx = ((event.clientX - start.clientX) / rect.width) * sw;
    const dy = ((event.clientY - start.clientY) / rect.height) * sh;

    setCropTransform((prev) =>
      prev
        ? {
            ...prev,
            centerX: start.centerX - dx,
            centerY: start.centerY - dy,
          }
        : prev
    );
  };

  const handleCropPointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    panStartRef.current = null;
  };

  // 3단계: MODNet FP16 Web Worker 실행
  const handleRunBackgroundRemoval = async () => {
    const img = imgRef.current;
    if (!img || !cropTransform) return;

    setErrorMsg(null);
    setDownloadNotice(null);
    setProgressPct(5);
    setBusyLabel(
      isEn
        ? "Loading MODNet AI model locally (12.4MB, cached in browser)..."
        : "로컬 AI 배경 분리 모델(MODNet FP16) 불러오는 중..."
    );

    try {
      const cropped = renderCroppedSourceCanvas(img, cropTransform, currentSpec);
      croppedSourceRef.current = cropped;

      const matte = await inferModnetAlphaMatte(cropped, (pct, st) => {
        setProgressPct(pct);
        if (st === "inferring") {
          setBusyLabel(
            isEn
              ? "Separating portrait & synthesizing white background..."
              : "인물 윤곽선 분리 및 화이트 배경 합성 중..."
          );
        }
      });

      matteRef.current = matte;
      setStage("result");
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? "MODNet background removal failed. Please retry."
            : "로컬 배경 분리 실행 중 오류가 발생했어요. 다시 시도해 주세요."
      );
    } finally {
      setBusyLabel(null);
      setProgressPct(null);
    }
  };

  const handleDownloadSingle = async () => {
    const canvas = resultCanvasRef.current;
    if (!canvas) return;
    setIsExporting(true);
    setErrorMsg(null);
    try {
      const out = await exportSinglePassportJpg(canvas, currentSpec);
      triggerBrowserDownload(out.blob, out.filename);
      setDownloadNotice(
        isEn
          ? `Downloaded ${out.filename} (${out.width}×${out.height}px · 300 DPI · EXIF stripped)`
          : `${out.filename} 저장 완료 (${out.width}×${out.height}px · 300 DPI · EXIF·GPS 삭제)`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "다운로드 생성에 실패했어요."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadSheet = async () => {
    const canvas = resultCanvasRef.current;
    if (!canvas) return;
    setIsExporting(true);
    setErrorMsg(null);
    try {
      const out = await export4x6PrintSheetJpg(canvas, currentSpec);
      triggerBrowserDownload(out.blob, out.filename);
      setDownloadNotice(
        isEn
          ? `Downloaded 4×6 Print Sheet ${out.filename} (${out.width}×${out.height}px · ${out.count} photos · 300 DPI)`
          : `4×6 인화지 ${out.count}장 배치본(${out.filename}, 1800×1200px · 300 DPI) 저장 완료`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "4×6 인화지 생성에 실패했어요."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleResetAll = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    imgRef.current = null;
    croppedSourceRef.current = null;
    matteRef.current = null;
    setFaces([]);
    setSelectedFace(null);
    setCropTransform(null);
    setErrorMsg(null);
    setDownloadNotice(null);
    setStage("upload");
  };

  return (
    <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
      {/* 상단 100% 로컬 신뢰 배지 */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200/80 bg-emerald-50/75 px-4 py-3 text-xs font-semibold text-emerald-800 sm:text-sm">
        <span className="inline-flex items-center gap-2">
          <Lock className="h-4 w-4 shrink-0 text-emerald-600" />
          {isEn
            ? "Your face photo is never uploaded to any server — processed 100% safely on your device."
            : "얼굴 사진은 서버로 전송되지 않으며 내 기기 안에서만 100% 안전하게 처리됩니다."}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
          <ShieldCheck className="h-3.5 w-3.5" />
          {isEn ? "300 DPI · EXIF Auto-Strip" : "300 DPI · EXIF 자동 삭제"}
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

      {/* STEP 1: 업로드 */}
      {stage === "upload" && (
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
            {isEn ? "Select Portrait Photo" : "내 사진 고르기"}
          </button>

          <p className="mt-4 text-sm font-medium text-[#111827]/80">
            {isEn
              ? "Single or group photo supported — click the person you want to extract"
              : "독사진·단체사진 모두 가능해요 (여러 명이면 원하는 사람을 클릭해 선택)"}
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
            {isEn
              ? "Supports JPG, PNG, WebP & iPhone HEIC · Auto white background + 4×6 print sheet"
              : "JPG · PNG · WebP · 아이폰 HEIC 지원 · 화이트 배경 합성 + 4×6 인화지 8장 배치"}
          </p>
        </div>
      )}

      {/* STEP 1.5: 다중 인물 클릭 선택 */}
      {stage === "pick-face" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-3">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#111827]">
              <Users className="h-4 w-4 text-[#3B6EF6]" />
              {isEn
                ? `Click the person to make a passport photo (${faces.length} faces detected)`
                : `여권사진으로 만들 사람을 클릭하세요 (${faces.length}명 탐지)`}
            </span>
            <button
              type="button"
              onClick={handleResetAll}
              className="text-xs font-semibold text-[#6B7280] underline hover:text-[#111827]"
            >
              {isEn ? "Change Photo" : "다른 사진"}
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 p-2 sm:p-3">
            <div className="flex justify-center">
              <canvas
                ref={pickCanvasRef}
                onPointerDown={handlePickCanvasClick}
                className="max-h-[60vh] w-auto max-w-full cursor-pointer touch-none rounded-xl"
              />
            </div>
          </div>

          {/* 접근성 및 모바일 탭 편의를 위한 빠른 인물 선택 버튼 */}
          <div className="flex flex-wrap justify-center gap-2">
            {faces.map((face, idx) => (
              <button
                key={face.id}
                type="button"
                onClick={() => handleSelectFace(face)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#3B6EF6] bg-white px-4 text-xs font-bold text-[#3B6EF6] transition-colors hover:bg-[#3B6EF6] hover:text-white sm:text-sm"
              >
                <ScanFace className="h-4 w-4" />
                <span>
                  {isEn ? `Select Person ${idx + 1}` : `인물 ${idx + 1} 선택`}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: 공식 규격 자동 크롭 & 가이드선 미세 조정 */}
      {stage === "crop" && cropTransform && (
        <div className="space-y-6">
          {/* 규격 선택 탭 */}
          <div>
            <span className="block text-sm font-bold text-[#111827]">
              {isEn ? "1. Choose Official Passport / ID Spec" : "1. 제출 규격 선택"}
            </span>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {PASSPORT_SPECS.map((spec) => {
                const active = spec.id === specId;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => handleSpecChange(spec.id)}
                    className={`rounded-2xl border p-3 text-left transition-colors ${
                      active
                        ? "border-[#3B6EF6] bg-blue-50/70 ring-1 ring-[#3B6EF6]"
                        : "border-slate-200 bg-white hover:border-[#3B6EF6]/50"
                    }`}
                  >
                    <p
                      className={`text-xs font-bold sm:text-sm ${
                        active ? "text-[#3B6EF6]" : "text-[#111827]"
                      }`}
                    >
                      {isEn ? spec.enName : spec.koName}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium tabular-nums text-[#6B7280]">
                      {spec.sizeMmLabel} · 4×6 {spec.sheetCount}
                      {isEn ? " photos" : "장"}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 크롭 캔버스 + 미세 조정 컨트롤 */}
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
            <div className="flex flex-col items-center md:col-span-6">
              <div className="overflow-hidden rounded-2xl border-2 border-slate-200 bg-[#F4F6FA] p-2 shadow-xs">
                <canvas
                  ref={cropCanvasRef}
                  onPointerDown={handleCropPointerDown}
                  onPointerMove={handleCropPointerMove}
                  onPointerUp={handleCropPointerUp}
                  onPointerCancel={handleCropPointerUp}
                  className="max-h-[380px] w-auto max-w-full cursor-grab touch-none select-none rounded-xl active:cursor-grabbing"
                />
              </div>
              <p className="mt-2 text-xs text-[#6B7280]">
                {isEn
                  ? "Drag inside the frame to adjust head position"
                  : "사진을 드래그해 얼굴 위치를 미세 조정할 수 있어요"}
              </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-100 bg-[#F4F6FA]/75 p-5 md:col-span-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#111827]">
                  {isEn ? "2. Fine-Tune Position & Zoom" : "2. 위치·확대 미세 조정"}
                </span>
                <button
                  type="button"
                  onClick={() => setShowGuide((prev) => !prev)}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-[#111827] hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
                >
                  {showGuide ? (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>{isEn ? "Guide ON" : "가이드선 ON"}</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>{isEn ? "Guide OFF" : "가이드선 OFF"}</span>
                    </>
                  )}
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#6B7280]">
                  <span className="inline-flex items-center gap-1">
                    <ZoomIn className="h-3.5 w-3.5 text-[#3B6EF6]" />
                    {isEn ? "Zoom" : "확대 / 축소"}
                  </span>
                  <span className="tabular-nums font-bold text-[#111827]">
                    {Math.round(cropTransform.zoom * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.65}
                  max={2.2}
                  step={0.02}
                  value={cropTransform.zoom}
                  onChange={(e) =>
                    setCropTransform((prev) =>
                      prev ? { ...prev, zoom: Number(e.target.value) } : prev
                    )
                  }
                  className="mt-2 h-2 w-full cursor-pointer accent-[#3B6EF6]"
                />
              </div>

              <button
                type="button"
                disabled={progressPct !== null}
                onClick={() => void handleRunBackgroundRemoval()}
                className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#3B6EF6] px-6 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#2554D6] disabled:opacity-60"
              >
                <Sparkles className="h-5 w-5" />
                <span>
                  {isEn
                    ? "Remove Background & Apply White BG"
                    : "AI 화이트 배경 제거 · 여권사진 만들기"}
                </span>
              </button>

              <div className="flex flex-wrap gap-2">
                {faces.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => setStage("pick-face")}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-[#111827] hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
                  >
                    {isEn ? "Pick Another Person" : "다른 인물 선택"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex h-10 flex-1 items-center justify-center rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-[#111827] hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
                >
                  {isEn ? "New Photo" : "다른 사진 선택"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: MODNet 화이트 배경 결과 & 경계선 다듬기 & 2종 다운로드 */}
      {stage === "result" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12">
            {/* 결과 미리보기 */}
            <div className="flex flex-col items-center md:col-span-5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>
                  {isEn
                    ? `${currentSpec.width}×${currentSpec.height}px · 300 DPI Ready`
                    : `${currentSpec.width}×${currentSpec.height}px · 300 DPI 완성`}
                </span>
              </div>

              <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-[#F4F6FA] p-3 shadow-xs">
                <canvas
                  ref={resultCanvasRef}
                  className="max-h-[360px] w-auto max-w-full rounded-xl border border-slate-200/80"
                />
              </div>
            </div>

            {/* 배경색 & 경계선 다듬기 컨트롤 */}
            <div className="space-y-5 rounded-2xl border border-slate-100 bg-[#F4F6FA]/75 p-5 md:col-span-7">
              <div>
                <span className="block text-sm font-bold text-[#111827]">
                  {isEn ? "Background Color" : "배경색 선택"}
                </span>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {BG_PRESETS.map((bg) => (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => setBgHex(bg.hex)}
                      className={`flex items-center justify-center gap-2 rounded-full border py-2.5 text-xs font-bold transition-colors ${
                        bgHex === bg.hex
                          ? "border-[#3B6EF6] bg-white text-[#3B6EF6] ring-1 ring-[#3B6EF6]"
                          : "border-slate-200 bg-white text-[#111827] hover:border-[#3B6EF6]/50"
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-slate-300"
                        style={{ backgroundColor: bg.hex }}
                      />
                      <span>{isEn ? bg.en : bg.ko}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-200/70 pt-4">
                <span className="flex items-center gap-1.5 text-sm font-bold text-[#111827]">
                  <SlidersHorizontal className="h-4 w-4 text-[#3B6EF6]" />
                  {isEn
                    ? "Edge Refinement (Remove Hair Halo)"
                    : "경계선 다듬기 (머리카락 테두리 보정)"}
                </span>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-[#6B7280]">
                    <span>
                      {isEn ? "Edge Threshold (Halo Cut)" : "테두리 제거 강도"}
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

              {/* 2종 결과물 즉시 다운로드 */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => void handleDownloadSingle()}
                  className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#3B6EF6] px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#2554D6] disabled:opacity-60 sm:text-base"
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {isEn
                      ? `Download Online 1-Photo JPG (${currentSpec.width}×${currentSpec.height})`
                      : `온라인 제출용 1장 저장 (${currentSpec.width}×${currentSpec.height}px)`}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => void handleDownloadSheet()}
                  className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full border-2 border-[#3B6EF6] bg-white px-6 text-sm font-bold text-[#3B6EF6] transition-colors hover:bg-blue-50 disabled:opacity-60 sm:text-base"
                >
                  <Grid2x2 className="h-4 w-4" />
                  <span>
                    {isEn
                      ? `Download 4×6 Print Sheet (${currentSpec.sheetCount} Photos · 1800×1200)`
                      : `4×6 인화지 ${currentSpec.sheetCount}장 배치본 저장 (1800×1200px)`}
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setStage("crop")}
                    className="inline-flex h-10 items-center justify-center rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-[#111827] hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
                  >
                    {isEn ? "Adjust Crop" : "위치 다시 맞추기"}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="inline-flex h-10 items-center justify-center gap-1 rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-[#111827] hover:border-[#3B6EF6] hover:text-[#3B6EF6]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{isEn ? "New Photo" : "다른 사진"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 하단 심사 통과 팁 + Apache 2.0 라이선스 고지 */}
      <div className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-center">
        <p className="text-xs font-medium text-[#111827]/80">
          {isEn
            ? "Tip: A front-facing photo taken in front of an evenly lit plain wall achieves the highest online passport approval rate."
            : "안내: 그림자가 적은 단색 벽 앞에서 정면 촬영한 사진이 외교부/정부24 온라인 심사 통과율이 높습니다."}
        </p>
        <p className="text-[11px] leading-relaxed text-[#6B7280]">
          {isEn
            ? "Open-source notice: Local portrait matting uses MODNet (Apache 2.0), face detection uses Google MediaPipe FaceDetector (Apache 2.0), and inference runs on ONNX Runtime Web (MIT)."
            : "오픈소스 라이선스 고지: 로컬 인물 배경 분리는 MODNet (Apache 2.0), 얼굴 탐지는 Google MediaPipe FaceDetector (Apache 2.0), 추론 엔진은 ONNX Runtime Web (MIT)을 사용합니다."}
        </p>
      </div>
    </section>
  );
}
