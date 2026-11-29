import React, { useRef, useState } from 'react';
import { Difference, PuzzleData } from '../types';
import { CharacterRenderer } from './CharacterRenderer';

interface GameBoardProps {
  puzzle: PuzzleData;
  isAnswerMode?: boolean;
  onDifferenceFound: (diff: Difference) => void;
  onMissClick: (x: number, y: number) => void;
}

interface ClickFeedback {
  id: number;
  x: number;
  y: number;
  isCorrect: boolean;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  puzzle,
  isAnswerMode = false,
  onDifferenceFound,
  onMissClick,
}) => {
  const leftBoardRef = useRef<HTMLDivElement>(null);
  const rightBoardRef = useRef<HTMLDivElement>(null);
  const [feedbacks, setFeedbacks] = useState<ClickFeedback[]>([]);
  const [shake, setShake] = useState(false);

  // Click & Touch handler for either board
  const handleBoardInteraction = (
    e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>,
    isRightBoard: boolean
  ) => {
    if (isAnswerMode) return; // In answer mode, board is view-only

    const targetRef = isRightBoard ? rightBoardRef : leftBoardRef;
    if (!targetRef.current) return;
    const rect = targetRef.current.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;
    if ('touches' in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const clickX = ((clientX - rect.left) / rect.width) * 100;
    const clickY = ((clientY - rect.top) / rect.height) * 100;

    // Check hit test against unfound differences
    // Requirement 3: Allow clicking on Left or Right picture interchangeably
    let hitDiff: Difference | null = null;

    for (const diff of puzzle.differences) {
      if (diff.found) continue;

      if (isRightBoard) {
        // Check primary right coordinates
        const dxR = clickX - diff.rightX;
        const dyR = clickY - diff.rightY;
        const distR = Math.sqrt(dxR * dxR + dyR * dyR);

        // Also check left coordinates (in case user clicked where the missing item used to be)
        const dxL = clickX - diff.leftX;
        const dyL = clickY - diff.leftY;
        const distL = Math.sqrt(dxL * dxL + dyL * dyL);

        if (distR <= diff.rightRadius || distL <= diff.leftRadius) {
          hitDiff = diff;
          break;
        }
      } else {
        // Check primary left coordinates
        const dxL = clickX - diff.leftX;
        const dyL = clickY - diff.leftY;
        const distL = Math.sqrt(dxL * dxL + dyL * dyL);

        // Also check right coordinates in case shifted
        const dxR = clickX - diff.rightX;
        const dyR = clickY - diff.rightY;
        const distR = Math.sqrt(dxR * dxR + dyR * dyR);

        if (distL <= diff.leftRadius || distR <= diff.rightRadius) {
          hitDiff = diff;
          break;
        }
      }
    }

    const feedbackId = Date.now() + Math.random();

    if (hitDiff) {
      // Correct!
      setFeedbacks(prev => [
        ...prev,
        {
          id: feedbackId,
          x: isRightBoard ? hitDiff!.rightX : hitDiff!.leftX,
          y: isRightBoard ? hitDiff!.rightY : hitDiff!.leftY,
          isCorrect: true,
        },
      ]);
      setTimeout(() => {
        setFeedbacks(prev => prev.filter(f => f.id !== feedbackId));
      }, 1000);

      onDifferenceFound(hitDiff);
    } else {
      // Check if user clicked an already found difference (do not penalize)
      const clickedAlreadyFound = puzzle.differences.some(d => {
        if (!d.found) return false;
        const targetX = isRightBoard ? d.rightX : d.leftX;
        const targetY = isRightBoard ? d.rightY : d.leftY;
        const dx = clickX - targetX;
        const dy = clickY - targetY;
        return Math.sqrt(dx * dx + dy * dy) <= (isRightBoard ? d.rightRadius : d.leftRadius);
      });

      if (clickedAlreadyFound) return;

      // Miss / Blank area clicked! (Penalty!)
      setShake(true);
      setTimeout(() => setShake(false), 400);

      setFeedbacks(prev => [...prev, { id: feedbackId, x: clickX, y: clickY, isCorrect: false }]);
      setTimeout(() => {
        setFeedbacks(prev => prev.filter(f => f.id !== feedbackId));
      }, 700);

      onMissClick(clickX, clickY);
    }
  };

  return (
    <div className={`w-full max-w-5xl mx-auto flex flex-col md:flex-row gap-4 justify-center items-center select-none ${shake ? 'animate-wiggle' : ''}`}>
      {/* ================= LEFT BOARD (Reference) ================= */}
      <div className="flex-1 w-full flex flex-col items-center">
        <div className="bg-amber-100 text-amber-900 px-4 py-1 rounded-full text-xs md:text-sm font-bold mb-2 shadow-sm border border-amber-300 flex items-center gap-1.5">
          <span>👀 왼쪽 그림</span>
          <span className="text-[10px] bg-amber-200/80 px-2 py-0.5 rounded-md font-normal">
            여기를 눌러도 정답!
          </span>
        </div>

        <div
          ref={leftBoardRef}
          onClick={(e) => handleBoardInteraction(e, false)}
          onTouchStart={(e) => handleBoardInteraction(e, false)}
          className={`relative w-full aspect-[4/3] rounded-3xl bg-gradient-to-br ${puzzle.bgGradient} shadow-xl border-4 ${
            isAnswerMode ? 'border-amber-400' : 'border-amber-200'
          } overflow-hidden cursor-pointer touch-none`}
        >
          {/* Subtle grid pattern */}
          {!puzzle.illustrationMode && (
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
              backgroundImage: 'radial-gradient(#4b5563 1px, transparent 1px)',
              backgroundSize: '22px 22px',
            }} />
          )}

          {/* AI High-Definition Illustration (Left / Original) */}
          {puzzle.illustrationMode && puzzle.originalImage ? (
            <img
              src={puzzle.originalImage}
              alt="원본 동화 일러스트"
              className="w-full h-full object-cover pointer-events-none select-none"
            />
          ) : (
            puzzle.stickers.map(sticker => (
              <CharacterRenderer
                key={`left_${sticker.uniqueId}`}
                character={sticker.character}
                x={sticker.leftX}
                y={sticker.leftY}
                size={sticker.leftSize}
                rotation={sticker.leftRotation}
                flipped={sticker.leftFlipped}
                hueRotate={sticker.leftHueRotate}
                hidden={sticker.leftHidden}
              />
            ))
          )}

          {/* Requirement 4: Left Found Circles (Uses Left Coordinates & Left Size!) */}
          {puzzle.differences.filter(d => d.found).map(d => (
            <div
              key={`left_found_${d.id}`}
              className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-emerald-400 bg-emerald-400/20 shadow-[0_0_16px_rgba(52,211,153,0.85)] animate-pulse-fast flex items-center justify-center"
              style={{
                left: `${d.leftX}%`,
                top: `${d.leftY}%`,
                width: `${d.leftRadius * 2.3}%`,
                height: `${d.leftRadius * 2.3}%`,
              }}
            >
              <span className="text-xl md:text-2xl font-black text-emerald-600 drop-shadow">⭕</span>
            </div>
          ))}

          {/* Requirement 2: ANSWER KEY MODE on Left (Golden pulsating highlight) */}
          {isAnswerMode && puzzle.differences.filter(d => !d.found).map(d => (
            <div
              key={`left_ans_${d.id}`}
              className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-amber-400 bg-amber-300/35 shadow-[0_0_20px_#f59e0b] animate-bounce-short flex flex-col items-center justify-center"
              style={{
                left: `${d.leftX}%`,
                top: `${d.leftY}%`,
                width: `${d.leftRadius * 2.4}%`,
                height: `${d.leftRadius * 2.4}%`,
              }}
            >
              <span className="text-xl font-black text-amber-600 drop-shadow">🌟</span>
              <span className="absolute -bottom-5 bg-amber-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-md whitespace-nowrap">
                정답!
              </span>
            </div>
          ))}

          {/* Click Feedbacks */}
          {feedbacks.map(f => (
            <div
              key={`fb_l_${f.id}`}
              className={`absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 ${
                f.isCorrect ? 'text-3xl animate-bounce-short' : 'text-2xl animate-ping'
              }`}
              style={{ left: `${f.x}%`, top: `${f.y}%` }}
            >
              {f.isCorrect ? '✨' : '❌'}
            </div>
          ))}
        </div>
      </div>

      {/* ================= RIGHT BOARD (Spot Differences) ================= */}
      <div className="flex-1 w-full flex flex-col items-center">
        <div className="bg-rose-100 text-rose-900 px-4 py-1 rounded-full text-xs md:text-sm font-bold mb-2 shadow-sm border border-rose-300 flex items-center gap-1.5">
          <span>🔍 오른쪽 그림</span>
          <span className="text-[10px] bg-rose-200/80 px-2 py-0.5 rounded-md font-normal">
            여기를 눌러도 정답!
          </span>
        </div>

        <div
          ref={rightBoardRef}
          onClick={(e) => handleBoardInteraction(e, true)}
          onTouchStart={(e) => handleBoardInteraction(e, true)}
          className={`relative w-full aspect-[4/3] rounded-3xl bg-gradient-to-br ${puzzle.bgGradient} shadow-xl border-4 ${
            isAnswerMode ? 'border-amber-400' : 'border-rose-200'
          } overflow-hidden cursor-pointer touch-none`}
        >
          {/* Subtle grid pattern */}
          {!puzzle.illustrationMode && (
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
              backgroundImage: 'radial-gradient(#4b5563 1px, transparent 1px)',
              backgroundSize: '22px 22px',
            }} />
          )}

          {/* AI High-Definition Illustration (Right / Spot the Difference) */}
          {puzzle.illustrationMode && puzzle.diffImage ? (
            <img
              src={puzzle.diffImage}
              alt="틀린 그림 찾기 일러스트"
              className="w-full h-full object-cover pointer-events-none select-none"
            />
          ) : (
            puzzle.stickers.map(sticker => (
              <CharacterRenderer
                key={`right_${sticker.uniqueId}`}
                character={sticker.rightReplacementCharacter || sticker.character}
                x={sticker.rightX}
                y={sticker.rightY}
                size={sticker.rightSize}
                rotation={sticker.rightRotation}
                flipped={sticker.rightFlipped}
                hueRotate={sticker.rightHueRotate}
                hidden={sticker.rightHidden}
              />
            ))
          )}

          {/* Requirement 4: Right Found Circles (Uses Right Coordinates & Right Size!) */}
          {puzzle.differences.filter(d => d.found).map(d => (
            <div
              key={`right_found_${d.id}`}
              className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-rose-400 bg-rose-400/20 shadow-[0_0_16px_rgba(251,113,133,0.85)] animate-pulse-fast flex items-center justify-center"
              style={{
                left: `${d.rightX}%`,
                top: `${d.rightY}%`,
                width: `${d.rightRadius * 2.3}%`,
                height: `${d.rightRadius * 2.3}%`,
              }}
            >
              <span className="text-xl md:text-2xl font-black text-rose-600 drop-shadow">⭕</span>
            </div>
          ))}

          {/* Requirement 2: ANSWER KEY MODE on Right (Golden pulsating highlight with hint description) */}
          {isAnswerMode && puzzle.differences.filter(d => !d.found).map(d => (
            <div
              key={`right_ans_${d.id}`}
              className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-amber-400 bg-amber-300/35 shadow-[0_0_20px_#f59e0b] animate-bounce-short flex flex-col items-center justify-center"
              style={{
                left: `${d.rightX}%`,
                top: `${d.rightY}%`,
                width: `${d.rightRadius * 2.4}%`,
                height: `${d.rightRadius * 2.4}%`,
              }}
            >
              <span className="text-xl font-black text-amber-600 drop-shadow">🌟</span>
              <span className="absolute -bottom-5 bg-rose-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-md whitespace-nowrap">
                {d.description}
              </span>
            </div>
          ))}

          {/* Click Feedbacks */}
          {feedbacks.map(f => (
            <div
              key={`fb_r_${f.id}`}
              className={`absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 ${
                f.isCorrect ? 'text-3xl animate-bounce-short' : 'text-2xl animate-ping'
              }`}
              style={{ left: `${f.x}%`, top: `${f.y}%` }}
            >
              {f.isCorrect ? '🎉' : '❌'}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
