import type { MaskRegion } from "@/lib/privacyBlurEngine";

export type PassportSpecId = "kr-passport" | "us-passport" | "kr-id";

export interface PassportSpec {
  id: PassportSpecId;
  koName: string;
  enName: string;
  sizeMmLabel: string;
  width: number;
  height: number;
  dpi: 300;
  sheetCols: number;
  sheetRows: number;
  sheetCount: number;
}

export const PASSPORT_SPECS: PassportSpec[] = [
  {
    id: "kr-passport",
    koName: "한국 여권 · 온라인 제출용",
    enName: "Korea / EU Passport (35×45mm)",
    sizeMmLabel: "35×45mm · 413×531px",
    width: 413,
    height: 531,
    dpi: 300,
    sheetCols: 4,
    sheetRows: 2,
    sheetCount: 8,
  },
  {
    id: "us-passport",
    koName: "미국 여권 · 비자 (2×2인치)",
    enName: "US Passport / Visa (2×2 inch)",
    sizeMmLabel: "2×2in · 600×600px",
    width: 600,
    height: 600,
    dpi: 300,
    sheetCols: 3,
    sheetRows: 2,
    sheetCount: 6,
  },
  {
    id: "kr-id",
    koName: "운전면허 · 이력서 (반명함)",
    enName: "Driver License / Resume (30×40mm)",
    sizeMmLabel: "30×40mm · 354×472px",
    width: 354,
    height: 472,
    dpi: 300,
    sheetCols: 4,
    sheetRows: 2,
    sheetCount: 8,
  },
];

export const BG_PRESETS = [
  { id: "white", hex: "#FFFFFF", ko: "순백색 (여권)", en: "Pure White" },
  { id: "sky", hex: "#E8F4FA", ko: "연하늘 (이력서)", en: "Light Blue" },
  { id: "gray", hex: "#F2F2F2", ko: "연회색 (서류)", en: "Light Gray" },
] as const;

export interface CropTransform {
  /** 원본 이미지 상의 크롭 중심 X */
  centerX: number;
  /** 원본 이미지 상의 크롭 중심 Y */
  centerY: number;
  /** 기본 자동 크롭 대비 확대 배율 (0.65 ~ 2.4) */
  zoom: number;
  /** 기본 자동 크롭 높이(원본 픽셀 기준) */
  baseCropH: number;
}

const MODNET_INPUT_SIZE = 512;

let modnetWorker: Worker | null = null;
let requestCounter = 0;

function getModnetWorker(): Worker {
  if (!modnetWorker) {
    modnetWorker = new Worker("/workers/modnet-worker.js");
  }
  return modnetWorker;
}

/**
 * 선택된 얼굴 박스를 기준으로 공식 여권 비율(머리 길이 약 70~78%, 상단 여백 확보)의
 * 초기 자동 크롭 좌표를 계산한다.
 */
export function computeAutoPassportCrop(
  img: HTMLImageElement,
  face: MaskRegion | null,
  spec: PassportSpec
): CropTransform {
  const natW = img.naturalWidth;
  const natH = img.naturalHeight;
  const aspect = spec.width / spec.height;

  if (!face) {
    const maxH = Math.min(natH, natW / aspect);
    return {
      centerX: natW / 2,
      centerY: natH / 2,
      zoom: 1,
      baseCropH: Math.max(100, maxH * 0.92),
    };
  }

  // detectFacesLocally의 패딩된 얼굴 박스 높이를 기준으로 머리~어깨가 자연스럽게 들어오도록 계산
  const targetRatio = spec.id === "us-passport" ? 0.56 : 0.62;
  let baseCropH = face.height / targetRatio;
  const maxAllowedH = Math.min(natH, natW / aspect);
  baseCropH = Math.max(120, Math.min(baseCropH, maxAllowedH));

  const centerX = face.x + face.width / 2;
  const centerY = face.y + face.height * 0.62;

  return {
    centerX,
    centerY,
    zoom: 1,
    baseCropH,
  };
}

/**
 * 현재 CropTransform을 원본 이미지 좌표계 사각형으로 변환한다.
 */
export function getCropRectFromTransform(
  img: HTMLImageElement,
  transform: CropTransform,
  spec: PassportSpec
): { sx: number; sy: number; sw: number; sh: number } {
  const aspect = spec.width / spec.height;
  const sh = Math.max(40, transform.baseCropH / Math.max(0.5, transform.zoom));
  const sw = sh * aspect;

  let sx = transform.centerX - sw / 2;
  let sy = transform.centerY - sh / 2;

  // 이미지 경계 내로 부드럽게 클램프 (너무 벗어나지 않도록)
  const maxX = Math.max(0, img.naturalWidth - sw);
  const maxY = Math.max(0, img.naturalHeight - sh);
  sx = Math.max(-sw * 0.25, Math.min(maxX + sw * 0.25, sx));
  sy = Math.max(-sh * 0.25, Math.min(maxY + sh * 0.25, sy));

  return { sx, sy, sw, sh };
}

