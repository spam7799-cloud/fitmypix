import messages from "@/data/messages.ko.json";
import type {
  CropAreaPixels,
  ImageProcessOptions,
  ImageProcessResult,
} from "@/lib/types";

const MIN_JPEG_QUALITY = 0.1;
const MAX_JPEG_QUALITY = 0.96;
const BINARY_SEARCH_ITERATIONS = 9;
const FALLBACK_SCALE_FACTOR = 0.85;
const MAX_FALLBACK_STEPS = 6;
const MIN_FALLBACK_SIDE_PX = 160;
const JFIF_SAFETY_MARGIN_BYTES = 128;

export function isHeicFile(file: File): boolean {
  const mime = (file.type || "").toLowerCase();
  if (
    mime === "image/heic" ||
    mime === "image/heif" ||
    mime === "image/heic-sequence" ||
    mime === "image/heif-sequence"
  ) {
    return true;
  }
  return /\.(heic|heif)$/i.test(file.name);
}

export function isSupportedImageFile(file: File): boolean {
  if (isHeicFile(file)) {
    return true;
  }
  const mime = (file.type || "").toLowerCase();
  if (mime.startsWith("image/")) {
    return true;
  }
  return /\.(jpe?g|png|webp|bmp|gif)$/i.test(file.name);
}

/**
 * 아이폰 HEIC/HEIF 파일일 때만 `heic2any`를 동적 임포트하여 JPG Blob으로 변환한다.
 * 초기 번들에 heic2any가 포함되지 않도록 반드시 이 함수 내부에서만 import한다.
 */
export async function convertHeicIfNeeded(
  file: File
): Promise<{ blob: Blob; wasHeic: boolean }> {
  if (!isHeicFile(file)) {
    return { blob: file, wasHeic: false };
  }

  try {
    const heic2anyModule = await import("heic2any");
    const heic2any = heic2anyModule.default;
    const converted = await heic2any({
      blob: file,
      toType: "image/jpeg",
      quality: 0.95,
    });
    const outputBlob = Array.isArray(converted) ? converted[0] : converted;
    if (!outputBlob) {
      throw new Error("Empty HEIC conversion result");
    }
    return { blob: outputBlob, wasHeic: true };
  } catch (error) {
    throw new Error(messages.wizard.errors.heicFailed, { cause: error });
  }
}

export function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.decoding = "async";

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };

    img.onerror = (error) => {
      URL.revokeObjectURL(url);
      reject(new Error(messages.wizard.errors.decodeFailed, { cause: error }));
    };

    img.src = url;
  });
}

export interface PreparedPreview {
  sourceBlob: Blob;
  previewUrl: string;
  naturalWidth: number;
  naturalHeight: number;
  wasHeic: boolean;
}

/**
 * 업로드 직후 크롭 화면에 표시할 미리보기 URL과 원본 디코딩 정보를 준비한다.
 * 사용이 끝나면 호출 측에서 `URL.revokeObjectURL(previewUrl)`로 해제해야 한다.
 */
export async function prepareImagePreview(file: File): Promise<PreparedPreview> {
  if (!isSupportedImageFile(file)) {
    throw new Error(messages.wizard.errors.invalidFile);
  }

  const { blob: sourceBlob, wasHeic } = await convertHeicIfNeeded(file);
  const img = await loadImageFromBlob(sourceBlob);
  const previewUrl = URL.createObjectURL(sourceBlob);

  return {
    sourceBlob,
    previewUrl,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
    wasHeic,
  };
}

