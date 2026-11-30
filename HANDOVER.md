# 학급 대시보드 운영 · 인수인계 가이드

교실 스마트칠판용 학급 대시보드(`display/`)와 교사 관리자 · 시간표 확인 · 결보강일지 도구(`admin/`)의 운영 매뉴얼입니다.

---

## 1. 접속 주소 및 인프라 한눈에 보기

| 항목 | 주소 / 식별자 | 비고 |
|---|---|---|
| **칠판 화면 (11개 반 공용)** | `https://zirtaek-cmd.github.io/class-dashboard/display/` | 최초 1회 반 선택 후 `localStorage` 저장 |
| **교사 관리자 페이지** | `https://zirtaek-cmd.github.io/class-dashboard/admin/` | `@ai.jne.kr` Google 로그인 전용 |
| **시간표 확인 · 결보강일지** | `https://zirtaek-cmd.github.io/class-dashboard/admin/timetable.html` | 관리자 헤더 `[시간표 확인]` 버튼으로 열림 |
| **코드 · 웹 호스팅** | GitHub `zirtaek-cmd/class-dashboard` (GitHub Pages) | `main` 브랜치 `git push` 시 자동 배포 (1~2분) |
| **실시간 DB · 로그인** | Firebase 프로젝트 `class-dashboard-a52f5` | Firestore + Authentication (Spark 무료) |

---

## 2. 꼭 지켜야 할 3가지 운영 원칙

1. **Firebase Spark(무료) 요금제 유지**
   - 결제 계정 연결 및 Blaze(유료) 전환을 하지 않습니다.
   - Cloud Functions와 Cloud Storage는 사용하지 않습니다. 이미지 게시판 사진은 브라우저에서 가로 최대 1000px · 950KB 이하로 자동 압축해 Base64 문자열로 Firestore에 직접 저장합니다.
2. **Public 저장소 보안 주의**
   - 무료 GitHub Pages 운영 특성상 이 저장소는 **전체 공개(Public)**입니다.
   - **교사 실명이 들어간 주간시간표 PDF나 변환된 JSON 파일은 절대 저장소에 두거나 커밋하지 마세요.**
   - 교사 개인 이메일, 비밀키, 서비스 계정 키 파일 등도 커밋 금지입니다.
3. **도메인 접근 통제 유지**
   - 관리자 페이지와 시간표 확인 창은 `@ai.jne.kr` Google 계정만 허용합니다(`firestore.rules` + 화면 이중 검사).
   - 칠판 화면(`display/`)은 Firebase 익명 로그인(Anonymous Auth)으로 미확인 알림 삭제(확인 처리)만 수행합니다.

---

## 3. 공동 운영 권한 구조

주소를 바꾸지 않고 11개 반 칠판·교사 즐겨찾기를 그대로 유지하기 위해 아래 구조로 공동 운영합니다.

- **Firebase (`class-dashboard-a52f5`)**: 두 교사 모두 **소유자(Owner)** — Firestore 데이터, Authentication, 보안 규칙, 프로젝트 설정 모두 동일 권한.
- **GitHub (`zirtaek-cmd/class-dashboard`)**: **공동 작업자(Collaborator)** — 코드 수정, 커밋, `git push`, GitHub Pages 자동 배포까지 일상 관리 100% 가능. *(저장소 `Settings` 변경이나 추후 저장소 소유권 이전이 필요할 때만 원소유자와 함께 처리)*

---

## 4. 새 PC에서 Antigravity로 처음 시작하기

1. 이메일로 온 **Firebase 소유자 초대**와 **GitHub Collaborator 초대**를 수락합니다.
2. 터미널(또는 Antigravity)에서 저장소를 내려받습니다.
   ```bash
   git clone https://github.com/zirtaek-cmd/class-dashboard.git
   ```
3. Antigravity에서 `class-dashboard` 폴더를 엽니다.
   - 폴더 안의 `AGENTS.md`와 `HANDOVER.md`를 에이전트가 자동으로 참고하므로 별도 설명 없이 바로 작업을 맡길 수 있습니다.
4. 요청 예시:
   - *"내일 2-3반 4교시 보정 시간표를 과학으로 추가하고 푸시해줘"*
   - *"새 학기 정규 시간표 파일(엑셀/PDF)을 보고 `data/regular-timetable.json` 갱신해줘"*
   - *"시간표 확인 창에서 제외할 과목명에 ○○ 추가해줘"*

---

## 5. 폴더 및 파일 구조

