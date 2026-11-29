export type DiffType = 'replace' | 'color' | 'flip' | 'scale' | 'hide' | 'shift';
export type GameTheme = 'teenieping' | 'heroes' | 'cute_animals';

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
}

export interface PuzzleData {
  theme: GameTheme;
  themeName: string;
  bgGradient: string;
  stickers: PlacedSticker[];
  differences: Difference[];
  illustrationMode?: boolean;
  originalImage?: string;
  diffImage?: string;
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
