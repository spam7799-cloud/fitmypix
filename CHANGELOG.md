# FitMyPix 변경 일지 (CHANGELOG)

`fitmypix.com`의 디자인 변화와 기능 업데이트 이력을 최신순으로 기록합니다.
원하는 시점으로 안전하게 되돌리고 싶을 때 아래 **버전 태그**를 말씀해 주세요.

---

## `fix/policy-audit` — 2027-01-02 (신규 웹서비스 정책 감사 WARN 3건 일괄 보완)

- **디자인·UI 변경점**
  - 화면·디자인·레이아웃 변경 없음 (기존 `v2.3` UI 및 First Load JS 경량 구조 그대로 유지)
- **기능·SEO·운영 보안 변경점**
  - **독립 분석 환경 & `.env.example` 신설**: 최소 권한 Cloudflare 읽기 전용 토큰 안내 템플릿(`.env.example`)과 프로젝트 자체 `.env`만 참조하는 `scripts/cf-analytics.mjs` 및 `npm run analytics` 스크립트 추가
  - **검색엔진 소유 확인 환경변수 통일**: `app/layout.tsx`의 `NAVER_SITE_VERIFICATION`을 환경변수 우선 + 기존 인증 코드 안전 폴백으로 전환하고, `GOOGLE_SITE_VERIFICATION` 조건부 자동 출력 추가
  - **프리뷰 도메인 색인 방어**: Cloudflare Pages 배포 환경에 맞춰 `public/_headers`에 `https://*.pages.dev/*` 대상 `X-Robots-Tag: noindex, nofollow` 헤더 추가
  - **프로젝트 핵심 불변선 명문화**: `GEMINI.md`에 로컬 0바이트·정적 빌드(`output: 'export'`), 동적 임포트 번들 보호, HTTPS 절대경로 SEO, 기본 무료·MoR 중립 결제 원칙 추가
- **변경된 주요 파일**
  - `.env.example`, `scripts/cf-analytics.mjs`, `package.json`, `app/layout.tsx`, `public/_headers`, `GEMINI.md`, `CHANGELOG.md`

---

## `v2.3-compliance-v2` — 2026-12-31 (규정 준수 · 신뢰 문구 교정 · 가리기 안전성 · 홈/메뉴 UX · 모바일 저장 폴백 개편)

- **디자인·UI 변경점**
  - 상단 GNB를 **4개 핵심 메뉴(`제출용 사진 · 용량·변환 · 가리기 · 배경 편집`)**로 단순화(KO/EN/ZH 동시 반영)
  - 국문(`/`)·영문(`/en`) 홈 첫 화면을 **"사진을 올리지 않고, 제출처에 맞게 끝낸다"** 슬로건 + 최상단 **`"어디에 제출하나요?"` 빠른 시작 선택기** + **자주 쓰는 핵심 6개 도구 카드** + 하단 전체 목록·안내 구조로 개편
  - 유료 결제 도입 전 정합성을 위해 `Footer.tsx`에서 `/refund`·`/en/refund` 링크 숨김 처리(`SHOW_REFUND_LINKS = false`, 페이지 파일은 보존)
- **기능·규정 준수·안전성·SEO 변경점**
  - **공식 여권·주민등록증·운전면허증 AI 배경 교체 차단**: `/passport-photo`, `/gov24-passport`, `/gov24-id`, `/driver-license-photo`에서 AI 배경 합성을 비활성화하고 원본 배경 유지 크롭·300DPI·KB 압축·4×6 인화지 배치만 제공(해외 비자·K-ETA도 기본 잠금 및 공식 안내 확인 문구 표기, MODNet 배경 편집 엔진은 이력서·프로필·SNS용 `/remove-background`로 유지)
  - **가리기 안전성 & 스크립트 격리**: `/id-masking`을 완전 불투명 검은 박스(`solid`)로 고정, `/face-blur`에 문자·번호판 불투명 박스 권장 안내 및 저장 전 직접 확인 경고 배치, `/id-masking`에서 `AdSlot` 제거 및 `data-script-isolation="id-masking"` 격리 적용
  - **과장·불일치 문구 교정**: `"사진관 2만 원 아끼기"`, `"1바이트"`, `"3초 만에"` 등 문구를 `"사진 파일은 서버로 전송되지 않습니다 (기기 내 브라우저 처리)"`, `"기기 환경에 따라 처리 시간이 달라질 수 있습니다"`로 교정
  - **모바일 저장 폴백 & 공식 출처 슬롯**: iOS Safari·카카오톡 등 인앱 브라우저용 길게 눌러 저장하기/외부 브라우저 열기 폴백(`MobileSaveFallback.tsx`)을 주요 5개 도구에 적용, 규격표에 `공식 출처: [공식 출처 확인 필요]` · `최종 확인일: [확인 필요]` 슬롯 추가
- **변경된 주요 파일**
  - `components/wizard/MobileSaveFallback.tsx`, `components/wizard/WizardBackgroundOption.tsx`, `components/passport/PassportPhotoMaker.tsx`, `components/privacy/PrivacyBlurEditor.tsx`, `components/privacy/PrivacyPageShell.tsx`, `components/background/BackgroundEditor.tsx`, `components/wizard/SinglePhotoWizard.tsx`, `components/wizard/EnSinglePhotoWizard.tsx`, `components/layout/Header.tsx`, `components/layout/Footer.tsx`, `components/home/HomeDirectory.tsx`, `components/home/EnHomeDirectory.tsx`, `components/home/ZhHomeDirectory.tsx`, `components/seo/PresetSeoGuide.tsx`, `components/seo/EnPresetSeoGuide.tsx`, `app/page.tsx`, `app/zh/page.tsx`, `app/passport-photo/page.tsx`, `app/en/passport-photo/page.tsx`, `app/remove-background/page.tsx`, `app/[slug]/page.tsx`, `app/en/[slug]/page.tsx`, `CHANGELOG.md`

---

## `v2.2-lemon-squeezy-policies` — 2026-12-31 (LemonSqueezy 심사 대비 정책 페이지 3종 구축 및 죽은 SNS 링크 전수 점검)

- **디자인·UI 변경점**
  - 국문(`/refund`)·영문(`/en/refund`) 환불정책 페이지 신설 및 푸터에 3종 정책 링크(`개인정보처리방침 · 이용약관 · 환불정책` / `Privacy Policy · Terms of Service · Refund Policy`) 깔끔하게 연결
  - 기존 `/terms`·`/privacy`·`/en/terms`·`/en/privacy` 페이지를 중복 생성 없이 보완(서버 전송 0% 로컬 AI 처리 원칙, EXIF 자동 삭제, `contact@fitmypix.com`, LemonSqueezy 결제 대행 안내, 오픈소스 모델 라이선스 고지 추가)
