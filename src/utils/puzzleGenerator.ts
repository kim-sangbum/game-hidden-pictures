import { CharacterItem, Difference, DiffType, GameTheme, PlacedSticker, PuzzleData } from '../types';
import { getCharactersByTheme } from './characterCatalog';
import pairPuzzles from '../data/pairPuzzles.json';
import { getStageConcept } from './stagesData';

// 합성으로 만든 짝 그림 퍼즐 (npm run export-pairs 로 public/puzzles 에서 만든다)
interface PairPuzzleDef {
  id: string;
  theme: string;
  overallRound: number;
  title: string;
  imageA: string;
  imageB: string;
  width: number;
  height: number;
  differences: Array<{ x: number; y: number; w: number; h: number; description: string }>;
}

const PAIR_PUZZLES = pairPuzzles as PairPuzzleDef[];

function findPairPuzzle(theme: GameTheme, stage: number, round: number): PairPuzzleDef | undefined {
  const overallRound = (stage - 1) * 5 + round;
  return PAIR_PUZZLES.find(p => p.theme === theme && p.overallRound === overallRound);
}

function buildPairPuzzle(def: PairPuzzleDef, theme: GameTheme, stage: number, round: number): PuzzleData {
  // 제목·부제는 목차 화면과 같은 stagesData 에서 가져온다
  const concept = theme === 'teenieping' || theme === 'heroes' ? getStageConcept(theme, stage, round) : null;
  return {
    theme,
    themeName: concept?.title ?? def.title,
    subtitle: concept?.description,
    bgGradient: THEME_VISUALS[theme].bgGradient,
    illustrationMode: true,
    originalImage: def.imageA,
    diffImage: def.imageB,
    aspectRatio: def.width / def.height,
    stickers: [],
    differences: def.differences.map((d, idx) => {
      const cx = d.x + d.w / 2;
      const cy = d.y + d.h / 2;
      const radius = Math.max(d.w, d.h) / 2;
      return {
        id: `${def.id}_diff_${idx}`,
        stickerUniqueId: `${def.id}_item_${idx}`,
        diffType: 'color',
        found: false,
        description: d.description,
        leftX: cx,
        leftY: cy,
        leftSize: 65,
        leftRadius: radius,
        rightX: cx,
        rightY: cy,
        rightSize: 65,
        rightRadius: radius,
        box: { x: d.x, y: d.y, w: d.w, h: d.h },
      };
    }),
  };
}

interface ThemeVisuals {
  name: string;
  bgGradient: string;
}

const THEME_VISUALS: Record<GameTheme, ThemeVisuals> = {
  teenieping: {
    name: '캐치! 티니핑 마법 왕국 💖',
    bgGradient: 'from-pink-100 via-rose-50 to-purple-100',
  },
  heroes: {
    name: '한국을 빛낸 100명의 위인들 🇰🇷',
    bgGradient: 'from-amber-100 via-yellow-50 to-emerald-100',
  },
  cute_animals: {
    name: '달콤한 디저트 & 동물 친구들 🧁',
    bgGradient: 'from-sky-100 via-teal-50 to-lime-100',
  },
};

// High-definition AI Storybook Illustration Puzzles
interface IllustrationPuzzleDef {
  theme: GameTheme;
  themeName: string;
  bgGradient: string;
  originalImage: string;
  diffImage: string;
  differences: Array<{
    leftX: number;
    leftY: number;
    rightX: number;
    rightY: number;
    radius: number;
    description: string;
  }>;
}

