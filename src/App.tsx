import React, { useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Difference, GameTheme, HintArea, PlayMode, PuzzleData, ShopItem, UserAccount } from './types';
import { generatePuzzle } from './utils/puzzleGenerator';
import { bgm, sound } from './utils/sound';
import {
  getActiveUser,
  getStoredUsers,
  createAccount,
  loginUser,
  updateUser,
  logoutUser,
} from './utils/auth';
import { GameBoard } from './components/GameBoard';
import { HeaderHUD } from './components/HeaderHUD';
import { CursorPointer, SHOP_ITEMS } from './components/CursorPointer';
import { FriendsWidget } from './components/FriendsWidget';
import {
  AuthModal,
  AnswerKeyBottomBar,
  RoundClearModal,
  StageClearModal,
  MartModal,
} from './components/Modals';
import { BoardView, FULL_VIEW, nextZoom } from './utils/boardView';
import { StageSelectModal } from './components/StageSelectModal';

const MAX_HEARTS = 5;
const MAX_STAGES = 10;
const ROUNDS_PER_STAGE = 5;

const getStageTime = (stage: number) => Math.max(60, 180 - (stage - 1) * 10);

// 힌트: 라운드마다 쓸 수 있는 횟수, 보여주는 시간, 동그라미 반지름(그림판 가로에 대한 퍼센트)
const HINTS_PER_ROUND = 3;
const HINT_SHOW_MS = 3000;
const HINT_RADIUS = 14;

// 못 찾은 곳 하나를 골라, 그곳이 동그라미 안에 들어오되 한가운데는 아니게 살짝 비킨 동그라미를 만든다
function makeHintArea(puzzle: PuzzleData): HintArea | null {
  const left = puzzle.differences.filter(d => !d.found);
  if (left.length === 0) return null;
  const target = left[Math.floor(Math.random() * left.length)];
  const aspect = puzzle.aspectRatio ?? 4 / 3; // 가로÷세로
  const rx = HINT_RADIUS;
  const ry = HINT_RADIUS * aspect; // 화면에서 동그랗게 보이도록 세로 퍼센트를 늘린다
  const angle = Math.random() * Math.PI * 2;
  const shift = 0.4 + Math.random() * 0.15; // 반지름의 40~55%만큼 비킨다
  const clamp = (v: number, r: number) => Math.min(100 - r * 0.5, Math.max(r * 0.5, v));
  let x = clamp(target.leftX + Math.cos(angle) * rx * shift, rx);
  let y = clamp(target.leftY + Math.sin(angle) * ry * shift, ry);
  // 그림 가장자리에서 밀려나 정답이 동그라미 밖으로 나가면 정답 쪽으로 되돌린다
  if (((target.leftX - x) / rx) ** 2 + ((target.leftY - y) / ry) ** 2 > 0.64) {
    x = target.leftX;
    y = target.leftY;
  }
  return { x, y, rx, ry };
}

// localStorage에 저장한 켜짐/꺼짐 값을 읽는다 (없으면 켜짐)
function readSetting(key: string): boolean {
  try {
    return localStorage.getItem(key) !== 'off';
  } catch {
    return true;
  }
}
function saveSetting(key: string, on: boolean) {
  try {
    localStorage.setItem(key, on ? 'on' : 'off');
  } catch {
    // 저장할 수 없는 환경
  }
}

