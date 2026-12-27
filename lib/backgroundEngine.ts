// FitMyPix Shared Local AI Portrait Background Engine
// Reuses MODNet FP16 ONNX (Apache 2.0) via /workers/modnet-worker.js (onnxruntime-web MIT)
// Zero server uploads — zero COOP/COEP headers required.

export interface AlphaMatteResult {
  matte: Float32Array;
  width: number;
  height: number;
}

export type BackgroundFillMode =
  | { kind: "transparent" }
  | { kind: "solid"; hex: string }
  | { kind: "gradient"; from: string; to: string; angleDeg?: number }
  | { kind: "blur"; blurPx: number }
  | { kind: "image"; image: HTMLImageElement };

export interface SolidBgSwatch {
  id: string;
  hex: string;
  ko: string;
  en: string;
}

export const SOLID_BG_SWATCHES: SolidBgSwatch[] = [
  { id: "white", hex: "#FFFFFF", ko: "순백색", en: "White" },
  { id: "sky", hex: "#E8F4FA", ko: "연하늘", en: "Light Blue" },
  { id: "gray", hex: "#F2F2F2", ko: "연회색", en: "Light Gray" },
  { id: "cream", hex: "#FEF3C7", ko: "크림", en: "Warm Cream" },
  { id: "midnight", hex: "#0F172A", ko: "미드나잇", en: "Midnight" },
  { id: "navy", hex: "#1E3A8A", ko: "네이비", en: "Studio Navy" },
];

export interface GradientBgPreset {
  id: string;
  from: string;
  to: string;
  angleDeg: number;
  ko: string;
  en: string;
}

export const GRADIENT_BG_PRESETS: GradientBgPreset[] = [
  {
    id: "studio-blue",
    from: "#DCEBFF",
    to: "#93C5FD",
    angleDeg: 135,
    ko: "스튜디오 블루",
    en: "Studio Blue",
  },
  {
    id: "soft-lavender",
    from: "#F3E8FF",
    to: "#C7D2FE",
    angleDeg: 135,
    ko: "소프트 라벤더",
    en: "Soft Lavender",
  },
  {
    id: "warm-cream",
    from: "#FFFBEB",
    to: "#FDE68A",
    angleDeg: 135,
    ko: "웜 크림",
    en: "Warm Cream",
  },
  {
    id: "midnight-dark",
    from: "#1E1B4B",
    to: "#0F172A",
    angleDeg: 135,
    ko: "미드나잇 다크",
    en: "Midnight Dark",
  },
];

const MODNET_INPUT_SIZE = 512;

let sharedModnetWorker: Worker | null = null;
let requestCounter = 0;

export function getSharedModnetWorker(): Worker {
  if (!sharedModnetWorker) {
    sharedModnetWorker = new Worker("/workers/modnet-worker.js");
  }
  return sharedModnetWorker;
}

/**
 * 고해상도 원본 이미지를 메모리 안전 범위(기본 maxSide 2048px)의 작업용 Canvas로 렌더링한다.
 */
export function renderImageToWorkingCanvas(
  img: HTMLImageElement,
  maxSide = 2048
): HTMLCanvasElement {
  const natW = img.naturalWidth;
  const natH = img.naturalHeight;
  const longest = Math.max(natW, natH);
  const scale = longest > maxSide ? maxSide / longest : 1;
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, w, h);
  }
  return canvas;
}

interface PaddingMeta {
  padded: boolean;
  padX: number;
  padY: number;
  activeW: number;
  activeH: number;
}

/**
 * MODNet 512×512 입력 전처리:
 * - 비율이 [0.7, 1.45] 범위면 직접 512×512로 리사이즈
 * - 극단적인 가로/세로 비율이면 비율을 유지해 중앙에 배치하고 가장자리 1px 스트립으로 패딩(edge-clamped padding)
 */
