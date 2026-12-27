export type MaskStyle = "pixelate" | "blur" | "solid";

export type MaskSource = "face" | "ocr-rrn" | "ocr-phone" | "manual";

export interface RawBBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface MaskRegion {
  id: string;
  source: MaskSource;
  /** 원본 이미지 픽셀 기준 좌표 */
  x: number;
  y: number;
  width: number;
  height: number;
  /** 클릭으로 ON/OFF 토글 가능 (true = 가림, false = 해제) */
  enabled: boolean;
  /** 탐지 신뢰도 (face/OCR 전용) */
  score?: number;
  /** OCR 원본 전체 바운딩 박스 (주민번호 뒷자리/전체 즉시 전환용) */
  rawBBox?: RawBBox;
}

const MEDIAPIPE_WASM_ROOT =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm";
const BLAZEFACE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";
const MODEL_CACHE_NAME = "fitmypix-privacy-ai-v1";

type FaceDetectorInstance = {
  detect: (image: HTMLImageElement | HTMLCanvasElement) => {
    detections: Array<{
      boundingBox?: {
        originX: number;
        originY: number;
        width: number;
        height: number;
      };
      categories?: Array<{ score?: number }>;
    }>;
  };
};

let detectorPromise: Promise<FaceDetectorInstance> | null = null;
let cachedModelBytes: Uint8Array | null = null;

async function fetchModelWithProgress(
  onProgress?: (percent: number) => void
): Promise<Uint8Array> {
  if (cachedModelBytes) {
    onProgress?.(85);
    return cachedModelBytes;
  }

  // 브라우저 Cache API에 저장된 모델 우선 재사용
  if (typeof window !== "undefined" && "caches" in window) {
    try {
      const cache = await caches.open(MODEL_CACHE_NAME);
      const cached = await cache.match(BLAZEFACE_MODEL_URL);
      if (cached) {
        const buffer = await cached.arrayBuffer();
        cachedModelBytes = new Uint8Array(buffer);
        onProgress?.(85);
        return cachedModelBytes;
      }
    } catch {
      // 시크릿 모드 등 Cache API 제한 환경에서는 일반 fetch로 폴백
    }
  }

  const response = await fetch(BLAZEFACE_MODEL_URL);
  if (!response.ok) {
    throw new Error(`Model fetch failed (${response.status})`);
  }

  const contentLength = Number(response.headers.get("content-length") || 0);
  const reader = response.body?.getReader();

  let bytes: Uint8Array;
  if (reader && contentLength > 0) {
    const chunks: Uint8Array[] = [];
    let loaded = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        loaded += value.byteLength;
        const pct = Math.min(82, 35 + Math.round((loaded / contentLength) * 47));
        onProgress?.(pct);
      }
    }
    const merged = new Uint8Array(loaded);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    bytes = merged;
  } else {
    const buffer = await response.arrayBuffer();
    bytes = new Uint8Array(buffer);
    onProgress?.(82);
  }

  cachedModelBytes = bytes;

  if (typeof window !== "undefined" && "caches" in window) {
    try {
      const cache = await caches.open(MODEL_CACHE_NAME);
      const cacheCopy = bytes.slice().buffer;
      await cache.put(
        BLAZEFACE_MODEL_URL,
        new Response(cacheCopy, {
          headers: { "Content-Type": "application/octet-stream" },
        })
      );
    } catch {
      // 캐시 저장 실패 무시
    }
  }

  return bytes;
}

/**
 * MediaPipe FaceDetector (Apache 2.0) 동적 로드.
 * - 최초 호출 시에만 동적 임포트하여 기존 페이지 번들 크기 영향 0%.
 * - GPU(WebGL) 우선 시도 후 미지원 환경에서는 CPU WASM으로 자동 폴백.
 */
