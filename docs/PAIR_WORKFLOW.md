# 틀린 그림 짝 만드는 순서

> **지금 쓰는 방식 (2026-11-29~): 색 바꾸기.** 아래 4단계(제미나이 그림 생성) 대신 Claude가 색을 바꿔서 고친 그림을 만든다.
> ```bash
> npm run recolor -- <ID>        # work/edited/<ID>.png 생성 (changes[].recolor 의 from → to)
> npm run pair -- <ID> compose   # 합성 + 검사
> ```
> - `recolor`: `{ "from": "pink", "to": "green" }`
> - 색 이름: red orange yellow gold green mint teal lightblue blue navy purple pink magenta brown white silver grey black cream bluegrey redorange any
>   (`any`는 from에만 쓸 수 있다)
> - `"solid": true`: 상자를 물건에 딱 맞게 그렸을 때 쓴다. 같은 색이 상자 밖으로 이어져도 배경으로 보지 않는다.
> - `"poly": [[[x,y], ...]]`: 물건 모양(그림 크기에 대한 퍼센트)대로 안쪽 전체를 칠한다. 반쪽만 칠해지거나 배경에 번질 때 쓴다. 두 번째 모양은 구멍이 된다. 검은 물건은 `"dark": true`를 함께 쓴다.
> - 작업 파일 맨 바깥의 `recolorBase`: 그 그림(Gemini 결과)에서 시작해 `recolor`가 있는 곳만 원본에서 다시 칠한다 (theme2_30, theme2_39).
> - **작은 물건의 색만 살짝 바꾸지 않는다.** 폭 640px로 줄였을 때 뚜렷하게 바뀐 점이 100개보다 적으면 아이가 찾기 어렵다. 물건 전체를 반대되는 색으로 칠하거나 없앤다.
> - **상자는 물건 전체를 덮어야 한다.** 일부만 덮으면 색이 반쪽만 바뀐다.
> - 게임에 반영하기: `npm run export-pairs` → `src/data/pairPuzzles.json` 이 다시 만들어진다. (7단계)

요구사항은 `docs/SPEC.md`의 R-70 ~ R-75에 있다. 이 문서는 실제 작업 순서다.

## 한눈에 보기

| 순서 | 누가 | 하는 일 | 결과 |
|---|---|---|---|
| 1 | Claude | 원본을 보고 바꿀 곳 5개(6~10단계는 7개)를 제안한다 | `public/puzzles/<ID>.json` (`status: proposed`) |
| 2 | 사람 | 확인 화면에서 제안을 보고 승인하거나 고친다 | `status: approved` |
| 3 | Claude | 제미나이에게 보낼 요청문을 만든다 | `work/prompts/<ID>.txt` |
| 4 | 제미나이 | 요청문대로 고친 그림을 만든다 | `work/edited/<ID>.png` |
| 5 | Claude | 합성하고 검사한다 | `public/assets/pairs/<ID>_a.jpg`, `_b.jpg`, `public/puzzles/<ID>.check.json` (`status: composed`) |
| 6 | 사람 | 확인 화면에서 짝 그림을 보고 최종 확인한다 | `status: verified` |
| 7 | Claude | 게임에 연결한다 | |

## 명령어

```bash
npm run pair -- <ID> boxes     # 원본에 상자를 그려 work/preview/<ID>_boxes.png 로 저장
npm run pair -- <ID> prompt    # 제미나이 요청문 만들기
npm run pair -- <ID> detect    # 제미나이 그림에서 실제로 바뀐 곳 찾기 (요청하지 않은 변경도 찾아냄)
npm run pair -- <ID> compose   # 합성 + 검사
```

## 확인 화면

`npm run dev`를 실행한 뒤 브라우저에서 엽니다: http://localhost:3000/tools/review.html

- **상자 보기**: 바꿀 곳(정답) 상자를 켜고 끈다.
- **번갈아 보기**: 왼쪽 그림과 오른쪽 그림을 한 자리에서 번갈아 보여준다. 깜빡이는 곳이 바뀐 곳이다.
- 새 그림을 만들면 `public/puzzles/index.json`에 ID를 추가해야 목록에 나온다.

## 작업 파일 형식 (`public/puzzles/<ID>.json`)

```json
{
  "id": "theme1_01",
  "theme": "teenieping",
  "title": "구름 위 놀이공원",
  "stage": 1,
  "source": "assets/theme1_01_cloud_amusement_park.jpg",
  "edited": "work/edited/theme1_01.png",
  "imageA": "assets/pairs/theme1_01_a.jpg",
  "imageB": "assets/pairs/theme1_01_b.jpg",
  "status": "proposed",
  "changes": [
    {
      "box": { "x": 5.4, "y": 2.8, "w": 14.2, "h": 17.3 },
      "target": "왼쪽 위 초승달",
      "change": "노란 초승달 → 하늘색 초승달",
      "en": "the big yellow crescent moon in the top-left corner becomes light blue"
    }
  ]
}
```

