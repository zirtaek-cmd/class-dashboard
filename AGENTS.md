# class-dashboard 에이전트 작업 규칙 (AGENTS.md)

교실 스마트칠판용 학급 대시보드(`display/`) 및 교사 관리자 · 시간표 확인 · 결보강일지 웹앱(`admin/`) 저장소입니다.

## 0. 기본 규칙
- 모든 대답, 화면 UI 문구, 주석, 커밋 메시지는 **한국어**로 작성한다.
- 작업을 시작하기 전에 **`HANDOVER.md`**(최신 구조·운영 매뉴얼)와 필요 시 **`spec/WebApp_Spec_v0.1.md`**(초기 설계 배경)를 먼저 읽는다.
- 새 파일을 만들거나 구조를 바꿀 때는 **어떤 파일을 어떻게 수정할지 계획을 먼저 보고하고 사용자 승인을 받은 뒤 실행**한다.
- **2027학년도 1학기 개편 예정**: 내년 1학기에는 시간표 확인·결보강일지 기능을 제거하고 순수 대시보드 기능만 남길 예정이므로, 관련 작업이나 학기 전환 시점에 사용자에게 `HANDOVER.md` 9절 체크리스트를 주기적으로 안내한다.
- 추후 시간표 확인·결보강일지 기능을 실제 삭제할 때는 **삭제 직전 커밋 해시(또는 Git 태그)를 `HANDOVER.md`의 재도입 가이드에 먼저 기록한 뒤 삭제**해 이후 인수인계자가 복원할 수 있게 한다.

## 1. 절대 지켜야 할 가드레일
1. **Firebase Spark(무료) 요금제 유지**:
   - Firebase 프로젝트는 `class-dashboard-a52f5`이며 무료 Spark 플랜으로 운영한다. 유료(Blaze) 전환을 전제로 한 기능(Cloud Functions, Cloud Storage 등)을 도입하지 않는다.
   - 이미지 게시판은 브라우저에서 리사이즈/압축(최대 950KB) 후 Base64로 Firestore `boards`에 저장하는 구조를 유지한다.
2. **Public 저장소 보안**:
   - 무료 GitHub Pages 호스팅을 위해 이 저장소는 **공개(Public)**이다.
   - **교사 실명이 들어간 주간시간표 PDF 또는 변환된 JSON 파일은 절대 저장소에 생성·커밋하지 않는다.** (`tools/timetable_pdf_to_json.py` 출력은 `/tmp` 등 저장소 밖 경로에 생성하고 `admin/timetable.html`의 `[기본 시간표 올리기]`로 Firestore `timetable/base`에 직접 업로드한 뒤 삭제)
   - 개인 이메일, 비밀키, 토큰, 서비스 계정 키 파일을 커밋하지 않는다.
3. **정적 호스팅 & 상대 경로 유지**:
   - 별도 번들러/빌드 과정 없는 순수 정적 HTML/ES Module 웹앱이다. `main` 브랜치에 push하면 GitHub Pages(`https://zirtaek-cmd.github.io/class-dashboard/`)로 자동 배포된다.
   - 서브경로(`/class-dashboard/`) 배포 환경에서 깨지지 않도록 파일 참조는 항상 **상대 경로**(`../data/...`, `./...`)를 사용한다.

## 2. 아키텍처 및 코드 주의사항
- **Firebase 인스턴스 분리 유지**:
  - `firebase-config.js` (칠판 익명 인증용)와 `admin/firebase-admin.js` (교사 Google 인증용, 이름 `"admin"`, `?keep=1` 로그인 유지 지원)는 의도적으로 분리되어 있다. 관리자 iframe 미리보기에서도 세션이 섞이지 않도록 `display/app.js`가 별도 프리뷰 인스턴스를 생성하므로 이를 합치지 않는다.
- **순수 로직 모듈 분리 유지**:
  - `admin/timetable-logic.js`와 `admin/gyeolbogang.js`는 DOM 의존성 없는 순수 ES 모듈이다. 브라우저와 Node.js 테스트 모두에서 직접 import할 수 있게 유지한다.
  - 시간표 판정 우선순위는 항상 **`data/makeup-timetable.json` 보정 > 나이스 API > `timetable/base` 기본 시간표** 순서를 따른다.
- **권한 규칙 일치**:
  - `firestore.rules`를 수정하면 실제 Firebase 콘솔에도 반영해야 함을 사용자에게 반드시 안내한다. (`@ai.jne.kr` 도메인 제한 유지)

## 3. 주요 파일 안내
- `display/index.html`, `display/app.js`, `display/manifest.json`: 11개 반 스마트칠판 대시보드
- `admin/index.html`, `admin/firebase-admin.js`: 교사 관리자 페이지 (공지 CRUD, 알림 전송, 이미지 게시판, 미리보기, 모바일 탭)
- `admin/timetable.html`, `admin/timetable-logic.js`: 나이스 반영 교사별 시간표 및 교체 후보 탐색
- `admin/gyeolbogang.js`, `admin/gyeolbogang-template.hwpx`: 결보강 계획서 HWPX 자동 생성
- `data/regular-timetable.json`, `data/makeup-timetable.json`: 정규 시간표 및 수동 보정 시간표
- `tools/timetable_pdf_to_json.py`: 주간시간표 PDF → 업로드용 JSON 변환기
- `firebase-options.js`, `firestore.rules`: Firebase 설정 및 보안 규칙
- `HANDOVER.md`: 학기 초·일상 운영 매뉴얼 및 인수인계 가이드