async function getFaceDetector(
  onProgress?: (percent: number) => void
): Promise<FaceDetectorInstance> {
  if (detectorPromise) {
    onProgress?.(100);
    return detectorPromise;
  }

  detectorPromise = (async () => {
    onProgress?.(12);
    const vision = await import("@mediapipe/tasks-vision");
    onProgress?.(28);

    const [filesetResolver, modelBytes] = await Promise.all([
      vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_ROOT),
      fetchModelWithProgress(onProgress),
    ]);

    onProgress?.(90);

    try {
      const gpuDetector = await vision.FaceDetector.createFromOptions(
        filesetResolver,
        {
          baseOptions: {
            modelAssetBuffer: modelBytes.slice(),
            delegate: "GPU",
          },
          runningMode: "IMAGE",
          minDetectionConfidence: 0.42,
        }
      );
      onProgress?.(100);
      return gpuDetector as unknown as FaceDetectorInstance;
    } catch {
      const cpuDetector = await vision.FaceDetector.createFromOptions(
        filesetResolver,
        {
          baseOptions: {
            modelAssetBuffer: modelBytes.slice(),
            delegate: "CPU",
          },
          runningMode: "IMAGE",
          minDetectionConfidence: 0.42,
        }
      );
      onProgress?.(100);
      return cpuDetector as unknown as FaceDetectorInstance;
    }
  })();

  try {
    return await detectorPromise;
  } catch (error) {
    detectorPromise = null;
    throw error;
  }
}

/**
 * 로드된 이미지에서 모든 얼굴 좌표를 브라우저 로컬로 탐지한다.
 * 고해상도 사진은 탐지 전용 임시 캔버스(최대 1600px)로 축소해 빠르게 추론한 뒤
 * 원본 픽셀 좌표계로 정확히 환산해 반환한다.
 */
export async function detectFacesLocally(
  img: HTMLImageElement,
  onProgress?: (percent: number) => void
): Promise<MaskRegion[]> {
  const detector = await getFaceDetector(onProgress);

  const natW = img.naturalWidth;
  const natH = img.naturalHeight;
  const maxDetectSide = 1600;
  const scale = Math.min(1, maxDetectSide / Math.max(natW, natH));

  let inputSource: HTMLImageElement | HTMLCanvasElement = img;
  if (scale < 1) {
    const tmp = document.createElement("canvas");
    tmp.width = Math.max(1, Math.round(natW * scale));
    tmp.height = Math.max(1, Math.round(natH * scale));
    const tCtx = tmp.getContext("2d");
    if (tCtx) {
      tCtx.drawImage(img, 0, 0, tmp.width, tmp.height);
      inputSource = tmp;
    }
  }

  const result = detector.detect(inputSource);
  const invScale = 1 / scale;

  const faces: MaskRegion[] = [];
  result.detections.forEach((det, index) => {
    const box = det.boundingBox;
    if (!box || box.width <= 0 || box.height <= 0) return;

    const rawX = box.originX * invScale;
    const rawY = box.originY * invScale;
    const rawW = box.width * invScale;
    const rawH = box.height * invScale;

    // 이마·턱·양볼이 자연스럽게 가려지도록 여백 보정
    const padX = rawW * 0.14;
    const padTop = rawH * 0.2;
    const padBottom = rawH * 0.1;

    const x = Math.max(0, Math.round(rawX - padX));
    const y = Math.max(0, Math.round(rawY - padTop));
    const right = Math.min(natW, Math.round(rawX + rawW + padX));
    const bottom = Math.min(natH, Math.round(rawY + rawH + padBottom));

    faces.push({
      id: `face-${index}-${x}-${y}`,
      source: "face",
      x,
      y,
      width: Math.max(1, right - x),
      height: Math.max(1, bottom - y),
      enabled: true,
      score: det.categories?.[0]?.score,
    });
  });

  // 좌 → 우, 상 → 하 순으로 정렬해 사용자 직관성 확보
  faces.sort((a, b) => a.x - b.x || a.y - b.y);
  return faces;
}

/**
 * 지정된 Canvas 위에 원본 이미지와 활성화된 모든 마스킹 영역을 렌더링한다.
 * previewScale < 1이면 미리보기 캔버스, 1이면 원본 해상도 내보내기 캔버스로 동작한다.
 */