- `source`, `imageA`, `imageB`는 `public/` 기준 경로다. `edited`는 프로젝트 폴더 기준 경로다.
- `box`는 그림 크기에 대한 **퍼센트**다. x, y는 왼쪽 위 모서리이고 w, h는 너비와 높이다.
  - 합성할 때 이 상자 안만 제미나이 그림으로 바뀐다.
  - 게임의 정답 위치로도 이 상자를 쓴다.
- `en`은 제미나이 이미지 생성용 영어 설명이다.
- `status` 값: `proposed`(제안) → `approved`(승인) → `composed`(합성) → `verified`(확인 완료)

## 검사 기준 (`compose` 결과)

| 항목 | 뜻 | 기준 |
|---|---|---|
| 상자 밖에서 달라진 픽셀 | 정한 곳 말고 다른 곳이 바뀌었는지 | **0이어야 한다** |
| 바뀐 비율 | 상자 안에서 실제로 바뀐 부분의 비율 | 3% 미만이면 "제미나이가 안 바꿨을 수 있음" |
| 경계 차이 | 바뀐 부분이 상자 밖으로 넘쳤는지 | 60을 넘으면 "상자를 키워 보세요" |
| editedNoise | 제미나이 그림이 원본과 전체적으로 얼마나 다른지 | 30을 넘으면 "구도가 밀렸을 수 있음" |

이 기준값은 기존 짝 그림 1쌍(`test_cloud_park`, 2026-12-31 삭제)으로만 정했다. 그림이 쌓이면 다시 맞춘다.

## 제미나이에게 부탁할 때

`npm run pair -- <ID> prompt`로 만든 `work/prompts/<ID>.txt`의 내용을 안티그래비티에 그대로 붙여 넣는다.
요청문에는 "원본을 편집하고, 크기와 구도를 유지하고, 목록에 있는 것만 바꾸라"는 규칙이 들어 있다.
제미나이가 다른 곳까지 바꿔도 합성 단계에서 버려진다.

## 테마2: Gemini 웹/앱으로 만들기 (2026-12-06~)

테마2는 색 바꾸기 대신 **사람이 Gemini 웹/앱에서 부분 편집**을 받아 온다. 물건 더하기·없애기·모양 바꾸기도 할 수 있다.

```bash
npm run gemini-grid -- 05          # 원본에 10% 눈금 → work/preview/grid/theme2_05.png (위치 고르기용)
# tools/gemini-specs.mjs 에 바꿀 곳 적기: [x, y, w, h, 무엇을, 어떻게]
npm run gemini-plan -- 05,06       # 작업 파일 + 상자 그림 + work/preview/check_05_06.png (상자 확인)
npm run gemini-pack -- 05 06       # work/gemini/theme2_05/ 에 원본·상자 그림·요청문·사용법
# 사람: Gemini에 그림 2장 + 요청문 → 결과를 work/edited/theme2_05.png 로 저장
npm run pair -- theme2_05 compose  # 합성 + 검사
```

- 바꿀 곳 개수: 1~25번 5곳, 26~50번 7곳. 사람 얼굴·태극기는 바꾸지 않는다.
- 상자 가장자리 12픽셀쯤은 합성할 때 원본과 섞인다. **물건을 없애는 곳은 상자를 물건보다 사방 1.5%쯤 크게** 잡아야 윤곽이 희미하게 남지 않는다 (theme2_01 항아리).
- 결과 그림이 원본의 정확히 2배 크기여도 합성할 때 줄여 맞추므로 괜찮다.
- Gemini 결과 오른쪽 아래(가로 94%, 세로 89% 근처)에는 반투명 ✦ 로고가 있다. 상자 밖이면 합성 때 버려진다.
  상자 안에 걸리면 로고가 상자 밖에 있는 같은 크기의 그림들로 로고의 투명도를 재서 되돌린 `work/edited/<ID>_보정.png`를 쓰고, 작업 파일의 `edited`를 그 파일로 바꾼다 (2026-12-22 theme2_43·44·46).
- **그림 전체를 다시 그려 오면 쓸 수 없다.** `detect`에서 바뀐 덩어리가 그림 전체(0,0,100,100) 하나로 나오면 다시 받아 온다.
  원본과 상자 그림을 함께 주고 "부분 편집만"을 강조하면 구도가 맞게 온다 (theme2_02에서 확인).
