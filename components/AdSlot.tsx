interface AdSlotProps {
  /** 추후 Google AdSense 승인 후 발급되는 data-ad-slot 식별자 */
  slotId: string;
  /** 접근성 및 슬롯 구분용 라벨 */
  label?: string;
  locale?: "ko" | "en" | "zh";
  className?: string;
}

/**
 * Google AdSense 디스플레이 광고 슬롯 (CLS 방지 고정 높이 min-h-[100px]).
 *
 * 광고 청정구역 규칙 (DESIGN.md §4):
 * - Step 1~3 사진 선택, 크롭, 저장 버튼 바로 위/아래에는 절대 배치하지 않는다.
 * - 오직 Step 3 완료 화면 최하단(버튼 영역 아래) 및 하단 SEO 가이드 영역 사이에만 배치한다.
 */
export function AdSlot({
  slotId,
  label,
  locale = "ko",
  className = "",
}: AdSlotProps) {
  const defaultLabel =
    locale === "zh"
      ? "广告区域"
      : locale === "en"
        ? "Advertisement"
        : "광고 영역";
  const description =
    locale === "zh"
      ? "用于支持 100% 本地浏览器免费图片处理的广告展示位"
      : locale === "en"
        ? "Sponsored space supporting free 100% local browser image processing"
        : "무료 로컬 이미지 변환 서비스 운영을 위한 광고 영역입니다";

  return (
    <aside
      aria-label={label ?? defaultLabel}
      data-ad-slot={slotId}
      className={`flex min-h-[100px] w-full flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white/80 px-4 py-4 text-center ${className}`}
    >
      <span className="text-[11px] font-semibold tracking-wider text-[#6B7280]/75 uppercase">
        AD · SPONSORED
      </span>
      <p className="mt-1 text-xs text-[#6B7280]">{description}</p>
    </aside>
  );
}
