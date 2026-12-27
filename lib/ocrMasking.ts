import type { MaskRegion, RawBBox } from "@/lib/privacyBlurEngine";

// 주민등록번호 정규식 (YYMMDD + 구분자 선택 + 성별코드 1~4 + 6자리)
const RRN_REGEX =
  /\b\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\s*[-–—~.]?\s*[1-4]\d{6}\b/g;

// 대한민국 휴대폰·전화번호 정규식 (010/011/016/017/018/019)
const PHONE_REGEX =
  /\b01[016789]\s*[-.\s]?\s*\d{3,4}\s*[-.\s]?\s*\d{4}\b/g;

const MASK_PADDING_PX = 6;

interface TesseractWordLike {
  text: string;
  confidence?: number;
  bbox: { x0: number; y0: number; x1: number; y1: number };
}

interface TesseractLineLike {
  text: string;
  words: TesseractWordLike[];
}

interface TesseractWorkerLike {
  setParameters: (params: Record<string, string>) => Promise<unknown>;
  recognize: (image: HTMLCanvasElement) => Promise<{
    data: {
      lines?: TesseractLineLike[];
      words?: TesseractWordLike[];
    };
  }>;
}

let ocrWorkerPromise: Promise<TesseractWorkerLike> | null = null;
let activeProgressCb: ((percent: number) => void) | null = null;

/**
 * OCR 혼동 문자 임시 보정 (O/o → 0, I/l/| → 1, S/s → 5, B → 8)
 */
export function normalizeOcrDigits(text: string): string {
  return text
    .replace(/[Oo]/g, "0")
    .replace(/[Il|]/g, "1")
    .replace(/[Ss]/g, "5")
    .replace(/B/g, "8");
}

/**
 * 원본 이미지를 수정하지 않고 메모리 상의 임시 Canvas에 복사한 뒤
 * 흑백 변환(Grayscale) + 대비(Contrast) 1.3배 강화를 적용한다.
 */
function createPreprocessedOcrCanvas(img: HTMLImageElement): {
  canvas: HTMLCanvasElement;
  scale: number;
} {
  const natW = img.naturalWidth;
  const natH = img.naturalHeight;
  // 숫자 인식 정확도를 위해 지나치게 큰 사진만 2000px 이하로 제한
  const maxSide = 2000;
  const scale = Math.min(1, maxSide / Math.max(natW, natH));

  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return { canvas, scale };
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;
  const contrast = 1.3;

  for (let i = 0; i < data.length; i += 4) {
    const gray =
      0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const enhanced = Math.max(
      0,
      Math.min(255, Math.round(128 + (gray - 128) * contrast))
    );
    data[i] = enhanced;
    data[i + 1] = enhanced;
    data[i + 2] = enhanced;
  }

  ctx.putImageData(imageData, 0, 0);
  return { canvas, scale };
}

/**
 * 주민번호 전체 바운딩 박스에서 뒷자리만(또는 전체) + 6px 안전 여백 계산.
 */
export function buildRrnMaskBox(
  raw: RawBBox,
  backOnly: boolean,
  imgW: number,
  imgH: number
): RawBBox {
  const baseX = backOnly ? raw.x + raw.width * 0.46 : raw.x;
  const baseW = backOnly ? raw.width * 0.56 : raw.width;

  const x = Math.max(0, Math.round(baseX - MASK_PADDING_PX));
  const y = Math.max(0, Math.round(raw.y - MASK_PADDING_PX));
  const right = Math.min(imgW, Math.round(baseX + baseW + MASK_PADDING_PX));
  const bottom = Math.min(imgH, Math.round(raw.y + raw.height + MASK_PADDING_PX));

  return {
    x,
    y,
    width: Math.max(2, right - x),
    height: Math.max(2, bottom - y),
  };
}

/**
 * 전화번호 바운딩 박스에 +6px 안전 여백 적용.
 */
export function buildPhoneMaskBox(
  raw: RawBBox,
  imgW: number,
  imgH: number
): RawBBox {
  const x = Math.max(0, Math.round(raw.x - MASK_PADDING_PX));
  const y = Math.max(0, Math.round(raw.y - MASK_PADDING_PX));
  const right = Math.min(imgW, Math.round(raw.x + raw.width + MASK_PADDING_PX));
  const bottom = Math.min(imgH, Math.round(raw.y + raw.height + MASK_PADDING_PX));

  return {
    x,
    y,
    width: Math.max(2, right - x),
    height: Math.max(2, bottom - y),
  };
}

/**
 * Tesseract.js v5 (Apache 2.0) Web Worker 동적 생성 (경량 eng 모델 + 숫자·구분자 화이트리스트 전용).
 */
async function getOcrWorker(
  onProgress?: (percent: number) => void
): Promise<TesseractWorkerLike> {
  activeProgressCb = onProgress ?? null;

  if (ocrWorkerPromise) {
    onProgress?.(30);
    return ocrWorkerPromise;
  }

  ocrWorkerPromise = (async () => {
    activeProgressCb?.(8);
    const Tesseract = await import("tesseract.js");
    activeProgressCb?.(18);

    const worker = await Tesseract.createWorker("eng", 1, {
      logger: (m: { status?: string; progress?: number }) => {
        if (!activeProgressCb) return;
        const p = typeof m.progress === "number" ? m.progress : 0;
        if (m.status === "loading tesseract core") {
          activeProgressCb(Math.round(18 + p * 14));
        } else if (m.status === "loading language traineddata") {
          activeProgressCb(Math.round(32 + p * 26));
        } else if (m.status === "initializing api") {
          activeProgressCb(Math.round(58 + p * 8));
        } else if (m.status === "recognizing text") {
          activeProgressCb(Math.min(98, Math.round(66 + p * 32)));
        }
      },
    });

    await worker.setParameters({
      tessedit_char_whitelist: "0123456789-–—~. ",
    });

    return worker as unknown as TesseractWorkerLike;
  })();

  try {
    return await ocrWorkerPromise;
  } catch (err) {
    ocrWorkerPromise = null;
    throw err;
  }
}

