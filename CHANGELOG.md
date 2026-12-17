# FitMyPix 변경 일지 (CHANGELOG)

`fitmypix.com`의 디자인 변화와 기능 업데이트 이력을 최신순으로 기록합니다.
원하는 시점으로 안전하게 되돌리고 싶을 때 아래 **버전 태그**를 말씀해 주세요.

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
