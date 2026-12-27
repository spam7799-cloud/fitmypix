import type { Metadata } from "next";
import { HomeDirectory } from "@/components/home/HomeDirectory";
import { getAllPresets } from "@/lib/presets";

export const metadata: Metadata = {
  title: {
    absolute:
      "FitMyPix — 서버 전송 0% 로컬 AI 여권사진·얼굴 모자이크·신분증 가리기·용량 압축",
  },
  description:
    "얼굴·신분증 자동 모자이크부터 집에서 만드는 AI 여권사진 화이트 배경(4×6 인화지 8장), 정부24·큐넷 사진 크기·KB 용량 압축, 아이폰 HEIC 변환까지. 사진이 외부 서버로 단 1바이트도 나가지 않는 100% 브라우저 로컬 AI 사진·프라이버시 툴.",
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
      "FitMyPix — 서버 전송 0% 올인원 로컬 AI 여권사진 · 얼굴 모자이크 · 리사이징",
    description:
      "얼굴·신분증 자동 모자이크, AI 화이트 배경 여권사진(4×6 8장), KB 용량 압축까지 설치 없이 브라우저에서 100% 로컬 처리.",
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