- **기능·SEO 변경점**
  - 코드베이스 전체에서 죽은 인스타그램 링크·아이콘·`sameAs` 0건 전수 확인
  - `Header.tsx` 언어 전환 스위치에 `/refund` ↔ `/en/refund` 매핑 추가 및 `app/sitemap.ts`에 신규 2개 정책 URL 반영(총 56개 URL)
  - 유료 결제·환불 초안 문구 위치마다 `{/* [검토 필요] ... */}` 코드 주석 표기
- **변경된 주요 파일**
  - `app/refund/page.tsx`, `app/en/refund/page.tsx`, `app/terms/page.tsx`, `app/privacy/page.tsx`, `app/en/terms/page.tsx`, `app/en/privacy/page.tsx`, `components/layout/Footer.tsx`, `components/layout/Header.tsx`, `app/sitemap.ts`, `CHANGELOG.md`

---

## `chore/remote-env-setup` — 2026-12-30 (원격 클라우드 에이전트용 `.agents/environment.json` 환경 구성)

- **디자인·UI 변경점**
  - 화면·디자인 변경 없음 (기존 `v2.1.2` UI 그대로 유지)
- **기능·SEO 변경점**
  - 원격 에이전트의 새 클라우드 샌드박스에서 의존성 설치(`npm ci`), 타입 검사(`npm run typecheck`), 정적 빌드(`npm run build`)를 자동으로 완료·검증하도록 `.agents/environment.json` 추가 (비밀 키·토큰 미포함)
- **변경된 주요 파일**
  - `.agents/environment.json`, `CHANGELOG.md`

---

## `v2.1.2-hero-gradient-fade` — 2026-12-28 (한·영·중 메인 히어로 다크 네이비 ↔ 라이트 섹션 8단계 이징 그라데이션 연결)

- **디자인·UI 변경점**
  - 한국어(`/`), 영문(`/en`), 중국어(`/zh`) 메인 페이지의 상단 다크 네이비 히어로(`#07061A → #120D36`)와 하단 라이트 섹션(`#F4F6FA`) 사이의 직선 경계를 제거하고, 순수 CSS **8단계 이징 수직 그라데이션(`.hero-bottom-fade`)**으로 안개처럼 자연스럽게 연결
  - 전환 구간 위에 놓이는 `01~05` 소형 글래스 카드에 전용 다크 반투명 보정과 부드러운 하단 그림자(`.glass-hero-card-float`)를 적용해 흰색 텍스트 가독성과 부유 입체감 확보
- **기능·SEO 변경점**
  - URL 라우팅, SEO 메타태그, `sitemap.xml`, 로컬 이미지 변환 로직, `COOP/COEP` 미사용, First Load JS 용량 및 CLS 0 그대로 유지
- **변경된 주요 파일**
  - `app/globals.css`, `components/home/HomeDirectory.tsx`, `components/home/EnHomeDirectory.tsx`, `components/home/ZhHomeDirectory.tsx`, `CHANGELOG.md`

---

## `v2.1.1-site-monitor` — 2026-12-28 (무인 라이브 감시 스크립트 & GitHub Actions 장애 알림 추가)

- **디자인·UI 변경점**
  - 화면·디자인 변경 없음 (기존 v2.1 UI 그대로 유지)
- **기능·SEO 변경점**
  - `npm run monitor`(`scripts/site-monitor.mjs`) 추가 — `robots.txt` · `sitemap.xml` 전체 54개 URL `200 OK` · `www → 루트` 301 리다이렉트 · `http → https` 리다이렉트 점검 · `COOP/COEP` 미사용 · 로컬 AI 워커 및 외부 CDN(MODNet FP16 / ONNX Runtime Web) 가용성 일괄 검증
  - `.github/workflows/site-monitor.yml` 추가 — 매일 오전 9시(KST) 자동 점검, 이상 감지 시 중복 방지 GitHub 장애 이슈 자동 생성(복구 시 자동 종료)
- **변경된 주요 파일**
  - `scripts/site-monitor.mjs`, `.github/workflows/site-monitor.yml`, `package.json`, `CHANGELOG.md`

---

## `v2.1-bg-remover` — 2026-12-27 (AI 배경 제거·변경 기능을 일반 사진 및 모든 단일 사진 프리셋으로 확장)

- **디자인·UI 변경점**
  - 일반 사진 전용 AI 배경 제거·변경 페이지(`/remove-background`, `/en/remove-background`) 신설 — 원본 비율 유지, 투명(PNG), 단색(6종 스와치+자유 컬러피커), 그라데이션(4종), 배경 흐림(아웃포커싱), 내 배경 사진 합성, 경계선 다듬기 슬라이더, 원본/결과 비교 토글 제공
  - 기존 모든 단일 사진 프리셋(`SinglePhotoWizard`, `EnSinglePhotoWizard`) 2단계 크롭 화면에 선택형 **`AI 배경 변경 (원본 유지 / 순백 / 연하늘 / 연회색 / 직접 색상)`** 옵션 추가
  - 상단 GNB(데스크톱·모바일)에 **`배경 제거·변경`**(`Remove BG`) 메뉴 추가 및 메인 히어로 AI 쇼케이스를 4열(`여권사진 · 배경 제거·변경 · 얼굴 모자이크 · 신분증 마스킹`)로 확장
  - `/passport-photo`, `/en/passport-photo` 하단 연관 도구에 일반 사진 배경 제거·변경 바로가기 추가
- **기능·SEO 변경점**
  - `lib/backgroundEngine.ts` 공용 엔진으로 MODNet FP16(Apache 2.0) Web Worker 싱글톤 공유 및 비정방형(가로/세로 긴 사진) 가장자리 패딩 추론 지원
  - 단일 사진 프리셋에서는 배경색 선택 시에만 `@/lib/backgroundEngine`을 동적 임포트하여 기본 번들 크기 유지 및 기존 px·KB·300DPI 압축 로직 무손상 보존
  - `app/sitemap.ts`에 `/remove-background`, `/en/remove-background` 추가 및 `hreflang`·`canonical`·`FAQPage` JSON-LD 적용 (COOP/COEP 헤더 미사용 유지)
