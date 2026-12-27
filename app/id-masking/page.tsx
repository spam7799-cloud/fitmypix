import type { Metadata } from "next";
import { PrivacyPageShell } from "@/components/privacy/PrivacyPageShell";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title:
    "신분증 주민번호 뒷자리·계약서·번호판 가리기 무료 — 서버 저장 없는 검은 박스 마스킹",
  description:
    "주민등록증·운전면허증 뒷자리, 계약서 계좌번호, 중고거래 차량 번호판을 서버 업로드 없이 브라우저에서 안전하게 검은색 박스로 가리세요. EXIF·GPS 위치 정보도 자동 삭제됩니다.",
  alternates: {
    canonical: `${SITE_URL}/id-masking`,
    languages: {
      ko: `${SITE_URL}/id-masking`,
      en: `${SITE_URL}/en/id-masking`,
      "x-default": `${SITE_URL}/en/id-masking`,
    },
  },
  openGraph: {
    title: "신분증·서류·번호판 검은 박스 가리기 무료 (서버 전송 0%) | FitMyPix",
    description:
      "신분증 주민번호 뒷자리·계약서·차량 번호판을 외부 서버 전송 없이 내 기기에서 완전 불투명 검은 박스로 안전하게 가리고 EXIF까지 자동 삭제하세요.",
    url: `${SITE_URL}/id-masking`,
    siteName: "FitMyPix",
    type: "website",
    locale: "ko_KR",
  },
};

export default function IdMaskingPage() {
  return (
    <PrivacyPageShell
      locale="ko"
      variant="id-masking"
      badgeLabel="신분증·서류 특화 · 서버 전송 0%"
      h1="신분증 · 서류 · 번호판 안전 가리기"
      subtitle="주민등록증·운전면허증 뒷자리, 계약서 개인정보, 차량 번호판을 드래그만으로 완전 불투명 검은색 박스로 가리세요. 사진은 절대 서버로 전송되지 않습니다."
      guideHeading="신분증·계약서 마스킹 시 꼭 지켜야 할 보안 원칙"
      tips={[
        "신분증 사본(주민등록증·운전면허증·여권)이나 부동산 계약서, 통장 사본을 타인·기관에 제출할 때 얕은 블러나 반투명 형광펜으로 가리면 복원·확대 시 숫자가 드러날 위험이 있습니다. FitMyPix 신분증 마스킹 모드는 픽셀을 완전히 덮어쓰는 100% 불투명 검은색 단색 박스를 기본 적용해 원본 숫자를 완벽히 차단합니다.",
        "민감한 신분증 사진을 해외 무료 편집 사이트나 채팅방 편집기에 올리는 것은 개인정보 유출 위험이 큽니다. FitMyPix는 별도의 파일 업로드 서버가 없으며, PC·모바일 브라우저 메모리 안에서만 드래그 마스킹과 재인코딩이 실행되어 외부 전송 0바이트를 보장합니다.",
        "마우스나 손가락으로 주민번호 뒷자리·운전면허번호·주소·계좌번호·차량 번호판 위를 드래그하면 원하는 만큼 마스킹 박스를 추가할 수 있으며, 잘못 그린 박스는 클릭 한 번으로 삭제하거나 실행 취소(Undo) 버튼으로 즉시 되돌릴 수 있습니다.",
        "신분증 사진 속 얼굴까지 함께 가리고 싶다면 우측 옵션에서 '얼굴 자동 모자이크 (AI)' 체크박스를 켜서 한 번에 처리할 수 있고, 저장 시 촬영 위치(GPS)와 기기 EXIF 메타데이터도 자동으로 완전히 제거됩니다.",
      ]}
      faq={[
        {
          q: "검은색 박스로 가린 주민등록번호 뒷자리가 복원될 가능성은 없나요?",
          a: "없습니다. 저장 시 HTML5 Canvas 위에서 해당 픽셀 영역을 단색(#0F172A)으로 완전히 덮어쓴 뒤 새 JPG/PNG 이미지로 다시 인코딩하므로 원본 픽셀 데이터는 파일에 전혀 남지 않습니다.",
        },
        {
          q: "신분증 사진이 서버에 잠깐이라도 업로드되나요?",
          a: "절대 업로드되지 않습니다. 페이지를 연 뒤 비행기 모드(오프라인)로 전환해도 수동 드래그 마스킹과 저장이 동일하게 동작하는 100% 브라우저 로컬 도구입니다.",
        },
        {
          q: "모바일 스마트폰에서도 손가락으로 정확하게 드래그해 가릴 수 있나요?",
          a: "네. 캔버스 영역에 터치 스크롤 잠금(touch-none)과 포인터 이벤트가 적용되어 있어, 스마트폰에서도 화면이 밀리지 않고 손가락으로 원하는 영역을 정확하게 마스킹할 수 있습니다.",
        },
        {
          q: "신분증 얼굴 사진도 함께 모자이크 처리할 수 있나요?",
          a: "네. 편집 화면 아래의 '얼굴 자동 모자이크 (AI)' 옵션을 켜면 로컬 AI가 신분증 속 얼굴까지 자동으로 탐지해 함께 가려줍니다.",
        },
      ]}
      relatedLinks={[
        {
          href: "/face-blur",
          title: "AI 얼굴 자동 모자이크",
          desc: "단체 사진 얼굴 자동 탐지 + 주인공만 클릭 해제",
        },
        {
          href: "/insurance-receipt",
          title: "실손보험 영수증 압축",
          desc: "병원 영수증·진단서 여러 장 500KB 일괄 압축",
        },
        {
          href: "/gov24-id",
          title: "정부24 주민등록증 사진",
          desc: "413×531px · 100KB 이하 공식 규격 변환",
        },
      ]}
    />
  );
}
