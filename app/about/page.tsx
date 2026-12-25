import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Cpu,
  Globe,
  Lock,
  Mail,
  ShieldCheck,
  Terminal,
} from "lucide-react";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title: "서비스 소개 (About) — 서버 전송 없는 100% 브라우저 로컬 사진 변환기",
  description:
    "FitMyPix는 관공서·자격증·해외 비자 사진 규격 변환과 HEIC→JPG 변환을 외부 서버 전송 없이 브라우저 안에서 100% 로컬 처리하는 1인 개발 무료 웹 유틸리티입니다.",
  alternates: {
    canonical: `${SITE_URL}/about`,
    languages: {
      ko: `${SITE_URL}/about`,
      en: `${SITE_URL}/en/about`,
      "x-default": `${SITE_URL}/en/about`,
    },
  },
  openGraph: {
    title: "서비스 소개 (About) | FitMyPix",
    description:
      "외부 서버 전송 0바이트. HTML5 Canvas와 9단계 이진 탐색 압축으로 여권·비자·원서 사진 규격을 안전하게 맞추는 1인 개발 무료 웹 유틸리티 FitMyPix를 소개합니다.",
    url: `${SITE_URL}/about`,
    siteName: "FitMyPix",
    type: "website",
    locale: "ko_KR",
  },
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B7280] transition-colors hover:text-[#3B6EF6]"
      >
        <ArrowLeft className="h-4 w-4" />
        홈으로 돌아가기
      </Link>

      {/* v1.4 다크 글로우 히어로 헤더 카드 */}
      <section className="hero-dark-glow relative mt-6 overflow-hidden rounded-3xl p-7 text-white shadow-sm sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-indigo-500/25 blur-3xl"
        />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 backdrop-blur-md">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>서버 전송 0 byte · 100% 브라우저 로컬 처리</span>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            FitMyPix 서비스 소개
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-indigo-100/85 sm:text-base">
            정부24 여권·주민등록증, 큐넷 자격증, 해외 비자 사진의 까다로운
            픽셀·용량(KB) 규격을 개인정보 유출 걱정 없이 누구나 몇 초 만에 맞출
            수 있도록 만든 무료 웹 유틸리티입니다.
          </p>
        </div>
      </section>

      <article className="mt-6 space-y-6">
        {/* 1. 제작 배경 */}
        <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-[#3B6EF6]">
              <Lock className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
              1. 제작 배경
            </h2>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-[#6B7280] sm:text-base">
            온라인으로 여권 재발급, 국가자격증 원서접수, 해외 비자 신청을 진행할
            때마다 기관마다 다른 픽셀 비율과 20KB·50KB·100KB·240KB 같은 엄격한
            용량 제한 때문에 사진 업로드가 반려되는 경우가 많습니다. 게다가
            기존 무료 변환 사이트 대부분은 민감한 여권·신분증 얼굴 사진을 외부
            서버에 업로드해야 하는 구조여서 개인정보 보관 여부가 늘 불안했습니다.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#6B7280] sm:text-base">
            FitMyPix는 이 불편과 보안 불안을 한 번에 해결하기 위해 1인 개발자가
            직접 설계·운영하는 정적 웹 유틸리티입니다. 회원가입이나 프로그램 설치
            없이 브라우저를 열자마자 공식 규격에 맞춰 변환할 수 있습니다.
          </p>
        </section>

        {/* 2. 기술적 보안 아키텍처 & 직접 검증 방법 */}
        <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Cpu className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
              2. 기술적 보안 아키텍처 (서버 전송 0바이트)
            </h2>
          </div>

          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#6B7280] sm:text-base">
            <li className="rounded-2xl bg-[#F4F6FA] p-4">
              <strong className="text-[#111827]">
                HTML5 Canvas 로컬 크롭·리사이즈:
              </strong>{" "}
              선택한 제출처의 정확한 픽셀 비율(예: 413×531px, 600×600px)에 맞춰
              사용자 기기 브라우저 메모리 안에서 직접 자르고 렌더링합니다.
            </li>
            <li className="rounded-2xl bg-[#F4F6FA] p-4">
              <strong className="text-[#111827]">
                9단계 이진 탐색 KB 정밀 압축 &amp; 300DPI 패치:
              </strong>{" "}
              목표 최대 용량(KB)을 넘지 않으면서 화질을 최대한 유지하는 JPG
              품질을 9단계 이진 탐색으로 자동 계산하고, JFIF 헤더에 300DPI
              메타데이터를 삽입합니다.
            </li>
            <li className="rounded-2xl bg-[#F4F6FA] p-4">
              <strong className="text-[#111827]">
                브라우저 내 로컬 HEIC 변환:
              </strong>{" "}
              아이폰 <code>.heic</code>·<code>.heif</code> 사진을 올릴 때만
              경량 디코더를 브라우저에 동적으로 불러와 서버 전송 없이 표준 JPG로
              변환합니다.
            </li>
          </ul>

          <div className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-[#111827]">
              <Terminal className="h-4 w-4 text-[#3B6EF6]" />
              직접 무전송(0 byte) 검증하는 방법
            </p>
            <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-[#374151] sm:text-sm">
              <li>
                PC 브라우저에서 <code>F12</code>(또는 <code>Ctrl+Shift+I</code> /{" "}
                <code>Cmd+Option+I</code>)를 눌러 개발자 도구를 열고{" "}
                <strong>Network(네트워크)</strong> 탭을 선택합니다.
              </li>
              <li>
                네트워크 기록을 비운 뒤 FitMyPix에 사진을 선택하고 크롭·압축·저장을
                진행합니다.
              </li>
              <li>
                이미지 파일이 외부 도메인으로 업로드(<code>POST</code>/<code>PUT</code>)되는
                요청이 단 한 건도 발생하지 않음을 직접 확인할 수 있습니다. 페이지를
                연 뒤 인터넷 연결을 끊은 오프라인 상태에서도 변환이 동일하게
                동작합니다.
              </li>
            </ol>
          </div>
        </section>

        {/* 3. 지원 규격 범위 및 운영 원칙 */}
        <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <Globe className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
              3. 지원 규격 범위 및 운영 원칙
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-[#F4F6FA] p-4">
              <p className="text-xs font-semibold text-[#6B7280]">한국어 (/)</p>
              <p className="mt-1 text-lg font-extrabold text-[#111827]">
                15종 규격
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                정부24 여권·주민등록증, 큐넷, 한능검, 공무원, 이력서, K-ETA,
                실손보험, HEIC 변환 등
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-[#F4F6FA] p-4">
              <p className="text-xs font-semibold text-[#6B7280]">
                English (/en)
              </p>
              <p className="mt-1 text-lg font-extrabold text-[#111827]">
                10종 규격
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                US Visa DS-160, UK/EU·캐나다·인도 비자, K-ETA, 20KB·50KB·100KB
                압축, HEIC 변환
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-[#F4F6FA] p-4">
              <p className="text-xs font-semibold text-[#6B7280]">
                简体中文 (/zh)
              </p>
              <p className="mt-1 text-lg font-extrabold text-[#111827]">
                8종 규격
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                중국 여권·1촌 증명사진, 미국·영국/EU·한국 비자, K-ETA, 100KB
                압축, HEIC 변환
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#6B7280] sm:text-base">
            FitMyPix는 앞으로도{" "}
            <strong className="text-[#111827]">
              회원가입 없음 · 워터마크 없음 · 사진 서버 미저장
            </strong>{" "}
            원칙을 유지하며, 각 기관의 최신 공식 규격 변경 사항을 지속적으로
            반영해 나가겠습니다.
          </p>
        </section>

        {/* 4. 공식 문의 채널 */}
        <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Mail className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
              4. 공식 문의 채널
            </h2>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-[#6B7280] sm:text-base">
            새로운 제출처 규격 추가 요청, 오류 제보, 서비스 이용 문의는 아래 공식
            이메일로 보내주시면 확인 후 답변드리겠습니다.
          </p>
          <p className="mt-3 text-sm font-bold text-[#111827] sm:text-base">
            공식 이메일:{" "}
            <a
              href="mailto:contact@fitmypix.com"
              className="text-[#3B6EF6] underline underline-offset-2 hover:text-[#2554D6]"
            >
              contact@fitmypix.com
            </a>
          </p>
        </section>
      </article>
    </main>
  );
}
