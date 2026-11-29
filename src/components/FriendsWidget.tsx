import React, { useState } from 'react';
import { Share2, Users, Heart, Sparkles, Check } from 'lucide-react';
import { FriendStatus, UserProfile } from '../types';

interface FriendsWidgetProps {
  myProfile: UserProfile;
  currentStage: number;
  currentRound: number;
}

export const FriendsWidget: React.FC<FriendsWidgetProps> = ({
  myProfile,
  currentStage,
  currentRound,
}) => {
  const [copied, setCopied] = useState(false);
  const [cheeredFriendId, setCheeredFriendId] = useState<string | null>(null);

  // Simulated active friends list (ready for socket.io real-time connection)
  const [friends] = useState<FriendStatus[]>([
    {
      id: 'f1',
      nickname: '하은이',
      avatar: '🐰',
      status: '3단계 2라운드 도전 중!',
      stage: 3,
      isOnline: true,
    },
    {
      id: 'f2',
      nickname: '민우',
      avatar: '🐶',
      status: '마트에서 요술봉 쇼핑 중 🪄',
      stage: 2,
      isOnline: true,
    },
    {
      id: 'f3',
      nickname: '서윤이',
      avatar: '🐱',
      status: '5단계 클리어 성공! 🎉',
      stage: 5,
      isOnline: true,
    },
  ]);

  const handleShareUrl = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleCheer = (friendId: string) => {
    setCheeredFriendId(friendId);
    setTimeout(() => setCheeredFriendId(null), 1200);
  };

  return (
    <div className="w-full max-w-5xl mx-auto mt-4 px-2">
      <div className="bg-white/85 backdrop-blur-md rounded-2xl p-3 md:p-4 border-2 border-indigo-100 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-indigo-50">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <span className="font-bold text-gray-800 text-sm md:text-base">
              함께 접속 중인 친구들 ({friends.length + 1}명)
            </span>
          </div>

          <button
            onClick={handleShareUrl}
            className="flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs md:text-sm font-bold px-3 py-1.5 rounded-xl border border-indigo-200 active:scale-95 transition shadow-sm"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700">링크 복사 완료!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>친구 초대 URL 복사</span>
              </>
            )}
          </button>
        </div>

        {/* Friends Cards list */}
        <div className="flex items-center gap-3 overflow-x-auto py-1">
          {/* My Card */}
          <div className="flex items-center gap-2 bg-amber-50 border-2 border-amber-300 px-3 py-2 rounded-xl flex-shrink-0 shadow-sm">
            <span className="text-2xl">{myProfile.avatar}</span>
            <div className="text-left">
              <div className="flex items-center gap-1">
                <span className="font-black text-gray-900 text-xs md:text-sm">
                  {myProfile.nickname} (나)
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <span className="text-[11px] text-amber-700 font-bold block">
                {currentStage}단계 {currentRound}라운드 플레이 중
              </span>
            </div>
          </div>

          {/* Connected Friends Cards */}
          {friends.map(friend => (
            <div
              key={friend.id}
              className="flex items-center gap-2 bg-indigo-50/60 border border-indigo-200 px-3 py-2 rounded-xl flex-shrink-0"
            >
              <span className="text-2xl">{friend.avatar}</span>
              <div className="text-left">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-gray-800 text-xs md:text-sm">
                    {friend.nickname}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>
                <span className="text-[11px] text-gray-500 block truncate max-w-[130px]">
                  {friend.status}
                </span>
              </div>

              {/* Cheer Button */}
              <button
                onClick={() => handleCheer(friend.id)}
                className="ml-1 p-1 rounded-lg hover:bg-white text-rose-500 active:scale-90 transition"
                title="응원 하트 보내기"
              >
                {cheeredFriendId === friend.id ? (
                  <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
                ) : (
                  <Heart className="w-4 h-4 fill-rose-400 text-rose-500" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