export const App: React.FC = () => {
  // 1. Auth & User Profile State
  const [activeUser, setActiveUser] = useState<UserAccount | null>(() => getActiveUser());
  const [storedUsers, setStoredUsers] = useState<UserAccount[]>(() => getStoredUsers());
  const [showAuthModal, setShowAuthModal] = useState<boolean>(() => !getActiveUser());

  // 2. Active Theme ('teenieping' default)
  const [currentTheme, setCurrentTheme] = useState<GameTheme>('teenieping');

  // 놀이 종류 (틀린색찾기 / 틀린그림찾기). 틀린색찾기는 티니핑 테마에만 있다
  const [playMode, setPlayMode] = useState<PlayMode>('color');

  // 3. Game Progression State
  const [stage, setStage] = useState(1);
  const [round, setRound] = useState(1);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [stampsCount, setStampsCount] = useState(0);

  // 4. Timer State
  const totalTime = getStageTime(stage);
  const [timeLeft, setTimeLeft] = useState(totalTime);
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  // 5. Puzzle Data & Answer Key Mode
  const [puzzle, setPuzzle] = useState<PuzzleData>(() => generatePuzzle(1, 1, 'teenieping'));
  const [isAnswerMode, setIsAnswerMode] = useState(false);
  // 효과음과 배경음악은 따로 켜고 끈다. 고른 값은 다음에 열어도 남는다
  const [soundEnabled, setSoundEnabled] = useState(() => readSetting('hp_sfx_enabled'));
  const [bgmEnabled, setBgmEnabled] = useState(() => readSetting('hp_bgm_enabled'));

  // 힌트
  const [hintsLeft, setHintsLeft] = useState(HINTS_PER_ROUND);
  const [hint, setHint] = useState<HintArea | null>(null);
  // 두 그림에 함께 적용하는 확대·이동. 새 그림, 힌트, 정답 보기에서는 전체 보기로 돌아간다
  const [view, setView] = useState<BoardView>(FULL_VIEW);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearHint = useCallback(() => {
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    hintTimerRef.current = null;
    setHint(null);
  }, []);

  // 6. Modals
  const [showRoundClear, setShowRoundClear] = useState(false);
  const [showStageClear, setShowStageClear] = useState(false);
  const [showMart, setShowMart] = useState(false);
  const [showStageSelect, setShowStageSelect] = useState(false);

  // Equipped Cursor Item
  const equippedItem = SHOP_ITEMS.find(i => i.id === activeUser?.equippedCursorId) || SHOP_ITEMS[0];

  // Confetti burst
  const fireConfetti = useCallback(() => {
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#f43f5e', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'],
    });
  }, []);

  // Load new puzzle
  const loadPuzzle = useCallback((newStage: number, newRound: number, theme: GameTheme, mode: PlayMode = playMode) => {
    const newPuzzle = generatePuzzle(newStage, newRound, theme, mode);
    setPuzzle(newPuzzle);
    setTimeLeft(getStageTime(newStage));
    setIsTimerRunning(true);
    setIsAnswerMode(false);
    setHintsLeft(HINTS_PER_ROUND);
    setView(FULL_VIEW);
    clearHint();
  }, [clearHint, playMode]);

  // 힌트 버튼: 대략적인 위치를 잠깐 보여준다
  const handleHint = () => {
    if (isAnswerMode || hint || hintsLeft <= 0) return;
    const area = makeHintArea(puzzle);
    if (!area) return;
    sound.playPop();
    setHintsLeft(prev => prev - 1);
    setView(FULL_VIEW);
    setHint(area);
    hintTimerRef.current = setTimeout(() => {
      hintTimerRef.current = null;
      setHint(null);
    }, HINT_SHOW_MS);
  };

  // 효과음·배경음악 켜짐 상태를 소리 엔진에 알린다
  useEffect(() => {
    sound.enabled = soundEnabled;
  }, [soundEnabled]);
  useEffect(() => {
    bgm.setEnabled(bgmEnabled);
  }, [bgmEnabled]);

  // 테마·놀이 종류·스테이지에 맞는 곡을 고른다
  const bgmTrack = (() => {
    const isEven = stage % 2 === 0;
    if (currentTheme === 'heroes') return isEven ? 'bounce' : 'hero';
    if (currentTheme === 'cute_animals') return isEven ? 'picnic' : 'bounce';
    if (playMode === 'color') return isEven ? 'bounce' : 'color';
    return isEven ? 'picture' : 'picnic';
  })();
  useEffect(() => {
    bgm.setTrack(bgmTrack);
  }, [bgmTrack]);

  // 브라우저는 사용자가 처음 누를 때까지 소리를 막는다. 첫 클릭·터치·키 입력 때 배경음악을 시작한다
  useEffect(() => {
    const unlock = () => bgm.unlock();
    const events = ['pointerdown', 'keydown', 'touchstart'] as const;
    events.forEach(ev => window.addEventListener(ev, unlock, { once: true, capture: true }));
    return () => events.forEach(ev => window.removeEventListener(ev, unlock, { capture: true }));
  }, []);

  // Timer countdown effect
  useEffect(() => {
    if (!isTimerRunning || isAnswerMode) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          triggerAnswerKeyMode();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isTimerRunning, isAnswerMode]);

  // Requirement 2: TRIGGER ANSWER KEY MODE (when hearts reach 0 or time runs out)
  const triggerAnswerKeyMode = () => {
    setIsTimerRunning(false);
    setIsAnswerMode(true);
    setView(FULL_VIEW);
    clearHint();
    sound.playGameOver();
  };

  // Hard Reset to Stage 1, Round 1 (After confirming the Answer Key)
  const handleConfirmRestart = () => {
    setIsAnswerMode(false);
    setStage(1);
    setRound(1);
    setHearts(MAX_HEARTS);
    setStampsCount(0);
    loadPuzzle(1, 1, currentTheme);
  };

  // Change Theme
  const handleChangeTheme = (theme: GameTheme) => {
    setCurrentTheme(theme);
    loadPuzzle(stage, round, theme);
  };

  // 놀이 종류 바꾸기: 같은 라운드를 하트 5개로 새로 시작한다
  const handleChangeMode = (mode: PlayMode) => {
    if (mode === playMode) return;
    setPlayMode(mode);
    setHearts(MAX_HEARTS);
    loadPuzzle(stage, round, currentTheme, mode);
  };

  // Miss Click Penalty (Decrements heart; if 0 -> Answer Key mode!)
  const handleMissClick = () => {
    if (isAnswerMode) return;
    sound.playWrong();

    setHearts(prev => {
      const nextHearts = prev - 1;
      if (nextHearts <= 0) {
        triggerAnswerKeyMode();
        return 0;
      }
      return nextHearts;
    });
  };

  // Difference Found (Left or Right touch)
  const handleDifferenceFound = (foundDiff: Difference) => {
    if (isAnswerMode) return;
    sound.playCorrect();

    const nextDiffs = puzzle.differences.map(d =>
      d.id === foundDiff.id ? { ...d, found: true } : d
    );
    setPuzzle({ ...puzzle, differences: nextDiffs });

    // setPuzzle 안에서 처리하면 개발 모드에서 두 번 실행되어 도장이 2개씩 찍힌다
    if (nextDiffs.every(d => d.found)) {
      setIsTimerRunning(false);
      fireConfetti();
      setTimeout(() => {
        if (round >= ROUNDS_PER_STAGE) {
          handleStageClear();
        } else {
          handleRoundClear();
        }
      }, 600);
    }
  };

  // Round Clear
  const handleRoundClear = () => {
    sound.playFanfare();
    setStampsCount(prev => prev + 1);
    setShowRoundClear(true);
  };

  const handleNextRound = () => {
    setShowRoundClear(false);
    const nextRound = round + 1;
    setRound(nextRound);
    loadPuzzle(stage, nextRound, currentTheme);
  };

  // Stage Clear (Stamps -> Coins)
  const handleStageClear = () => {
    sound.playFanfare();
    const earnedCoins = 50 + hearts * 3;
    if (activeUser) {
      const updated = {
        ...activeUser,
        coins: activeUser.coins + earnedCoins,
      };
      setActiveUser(updated);
      updateUser(updated);
    }
    setShowStageClear(true);
  };

  const handleNextStage = () => {
    setShowStageClear(false);
    const nextStage = stage >= MAX_STAGES ? 1 : stage + 1;
    setStage(nextStage);
    setRound(1);
    setHearts(MAX_HEARTS);
    setStampsCount(0);
    loadPuzzle(nextStage, 1, currentTheme);
  };

  // Mart Shopping: Buy Item
  const handleBuyItem = (item: ShopItem) => {
    if (!activeUser || activeUser.coins < item.price) return;
    sound.playPop();
    const updated: UserAccount = {
      ...activeUser,
      coins: activeUser.coins - item.price,
      unlockedItemIds: [...activeUser.unlockedItemIds, item.id],
      equippedCursorId: item.id,
    };
    setActiveUser(updated);
    updateUser(updated);
  };

  // Mart Shopping: Equip Item
  const handleEquipItem = (itemId: string) => {
    if (!activeUser) return;
    sound.playPop();
    const updated: UserAccount = {
      ...activeUser,
      equippedCursorId: itemId,
    };
    setActiveUser(updated);
    updateUser(updated);
  };

  // Auth: Sign Up
  const handleSignUp = (nickname: string, avatar: string, pin: string) => {
    const newUser = createAccount(nickname, avatar, pin);
    setActiveUser(newUser);
    setStoredUsers(getStoredUsers());
    setShowAuthModal(false);
    sound.playFanfare();
    fireConfetti();
  };

  // Auth: Login
  const handleLogin = (userId: string, pin: string) => {
    const result = loginUser(userId, pin);
    if (result.success && result.user) {
      setActiveUser(result.user);
      setShowAuthModal(false);
      sound.playFanfare();
      return { success: true };
    }
    return { success: false, error: result.error };
  };

  // Auth: Logout / Switch User
  const handleSwitchUser = () => {
    logoutUser();
    setActiveUser(null);
    setStoredUsers(getStoredUsers());
    setShowAuthModal(true);
  };

  const differencesLeft = puzzle.differences.filter(d => !d.found).length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-rose-50/40 to-amber-100 relative pb-4">
      {/* Custom Mouse Cursor & Touch Particle Trail */}
      <CursorPointer equippedItem={equippedItem} />

      {/* 게임 화면: 화면 높이에 딱 맞춰서 스크롤 없이 두 그림이 다 보이게 한다 */}
      <div className="h-[100dvh] flex flex-col p-2 md:p-3 short:p-1">

      {/* Header HUD (Auth info, Theme Switcher, Hearts, Stamps, Coins, Timer) */}
      <HeaderHUD
        stage={stage}
        round={round}
        hearts={hearts}
        maxHearts={MAX_HEARTS}
        timeLeft={timeLeft}
        totalTime={totalTime}
        stampsCount={stampsCount}
        coins={activeUser?.coins || 0}
        soundEnabled={soundEnabled}
        onToggleSound={() => {
          setSoundEnabled(!soundEnabled);
          saveSetting('hp_sfx_enabled', !soundEnabled);
        }}
        bgmEnabled={bgmEnabled}
        onToggleBgm={() => {
          setBgmEnabled(!bgmEnabled);
          saveSetting('hp_bgm_enabled', !bgmEnabled);
        }}
        onOpenShop={() => setShowMart(true)}
        differencesLeft={differencesLeft}
        currentTheme={currentTheme}
        onChangeTheme={handleChangeTheme}
        playMode={playMode}
        onChangeMode={handleChangeMode}
        activeUser={activeUser}
        onSwitchUser={handleSwitchUser}
        onOpenStageSelect={() => setShowStageSelect(true)}
        hintsLeft={hintsLeft}
        hintsMax={HINTS_PER_ROUND}
        hintDisabled={isAnswerMode || Boolean(hint) || hintsLeft <= 0 || differencesLeft === 0}
        onHint={handleHint}
      />

      {/* Main Game Boards (Left / Right with Dual Coordinates & Independent Circles) */}
      <main className="flex-1 min-h-0 flex flex-col">
        {/* 이번 라운드 그림의 제목·부제 (가운데) */}
        <div className="relative shrink-0 flex justify-center items-center px-20 lg:px-2 min-h-8 lg:min-h-0 short:min-h-0 mb-1.5">
          {/* 휴대폰·태블릿: 두 그림을 함께 확대하는 버튼 */}
          <button
            onClick={() => setView(nextZoom(view))}
            className={`lg:hidden absolute right-0 top-1/2 -translate-y-1/2 h-8 short:h-6 px-2.5 rounded-full border-2 text-xs font-black whitespace-nowrap shadow-sm active:scale-95 transition ${
              view.scale > 1 ? 'bg-violet-500 border-violet-600 text-white' : 'bg-white border-violet-300 text-violet-700'
            }`}
            aria-label="그림 확대 바꾸기"
          >
            🔍 {view.scale > 1 ? `${Math.round(view.scale * 10) / 10}배` : '크게'}
          </button>
          <div className="min-w-0 text-center">
            <h2 className="text-lg md:text-2xl short:text-base font-black text-amber-950 leading-tight truncate">
              {puzzle.themeName}
            </h2>
            {puzzle.subtitle && (
              <p className="text-xs md:text-sm font-bold text-amber-800/80 leading-snug truncate short:hidden low:hidden">
                {puzzle.subtitle}
              </p>
            )}
          </div>
        </div>
        <div className="flex-1 min-h-0">
          <GameBoard
            puzzle={puzzle}
            hint={hint}
            isAnswerMode={isAnswerMode}
            view={view}
            onViewChange={setView}
            onDifferenceFound={handleDifferenceFound}
            onMissClick={handleMissClick}
          />
        </div>
      </main>
      </div>

      {/* Friends Status & URL Sharing */}
      {activeUser && (
        <FriendsWidget
          myProfile={{
            id: activeUser.id,
            nickname: activeUser.nickname,
            avatar: activeUser.avatar,
            coins: activeUser.coins,
            equippedCursorId: activeUser.equippedCursorId,
            unlockedItemIds: activeUser.unlockedItemIds,
          }}
          currentStage={stage}
          currentRound={round}
        />
      )}

      {/* Requirement 2: Answer Key Bottom Bar */}
      {isAnswerMode && (
        <AnswerKeyBottomBar onConfirmRestart={handleConfirmRestart} />
      )}

      {/* Round Clear Modal */}
      {showRoundClear && (
        <RoundClearModal
          stage={stage}
          round={round}
          onNextRound={handleNextRound}
        />
      )}

      {/* Stage Clear Modal */}
      {showStageClear && (
        <StageClearModal
          stage={stage}
          maxStage={MAX_STAGES}
          earnedCoins={50 + hearts * 3}
          onContinue={handleNextStage}
          onOpenShop={() => {
            setShowStageClear(false);
            setShowMart(true);
          }}
        />
      )}

      {/* Mart (Shop) Modal */}
      {showMart && (
        <MartModal
          coins={activeUser?.coins || 0}
          unlockedItemIds={activeUser?.unlockedItemIds || []}
          equippedItemId={activeUser?.equippedCursorId || 'food_icecream'}
          onClose={() => setShowMart(false)}
          onBuyItem={handleBuyItem}
          onEquipItem={handleEquipItem}
        />
      )}

      {/* Stage Select (Storybook Contents) Modal */}
      {showStageSelect && (
        <StageSelectModal
          currentTheme={currentTheme}
          currentStage={stage}
          currentRound={round}
          onSelectRound={(newTheme, newStage, newRound) => {
            setCurrentTheme(newTheme);
            setStage(newStage);
            setRound(newRound);
            setHearts(MAX_HEARTS);
            loadPuzzle(newStage, newRound, newTheme);
          }}
          onClose={() => setShowStageSelect(false)}
        />
      )}

      {/* Auth Modal (Sign Up / Login) */}
      {showAuthModal && (
        <AuthModal
          existingUsers={storedUsers}
          onSignUp={handleSignUp}
          onLogin={handleLogin}
          canClose={Boolean(activeUser)}
          onClose={() => setShowAuthModal(false)}
        />
      )}
    </div>
  );
};

export default App;
