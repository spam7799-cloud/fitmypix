# TASK.md: FitMyPix 단계별 구현 체크리스트

## Phase 1: 프로젝트 셋업 및 코어 이미지 엔진
- [x] Next.js (App Router, `output: 'export'`, TypeScript, Tailwind CSS) 초기화 및 `next.config` 정적 빌드 설정
- [x] `data/presets.json` 생성 (14종 프리셋 + 쉬운 안내 문구 + SEO 메타 데이터 + 반려 방지 팁 + FAQ)
- [x] `lib/imageProcessor.ts` 구현:
  - [x] `.heic` 파일 감지 시 `heic2any` 동적 임포트 변환
  - [x] Canvas 리사이즈 및 이진 탐색(Binary Search) 기반 `minKB`~`maxKB` 자동 JPG 압축
  - [x] JPG JFIF 헤더 300DPI 메타데이터 패치 함수

## Phase 2: 토스식 3단계 위자드 UI 및 컴포넌트
- [x] 공통 레이아웃: 헤더(`FitMyPix` 로고 + 로컬 보안 배지), 푸터, `/privacy`(개인정보처리방침), `/terms`(이용약관) 페이지
- [x] 메인 페이지(`app/page.tsx`): "어디에 제출할 사진인가요?" + 대표 4대장 대형 카드 + 하단 전체 14종 필터/검색
- [x] 단일 정밀 크롭 3단계 위자드 (`react-easy-crop` + 접수처별 SVG 가이드선 + 안심 배지 + 접이식 상세 수치 + 2초 체크리스트)
- [x] 다중 일괄 압축 위자드 (`insurance-receipt`, `custom-resize`용 + 개별/ZIP 다운로드)

## Phase 3: Programmatic SEO 및 애드센스 준비
- [x] 동적 정적 라우트(`app/[slug]/page.tsx`) 및 `generateStaticParams`, `generateMetadata` 구현
- [x] 각 프리셋 페이지 하단에 규격 요약표, 반려 방지 팁(500자 이상), FAQ 아코디언 렌더링
- [x] `https://fitmypix.com` 기준 `sitemap.xml` 및 `robots.txt` 자동 생성 설정
- [x] `components/AdSlot.tsx` 배치 (광고 청정구역 준수, CLS 방지 고정 높이)

## Phase 4: 최종 검증 및 Cloudflare Pages 배포
- [ ] 아이폰 HEIC 사진 및 10MB 고화질 원본으로 정부24(100KB), 중국비자(40~120KB), 실손보험 다중 압축 테스트
- [x] `npm run build` 실행하여 `out/` 폴더 정적 빌드 에러 제로 확인
- [ ] GitHub 푸시 → Cloudflare Pages 연동 (`out` 디렉터리 배포) → `fitmypix.com` 커스텀 도메인 연결