/**
 * 선택된 크롭 영역을 지정 해상도 Canvas로 추출한다.
 */
export function renderCroppedSourceCanvas(
  img: HTMLImageElement,
  transform: CropTransform,
  spec: PassportSpec
): HTMLCanvasElement {
  const { sx, sy, sw, sh } = getCropRectFromTransform(img, transform, spec);
  const canvas = document.createElement("canvas");
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, spec.width, spec.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, spec.width, spec.height);
  }
  return canvas;
}

/**
 * MODNet FP16 ONNX (Apache 2.0) Web Worker를 호출해
 * 512×512 Alpha Matte(Float32Array, 0..1)를 비동기 추론한다.
 */
export async function inferModnetAlphaMatte(
  croppedCanvas: HTMLCanvasElement,
  onProgress?: (percent: number, stage: string) => void
): Promise<{ matte: Float32Array; width: number; height: number }> {
  const inputCanvas = document.createElement("canvas");
  inputCanvas.width = MODNET_INPUT_SIZE;
  inputCanvas.height = MODNET_INPUT_SIZE;
  const ctx = inputCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Canvas context unavailable.");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(croppedCanvas, 0, 0, MODNET_INPUT_SIZE, MODNET_INPUT_SIZE);
  const imageData = ctx.getImageData(
    0,
    0,
    MODNET_INPUT_SIZE,
    MODNET_INPUT_SIZE
  );
  const rgbaCopy = new Uint8ClampedArray(imageData.data);

  const worker = getModnetWorker();
  const reqId = ++requestCounter;

  return new Promise((resolve, reject) => {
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
}

function parseHexColor(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

/**
 * MODNet 알파 매트를 크롭된 원본 인물에 적용해 지정 배경색으로 합성한다.
 * - edgeThreshold(0~100): 머리카락 주변 회색 테두리(Halo) 제거 강도
 * - edgeSoftness(0~100): 경계선 페더링 부드러움
 */
export function compositePassportBackground(
  croppedCanvas: HTMLCanvasElement,
  matteData: { matte: Float32Array; width: number; height: number },
  bgHex: string,
  edgeThreshold: number,
  edgeSoftness: number
): HTMLCanvasElement {
  const w = croppedCanvas.width;
  const h = croppedCanvas.height;

  // 1) 512×512 float matte → 512×512 grayscale canvas → target w×h로 부드럽게 리샘플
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

  const srcCtx = croppedCanvas.getContext("2d", { willReadFrequently: true });
  const outCanvas = document.createElement("canvas");
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext("2d");

  if (!srcCtx || !smCtx || !outCtx) {
    return croppedCanvas;
  }

  const srcPixels = srcCtx.getImageData(0, 0, w, h).data;
  const mattePixels = smCtx.getImageData(0, 0, w, h).data;
  const outImg = outCtx.createImageData(w, h);
  const outPixels = outImg.data;

  const [bgR, bgG, bgB] = parseHexColor(bgHex);

  // 경계선 임계값/부드러움 곡선 (머리카락 Halo 억제)
  const center = 0.2 + (Math.max(0, Math.min(100, edgeThreshold)) / 100) * 0.45;
  const halfWidth =
    0.04 + (Math.max(0, Math.min(100, edgeSoftness)) / 100) * 0.34;
  const low = Math.max(0.01, center - halfWidth);
  const high = Math.min(0.99, center + halfWidth);
  const invRange = 1 / Math.max(0.01, high - low);

  for (let i = 0; i < srcPixels.length; i += 4) {
    const rawAlpha = mattePixels[i] / 255;
    let t = (rawAlpha - low) * invRange;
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

    // Smoothstep + 미세 Halo 감쇄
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

/**
 * JPEG JFIF 헤더에 300 DPI 메타데이터를 삽입한다 (EXIF/GPS 없음).
 */
async function patchJpeg300Dpi(blob: Blob): Promise<Blob> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  if (bytes.length < 20 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return blob;
  }

  // 기존 APP0(JFIF) 세그먼트가 있으면 density 필드만 300 DPI로 덮어쓰기
  if (
    bytes[2] === 0xff &&
    bytes[3] === 0xe0 &&
    bytes[6] === 0x4a &&
    bytes[7] === 0x46 &&
    bytes[8] === 0x49 &&
    bytes[9] === 0x46
  ) {
    bytes[13] = 1; // units: dots per inch
    bytes[14] = (300 >> 8) & 0xff;
    bytes[15] = 300 & 0xff;
    bytes[16] = (300 >> 8) & 0xff;
    bytes[17] = 300 & 0xff;
    return new Blob([bytes], { type: "image/jpeg" });
  }

  // APP0이 없으면 표준 JFIF 300DPI 헤더 삽입
  const jfif = new Uint8Array([
    0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01,
    0x01, 0x2c, 0x01, 0x2c, 0x00, 0x00,
  ]);
  const out = new Uint8Array(bytes.length + jfif.length);
  out.set(bytes.subarray(0, 2), 0);
  out.set(jfif, 2);
  out.set(bytes.subarray(2), 2 + jfif.length);
  return new Blob([out], { type: "image/jpeg" });
}

/**
 * ① 온라인 제출용 1장 JPG (300 DPI, EXIF/GPS 자동 삭제) 생성
 */
export async function exportSinglePassportJpg(
  resultCanvas: HTMLCanvasElement,
  spec: PassportSpec
): Promise<{ blob: Blob; filename: string; width: number; height: number }> {
  const rawBlob = await new Promise<Blob>((resolve, reject) => {
    resultCanvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("JPG 생성에 실패했습니다."))),
      "image/jpeg",
      0.94
    );
  });

  const blob = await patchJpeg300Dpi(rawBlob);
  return {
    blob,
    filename: `fitmypix_${spec.id.replace(/-/g, "_")}_300dpi.jpg`,
    width: resultCanvas.width,
    height: resultCanvas.height,
  };
}

/**
 * ② 4×6 인화지 자동 배치본 JPG (1800×1200px, 300 DPI, EXIF/GPS 자동 삭제) 생성
 * - 한국 여권(35×45mm) · 반명함(30×40mm): 4열 × 2행 = 총 8장 + 얇은 회색 점선 절취선
 * - 미국 여권(2×2인치): 3열 × 2행 = 총 6장 + 얇은 회색 점선 절취선
 */
export async function export4x6PrintSheetJpg(
  resultCanvas: HTMLCanvasElement,
  spec: PassportSpec
): Promise<{
  blob: Blob;
  filename: string;
  width: number;
  height: number;
  count: number;
}> {
  const SHEET_W = 1800;
  const SHEET_H = 1200;

  const sheet = document.createElement("canvas");
  sheet.width = SHEET_W;
  sheet.height = SHEET_H;
  const ctx = sheet.getContext("2d");
  if (!ctx) {
    throw new Error("Print sheet canvas unavailable.");
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, SHEET_W, SHEET_H);

  const cols = spec.sheetCols;
  const rows = spec.sheetRows;
  const cellW = spec.width;
  const cellH = spec.height;

  const gapX =
    cols * cellW < SHEET_W
      ? Math.min(28, Math.floor((SHEET_W - cols * cellW) / (cols + 1)))
      : 0;
  const gapY =
    rows * cellH < SHEET_H
      ? Math.min(28, Math.floor((SHEET_H - rows * cellH) / (rows + 1)))
      : 0;

  const totalW = cols * cellW + (cols - 1) * gapX;
  const totalH = rows * cellH + (rows - 1) * gapY;
  const startX = Math.floor((SHEET_W - totalW) / 2);
  const startY = Math.floor((SHEET_H - totalH) / 2);

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const dx = startX + c * (cellW + gapX);
      const dy = startY + r * (cellH + gapY);
      ctx.drawImage(resultCanvas, dx, dy, cellW, cellH);

      // 얇은 회색 점선 절취선
      ctx.save();
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(dx + 0.5, dy + 0.5, cellW - 1, cellH - 1);
      ctx.restore();
    }
  }

  const rawBlob = await new Promise<Blob>((resolve, reject) => {
    sheet.toBlob(
      (b) =>
        b ? resolve(b) : reject(new Error("4×6 인화지 생성에 실패했습니다.")),
      "image/jpeg",
      0.95
    );
  });

  const blob = await patchJpeg300Dpi(rawBlob);
  return {
    blob,
    filename: `fitmypix_${spec.id.replace(/-/g, "_")}_4x6_${spec.sheetCount}cut.jpg`,
    width: SHEET_W,
    height: SHEET_H,
    count: spec.sheetCount,
  };
}