- **변경된 주요 파일**
  - `lib/backgroundEngine.ts`, `lib/passportPhotoEngine.ts`, `components/background/BackgroundEditor.tsx`, `components/wizard/WizardBackgroundOption.tsx`, `components/wizard/SinglePhotoWizard.tsx`, `components/wizard/EnSinglePhotoWizard.tsx`, `app/remove-background/page.tsx`, `app/en/remove-background/page.tsx`, `components/layout/Header.tsx`, `components/home/HomeDirectory.tsx`, `components/home/EnHomeDirectory.tsx`, `app/passport-photo/page.tsx`, `app/en/passport-photo/page.tsx`, `app/sitemap.ts`, `CHANGELOG.md`

---

## `v2.0.1-gnb-privacy-dropdown` — 2026-12-27 (GNB '모자이크·가리기' 호버 드롭다운 · NEW 뱃지 & 메인 01~05 5열 기능 카드 확장)

- **디자인·UI 변경점**
  - 상단 GNB의 `얼굴 모자이크` 메뉴를 **`모자이크·가리기`**(`NEW` 골드 배지 부착)로 개편하고, 호버/클릭 시 3가지 세부 메뉴(`얼굴 자동 모자이크`, `주민번호·서류 가리기`, `자유 영역 블러/모자이크`)와 하단 로컬 신뢰 문구(`🔒 서버 전송 없이 내 기기에서 안전하게 가려집니다`)가 열리는 다크모드 드롭다운 추가 (영문 `Blur & Mask` 및 모바일 햄버거 메뉴 동시 반영)
  - 메인 히어로 하단 기능 카드를 반응형 5열(`01`~`05`) 글래스 카드로 확장하고, 방패 아이콘·`NEW` 배지·`"얼굴·주민번호·서류 안전 가리기"` 부제목이 포함된 **`05. 개인정보·얼굴 모자이크`** 카드 추가
- **기능·SEO 변경점**
  - 기존 52개 URL, SEO 메타·`sitemap.xml`, 모든 로컬 변환·프라이버시·여권사진 엔진 무손상 유지
- **변경된 주요 파일**
  - `components/layout/Header.tsx`, `components/home/HomeDirectory.tsx`, `components/home/EnHomeDirectory.tsx`, `CHANGELOG.md`

---

## `v2.0-platform-home` — 2026-12-27 (v2.0 메인 페이지 전면 개편 — 서버 전송 0% 올인원 로컬 AI 사진·프라이버시 플랫폼)

- **디자인·UI 변경점**
  - 국문(`/`)·영문(`/en`) 첫 화면(Hero)을 **"서버 전송 0% 올인원 로컬 AI 사진·프라이버시 플랫폼"** 브랜드 포지셔닝으로 전면 개편하고, 3종 핵심 신뢰 배지(`서버 전송 0%`, `GPS/EXIF 자동 삭제`, `설치 없이 무료 즉시 실행`) 배치
  - 신규 로컬 AI 킬러 기능 3종(**AI 여권사진 메이커**, **AI 얼굴 자동 모자이크**, **신분증·서류 개인정보 마스킹**)을 `NEW` 배지가 달린 최상단 3열 글래스 쇼케이스 카드로 전면 배치
  - 상단 헤더를 **`여권사진` · `얼굴 모자이크` · `신분증 마스킹` · `리사이징`** 4대 핵심 메뉴로 정리하고, 모바일(390px) 깨짐 방지를 위한 반응형 햄버거 드롭다운 메뉴 추가
  - 기존 17종(국문)·12종(영문) 리사이징·KB 압축·HEIC 변환 프리셋 디렉터리를 중간 섹션에 그대로 유지하고, 하단에 **'왜 FitMyPix인가?' 3단 비교 섹션**(개인정보 유출 0% · 원스톱 업무 해결 · 평생 무료 핵심 기능) 신설
- **기능·SEO 변경점**
  - 국문(`/`)·영문(`/en`) 메인 페이지의 `<title>`, `meta description`, `OpenGraph`, `Twitter` 태그를 AI 여권사진·얼굴 모자이크·신분증 마스킹·Zero-Upload 키워드로 최신화
  - 기존 52개 다국어 URL 및 모든 로컬 변환·프라이버시·여권사진 엔진 무손상 유지, 전역 `COOP/COEP` 헤더 미사용
- **변경된 주요 파일**
  - `app/page.tsx`, `app/en/page.tsx`
  - `components/layout/Header.tsx`, `components/home/HomeDirectory.tsx`, `components/home/EnHomeDirectory.tsx`, `CHANGELOG.md`

---

## `v1.9-passport-maker` — 2026-12-27 (브라우저 로컬 AI 여권사진 메이커 · 화이트 배경 · 4×6 인화지 8장 배치 신설)

- **디자인·UI 변경점**
  - `/passport-photo`, `/en/passport-photo` 전용 4단계 스튜디오 UI(`PassportPhotoMaker`) 신설: 다중 인물 클릭 선택 캔버스 → 반투명 정수리·눈높이·턱선 가이드선 크롭·줌 미세 조정 → 순백색(`#FFFFFF`)·연하늘(`#E8F4FA`)·연회색(`#F2F2F2`) 배경색 선택 및 머리카락 경계선(Halo) 다듬기 슬라이더 → 온라인 1장 + 4×6 인화지 8장(미국 6장) 즉시 다운로드
  - 헤더 내비게이션(`AI 여권사진` / `AI Passport`) 및 메인 바로가기 3종 카드 추가
- **기능·성능·SEO 변경점**
  - **100% Web Worker 로컬 누끼 엔진 (`public/workers/modnet-worker.js`, `lib/passportPhotoEngine.ts`):** 상업적 이용 안전한 **MODNet FP16 ONNX (`12.38 MB`, Apache 2.0)** + **`onnxruntime-web` (MIT, WebGPU 우선 + 단일 스레드 WASM 폴백)** + 브라우저 Cache API 캐싱 + 로딩 진행률(%) 표시 (Cloudflare Pages 25MB 단일 파일 제한 및 애드센스 `COOP/COEP` 무충돌 보장)
  - **공식 3종 규격 & 300 DPI EXIF 삭제 저장:** 한국 여권(`413×531px`, 4×6 8장), 미국 여권/비자(`600×600px`, 4×6 6장), 운전면허/반명함(`354×472px`, 4×6 8장) 모두 300 DPI JFIF 패치 + 얇은 회색 점선 절취선 + EXIF/GPS 자동 삭제 지원
  - **SEO & 사이트맵:** `/passport-photo`, `/en/passport-photo` 상호 `hreflang`, `canonical`, `FAQPage` JSON-LD 4문항, `sitemap.xml` 총 **52개 URL** 반영
