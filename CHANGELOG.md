# 변경 이력 (CHANGELOG) — galaxy3d-viewer

## 2026-12-20 — 서비스 워커 갱신 때 다른 앱 캐시 보존

- 같은 사이트 주소에 속한 다른 앱의 오프라인 자료가 뷰어 갱신 때 사라지지 않도록 정리 대상을 이전 g3d-v번호 캐시로 한정했다. 새 버전은 g3d-v16이다. 화면과 디코딩 로직은 유지했다.
- web/sw.js와 기존 CI 진입점 web/stereo.test.mjs에 반영했다. 수정 전 VM에서 다른 앱 캐시 삭제를 재현했다. 수정 후 Node HEIC·입체 판정·캐시 회귀 및 격리 Chrome 390px에서 이전 버전만 정리, 타 앱 내용과 미래 버전 보존, 오프라인 다시 열기를 확인했다. 사용자 샘플 또는 실물 기기로 검사하지 않았다.
- 작업자 Codex / GPT-6. codex/isolate-viewer-cache-20261220 브랜치의 검사와 원격 동기화 결과는 상위 RESULT.md에 기록한다.


> 규칙: 상위 `C:\AI Projects\AGENTS.md`. 최신 항목이 위. 작업 규칙은 `AGENTS.md`.

## 2026-12-04 — 커서 장식 제거 운영 반영 승인

- 사용자 “응 반영해” 승인에 따라 커서 장식 제거분의 커밋·main 병합·기존 경로 배포를 진행한다. 터치·스와이프·실데이터·접근 제한을 유지한다.
- 기존 브라우저 32개 화면 검증 완료. PR 검사와 배포 결과는 `C:/AI Projects/cursor-effects-deployment-2026-12-04.md`에 기록한다.
- 작업자: Codex. 이 기록 시점에는 운영 반영 진행 중이며 성공을 미리 주장하지 않는다.

## 2026-12-04 — 폰·태블릿 중심으로 커서 전용 장식 제거

- 사용자 지시: 마우스 커서 반응 효과는 불필요하며 폰·태블릿을 더 많이 사용함.
- EunhoFX 초기화에서 커서 추적 조명(light)·자석 이동(magnetic)의 해당 연결만 제거. 기본 버튼 상태·포커스, 터치/클릭·드래그, 숫자·선택·완료 효과 유지. 라이브러리 공통 API와 라이선스는 그대로.
- 기존 Astryx 테마·색·폰트·배치를 유지하고 HIG의 터치·키보드 피드백도 유지.
- 검증: 1440·1024·390px 초기/입력 화면과 일반 모션 PC에서 .fx-light 및 장식용 pointermove 등록 0, 페이지 오류·가로 넘침 0. 파일 선택·드롭 화면 확인. 서비스 워커 g3d-v14→g3d-v15. 실제 HEIC/동영상 디코딩·오프라인 재설치 검사는 미실행.
- 관련 파일: `web/index.html`, `web/sw.js`, `DESIGN.md`, `RESULT.md`.
- 동기화: 작업 브랜치에서 커밋·push 대상으로 준비. main 병합·운영 배포는 아직 하지 않음. 실제 동기화 결과는 C:/AI Projects/RESULT.md에 기록.
- 작업자: Codex

## 2026-12-01 — gemini-frontend-design 9차 글자 단계

