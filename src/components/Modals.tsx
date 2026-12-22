import React, { useState } from 'react';
import { Coins, Check, Lock, ArrowRight, X, UserPlus, LogIn, Sparkles, RefreshCw, Eye } from 'lucide-react';
import { ShopItem, UserAccount } from '../types';
import { SHOP_ITEMS } from './CursorPointer';

// ==========================================
// 1. AUTH & SIGN-UP / LOGIN MODAL
// ==========================================

const AVATAR_OPTIONS = [
  // Teenieping Avatars
  { id: 'av_hachu', name: '하츄핑', icon: '💖' },
  { id: 'av_nana', name: '나나핑', icon: '✨' },
  { id: 'av_malang', name: '말랑핑', icon: '🎀' },
  { id: 'av_sand', name: '샌드핑', icon: '🥪' },
  { id: 'av_lucky', name: '행운핑', icon: '🍀' },
  // Korean Great Figures Avatars
  { id: 'av_sejong', name: '세종대왕', icon: '📜' },
  { id: 'av_sunshin', name: '이순신', icon: '🐢' },
  { id: 'av_dangun', name: '단군', icon: '🐻' },
  { id: 'av_gwanggaeto', name: '광개토대왕', icon: '🐎' },
  { id: 'av_gwansun', name: '유관순', icon: '🇰🇷' },
  // Cute Animal Avatars
  { id: 'av_bunny', name: '토끼', icon: '🐰' },
  { id: 'av_bear', name: '곰돌이', icon: '🧸' },
  { id: 'av_cat', name: '야옹이', icon: '🐱' },
  { id: 'av_puppy', name: '강아지', icon: '🐶' },
  { id: 'av_dino', name: '공룡', icon: '🦖' },
];