- **변경된 주요 파일**
  - `package.json`, `package-lock.json`
  - `public/workers/modnet-worker.js` (신규), `lib/passportPhotoEngine.ts` (신규), `components/passport/PassportPhotoMaker.tsx` (신규)
  - `app/passport-photo/page.tsx` (신규), `app/en/passport-photo/page.tsx` (신규)
  - `app/sitemap.ts`, `components/layout/Header.tsx`, `components/home/HomeDirectory.tsx`, `components/home/EnHomeDirectory.tsx`, `CHANGELOG.md`

---

## `v1.8-ocr-masking` — 2026-12-27 (2단계: 브라우저 로컬 OCR 기반 주민번호 뒷자리·전화번호 자동 마스킹)

- **디자인·UI 변경점**
  - `PrivacyBlurEditor` 보호 옵션 패널에서 1단계 `(준비 중)` 상태였던 **`주민번호 뒷자리 자동 가리기`** (`뒷자리만 / 전체` 즉시 전환 토글 포함) 및 **`전화번호 자동 가리기`** 체크박스 활성화
  - `/id-masking`, `/en/id-masking` 접속 시 **주민번호 뒷자리 자동 가리기 ON + 전화번호 자동 가리기 ON + 검은색 단색 박스**가 기본 선택되도록 연동
  - OCR 진행률(%) 바, 0건 탐지 시 친절한 수동 드래그 안내 토스트, 하단 `Tesseract.js (Apache 2.0)` 오픈소스 라이선스 고지 추가
- **기능·성능·보안 변경점**
  - **로컬 Web Worker OCR 엔진 (`lib/ocrMasking.ts`):** 상업적 안전 라이선스인 `tesseract.js` v5 (Apache 2.0) 동적 임포트, 무거운 `kor` 언어팩 없이 경량 `eng` 모델 + 숫자·구분자 화이트리스트(`0123456789-–—~. `) 적용 (전역 `COOP/COEP` 헤더 미사용)
  - **이미지 전처리 및 정밀 좌표 계산:** 원본 무변경 임시 Canvas에서 흑백 변환(Grayscale) + 대비 1.3배 강화 후 혼동 문자(`O/o→0`, `I/l/|→1`, `S/s→5`, `B→8`) 보정 및 정규식 매칭. 주민번호 뒷자리(`maskX = x + w * 0.46`, `maskW = w * 0.56`)·전체·전화번호 모두 `+6px` 안전 여백 적용
  - 1단계 수동 보정과 완전 통합: OCR 자동 박스도 캔버스 클릭으로 ON/OFF 해제, 마우스/터치 드래그 추가, 실행 취소(Undo), 원본 해상도 EXIF/GPS 삭제 저장 지원
- **변경된 주요 파일**
  - `package.json`, `package-lock.json`, `lib/ocrMasking.ts` (신규)
  - `lib/privacyBlurEngine.ts`, `components/privacy/PrivacyBlurEditor.tsx`, `CHANGELOG.md`

---

## `v1.7-privacy-blur` — 2026-12-27 (올인원 브라우저 로컬 프라이버시 모자이크 1단계 신설)

- **디자인·UI 변경점**
  - 기존 `v1.6` 다크 글로우 히어로 및 46개 페이지 UI를 그대로 유지하면서, 프라이버시 모자이크 전용 통합 편집기(`PrivacyBlurEditor`)와 상단 `얼굴 모자이크` / `Face Blur` 내비게이션·메인 바로가기 카드 추가
  - 3종 마스킹 스타일(모자이크·블러·검은 박스), 강도 슬라이더, AI 모델 로딩 진행률(%) 바, 모바일 터치 드래그(`touch-none` + Pointer Events), 실행 취소(Undo), 2단계 확장 슬롯(`주민번호·전화번호 자동 인식`, `차량 번호판 자동 인식` 준비 중) UI 구현
- **기능·SEO 변경점**
  - **로컬 AI 얼굴 자동 탐지 엔진 (`lib/privacyBlurEngine.ts`):** 상업적 이용 안전한 **Google MediaPipe FaceDetector (Apache 2.0)** 를 동적 임포트(`@mediapipe/tasks-vision`) + 브라우저 Cache API 캐싱 + GPU/CPU 자동 폴백으로 구현 (전역 `COOP/COEP` 헤더 미사용으로 애드센스 충돌 0%)
  - **킬러 인터랙션:** AI 자동 얼굴 모자이크 + 캔버스 위 얼굴 클릭으로 개별 ON/OFF 토글 + 마우스/터치 드래그 수동 마스킹 추가·클릭 삭제 + Canvas 재인코딩 기반 원본 해상도 JPG/PNG 저장(EXIF·GPS 자동 삭제)
  - **하이브리드 SEO 4개 전용 페이지 신설:** `/face-blur`, `/id-masking`, `/en/face-blur`, `/en/id-masking` (각 페이지별 `canonical`, 상호 `hreflang`, 4문항 `FAQPage` JSON-LD, 고유 가이드, 청정구역 `AdSlot` 포함)
  - **`sitemap.xml` 확장:** 신규 4개 URL 반영으로 총 **50개 URL** 정적 생성 (`output: 'export'` 총 **55개 정적 페이지**, 기존 46개 URL 및 메인 First Load JS 무손상 유지)
- **변경된 주요 파일**
  - `package.json`, `lib/privacyBlurEngine.ts` (신규)
  - `components/privacy/PrivacyBlurEditor.tsx` (신규), `components/privacy/PrivacyPageShell.tsx` (신규)
  - `app/face-blur/page.tsx` (신규), `app/id-masking/page.tsx` (신규), `app/en/face-blur/page.tsx` (신규), `app/en/id-masking/page.tsx` (신규)
  - `app/sitemap.ts`, `components/layout/Header.tsx`, `components/home/HomeDirectory.tsx`, `components/home/EnHomeDirectory.tsx`, `CHANGELOG.md`

---

## `v1.6-week2-growth` — 2026-12-25 (2주차 성장 스프린트: 한·영 신규 프리셋 4종 · 완료 화면 연관 3종 추천 · 영문 정책 페이지)

