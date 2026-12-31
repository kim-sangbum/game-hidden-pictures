// 두 그림을 함께 확대하고 움직이는 계산. 두 그림판이 같은 값을 쓰므로 늘 같은 곳이 보인다

export interface BoardView {
  scale: number; // 1이면 전체 보기
  x: number; // 옮긴 거리 (그림판에 대한 퍼센트, 0 이하)
  y: number;
}

export const FULL_VIEW: BoardView = { scale: 1, x: 0, y: 0 };
export const MAX_SCALE = 4;

// 배율을 정해진 범위로 맞추고, 그림 바깥의 빈 곳이 보이지 않게 한다
export function clampView(v: BoardView): BoardView {
  const scale = Math.min(MAX_SCALE, Math.max(1, v.scale));
  const min = 100 * (1 - scale);
  return {
    scale,
    x: Math.min(0, Math.max(min, v.x)),
    y: Math.min(0, Math.max(min, v.y)),
  };
}

// 그림판의 (px, py) 퍼센트 자리에 있던 그림이 (toX, toY)로 오게 하면서 배율을 바꾼다
export function zoomAt(v: BoardView, scale: number, px: number, py: number, toX = px, toY = py): BoardView {
  const s = Math.min(MAX_SCALE, Math.max(1, scale));
  const k = s / v.scale;
  return clampView({ scale: s, x: toX - (px - v.x) * k, y: toY - (py - v.y) * k });
}

// 확대 버튼: 전체 → 2배 → 3배 → 전체. 지금 보던 곳의 가운데를 기준으로 키운다
export function nextZoom(v: BoardView): BoardView {
  if (v.scale < 1.95) return zoomAt(v, 2, 50, 50);
  if (v.scale < 2.95) return zoomAt(v, 3, 50, 50);
  return FULL_VIEW;
}