interface AuthModalProps {
  existingUsers: UserAccount[];
  onSignUp: (nickname: string, avatar: string, pin: string) => void;
  onLogin: (userId: string, pin: string) => { success: boolean; error?: string };
  onClose?: () => void;
  canClose?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  existingUsers,
  onSignUp,
  onLogin,
  onClose,
  canClose = false,
}) => {
  const [tab, setTab] = useState<'login' | 'signup'>(existingUsers.length > 0 ? 'login' : 'signup');
  const [selectedUser, setSelectedUser] = useState<UserAccount | null>(existingUsers[0] || null);

  // Sign up inputs
  const [newNickname, setNewNickname] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]);
  const [newPin, setNewPin] = useState('');

  // Login inputs
  const [loginPin, setLoginPin] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleDoSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNickname.trim()) {
      setErrorMessage('닉네임을 입력해 주세요!');
      return;
    }
    if (newPin.length !== 4) {
      setErrorMessage('비밀번호(PIN) 숫자 4자리를 입력해 주세요!');
      return;
    }
    setErrorMessage('');
    onSignUp(newNickname.trim(), selectedAvatar.icon, newPin);
  };

  const handleDoLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    const res = onLogin(selectedUser.id, loginPin);
    if (!res.success) {
      setErrorMessage(res.error || '비밀번호가 맞지 않아요!');
    } else {
      setErrorMessage('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border-4 border-amber-300 relative max-h-[92vh] overflow-y-auto">
        {canClose && onClose && (
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        )}

        {/* Tab Buttons */}
        <div className="flex bg-amber-50 p-1 rounded-2xl mb-5 border border-amber-200">
          <button
            onClick={() => { setTab('login'); setErrorMessage(''); }}
            className={`flex-1 py-2 rounded-xl font-black text-sm flex items-center justify-center gap-1.5 transition ${
              tab === 'login' ? 'bg-amber-500 text-white shadow-md' : 'text-amber-800'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>내 캐릭터로 시작</span>
          </button>
          <button
            onClick={() => { setTab('signup'); setErrorMessage(''); }}
            className={`flex-1 py-2 rounded-xl font-black text-sm flex items-center justify-center gap-1.5 transition ${
              tab === 'signup' ? 'bg-amber-500 text-white shadow-md' : 'text-amber-800'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>새 친구 등록 (가입)</span>
          </button>
        </div>

        {errorMessage && (
          <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold p-2.5 rounded-xl text-center animate-bounce-short">
            ⚠️ {errorMessage}
          </div>
        )}

        {/* ================= LOGIN TAB ================= */}
        {tab === 'login' && (
          existingUsers.length === 0 ? (
            <div className="text-center py-6">
              <span className="text-4xl block mb-2">🎈</span>
              <p className="text-gray-600 font-bold mb-4">등록된 친구가 없어요!<br />새 친구로 등록해볼까요?</p>
              <button
                onClick={() => setTab('signup')}
                className="bg-amber-500 hover:bg-amber-600 text-white font-black px-6 py-2.5 rounded-xl shadow-md transition"
              >
                새 친구 등록하기 🌟
              </button>
            </div>
          ) : (
            <form onSubmit={handleDoLogin} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-2">플레이할 친구를 선택해 주세요:</label>
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {existingUsers.map(user => (
                    <button
                      type="button"
                      key={user.id}
                      onClick={() => { setSelectedUser(user); setErrorMessage(''); }}
                      className={`p-3 rounded-2xl border-2 flex items-center gap-2.5 text-left transition ${
                        selectedUser?.id === user.id
                          ? 'border-amber-500 bg-amber-50 shadow-md scale-102'
                          : 'border-gray-200 bg-gray-50/60 hover:bg-gray-100'
                      }`}
                    >
                      <span className="text-3xl">{user.avatar}</span>
                      <div className="min-w-0 flex-1">
                        <span className="font-black text-gray-800 text-sm block truncate">{user.nickname}</span>
                        <span className="text-[11px] text-amber-600 font-bold">💰 {user.coins} 코인</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {selectedUser && (
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">
                    {selectedUser.nickname}의 4자리 비밀번호 (PIN)
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    value={loginPin}
                    onChange={(e) => setLoginPin(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="숫자 4자리"
                    className="w-full text-center text-2xl font-black tracking-widest px-4 py-2.5 rounded-2xl border-2 border-amber-300 focus:outline-none focus:border-amber-500 bg-amber-50/30"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 text-white font-black text-lg rounded-2xl shadow-lg active:scale-95 transition"
              >
                게임 시작하기! 🚀
              </button>
            </form>
          )
        )}

        {/* ================= SIGN UP TAB ================= */}
        {tab === 'signup' && (
          <form onSubmit={handleDoSignUp} className="flex flex-col gap-4">
            {/* Avatar Selection */}
            <div>
              <label className="text-xs font-bold text-gray-600 block mb-1.5">
                마음에 드는 아바타를 골라보세요:
              </label>
              <div className="grid grid-cols-5 gap-2 max-h-36 overflow-y-auto p-1 bg-amber-50/50 rounded-2xl border border-amber-100">
                {AVATAR_OPTIONS.map(av => (
                  <button
                    type="button"
                    key={av.id}
                    onClick={() => setSelectedAvatar(av)}
                    className={`p-1.5 rounded-xl text-center transition ${
                      selectedAvatar.id === av.id
                        ? 'bg-amber-200 border-2 border-amber-500 scale-110 shadow'
                        : 'hover:bg-white'
                    }`}
                  >
                    <span className="text-2xl block">{av.icon}</span>
                    <span className="text-[10px] text-gray-700 block truncate">{av.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Nickname Input */}
            <div>
              <label className="text-xs font-bold text-gray-600 block mb-1">내 닉네임 (2~8자):</label>
              <input
                type="text"
                maxLength={8}
                value={newNickname}
                onChange={(e) => setNewNickname(e.target.value)}
                placeholder="예: 예쁜하츄핑, 이순신대장"
                className="w-full text-center font-bold text-base px-4 py-2 rounded-xl border-2 border-amber-200 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* 4-digit PIN */}
            <div>
              <label className="text-xs font-bold text-gray-600 block mb-1">간편 비밀번호 (숫자 4자리):</label>
              <input
                type="password"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="예: 1234"
                className="w-full text-center text-xl font-black tracking-widest px-4 py-2 rounded-xl border-2 border-amber-200 focus:outline-none focus:border-amber-500 bg-amber-50/20"
              />
            </div>

            {/* Welcome Gift Box */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-2.5 flex items-center justify-center gap-2 text-yellow-800 text-xs font-bold">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>가입 축하 선물: 웰컴 50 코인 지급! 🎁</span>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 text-white font-black text-lg rounded-2xl shadow-lg active:scale-95 transition"
            >
              친구 등록하고 50코인 받기! 🎉
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

// ==========================================
// 2. ANSWER KEY BOTTOM BAR (Requirement 2)
// ==========================================
interface AnswerKeyBottomBarProps {
  onConfirmRestart: () => void;
}

export const AnswerKeyBottomBar: React.FC<AnswerKeyBottomBarProps> = ({ onConfirmRestart }) => {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-4 animate-in slide-in-from-bottom duration-300">
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white p-4 rounded-3xl shadow-2xl border-4 border-amber-200 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-center sm:text-left">
          <span className="text-3xl animate-bounce">👀</span>
          <div>
            <span className="font-black text-base block">여기가 달랐어요! (답지 확인 중)</span>
            <span className="text-xs text-amber-100">화면에 반짝이는 황금색 별빛 ⭕을 확인해보세요!</span>
          </div>
        </div>

        <button
          onClick={onConfirmRestart}
          className="bg-white text-orange-600 hover:bg-amber-50 font-black px-5 py-2.5 rounded-2xl shadow-md flex items-center gap-1.5 text-sm active:scale-95 transition whitespace-nowrap"
        >
          <RefreshCw className="w-4 h-4" />
          <span>확인 완료 / 처음부터 다시 도전!</span>
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 3. ROUND CLEAR MODAL
// ==========================================
interface RoundClearModalProps {
  round: number;
  stage: number;
  onNextRound: () => void;
}

export const RoundClearModal: React.FC<RoundClearModalProps> = ({ round, stage, onNextRound }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl p-6 md:p-8 max-w-sm w-full text-center shadow-2xl border-4 border-amber-300 transform scale-100 animate-bounce-short">
        <div className="text-6xl mb-3 animate-pulse">💮</div>
        <h2 className="text-2xl md:text-3xl font-black text-amber-900 mb-2">
          참 잘했어요!
        </h2>
        <p className="text-gray-600 mb-4 text-sm md:text-base">
          {stage}단계의 <span className="text-amber-600 font-bold">{round}번째 라운드</span>를<br />
          모두 찾아냈어요! 도장을 획득했습니다.
        </p>
        <button
          onClick={onNextRound}
          className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 text-white font-black text-lg rounded-2xl shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all"
        >
          <span>다음 라운드 도전!</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 4. STAGE CLEAR MODAL (Stamps -> Coins)
// ==========================================
interface StageClearModalProps {
  stage: number;
  maxStage: number;
  earnedCoins: number;
  onContinue: () => void;
  onOpenShop: () => void;
}

export const StageClearModal: React.FC<StageClearModalProps> = ({
  stage,
  maxStage,
  earnedCoins,
  onContinue,
  onOpenShop
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full text-center shadow-2xl border-4 border-yellow-400">
        <div className="text-6xl mb-3 animate-bounce">🏆</div>
        <h2 className="text-3xl font-black text-yellow-900 mb-2">
          {stage}단계 대성공! 🎉
        </h2>
        <p className="text-gray-600 mb-6 text-sm md:text-base">
          5개의 라운드를 모두 통과했어요!<br />
          모은 도장이 코인으로 환산되어 지급됩니다!
        </p>

        <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 mb-6 flex items-center justify-center gap-3 shadow-inner">
          <Coins className="w-8 h-8 text-amber-500 fill-amber-400 animate-spin" />
          <span className="text-3xl font-black text-amber-700">+{earnedCoins} 코인 획득!</span>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={onOpenShop}
            className="w-full py-3 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 text-white font-bold text-lg rounded-2xl shadow-md flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <span>마트 가서 쇼핑하기 🛒</span>
          </button>
          <button
            onClick={onContinue}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 text-white font-bold text-lg rounded-2xl shadow-md flex items-center justify-center gap-2 active:scale-95 transition"
          >
            {/* 마지막 단계를 깨면 1단계로 돌아간다 (App.tsx handleNextStage) */}
            <span>
              {stage >= maxStage
                ? '모든 단계 성공! 1단계부터 다시 하기 🔁'
                : `다음 단계 (${stage + 1}단계) 바로 가기 🚀`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 5. MART (SHOP) MODAL
// ==========================================
interface MartModalProps {
  coins: number;
  unlockedItemIds: string[];
  equippedItemId: string;
  onClose: () => void;
  onBuyItem: (item: ShopItem) => void;
  onEquipItem: (itemId: string) => void;
}

export const MartModal: React.FC<MartModalProps> = ({
  coins,
  unlockedItemIds,
  equippedItemId,
  onClose,
  onBuyItem,
  onEquipItem
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('전체');

  const categories = ['전체', '음식점', '문구/미술', '티니핑 매직', '스페셜 위인', '장난감'];

  const filteredItems = activeCategory === '전체'
    ? SHOP_ITEMS
    : SHOP_ITEMS.filter(item => item.category === activeCategory);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 md:p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl p-5 md:p-7 max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border-4 border-amber-300">
        <div className="flex items-center justify-between pb-3 border-b border-amber-100">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🛒</span>
            <div>
              <h2 className="text-2xl font-black text-amber-950">올망졸망 마트</h2>
              <p className="text-xs text-amber-700">물건을 사서 화면 터치/마우스 커서로 만들어보세요!</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-yellow-100 text-yellow-900 px-3 py-1 rounded-xl border border-yellow-300 font-bold">
              <Coins className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span>{coins}</span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 py-3 overflow-x-auto pr-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs md:text-sm whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              {cat === '음식점' && '🍕 '}
              {cat === '문구/미술' && '🎨 '}
              {cat === '티니핑 매직' && '🪄 '}
              {cat === '스페셜 위인' && '🇰🇷 '}
              {cat === '장난감' && '🧸 '}
              {cat}
            </button>
          ))}
        </div>

        {/* Item List Grid */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3 py-2 pr-1">
          {filteredItems.map(item => {
            const isUnlocked = unlockedItemIds.includes(item.id);
            const isEquipped = equippedItemId === item.id;
            const canAfford = coins >= item.price;

            return (
              <div
                key={item.id}
                className={`p-3 rounded-2xl border-2 flex items-center gap-3 transition-all ${
                  isEquipped
                    ? 'border-emerald-400 bg-emerald-50/70 shadow-sm'
                    : isUnlocked
                    ? 'border-amber-200 bg-amber-50/40'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="w-13 h-13 rounded-2xl bg-white shadow-sm border border-amber-100 flex items-center justify-center text-3xl flex-shrink-0">
                  {item.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-black text-gray-800 text-sm md:text-base truncate">{item.name}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-bold whitespace-nowrap">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 truncate mb-1.5">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-xs md:text-sm font-black text-amber-600">
                      <Coins className="w-4 h-4 text-amber-500 fill-amber-400" />
                      <span>{item.price} 코인</span>
                    </div>

                    {isEquipped ? (
                      <span className="bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> 사용 중
                      </span>
                    ) : isUnlocked ? (
                      <button
                        onClick={() => onEquipItem(item.id)}
                        className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3 py-1 rounded-lg transition active:scale-95"
                      >
                        선택하기
                      </button>
                    ) : (
                      <button
                        onClick={() => onBuyItem(item)}
                        disabled={!canAfford}
                        className={`text-xs font-bold px-3 py-1 rounded-lg transition flex items-center gap-1 active:scale-95 ${
                          canAfford
                            ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-sm'
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        {canAfford ? '구매하기' : <><Lock className="w-3 h-3" /> 코인부족</>}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-amber-100 text-center">
          <p className="text-xs text-gray-500">
            선택한 물건은 마우스를 움직이거나 화면을 터치할 때마다 반짝이는 포인트 효과로 나타나요! ✨
          </p>
        </div>
      </div>
    </div>
  );
};
