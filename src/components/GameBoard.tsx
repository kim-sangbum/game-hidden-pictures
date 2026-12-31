import React, { useLayoutEffect, useRef, useState } from 'react';
import { Difference, HintArea, PuzzleData } from '../types';
import { CharacterRenderer } from './CharacterRenderer';
import { assetUrl } from '../utils/assetUrl';
import { BoardView, clampView, zoomAt } from '../utils/boardView';

interface GameBoardProps {
  puzzle: PuzzleData;
  hint?: HintArea | null;
  isAnswerMode?: boolean;
  // 두 그림에 똑같이 적용하는 확대·이동
  view: BoardView;
  onViewChange: (view: BoardView) => void;
  onDifferenceFound: (diff: Difference) => void;
  onMissClick: (x: number, y: number) => void;
}

interface ClickFeedback {
  id: number;
  x: number;
  y: number;
  isCorrect: boolean;
}

// 그림 두 장 사이 간격과 그림 위 이름표 높이(px)
const BOARD_GAP = 12;
const LABEL_H = 26;

// 손가락이 이만큼(px)보다 적게 움직이면 누른 것으로 본다. 확대했을 때는 더 움직이면 그림을 민다
const TAP_SLOP = 10;
// 전체 보기에서는 밀 수 없으니, 어린이가 누르다 조금 미끄러져도 누른 것으로 봐 준다
const TAP_SLOP_FULL = 24;

interface Finger {
  startX: number;
  startY: number;
  x: number;
  y: number;
}

// 정답 상자 둘레로 조금 벗어나 눌러도 정답으로 본다 (퍼센트). 어린이 손가락을 생각한 여유
const BOX_PAD = 2;
// 아주 작은 상자도 최소 이만큼(반지름, 퍼센트)은 눌러지게 한다
const MIN_HALF = 3.5;

function hitsDifference(diff: Difference, x: number, y: number): boolean {
  if (diff.box) {
    const b = diff.box;
    const halfW = Math.max(b.w / 2 + BOX_PAD, MIN_HALF);
    const halfH = Math.max(b.h / 2 + BOX_PAD, MIN_HALF);
    return Math.abs(x - (b.x + b.w / 2)) <= halfW && Math.abs(y - (b.y + b.h / 2)) <= halfH;
  }
  // 예전 퍼즐: 왼쪽·오른쪽 원 중 하나에 들어오면 정답 (오른쪽에서 위치가 옮겨진 경우 포함)
  const distL = Math.hypot(x - diff.leftX, y - diff.leftY);
  const distR = Math.hypot(x - diff.rightX, y - diff.rightY);
  return distL <= diff.leftRadius || distR <= diff.rightRadius;
}

// 찾은 곳·정답 표시 동그라미의 크기 (그림판에 대한 퍼센트)
function markerSize(diff: Difference, isRightBoard: boolean, scale: number): { width: string; height: string } {
  if (diff.box) {
    return {
      width: `${Math.max(diff.box.w * 1.3, 6)}%`,
      height: `${Math.max(diff.box.h * 1.3, 6)}%`,
    };
  }
  const r = isRightBoard ? diff.rightRadius : diff.leftRadius;
  return { width: `${r * scale}%`, height: `${r * scale}%` };
}

// 힌트 동그라미: 대략적인 위치를 잠깐 보여준다
const HintMarker: React.FC<{ hint: HintArea }> = ({ hint }) => (
  <div
    // 동그라미 바깥을 어둡게 해서(손전등처럼) 어느 그림에서도 잘 보이게 한다
    className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-dashed border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.45),0_0_20px_6px_rgba(56,189,248,0.9)] flex items-start justify-center"
    style={{ left: `${hint.x}%`, top: `${hint.y}%`, width: `${hint.rx * 2}%`, height: `${hint.ry * 2}%` }}
  >
    <span className="mt-1 bg-sky-500 text-white text-xs md:text-sm font-black px-2 py-0.5 rounded-full shadow-md whitespace-nowrap">
      💡 이 근처를 찾아봐!
    </span>
  </div>
);

