# Handoff: Antigravity → Claude Code

- **날짜:** 2026-12-11
- **현재 단계:** 배경음악(BGM) 기획 완료 → 구현 및 브라우저 검증 요청
- **참고 문서:** `design/plan.md` (§6 배경음악 스펙)

## 완료한 작업
- [x] 사용자 요구사항 확정 (Web Audio API 자체 생성, 효과음/BGM 별도 토글, 모드/테마별 다른 BGM)
- [x] `design/plan.md` §6에 배경음악 스펙 및 완료 기준(Acceptance Criteria) 추가

## Claude Code 요청 사항
1. **`src/utils/sound.ts` 확장 (Web Audio API BGM 엔진 추가)**
   - 기존 `SoundFX` 클래스(또는 별도 `BGMPlayer` 통합)에 `bgmEnabled` 상태, `startBgm(trackKey)`, `stopBgm()`, `setBgmEnabled(enabled)` 구현.
   - 외부 파일 없이 Web Audio API(오실레이터 + 게인 엔벨로프 + 타이머 스케줄러)로 아늑하고 귀에 피로감이 적은 루프 멜로디 2종 이상 구현:
     - `color` (`틀린색찾기`용: 밝고 경쾌한 마림바/오르골풍 루프)
     - `diff` (`틀린그림찾기`용: 차분하고 집중감 있는 왈츠/로파이풍 루프)
   - 브라우저 Autoplay Policy 대응: 첫 사용자 제스처 시 `AudioContext.resume()` 후 자동 시작.
   - BGM 중복 재생 방지(기존 스케줄러/노트 정리 후 전환) 및 `document.visibilitychange` 시 일시정지/재개.
   - 효과음을 방해하지 않도록 BGM 볼륨은 낮게 유지 (gain `0.04 ~ 0.08` 수준).

2. **`src/components/HeaderHUD.tsx` & `src/App.tsx` 연동**
   - `App.tsx`에 `bgmEnabled` 상태 추가 (`localStorage` 연동 권장).
   - `HeaderHUD.tsx` 우측 상단 기존 `soundEnabled` 버튼 옆에 **BGM 전용 토글 버튼**(`lucide-react`의 `Music` / `VolumeX` 또는 비활성 스타일) 추가.
   - `playMode` (`틀린색찾기` ↔ `틀린그림찾기`) 또는 테마 변경 시 BGM 트랙 자동 전환.
   - 모바일(`390x844`) 환경에서도 `HeaderHUD` 첫 번째 줄이 넘치거나 깨지지 않도록 간격/아이콘 크기 유지.

3. **검증 (`game-self-check`)**
   - `design/plan.md` §6의 완료 기준 5개 항목 모두 검증.
   - 콘솔 에러 0건 확인 후 `.handoff/to-antigravity.md`에 결과 기록.

## 제약 및 주의사항
- `public/assets/`, `public/puzzles/`, `stagesData.ts` 등 기존 퍼즐/이미지 데이터는 수정하지 마세요.
- 기존 효과음(`playCorrect`, `playWrong`, `playFanfare`, `playGameOver`, `playPop`) 동작과 독립적으로 BGM만 끄거나 켤 수 있어야 합니다.
