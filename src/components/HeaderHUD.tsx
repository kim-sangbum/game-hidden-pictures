import React from 'react';
import { Heart, Clock, Coins, Volume2, VolumeX, Music, ShoppingBag, Sparkles, LogOut, User } from 'lucide-react';
import { GameTheme, PlayMode, UserAccount } from '../types';

interface HeaderHUDProps {
  stage: number;
  round: number;
  hearts: number;
  maxHearts: number;
  timeLeft: number;
  totalTime: number;
  stampsCount: number;
  coins: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  bgmEnabled: boolean;
  onToggleBgm: () => void;
  onOpenShop: () => void;
  differencesLeft: number;
  currentTheme: GameTheme;
  onChangeTheme: (theme: GameTheme) => void;
  playMode: PlayMode;
  onChangeMode: (mode: PlayMode) => void;
  activeUser: UserAccount | null;
  onSwitchUser: () => void;
  onOpenStageSelect: () => void;
  // 힌트 버튼 ("N개 남음" 옆)
  hintsLeft: number;
  hintsMax: number;
  hintDisabled: boolean;
  onHint: () => void;
}

export const HeaderHUD: React.FC<HeaderHUDProps> = ({
  stage,
  round,
  hearts,
  maxHearts,
  timeLeft,
  totalTime,
  stampsCount,
  coins,
  soundEnabled,
  onToggleSound,
  bgmEnabled,
  onToggleBgm,
  onOpenShop,
  differencesLeft,
  currentTheme,
  onChangeTheme,
  playMode,
  onChangeMode,
  activeUser,
  onSwitchUser,
  onOpenStageSelect,
  hintsLeft,
  hintsMax,
  hintDisabled,
  onHint,
}) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeFormatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  const timeRatio = Math.max(0, Math.min(1, timeLeft / totalTime));
  const isTimeUrgent = timeLeft <= 20;
  // 틀린색찾기 그림은 티니핑 테마에만 있다. 다른 테마는 늘 틀린그림찾기다
  const hasColorMode = currentTheme === 'teenieping';
  const shownMode: PlayMode = hasColorMode ? playMode : 'picture';

  // 놀이 종류 버튼: 틀린색찾기 / 틀린그림찾기
  const modeToggle = (
    <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
      <button
        onClick={() => onChangeMode('color')}
        disabled={!hasColorMode}
        title="틀린색찾기"
        aria-label="틀린색찾기"
        aria-pressed={shownMode === 'color'}
        className={`px-2 py-1 rounded-lg text-xs font-black transition-all whitespace-nowrap ${
          shownMode === 'color' ? 'bg-violet-500 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900 disabled:opacity-40'
        }`}
      >
        🎨 <span className="lg:hidden">색</span><span className="hidden lg:inline">틀린색찾기</span>
      </button>
      <button
        onClick={() => onChangeMode('picture')}
        disabled={!hasColorMode}
        title="틀린그림찾기"
        aria-label="틀린그림찾기"
        aria-pressed={shownMode === 'picture'}
        className={`px-2 py-1 rounded-lg text-xs font-black transition-all whitespace-nowrap ${
          shownMode === 'picture' ? 'bg-sky-500 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900 disabled:opacity-40'
        }`}
      >
        🔍 <span className="lg:hidden">그림</span><span className="hidden lg:inline">틀린그림찾기</span>
      </button>
    </div>
  );

  return (
    <header className="w-full max-w-5xl mx-auto flex flex-col gap-1.5 md:gap-2 mb-1.5 md:mb-2 short:mb-1 short:gap-1 px-1 md:px-2 shrink-0">
      {/* Top Main Navigation / User Profile Row */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 md:gap-2 bg-white/90 backdrop-blur-md p-1.5 md:p-2.5 short:p-1 rounded-2xl shadow-md border-2 border-amber-200">
        {/* User Info & Switch User */}
        <div className="flex items-center gap-2">
          {activeUser ? (
            <div className="flex items-center gap-2 bg-amber-50 px-3 py-1 rounded-xl border border-amber-300">
              <span className="text-xl md:text-2xl">{activeUser.avatar}</span>
              <div className="hidden sm:block short:hidden">
                <span className="font-black text-gray-800 text-xs md:text-sm block leading-tight">
                  {activeUser.nickname}
                </span>
                <span className="text-[10px] text-amber-700 font-bold block">
                  접속 중 ✨
                </span>
              </div>
              <button
                onClick={onSwitchUser}
                className="ml-1 p-1 hover:bg-white text-gray-400 hover:text-gray-700 rounded-lg transition"
                title="계정 바꾸기 / 다른 친구"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onSwitchUser}
              className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold px-3 py-1.5 rounded-xl shadow-sm text-xs md:text-sm"
            >
              <User className="w-4 h-4" />
              <span>로그인 / 회원가입</span>
            </button>
          )}

          {/* Theme Selector Pills */}
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => onChangeTheme('teenieping')}
              className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all ${
                currentTheme === 'teenieping'
                  ? 'bg-pink-500 text-white shadow-sm scale-105'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              💖<span className="hidden sm:inline short:hidden"> 티니핑</span>
            </button>
            <button
              onClick={() => onChangeTheme('heroes')}
              className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all ${
                currentTheme === 'heroes'
                  ? 'bg-amber-600 text-white shadow-sm scale-105'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              🇰🇷<span className="hidden sm:inline short:hidden"> 100인 위인</span>
            </button>
            <button
              onClick={() => onChangeTheme('cute_animals')}
              className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all ${
                currentTheme === 'cute_animals'
                  ? 'bg-teal-500 text-white shadow-sm scale-105'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              🧁<span className="hidden sm:inline short:hidden"> 동물·디저트</span>
            </button>
          </div>
        </div>

        {/* 놀이 종류: 넓은 화면에서는 윗줄에 둔다 */}
        <div className="hidden lg:block short:block">{modeToggle}</div>

        {/* Coins & Shop Button */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-yellow-100 text-yellow-900 px-3 py-1.5 rounded-xl border border-yellow-300 font-bold">
            <Coins className="w-4 h-4 md:w-5 md:h-5 text-amber-500 fill-amber-400" />
            <span className="text-sm md:text-base">{coins}</span>
          </div>

          <button
            onClick={onOpenShop}
            className="flex items-center gap-1 bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 text-white font-bold px-3 py-1.5 rounded-xl shadow-md transition-all active:scale-95 text-xs md:text-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline short:hidden">마트 🛒</span>
          </button>

          <button
            onClick={onToggleSound}
            className="p-1.5 md:p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 transition"
            title={soundEnabled ? '효과음 끄기' : '효과음 켜기'}
            aria-label={soundEnabled ? '효과음 끄기' : '효과음 켜기'}
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 md:w-5 md:h-5 text-emerald-600" /> : <VolumeX className="w-4 h-4 md:w-5 md:h-5 text-gray-400" />}
          </button>

          {/* 배경음악 켜고 끄기 (효과음과 따로) */}
          <button
            onClick={onToggleBgm}
            className="relative p-1.5 md:p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 transition"
            title={bgmEnabled ? '배경음악 끄기' : '배경음악 켜기'}
            aria-label={bgmEnabled ? '배경음악 끄기' : '배경음악 켜기'}
            aria-pressed={bgmEnabled}
          >
            <Music className={`w-4 h-4 md:w-5 md:h-5 ${bgmEnabled ? 'text-violet-500' : 'text-gray-400'}`} />
            {/* 꺼졌을 때 빗금 */}
            {!bgmEnabled && (
              <span className="absolute left-1/2 top-1/2 w-5 md:w-6 h-0.5 bg-gray-400 rounded -translate-x-1/2 -translate-y-1/2 rotate-45" />
            )}
          </button>
        </div>
      </div>

      {/* Second Row: Stage, Stamps, Hearts, Timer */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 md:gap-2 bg-white/90 backdrop-blur-md p-1.5 md:p-2.5 short:p-1 rounded-2xl shadow-sm border border-amber-200">
        {/* Stage & Stamps */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenStageSelect}
            className="bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-white px-3 py-1 rounded-xl font-bold text-sm md:text-base shadow-sm flex items-center gap-1.5 active:scale-95 transition"
            title="동화책 목차 열기 (스테이지 선택)"
          >
            <span>⭐ {stage}단계</span>
            <span className="text-[11px] bg-white/30 px-2 py-0.5 rounded-md font-normal">
              {round} / 5 라운드 📖
            </span>
          </button>

          <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-xl border border-amber-200 short:hidden">
            <span className="text-[11px] text-amber-800 font-bold mr-0.5 hidden sm:inline">도장:</span>
            {[...Array(5)].map((_, i) => (
              <span
                key={i}
                className={`text-sm md:text-base transition-transform duration-300 ${
                  i < stampsCount ? 'scale-110 drop-shadow' : 'opacity-25 grayscale'
                }`}
              >
                💮
              </span>
            ))}
          </div>
        </div>

        {/* Hearts (Life) */}
        <div className="flex items-center gap-1 bg-rose-50 px-2.5 py-1 rounded-xl border border-rose-200">
          <span className="text-xs text-rose-800 font-bold hidden sm:inline mr-1">기회:</span>
          {[...Array(maxHearts)].map((_, i) => (
            <Heart
              key={i}
              className={`w-4 h-4 md:w-6 md:h-6 transition-all duration-300 ${
                i < hearts
                  ? 'fill-rose-500 text-rose-600 scale-100 drop-shadow'
                  : 'fill-gray-200 text-gray-300 scale-90'
              } ${hearts === 1 && i === 0 ? 'animate-bounce' : ''}`}
            />
          ))}
        </div>

        {/* Timer Bar */}
        <div className="flex items-center gap-2 min-w-[120px] md:min-w-[150px] flex-1 sm:flex-none">
          <Clock className={`w-4 h-4 md:w-5 md:h-5 ${isTimeUrgent ? 'text-rose-500 animate-spin' : 'text-amber-600'}`} />
          <div className="flex-1 bg-gray-200 h-2.5 md:h-3 rounded-full overflow-hidden border border-gray-300 min-w-[70px]">
            <div
              className={`h-full transition-all duration-1000 rounded-full ${
                isTimeUrgent ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'
              }`}
              style={{ width: `${timeRatio * 100}%` }}
            />
          </div>
          <span className={`text-xs md:text-sm font-bold tabular-nums ${isTimeUrgent ? 'text-rose-600 font-black scale-110' : 'text-gray-700'}`}>
            {timeFormatted}
          </span>
        </div>

        {/* Differences count badge + 힌트 버튼 */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 bg-rose-500 text-white px-2.5 py-0.5 rounded-full text-xs md:text-sm font-black shadow-sm animate-pulse-fast">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>{differencesLeft}개 남음</span>
          </div>
          <button
            onClick={onHint}
            disabled={hintDisabled}
            className="px-2.5 py-0.5 rounded-full font-black text-xs md:text-sm shadow-sm border-2 transition active:scale-95 bg-sky-400 border-sky-500 text-white hover:bg-sky-500 disabled:bg-gray-200 disabled:border-gray-300 disabled:text-gray-400 disabled:shadow-none whitespace-nowrap"
          >
            💡 힌트 {hintsLeft}/{hintsMax}
          </button>
        </div>

        {/* 휴대폰·태블릿에서는 자리가 남는 이 줄에 놀이 종류를 둔다 */}
        <div className="lg:hidden short:hidden">{modeToggle}</div>
      </div>
    </header>
  );
};