export function resolveOutputDimensions(
  sourceWidth: number,
  sourceHeight: number,
  options: Pick<
    ImageProcessOptions,
    "targetWidth" | "targetHeight" | "maxDimension"
  >
): { width: number; height: number } {
  const { targetWidth, targetHeight, maxDimension } = options;

  if (targetWidth && targetHeight) {
    return {
      width: Math.max(1, Math.round(targetWidth)),
      height: Math.max(1, Math.round(targetHeight)),
    };
  }

  if (targetWidth && !targetHeight) {
    const ratio = sourceHeight / sourceWidth;
    return {
      width: Math.max(1, Math.round(targetWidth)),
      height: Math.max(1, Math.round(targetWidth * ratio)),
    };
  }

  if (!targetWidth && targetHeight) {
    const ratio = sourceWidth / sourceHeight;
    return {
      width: Math.max(1, Math.round(targetHeight * ratio)),
      height: Math.max(1, Math.round(targetHeight)),
    };
  }

  if (maxDimension && maxDimension > 0) {
    const longest = Math.max(sourceWidth, sourceHeight);
    if (longest > maxDimension) {
      const scale = maxDimension / longest;
      return {
        width: Math.max(1, Math.round(sourceWidth * scale)),
        height: Math.max(1, Math.round(sourceHeight * scale)),
      };
    }
  }

  return {
    width: Math.max(1, Math.round(sourceWidth)),
    height: Math.max(1, Math.round(sourceHeight)),
  };
}

function renderToCanvas(
  img: HTMLImageElement,
  outputWidth: number,
  outputHeight: number,
  cropArea?: CropAreaPixels | null
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(outputWidth));
  canvas.height = Math.max(1, Math.round(outputHeight));

  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    throw new Error("브라우저 Canvas 2D 컨텍스트를 초기화할 수 없어요.");
  }

  // 투명 PNG 입력 시 검은 배경이 되지 않도록 흰색으로 먼저 채운다.
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  if (cropArea) {
    const sx = Math.max(0, Math.round(cropArea.x));
    const sy = Math.max(0, Math.round(cropArea.y));
    const sw = Math.max(1, Math.min(img.naturalWidth - sx, Math.round(cropArea.width)));
    const sh = Math.max(1, Math.min(img.naturalHeight - sy, Math.round(cropArea.height)));
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  } else {
    ctx.drawImage(
      img,
      0,
      0,
      img.naturalWidth,
      img.naturalHeight,
      0,
      0,
      canvas.width,
      canvas.height
    );
  }

  return canvas;
}

function canvasToJpegBlob(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("JPG 이미지 생성에 실패했어요."));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      quality
    );
  });
}

/**
 * JPEG 바이너리의 JFIF APP0 세그먼트를 수정(또는 삽입)하여 DPI 메타데이터를 기록한다.
 * ITU-T T.871 (JFIF 1.01): density units = 1 (pixels/inch), X/Y density = uint16 big-endian.
 */
