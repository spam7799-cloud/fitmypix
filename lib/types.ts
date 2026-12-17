export type PresetCategory = "gov" | "exam" | "visa" | "daily";

export type EnPresetCategory = "us" | "uk-eu" | "india" | "global" | "tools";

export type ZhPresetCategory = "cn" | "visa" | "tools";

export type PresetMode = "single" | "batch";

export type GuideType = "passport" | "square" | "portrait" | "none";

export interface PresetFaqItem {
  q: string;
  a: string;
}

export interface Preset {
  slug: string;
  category: PresetCategory;
  featured: boolean;
  title: string;
  shortTitle: string;
  easySummary: string;
  description: string;
  width: number | null;
  height: number | null;
  maxDimension?: number | null;
  minKB: number | null;
  maxKB: number | null;
  dpi: number;
  format: "jpg";
  mode: PresetMode;
  showFaceGuide: boolean;
  guideType: GuideType;
  specLabel: string;
  sizeLabel: string;
  checkList: string[];
  tips: string[];
  faq: PresetFaqItem[];
}

export interface EnPreset {
  slug: string;
  category: EnPresetCategory;
  featured: boolean;
  title: string;
  shortTitle: string;
  easySummary: string;
  description: string;
  width: number | null;
  height: number | null;
  maxDimension?: number | null;
  minKB: number | null;
  maxKB: number | null;
  dpi: number;
  format: "jpg";
  mode: PresetMode;
  showFaceGuide: boolean;
  guideType: GuideType;
  specLabel: string;
  sizeLabel: string;
  koSlug?: string | null;
  checkList: string[];
  tips: string[];
  faq: PresetFaqItem[];
}

export interface ZhPreset {
  slug: string;
  category: ZhPresetCategory;
  featured: boolean;
  title: string;
  shortTitle: string;
  easySummary: string;
  description: string;
  width: number | null;
  height: number | null;
  maxDimension?: number | null;
  minKB: number | null;
  maxKB: number | null;
  dpi: number;
  format: "jpg";
  mode: PresetMode;
  showFaceGuide: boolean;
  guideType: GuideType;
  specLabel: string;
  sizeLabel: string;
  koSlug?: string | null;
  enSlug?: string | null;
  checkList: string[];
  tips: string[];
  faq: PresetFaqItem[];
}

export interface CropAreaPixels {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ImageProcessOptions {
  /** 파일명 정규화에 사용할 프리셋 슬러그 (예: gov24-passport) */
  slug: string;
  /** 고정 출력 가로 픽셀 (단일 크롭 또는 사용자 지정) */
  targetWidth?: number | null;
  /** 고정 출력 세로 픽셀 (단일 크롭 또는 사용자 지정) */
  targetHeight?: number | null;
  /** 비율 유지 모드에서 긴 변 최대 픽셀 (예: 실손보험 1200px) */
  maxDimension?: number | null;
  /** react-easy-crop에서 전달된 픽셀 단위 크롭 영역 */
  cropArea?: CropAreaPixels | null;
  /** 최소 목표 용량 (KB). 중국/영국 비자 등 하한선이 있는 경우 지정 */
  minKB?: number | null;
  /** 최대 목표 용량 (KB) */
  maxKB?: number | null;
  /** JFIF 헤더에 기록할 DPI (기본 300) */
  dpi?: number;
  /** 다중 처리 시 순번 (1부터 시작, 파일명 _01 등에 반영) */
  batchIndex?: number;
  /** 품질 0.1에서도 maxKB 초과 시 해상도 자동 축소 허용 여부 */
  allowDimensionFallback?: boolean;
}

export interface ImageProcessResult {
  blob: Blob;
  objectUrl: string;
  filename: string;
  width: number;
  height: number;
  sizeBytes: number;
  sizeKB: number;
  originalSizeKB: number;
  quality: number;
  dpi: number;
  wasHeic: boolean;
  metSizeConstraint: boolean;
  wasDimensionScaledDown: boolean;
  notice?: string;
}
