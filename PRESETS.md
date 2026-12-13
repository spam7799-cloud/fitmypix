# PRESETS.md: FitMyPix 1차 핵심 프리셋 14종

모든 프리셋은 `data/presets.json`으로 관리한다.
각 항목의 필수 필드: `slug`, `category` (`gov` | `exam` | `visa` | `daily`), `featured` (boolean, 대표 4대장 여부), `title`, `easySummary` (쉬운 결과 문구), `description`, `width`, `height`, `minKB`, `maxKB`, `dpi`, `format`, `mode` (`single` | `batch`), `showFaceGuide`, `guideType` (`passport` | `square` | `portrait` | `none`), `checkList` (2초 눈 확인 체크리스트), `tips` (배열, 3~5개), `faq` (배열, 2~3개).

| # | URL 슬러그 (`slug`) | 프리셋명 (`title`) | 대표4대장 | 권장 픽셀 (px) | 용량 제한 | 모드 | 가이드선 |
| :--- | :--- | :--- | :---: | :--- | :--- | :---: | :---: |
| 1 | `gov24-passport` | 정부24 여권 온라인 재발급 | O | 413 × 531 | ≤ 500KB | single | O |
| 2 | `gov24-id` | 정부24 주민등록증 재발급 | O | 413 × 531 | ≤ 100KB | single | O |
| 3 | `qnet-photo` | 큐넷(Q-Net) 국가기술자격 | O | 300 × 400 | ≤ 200KB | single | O |
| 4 | `gosi-photo` | 사이버국가고시센터 (공무원) | X | 137 × 177 | ≤ 100KB | single | O |
| 5 | `history-exam` | 한국사능력검정시험 (한능검) | X | 120 × 160 | ≤ 100KB | single | O |
| 6 | `resume-photo` | 취업 이력서 증명사진 (3:4) | X | 300 × 400 | ≤ 500KB | single | O |
| 7 | `us-visa-ds160` | 미국 비자 (DS-160) | X | 600 × 600 | ≤ 240KB | single | O |
| 8 | `china-visa-cova` | 중국 비자 (COVA) | X | 354 × 472 | 40~120KB | single | O |
| 9 | `uk-visa-photo` | 영국 비자 온라인 신청 | X | 600 × 750 | 50KB~6MB | single | O |
| 10 | `youtube-thumbnail` | 유튜브 썸네일 (16:9) | X | 1280 × 720 | ≤ 2MB | single | X |
| 11 | `insurance-receipt` | 실손보험 영수증 (다중 압축) | O | 긴 변 1200 | ≤ 500KB | batch | X |
| 12 | `custom-resize` | 자유 크기·용량(KB) 맞추기 | X | 사용자 지정 | 사용자 지정 | batch | X |
| 13 | `k-eta-photo` | K-ETA 전자여행허가 | X | 700 × 700 | ≤ 100KB | single | O |
| 14 | `korea-visa-photo` | 대한민국 비자·외국인등록증 | X | 413 × 531 | ≤ 200KB | single | O |