```text
class-dashboard/
├── display/
│   ├── index.html               # 스마트칠판 3칼럼 대시보드 화면 + 반 선택 UI
│   ├── app.js                   # NEIS(급식·학사일정·시간표), 날씨, Firestore 구독, 5분 자동 갱신
│   ├── manifest.json            # 칠판 PWA(홈화면 추가) 설정
│   └── icon-192.png, 512.png    # PWA 아이콘
├── admin/
│   ├── index.html               # 교사 관리자(공지 목록 관리, 알림 전송, 이미지 게시판, 미리보기, 모바일 탭)
│   ├── firebase-admin.js        # 관리자 전용 Firebase 앱 인스턴스 (?keep=1 로그인 유지 지원)
│   ├── timetable.html           # 교사별 나이스 반영 시간표, 교체 후보 탐색, 결보강 계획서 UI
│   ├── timetable-logic.js       # 시간표 비교·교체 후보 판정 순수 로직 (DOM 없음)
│   ├── gyeolbogang.js           # 결보강 계획서 HWPX 생성 순수 로직 (DOM 없음)
│   └── gyeolbogang-template.hwpx # 결보강일지 빈 한글 양식
├── data/
│   ├── regular-timetable.json   # 반별 정규 시간표 (나이스 실제 시간표와 비교해 변경 과목 빨간색 강조)
│   └── makeup-timetable.json    # 나이스 미반영 보강/교체 수동 보정 (우선순위: 보정 > 나이스 > 기본)
├── tools/
│   └── timetable_pdf_to_json.py # 교사별 주간시간표 PDF → 업로드용 JSON 변환 스크립트
├── firebase-config.js           # 칠판용 Firebase 앱 인스턴스
├── firebase-options.js          # Firebase 프로젝트 연결 설정 (class-dashboard-a52f5)
├── firestore.rules              # Firestore 보안 규칙 원본
├── spec/WebApp_Spec_v0.1.md     # 초기 기획·설계 스펙 문서
├── AGENTS.md                    # Antigravity 등 AI 에이전트용 작업 규칙
├── CLAUDE.md                    # Claude Code용 요약 지침
└── HANDOVER.md                  # 이 문서 (운영·인수인계 매뉴얼)
```

---

## 6. 학기 초 · 수시 운영 방법

### ① 새 학기 반 수 · 정규 시간표 갱신
- **정규 시간표**: `data/regular-timetable.json`을 새 학기 반별 시간표로 수정 후 커밋·push합니다.
  - 형식: `{ "1-1": { "월요일": { "1": "국어", ... }, ... }, ... }`
- **반 수가 바뀐 경우**:
  - `display/index.html`의 반 선택 버튼 목록 수정
  - `admin/index.html`의 반 선택 버튼 목록 및 `GRADE_CLASS_COUNTS` 객체 수정

### ② 새 학기 교사별 기본 시간표 업로드 (시간표 확인 창)
교사 실명이 포함되므로 **저장소 밖 임시 폴더**로 변환해 관리자 화면에서 직접 Firestore에 올립니다.

1. 변환 라이브러리 설치 (최초 1회):
   ```bash
   pip install pdfplumber
   ```
2. 주간시간표 PDF → JSON 변환 (저장소 밖 경로 사용):
   ```bash
   python3 tools/timetable_pdf_to_json.py "/경로/주간시간표.pdf" /tmp/base-timetable.json
   ```
3. 브라우저에서 `admin/timetable.html` 접속 후 오른쪽 위 **[기본 시간표 올리기]** 클릭 → `/tmp/base-timetable.json` 선택
4. 업로드 확인 후 임시 파일 삭제:
   ```bash
   rm /tmp/base-timetable.json
   ```
- 새 과목 약칭이나 교체 제외 과목이 생기면 `admin/timetable-logic.js`의 `NEIS_NAME`, `EXCLUDE_WORDS`를 수정해 push합니다.

### ③ 나이스 미반영 시간표 수동 보정
나이스에 아직 입력되지 않았거나 당일 급히 바뀐 수업은 `data/makeup-timetable.json`에 추가해 push합니다.
```json
{
  "2026-12-08": { "3-3": { "6": "과학" } }
}
```
- 적용 우선순위: **`makeup-timetable.json` 보정 > 나이스 시간표 > 기본 시간표**
- 칠판 화면(`display/`)은 5분마다 파일 변경을 감지해 새로고침 없이 시간표 부분만 다시 그립니다.

### ④ 나이스가 하루 중간에 바뀐 경우 (캐시 강제 갱신)
`admin/timetable.html`은 나이스 API 호출을 줄이기 위해 주간 시간표를 하루 한 번 브라우저 `localStorage`에 캐시합니다. 하루 중간에 나이스가 크게 바뀌어 모든 교사 화면이 즉시 새로 받아야 한다면:
- `admin/timetable.html`의 `NEIS_REFETCH_AFTER` 타임스탬프를 현재 시각(`+09:00`)으로 바꾸어 push합니다.