const AI_ILLUSTRATION_PUZZLES: Record<string, IllustrationPuzzleDef> = {
  // Theme 1: Teenieping Fantasy
  'teenieping_1_1': {
    theme: 'teenieping',
    themeName: '구름 위 놀이공원 🎡 (솜사탕 구름과 별빛 관람차)',
    bgGradient: 'from-pink-100 via-purple-50 to-rose-100',
    originalImage: '/assets/cloud_park_original.jpg',
    diffImage: '/assets/cloud_park_diff.jpg',
    differences: [
      {
        leftX: 24.5, leftY: 37.0,
        rightX: 24.5, rightY: 37.0,
        radius: 8.0,
        description: '관람차 맨 아래 탑승칸 색이 달라요! (노란색 ➔ 하늘색 별 무늬)'
      },
      {
        leftX: 36.5, leftY: 66.5,
        rightX: 36.5, rightY: 66.5,
        radius: 8.0,
        description: '공주 요정의 머리 리본과 표정이 달라요! (노란 리본 ➔ 보라 리본 & 윙크 😉)'
      },
      {
        leftX: 70.5, leftY: 11.5,
        rightX: 70.5, rightY: 11.5,
        radius: 7.5,
        description: '회전목마 꼭대기 장식이 달라요! (황금 깃발 ➔ 무지개 롤리팝 사탕 🍭)'
      },
      {
        leftX: 52.5, leftY: 43.5,
        rightX: 52.5, rightY: 43.5,
        radius: 7.5,
        description: '가게 옆 풍선 모양이 달라요! (분홍 하트 ➔ 반짝이는 노란 별 풍선 🌟)'
      },
      {
        leftX: 12.0, leftY: 85.5,
        rightX: 12.0, rightY: 85.5,
        radius: 9.0,
        description: '바닥의 디저트가 달라요! (보라 컵케이크 ➔ 핑크 마카롱 🧁)'
      }
    ]
  },
  'teenieping_1_2': {
    theme: 'teenieping',
    themeName: '마법 요정 공주님의 달콤한 티타임 💖',
    bgGradient: 'from-pink-100 via-rose-50 to-purple-100',
    originalImage: '/assets/stage1_original.jpg',
    diffImage: '/assets/stage1_diff.jpg',
    differences: [
      {
        leftX: 26, leftY: 17,
        rightX: 26, rightY: 17,
        radius: 8.5,
        description: '창문 밖 구름 모양이 달라요! (하트 ➔ 별 구름)'
      },
      {
        leftX: 52, leftY: 27,
        rightX: 52, rightY: 27,
        radius: 11.0,
        description: '공주님 머리 리본 색이 달라요! (노란색 ➔ 하늘색)'
      },
      {
        leftX: 33, leftY: 44,
        rightX: 33, rightY: 44,
        radius: 8.0,
        description: '요술봉 끝 보석이 달라요! (별 ➔ 하트 보석)'
      },
      {
        leftX: 56, leftY: 47,
        rightX: 56, rightY: 47,
        radius: 7.5,
        description: '공주님 눈 표정이 달라요! (초롱초롱 ➔ 윙크 😉)'
      },
      {
        leftX: 17, leftY: 63,
        rightX: 17, rightY: 63,
        radius: 9.0,
        description: '컵케이크 위 토핑이 달라요! (딸기 ➔ 초코 도넛)'
      }
    ]
  },

  // Theme 2: Korean Historical Heroes
  'heroes_1_1': {
    theme: 'heroes',
    themeName: '세종대왕의 별빛 서재 📜 (하늘에 뜬 훈민정음 별자리)',
    bgGradient: 'from-indigo-100 via-purple-50 to-amber-100',
    originalImage: '/assets/sejong_library_original.jpg',
    diffImage: '/assets/sejong_library_diff.jpg',
    differences: [
      {
        leftX: 17.5, leftY: 56.5,
        rightX: 17.5, rightY: 56.5,
        radius: 8.5,
        description: '혼천의 속 구슬 색이 달라요! (황금 구슬 ➔ 신비한 보라색 보석 구슬)'
      },
      {
        leftX: 55.5, leftY: 43.0,
        rightX: 55.5, rightY: 43.0,
        radius: 7.5,
        description: '하늘에 둥둥 떠 있는 글자가 달라요! (신비한 한글 ➔ 반짝이는 황금 별 ★)'
      },
      {
        leftX: 65.5, leftY: 54.5,
        rightX: 65.5, rightY: 54.5,
        radius: 8.0,
        description: '세종대왕님 곤룡포의 용 문양 색이 달라요! (황금색 ➔ 청록색)'
      },
      {
        leftX: 75.5, leftY: 67.0,
        rightX: 75.5, rightY: 67.0,
        radius: 9.5,
        description: '책상 위 물건이 달라요! (두루마리 문서 ➔ 별을 보는 망원경)'
      },
      {
        leftX: 49.0, leftY: 80.5,
        rightX: 49.0, rightY: 80.5,
        radius: 8.5,
        description: '방석 위에서 잠자는 궁궐 고양이 털 색이 달라요! (치즈 고양이 ➔ 까치 바둑이 고양이)'
      }
    ]
  },
  'heroes_1_2': {
    theme: 'heroes',
    themeName: '충무공 이순신 장군과 신비한 거북선 🐢',
    bgGradient: 'from-sky-100 via-blue-50 to-indigo-100',
    originalImage: '/assets/stage2_original.jpg',
    diffImage: '/assets/stage2_diff.jpg',
    differences: [
      {
        leftX: 56, leftY: 33,
        rightX: 56, rightY: 33,
        radius: 8.0,
        description: '이순신 장군님 투구의 깃털 색이 달라요! (빨간색 ➔ 황금색)'
      },
      {
        leftX: 52, leftY: 47,
        rightX: 52, rightY: 47,
        radius: 7.5,
        description: '장군님 눈 표정이 달라요! (인자한 미소 ➔ 깜찍한 윙크 😉)'
      },
      {
        leftX: 64, leftY: 13,
        rightX: 64, rightY: 13,
        radius: 8.5,
        description: '거북선 돛대 깃발 문양이 달라요! (용 문양 ➔ 황금빛 해 문양)'
      },
      {
        leftX: 89, leftY: 14,
        rightX: 89, rightY: 14,
        radius: 9.0,
        description: '하늘에 떠 있는 것이 달라요! (갈매기 ➔ 알록달록 방패연)'
      },
      {
        leftX: 72, leftY: 85,
        rightX: 72, rightY: 85,
        radius: 10.0,
        description: '바다 파도 위로 뛰어오른 귀여운 아기 돌고래가 달라요!'
      }
    ]
  }
};

