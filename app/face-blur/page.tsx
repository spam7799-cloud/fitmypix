import type { Metadata } from "next";
import { PrivacyPageShell } from "@/components/privacy/PrivacyPageShell";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title: "사진 얼굴 자동 모자이크 무료 — 서버 전송 없는 100% 브라우저 로컬 블러",
  description:
    "단체 사진·여행 사진 속 여러 얼굴을 AI가 자동으로 찾아 모자이크·블러 처리합니다. 주인공 얼굴만 클릭으로 해제할 수 있으며 EXIF·GPS 위치 정보도 자동 삭제됩니다. 서버 업로드 0%.",
  alternates: {
    canonical: `${SITE_URL}/face-blur`,
    languages: {
      ko: `${SITE_URL}/face-blur`,
      en: `${SITE_URL}/en/face-blur`,
      "x-default": `${SITE_URL}/en/face-blur`,
    },
  },
  openGraph: {
    title: "사진 얼굴 자동 모자이크 무료 (서버 전송 0%) | FitMyPix",
    description:
      "AI 얼굴 자동 탐지 + 클릭 개별 해제 + 수동 드래그 마스킹 + EXIF/GPS 자동 삭제까지 내 기기 브라우저에서 100% 로컬 처리.",
    url: `${SITE_URL}/face-blur`,
    siteName: "FitMyPix",
    type: "website",
    locale: "ko_KR",
  },
};

export default function FaceBlurPage() {
  return (
    <PrivacyPageShell
      locale="ko"
      variant="face-blur"
      badgeLabel="AI 얼굴 자동 탐지 · 서버 전송 0%"
      h1="사진 얼굴 자동 모자이크 · 블러"
      subtitle="단체·여행·SNS 사진의 모든 얼굴을 브라우저 AI가 자동으로 가려줍니다. 주인공 얼굴만 클릭해 해제하거나, 번호판·배경은 드래그로 추가 가림 처리하세요."
      guideHeading="안전하고 빠른 얼굴 모자이크 활용 가이드"
      tips={[
        "여행지·카페·행사장 단체 사진에서 행인 얼굴만 빠르게 가리고 싶을 때, 사진을 올리면 로컬 AI(Google MediaPipe FaceDetector)가 모든 얼굴을 자동 탐지해 모자이크를 적용합니다. 내 얼굴이나 지인 얼굴만 클릭 한 번으로 모자이크를 해제할 수 있습니다.",
        "일반 무료 모자이크 사이트는 사진을 외부 클라우드 서버로 전송해 AI 추론을 실행하므로, 가족·아이 사진이나 민감한 현장 사진이 서버에 남을 우려가 있습니다. FitMyPix는 AI 모델이 브라우저 메모리 안에서 직접 실행되어 사진 데이터가 외부로 단 1바이트도 전송되지 않습니다.",
        "모자이크(픽셀), 부드러운 블러, 신분증·서류용 검은색 단색 박스 3가지 스타일과 강도 슬라이더를 실시간으로 조절할 수 있으며, 화면 위 원하는 영역을 마우스나 손가락으로 드래그해 차량 번호판·명찰·간판도 함께 가릴 수 있습니다.",
        "저장 시 HTML5 Canvas 재인코딩을 통해 원본 해상도를 그대로 유지하면서도 사진 속에 숨어 있는 촬영 위치(GPS 좌표)·카메라 기종·촬영 시각 등 EXIF 메타데이터를 100% 자동 삭제해 SNS·블로그·당근마켓에 안심하고 올릴 수 있습니다.",
      ]}
      faq={[
        {
          q: "주인공 얼굴만 모자이크를 풀고 배경 행인 얼굴만 가릴 수 있나요?",
          a: "네. AI가 모든 얼굴을 자동으로 가린 뒤, 캔버스 위에서 모자이크를 풀고 싶은 얼굴 박스를 클릭(모바일은 탭)하면 해당 얼굴만 즉시 해제됩니다. 다시 클릭하면 재적용됩니다.",
        },
        {
          q: "사진이 AI 분석을 위해 외부 서버로 전송되나요?",
          a: "아니요. Google MediaPipe FaceDetector(Apache 2.0) 모델이 사용자의 브라우저 안에서 직접 실행되므로 사진 파일은 외부 서버로 절대 업로드되지 않습니다.",
        },
        {
          q: "아이폰 HEIC 사진이나 고화질 원본도 화질 저하 없이 저장되나요?",
          a: "네. 아이폰 .heic 사진을 자동으로 불러오며, 다운로드 시 축소하지 않고 원본 픽셀 해상도 그대로 JPG 또는 무손실 PNG로 저장합니다.",
        },
        {
          q: "저장된 사진에서 촬영 위치(GPS) 같은 EXIF 정보도 사라지나요?",
          a: "네. 브라우저 Canvas로 새로 인코딩해 저장하기 때문에 GPS 위치 정보, 스마트폰 모델명 등 모든 EXIF 메타데이터가 자동으로 완전 제거됩니다.",
        },
      ]}
      relatedLinks={[
        {
          href: "/id-masking",
          title: "신분증·서류 검은 박스 가리기",
          desc: "주민등록번호 뒷자리·계약서·차량 번호판 수동 드래그 마스킹",
        },
        {
          href: "/compress-photo",
          title: "사진 용량 줄이기",
          desc: "50KB·100KB·200KB·500KB 원클릭 로컬 압축",
        },
        {
          href: "/heic-to-jpg",
          title: "아이폰 HEIC → JPG 변환",
          desc: "설치·업로드 없이 고화질 JPG 일괄 변환",
        },
      ]}
    />
  );
}