- **디자인·UI 변경점**
  - 기존 `v1.4` 다크 글로우 히어로·4열 슬림 디렉터리·광고 청정구역 여백(`CLS 0`) 유지
  - 한국어 `/compress-photo`에 **50KB / 100KB / 200KB / 500KB 원클릭 퀵 프리셋 버튼** 및 직접 입력 UI 추가
  - 영문 `/en/signature-resizer`에 **140×60px / 200×80px 규격 선택** 및 **10KB–20KB / ≤20KB / ≤10KB** 선택 UI 추가
  - 모든 한국어·영문 변환기(단일·일괄)의 Step 3 완료 화면 하단에 **맥락별 연관 프리셋 3종 슬림 추천 카드**(`CompletionRecommendations`) 추가 (작업 버튼과 충분한 여백 분리로 오클릭 방지)
  - 영문(`/en`)·중문(`/zh`) 푸터의 정책 링크가 영문 전용 `/en/privacy`, `/en/terms`로 직결되도록 개선 및 헤더 언어 전환 지원
- **기능·SEO 변경점**
  - **한국어 신규 프리셋 2종:** `/compress-photo`(사진 용량 줄이기 전용), `/driver-license-photo`(안전운전 통합민원 운전면허증 온라인 갱신·재발급 `350×450px`, `250KB` 이하, `300DPI`) 추가 — 각 600~900자+ 고유 가이드, `FAQPage` JSON-LD 4문항, `/gov24-passport`·`/gov24-id` 상호 내부 링크 연결
  - **영문 신규 프리셋 2종:** `/en/signature-resizer`(전자서명 리사이저 `140×60` / `200×80px`, `10~20KB`), `/en/compress-10kb`(10KB 초저용량 압축 전용) 추가 — 각 500~700 words 고유 가이드(문구 중복 없음), `FAQPage` JSON-LD 4문항, `/en/compress-20kb`·`/en/compress-50kb` 상호 연결
  - **글로벌 애드센스 정책 페이지 보강:** `/en/privacy`, `/en/terms` 신설 및 한국어 `/privacy`, `/terms`와의 상호 `hreflang`(`ko`, `en`, `x-default`)·HTTPS 절대경로 `canonical` 연결
  - **`sitemap.xml` 업데이트:** 신규 6개 URL 포함 총 `46`개 URL 정적 생성 (`output: 'export'` 총 `51`개 정적 페이지, 메인 First Load JS `~115 kB` 유지)
- **변경된 주요 파일**
  - `data/presets.json`, `data/presets.en.json`
  - `app/[slug]/page.tsx`, `app/en/[slug]/page.tsx`
  - `app/en/privacy/page.tsx` (신규), `app/en/terms/page.tsx` (신규), `app/privacy/page.tsx`, `app/terms/page.tsx`
  - `components/wizard/CompletionRecommendations.tsx` (신규)
  - `components/wizard/SinglePhotoWizard.tsx`, `components/wizard/BatchPhotoWizard.tsx`, `components/wizard/EnSinglePhotoWizard.tsx`, `components/wizard/EnBatchPhotoWizard.tsx`
  - `components/seo/PresetSeoGuide.tsx`, `components/seo/EnPresetSeoGuide.tsx`, `lib/presets.en.ts`
  - `components/home/HomeDirectory.tsx`, `components/home/EnHomeDirectory.tsx`, `components/layout/Header.tsx`, `components/layout/Footer.tsx`, `app/sitemap.ts`, `CHANGELOG.md`

---

## `v1.5-week1-seo` — 2026-12-25 (1주차 ROI 핵심 신규 페이지 5종 추가 · 애드센스 신뢰 페이지 · GSC 표준 URL 보강)

- **디자인·UI 변경점**
  - 기존 `v1.4` 다크 글로우 히어로·4열 슬림 지원 양식 목록·광고 청정구역 여백(`CLS 0`) 시스템을 그대로 유지
  - 한국어 `/about` 및 영문 `/en/about` 신뢰 페이지에 `v1.4` 다크 글로우 상단 카드 + 깔끔한 화이트 섹션 카드 톤 통일 적용
  - 한국어 헤더(`HEIC 변환`) 및 메인 3번 글래스 카드(`HEIC → JPG 변환`)가 신규 전용 페이지(`/heic-to-jpg`)로 직결되도록 연결
  - 한국어·영문·중국어 공통 푸터에 `/about`(영문·중문은 `/en/about`) 링크 추가 및 헤더 지구본 언어 전환의 `/about` ↔ `/en/about` 상호 이동 지원
- **기능·SEO 변경점**
  - **한국어 `/heic-to-jpg` 신설:** 아이폰 `.heic`/`.heif` → 고화질 JPG 무료 로컬 변환(`heic2any` 동적 임포트 유지), 정부24·큐넷 업로드 오류 원인·보안 장점·3단계 실전 팁 고유 가이드, `FAQPage` JSON-LD 4문항, 연관 내부 링크(`/gov24-passport`, `/qnet-photo`, `/custom-resize`, `/resume-photo`) 및 한·영·중 3개 언어 `hreflang` 상호 연결
  - **영문 `/en/compress-20kb` 신설:** 기존 9단계 이진 탐색 압축 엔진을 재사용한 `20KB` 이하 무료 로컬 압축 페이지, 시험 포털·전자서명 사례 및 화질 보존 실전 팁 고유 영문 가이드, `FAQPage` JSON-LD 4문항, 연관 내부 링크(`/en/compress-50kb`, `/en/compress-100kb`, `/en/ds-160-photo-tool`, `/en/us-visa-photo`) 반영
  - **영문 `/en/ds-160-photo-tool` 신설:** 미 국무부 CEAC DS-160 공식 규격(`600×600px`, `240KB` 이하, `300DPI` JPEG) 전용 페이지, 키워드 자기잠식 방지를 위한 자체 `canonical`(`https://fitmypix.com/en/ds-160-photo-tool`) 유지, CEAC 3대 반려 사유 및 `travel.state.gov` 기준 고유 가이드·`FAQPage` JSON-LD 4문항·연관 내부 링크 반영
  - **애드센스 신뢰 페이지 `/about` · `/en/about` 신설:** 1인 개발 제작 배경, HTML5 Canvas·9단계 이진 탐색·로컬 HEIC 디코딩 보안 아키텍처, 사용자가 브라우저 개발자 도구(Network 탭)로 서버 무전송(0바이트)을 직접 검증하는 방법, 언어별 지원 규격 범위 및 공식 문의 이메일(`contact@fitmypix.com`) 명시
  - **GSC 표준 미지정 중복 페이지 2건 해결:** `/privacy`, `/terms` 페이지에 누락되어 있던 HTTPS 절대경로 `alternates.canonical` 및 `openGraph.url` 명시 (`favicon.ico` 2건은 검색 결과 파비콘용 바이너리 파일로 정상 확인)
  - **`sitemap.xml` 업데이트:** 신규 5개 URL을 포함해 총 `40`개 URL 정적 생성 확인 (`output: 'export'` 총 `45`개 정적 페이지, 메인 First Load JS `115 kB` 유지)
