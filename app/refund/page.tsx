import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ReceiptText, ShieldCheck } from "lucide-react";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title: "환불정책 (Refund Policy)",
  description:
    "FitMyPix 유료 디지털 상품·플랜 결제 시 적용되는 환불 기준, LemonSqueezy 결제 대행 안내 및 문의 채널(contact@fitmypix.com)을 안내합니다.",
  alternates: {
    canonical: `${SITE_URL}/refund`,
    languages: {
      ko: `${SITE_URL}/refund`,
      en: `${SITE_URL}/en/refund`,
      "x-default": `${SITE_URL}/en/refund`,
    },
  },
  openGraph: {
    title: "환불정책 (Refund Policy) | FitMyPix",
    description:
      "FitMyPix 디지털 상품 환불 기준(14일 이내 미사용 시 환불 초안) 및 공식 문의 안내.",
    url: `${SITE_URL}/refund`,
    siteName: "FitMyPix",
    type: "website",
    locale: "ko_KR",
  },
};

export default function RefundPage() {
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
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
            <ReceiptText className="h-4 w-4 text-[#3B6EF6]" />
            환불 및 결제 안내
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            서버 전송 0% · 브라우저 로컬 처리
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
          환불정책
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          최종 수정일: 2026년 12월 30일
        </p>

        <div className="mt-8 space-y-8 text-base leading-relaxed">
          {/* [검토 필요] 현재 무료 제공 범위 및 향후 유료 플랜/라이선스 출시 시 상품 명칭·가격 구조 확정 필요 */}
          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              1. 무료 기능 및 유료 디지털 상품 안내
            </h2>
            <p className="mt-2 text-[#6B7280]">
              FitMyPix(https://fitmypix.com)의 핵심 사진 규격 변환, 용량 압축,
              로컬 AI 배경 제거·모자이크 기능은 사용자 기기 브라우저 안에서
              100% 로컬 처리(서버 전송 0%)되며 별도 결제 없이 이용할 수 있습니다.
              본 환불정책은 FitMyPix가 추후 제공하는 유료 디지털 플랜, 라이선스
              또는 부가 기능 구매에 적용됩니다.
            </p>
          </section>

          {/* [검토 필요] 14일 환불 기한, '미사용' 판단 기준(라이선스 키 미활성화/크레딧 미소진 등), 전자상거래법 청약철회 예외 조항 검토 필요 */}
          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              2. 환불 가능 기준 (14일 이내 미사용 시 환불)
            </h2>
            <ul className="mt-2.5 list-disc space-y-2 pl-5 text-[#6B7280]">
              <li>
                <strong className="text-[#111827]">
                  구매 후 14일 이내 미사용 건:
                </strong>{" "}
                결제 완료일로부터 14일 이내에 디지털 라이선스 또는 유료 기능을
                사용하지 않은 경우 전액 환불을 요청할 수 있습니다.
              </li>
              <li>
                <strong className="text-[#111827]">
                  기술적 결함 또는 중복 결제:
                </strong>{" "}
                서비스의 중대한 기술적 오류로 정상 이용이 불가능하거나 동일
                주문이 중복 결제된 경우, 확인 후 신속하게 환불해 드립니다.
              </li>
              <li>
                <strong className="text-[#111827]">
                  디지털 상품 특성상 제한:
                </strong>{" "}
                디지털 콘텐츠·크레딧·일회성 이용권이 이미 제공되어 정상적으로
                사용·소진된 경우에는 관계 법령이 허용하는 범위 내에서 환불이
                제한될 수 있습니다.
              </li>
            </ul>
          </section>

          {/* [검토 필요] LemonSqueezy 스토어 승인 후 Merchant of Record 표기 및 구독 해지/갱신 환불 기준(정기결제 도입 시) 최종 확인 필요 */}
          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              3. 결제 대행(Merchant of Record) 안내
            </h2>
            <p className="mt-2 text-[#6B7280]">
              유료 상품 결제는 글로벌 결제 대행사{" "}
              <strong className="text-[#111827]">LemonSqueezy</strong>가
              Merchant of Record(공식 판매 대행)로 처리합니다. 결제 승인,
              영수증 발행, 부가가치세(VAT)·세금 정산 및 환불 처리는
              LemonSqueezy의 결제 시스템과 구매자 보호 정책에 따라 안전하게
              진행되며, FitMyPix는 사용자의 신용카드 번호 등 결제 민감 정보를
              직접 저장하지 않습니다.
            </p>
          </section>

          {/* [검토 필요] 영업일 기준 환불 회신·처리 기한(2~3영업일 / 카드사 5~10영업일) 및 운영자/사업자 정보 표기 여부 확인 필요 */}
          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              4. 환불 신청 방법 및 처리 기간
            </h2>
            <p className="mt-2 text-[#6B7280]">
              환불을 원하시는 경우 구매 시 사용한 이메일 주소, LemonSqueezy 주문
              번호(Order ID), 환불 사유를 적어 아래 공식 이메일로 보내주세요.
              접수 후 영업일 기준 2~3일 이내에 확인하여 답변드리며, 환불 승인 후
              실제 결제 수단 반영까지는 카드사·결제사 정책에 따라 영업일 기준
              5~10일이 소요될 수 있습니다.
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

          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              5. 오픈소스 모델 라이선스 및 관련 정책
            </h2>
            <p className="mt-2 text-[#6B7280]">
              FitMyPix의 브라우저 로컬 AI 기능은 상업적 이용이 허용된 오픈소스
              라이선스 모델인 Google MediaPipe FaceDetector(Apache 2.0),
              Tesseract.js(Apache 2.0), MODNet(Apache 2.0), ONNX Runtime
              Web(MIT)을 사용합니다. 서비스 이용 및 개인정보 보호 원칙은{" "}
              <Link
                href="/terms"
                className="font-semibold text-[#3B6EF6] underline underline-offset-2 hover:text-[#2554D6]"
              >
                이용약관
              </Link>{" "}
              및{" "}
              <Link
                href="/privacy"
                className="font-semibold text-[#3B6EF6] underline underline-offset-2 hover:text-[#2554D6]"
              >
                개인정보처리방침
              </Link>
              에서 확인하실 수 있습니다.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
