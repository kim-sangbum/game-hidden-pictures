export type DiffType = 'replace' | 'color' | 'flip' | 'scale' | 'hide' | 'shift';
export type GameTheme = 'teenieping' | 'heroes' | 'cute_animals';
// 놀이 종류: color = 틀린색찾기, picture = 틀린그림찾기
export type PlayMode = 'color' | 'picture';

export interface Sticker {
  id: string;
  name: string;
  category: string;
  x: number;
  y: number;
  size: number;
  rotation: number;
  color: string;
  altColor?: string;
  flipped?: boolean;
  scale?: number;
  hidden?: boolean;
  accessory?: string;
  shiftX?: number;
  shiftY?: number;
}

export interface UserProfile {
  id: string;
  nickname: string;
  avatar: string;
  coins: number;
  equippedCursorId: string;
  unlockedItemIds: string[];
}

export interface CharacterItem {
  id: string;
  name: string;
  theme: GameTheme;
  spriteType: 'image_grid' | 'svg_vector';
  // If image_grid:
  spriteSheet?: string;
  gridCol?: number;
  gridRow?: number;
  totalCols?: number;
  totalRows?: number;
  // Specific quadrant or crop box in percentage/pixels
  cropStyle?: {
    backgroundPosition: string;
    backgroundSize: string;
  };
  // SVG vector fallback
  svgName?: string;
  color?: string;
  altColor?: string;
}

export interface PlacedSticker {
  uniqueId: string;
  character: CharacterItem;
  // Left board properties
  leftX: number; // percentage (0 ~ 100)
  leftY: number; // percentage (0 ~ 100)
  leftSize: number; // pixels
  leftRotation: number;
  leftFlipped: boolean;
  leftHueRotate: number;
  leftHidden: boolean;

  // Right board properties
  rightX: number;
  rightY: number;
  rightSize: number;
  rightRotation: number;
  rightFlipped: boolean;
  rightHueRotate: number;
  rightHidden: boolean;
  rightReplacementCharacter?: CharacterItem; // If character replaced (e.g. 하츄핑 -> 말랑핑)
}

export interface Difference {
  id: string;
  stickerUniqueId: string;
  diffType: DiffType;
  found: boolean;
  description: string;

  // Exact coordinates on Left board
  leftX: number;
  leftY: number;
  leftSize: number;
  leftRadius: number;

  // Exact coordinates on Right board (can differ if shifted/scaled/hidden)
  rightX: number;
  rightY: number;
  rightSize: number;
  rightRadius: number;

  // 짝 그림 퍼즐의 정답 상자 (그림 크기에 대한 퍼센트). 있으면 원 대신 이 상자로 판정한다
  box?: { x: number; y: number; w: number; h: number };
}

export interface PuzzleData {
  theme: GameTheme;
  themeName: string;
  // 그림 위에 제목과 함께 보여주는 한 줄 설명 (없으면 제목만 보인다)
  subtitle?: string;
  bgGradient: string;
  stickers: PlacedSticker[];
  differences: Difference[];
  illustrationMode?: boolean;
  originalImage?: string;
  diffImage?: string;
  // 그림의 가로÷세로 비율. 있으면 그림판을 이 비율로 만들어 그림이 잘리지 않게 한다
  aspectRatio?: number;
}

// 힌트로 보여주는 대략적인 동그라미 (그림판에 대한 퍼센트, 가운데 좌표와 가로·세로 반지름)
export interface HintArea {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export interface UserAccount {
  id: string;
  nickname: string;
  avatar: string; // emoji or image identifier
  pin: string; // 4-digit pin
  coins: number;
  equippedCursorId: string;
  unlockedItemIds: string[];
  createdAt: number;
}

export interface ShopItem {
  id: string;
  name: string;
  category: '음식점' | '문구/미술' | '장난감' | '스페셜 위인' | '티니핑 매직';
  price: number;
  emoji: string;
  description: string;
  sparkleColor: string;
}

export interface FriendStatus {
  id: string;
  nickname: string;
  avatar: string;
  status: string;
  stage: number;
  isOnline: boolean;
}
