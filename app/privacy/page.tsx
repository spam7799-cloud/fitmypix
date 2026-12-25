import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description:
    "FitMyPix는 모든 이미지를 사용자 브라우저 내부에서만 처리하며 어떠한 사진 파일도 외부 서버로 전송하거나 저장하지 않습니다.",
  alternates: {
    canonical: `${SITE_URL}/privacy`,
    languages: {
      ko: `${SITE_URL}/privacy`,
      en: `${SITE_URL}/en/privacy`,
      "x-default": `${SITE_URL}/en/privacy`,
    },
  },
  openGraph: {
    title: "개인정보처리방침 | FitMyPix",
    description:
      "FitMyPix는 모든 이미지를 사용자 브라우저 내부에서만 처리하며 어떠한 사진 파일도 외부 서버로 전송하거나 저장하지 않습니다.",
    url: `${SITE_URL}/privacy`,
    siteName: "FitMyPix",
    type: "website",
    locale: "ko_KR",
  },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B7280] transition-colors hover:text-[#3B6EF6]"
      >
        <ArrowLeft className="h-4 w-4" />
        홈으로 돌아가기
      </Link>

      <article className="mt-6 rounded-3xl border border-slate-100 bg-white p-7 shadow-sm sm:p-10">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          100% 브라우저 로컬 처리
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
          개인정보처리방침
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">최종 수정일: 2026년 12월 13일</p>

        <div className="mt-8 space-y-8 text-base leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              1. 이미지 파일의 미수집 및 로컬 처리 원칙
            </h2>
            <p className="mt-2 text-[#6B7280]">
              FitMyPix(https://fitmypix.com)는 회원가입, 로그인, 데이터베이스 서버를
              운영하지 않는 정적 웹 유틸리티입니다. 사용자가 업로드하는 모든 증명사진,
              여권 사진, 비자 사진, 의료 영수증 등의 이미지 파일은 전적으로 사용자의
              브라우저(기기 메모리) 내부에서만 변환·압축되며, 외부 서버로 절대 전송되거나
              저장되지 않습니다.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              2. 브라우저 데이터 및 임시 객체 관리
            </h2>
            <p className="mt-2 text-[#6B7280]">
              이미지 변환 과정에서 브라우저 내부에 생성되는 임시 미리보기 URL(Object URL)은
              다른 사진을 선택하거나 브라우저 탭을 닫는 즉시 메모리에서 파기됩니다.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              3. 광고 및 접속 통계 쿠키 안내
            </h2>
            <p className="mt-2 text-[#6B7280]">
              서비스 무료 운영을 위해 Google AdSense 등 제3자 광고 네트워크 및 기본 웹
              트래픽 분석 도구가 사용될 수 있습니다. 제3자 광고 사업자는 쿠키를 사용해
              사용자의 이전 방문 기록을 바탕으로 맞춤형 광고를 게재할 수 있으며, 사용자는
              Google 광고 설정 또는 브라우저 쿠키 설정에서 맞춤형 광고를 언제든 해제할 수
              있습니다.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              4. 방침 변경 및 문의
            </h2>
            <p className="mt-2 text-[#6B7280]">
              본 개인정보처리방침은 법령이나 서비스 정책 변경에 따라 수정될 수 있으며,
              변경 시 본 페이지를 통해 고지합니다. 서비스 이용 및 개인정보 관련 문의는
              아래 공식 이메일로 연락해 주세요.
            </p>
            <p className="mt-3 text-sm font-semibold text-[#111827]">
              공식 문의 이메일:{" "}
              <a
                href="mailto:contact@fitmypix.com"
                className="text-[#3B6EF6] underline underline-offset-2 hover:text-[#2554D6]"
              >
                contact@fitmypix.com
              </a>
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