function prepareModnetInputCanvas(sourceCanvas: HTMLCanvasElement): {
  canvas: HTMLCanvasElement;
  meta: PaddingMeta;
} {
  const srcW = Math.max(1, sourceCanvas.width);
  const srcH = Math.max(1, sourceCanvas.height);
  const ratio = srcW / srcH;

  const inputCanvas = document.createElement("canvas");
  inputCanvas.width = MODNET_INPUT_SIZE;
  inputCanvas.height = MODNET_INPUT_SIZE;
  const ctx = inputCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Canvas context unavailable.");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  if (ratio >= 0.7 && ratio <= 1.45) {
    ctx.drawImage(sourceCanvas, 0, 0, MODNET_INPUT_SIZE, MODNET_INPUT_SIZE);
    return {
      canvas: inputCanvas,
      meta: {
        padded: false,
        padX: 0,
        padY: 0,
        activeW: MODNET_INPUT_SIZE,
        activeH: MODNET_INPUT_SIZE,
      },
    };
  }

  let activeW = MODNET_INPUT_SIZE;
  let activeH = MODNET_INPUT_SIZE;
  if (ratio > 1) {
    activeH = Math.max(1, Math.round(MODNET_INPUT_SIZE / ratio));
  } else {
    activeW = Math.max(1, Math.round(MODNET_INPUT_SIZE * ratio));
  }

  const padX = Math.floor((MODNET_INPUT_SIZE - activeW) / 2);
  const padY = Math.floor((MODNET_INPUT_SIZE - activeH) / 2);
  const rightX = padX + activeW;
  const bottomY = padY + activeH;
  const rightPadW = MODNET_INPUT_SIZE - rightX;
  const bottomPadH = MODNET_INPUT_SIZE - bottomY;

  // 가장자리 1px 스트립 늘림(edge-clamped padding)으로 자연스러운 배경 경계 유지
  if (padY > 0) {
    ctx.drawImage(sourceCanvas, 0, 0, srcW, 1, padX, 0, activeW, padY);
  }
  if (bottomPadH > 0) {
    ctx.drawImage(
      sourceCanvas,
      0,
      srcH - 1,
      srcW,
      1,
      padX,
      bottomY,
      activeW,
      bottomPadH
    );
  }
  if (padX > 0) {
    ctx.drawImage(sourceCanvas, 0, 0, 1, srcH, 0, padY, padX, activeH);
  }
  if (rightPadW > 0) {
    ctx.drawImage(
      sourceCanvas,
      srcW - 1,
      0,
      1,
      srcH,
      rightX,
      padY,
      rightPadW,
      activeH
    );
  }

  // 모서리 4곳 채움
  if (padX > 0 && padY > 0) {
    ctx.drawImage(sourceCanvas, 0, 0, 1, 1, 0, 0, padX, padY);
  }
  if (rightPadW > 0 && padY > 0) {
    ctx.drawImage(sourceCanvas, srcW - 1, 0, 1, 1, rightX, 0, rightPadW, padY);
  }
  if (padX > 0 && bottomPadH > 0) {
    ctx.drawImage(sourceCanvas, 0, srcH - 1, 1, 1, 0, bottomY, padX, bottomPadH);
  }
  if (rightPadW > 0 && bottomPadH > 0) {
    ctx.drawImage(
      sourceCanvas,
      srcW - 1,
      srcH - 1,
      1,
      1,
      rightX,
      bottomY,
      rightPadW,
      bottomPadH
    );
  }

  ctx.drawImage(sourceCanvas, padX, padY, activeW, activeH);

  return {
    canvas: inputCanvas,
    meta: { padded: true, padX, padY, activeW, activeH },
  };
}

/**
 * MODNet FP16 ONNX (Apache 2.0) 공유 Web Worker를 호출해
 * 입력 Canvas 비율에 맞는 Alpha Matte(Float32Array, 0..1)를 비동기 추론한다.
 */