- **변경된 주요 파일**
  - `data/presets.json`, `data/presets.en.json`
  - `app/[slug]/page.tsx`, `app/en/[slug]/page.tsx`
  - `app/about/page.tsx` (신규), `app/en/about/page.tsx` (신규)
  - `app/privacy/page.tsx`, `app/terms/page.tsx`
  - `lib/presets.en.ts`, `lib/presets.zh.ts`
  - `components/seo/PresetSeoGuide.tsx`, `components/seo/EnPresetSeoGuide.tsx`
  - `components/wizard/BatchPhotoWizard.tsx`, `components/home/HomeDirectory.tsx`
  - `components/layout/Header.tsx`, `components/layout/Footer.tsx`, `app/sitemap.ts`, `CHANGELOG.md`

---

## `v1.4.1-seo-ctr` — 2026-12-25 (고노출 페이지 SEO CTR 타이틀·설명 최적화 & 사이트맵 최신화)

- **디자인·UI 변경점**
  - 화면 디자인 변경 없음 (`v1.4-dynamic-ui` 그대로 유지)
- **기능·SEO 변경점**
  - Google Search Console 실측 노출 데이터 기반으로 영문 8종(`/en/us-visa-photo`, `/en/compress-50kb`, `/en/compress-100kb`, `/en/k-eta-photo` 등)의 중복 문구를 제거하고 `Free · No Upload · Exact px/KB` 중심 고CTR 메타 타이틀·설명 적용
  - 한국어 핵심 8종(`/gov24-passport`, `/gov24-id`, `/qnet-photo`, `/resume-photo`, `/history-exam`, `/gosi-photo`, `/insurance-receipt`, `/custom-resize`)에 실검색어 직결형(`무료 · 서버 미저장` + 픽셀/KB) 고CTR 메타 타이틀·설명 적용
  - `sitemap.xml`(35개 URL)의 `lastModified`를 `2026-12-25`로 갱신하여 구글·네이버 재크롤링 신호 강화
- **변경된 주요 파일**
  - `app/[slug]/page.tsx`, `app/en/[slug]/page.tsx`, `app/sitemap.ts`, `CHANGELOG.md`

---

## `v1.4-dynamic-ui` — 2026-12-25 (경량 동적 UI 인터랙션 & 스크롤 리빌 이식)

- **디자인·UI 변경점**
  - 외부 3D/WebGL 라이브러리 없이 순수 CSS(`transform`·`opacity` GPU 합성 전용)로 **브리딩 스포트라이트 글로우**, **히어로 `65ms` 스태거 등장**, **로컬 처리 도트 미세 펄스** 적용 (CLS `0` 유지)
  - 4단 글래스 카드에 포인터 위치(`--mx`/`--my` CSS 변수, 리렌더 없음)를 따라 반응하는 **스포트라이트 반사광**과 모노스페이스 에디토리얼 번호(`01`~`04`) 추가
  - 골드 CTA 버튼(`사진 올리기` / `사진 바로 변환` / `Upload Photo`)에 호버 시 대각선 빛이 스쳐 지나가는 **시머 스윕** 효과 및 스크롤에 반응하는 **헤더 반투명 베일 강화** 적용
  - 하단 4열 슬림 규격 링크와 3단계 가이드에 초경량 `IntersectionObserver` 기반 **`55ms` 스태거 스크롤 리빌** 적용 (추후 애드센스 예정 여백 및 FAQ·편집기 영역은 고정 안정감 유지)
  - `prefers-reduced-motion: reduce` 설정 기기에서 모든 애니메이션·트랜지션을 `1ms` 이하로 자동 축소 대응
- **기능·SEO 변경점**
  - 초기 SSR/정적 HTML은 숨김 없이 100% 렌더링되어 모든 지원 양식 `<a>` 링크(한국어 14종·영문 8종)의 검색 크롤링 및 고유 URL 직행 구조 유지
  - 기존 SEO 메타태그(`naver-site-verification`, `hreflang`), `sitemap.xml`(35개 URL), 프리셋 데이터(`data/presets*.json`), 100% 브라우저 로컬 변환 엔진(`lib/imageProcessor.ts`) 무변경 보존
- **변경된 주요 파일**
  - `components/motion/useScrollReveal.ts` (신규)
  - `app/globals.css`, `components/layout/Header.tsx`
  - `components/home/HomeDirectory.tsx`, `components/home/EnHomeDirectory.tsx`, `CHANGELOG.md`

---

## `v1.3-dark-hero-redesign` — 2026-12-18 (프리미엄 다크 글로우 히어로 & 4열 슬림 양식 목록 개편)

- **디자인·UI 변경점**
  - 한국어(`/`)·영문(`/en`) 첫 화면을 무거운 이미지·영상 없는 **순수 CSS `radial-gradient` + `backdrop-filter` 딥 네이비/미드나잇 퍼플(`#07061a`~`#120d36`) 다크 글로우 히어로** 구조로 전면 개편
  - 상단 헤더를 초간결 내비게이션(좌측 로고 / 중앙 핵심 메뉴 3개 / 우측 지구본 다국어 드롭다운 + 골드·앰버 `#F5B400` 솔리드 pill CTA 버튼)으로 정리
  - 첫 화면(Above the Fold)에는 2줄 볼드 헤드라인, 2개 pill CTA(`전체 규격 보기` 고스트 / `사진 올리기` 골드 솔리드), **대표 4단 글래스모피즘 카드**(모바일 2×2), **5열 실제 사양 신뢰 지표 바**(`0 byte`, `22종`, `50KB~`, `0원`, `로컬`)만 배치해 혼잡도 완전 제거
  - 스크롤 하단 지원 양식 목록(한국어 14종·영문 8종)을 뚱뚱한 행 카드 대신 **4열 슬림 1줄 pill 링크**로 단순화하고, 3단계 이용 가이드 및 메인 FAQ 아코디언 추가
  - 추후 애드센스 배치를 고려해 히어로↔디렉터리 사이 및 FAQ 위쪽에 고정 `px` 높이 없는 넉넉한 자연 여백 확보, 모바일(390×844) 가로 넘침 `0px` 검증 완료