### ⑤ 결보강일지 한글 양식 교체
- `admin/gyeolbogang-template.hwpx`를 새 양식으로 교체합니다.
- 표의 행/열 구조가 바뀌었다면 `admin/gyeolbogang.js`의 `FIRST_ROW`, `FORM_ROWS`, `fillSection`도 함께 맞춥니다.

### ⑥ Firestore 보안 규칙 수정
- `firestore.rules`를 수정한 뒤, Firebase 콘솔 → **Firestore Database → 규칙**에 반영하여 게시합니다. (또는 로컬에 Firebase CLI가 있다면 `firebase deploy --only firestore:rules --project class-dashboard-a52f5`)

### ⑦ 외부 무료 API 키 교체 (필요 시)
현재 NEIS Open API와 OpenWeatherMap 무료 키가 코드에 들어 있습니다. 키 만료나 계정 분리가 필요하면 무료 키를 새로 발급받아 아래 상수만 교체하세요.
- **NEIS Open API (`NEIS_KEY`)**: `display/app.js`, `admin/timetable.html`
- **OpenWeatherMap (`OWM_KEY`)**: `display/app.js`

---

## 7. Firestore 데이터 구조

| 경로 | 용도 | 읽기 | 쓰기 / 삭제 |
|---|---|---|---|
| `notices/{targetId}/items/{itemId}` | 반(`1-1`..`3-4`) · 학년(`grade-1`..`3`) · 전교(`all`) 공지 | 누구나 | `@ai.jne.kr` 교사만 |
| `calls/{classId}/queue/{callId}` | 반별 미확인 알림 팝업 큐 | 누구나 | 생성: 교사 / 삭제(확인): 익명(칠판) |
| `boards/{targetId}/posts/{postId}` | 이미지 게시판 (`title`, `imageData` Base64, `date`, `timestamp`) | 누구나 | `@ai.jne.kr` 교사만 |
| `timetable/base` | 교사별 기본 시간표 (실명 포함) | `@ai.jne.kr` 교사만 | `@ai.jne.kr` 교사만 |

---

## 8. 문제 해결 (트러블슈팅)

- **관리자 Google 로그인이 안 될 때**
  1. `@ai.jne.kr` 학교 계정으로 로그인했는지 확인합니다.
  2. Firebase 콘솔 → **Authentication → Settings → 승인된 도메인**에 `zirtaek-cmd.github.io`가 등록되어 있는지 확인합니다.
- **코드를 푸시했는데 칠판에 바로 반영되지 않을 때**
  - GitHub Pages 배포에 1~2분 걸리며, 칠판은 5분 주기로 변경을 감지해 자동 새로고침합니다. 급하면 칠판 오른쪽 위 새로고침 버튼을 누릅니다.
- **추후 저장소 소유권 이전이나 호스팅 도메인 변경을 하게 될 때**
  1. Firebase 콘솔 → Authentication → 승인된 도메인에 새 도메인 추가
  2. 11개 반 스마트칠판 북마크/PWA 주소 변경 및 반 1회 재선택 (`localStorage`는 도메인별 저장)
  3. 교사 관리자 페이지 새 주소 안내
  4. 외부 연동(교무수첩 등)의 `makeupUrl` · `dashboardUrl` · `timetableUrl` 갱신

---

## 9. 2027학년도 1학기 개편 계획 및 기능 재도입 가이드

### ① 내년(2027학년도) 1학기 개편 방향 (순수 대시보드 전환)
- **2026학년도 2학기가 끝날 때까지는 현재 기능을 그대로 유지**합니다.
- 2027학년도 1학기부터는 후임 담당자가 이어받아 관리하기 쉽도록, 유지보수 난이도가 높은 **시간표 확인 · 결보강일지 · 주간시간표 PDF 변환 기능을 제거하고 순수 대시보드 기능만 유지**합니다.

**제거 대상 체크리스트 (2027학년도 1학기 개편 시 실행)**
1. **삭제 전 커밋 해시 기록**: 삭제 작업 직전의 커밋 해시를 아래 ②번 복원 가이드에 먼저 기록·커밋합니다.
2. **파일 삭제**:
   - `admin/timetable.html`, `admin/timetable-logic.js`
   - `admin/gyeolbogang.js`, `admin/gyeolbogang-template.hwpx`
   - `tools/timetable_pdf_to_json.py` (및 빈 `tools/` 폴더)
3. **연결 제거**:
   - `admin/index.html` 헤더의 `[시간표 확인]` 버튼(`#open-timetable-btn`), 관련 CSS 및 클릭 핸들러 제거