export function patchJpegDpiBytes(
  sourceBytes: Uint8Array,
  dpi: number
): Uint8Array {
  if (
    sourceBytes.length < 4 ||
    sourceBytes[0] !== 0xff ||
    sourceBytes[1] !== 0xd8
  ) {
    return sourceBytes;
  }

  const clampedDpi = Math.max(1, Math.min(65535, Math.round(dpi)));
  const dpiHi = (clampedDpi >> 8) & 0xff;
  const dpiLo = clampedDpi & 0xff;

  const bytes = new Uint8Array(sourceBytes);
  let offset = 2;

  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) {
      break;
    }

    while (offset < bytes.length && bytes[offset] === 0xff) {
      offset += 1;
    }
    if (offset >= bytes.length) {
      break;
    }

    const marker = bytes[offset];
    offset += 1;

    // SOS (Start of Scan) 또는 EOI 도달 시 메타데이터 영역 종료
    if (marker === 0xda || marker === 0xd9) {
      break;
    }

    // 길이가 없는 단독 마커
    if ((marker >= 0xd0 && marker <= 0xd8) || marker === 0x01) {
      continue;
    }

    if (offset + 2 > bytes.length) {
      break;
    }

    const segLen = (bytes[offset] << 8) | bytes[offset + 1];
    if (segLen < 2 || offset + segLen > bytes.length) {
      break;
    }

    // APP0 (0xE0) + "JFIF\0" 시그니처 확인
    const isJfif =
      marker === 0xe0 &&
      segLen >= 16 &&
      bytes[offset + 2] === 0x4a && // 'J'
      bytes[offset + 3] === 0x46 && // 'F'
      bytes[offset + 4] === 0x49 && // 'I'
      bytes[offset + 5] === 0x46 && // 'F'
      bytes[offset + 6] === 0x00; // '\0'

    if (isJfif) {
      bytes[offset + 9] = 0x01; // units: pixels per inch
      bytes[offset + 10] = dpiHi; // Xdensity hi
      bytes[offset + 11] = dpiLo; // Xdensity lo
      bytes[offset + 12] = dpiHi; // Ydensity hi
      bytes[offset + 13] = dpiLo; // Ydensity lo
      return bytes;
    }

    offset += segLen;
  }

  // 기존 JFIF APP0 세그먼트가 없는 경우 SOI(FF D8) 직후에 18바이트 JFIF 헤더 삽입
  const app0Segment = new Uint8Array([
    0xff,
    0xe0, // APP0 marker
    0x00,
    0x10, // length = 16
    0x4a,
    0x46,
    0x49,
    0x46,
    0x00, // "JFIF\0"
    0x01,
    0x01, // version 1.01
    0x01, // units = pixels per inch
    dpiHi,
    dpiLo, // Xdensity
    dpiHi,
    dpiLo, // Ydensity
    0x00,
    0x00, // thumbnail 0x0
  ]);

  const merged = new Uint8Array(bytes.length + app0Segment.length);
  merged.set(bytes.subarray(0, 2), 0);
  merged.set(app0Segment, 2);
  merged.set(bytes.subarray(2), 2 + app0Segment.length);
  return merged;
}

export async function patchJpegDpi(blob: Blob, dpi: number): Promise<Blob> {
  const buffer = await blob.arrayBuffer();
  const patched = patchJpegDpiBytes(new Uint8Array(buffer), dpi);
  return new Blob([patched.buffer as ArrayBuffer], { type: "image/jpeg" });
}

interface CompressionAttempt {
  blob: Blob;
  quality: number;
  metMax: boolean;
  metMin: boolean;
}

async function compressCanvasBinarySearch(
  canvas: HTMLCanvasElement,
  minBytes: number,
  maxBytes: number | null
): Promise<CompressionAttempt> {
  // 용량 상한이 없는 경우 고화질로 바로 출력
  if (maxBytes === null) {
    const blob = await canvasToJpegBlob(canvas, 0.92);
    return {
      blob,
      quality: 0.92,
      metMax: true,
      metMin: blob.size >= minBytes,
    };
  }

  const effectiveMax = Math.max(1024, maxBytes - JFIF_SAFETY_MARGIN_BYTES);

  // 1단계: 최고 화질 시도 (이미 목표 범위 안이면 즉시 반환)
  const highBlob = await canvasToJpegBlob(canvas, MAX_JPEG_QUALITY);
  if (highBlob.size <= effectiveMax) {
    if (highBlob.size >= minBytes) {
      return {
        blob: highBlob,
        quality: MAX_JPEG_QUALITY,
        metMax: true,
        metMin: true,
      };
    }

    // 최소 용량(minKB) 하한선 미달 시 quality=1.0으로 최대화 시도
    const maxQualityBlob = await canvasToJpegBlob(canvas, 1.0);
    if (maxQualityBlob.size <= effectiveMax) {
      return {
        blob: maxQualityBlob,
        quality: 1.0,
        metMax: true,
        metMin: maxQualityBlob.size >= minBytes,
      };
    }

    // quality=0.96은 minBytes 미만이고 quality=1.0은 effectiveMax 초과인 경계 구간([0.96, 1.0]) 이진 탐색
    let upperLow = MAX_JPEG_QUALITY;
    let upperHigh = 1.0;
    let upperBestBlob = highBlob;
    let upperBestQuality = MAX_JPEG_QUALITY;

    for (let i = 0; i < BINARY_SEARCH_ITERATIONS; i += 1) {
      const mid = (upperLow + upperHigh) / 2;
      const candidate = await canvasToJpegBlob(canvas, mid);
      if (candidate.size <= effectiveMax) {
        upperBestBlob = candidate;
        upperBestQuality = mid;
        upperLow = mid;
      } else {
        upperHigh = mid;
      }
    }

    return {
      blob: upperBestBlob,
      quality: Number(upperBestQuality.toFixed(4)),
      metMax: true,
      metMin: upperBestBlob.size >= minBytes,
    };
  }

  // 2단계: 최저 화질(0.1) 확인 — 이마저 초과하면 해상도 축소 또는 안내 대상
  const minBlob = await canvasToJpegBlob(canvas, MIN_JPEG_QUALITY);
  if (minBlob.size > effectiveMax) {
    return {
      blob: minBlob,
      quality: MIN_JPEG_QUALITY,
      metMax: false,
      metMin: minBlob.size >= minBytes,
    };
  }

  // 3단계: [0.1, 0.96] 구간 이진 탐색으로 maxBytes 이하 최고 화질 탐색
  let low = MIN_JPEG_QUALITY;
  let high = MAX_JPEG_QUALITY;
  let bestBlob = minBlob;
  let bestQuality = MIN_JPEG_QUALITY;

  for (let i = 0; i < BINARY_SEARCH_ITERATIONS; i += 1) {
    const mid = (low + high) / 2;
    const candidate = await canvasToJpegBlob(canvas, mid);

    if (candidate.size <= effectiveMax) {
      bestBlob = candidate;
      bestQuality = mid;
      low = mid;
    } else {
      high = mid;
    }
  }

  return {
    blob: bestBlob,
    quality: Number(bestQuality.toFixed(3)),
    metMax: true,
    metMin: bestBlob.size >= minBytes,
  };
}

