import React, { useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Difference, GameTheme, PuzzleData, ShopItem, UserAccount } from './types';
import { generatePuzzle } from './utils/puzzleGenerator';
import { sound } from './utils/sound';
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
import { StageSelectModal } from './components/StageSelectModal';

const MAX_HEARTS = 5;
const MAX_STAGES = 10;
const ROUNDS_PER_STAGE = 5;

const getStageTime = (stage: number) => Math.max(60, 180 - (stage - 1) * 10);

export const App: React.FC = () => {
  // 1. Auth & User Profile State
  const [activeUser, setActiveUser] = useState<UserAccount | null>(() => getActiveUser());
  const [storedUsers, setStoredUsers] = useState<UserAccount[]>(() => getStoredUsers());
  const [showAuthModal, setShowAuthModal] = useState<boolean>(() => !getActiveUser());

  // 2. Active Theme ('teenieping' default)
  const [currentTheme, setCurrentTheme] = useState<GameTheme>('teenieping');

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
  const [soundEnabled, setSoundEnabled] = useState(true);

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
  const loadPuzzle = useCallback((newStage: number, newRound: number, theme: GameTheme) => {
    const newPuzzle = generatePuzzle(newStage, newRound, theme);
    setPuzzle(newPuzzle);
    setTimeLeft(getStageTime(newStage));
    setIsTimerRunning(true);
    setIsAnswerMode(false);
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

    setPuzzle(prev => {
      const nextDiffs = prev.differences.map(d =>
        d.id === foundDiff.id ? { ...d, found: true } : d
      );

      const allFound = nextDiffs.every(d => d.found);
      if (allFound) {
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

      return {
        ...prev,
        differences: nextDiffs,
      };
    });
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
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-rose-50/40 to-amber-100 flex flex-col justify-between p-2 md:p-4 relative">
      {/* Custom Mouse Cursor & Touch Particle Trail */}
      <CursorPointer equippedItem={equippedItem} />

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
          sound.enabled = !soundEnabled;
        }}
        onOpenShop={() => setShowMart(true)}
        differencesLeft={differencesLeft}
        currentTheme={currentTheme}
        onChangeTheme={handleChangeTheme}
        activeUser={activeUser}
        onSwitchUser={handleSwitchUser}
        onOpenStageSelect={() => setShowStageSelect(true)}
      />

      {/* Main Game Boards (Left / Right with Dual Coordinates & Independent Circles) */}
      <main className="flex-1 flex flex-col justify-center my-2">
        <GameBoard
          puzzle={puzzle}
          isAnswerMode={isAnswerMode}
          onDifferenceFound={handleDifferenceFound}
          onMissClick={handleMissClick}
        />
      </main>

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
