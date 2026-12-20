# 현재 단계 결과

## 2026-12-20 — 서비스 워커 갱신 때 다른 앱 캐시 보존

- 같은 사이트 주소에 속한 다른 앱의 오프라인 자료가 뷰어 갱신 때 사라지지 않도록 정리 대상을 이전 g3d-v번호 캐시로 한정했다. 새 버전은 g3d-v16이다. 화면과 디코딩 로직은 유지했다.
- web/sw.js와 기존 CI 진입점 web/stereo.test.mjs에 반영했다. 수정 전 VM에서 다른 앱 캐시 삭제를 재현했다. 수정 후 Node HEIC·입체 판정·캐시 회귀 및 격리 Chrome 390px에서 이전 버전만 정리, 타 앱 내용과 미래 버전 보존, 오프라인 다시 열기를 확인했다. 사용자 샘플 또는 실물 기기로 검사하지 않았다.
- 작업자 Codex / GPT-6. codex/isolate-viewer-cache-20261220 브랜치의 검사와 원격 동기화 결과는 상위 RESULT.md에 기록한다.


- 날짜: 2026-12-04 KST
- 작업자: Codex
- 한 일: 커서 전용 EunhoFX 연결 제거. 사용자 폰·태블릿 우선 선호를 DESIGN.md에 기록.
- 변경 파일: web/index.html, web/sw.js, CHANGELOG.md, DESIGN.md.
- 검증: 로컬 Chromium 1440/1024/390px 및 일반 모션 PC에서 커서 효과 0, 페이지 오류·가로 넘침 0. 파일 선택·드롭 화면 확인. 서비스 워커 g3d-v14→g3d-v15. 실제 HEIC/동영상 디코딩·오프라인 재설치 검사는 미실행.
- 증거: C:/Users/phlog/Documents/Codex/2026-09-03/goal-read-https-chatcut-io-chatgpt/cursor-effects-verification/ 및 cursor-effects-verification-normal/.
- 다음 단계: 작업 브랜치 변경 검토 후 프로젝트 규칙에 따른 운영 반영. 이번 제거와 별도로 새 시각 효과 적용안은 아직 설계 단계.
- 동기화/막힌 점: 작업 브랜치에서 커밋·push 대상으로 준비. main 병합·운영 배포는 아직 하지 않음. 실제 동기화 결과는 C:/AI Projects/RESULT.md에 기록.

## 운영 반영 승인

- 2026-12-04 사용자 승인 완료. 이 브랜치에서 PR 검사 후 main 병합·기존 배포 경로 적용.
- 최신 배포 상태·실제 응답 검증은 C:/AI Projects/cursor-effects-deployment-2026-12-04.md를 참조. 앞의 승인 대기 상태는 해소됨.
