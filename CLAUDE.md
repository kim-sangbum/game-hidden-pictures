# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# 숨은그림찾기 (틀린그림찾기) 게임

어린이용 브라우저 틀린그림찾기 게임. 좌/우 두 그림을 비교해 다른 곳을 터치해 찾는다.
안티그래비티(Gemini)로 시작한 프로젝트를 Claude Code로 이어서 작업 중이다.

## 작업 규칙
- 답변·주석·커밋 메시지는 **한국어**로 쓴다. 사용자는 코딩 전문가가 아니므로 쉬운 말로 설명한다.
- 기능 단위로 작게 고치고, 끝나면 `npm run build`로 타입 오류가 없는지 확인한다.
- 새 npm 라이브러리는 추가하기 전에 사용자에게 먼저 묻는다.
- 화면에 보이는 변경은 가능하면 실제 브라우저로 띄워 확인한다.
- **커밋은 사용자가 요청할 때만 한다.** 먼저 커밋하거나 커밋을 권하지 않는다.
- 커밋할 때는 Claude가 고친 파일만 넣는다. 안티그래비티가 만든 변경(새 그림, `stagesData.ts`)이 섞여 있으면 함께 넣을지 사용자에게 묻는다.

## 요구사항
- 전체 요구사항과 구현 상태는 `docs/SPEC.md`에 있다. 기능을 고치기 전에 먼저 읽는다.
- 요구사항이 바뀌거나 기능이 구현되면 `docs/SPEC.md`의 상태 표시도 함께 고친다.