export const GameBoard: React.FC<GameBoardProps> = ({
  puzzle,
  hint = null,
  isAnswerMode = false,
  view,
  onViewChange,
  onDifferenceFound,
  onMissClick,
}) => {
  // 확대·이동이 적용된 그림 층. 누른 자리를 이 층의 위치로 계산하면 확대해도 좌표가 맞는다
  const leftContentRef = useRef<HTMLDivElement>(null);
  const rightContentRef = useRef<HTMLDivElement>(null);
  const fingersRef = useRef(new Map<number, Finger>());
  const gestureRef = useRef<'none' | 'press' | 'pan' | 'pinch'>('none');
  // 손가락이 빠르게 움직일 때도 늘 마지막 값에서 이어서 계산한다
  const viewRef = useRef(view);
  viewRef.current = view;
  const [feedbacks, setFeedbacks] = useState<ClickFeedback[]>([]);
  const [shake, setShake] = useState(false);

  // 화면을 내리지 않아도 두 그림이 다 보이게, 남은 공간을 재서 그림 크기를 정한다
  const areaRef = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const measure = () => setArea({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const aspect = puzzle.aspectRatio ?? 4 / 3;
  // 나란히 놓을 때와 위아래로 놓을 때 중 그림이 더 크게 보이는 쪽을 고른다
  // 공간이 아주 낮으면(휴대폰 가로) 그림 위 이름표를 빼서 그림을 키운다
  // 휴대폰 세로처럼 위아래로 놓는데 높이가 모자랄 때도 이름표를 뺀다
  const tight = area.w < 640 && ((area.h - BOARD_GAP) / 2 - LABEL_H) * aspect < area.w;
  const labelH = area.h >= 320 && !tight ? LABEL_H : 0;
  const sideW = Math.min((area.w - BOARD_GAP) / 2, (area.h - labelH) * aspect);
  const stackW = Math.min(area.w, ((area.h - BOARD_GAP) / 2 - labelH) * aspect);
  const stacked = stackW > sideW;
  const boardW = Math.max(0, Math.floor(stacked ? stackW : sideW));

  // 짝 그림 퍼즐은 그림판을 그림 비율에 맞춰 그림이 잘리지 않게 한다. 예전 퍼즐은 4:3 틀에 꽉 채운다
  const boardStyle = puzzle.aspectRatio ? { aspectRatio: String(puzzle.aspectRatio) } : undefined;
  const boardAspectClass = puzzle.aspectRatio ? '' : 'aspect-[4/3]';
  const imageFitClass = puzzle.aspectRatio ? 'object-fill' : 'object-cover';

  const changeView = (next: BoardView) => {
    viewRef.current = next;
    onViewChange(next);
  };

  // 마우스와 터치를 포인터 이벤트 하나로 받는다. 터치와 클릭을 따로 받으면 한 번 틀려도 하트가 2개 줄어든다
  // 누르기는 손을 뗄 때 판정한다. 그래야 확대하거나 미는 동안 하트가 줄지 않는다
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (e.isPrimary) {
      fingersRef.current.clear();
      gestureRef.current = 'press';
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    fingersRef.current.set(e.pointerId, { startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY });
    if (fingersRef.current.size >= 2) gestureRef.current = 'pinch';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const fingers = fingersRef.current;
    const finger = fingers.get(e.pointerId);
    if (!finger) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const v = viewRef.current;

    if (fingers.size >= 2) {
      const [a, b] = [...fingers.values()];
      const before = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
      finger.x = e.clientX;
      finger.y = e.clientY;
      const after = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
      if (before.d < 1) return;
      const px = (n: number) => ((n - rect.left) / rect.width) * 100;
      const py = (n: number) => ((n - rect.top) / rect.height) * 100;
      changeView(zoomAt(v, (v.scale * after.d) / before.d, px(before.x), py(before.y), px(after.x), py(after.y)));
      return;
    }

    if (gestureRef.current === 'press' && v.scale > 1 &&
        Math.hypot(e.clientX - finger.startX, e.clientY - finger.startY) > TAP_SLOP) {
      gestureRef.current = 'pan';
    }
    if (gestureRef.current === 'pan' || gestureRef.current === 'pinch') {
      changeView(clampView({
        ...v,
        x: v.x + ((e.clientX - finger.x) / rect.width) * 100,
        y: v.y + ((e.clientY - finger.y) / rect.height) * 100,
      }));
    }
    finger.x = e.clientX;
    finger.y = e.clientY;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>, isRightBoard: boolean) => {
    const finger = fingersRef.current.get(e.pointerId);
    if (!finger) return;
    fingersRef.current.delete(e.pointerId);
    const moved = Math.hypot(e.clientX - finger.startX, e.clientY - finger.startY);
    const isTap = gestureRef.current === 'press' && moved <= (viewRef.current.scale > 1 ? TAP_SLOP : TAP_SLOP_FULL);
    if (fingersRef.current.size === 0) gestureRef.current = 'none';
    if (isTap) pressBoard(finger.startX, finger.startY, isRightBoard);
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    fingersRef.current.delete(e.pointerId);
    if (fingersRef.current.size === 0) gestureRef.current = 'none';
  };

  const pressBoard = (clientX: number, clientY: number, isRightBoard: boolean) => {
    if (isAnswerMode) return; // In answer mode, board is view-only

    const targetRef = isRightBoard ? rightContentRef : leftContentRef;
    if (!targetRef.current) return;
    const rect = targetRef.current.getBoundingClientRect();

    const clickX = ((clientX - rect.left) / rect.width) * 100;
    const clickY = ((clientY - rect.top) / rect.height) * 100;

    // Check hit test against unfound differences
    // Requirement 3: Allow clicking on Left or Right picture interchangeably
    const hitDiff: Difference | null =
      puzzle.differences.find(diff => !diff.found && hitsDifference(diff, clickX, clickY)) ?? null;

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
      const clickedAlreadyFound = puzzle.differences.some(d => d.found && hitsDifference(d, clickX, clickY));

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

  const contentStyle: React.CSSProperties = {
    transform: `translate(${view.x}%, ${view.y}%) scale(${view.scale})`,
    transformOrigin: '0 0',
  };

  return (
    <div
      ref={areaRef}
      className={`w-full h-full flex select-none ${stacked ? 'justify-start items-center' : 'justify-center items-start'} ${shake ? 'animate-wiggle' : ''}`}
      style={{ flexDirection: stacked ? 'column' : 'row', gap: BOARD_GAP }}
    >
      {/* ================= LEFT BOARD (Reference) ================= */}
      <div className="flex flex-col items-center shrink-0" style={{ width: boardW }}>
        <div className={`bg-amber-100 text-amber-900 px-3 h-[22px] rounded-full text-xs font-bold mb-1 shadow-sm border border-amber-300 items-center gap-1.5 whitespace-nowrap ${labelH ? 'flex' : 'hidden'}`}>
          <span>👀 왼쪽 그림</span>
          <span className={`text-[10px] bg-amber-200/80 px-2 py-0.5 rounded-md font-normal ${boardW >= 300 ? '' : 'hidden'}`}>
            여기를 눌러도 정답!
          </span>
        </div>

        <div
          style={boardStyle}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => handlePointerUp(e, false)}
          onPointerCancel={handlePointerCancel}
          className={`relative w-full ${boardAspectClass} rounded-3xl bg-gradient-to-br ${puzzle.bgGradient} shadow-xl border-4 ${
            isAnswerMode ? 'border-amber-400' : 'border-amber-200'
          } overflow-hidden cursor-pointer touch-none`}
        >
          <div ref={leftContentRef} className="absolute inset-0" style={contentStyle}>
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
              src={assetUrl(puzzle.originalImage)}
              alt="원본 동화 일러스트"
              className={`w-full h-full ${imageFitClass} pointer-events-none select-none`}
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
                ...markerSize(d, false, 2.3),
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
                ...markerSize(d, false, 2.4),
              }}
            >
              <span className="text-xl font-black text-amber-600 drop-shadow">🌟</span>
              <span className="absolute -bottom-5 bg-amber-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-md whitespace-nowrap">
                정답!
              </span>
            </div>
          ))}

          {hint && <HintMarker hint={hint} />}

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
      </div>

      {/* ================= RIGHT BOARD (Spot Differences) ================= */}
      <div className="flex flex-col items-center shrink-0" style={{ width: boardW }}>
        <div className={`bg-rose-100 text-rose-900 px-3 h-[22px] rounded-full text-xs font-bold mb-1 shadow-sm border border-rose-300 items-center gap-1.5 whitespace-nowrap ${labelH ? 'flex' : 'hidden'}`}>
          <span>🔍 오른쪽 그림</span>
          <span className={`text-[10px] bg-rose-200/80 px-2 py-0.5 rounded-md font-normal ${boardW >= 300 ? '' : 'hidden'}`}>
            여기를 눌러도 정답!
          </span>
        </div>

        <div
          style={boardStyle}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => handlePointerUp(e, true)}
          onPointerCancel={handlePointerCancel}
          className={`relative w-full ${boardAspectClass} rounded-3xl bg-gradient-to-br ${puzzle.bgGradient} shadow-xl border-4 ${
            isAnswerMode ? 'border-amber-400' : 'border-rose-200'
          } overflow-hidden cursor-pointer touch-none`}
        >
          <div ref={rightContentRef} className="absolute inset-0" style={contentStyle}>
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
              src={assetUrl(puzzle.diffImage)}
              alt="틀린 그림 찾기 일러스트"
              className={`w-full h-full ${imageFitClass} pointer-events-none select-none`}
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
                ...markerSize(d, true, 2.3),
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
                ...markerSize(d, true, 2.4),
              }}
            >
              <span className="text-xl font-black text-amber-600 drop-shadow">🌟</span>
              {/* 설명이 그림 밖으로 잘리지 않게 가장자리에서는 안쪽으로 붙인다. 작은 그림에서는 짧게 쓴다 */}
              <span className={`absolute w-max max-w-[8.5rem] bg-rose-500 text-white text-[10px] leading-tight text-center break-keep font-black px-1.5 py-0.5 rounded-lg shadow-md ${
                d.rightY > 70 ? 'bottom-full mb-0.5' : 'top-full mt-0.5'
              } ${d.rightX > 80 ? 'right-0' : d.rightX < 20 ? 'left-0' : 'left-1/2 -translate-x-1/2'}`}>
                {boardW >= 450 ? d.description : '정답!'}
              </span>
            </div>
          ))}

          {hint && <HintMarker hint={hint} />}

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
    </div>
  );
};
