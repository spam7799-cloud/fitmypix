import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title: "이용약관",
  description: "FitMyPix 이미지 규격 변환 웹 유틸리티 이용약관입니다.",
  alternates: {
    canonical: `${SITE_URL}/terms`,
    languages: {
      ko: `${SITE_URL}/terms`,
      en: `${SITE_URL}/en/terms`,
      "x-default": `${SITE_URL}/en/terms`,
    },
  },
  openGraph: {
    title: "이용약관 | FitMyPix",
    description: "FitMyPix 이미지 규격 변환 웹 유틸리티 이용약관입니다.",
    url: `${SITE_URL}/terms`,
    siteName: "FitMyPix",
    type: "website",
    locale: "ko_KR",
  },
};

export default function TermsPage() {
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
        <h1 className="text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
          이용약관
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">최종 수정일: 2026년 12월 30일</p>

        <div className="mt-8 space-y-8 text-base leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-[#111827]">1. 목적</h2>
            <p className="mt-2 text-[#6B7280]">
              본 약관은 FitMyPix(https://fitmypix.com)가 제공하는 브라우저 기반 이미지
              크기·용량 변환 서비스의 이용 조건과 책임 범위를 규정합니다.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#111827]">2. 서비스의 성격</h2>
            <p className="mt-2 text-[#6B7280]">
              FitMyPix는 사용자가 보유한 이미지의 픽셀 크기, 용량(KB), 파일 형식(JPG),
              DPI 메타데이터 맞춤과 로컬 AI 기반 배경 제거·여권사진 화이트 배경·얼굴
              모자이크·신분증 마스킹 기능을 제공하는 웹 도구입니다. 모든 이미지 변환과
              AI 추론은 사용자 기기의 브라우저 내에서 100% 로컬로 수행되며 외부 서버로
              사진이 전송되지 않습니다(서버 전송 0%).
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              3. 심사 통과 및 책임의 한계
            </h2>
            <p className="mt-2 text-[#6B7280]">
              각 정부 기관, 시험 주관처, 대사관 및 보험사의 사진 규격 정책은 예고 없이
              변경될 수 있으며, 배경색·그림자·안경 빛 반사·표정·복장 등 시각적 심사 기준은
              최종적으로 사용자가 직접 확인해야 합니다. FitMyPix는 제출처의 최종 심사 결과
              또는 반려로 인한 직·간접적 손해에 대해 법적 책임을 지지 않습니다.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              4. 저작권 및 이용 제한
            </h2>
            <p className="mt-2 text-[#6B7280]">
              사용자는 적법하게 이용 권한을 보유한 이미지 파일에 한해 본 서비스를 이용해야
              합니다. 서비스의 소스코드, 디자인, 문서 콘텐츠에 대한 권리는 FitMyPix에
              귀속됩니다.
            </p>
          </section>

          {/* [검토 필요] 유료 상품 도입 시 LemonSqueezy 결제 대행 및 환불정책 연결 조항 최종 검토 필요 */}
          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              5. 유료 상품 결제 및 환불
            </h2>
            <p className="mt-2 text-[#6B7280]">
              FitMyPix의 핵심 기능은 무료로 제공되며, 추후 유료 디지털 플랜 또는
              라이선스를 구매하는 경우 결제는 공식 판매 대행사(Merchant of Record)인
              LemonSqueezy를 통해 처리됩니다. 환불 기준과 절차는 별도의{" "}
              <Link
                href="/refund"
                className="font-semibold text-[#3B6EF6] underline underline-offset-2 hover:text-[#2554D6]"
              >
                환불정책
              </Link>
              을 따릅니다.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              6. 오픈소스 모델 라이선스 및 문의
            </h2>
            <p className="mt-2 text-[#6B7280]">
              본 서비스의 로컬 AI 기능은 상업적 이용이 허용된 오픈소스 모델인 Google
              MediaPipe FaceDetector(Apache 2.0), Tesseract.js(Apache 2.0),
              MODNet(Apache 2.0), ONNX Runtime Web(MIT)을 사용합니다. 약관 및 서비스
              이용 문의는 아래 공식 이메일로 연락해 주세요.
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