## 명령어
- `npm install` — 의존성 설치
- `npm run dev` — 개발 서버 (http://localhost:3000, 브라우저 자동 열림)
- `npm run build` — 타입 검사(`tsc`) + 빌드 → `dist/`
- `npm run preview` — 빌드 결과 미리보기
- 테스트·린트 도구는 아직 없다.
- 배포: `main`에 push하면 GitHub Actions(`.github/workflows/pages.yml`)가 GitHub Pages에 올린다. 주소는 https://kim-sangbum.github.io/game-hidden-pictures/

## 기술 구성
React 19 + TypeScript(strict) + Vite 6 + Tailwind CSS 3. 서버 없음, 데이터는 모두 브라우저 `localStorage`.
그 외 라이브러리: `canvas-confetti`(축하 효과), `lucide-react`(아이콘). 폰트는 Google Fonts의 Jua·Gaegu.

## 파일 구조
- `src/App.tsx` — 게임 전체 상태(스테이지·라운드·하트·타이머·코인·모달)를 관리하는 중심 파일. 화면 조각은 `src/components/`에 있다
- `src/components/GameBoard.tsx` — 좌/우 그림판, 클릭 판정, 확대·밀기 손동작. 확대 값은 `App.tsx`의 `view`를 두 그림이 함께 쓴다 (`src/utils/boardView.ts`)
- `src/components/CursorPointer.tsx` — 커스텀 커서. 상점 아이템 목록 `SHOP_ITEMS`도 여기에 있다
- `src/utils/puzzleGenerator.ts` — 라운드에 맞는 퍼즐 고르기·만들기 (아래 "퍼즐이 정해지는 순서")
- `src/utils/stagesData.ts` — 테마별 50개 라운드 목록(제목·설명·대표 이미지). 목차 화면과 게임 화면의 제목·부제에 함께 쓴다
- `src/utils/sound.ts` — 효과음(`sound`)과 배경음악(`bgm`). 음원 파일 없이 Web Audio API로 만든다
- `src/data/pairPuzzles.json` — 게임이 읽는 짝 그림 데이터. **자동 생성 파일이라 직접 고치지 않는다** (`npm run export-pairs`)
- `public/assets/` — 그림 파일(jpg). `*_original.jpg` / `*_diff.jpg`가 한 쌍의 퍼즐(예전 방식)
- `public/puzzles/` — 틀린 그림 짝 작업 파일(`<ID>.json`)과 검사 결과(`<ID>.check.json`), 목록(`index.json`)
- `public/assets/pairs/` — 합성으로 만든 짝 그림(`<ID>_a.jpg`, `<ID>_b.jpg`)
- `tools/make-pair.ps1` — 짝 그림 합성·검사 도구 (`npm run pair -- <ID> <모드>`)
- `tools/recolor.ps1` — 색 바꾸기로 고친 그림 만들기 (`npm run recolor -- <ID>`). 테마1 짝 그림은 이 방식으로 만든다
  - **작은 물건의 색만 살짝 바꾸지 않는다.** 아이가 찾지 못한다 (2026-12-20 사용자 의견). 물건 전체를 반대되는 색으로 칠하거나(`recolor.poly`) 물건을 없앤다. 사용법은 `docs/PAIR_WORKFLOW.md`
- 테마2 짝 그림은 사용자가 Gemini 웹/앱에서 직접 만든다 (유료 API는 쓰지 않는다). 도구:
  - `tools/gemini-specs.mjs` — 번호별 바꿀 곳 목록 (1~25번 5곳, 26~50번 7곳)
  - `node tools/gemini-make-json.mjs 05 06` — 위 목록으로 작업 파일(`public/puzzles/theme2_NN.json`)을 만든다. `proposed` 상태인 파일만 덮어쓴다
  - `npm run gemini-grid -- 05` — 원본에 10% 눈금을 그린 그림 (`work/preview/grid/`)
  - `npm run gemini-plan -- 05,06` — 작업 파일 + 상자 그림 + 확인용 그림 (`work/preview/check_*.png`)
  - `npm run gemini-pack -- 05 06` — Gemini에 올릴 묶음 (`work/gemini/theme2_NN/`)
- 테마2 원본은 끝났다. 안티그래비티는 테마1 `_diff.jpg`(게임의 "틀린그림찾기" 그림)를 만든다 (2026-12-07). 안티그래비티에 줄 일은 `.handoff/to-antigravity.md`에 적는다
- `npm run pair -- <ID> measure` — 실제로 바뀐 범위를 잰다. 상자는 이 값에 여유를 더해 잡고, 합성 뒤 확대해서 흔적이 없는지 본다. 테마1 틀린그림찾기 그림 ID는 `theme1_NN_diff`
- 놀이 종류(틀린색찾기/틀린그림찾기) 기획은 `design/plan.md`에 있다
- `tools/review.html` — 짝 그림 확인 화면 (개발 서버에서 `/tools/review.html`)
- `dist/`, `test-results/`, `work/preview/`, `work/gemini/`, `work/edited/theme1_*.png`는 정리해서 없을 수 있다(2026-12-31). 모두 위 명령으로 다시 만들 수 있다. 테마1 색 그림을 다시 합성하려면 먼저 `npm run recolor -- <ID>`를 돌린다
- `work/edited/` — 합성에 쓰는 고친 그림(색 바꾸기 결과, Gemini 결과). **git에 올라가지 않는다.** 색 바꾸기 결과는 다시 만들 수 있지만 테마2 Gemini 결과는 그럴 수 없으니 지우지 않는다
- `work/prompts/` — 제미나이 요청문
- 짝 그림 작업 순서는 `docs/PAIR_WORKFLOW.md`를 따른다

## 게임 규칙 (App.tsx 상수)
- 테마: `teenieping`, `heroes`(한국 위인), `cute_animals`
- 10 스테이지 × 5 라운드. 라운드 5개를 깨면 스테이지 클리어
- 하트 5개. 잘못 누르면 1개 감소 → 0이 되거나 시간이 다 되면 정답 보기 후 1-1부터 다시 시작
- 하트는 라운드가 바뀌어도 이어진다. 새 스테이지로 가거나 놀이 종류를 바꾸면 5개로 돌아온다
- 힌트는 라운드마다 3번, 3초씩 보인다
- 틀린색찾기는 테마1에만 있다. 다른 테마에서는 놀이 종류 버튼이 잠긴다
- 제한 시간: `max(60, 180 - (스테이지-1)*10)`초
- 스테이지 클리어 보상: `50 + 남은 하트 × 3` 코인 → 마트에서 커서 아이템 구매

## 남은 그림 작업
- 원본 100라운드분은 끝났다. 테마1 diff 50장(2026-12-31)과 테마2 짝 그림 50장(2026-12-27)도 모두 끝나, 남은 그림은 없다.
- 안티그래비티가 같은 시간에 새 그림 파일을 만들거나 `stagesData.ts`를 바꿀 수 있다. Claude는 그 파일들을 지우거나 이름을 바꾸기 전에 반드시 먼저 묻는다.
- 원본 파일 이름 규칙: `theme{테마번호}_{두자리 번호}_{영문_장면이름}.jpg` (예: `theme1_01_cloud_amusement_park.jpg`). 테마1 diff는 끝에 `_diff`가 붙는다.
- 테마2의 1번과 3번 원본은 예전 그림이다 (`hr_1` → `sejong_library_original.jpg`, `hr_3` → `stage2_original.jpg`).

## 퍼즐이 정해지는 순서
`generatePuzzle(단계, 라운드, 테마, 놀이 종류)`는 아래 순서로 찾고, 먼저 나온 것을 쓴다.
1. `pairPuzzles.json`의 짝 그림: 고른 놀이 종류 → 없으면 같은 라운드의 다른 종류
2. `AI_ILLUSTRATION_PUZZLES`의 `{테마}_{단계}_{라운드}` → 없으면 `{테마}_1_1`(홀수 라운드) / `{테마}_1_2`(짝수 라운드)
3. 스티커 무작위 퍼즐

- 테마1과 테마2는 50라운드 모두 1번에서 끝난다. 그래서 안티그래비티가 `AI_ILLUSTRATION_PUZZLES`에 넣은 `teenieping_*` 항목은 **게임에 나오지 않는다.** 새 diff 그림은 짝 그림 작업(`public/puzzles/theme1_NN_diff.json` → 합성 → `export-pairs`)을 거쳐야 나온다.
- `export-pairs`는 상태가 `approved`·`composed`·`verified`이고, 검사 결과에서 상자 밖 변화가 0인 것만 내보낸다. 빠진 그림과 이유는 실행 결과의 "건너뜀"에 나온다.
- 새 짝 그림의 ID는 `public/puzzles/index.json`에도 넣는다. 없으면 `export-pairs`가 "건너뜀" 표시도 없이 빠뜨린다.

## 퍼즐 데이터의 현재 상태
- **테마1 50라운드는 짝 그림이 게임에 연결되어 있다** (2026-12-02).
  - 데이터: `src/data/pairPuzzles.json`. `npm run export-pairs`가 `public/puzzles/`에서 만든다. 짝 그림을 고치면 다시 실행한다.
  - 단계 s, 라운드 r → `theme1_{(s-1)*5+r}`. 정답은 상자(`Difference.box`)로 판정한다. 그림판은 그림 비율(`PuzzleData.aspectRatio`)에 맞춘다.
- 테마1 틀린그림찾기도 50라운드 모두 연결되어 있다 (2026-12-31).
- 테마2는 50라운드 모두 연결되어 있다 (2026-12-27). 예전 퍼즐 `heroes_1_1`, `heroes_1_2`는 이제 게임에 나오지 않는다.
- 놀이 종류: `kind`가 `color`면 틀린색찾기(테마1 색 변경), `picture`면 틀린그림찾기(테마1 diff, 테마2 전부). 고른 종류가 없는 라운드는 다른 종류로 채운다.
- `cute_animals` 테마는 일러스트 없이 스티커 무작위 퍼즐을 쓴다.
- 정답 좌표는 그림 크기에 대한 **퍼센트(0~100)** 값이고, `radius`도 퍼센트다.

## 주의할 점
- 배경음악 곡을 추가할 때는 `sound.ts`의 `TRACKS`, `BgmTrack` 타입, `voices` 초깃값 세 곳에 같은 이름을 넣는다. 어떤 곡을 틀지는 `App.tsx`의 `bgmTrack`이 정한다.
- `tools/*.ps1`은 **BOM이 있는 UTF-8**로 저장해야 한다. Windows PowerShell 5.1은 BOM이 없으면 한글을 깨뜨린다.
- 개발 서버(Vite)는 없는 파일을 요청해도 404 대신 `index.html`을 돌려준다. fetch로 JSON을 읽을 때는 content-type을 확인한다.
- 계정 PIN이 localStorage에 평문으로 저장된다. 가족용 로컬 게임이라 현재는 허용하지만 온라인화하면 바꿔야 한다.
- 데이터의 그림 경로는 `/assets/...`로 쓰고, 화면에 넣을 때 `assetUrl()`(`src/utils/assetUrl.ts`)로 배포 경로를 붙인다. 새로 그림을 보여 주는 곳도 꼭 `assetUrl()`을 거친다.
- Git Bash에서 `--base=/...`처럼 `/`로 시작하는 인자를 주면 윈도우 경로로 바뀐다. `MSYS_NO_PATHCONV=1`을 붙인다.
- 프로젝트가 OneDrive 폴더 안에 있다. `node_modules` 동기화로 느려지거나 파일이 잠길 수 있다.

## 소개 페이지
소개 페이지: `docs/doc.json`(글)과 `docs/screenshots/`(실제 화면)로 `docs/index.html`을 만든다. 사용자 스킬 `dev-webgame-documentation`의 `build` → `check --browser`를 쓰고, 이때 생기는 `docs/README.generated.md`는 지운다. 배포하면 `/docs/`에서 열리고 게임 모음(`../game-hub`)의 「소개 보기」가 이 주소로 간다. 이 페이지에서는 이름을 「틀린그림찾기」로 쓴다.