4. **Firestore 정리**:
   - Firebase 콘솔에서 기존 `timetable/base` 문서(교사 실명 포함) 삭제
   - `firestore.rules`의 `match /timetable/{docId}` 규칙 제거 후 Firebase 콘솔 또는 CLI로 재배포
5. **문서 정리**:
   - `AGENTS.md`, `CLAUDE.md`, `HANDOVER.md`의 운영 안내를 순수 대시보드 기준으로 정리 *(아래 ②번 재도입 가이드는 유지)*

**개편 후 남는 2027학년도 1학기 재설정 4가지**
1. `data/regular-timetable.json`: 새 학기 반별 정규 시간표로 교체 *(칠판 시간표·변경 과목 빨간색 강조에 사용)*
2. `data/makeup-timetable.json`: 2026년 보정 내역 정리 후 `{}`로 초기화
3. 학급 수 변동 시에만 `display/index.html`, `admin/index.html`(`GRADE_CLASS_COUNTS` 포함) 반 버튼 수정
4. 관리자 페이지에서 지난 학기 공지(`notices`) · 게시판(`boards`) 정리

---

### ② 시간표 확인 · 결보강일지 기능 재도입(복원) 가이드
- **제거 사유**: 주간시간표 PDF 표 추출, 나이스 과목명 매핑·추정, 한글 `.hwpx` 내부 XML 치환이 결합되어 있어 담당자가 바뀌면 유지보수 부담이 크므로 일시 제외합니다. 추후 역량이 축적된 인수인계자가 기능을 다시 살릴 수 있도록 구조와 복원 절차를 남깁니다.

**핵심 구성 요소 및 역할**
- `tools/timetable_pdf_to_json.py`: `pdfplumber`로 교사별 주간시간표 PDF(1행 요일, 2행 교시, 3행~ 교사별 `반\n과목`)를 추출해 Firestore `timetable/base` 업로드용 JSON 생성
- `admin/timetable-logic.js`: DOM 없는 순수 ES 모듈. `NEIS_NAME`(PDF 과목명 → 나이스 과목명), `EXCLUDE_WORDS`(교체 제외 과목), `computeWeek`(보정 > 나이스 > 기본 시간표 판정), `findSwapCandidates`(교체 후보·연강 수 계산) 담당
- `admin/timetable.html`: 교사별 주간 시간표 조회, 교체 후보 탐색, 결보강 계획서 담기 및 `[기본 시간표 올리기]` UI (`NEIS_REFETCH_AFTER`로 당일 나이스 캐시 무효화 지원)
- `admin/gyeolbogang.js` & `admin/gyeolbogang-template.hwpx`: `JSZip`으로 `.hwpx` 안의 `Contents/section0.xml`을 읽어 표1(기간/결강 교사·사유)과 표2(11칸 × 데이터 8줄, 초과 시 행 복제)를 채운 뒤 새 `.hwpx` 생성 *(재도입 시 양식 내 `2026학년도` 문구와 표 행·열 구조 변경 여부 확인 필요)*
- **외부 연결 지점**: `admin/index.html`의 `#open-timetable-btn` 버튼 (`window.open("timetable.html", ...)`)과 `firestore.rules`의 `match /timetable/{docId}` 교사 전용 읽기/쓰기 규칙

**Git 히스토리 기반 복원 방법**
- 결보강 기능 최초 도입 커밋: `76a0a6e` (`Add a 결보강 plan to the timetable window that downloads the school form as hwpx`)
- 기능 유지 상태 확인 커밋: `67039eb`
- 삭제 직전 기준 커밋: *(추후 2027학년도 1학기 삭제 작업 시 해당 커밋 해시 기입)*

```bash
# 1. 삭제 직전 커밋에서 파일 복원 (커밋 해시는 위 기록 참고)
git checkout <삭제_직전_커밋해시> -- \
  admin/timetable.html admin/timetable-logic.js \
  admin/gyeolbogang.js admin/gyeolbogang-template.hwpx \
  tools/timetable_pdf_to_json.py

# 2. 이후 수동 연결 작업
# - admin/index.html 헤더에 [시간표 확인] 버튼(#open-timetable-btn) 및 클릭 핸들러 복원
# - firestore.rules에 match /timetable/{docId} { allow read, write: if isTeacher(); } 추가 후 배포
# - 새 학기 양식(gyeolbogang-template.hwpx 연도) 및 과목 규칙(NEIS_NAME, EXCLUDE_WORDS) 점검
# - tools/timetable_pdf_to_json.py로 기본 시간표 JSON 생성 후 [기본 시간표 올리기] 실행
```