export async function inferPortraitMatte(
  sourceCanvas: HTMLCanvasElement,
  onProgress?: (percent: number, stage: string) => void
): Promise<AlphaMatteResult> {
  const { canvas: inputCanvas, meta } = prepareModnetInputCanvas(sourceCanvas);
  const ctx = inputCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Canvas context unavailable.");
  }

  const imageData = ctx.getImageData(
    0,
    0,
    MODNET_INPUT_SIZE,
    MODNET_INPUT_SIZE
  );
  const rgbaCopy = new Uint8ClampedArray(imageData.data);

  const worker = getSharedModnetWorker();
  const reqId = ++requestCounter;

  const rawResult = await new Promise<AlphaMatteResult>((resolve, reject) => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data) return;

      if (data.type === "progress") {
        onProgress?.(data.percent, data.stage || "loading");
        return;
      }

      if (data.id !== reqId) return;

      worker.removeEventListener("message", handleMessage);
      worker.removeEventListener("error", handleError);

      if (data.type === "result") {
        resolve({
          matte: new Float32Array(data.matteBuffer),
          width: data.width,
          height: data.height,
        });
      } else {
        reject(new Error(data.message || "MODNet inference failed."));
      }
    };

    const handleError = (err: ErrorEvent) => {
      worker.removeEventListener("message", handleMessage);
      worker.removeEventListener("error", handleError);
      reject(new Error(err.message || "MODNet worker error."));
    };

    worker.addEventListener("message", handleMessage);
    worker.addEventListener("error", handleError);

    worker.postMessage(
      {
        type: "infer",
        id: reqId,
        rgbaBuffer: rgbaCopy.buffer,
        width: MODNET_INPUT_SIZE,
        height: MODNET_INPUT_SIZE,
      },
      [rgbaCopy.buffer]
    );
  });

  if (!meta.padded) {
    return rawResult;
  }

  // 패딩 영역을 잘라내 실제 사진 영역의 알파 매트만 반환
  const croppedMatte = new Float32Array(meta.activeW * meta.activeH);
  for (let y = 0; y < meta.activeH; y += 1) {
    const srcOffset = (meta.padY + y) * rawResult.width + meta.padX;
    const dstOffset = y * meta.activeW;
    croppedMatte.set(
      rawResult.matte.subarray(srcOffset, srcOffset + meta.activeW),
      dstOffset
    );
  }

  return {
    matte: croppedMatte,
    width: meta.activeW,
    height: meta.activeH,
  };
}

function parseHexColor(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  const safe = clean.length >= 6 ? clean : "FFFFFF";
  return [
    parseInt(safe.slice(0, 2), 16) || 0,
    parseInt(safe.slice(2, 4), 16) || 0,
    parseInt(safe.slice(4, 6), 16) || 0,
  ];
}

