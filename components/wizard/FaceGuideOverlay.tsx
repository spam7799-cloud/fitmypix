import type { GuideType } from "@/lib/types";

interface FaceGuideOverlayProps {
  guideType: GuideType;
  width: number;
  height: number;
  locale?: "ko" | "en" | "zh";
}

/**
 * 접수처 공식 비율에 맞춘 반투명 SVG 얼굴·어깨 가이드선.
 * `react-easy-crop`의 cropSize와 동일한 픽셀 크기로 중앙 오버레이되어 오차 없이 정렬된다.
 */
export function FaceGuideOverlay({
  guideType,
  width,
  height,
  locale = "ko",
}: FaceGuideOverlayProps) {
  if (guideType === "none" || width <= 0 || height <= 0) {
    return null;
  }

  const topLabel =
    locale === "zh" ? "头顶" : locale === "en" ? "Top of head" : "정수리";
  const eyeLabel =
    locale === "zh" ? "眼部齐平" : locale === "en" ? "Eye level" : "눈 높이";
  const chinLabel =
    locale === "zh" ? "下巴" : locale === "en" ? "Chin" : "턱 끝";

  // 공식 비율별 좌표계 (viewBox 0 0 100 100 기준으로 각 비율에 최적화)
  if (guideType === "square") {
    // 미국 비자 DS-160 & K-ETA (1:1 정사각형)
    // 정수리 ~12%, 턱 ~70% (얼굴 높이 약 58%, 공식 범위 50~69%), 눈 높이 하단에서 ~60% (y=40)
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none select-none"
      >
        {/* 정수리 기준선 */}
        <line
          x1="28"
          y1="24"
          x2="172"
          y2="24"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        {/* 눈 높이 기준선 */}
        <line
          x1="20"
          y1="82"
          x2="180"
          y2="82"
          stroke="rgba(56,189,248,0.9)"
          strokeWidth="1.2"
          strokeDasharray="5 4"
        />
        {/* 얼굴 타원 */}
        <ellipse
          cx="100"
          cy="86"
          rx="42"
          ry="56"
          stroke="rgba(255,255,255,0.92)"
          strokeWidth="1.8"
          strokeDasharray="6 4"
        />
        {/* 턱 끝 기준선 */}
        <line
          x1="40"
          y1="142"
          x2="160"
          y2="142"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        {/* 어깨 윤곽선 */}
        <path
          d="M 24 200 C 32 168, 62 156, 100 156 C 138 156, 168 168, 176 200"
          stroke="rgba(255,255,255,0.8)"
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />
        {/* 중앙 수직선 */}
        <line
          x1="100"
          y1="16"
          x2="100"
          y2="152"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <text
          x="100"
          y="18"
          textAnchor="middle"
          fill="rgba(255,255,255,0.95)"
          fontSize="9"
          fontWeight="600"
        >
          {topLabel}
        </text>
        <text
          x="166"
          y="78"
          textAnchor="end"
          fill="rgba(186,230,253,0.98)"
          fontSize="8.5"
          fontWeight="600"
        >
          {eyeLabel}
        </text>
      </svg>
    );
  }

  if (guideType === "passport") {
    // 외교부 여권 / 정부24 민증 / 한국 비자·ARC (3.5×4.5cm = 413×531)
    // 정수리~턱 길이: 전체 세로의 약 73~78% (3.2~3.6cm / 4.5cm)
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 200 257"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none select-none"
      >
        {/* 정수리 기준선 (상단 여백 약 10%) */}
        <line
          x1="28"
          y1="26"
          x2="172"
          y2="26"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="1.3"
          strokeDasharray="4 4"
        />
        {/* 눈 높이 기준선 */}
        <line
          x1="18"
          y1="112"
          x2="182"
          y2="112"
          stroke="rgba(56,189,248,0.92)"
          strokeWidth="1.3"
          strokeDasharray="5 4"
        />
        {/* 얼굴 타원 (정수리 26 ~ 턱 214 => 세로 약 73%) */}
        <ellipse
          cx="100"
          cy="120"
          rx="54"
          ry="84"
          stroke="rgba(255,255,255,0.92)"
          strokeWidth="1.8"
          strokeDasharray="6 4"
        />
        {/* 턱 끝 기준선 */}
        <line
          x1="36"
          y1="204"
          x2="164"
          y2="204"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="1.3"
          strokeDasharray="4 4"
        />
        {/* 어깨선 */}
        <path
          d="M 10 257 C 20 226, 56 218, 100 218 C 144 218, 180 226, 190 257"
          stroke="rgba(255,255,255,0.82)"
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />
        {/* 중앙 수직선 */}
        <line
          x1="100"
          y1="16"
          x2="100"
          y2="212"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <text
          x="100"
          y="19"
          textAnchor="middle"
          fill="rgba(255,255,255,0.95)"
          fontSize="9.5"
          fontWeight="600"
        >
          {topLabel}
        </text>
        <text
          x="176"
          y="107"
          textAnchor="end"
          fill="rgba(186,230,253,0.98)"
          fontSize="9"
          fontWeight="600"
        >
          {eyeLabel}
        </text>
        <text
          x="100"
          y="215"
          textAnchor="middle"
          fill="rgba(255,255,255,0.95)"
          fontSize="9"
          fontWeight="600"
        >
          {chinLabel}
        </text>
      </svg>
    );
  }

  // portrait (3:4 / 4:5 — 큐넷, 공무원, 한능검, 이력서, 중국·영국 비자)
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 200 266"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none select-none"
    >
      {/* 정수리 기준선 */}
      <line
        x1="30"
        y1="32"
        x2="170"
        y2="32"
        stroke="rgba(255,255,255,0.88)"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      {/* 눈 높이 기준선 */}
      <line
        x1="20"
        y1="112"
        x2="180"
        y2="112"
        stroke="rgba(56,189,248,0.9)"
        strokeWidth="1.2"
        strokeDasharray="5 4"
      />
      {/* 얼굴 타원 */}
      <ellipse
        cx="100"
        cy="114"
        rx="48"
        ry="72"
        stroke="rgba(255,255,255,0.92)"
        strokeWidth="1.8"
        strokeDasharray="6 4"
      />
      {/* 턱 끝 기준선 */}
      <line
        x1="40"
        y1="186"
        x2="160"
        y2="186"
        stroke="rgba(255,255,255,0.88)"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      {/* 어깨선 */}
      <path
        d="M 14 266 C 24 218, 58 206, 100 206 C 142 206, 176 218, 186 266"
        stroke="rgba(255,255,255,0.82)"
        strokeWidth="1.6"
        strokeDasharray="5 4"
      />
      {/* 중앙 수직선 */}
      <line
        x1="100"
        y1="20"
        x2="100"
        y2="196"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="1"
        strokeDasharray="3 4"
      />
      <text
        x="100"
        y="24"
        textAnchor="middle"
        fill="rgba(255,255,255,0.95)"
        fontSize="9.5"
        fontWeight="600"
      >
        정수리
      </text>
      <text
        x="174"
        y="107"
        textAnchor="end"
        fill="rgba(186,230,253,0.98)"
        fontSize="9"
        fontWeight="600"
      >
        눈 높이
      </text>
    </svg>
  );
}