interface MatchedSegment {
  source: "ocr-rrn" | "ocr-phone";
  rawBBox: RawBBox;
  score: number;
}

function extractMatchesFromLine(
  words: TesseractWordLike[],
  invScale: number
): MatchedSegment[] {
  const cleanWords = words.filter((w) => w.text && w.text.trim().length > 0);
  if (cleanWords.length === 0) return [];

  // 라인 내 단어를 단일 공백으로 이어 붙여 다중 토큰(예: 900101 - 1234567, 010 1234 5678)도 정확히 매칭
  const spans: {
    start: number;
    end: number;
    word: TesseractWordLike;
    normText: string;
  }[] = [];

  let joined = "";
  for (let i = 0; i < cleanWords.length; i += 1) {
    if (i > 0) joined += " ";
    const normText = normalizeOcrDigits(cleanWords[i].text.trim());
    const start = joined.length;
    joined += normText;
    spans.push({
      start,
      end: joined.length,
      word: cleanWords[i],
      normText,
    });
  }

  const results: MatchedSegment[] = [];
  const patterns: Array<{ source: "ocr-rrn" | "ocr-phone"; regex: RegExp }> = [
    { source: "ocr-rrn", regex: new RegExp(RRN_REGEX.source, "g") },
    { source: "ocr-phone", regex: new RegExp(PHONE_REGEX.source, "g") },
  ];

  for (const { source, regex } of patterns) {
    let match: RegExpExecArray | null;
    while ((match = regex.exec(joined)) !== null) {
      const mStart = match.index;
      const mEnd = mStart + match[0].length;

      const overlapping = spans.filter(
        (s) => s.end > mStart && s.start < mEnd
      );
      if (overlapping.length === 0) continue;

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let scoreSum = 0;

      for (const span of overlapping) {
        const { x0, y0, x1, y1 } = span.word.bbox;
        const wordW = Math.max(1, x1 - x0);
        const len = Math.max(1, span.normText.length);

        // 한 단어 내부에 앞뒤 불필요 문자가 섞인 경우 비례 슬라이스로 정밀 좌표 계산
        const localStart = Math.max(0, mStart - span.start);
        const localEnd = Math.min(len, mEnd - span.start);
        const sx0 = x0 + (localStart / len) * wordW;
        const sx1 = x0 + (localEnd / len) * wordW;

        minX = Math.min(minX, sx0);
        minY = Math.min(minY, y0);
        maxX = Math.max(maxX, sx1);
        maxY = Math.max(maxY, y1);
        scoreSum += span.word.confidence ?? 80;
      }

      if (minX < maxX && minY < maxY) {
        results.push({
          source,
          rawBBox: {
            x: minX * invScale,
            y: minY * invScale,
            width: (maxX - minX) * invScale,
            height: (maxY - minY) * invScale,
          },
          score: scoreSum / overlapping.length / 100,
        });
      }
    }
  }

  return results;
}

/**
 * 이미지 속 주민등록번호·전화번호를 브라우저 로컬 OCR(Web Worker)로 탐지해
 * MaskRegion 배열로 반환한다.
 */
export async function detectSensitiveNumbersLocally(
  img: HTMLImageElement,
  options: {
    detectRrn: boolean;
    detectPhone: boolean;
    rrnBackOnly: boolean;
  },
  onProgress?: (percent: number) => void
): Promise<MaskRegion[]> {
  if (!options.detectRrn && !options.detectPhone) {
    return [];
  }

  const worker = await getOcrWorker(onProgress);
  activeProgressCb = onProgress ?? null;

  const { canvas, scale } = createPreprocessedOcrCanvas(img);
  const invScale = 1 / scale;

  const { data } = await worker.recognize(canvas);
  activeProgressCb?.(100);
  activeProgressCb = null;

  const lines: TesseractLineLike[] =
    data.lines && data.lines.length > 0
      ? data.lines
      : data.words && data.words.length > 0
        ? [{ text: "", words: data.words }]
        : [];

  const natW = img.naturalWidth;
  const natH = img.naturalHeight;
  const found: MaskRegion[] = [];

  lines.forEach((line, lineIdx) => {
    const matches = extractMatchesFromLine(line.words || [], invScale);
    matches.forEach((m, mIdx) => {
      if (m.source === "ocr-rrn" && !options.detectRrn) return;
      if (m.source === "ocr-phone" && !options.detectPhone) return;

      const box =
        m.source === "ocr-rrn"
          ? buildRrnMaskBox(m.rawBBox, options.rrnBackOnly, natW, natH)
          : buildPhoneMaskBox(m.rawBBox, natW, natH);

      found.push({
        id: `${m.source}-${lineIdx}-${mIdx}-${box.x}-${box.y}`,
        source: m.source,
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height,
        enabled: true,
        score: m.score,
        rawBBox: m.rawBBox,
      });
    });
  });

  return found;
}