- **기능·SEO 변경점**
  - 기존 SEO 메타태그(`naver-site-verification`, `hreflang`, OpenGraph), `sitemap.xml`(35개 URL), 모든 고유 URL 경로(`/[slug]`, `/en/[slug]`, `/zh/[slug]`), 프리셋 데이터(`data/presets*.json`), 100% 브라우저 로컬 변환 엔진(`lib/imageProcessor.ts`) 무변경 보존
  - 초기 정적 HTML(`out/index.html`, `out/en.html`)에 모든 지원 양식 `<a>` 링크(14종·8종)가 직접 렌더링되며, 클릭 시 팝업 없이 각 고유 URL 페이지로 직행하도록 보장
- **변경된 주요 파일**
  - `app/globals.css`, `components/layout/Header.tsx`, `components/layout/LanguageBanner.tsx`
  - `components/home/HomeDirectory.tsx`, `components/home/EnHomeDirectory.tsx`, `CHANGELOG.md`

---

## `v1.2-zh-globe-i18n` — 2026-12-17 (지구본 다국어 드롭다운 & 중국어 간체 `/zh` 추가)

- **디자인·UI 변경점**
  - 상단 헤더의 기존 `KR | EN` 스위치를 **지구본(Globe) 아이콘 드롭다운 메뉴**로 업그레이드하여 클릭 한 번으로 `한국어` · `English` · `简体中文`을 전환할 수 있도록 개선 (외부 클릭 및 `Esc` 키 닫기 지원)
  - 중국어 메인(`/zh`)에 `[全部 | 中国证件 | 签证·护照 | 实用工具]` 카테고리 필터 탭과 `[热门 4 种 / 全部 8 种]` 토글, 실시간 중국어 검색창 적용
  - 중국어 브라우저(`zh*`)로 한국어 페이지(`/`)에 접속한 방문자에게는 상단 스마트 배너에서 바로 `/zh`로 이동하도록 안내 (강제 리다이렉트 없음)
  - 얼굴 가이드선 라벨(`头顶 / 眼部齐平 / 下巴`), 푸터, 광고 청정구역 안내 문구 3개 국어 대응 완료
- **기능·SEO 변경점**
  - 중국어 간체 메인(`/zh`) 및 전용 프리셋 **8종**(`/zh/[slug]`) 정적 페이지 추가 (중국 여권·홍콩/마카오 통행증·COVA, 표준 1인치 증명사진, 미국 비자 DS-160, 영국/솅겐/호주, 한국 비자·외국인등록증, 한국 K-ETA, 100KB 이하 일괄 압축, 아이폰 HEIC→JPG 변환)
  - 3개 언어 간 스마트 슬러그 매핑 적용 (예: `/china-visa-cova` ↔ `/zh/china-passport-photo`, `/us-visa-ds160` ↔ `/en/us-visa-photo` ↔ `/zh/us-visa-photo`)
  - 한국어·영어·중국어 전체 페이지에 `hreflang`(`ko`, `en`, `zh-Hans`, `x-default`) 및 중국어 페이지별 `FAQPage` JSON-LD 구조화 데이터 적용
  - `sitemap.xml`에 `/zh` 및 중국어 프리셋 8종을 추가하여 총 **35개 URL**로 확장
- **변경된 주요 파일**
  - `data/presets.zh.json`, `lib/presets.zh.ts`, `lib/types.ts`
  - `components/layout/Header.tsx`, `components/layout/Footer.tsx`, `components/layout/LanguageBanner.tsx`, `components/wizard/FaceGuideOverlay.tsx`, `components/AdSlot.tsx`
  - `components/home/ZhHomeDirectory.tsx`, `components/wizard/ZhSinglePhotoWizard.tsx`, `components/wizard/ZhBatchPhotoWizard.tsx`, `components/seo/ZhPresetSeoGuide.tsx`
  - `app/zh/page.tsx`, `app/zh/[slug]/page.tsx`, `app/page.tsx`, `app/[slug]/page.tsx`, `app/en/page.tsx`, `app/en/[slug]/page.tsx`, `app/sitemap.ts`, `CHANGELOG.md`

---

## `v1.1.1-app-icon` — 2026-12-17 (브랜드 앱 아이콘 및 멀티 파비콘 추가)

- **디자인·UI 변경점**
  - FitMyPix 로고와 통일된 코발트 블루(`#3B6EF6` → `#2554D6`) 둥근 사각 배경 + 화이트 프레임 브랜드 앱 아이콘 4종 제작
  - PC 브라우저 탭, 모바일 북마크, iOS 홈 화면 추가 시 선명한 전용 아이콘 노출
- **기능·SEO 변경점**
  - `favicon.ico`(16/32/48px 멀티 해상도), `icon.svg`, `apple-touch-icon.png`(180px), `icon-512.png`(512px) 정적 배포 추가
  - 구글 검색 결과 파비콘 수집 및 해외 소프트웨어 디렉터리(AlternativeTo 등)의 `https://fitmypix.com/favicon.ico` 자동 아이콘 수집 대응 완료
- **변경된 주요 파일**
  - `public/favicon.ico`, `public/icon.svg`, `public/apple-touch-icon.png`, `public/icon-512.png`
  - `app/layout.tsx`, `CHANGELOG.md`

---

## `v1.1-en-global` — 2026-12-13 (글로벌 영문판 오픈 & 공식 이메일 연결)
> 커밋: `6a31b9c` (포함: `8ce4cf2`)

- **디자인·UI 변경점**
  - 상단 헤더 우측에 한국어/영문을 한 번에 오가는 **`KR | EN` 언어 전환 스위치** 추가
  - 영문 메인(`/en`)에 `[All | US | UK/EU | India | Global | Tools]` 6종 필터 탭과 파스텔 국가별 배지 적용
  - 한국어 페이지(`/`)에 비한국어 브라우저로 접속한 외국인 방문자에게만 최상단에 닫기 가능한 얇은 **영문 제안 배너**(`Looking for English version? Switch to /en →`) 표시
  - 한국어/영문 푸터와 개인정보처리방침에 공식 문의 이메일(`contact@fitmypix.com`) 링크 추가
- **기능·SEO 변경점**
  - 글로벌 영문 메인(`/en`) 및 영문 전용 프리셋 8종(`/en/[slug]`) 정적 페이지 구축 (US Passport/Visa, UK/Schengen/AU, India e-Visa, Canada Passport, Korea K-ETA, 50KB/100KB 압축, iPhone HEIC→JPG 변환)
  - 영문 페이지별 규격 요약표, 반려 방지 팁, FAQ 3개 및 영문 `FAQPage` JSON-LD 구조화 데이터 자동 삽입
  - 강제 자동 리다이렉트 없이 모든 페이지에 `hreflang` (`ko`, `en`, `x-default`) 메타태그 적용
  - `sitemap.xml`에 영문 9개 페이지를 자동 추가하여 총 **26개 URL** 구성
  - Cloudflare Email Routing으로 `contact@fitmypix.com` 공식 이메일 수신 연결 완료