// Generates a collision-free puzzle with exact difference count guarantee
export function generatePuzzle(stage: number, round: number, theme: GameTheme = 'teenieping'): PuzzleData {
  // 이 라운드의 짝 그림이 있으면 그것을 먼저 쓴다
  const pair = findPairPuzzle(theme, stage, round);
  if (pair) return buildPairPuzzle(pair, theme, stage, round);

  // Check if an AI Storybook Illustration is available for this theme & round
  const specificKey = `${theme}_${stage}_${round}`;
  const defaultKey = `${theme}_1_1`;
  const fallbackKey = `${theme}_1_2`;
  const illustration =
    AI_ILLUSTRATION_PUZZLES[specificKey] ||
    (round % 2 === 1 ? AI_ILLUSTRATION_PUZZLES[defaultKey] : AI_ILLUSTRATION_PUZZLES[fallbackKey]);

  if (illustration && (theme === 'teenieping' || theme === 'heroes')) {
    return {
      theme,
      themeName: illustration.themeName,
      bgGradient: illustration.bgGradient,
      illustrationMode: true,
      originalImage: illustration.originalImage,
      diffImage: illustration.diffImage,
      stickers: [],
      differences: illustration.differences.map((d, idx) => ({
        id: `ai_diff_${idx}`,
        stickerUniqueId: `ai_item_${idx}`,
        diffType: 'color',
        found: false,
        description: d.description,
        leftX: d.leftX,
        leftY: d.leftY,
        leftSize: 65,
        leftRadius: d.radius,
        rightX: d.rightX,
        rightY: d.rightY,
        rightSize: 65,
        rightRadius: d.radius,
      }))
    };
  }
  const charactersPool = getCharactersByTheme(theme);
  const visual = THEME_VISUALS[theme];
  // Stages 1~5: exactly 5 differences. Stages 6~10: exactly 7 differences.
  const targetDiffCount = stage <= 5 ? 5 : 7;

  // Total characters placed on board: 15 ~ 18
  const totalSlots = 16;
  const cols = 4;
  const rows = 4;
  const cellW = 76 / cols; // 19%
  const cellH = 74 / rows; // 18.5%

  // Create grid cells with jitter to prevent overlap
  const gridCells: { x: number; y: number }[] = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      gridCells.push({
        x: Math.round(12 + c * cellW + (Math.random() * 6 - 3)),
        y: Math.round(13 + r * cellH + (Math.random() * 6 - 3)),
      });
    }
  }

  // Shuffle grid positions
  gridCells.sort(() => Math.random() - 0.5);

  // Pick unique characters from pool
  const shuffledChars = [...charactersPool].sort(() => Math.random() - 0.5);
  const placedStickers: PlacedSticker[] = [];

  for (let i = 0; i < totalSlots && i < gridCells.length; i++) {
    const char = shuffledChars[i % shuffledChars.length];
    const pos = gridCells[i];
    const baseSize = theme === 'heroes' ? 62 : 68;

    placedStickers.push({
      uniqueId: `sticker_${i}_${Date.now()}`,
      character: char,
      leftX: pos.x,
      leftY: pos.y,
      leftSize: baseSize,
      leftRotation: Math.round((Math.random() - 0.5) * 12),
      leftFlipped: false,
      leftHueRotate: 0,
      leftHidden: false,

      // Initialize right with same defaults
      rightX: pos.x,
      rightY: pos.y,
      rightSize: baseSize,
      rightRotation: Math.round((Math.random() - 0.5) * 12),
      rightFlipped: false,
      rightHueRotate: 0,
      rightHidden: false,
    });
  }

  // Pick exactly targetDiffCount stickers to alter
  // Shuffle stickers to randomly select targets
  const candidateIndices = [...Array(placedStickers.length).keys()].sort(() => Math.random() - 0.5);
  const targetIndices = candidateIndices.slice(0, targetDiffCount);

  const availableDiffTypes: DiffType[] = ['replace', 'flip', 'scale', 'color', 'shift', 'hide'];
  const differences: Difference[] = [];

  targetIndices.forEach((stickerIdx, diffIdx) => {
    const sticker = placedStickers[stickerIdx];
    const diffType = availableDiffTypes[diffIdx % availableDiffTypes.length];
    let description = '';

    // Default right values match left
    let rightX = sticker.leftX;
    let rightY = sticker.leftY;
    let rightSize = sticker.leftSize;

    switch (diffType) {
      case 'replace': {
        // Replace with a completely different character from the theme
        const replacement = shuffledChars.find(c => c.id !== sticker.character.id) || shuffledChars[0];
        sticker.rightReplacementCharacter = replacement;
        description = `${sticker.character.name} ➔ ${replacement.name}로 바뀌었어요!`;
        break;
      }

      case 'flip': {
        sticker.rightFlipped = true;
        description = `${sticker.character.name}가 반대쪽을 보고 있어요!`;
        break;
      }

      case 'scale': {
        rightSize = Math.round(sticker.leftSize * 1.4);
        sticker.rightSize = rightSize;
        description = `${sticker.character.name} 크기가 쑥 커졌어요!`;
        break;
      }

      case 'color': {
        sticker.rightHueRotate = 160;
        description = `${sticker.character.name} 색깔이 신기하게 변했어요!`;
        break;
      }

      case 'shift': {
        // Shift right position by +12% horizontally or -10% vertically
        rightX = Math.min(88, sticker.leftX + 11);
        rightY = Math.max(12, sticker.leftY - 8);
        sticker.rightX = rightX;
        sticker.rightY = rightY;
        description = `${sticker.character.name} 위치가 다른 곳에 있어요!`;
        break;
      }

      case 'hide': {
        sticker.rightHidden = true;
        description = `${sticker.character.name}가 오른쪽에서 쏙 숨었어요!`;
        break;
      }
    }

    // Record exact separate coordinates for Left and Right boards
    differences.push({
      id: `diff_${diffIdx}`,
      stickerUniqueId: sticker.uniqueId,
      diffType,
      found: false,
      description,

      // Left Board coordinates & radius
      leftX: sticker.leftX,
      leftY: sticker.leftY,
      leftSize: sticker.leftSize,
      leftRadius: 9.0, // 9% tolerance area for touch

      // Right Board coordinates & radius (properly offsets if shifted or scaled!)
      rightX,
      rightY,
      rightSize,
      rightRadius: diffType === 'scale' ? 11.5 : 9.0,
    });
  });

  return {
    theme,
    themeName: visual.name,
    bgGradient: visual.bgGradient,
    stickers: placedStickers,
    differences,
  };
}