export function renderMaskedCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  regions: MaskRegion[],
  style: MaskStyle,
  intensity: number,
  options?: {
    showOverlays?: boolean;
    draftRect?: { x: number; y: number; width: number; height: number } | null;
    locale?: "ko" | "en";
  }
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const targetW = canvas.width;
  const targetH = canvas.height;
  const scaleX = targetW / img.naturalWidth;
  const scaleY = targetH / img.naturalHeight;

  ctx.clearRect(0, 0, targetW, targetH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, targetW, targetH);

  // 강도(10~100)를 현재 캔버스 해상도에 비례해 정규화
  const clampedIntensity = Math.max(10, Math.min(100, intensity));
  const baseSide = Math.max(targetW, targetH);

  for (const region of regions) {
    if (!region.enabled) continue;

    const rx = Math.round(region.x * scaleX);
    const ry = Math.round(region.y * scaleY);
    const rw = Math.max(2, Math.round(region.width * scaleX));
    const rh = Math.max(2, Math.round(region.height * scaleY));

    if (style === "solid") {
      ctx.save();
      ctx.fillStyle = "#0F172A";
      ctx.fillRect(rx, ry, rw, rh);
      ctx.restore();
    } else if (style === "pixelate") {
      // 블록 크기: 이미지 크기와 강도에 비례 (최소 4px)
      const blockSize = Math.max(
        4,
        Math.round((baseSide / 140) * (0.45 + (clampedIntensity / 100) * 1.65))
      );
      const smallW = Math.max(1, Math.ceil(rw / blockSize));
      const smallH = Math.max(1, Math.ceil(rh / blockSize));

      const tmp = document.createElement("canvas");
      tmp.width = smallW;
      tmp.height = smallH;
      const tCtx = tmp.getContext("2d");
      if (tCtx) {
        tCtx.imageSmoothingEnabled = true;
        tCtx.drawImage(
          img,
          region.x,
          region.y,
          region.width,
          region.height,
          0,
          0,
          smallW,
          smallH
        );
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tmp, 0, 0, smallW, smallH, rx, ry, rw, rh);
        ctx.restore();
      }
    } else {
      // Blur 스타일: ctx.filter 지원 브라우저 + 미지원 대비 패딩 클립
      const blurPx = Math.max(
        4,
        Math.round((baseSide / 90) * (0.35 + (clampedIntensity / 100) * 1.4))
      );
      const pad = blurPx * 2;
      const tmp = document.createElement("canvas");
      tmp.width = rw + pad * 2;
      tmp.height = rh + pad * 2;
      const tCtx = tmp.getContext("2d");
      if (tCtx) {
        const srcPadX = pad / scaleX;
        const srcPadY = pad / scaleY;
        const sx = Math.max(0, region.x - srcPadX);
        const sy = Math.max(0, region.y - srcPadY);
        const sw = Math.min(img.naturalWidth - sx, region.width + srcPadX * 2);
        const sh = Math.min(
          img.naturalHeight - sy,
          region.height + srcPadY * 2
        );
        const dx = Math.round((sx - (region.x - srcPadX)) * scaleX);
        const dy = Math.round((sy - (region.y - srcPadY)) * scaleY);
        const dw = Math.max(1, Math.round(sw * scaleX));
        const dh = Math.max(1, Math.round(sh * scaleY));

        if (typeof tCtx.filter === "string") {
          tCtx.filter = `blur(${blurPx}px)`;
          tCtx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
          tCtx.filter = "none";
        } else {
          // Safari 구버전 등 ctx.filter 미지원 시 다운스케일 블러 폴백
          const down = document.createElement("canvas");
          down.width = Math.max(2, Math.round(rw / Math.max(4, blurPx / 2)));
          down.height = Math.max(2, Math.round(rh / Math.max(4, blurPx / 2)));
          const dCtx = down.getContext("2d");
          if (dCtx) {
            dCtx.drawImage(
              img,
              region.x,
              region.y,
              region.width,
              region.height,
              0,
              0,
              down.width,
              down.height
            );
            tCtx.imageSmoothingEnabled = true;
            tCtx.drawImage(down, 0, 0, down.width, down.height, pad, pad, rw, rh);
          }
        }

        ctx.save();
        ctx.beginPath();
        ctx.rect(rx, ry, rw, rh);
        ctx.clip();
        ctx.drawImage(tmp, pad, pad, rw, rh, rx, ry, rw, rh);
        ctx.restore();
      }
    }
  }

  // 편집 미리보기용 가이드 오버레이 (다운로드 파일에는 절대 포함되지 않음)
  if (options?.showOverlays) {
    const isEn = options.locale === "en";
    for (const region of regions) {
      const rx = Math.round(region.x * scaleX);
      const ry = Math.round(region.y * scaleY);
      const rw = Math.max(2, Math.round(region.width * scaleX));
      const rh = Math.max(2, Math.round(region.height * scaleY));

      ctx.save();
      if (
        region.source === "face" ||
        region.source === "ocr-rrn" ||
        region.source === "ocr-phone"
      ) {
        const activeColor =
          region.source === "face"
            ? "#3B6EF6"
            : region.source === "ocr-rrn"
              ? "#E11D48"
              : "#7C3AED";
        ctx.strokeStyle = region.enabled ? activeColor : "#10B981";
        ctx.lineWidth = Math.max(2, Math.round(targetW / 320));
        ctx.setLineDash(region.enabled ? [] : [6, 4]);
        ctx.strokeRect(rx, ry, rw, rh);

        const badgeText = region.enabled
          ? region.source === "face"
            ? isEn
              ? "Face ON"
              : "얼굴 ON"
            : region.source === "ocr-rrn"
              ? isEn
                ? "ID # ON"
                : "주민번호 ON"
              : isEn
                ? "Phone ON"
                : "전화번호 ON"
          : isEn
            ? "Shown"
            : "해제됨";
        const fontSize = Math.max(11, Math.round(targetW / 65));
        ctx.font = `700 ${fontSize}px Pretendard, system-ui, sans-serif`;
        const textW = ctx.measureText(badgeText).width;
        const padH = 6;
        const badgeH = fontSize + 8;
        const badgeY = ry > badgeH + 4 ? ry - badgeH - 3 : ry + 3;
        ctx.fillStyle = region.enabled ? activeColor : "#059669";
        ctx.fillRect(rx, badgeY, textW + padH * 2, badgeH);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(badgeText, rx + padH, badgeY + fontSize + 1);
      } else {
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = Math.max(2, Math.round(targetW / 340));
        ctx.setLineDash([5, 3]);
        ctx.strokeRect(rx, ry, rw, rh);
      }
      ctx.restore();
    }

    if (options.draftRect) {
      const d = options.draftRect;
      const rx = Math.round(d.x * scaleX);
      const ry = Math.round(d.y * scaleY);
      const rw = Math.round(d.width * scaleX);
      const rh = Math.round(d.height * scaleY);
      ctx.save();
      ctx.fillStyle = "rgba(59, 110, 246, 0.18)";
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = "#3B6EF6";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.restore();
    }
  }
}

