# class-dashboard

교실 스마트칠판용 11개 반 단일 웹앱(`display/`, `localStorage` 반 구분) + 교사 관리자·시간표 확인·결보강일지(`admin/`).
- **운영·인수인계 매뉴얼**: `HANDOVER.md`
- **에이전트 상세 규칙**: `AGENTS.md` (필독)
- **초기 기획 스펙**: `spec/WebApp_Spec_v0.1.md`

## 핵심 원칙
- 한국어로 응답·문구·커밋 작성.
- 새 파일 생성·구조 변경 전 **계획 먼저 보고 → 승인 → 실행**.
- Firebase `class-dashboard-a52f5` **Spark(무료) 요금제 유지** (유료 전환·Cloud Functions·Storage 금지).
- **Public 저장소 주의**: 교사 실명이 포함된 주간시간표 PDF/JSON, 개인 이메일, 비밀값은 절대 커밋하지 않는다.
- `main` 브랜치 push 시 GitHub Pages(`https://zirtaek-cmd.github.io/class-dashboard/`) 자동 배포.

## 폴더 구조
- `display/`: `index.html`, `app.js`, `manifest.json` (스마트칠판 대시보드)
- `admin/`: `index.html`, `firebase-admin.js`, `timetable.html`, `timetable-logic.js`, `gyeolbogang.js`, `gyeolbogang-template.hwpx`
- `data/`: `regular-timetable.json` (정규 시간표), `makeup-timetable.json` (보정 시간표)
- `tools/`: `timetable_pdf_to_json.py` (교사별 주간시간표 PDF → 업로드용 JSON 변환)
- 루트: `firebase-config.js`, `firebase-options.js`, `firestore.rules`, `AGENTS.md`, `HANDOVER.md`
