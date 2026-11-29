import React, { useState } from 'react';
import { X, Sparkles, CheckCircle2, Lock } from 'lucide-react';
import { TEENIEPING_50_STAGES, HEROES_50_STAGES } from '../utils/stagesData';
import { GameTheme } from '../types';

interface StageSelectModalProps {
  currentTheme: GameTheme;
  currentStage: number;
  currentRound: number;
  onSelectRound: (theme: GameTheme, stage: number, round: number) => void;
  onClose: () => void;
}

export const StageSelectModal: React.FC<StageSelectModalProps> = ({
  currentTheme,
  currentStage,
  currentRound,
  onSelectRound,
  onClose,
}) => {
  const [selectedTheme, setSelectedTheme] = useState<'teenieping' | 'heroes'>(
    currentTheme === 'heroes' ? 'heroes' : 'teenieping'
  );
  const [selectedStageTab, setSelectedStageTab] = useState<number>(currentStage);

  const stagesList = selectedTheme === 'teenieping' ? TEENIEPING_50_STAGES : HEROES_50_STAGES;

  // Group into 10 stages (5 rounds each)
  const currentStageRounds = stagesList.slice((selectedStageTab - 1) * 5, selectedStageTab * 5);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 md:p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl p-5 md:p-7 max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border-4 border-amber-300">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-amber-100">
          <div className="flex items-center gap-2">
            <span className="text-3xl">📖</span>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-amber-950">동화책 목차 (스테이지 선택)</h2>
              <p className="text-xs text-amber-700">원하는 동화 속 모험을 골라 도전해 보세요!</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Theme Tabs */}
        <div className="flex gap-2 py-2.5">
          <button
            onClick={() => setSelectedTheme('teenieping')}
            className={`flex-1 py-2 rounded-2xl font-black text-xs md:text-sm transition-all shadow-sm ${
              selectedTheme === 'teenieping'
                ? 'bg-gradient-to-r from-pink-500 to-rose-400 text-white scale-102'
                : 'bg-pink-50 text-pink-700 hover:bg-pink-100'
            }`}
          >
            🧚‍♀️ 티니핑 환상 세계 (50개)
          </button>
          <button
            onClick={() => setSelectedTheme('heroes')}
            className={`flex-1 py-2 rounded-2xl font-black text-xs md:text-sm transition-all shadow-sm ${
              selectedTheme === 'heroes'
                ? 'bg-gradient-to-r from-amber-600 to-orange-500 text-white scale-102'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
            }`}
          >
            📜 위인 판타지 모험 (50개)
          </button>
        </div>

        {/* Stage 1 ~ 10 Pill Selector */}
        <div className="flex gap-1.5 overflow-x-auto py-2 border-b border-gray-100 pr-1">
          {[...Array(10)].map((_, i) => {
            const stageNum = i + 1;
            const isActive = selectedStageTab === stageNum;
            return (
              <button
                key={stageNum}
                onClick={() => setSelectedStageTab(stageNum)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-amber-500 text-white shadow-md scale-105'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                ⭐ {stageNum}단계
              </button>
            );
          })}
        </div>

        {/* 5 Rounds in this Stage */}
        <div className="flex-1 overflow-y-auto py-3 space-y-2.5 pr-1">
          {currentStageRounds.map((roundItem, idx) => {
            const roundNum = idx + 1;
            const isCurrentPlaying =
              currentTheme === selectedTheme &&
              currentStage === selectedStageTab &&
              currentRound === roundNum;

            return (
              <div
                key={roundItem.id}
                onClick={() => {
                  onSelectRound(selectedTheme, selectedStageTab, roundNum);
                  onClose();
                }}
                className={`p-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 cursor-pointer transition-all active:scale-98 ${
                  isCurrentPlaying
                    ? 'border-emerald-400 bg-emerald-50/70 shadow-sm'
                    : 'border-amber-100 hover:border-amber-300 bg-amber-50/30 hover:bg-amber-50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0 ${
                    isCurrentPlaying
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : 'bg-amber-200 text-amber-900'
                  }`}>
                    {roundNum}R
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-gray-900 text-sm md:text-base truncate">
                        {roundItem.title}
                      </span>
                      <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md font-bold">
                        전체 {roundItem.overallRound}번째
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {roundItem.description}
                    </p>
                  </div>
                </div>

                <div className="flex-shrink-0">
                  {isCurrentPlaying ? (
                    <span className="text-xs bg-emerald-500 text-white font-bold px-2.5 py-1 rounded-lg flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 진행 중
                    </span>
                  ) : (
                    <span className="text-xs bg-white text-amber-700 font-bold px-2.5 py-1 rounded-lg border border-amber-200 shadow-xs">
                      도전 🚀
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-2.5 border-t border-amber-100 text-center">
          <p className="text-[11px] text-gray-500">
            각 테마별 50개(총 100개)의 풍성한 동화 속 세상이 준비되어 있습니다! ✨
          </p>
        </div>
      </div>
    </div>
  );
};
