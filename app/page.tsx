import type { Metadata } from "next";
import { HomeDirectory } from "@/components/home/HomeDirectory";
import { getAllPresets } from "@/lib/presets";

export const metadata: Metadata = {
  title: {
    absolute:
      "FitMyPix — 사진을 올리지 않고 제출처에 맞게 끝내는 로컬 사진·프라이버시 도구",
  },
  description:
    "사진 파일은 서버로 전송되지 않습니다 (기기 내 브라우저 처리). 원본 배경 유지 여권·주민등록증·운전면허 규격 맞춤, KB 용량 압축, 불투명 신분증 가리기, 프로필 배경 편집을 무료로 이용하세요.",
  alternates: {
    canonical: "https://fitmypix.com",
    languages: {
      ko: "https://fitmypix.com",
      en: "https://fitmypix.com/en",
      "zh-Hans": "https://fitmypix.com/zh",
      "x-default": "https://fitmypix.com/en",
    },
  },
  openGraph: {
    title:
      "FitMyPix — 사진을 올리지 않고, 제출처에 맞게 끝낸다",
    description:
      "사진 파일은 서버로 전송되지 않습니다 (기기 내 브라우저 처리). 원본 배경 유지 여권·신분증 규격 맞춤, KB 용량 압축, 신분증 가리기까지 무료로 이용하세요.",
    url: "https://fitmypix.com",
    siteName: "FitMyPix",
    type: "website",
    locale: "ko_KR",
  },
  twitter: {
    card: "summary",
    title: "FitMyPix — 서버 전송 0% 로컬 AI 여권사진·모자이크·리사이징 툴",
    description:
      "얼굴 자동 모자이크, 신분증 마스킹, AI 여권사진 화이트 배경, KB 용량 압축을 외부 서버 전송 없이 내 기기에서 바로 처리하세요.",
  },
};

export default function HomePage() {
  const allPresets = getAllPresets();

  return <HomeDirectory presets={allPresets} />;
}