- 무엇: google-gemini/demolab `gemini-frontend-design` 규칙(Apache-2.0)으로 Astryx 글자 토큰을 덮어써(`--text-supporting-size` 13px, 본문·라벨 15px, 큰 글자·소제목 18px) 본문 크기를 13/15/18 세 단계로 줄이고 12.8px 글자를 없앴다. 감상 패널에서 잘리던 안내 글이 들어맞는다. 서비스 워커 캐시 `g3d-v14`.
- 왜: 은호당님 지시(12-01, "제미나이 스킬을 바탕으로 모두 과감하게 적용해도 돼"). 색·입체 장면·문구 그대로.
- 커밋: `6f95062`(변경), `5b4baa7`(기준 그림 34장, CI run 46618569632 결과물). PR #5 → `6ea1c26`(12-01 18:45 KST 병합).
- 배포: GitHub Pages 워크플로 run 46619701254 성공. 공개 `index.html` 해시가 로컬과 같고, 1440·390 화면을 공개 주소에서 확인했다.
- 관련 파일: `web/index.html`, `web/sw.js`, `tests/visual/baselines/`
- 작업자: Grok Bot (백업: `C:\Users\phlog\ai-audit\backups\20261201-1825-round9b\`)

## 2026-11-30 — 폰·태블릿 화면 비교

- 무엇: 홈, 보는 법, 오류, 여는 중, 끌어다 놓기, 감상, 조절, 크기 보정을 360·390·430·768·1024px에서 찍어 기준 그림과 비교한다. GitHub Actions에서 Chromium으로 돌리고, 어긋나면 배포로 가지 않는다. 입체 캔버스와 구슬은 한 프레임으로 굳힌 뒤 가장자리만 허용한다.
- 왜: eunho-fx와 한글 줄바꿈(`word-break: keep-all`)이 좁은 폭에서 레이아웃을 바꾸는지 보려는 것.
- 고친 것: 360·390px에서 크기 보정 신용카드 상자(약 324px)가 창 오른쪽 밖으로 잘렸다. 상자 mm는 그대로 두고 좁은 창의 좌우 여백만 줄였다. 서비스 워커 캐시는 `g3d-v13`.
- 관련 파일: `tests/visual/`, `playwright.config.js`, `package.json`, `.github/workflows/pages.yml`, `web/index.html`, `web/sw.js`
- CI: 화면 비교는 `ubuntu-24.04`에서 돈다. `ubuntu-latest`가 26.04가 되면서 Playwright 1.57이 Chromium 의존성 설치를 거절했다.
- 작업자: Cursor Cloud Agent

## 2026-11-25 — libraries.dev 효과 적용 (eunho-fx)

- 무엇: 은호당님 지시("libraries.dev 효과 컴포넌트 중 어울리는 것을 내 AI 페이지 전부에 적용"). libraries.dev 라이브러리(border-beam·thinking-orbs·liquid-gooey·metal-fx·img-fx)는 React 18 전용이라, 같은 효과를 React 없이 쓰는 공용 파일 eunho-fx 1.0(CSS+JS, gzip 약 10KB, thinking-orbs 엔진 MIT 포함)을 붙였다.
- 이 페이지에 쓴 것: 제목 은빛(Liquid metal), 파일을 끌어 올리면 놓을 자리 둘레 빛, 디코딩 중 구슬(`solving`), 첫 화면→보기 화면 넘어갈 때 물결 한 번, 고르기 단추 자석·커서 빛. 입체 감상 화면 안에는 효과를 넣지 않음.
- 관련 파일: `web/index.html`, `web/vendor/eunho-fx.js`·`eunho-fx.css`·`eunho-fx-LICENSE.txt`(새로), `CHANGELOG.md`
- 남은 일: 커밋·푸시(=GitHub Pages 반영)는 은호당님 승인 후.
- 지킨 것: 계산·저장·전송 로직과 글자(문구)는 바꾸지 않았다. `prefers-reduced-motion`이면 움직임이 모두 멈추고, 자석·커서 빛은 마우스가 있는 큰 화면에서만 켜진다. 화면 밖·숨은 탭에서는 멈춘다.
- 작업자: Grok Bot (백업: `C:\Users\phlog\ai-audit\backups\20261125-2045\`)

## 2026-11-21 — 저장소 점검

- 무엇: 영상을 재생하지 못하면 오류 안내 뒤에 빈 감상 화면을 다시 열던 흐름을 끊었다. HEIC `ster` 그룹 파서와 평면 JPEG 거부를 샘플 없이 검사하게 했다. 배포 설정은 건드리지 않았다.
- 왜: 메타데이터 실패를 삼키고 감상을 이어 가면, 안내가 바로 지워진다. 파서 검사는 샘플 파일이 없어도 CI의 `stereo.test.mjs`가 같이 돌린다.
- 관련 파일: `web/app.js`, `web/heic.unit.test.mjs`, `web/stereo.test.mjs`
- 작업자: Cursor Cloud Agent (Grok Bot 구록이 경유)
- 남은 일: Pillow 11.1.0 권고는 변환 회귀 샘플이 없어 올리지 않음. 폰에서 깨진 영상 파일로 오류 문구만 보이는지 확인.

## 2026-11-18 — astryx 테마 이식으로 UX/UI 정비

- 무엇을 바꿨는지 / 사용자 지시: "astryx와 stageshow를 활용해 웹에 배포된 사이트 UXUI 손보기", 테마만 이식하고 HIG는 보조 기준. Neutral 0.7.16을 화면 기준으로 두고, Figtree를 저장소에 넣어 외부 글꼴 요청 없이 쓰게 했다. 테마 CSS가 비워 둔 글꼴 두께·간격 토큰을 채우고, 카드·끌어놓기 테두리를 구분되는 중립색으로 올렸다. 3D로 그리는 코드와 한국어 문구는 그대로다. stageshow 삽화는 넣지 않았다.
- 왜: 이 페이지는 파일을 골라 입체로 보는 도구라, 사진과 적청 확인을 방해하지 않는 무채색 Neutral이 맞다. 테마 파일만 두면 제목 굵기가 빠지고 라틴 글꼴이 로드되지 않는다. 44px 터치, 포커스, 대비, 라이트/다크, 동작 줄이기는 토큰 밖의 보조 기준이다.
- 관련 파일: `web/index.html`, `web/sw.js`, `web/manifest.webmanifest`, `web/vendor/astryx/`, `web/vendor/astryx-theme-neutral-0.7.16.css`, `DESIGN.md`, `AGENTS.md`
- 작업자: Cursor Cloud Agent (Grok Bot 구록이 경유)
- 남은 일·확인 필요: 샘플 3D 파일로 평행/교차, 조절 패널, 크기 보정 창을 폰 가로 전체화면에서 볼 것. 이미 설치된 앱이 `g3d-v12` 캐시로 글꼴까지 받는지 볼 것.

## 2026-11-17 — Astryx Neutral 뷰어 화면 적용

- Astryx Neutral 0.7.16과 MIT 라이선스를 `web/vendor/`에 고정 포함하고 정적 뷰어 UI를 토큰 기반으로 정리했다. 기존 DOM ID·파일 입력·검정 감상 무대·기기 내 처리 동작을 유지했고 `web/app.js`는 수정하지 않았다. 서비스 워커를 `g3d-v11`로 올리고 테마 CSS를 오프라인 셸에 추가했다.
- 검증: `node web/stereo.test.mjs`, `node --check web/app.js`, `node --check web/sw.js`, 최종 `git diff --check` 통과. Impeccable 검출 결과 없음. 정적 검토로 380px 단일 열, 44px 조작 영역, 포커스 및 동작 줄이기 규칙을 확인했으나 브라우저 시각 검증은 로컬 브라우저 도구 시작 실패로 미완료. 샘플 파일은 열지 않았다.
- 동기화: 로컬 커밋만 진행하며 푸시·배포하지 않음.
- 관련 파일: `web/index.html`, `web/sw.js`, `DESIGN.md`, `web/vendor/astryx-theme-neutral-0.7.16.css`, `web/vendor/astryx-theme-neutral-LICENSE.txt`.
- 작업자: Cue.

## 2026-11-02 — 빠진 기록 보충 (audit_projects.py 점검)

- 기록 보충: 마지막 기록 뒤 커밋 4개가 CHANGELOG에 없어 커밋 기록으로만 적는다(코드는 열지 않음).
  - 2c89354 11-01 03:04 사진/영상 선택 버튼 분리
  - f21045a 11-01 04:02 사진 선택기 방식 비교용 임시 시험 페이지
  - 30442a0 11-01 04:07 폰에서 사진 고르기 방식을 직접 골라 저장
  - 247347a 11-01 16:52 사진 선택기 accept 고정(image/*+HEIC), 임시 시험 페이지 제거, sw v10
- 확인 못 한 것: 누가 작업했는지는 기록 없음.
- 작업자: Grok Bot (은호당님 승인 'A와 C부터', 점검 Page 자동 적용 항목)

## 2026-11-01 — 의존성 버전을 고정하고 배포 전에 pytest를 돌림

- 무엇: `core/requirements.txt`의 numpy·opencv-python·pillow·pillow-heif·pytest를 코드가 부르는 API의 하한으로 고정했다(ster 그룹은 pillow-heif 1.8.0, EXIF는 Pillow 11.1.0, Python 3.12 휠 기준 numpy 1.26.4와 OpenCV 4.10). GitHub Pages 워크플로는 배포 전에 `pytest`와 `web/stereo.test.mjs`를 돌리고, 실패하면 wasm 빌드와 배포로 가지 않는다. 같은 검사는 풀 리퀘스트에서도 돈다. 샘플이 없어도 좌우 판정, 잘못된 입력 거부, FFmpeg 7.1·MV-HEVC 확인, CLI 집계를 검사하는 테스트를 더했다. 변환 동작은 바꾸지 않았다.
- 왜: 버전이 풀려 있으면 설치할 때마다 라이브러리가 달라지고, 테스트가 깨져도 Pages에 올라갔다. 사용자 지시(기본기만 보강, 동작은 유지).
- 동기화: 시작 전 `main`은 `origin/main`과 같았다. 이 변경만 커밋·푸시.
- 작업자: Cursor Cloud Agent / Grok 4.7

## 2026-11-01 — 적청 안경 깊이 점검 페이지를 git에 넣음

- 무엇: 커밋되지 않고 남아 있던 `web/anaglyph-test.html`을 커밋했다. 빨강-청록(적청) 안경으로 보는 깊이 진단용 한 페이지 시험 도구다. 시차(두 눈 어긋남)를 0~80px 슬라이더로 바꿔 보며 오브젝트가 배경보다 앞으로 떠 보이는지, 좌우 번갈아 보기로 정렬을 확인한다. 10-24 '적청 안경 모드 추가'(`5551c1f`) 작업과 이어지는 수동 점검 페이지다. 다른 코드는 바꾸지 않았다.
- 왜: 전체 진단에서 커밋 안 된 파일로 남아 있었다. 사용자 지시("나머지는 진행해").
- 동기화: 시작 전 `git pull --ff-only`, 이 파일과 시험 페이지만 커밋·푸시.
- 작업자: Kiro / Claude Opus 5.5

## 2026-10-31 — 규칙 파일을 AGENTS.md로

- 무엇: `CLAUDE.md`의 작업 규칙을 글자 그대로 `AGENTS.md`로 옮기고 `CLAUDE.md`는 `@AGENTS.md` 한 줄로. `web/stereo.js` 주석의 "CLAUDE.md 원칙 5"를 "AGENTS.md 원칙 5"로. 코드 동작은 그대로.
- 왜: 상위 규칙(규칙은 AGENTS.md에 두고 CLAUDE.md는 불러오기만)과 전체 진단(`C:\AI Projects\CHANGELOG.md` 같은 날 항목). Claude Code만 읽던 규칙을 Kiro·Codex도 읽게. 사용자 지시 "응"(규칙 파일 정리).
- 동기화: 시작 전 `git pull --ff-only`(이미 최신), 이 세 파일과 함께 커밋·푸시. 커밋 안 된 `web/anaglyph-test.html`(10-31 21:06, 다른 작업의 것)은 그대로 둠.
- 기록 보충: 10-24의 커밋 세 개(적청 안경 모드 추가 `5551c1f`, 앱 아이콘 교체 `42e4bb3`·`518cca4`)는 이 파일을 만들기(10-27) 전 것이라 여기 없다.
- 작업자: Kiro / Claude Opus 5.5

## 2026-10-27 — 웹 뷰어 화면을 Apple HIG 기준으로 다듬음

- 사용자 지시: `C:\AI Projects` 아래 웹페이지는 모두 Apple 디자인 가이드라인(developer.apple.com/kr/design) 기반으로 예쁘게 만들 것
- 적용한 HIG(색상·타이포그래피·레이아웃 페이지를 읽고 반영): 시스템 의미 색과 강조색 하나(tint), 라이트/다크 자동 전환, 텍스트 스타일 단계(큰 제목 34/41, 본문 17, 각주 13), 알약 버튼과 44px 터치 영역, 둥근 묶음 카드(반경 26)와 시트(34), 보기 화면의 조작 층(버튼·패널)에만 유리 재질, 투명도 줄이기·움직임 줄이기 설정 존중, 키보드 포커스 링
- 바꾼 것은 `web/index.html`의 스타일과 `theme-color`뿐. 요소 id·클래스·스크립트는 그대로. 강조색은 노란색에서 시스템 파랑으로 바뀜
- `web/sw.js`: 캐시 이름 `g3d-v6` → `g3d-v7` (이미 설치된 앱이 새 화면을 받도록)
- 확인: 첫 화면을 라이트·다크 모드로 모바일 크기에서 직접 확인함. **파일을 열었을 때의 보기 화면(캔버스, 아래 막대, 조절 패널, 크기 보정 창)은 샘플 파일 없이 확인하지 못함**
- 관련 파일: `web/index.html`, `web/sw.js`
- 작업자: Claude Code / Sonnet 5.5
- 남은 일: 실제 3D 파일로 보기 화면 확인