/**
 * 원본 해상도 그대로 EXIF/GPS 메타데이터가 완전 제거된 새 이미지를 생성한다.
 * HTML5 Canvas 재인코딩을 거치므로 촬영 위치(GPS), 카메라 모델, 촬영 시각 등
 * 모든 EXIF 메타데이터가 100% 삭제된다.
 */
export async function exportCleanMaskedImage(
  img: HTMLImageElement,
  regions: MaskRegion[],
  style: MaskStyle,
  intensity: number,
  format: "jpeg" | "png"
): Promise<{ blob: Blob; filename: string; width: number; height: number }> {
  const outCanvas = document.createElement("canvas");
  outCanvas.width = img.naturalWidth;
  outCanvas.height = img.naturalHeight;

  renderMaskedCanvas(outCanvas, img, regions, style, intensity, {
    showOverlays: false,
  });

  const mime = format === "png" ? "image/png" : "image/jpeg";
  const quality = format === "png" ? undefined : 0.94;

  const blob = await new Promise<Blob>((resolve, reject) => {
    outCanvas.toBlob(
      (b) => {
        if (!b) {
          reject(new Error("이미지 생성에 실패했습니다."));
          return;
        }
        resolve(b);
      },
      mime,
      quality
    );
  });

  const ext = format === "png" ? "png" : "jpg";
  const filename = `fitmypix_privacy_clean.${ext}`;

  return {
    blob,
    filename,
    width: outCanvas.width,
    height: outCanvas.height,
  };
}