- **변경된 주요 파일**
  - `data/presets.en.json`, `lib/presets.en.ts`, `lib/types.ts`
  - `app/en/page.tsx`, `app/en/[slug]/page.tsx`, `app/sitemap.ts`, `app/page.tsx`, `app/[slug]/page.tsx`, `app/layout.tsx`
  - `components/home/EnHomeDirectory.tsx`, `components/wizard/EnSinglePhotoWizard.tsx`, `components/wizard/EnBatchPhotoWizard.tsx`, `components/seo/EnPresetSeoGuide.tsx`
  - `components/layout/Header.tsx`, `components/layout/Footer.tsx`, `components/layout/LanguageBanner.tsx`, `app/privacy/page.tsx`

---

## `v1.0.1-search-seo` — 2026-12-13 (검색엔진 소유인증 및 통계 연결)
> 커밋: `d09d670`

- **디자인·UI 변경점**
  - 화면 디자인 변경 없음 (`v1.0-kr-launch` 모던 SaaS 스타일 그대로 유지)
- **기능·SEO 변경점**
  - 네이버 서치어드바이저 소유확인을 위한 `naver-site-verification` 메타태그 추가
  - 구글 서치 콘솔 도메인 소유확인(Cloudflare DNS) 및 `sitemap.xml` 제출 완료
  - 네이버 서치어드바이저 소유확인, `sitemap.xml` 제출 및 `robots.txt` 수집 요청 완료
  - Cloudflare 무료 방문자 통계(Web Analytics) 자동 설정 활성화
- **변경된 주요 파일**
  - `app/layout.tsx`

---

## `v1.0-kr-launch` — 2026-12-13 (한국어판 공식 런칭 · 모던 SaaS UI 리디자인)
> 커밋: `a3b59ff`

- **디자인·UI 변경점**
  - 전체 UI를 **모던 SaaS 디렉터리/대시보드 스타일**(`#F4F6FA` 쿨 라이트 그레이 배경, `#FFFFFF rounded-3xl` 카드, `#3B6EF6` 코발트 블루 포인트)로 전면 리디자인
  - 메인 상단에 딥블루 다크 그라데이션 히어로 배너와 반투명 다크 알약 실시간 검색창(흰색 원형 돋보기 버튼) 적용
  - 카테고리 필터 바(`전체 · 정부·민원 · 시험·자격증 · 비자·입국 · 일상·보험`)와 `[대표 4대장 / 전체 14종]` 전환 토글 배치
  - PC에서는 번호(`01`~`14`)·아이콘·파란 공식인증 배지·파스텔 분류 태그·권장 규격·`[맞추기 →]` 버튼이 정렬된 행 리스트로, 모바일에서는 가로 스크롤 없는 세로 카드 형태로 자동 전환
  - 변환기 3단계 위자드, SEO 가이드, 약관·개인정보 페이지의 카드와 알약 버튼 톤을 메인과 통일
- **기능·SEO 변경점**
  - 기존 14종 프리셋, 100% 브라우저 로컬 이미지 처리 엔진, SEO 메타데이터 및 광고 청정구역 규칙 그대로 유지
  - GitHub(`spam7799-cloud/fitmypix`) 연동 및 Cloudflare Pages(`https://fitmypix.com`) 최초 정식 배포
- **변경된 주요 파일**
  - `DESIGN.md`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx`, `app/[slug]/page.tsx`
  - `components/home/HomeDirectory.tsx`, `components/layout/Header.tsx`, `components/layout/Footer.tsx`
  - `components/wizard/SinglePhotoWizard.tsx`, `components/wizard/BatchPhotoWizard.tsx`, `components/wizard/WizardStepIndicator.tsx`, `components/wizard/ResultChecklist.tsx`
  - `components/seo/PresetSeoGuide.tsx`, `components/seo/FaqAccordion.tsx`, `components/AdSlot.tsx`

---

## `v0.9-mvp-toss-ui` — 2026-12-13 (초기 MVP 완성 · 토스 스타일 카드 UI)
> 커밋: `9d13805`

- **디자인·UI 변경점**
  - 토스식 미니멀 카드 UI(`#F8FAFC` 배경, 대표 4대장 대형 카드 + 하단 전체 14종 필터 그리드) 구현
  - 1화면 1행동 3단계 위자드(`[1. 사진 고르기] → [2. 위치 맞추기] → [3. 저장하기]`), 반투명 공식 얼굴/어깨 SVG 가이드선, 접이식 상세 수치, 2초 눈 확인 체크리스트 구축
  - 작업 버튼 주변 광고를 금지하는 청정구역 규칙(`AdSlot` 고정 높이 `min-h-[100px]`) 적용
- **기능·SEO 변경점**
  - Next.js App Router 정적 빌드(`output: 'export'`) 프로젝트 초기화
  - 한국어 핵심 프리셋 **14종**(여권, 주민등록증, 큐넷, 공무원, 한능검, 이력서, 미국·중국·영국 비자, K-ETA, 대한민국 비자·ARC, 유튜브 썸네일, 실손보험 영수증, 자유 크기·용량) 구축
  - 100% 브라우저 로컬 이미지 엔진(`lib/imageProcessor.ts`): 아이폰 HEIC 동적 임포트 변환, Canvas 크롭·리사이즈, 이진 탐색 `minKB`~`maxKB` 자동 JPG 압축, JFIF 300DPI 헤더 패치, 영문 파일명 정규화, ZIP 일괄 저장
  - 프리셋별 정적 페이지(`generateStaticParams`), `FAQPage` JSON-LD, `sitemap.xml`, `robots.txt`, `/privacy`, `/terms` 구축
- **변경된 주요 파일**
  - `PRD.md`, `PRESETS.md`, `DESIGN.md`, `TASK.md`, `next.config.ts`, `package.json`
  - `data/presets.json`, `data/messages.ko.json`, `lib/imageProcessor.ts`, `lib/presets.ts`, `lib/types.ts`
  - `app/page.tsx`, `app/[slug]/page.tsx`, `app/sitemap.ts`, `app/robots.ts`, `app/privacy/page.tsx`, `app/terms/page.tsx`
  - `components/wizard/*`, `components/seo/*`, `components/home/*`, `components/layout/*`, `components/AdSlot.tsx`