/**
 * 한글/특수문자를 제거하고 제출처 규격에 안전한 영문 기본 파일명을 생성한다.
 * 예: `fitmypix_gov24_passport.jpg`, `fitmypix_insurance_receipt_01.jpg`
 */
export function buildNormalizedFilename(
  slug: string,
  batchIndex?: number
): string {
  const safeSlug =
    slug
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "_")
      .replace(/-/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_+|_+$/g, "") || "photo";

  if (typeof batchIndex === "number" && batchIndex > 0) {
    const suffix = String(batchIndex).padStart(2, "0");
    return `fitmypix_${safeSlug}_${suffix}.jpg`;
  }

  return `fitmypix_${safeSlug}.jpg`;
}

/**
 * 메인 이미지 처리 파이프라인:
 * 1) HEIC 동적 변환 (필요 시)
 * 2) Canvas 크롭·리사이즈 (투명 배경 흰색 채움)
 * 3) 이진 탐색 기반 minKB~maxKB 자동 JPG 압축 (+ 필요 시 해상도 단계 축소)
 * 4) JFIF 300DPI 헤더 패치 및 영문 파일명 정규화
 */
export async function processImage(
  input: File | Blob,
  options: ImageProcessOptions
): Promise<ImageProcessResult> {
  const originalSizeBytes = input.size;
  let sourceBlob: Blob = input;
  let wasHeic = false;

  if (input instanceof File) {
    if (!isSupportedImageFile(input)) {
      throw new Error(messages.wizard.errors.invalidFile);
    }
    const heicResult = await convertHeicIfNeeded(input);
    sourceBlob = heicResult.blob;
    wasHeic = heicResult.wasHeic;
  }

  const img = await loadImageFromBlob(sourceBlob);
  const srcWidth = options.cropArea ? options.cropArea.width : img.naturalWidth;
  const srcHeight = options.cropArea
    ? options.cropArea.height
    : img.naturalHeight;

  const initialDims = resolveOutputDimensions(srcWidth, srcHeight, options);
  let currentWidth = initialDims.width;
  let currentHeight = initialDims.height;

  // 공공 포털의 1000바이트 기준/1024바이트 기준 차이를 모두 안전하게 통과하도록 설정
  const maxBytes =
    options.maxKB && options.maxKB > 0
      ? Math.floor(options.maxKB * 1000)
      : null;
  let minBytes =
    options.minKB && options.minKB > 0 ? Math.ceil(options.minKB * 1024) : 0;
  if (maxBytes !== null && minBytes >= maxBytes) {
    minBytes = Math.floor((options.minKB ?? 0) * 1000);
  }

  const allowFallback =
    options.allowDimensionFallback ??
    !(options.targetWidth && options.targetHeight);

  let canvas = renderToCanvas(
    img,
    currentWidth,
    currentHeight,
    options.cropArea
  );
  let attempt = await compressCanvasBinarySearch(canvas, minBytes, maxBytes);
  let wasDimensionScaledDown = false;

  // 품질 0.1에서도 목표 maxKB를 초과하면 허용된 모드에서 해상도를 단계적으로 축소
  if (!attempt.metMax && allowFallback && maxBytes !== null) {
    for (let step = 0; step < MAX_FALLBACK_STEPS; step += 1) {
      const nextWidth = Math.max(
        MIN_FALLBACK_SIDE_PX,
        Math.round(currentWidth * FALLBACK_SCALE_FACTOR)
      );
      const nextHeight = Math.max(
        MIN_FALLBACK_SIDE_PX,
        Math.round(currentHeight * FALLBACK_SCALE_FACTOR)
      );

      if (nextWidth === currentWidth && nextHeight === currentHeight) {
        break;
      }

      currentWidth = nextWidth;
      currentHeight = nextHeight;
      wasDimensionScaledDown = true;

      canvas = renderToCanvas(
        img,
        currentWidth,
        currentHeight,
        options.cropArea
      );
      attempt = await compressCanvasBinarySearch(canvas, minBytes, maxBytes);
      if (attempt.metMax) {
        break;
      }
    }
  }

  const targetDpi = options.dpi ?? 300;
  const patchedBlob = await patchJpegDpi(attempt.blob, targetDpi);

  const finalMetMax = maxBytes === null || patchedBlob.size <= maxBytes;
  const finalMetMin = patchedBlob.size >= minBytes;
  const metSizeConstraint = finalMetMax && finalMetMin;

  let notice: string | undefined;
  if (!finalMetMax) {
    notice = messages.wizard.errors.overMaxKbFixed;
  } else if (!finalMetMin) {
    notice = messages.wizard.errors.belowMinKb;
  } else if (wasDimensionScaledDown) {
    notice = messages.wizard.errors.scaledDownNotice;
  }

  const filename = buildNormalizedFilename(options.slug, options.batchIndex);
  const objectUrl = URL.createObjectURL(patchedBlob);

  return {
    blob: patchedBlob,
    objectUrl,
    filename,
    width: currentWidth,
    height: currentHeight,
    sizeBytes: patchedBlob.size,
    sizeKB: Number((patchedBlob.size / 1024).toFixed(1)),
    originalSizeKB: Number((originalSizeBytes / 1024).toFixed(1)),
    quality: attempt.quality,
    dpi: targetDpi,
    wasHeic,
    metSizeConstraint,
    wasDimensionScaledDown,
    notice,
  };
}

/**
 * 다중 일괄 압축 결과를 ZIP 파일 Blob으로 묶어 반환한다.
 * `jszip`도 일괄 저장 시점에만 동적 임포트하여 초기 페이지 로딩을 가볍게 유지한다.
 */
export async function createBatchZip(
  items: Pick<ImageProcessResult, "filename" | "blob">[],
  zipSlug: string
): Promise<{ blob: Blob; filename: string }> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();

  items.forEach((item) => {
    zip.file(item.filename, item.blob);
  });

  const blob = await zip.generateAsync({ type: "blob" });
  const safeSlug =
    zipSlug
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "_")
      .replace(/-/g, "_")
      .replace(/^_+|_+$/g, "") || "photos";

  return {
    blob,
    filename: `fitmypix_${safeSlug}_all.zip`,
  };
}

export function triggerBrowserDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