function drawBackgroundLayer(
  sourceCanvas: HTMLCanvasElement,
  fill: Exclude<BackgroundFillMode, { kind: "transparent" } | { kind: "solid" }>,
  w: number,
  h: number
): Uint8ClampedArray | null {
  const bgCanvas = document.createElement("canvas");
  bgCanvas.width = w;
  bgCanvas.height = h;
  const ctx = bgCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  if (fill.kind === "gradient") {
    const rad = (((fill.angleDeg ?? 135) - 90) * Math.PI) / 180;
    const dx = Math.cos(rad) * (w / 2);
    const dy = Math.sin(rad) * (h / 2);
    const grad = ctx.createLinearGradient(
      w / 2 - dx,
      h / 2 - dy,
      w / 2 + dx,
      h / 2 + dy
    );
    grad.addColorStop(0, fill.from);
    grad.addColorStop(1, fill.to);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (fill.kind === "blur") {
    const blurPx = Math.max(2, Math.min(40, Math.round(fill.blurPx)));
    // 1.06배 확대하여 블러 필터 적용 시 가장자리가 투명해지는 현상 방지
    const scale = 1.06;
    const dw = w * scale;
    const dh = h * scale;
    const ox = (w - dw) / 2;
    const oy = (h - dh) / 2;
    ctx.filter = `blur(${blurPx}px)`;
    ctx.drawImage(sourceCanvas, ox, oy, dw, dh);
    ctx.filter = "none";
  } else if (fill.kind === "image") {
    const img = fill.image;
    const imgW = img.naturalWidth || w;
    const imgH = img.naturalHeight || h;
    const srcRatio = imgW / imgH;
    const dstRatio = w / h;
    let drawW = w;
    let drawH = h;
    let ox = 0;
    let oy = 0;
    if (srcRatio > dstRatio) {
      drawH = h;
      drawW = h * srcRatio;
      ox = (w - drawW) / 2;
    } else {
      drawW = w;
      drawH = w / srcRatio;
      oy = (h - drawH) / 2;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, ox, oy, drawW, drawH);
  }

  return ctx.getImageData(0, 0, w, h).data;
}

/**
 * MODNet 알파 매트를 원본 Canvas에 적용해 투명/단색/그라데이션/블러/배경 이미지로 합성한다.
 */
export function compositeBackground(
  sourceCanvas: HTMLCanvasElement,
  matteData: AlphaMatteResult,
  fill: BackgroundFillMode,
  edgeThreshold: number,
  edgeSoftness: number
): HTMLCanvasElement {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;

  // 1) Float matte → grayscale canvas → target w×h로 고품질 리샘플
  const matteCanvas = document.createElement("canvas");
  matteCanvas.width = matteData.width;
  matteCanvas.height = matteData.height;
  const mCtx = matteCanvas.getContext("2d");
  if (mCtx) {
    const mImg = mCtx.createImageData(matteData.width, matteData.height);
    const md = mImg.data;
    for (let i = 0; i < matteData.matte.length; i += 1) {
      const v = Math.max(0, Math.min(255, Math.round(matteData.matte[i] * 255)));
      const p = i * 4;
      md[p] = v;
      md[p + 1] = v;
      md[p + 2] = v;
      md[p + 3] = 255;
    }
    mCtx.putImageData(mImg, 0, 0);
  }

  const scaledMatteCanvas = document.createElement("canvas");
  scaledMatteCanvas.width = w;
  scaledMatteCanvas.height = h;
  const smCtx = scaledMatteCanvas.getContext("2d", {
    willReadFrequently: true,
  });
  if (smCtx) {
    smCtx.imageSmoothingEnabled = true;
    smCtx.imageSmoothingQuality = "high";
    smCtx.drawImage(matteCanvas, 0, 0, w, h);
  }

  const srcCtx = sourceCanvas.getContext("2d", { willReadFrequently: true });
  const outCanvas = document.createElement("canvas");
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext("2d");

  if (!srcCtx || !smCtx || !outCtx) {
    return sourceCanvas;
  }

  const srcPixels = srcCtx.getImageData(0, 0, w, h).data;
  const mattePixels = smCtx.getImageData(0, 0, w, h).data;
  const outImg = outCtx.createImageData(w, h);
  const outPixels = outImg.data;

  const center =
    0.2 + (Math.max(0, Math.min(100, edgeThreshold)) / 100) * 0.45;
  const halfWidth =
    0.04 + (Math.max(0, Math.min(100, edgeSoftness)) / 100) * 0.34;
  const low = Math.max(0.01, center - halfWidth);
  const high = Math.min(0.99, center + halfWidth);
  const invRange = 1 / Math.max(0.01, high - low);

  if (fill.kind === "transparent") {
    for (let i = 0; i < srcPixels.length; i += 4) {
      const rawAlpha = mattePixels[i] / 255;
      const t = (rawAlpha - low) * invRange;
      outPixels[i] = srcPixels[i];
      outPixels[i + 1] = srcPixels[i + 1];
      outPixels[i + 2] = srcPixels[i + 2];
      if (t <= 0) {
        outPixels[i + 3] = 0;
      } else if (t >= 1) {
        outPixels[i + 3] = 255;
      } else {
        const alpha = t * t * (3 - 2 * t);
        outPixels[i + 3] = Math.round(alpha * 255);
      }
    }
    outCtx.putImageData(outImg, 0, 0);
    return outCanvas;
  }

  if (fill.kind === "solid") {
    const [bgR, bgG, bgB] = parseHexColor(fill.hex);
    for (let i = 0; i < srcPixels.length; i += 4) {
      const rawAlpha = mattePixels[i] / 255;
      const t = (rawAlpha - low) * invRange;
      if (t <= 0) {
        outPixels[i] = bgR;
        outPixels[i + 1] = bgG;
        outPixels[i + 2] = bgB;
        outPixels[i + 3] = 255;
        continue;
      }
      if (t >= 1) {
        outPixels[i] = srcPixels[i];
        outPixels[i + 1] = srcPixels[i + 1];
        outPixels[i + 2] = srcPixels[i + 2];
        outPixels[i + 3] = 255;
        continue;
      }
      const alpha = t * t * (3 - 2 * t);
      const invA = 1 - alpha;
      outPixels[i] = Math.round(srcPixels[i] * alpha + bgR * invA);
      outPixels[i + 1] = Math.round(srcPixels[i + 1] * alpha + bgG * invA);
      outPixels[i + 2] = Math.round(srcPixels[i + 2] * alpha + bgB * invA);
      outPixels[i + 3] = 255;
    }
    outCtx.putImageData(outImg, 0, 0);
    return outCanvas;
  }

  const bgPixels = drawBackgroundLayer(sourceCanvas, fill, w, h);
  if (!bgPixels) {
    return sourceCanvas;
  }

  for (let i = 0; i < srcPixels.length; i += 4) {
    const rawAlpha = mattePixels[i] / 255;
    const t = (rawAlpha - low) * invRange;
    if (t <= 0) {
      outPixels[i] = bgPixels[i];
      outPixels[i + 1] = bgPixels[i + 1];
      outPixels[i + 2] = bgPixels[i + 2];
      outPixels[i + 3] = 255;
      continue;
    }
    if (t >= 1) {
      outPixels[i] = srcPixels[i];
      outPixels[i + 1] = srcPixels[i + 1];
      outPixels[i + 2] = srcPixels[i + 2];
      outPixels[i + 3] = 255;
      continue;
    }
    const alpha = t * t * (3 - 2 * t);
    const invA = 1 - alpha;
    outPixels[i] = Math.round(srcPixels[i] * alpha + bgPixels[i] * invA);
    outPixels[i + 1] = Math.round(
      srcPixels[i + 1] * alpha + bgPixels[i + 1] * invA
    );
    outPixels[i + 2] = Math.round(
      srcPixels[i + 2] * alpha + bgPixels[i + 2] * invA
    );
    outPixels[i + 3] = 255;
  }

  outCtx.putImageData(outImg, 0, 0);
  return outCanvas;
}

/**
 * Canvas를 PNG 또는 JPG로 재인코딩해 반환한다 (EXIF/GPS 메타데이터 자동 제거).
 */
export async function exportCanvasAsFile(
  canvas: HTMLCanvasElement,
  format: "png" | "jpg",
  filenameBase: string
): Promise<{
  blob: Blob;
  filename: string;
  width: number;
  height: number;
  sizeKB: number;
}> {
  const mime = format === "png" ? "image/png" : "image/jpeg";
  const quality = format === "png" ? undefined : 0.94;
  const targetCanvas =
    format === "jpg"
      ? (() => {
          const flat = document.createElement("canvas");
          flat.width = canvas.width;
          flat.height = canvas.height;
          const ctx = flat.getContext("2d");
          if (ctx) {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, flat.width, flat.height);
            ctx.drawImage(canvas, 0, 0);
          }
          return flat;
        })()
      : canvas;

  const blob = await new Promise<Blob>((resolve, reject) => {
    targetCanvas.toBlob(
      (b) =>
        b
          ? resolve(b)
          : reject(new Error(`${format.toUpperCase()} 파일 생성에 실패했습니다.`)),
      mime,
      quality
    );
  });

  const ext = format === "png" ? "png" : "jpg";
  return {
    blob,
    filename: `${filenameBase}.${ext}`,
    width: canvas.width,
    height: canvas.height,
    sizeKB: Math.max(1, Math.round(blob.size / 1024)),
  };
}
