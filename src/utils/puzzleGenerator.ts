import { CharacterItem, Difference, DiffType, GameTheme, PlacedSticker, PlayMode, PuzzleData } from '../types';
import { getCharactersByTheme } from './characterCatalog';
import pairPuzzles from '../data/pairPuzzles.json';
import { getStageConcept } from './stagesData';

// 합성으로 만든 짝 그림 퍼즐 (npm run export-pairs 로 public/puzzles 에서 만든다)
interface PairPuzzleDef {
  id: string;
  theme: string;
  kind: PlayMode;
  overallRound: number;
  title: string;
  imageA: string;
  imageB: string;
  width: number;
  height: number;
  differences: Array<{ x: number; y: number; w: number; h: number; description: string }>;
}

const PAIR_PUZZLES = pairPuzzles as PairPuzzleDef[];

// 고른 놀이 종류의 그림을 먼저 찾고, 아직 없으면 같은 라운드의 다른 종류를 쓴다
function findPairPuzzle(theme: GameTheme, stage: number, round: number, mode: PlayMode): PairPuzzleDef | undefined {
  const overallRound = (stage - 1) * 5 + round;
  const pairs = PAIR_PUZZLES.filter(p => p.theme === theme && p.overallRound === overallRound);
  return pairs.find(p => p.kind === mode) ?? pairs[0];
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
    originalImage: '/assets/theme1_01_cloud_amusement_park.jpg',
    diffImage: '/assets/theme1_01_cloud_amusement_park_diff.jpg',
    differences: [
      {
        leftX: 14.8, leftY: 27.2,
        rightX: 14.8, rightY: 27.2,
        radius: 7.5,
        description: '왼쪽 구름 나무 위 별 풍선 색깔이 달라요! (노란색 ➔ 하늘색)'
      },
      {
        leftX: 72.3, leftY: 20.8,
        rightX: 72.3, rightY: 20.8,
        radius: 7.5,
        description: '관람차 오른쪽 위 칸 색깔이 달라요! (분홍색 ➔ 노란색)'
      },
      {
        leftX: 62.5, leftY: 64.5,
        rightX: 62.5, rightY: 64.5,
        radius: 7.0,
        description: '회전목마 옆 버섯 색깔이 달라요! (파란색 ➔ 빨간색)'
      },
      {
        leftX: 32.0, leftY: 82.8,
        rightX: 32.0, rightY: 82.8,
        radius: 9.5,
        description: '아래쪽 젤리 곰돌이 색깔이 달라요! (초록·빨강 ➔ 보라색)'
      },
      {
        leftX: 90.0, leftY: 69.5,
        rightX: 90.0, rightY: 69.5,
        radius: 7.0,
        description: '오른쪽 구름 위 젤리빈 색깔이 달라요! (빨간색 ➔ 연두색)'
      }
    ]
  },
  'teenieping_1_2': {
    theme: 'teenieping',
    themeName: '과자 숲속 캠핑 🏕️ (초코파이 텐트와 마시멜로 모닥불)',
    bgGradient: 'from-pink-100 via-rose-50 to-purple-100',
    originalImage: '/assets/theme1_02_cookie_camping.jpg',
    diffImage: '/assets/theme1_02_cookie_camping_diff.jpg',
    differences: [
      {
        leftX: 8.5, leftY: 12.0,
        rightX: 8.5, rightY: 12.0,
        radius: 7.5,
        description: '분홍 솜사탕 나무 위의 노란 별이 하늘색 별로 바뀌었어요!'
      },
      {
        leftX: 28.5, leftY: 91.0,
        rightX: 28.5, rightY: 91.0,
        radius: 8.0,
        description: '왼쪽 아래 분홍색 소용돌이 사탕이 민트색으로 변했어요!'
      },
      {
        leftX: 50.0, leftY: 61.5,
        rightX: 50.0, rightY: 61.5,
        radius: 8.0,
        description: '가운데 보라색 머리 요정의 옷이 노란색 원피스로 바뀌었어요!'
      },
      {
        leftX: 83.0, leftY: 63.0,
        rightX: 83.0, rightY: 63.0,
        radius: 9.0,
        description: '초콜릿 강 위 다리의 빨간 줄무늬가 초록색으로 변했어요!'
      },
      {
        leftX: 92.5, leftY: 25.5,
        rightX: 92.5, rightY: 25.5,
        radius: 7.5,
        description: '오른쪽 과자집 지붕 아래 쿠키 하트가 빨간색으로 바뀌었어요!'
      }
    ]
  },
  'teenieping_1_3': {
    theme: 'teenieping',
    themeName: '마카롱 티파티 🫖 (달콤한 마카롱 섬과 오후의 홍차)',
    bgGradient: 'from-pink-100 via-rose-50 to-purple-100',
    originalImage: '/assets/theme1_03_macaron_teaparty.jpg',
    diffImage: '/assets/theme1_03_macaron_teaparty_diff.jpg',
    differences: [
      {
        leftX: 26.0, leftY: 27.0,
        rightX: 26.0, rightY: 27.0,
        radius: 7.5,
        description: '위쪽 왼쪽 찻상 앞 갈색 머리 요정의 분홍색 드레스가 하늘색으로 바뀌었어요!'
      },
      {
        leftX: 59.0, leftY: 12.0,
        rightX: 59.0, rightY: 12.0,
        radius: 7.5,
        description: '위쪽 오른쪽에 둥실 떠서 차를 따르는 하얀 주전자가 연보라색으로 바뀌었어요!'
      },
      {
        leftX: 19.5, leftY: 43.0,
        rightX: 19.5, rightY: 43.0,
        radius: 7.5,
        description: '왼쪽 분홍 마카롱 위에 올라간 빨간 딸기가 노란 레몬 조각으로 바뀌었어요!'
      },
      {
        leftX: 46.5, leftY: 54.5,
        rightX: 46.5, rightY: 54.5,
        radius: 8.0,
        description: '한가운데 두 다리 사이의 보라색 마카롱이 시원한 민트 하늘색으로 바뀌었어요!'
      },
      {
        leftX: 60.0, leftY: 62.0,
        rightX: 60.0, rightY: 62.0,
        radius: 7.5,
        description: '아래쪽 노란 마카롱 위 주전자 요정의 하얀 주전자가 연보라색으로 바뀌었어요!'
      }
    ]
  },
  'teenieping_1_4': {
    theme: 'teenieping',
    themeName: '은하수 뱃놀이 🌙 (초승달 보트와 반짝이는 별빛 강)',
    bgGradient: 'from-indigo-100 via-purple-50 to-sky-100',
    originalImage: '/assets/theme1_04_milkyway_boating.jpg',
    diffImage: '/assets/theme1_04_milkyway_boating_diff.jpg',
    differences: [
      {
        leftX: 7.8, leftY: 8.5,
        rightX: 7.8, rightY: 8.5,
        radius: 7.5,
        description: '왼쪽 위 하늘의 초승달 색깔이 노란색에서 분홍색으로 변했어요!'
      },
      {
        leftX: 90.5, leftY: 9.5,
        rightX: 90.5, rightY: 9.5,
        radius: 8.5,
        description: '오른쪽 위 구름 위 성의 지붕 색깔이 파란색에서 빨간색으로 바뀌었어요!'
      },
      {
        leftX: 40.5, leftY: 40.5,
        rightX: 40.5, rightY: 40.5,
        radius: 8.5,
        description: '가운데에서 점프하는 돌고래 색깔이 하늘색에서 분홍색으로 변했어요!'
      },
      {
        leftX: 19.0, leftY: 93.5,
        rightX: 19.0, rightY: 93.5,
        radius: 7.5,
        description: '왼쪽 아래 물 위의 웃는 별 색깔이 노란색에서 초록색으로 바뀌었어요!'
      },
      {
        leftX: 87.5, leftY: 55.5,
        rightX: 87.5, rightY: 55.5,
        radius: 8.0,
        description: '오른쪽 아래 초승달 배에 매달린 반짝이는 별 등불이 사라졌어요!'
      }
    ]
  },
  'teenieping_1_5': {
    theme: 'teenieping',
    themeName: '무지개 미끄럼틀 🌈 (별가루 웅덩이 다이빙)',
    bgGradient: 'from-pink-100 via-sky-50 to-amber-100',
    originalImage: '/assets/theme1_05_rainbow_slide.jpg',
    diffImage: '/assets/theme1_05_rainbow_slide_diff.jpg',
    differences: [
      {
        leftX: 14.0, leftY: 7.5,
        rightX: 14.0, rightY: 7.5,
        radius: 8.0,
        description: '왼쪽 위 나무 옆에 매달려 있던 분홍 지붕 새집이 사라졌어요!'
      },
      {
        leftX: 46.5, leftY: 25.0,
        rightX: 46.5, rightY: 25.0,
        radius: 7.5,
        description: '보라색 성 지붕 옆의 무지개 별똥별이 사라졌어요!'
      },
      {
        leftX: 74.5, leftY: 51.5,
        rightX: 74.5, rightY: 51.5,
        radius: 8.0,
        description: '오른쪽 미끄럼틀을 타는 친구의 노란 오리 튜브가 민트색으로 바뀌었어요!'
      },
      {
        leftX: 33.0, leftY: 89.5,
        rightX: 33.0, rightY: 89.5,
        radius: 8.5,
        description: '아래쪽 수영장에 떠 있던 알록달록 풍선 다발이 사라졌어요!'
      },
      {
        leftX: 92.0, leftY: 77.0,
        rightX: 92.0, rightY: 77.0,
        radius: 8.0,
        description: '오른쪽 아래 다람쥐 밑에 있던 반짝이는 보물상자가 사라졌어요!'
      }
    ]
  },
  'teenieping_2_1': {
    theme: 'teenieping',
    themeName: '찻잔 목욕탕 🛁 (딸기향 보글보글 거품 목욕)',
    bgGradient: 'from-pink-100 via-rose-50 to-sky-100',
    originalImage: '/assets/theme1_06_teacup_bath.jpg',
    diffImage: '/assets/theme1_06_teacup_bath_diff.jpg',
    differences: [
      {
        leftX: 23.5, leftY: 30.0,
        rightX: 23.5, rightY: 30.0,
        radius: 7.0,
        description: '왼쪽 위 요정이 들고 있는 수건 색깔이 민트색으로 바뀌었어요!'
      },
      {
        leftX: 66.0, leftY: 38.0,
        rightX: 66.0, rightY: 38.0,
        radius: 6.8,
        description: '거품 목욕 중인 오른쪽 아기 오리가 하늘색으로 변했어요!'
      },
      {
        leftX: 52.0, leftY: 53.0,
        rightX: 52.0, rightY: 53.0,
        radius: 6.5,
        description: '찻잔 앞쪽 거품 위에 있던 딸기 조각 하나가 사라졌어요!'
      },
      {
        leftX: 39.0, leftY: 82.0,
        rightX: 39.0, rightY: 82.0,
        radius: 7.0,
        description: '조개껍질 접시 위의 비누가 노란색으로 바뀌었어요!'
      },
      {
        leftX: 77.0, leftY: 76.0,
        rightX: 77.0, rightY: 76.0,
        radius: 7.5,
        description: '오른쪽 아래 작은 병을 든 요정의 원피스가 보라색이 되었어요!'
      }
    ]
  },
  'teenieping_2_2': {
    theme: 'teenieping',
    themeName: '크리스탈 동굴 탐험 💎 (반짝이는 보석 동굴 탐험)',
    bgGradient: 'from-purple-100 via-indigo-50 to-pink-100',
    originalImage: '/assets/theme1_07_crystal_cave.jpg',
    diffImage: '/assets/theme1_07_crystal_cave_diff.jpg',
    differences: [
      {
        leftX: 11.0, leftY: 26.0,
        rightX: 11.0, rightY: 26.0,
        radius: 8.0,
        description: '왼쪽 위 사다리 앞에 초록색 아기 박쥐가 나타났어요!'
      },
      {
        leftX: 40.0, leftY: 27.0,
        rightX: 40.0, rightY: 27.0,
        radius: 8.0,
        description: '가운데 파란 수정이 황금빛 노란색으로 변했어요!'
      },
      {
        leftX: 73.0, leftY: 23.0,
        rightX: 73.0, rightY: 23.0,
        radius: 7.0,
        description: '보물상자 옆 요정의 탐험 모자가 분홍색으로 바뀌었어요!'
      },
      {
        leftX: 25.5, leftY: 56.0,
        rightX: 25.5, rightY: 56.0,
        radius: 7.0,
        description: '맨 앞 요정이 든 지팡이 랜턴 불빛이 하늘색으로 변했어요!'
      },
      {
        leftX: 56.0, leftY: 91.0,
        rightX: 56.0, rightY: 91.0,
        radius: 7.5,
        description: '아래쪽 물 위의 작은 수정 섬이 사라지고 물결만 남았어요!'
      }
    ]
  },
  'teenieping_2_3': {
    theme: 'teenieping',
    themeName: '해바라기 미로 정원 🌻 (커다란 해바라기 속 숨바꼭질)',
    bgGradient: 'from-amber-100 via-yellow-50 to-lime-100',
    originalImage: '/assets/theme1_08_sunflower_maze.jpg',
    diffImage: '/assets/theme1_08_sunflower_maze_diff.jpg',
    differences: [
      {
        leftX: 7.5, leftY: 47.0,
        rightX: 7.5, rightY: 47.0,
        radius: 7.5,
        description: '왼쪽 해바라기 줄기 뒤 요정의 원피스 색깔이 분홍색에서 하늘색으로 바뀌었어요!'
      },
      {
        leftX: 44.0, leftY: 47.5,
        rightX: 44.0, rightY: 47.5,
        radius: 7.0,
        description: '가운데 돌길 옆 풀숲에 꽂혀 있던 무지개 깃발이 사라졌어요!'
      },
      {
        leftX: 90.0, leftY: 38.0,
        rightX: 90.0, rightY: 38.0,
        radius: 7.0,
        description: '오른쪽 위 나무집 아래에 매달려 있던 노란 랜턴이 사라졌어요!'
      },
      {
        leftX: 27.0, leftY: 91.0,
        rightX: 27.0, rightY: 91.0,
        radius: 8.5,
        description: '왼쪽 아래 그루터기 위 물뿌리개가 금색에서 빨간색으로 바뀌었어요!'
      },
      {
        leftX: 93.8, leftY: 91.5,
        rightX: 93.8, rightY: 91.5,
        radius: 7.0,
        description: '오른쪽 아래 초록 잎사귀 위에 있던 빨간 무당벌레가 사라졌어요!'
      }
    ]
  },
  'teenieping_2_4': {
    theme: 'teenieping',
    themeName: '민들레 비행 🌬️ (민들레 홀씨 열기구 하늘 여행)',
    bgGradient: 'from-sky-100 via-teal-50 to-amber-100',
    originalImage: '/assets/theme1_09_dandelion_flight.jpg',
    diffImage: '/assets/theme1_09_dandelion_flight_diff.jpg',
    differences: [
      {
        leftX: 22.0, leftY: 18.5,
        rightX: 22.0, rightY: 18.5,
        radius: 7.0,
        description: '왼쪽 위 구름 위 돛단배의 돛 색깔이 흰색에서 빨간색으로 바뀌었어요!'
      },
      {
        leftX: 84.3, leftY: 8.2,
        rightX: 84.3, rightY: 8.2,
        radius: 7.0,
        description: '오른쪽 위 등대의 빨간 줄무늬와 지붕이 하늘색으로 바뀌었어요!'
      },
      {
        leftX: 75.5, leftY: 42.0,
        rightX: 75.5, rightY: 42.0,
        radius: 8.0,
        description: '오른쪽 하늘을 날던 알록달록한 마름모 연이 사라졌어요!'
      },
      {
        leftX: 23.0, leftY: 74.0,
        rightX: 23.0, rightY: 74.0,
        radius: 7.5,
        description: '왼쪽 아래 큰 나뭇잎 위에 앉은 요정의 초록색 모자와 원피스가 분홍색으로 바뀌었어요!'
      },
      {
        leftX: 82.5, leftY: 80.5,
        rightX: 82.5, rightY: 80.5,
        radius: 7.0,
        description: '오른쪽 아래 민들레 열기구를 탄 요정의 목도리가 빨간색에서 보라색으로 바뀌었어요!'
      }
    ]
  },
  'teenieping_2_5': {
    theme: 'teenieping',
    themeName: '초승달 낚시터 🌙 (밤하늘 반짝이는 별조각 낚시)',
    bgGradient: 'from-indigo-100 via-purple-50 to-amber-100',
    originalImage: '/assets/theme1_10_crescent_fishing.jpg',
    diffImage: '/assets/theme1_10_crescent_fishing_diff.jpg',
    differences: [
      {
        leftX: 9.0, leftY: 17.0,
        rightX: 9.0, rightY: 17.0,
        radius: 7.5,
        description: '왼쪽 위 밤하늘의 소용돌이 은하가 사라졌어요!'
      },
      {
        leftX: 31.5, leftY: 17.5,
        rightX: 31.5, rightY: 17.5,
        radius: 7.0,
        description: '맨 위 요정의 보라색 털모자가 민트색으로 바뀌었어요!'
      },
      {
        leftX: 14.0, leftY: 83.5,
        rightX: 14.0, rightY: 83.5,
        radius: 7.5,
        description: '왼쪽 아래 낚싯줄에 걸린 노란 별이 반짝이는 하늘색 별이 되었어요!'
      },
      {
        leftX: 58.0, leftY: 57.5,
        rightX: 58.0, rightY: 57.5,
        radius: 7.0,
        description: '가운데 별이 담긴 은색 양동이가 주황색 양동이로 바뀌었어요!'
      },
      {
        leftX: 91.0, leftY: 20.0,
        rightX: 91.0, rightY: 20.0,
        radius: 7.0,
        description: '오른쪽 위 큰 부엉이의 파란 수면 모자가 빨간색으로 바뀌었어요!'
      }
    ]
  },
  'teenieping_3_1': {
    theme: 'teenieping',
    themeName: '마법의 빵집 🥐 (갓 구운 폭신한 식빵 침대)',
    bgGradient: 'from-amber-100 via-orange-50 to-rose-100',
    originalImage: '/assets/theme1_11_magic_bakery.jpg',
    diffImage: '/assets/theme1_11_magic_bakery_diff.jpg',
    differences: [
      {
        leftX: 7.0, leftY: 9.0,
        rightX: 7.0, rightY: 9.0,
        radius: 6.5,
        description: '왼쪽 위 선반에 꽂힌 초록색 책이 노란색으로 바뀌었어요!'
      },
      {
        leftX: 33.5, leftY: 54.5,
        rightX: 33.5, rightY: 54.5,
        radius: 6.5,
        description: '화덕 앞 요정의 파란 체크 원피스가 빨간 체크 원피스로 바뀌었어요!'
      },
      {
        leftX: 8.5, leftY: 88.5,
        rightX: 8.5, rightY: 88.5,
        radius: 6.5,
        description: '왼쪽 아래 빵 상자의 빨간 체크 보자기가 파란 체크 보자기로 바뀌었어요!'
      },
      {
        leftX: 68.0, leftY: 35.5,
        rightX: 68.0, rightY: 35.5,
        radius: 6.0,
        description: '거대한 식빵 위에 올라가 있던 빨간 딸기가 사라졌어요!'
      },
      {
        leftX: 76.0, leftY: 68.0,
        rightX: 76.0, rightY: 68.0,
        radius: 6.5,
        description: '노란 요정 아래의 분홍 생크림 케이크가 민트빛 하늘색으로 바뀌었어요!'
      }
    ]
  },
  'teenieping_3_2': {
    theme: 'teenieping',
    themeName: '바닷속 진주 궁전 🧜‍♀️ (조개껍데기 침대와 산호초 마을)',
    bgGradient: 'from-cyan-100 via-sky-50 to-purple-100',
    originalImage: '/assets/theme1_12_underwater_palace.jpg',
    diffImage: '/assets/theme1_12_underwater_palace_diff.jpg',
    differences: [
      {
        leftX: 31.2, leftY: 11.5,
        rightX: 31.2, rightY: 11.5,
        radius: 6.5,
        description: '왼쪽 위 바닷속을 헤엄치던 파란 물고기가 사라졌어요!'
      },
      {
        leftX: 90.0, leftY: 25.8,
        rightX: 90.0, rightY: 25.8,
        radius: 7.0,
        description: '오른쪽 위 인어 요정의 보라색 꼬리가 초록색 꼬리로 바뀌었어요!'
      },
      {
        leftX: 55.8, leftY: 48.5,
        rightX: 55.8, rightY: 48.5,
        radius: 6.0,
        description: '조개 침대 위의 노란 불가사리 쿠션이 하늘색으로 바뀌었어요!'
      },
      {
        leftX: 16.0, leftY: 69.8,
        rightX: 16.0, rightY: 69.8,
        radius: 6.8,
        description: '왼쪽 아래 인어 요정의 보라색 머리카락이 노란 금발로 바뀌었어요!'
      },
      {
        leftX: 85.2, leftY: 81.5,
        rightX: 85.2, rightY: 81.5,
        radius: 6.5,
        description: '해마 마구간 울타리 안에 있던 파란 해마 한 마리가 사라졌어요!'
      }
    ]
  },
  'teenieping_3_3': {
    theme: 'teenieping',
    themeName: '토마토 농장 수확 🍅 (방울토마토 수레 영차영차)',
    bgGradient: 'from-rose-100 via-amber-50 to-lime-100',
    originalImage: '/assets/theme1_13_tomato_harvest.jpg',
    diffImage: '/assets/theme1_13_tomato_harvest_diff.jpg',
    differences: [
      {
        leftX: 6.5, leftY: 34.0,
        rightX: 6.5, rightY: 34.0,
        radius: 7.5,
        description: '왼쪽 덩굴의 노란 토마토가 빨간색으로 변했어요!'
      },
      {
        leftX: 56.5, leftY: 39.5,
        rightX: 56.5, rightY: 39.5,
        radius: 6.0,
        description: '가운데 팻말 아래 있던 은색 물뿌리개가 사라졌어요!'
      },
      {
        leftX: 94.5, leftY: 50.5,
        rightX: 94.5, rightY: 50.5,
        radius: 6.0,
        description: '오른쪽 정원 팻말 위에 앉아 있던 무당벌레가 사라졌어요!'
      },
      {
        leftX: 11.0, leftY: 89.5,
        rightX: 11.0, rightY: 89.5,
        radius: 6.0,
        description: '왼쪽 아래 완두콩 씨앗 봉투 옆 작은 달팽이가 사라졌어요!'
      },
      {
        leftX: 77.5, leftY: 79.0,
        rightX: 77.5, rightY: 79.0,
        radius: 7.0,
        description: '오른쪽 아래 빨간 손수레가 하늘색으로 바뀌었어요!'
      }
    ]
  },
  'teenieping_3_4': {
    theme: 'teenieping',
    themeName: '숲속 음악회 🎻 (나뭇잎 바이올린과 도토리 북)',
    bgGradient: 'from-emerald-100 via-lime-50 to-amber-100',
    originalImage: '/assets/theme1_14_forest_concert.jpg',
    diffImage: '/assets/theme1_14_forest_concert_diff.jpg',
    differences: [
      {
        leftX: 88.0, leftY: 9.0,
        rightX: 88.0, rightY: 9.0,
        radius: 6.0,
        description: '오른쪽 위 나무 기둥에 걸린 열쇠가 사라졌어요!'
      },
      {
        leftX: 33.5, leftY: 47.0,
        rightX: 33.5, rightY: 47.0,
        radius: 7.5,
        description: '바이올린을 켜는 요정의 분홍색 드레스가 하늘색으로 바뀌었어요!'
      },
      {
        leftX: 74.0, leftY: 31.5,
        rightX: 74.0, rightY: 31.5,
        radius: 6.0,
        description: '나팔을 부는 요정의 파란 꽃 모자가 빨간색으로 바뀌었어요!'
      },
      {
        leftX: 15.5, leftY: 79.0,
        rightX: 15.5, rightY: 79.0,
        radius: 6.0,
        description: '다람쥐 버섯 앞 풀밭에 떨어진 황금 열쇠가 사라졌어요!'
      },
      {
        leftX: 89.0, leftY: 71.5,
        rightX: 89.0, rightY: 71.5,
        radius: 6.0,
        description: '부엉이 옆 풀밭에 놓인 작은 랜턴이 사라졌어요!'
      }
    ]
  },
  'teenieping_3_5': {
    theme: 'teenieping',
    themeName: '우주 정거장 🚀 (장난감 로켓과 사탕 행성 여행)',
    bgGradient: 'from-indigo-100 via-purple-50 to-pink-100',
    originalImage: '/assets/theme1_15_space_station.jpg',
    diffImage: '/assets/theme1_15_space_station_diff.jpg',
    differences: [
      {
        leftX: 32.3, leftY: 8.8,
        rightX: 32.3, rightY: 8.8,
        radius: 6.0,
        description: '위쪽 줄무늬 사탕 행성의 색깔이 빨간색에서 하늘색으로 바뀌었어요!'
      },
      {
        leftX: 84.8, leftY: 19.5,
        rightX: 84.8, rightY: 19.5,
        radius: 7.5,
        description: '오른쪽 위 장난감 로켓이 빨간색에서 노란색 로켓으로 바뀌었어요!'
      },
      {
        leftX: 35.5, leftY: 51.2,
        rightX: 35.5, rightY: 51.2,
        radius: 6.5,
        description: '우주정거장 왼쪽 아래 모듈 위의 찻잔 색깔이 하얀색에서 분홍색으로 바뀌었어요!'
      },
      {
        leftX: 10.2, leftY: 74.8,
        rightX: 10.2, rightY: 74.8,
        radius: 6.0,
        description: '왼쪽 아래 공구함 뚜껑 안쪽의 노란 별이 빨간 하트로 바뀌었어요!'
      },
      {
        leftX: 73.2, leftY: 74.5,
        rightX: 73.2, rightY: 74.5,
        radius: 6.0,
        description: '오른쪽 아래 쿠키 행성 옆에 떠 있던 보라색 책이 사라졌어요!'
      }
    ]
  },
  'teenieping_4_1': {
    theme: 'teenieping',
    themeName: '단풍잎 서핑 🍁 (가을 계곡의 신나는 단풍잎 타기)',
    bgGradient: 'from-orange-100 via-amber-50 to-rose-100',
    originalImage: '/assets/theme1_16_maple_surfing.jpg',
    diffImage: '/assets/theme1_16_maple_surfing_diff.jpg',
    differences: [
      {
        leftX: 93.5, leftY: 16.5,
        rightX: 93.5, rightY: 16.5,
        radius: 6.5,
        description: '오른쪽 위 나뭇가지 위에 앉아 있던 갈색 부엉이가 사라졌어요!'
      },
      {
        leftX: 16.0, leftY: 51.0,
        rightX: 16.0, rightY: 51.0,
        radius: 7.5,
        description: '왼쪽 숲속 응원 요정의 주황색 응원 폼폼이 하늘색으로 바뀌었어요!'
      },
      {
        leftX: 60.0, leftY: 58.0,
        rightX: 60.0, rightY: 58.0,
        radius: 7.0,
        description: '가운데 오른쪽 주황색 잠수복 요정의 노란 나뭇잎 서핑보드가 초록색으로 변했어요!'
      },
      {
        leftX: 26.5, leftY: 80.5,
        rightX: 26.5, rightY: 80.5,
        radius: 6.5,
        description: '왼쪽 아래 모닥불 옆 보라색 옷을 입은 요정의 옷이 빨간색으로 바뀌었어요!'
      },
      {
        leftX: 89.0, leftY: 74.5,
        rightX: 89.0, rightY: 74.5,
        radius: 6.0,
        description: '오른쪽 아래 간식 가판대 밑에 있던 빨간 점박이 버섯이 사라졌어요!'
      }
    ]
  },
  'teenieping_4_2': {
    theme: 'teenieping',
    themeName: '눈꽃 요새 ❄️ (각설탕 성벽과 신나는 눈싸움)',
    bgGradient: 'from-sky-100 via-blue-50 to-indigo-100',
    originalImage: '/assets/theme1_17_snow_fortress.jpg',
    diffImage: '/assets/theme1_17_snow_fortress_diff.jpg',
    differences: [
      {
        leftX: 88.0, leftY: 16.5,
        rightX: 88.0, rightY: 16.5,
        radius: 6.5,
        description: '오른쪽 위 지붕에서 스키를 타는 요정의 코트 색깔이 보라색에서 빨간색으로 바뀌었어요!'
      },
      {
        leftX: 25.5, leftY: 28.0,
        rightX: 25.5, rightY: 28.0,
        radius: 6.0,
        description: '왼쪽 눈사람이 쓰고 있던 갈색 양동이 모자가 빨간색 방울 모자로 바뀌었어요!'
      },
      {
        leftX: 70.5, leftY: 34.0,
        rightX: 70.5, rightY: 34.0,
        radius: 6.5,
        description: '성벽 앞쪽 오른쪽 지팡이 사탕 기둥의 줄무늬가 빨간색에서 초록색으로 바뀌었어요!'
      },
      {
        leftX: 46.5, leftY: 88.5,
        rightX: 46.5, rightY: 88.5,
        radius: 6.5,
        description: '아래쪽 가운데 코코아 컵의 색깔이 보라색에서 노란색으로 바뀌었어요!'
      },
      {
        leftX: 78.5, leftY: 94.5,
        rightX: 78.5, rightY: 94.5,
        radius: 6.0,
        description: '오른쪽 아래 눈 썰매 옆 눈밭에 떨어져 있던 보라색 사탕이 사라졌어요!'
      }
    ]
  },
  'teenieping_4_3': {
    theme: 'teenieping',
    themeName: '마법 물약 교실 🧪 (반짝이는 플라스크 연금술 수업)',
    bgGradient: 'from-purple-100 via-fuchsia-50 to-indigo-100',
    originalImage: '/assets/theme1_18_potion_classroom.jpg',
    diffImage: '/assets/theme1_18_potion_classroom_diff.jpg',
    differences: [
      {
        leftX: 17.5, leftY: 19.5,
        rightX: 17.5, rightY: 19.5,
        radius: 6.5,
        description: '왼쪽 위 선반의 청록색 반짝이 병이 황금빛 노란색으로 바뀌었어요!'
      },
      {
        leftX: 77.5, leftY: 43.0,
        rightX: 77.5, rightY: 43.0,
        radius: 6.5,
        description: '오른쪽 황금 가마솥 안의 보라색 물약이 형광 연두색으로 변했어요!'
      },
      {
        leftX: 30.5, leftY: 92.5,
        rightX: 30.5, rightY: 92.5,
        radius: 7.0,
        description: '왼쪽 아래 책상 위의 보라색 마법책이 빨간색 마법책으로 바뀌었어요!'
      },
      {
        leftX: 55.0, leftY: 85.5,
        rightX: 55.0, rightY: 85.5,
        radius: 6.0,
        description: '가운데 탁자 아래 양탄자 위에 앉아 있던 작은 초록 개구리가 사라졌어요!'
      },
      {
        leftX: 55.0, leftY: 21.0,
        rightX: 55.0, rightY: 21.0,
        radius: 6.0,
        description: '큰 플라스크 위 오른쪽에 떠 있던 보라색 별 거품이 사라졌어요!'
      }
    ]
  },
  'teenieping_4_4': {
    theme: 'teenieping',
    themeName: '버섯 하우스 마을 🍄 (반딧불이가 날아다니는 밤)',
    bgGradient: 'from-indigo-100 via-purple-50 to-emerald-100',
    originalImage: '/assets/theme1_19_mushroom_village.jpg',
    diffImage: '/assets/theme1_19_mushroom_village_diff.jpg',
    differences: [
      {
        leftX: 19.0, leftY: 12.0,
        rightX: 19.0, rightY: 12.0,
        radius: 6.5,
        description: '왼쪽 위 나무에 매달린 큰 노란 별이 사라졌어요!'
      },
      {
        leftX: 8.0, leftY: 90.5,
        rightX: 8.0, rightY: 90.5,
        radius: 6.0,
        description: '왼쪽 아래 네잎클로버 위 오른쪽 무당벌레가 사라졌어요!'
      },
      {
        leftX: 45.2, leftY: 88.5,
        rightX: 45.2, rightY: 88.5,
        radius: 6.5,
        description: '아래쪽 가운데 작은 버섯의 보라색 갓이 노란색으로 바뀌었어요!'
      },
      {
        leftX: 63.0, leftY: 52.0,
        rightX: 63.0, rightY: 52.0,
        radius: 6.5,
        description: '보라색 버섯집의 청록색 문이 빨간색으로 바뀌었어요!'
      },
      {
        leftX: 89.0, leftY: 57.0,
        rightX: 89.0, rightY: 57.0,
        radius: 6.0,
        description: '오른쪽 개울 연잎 위의 분홍 연꽃이 사라졌어요!'
      }
    ]
  },
  'teenieping_4_5': {
    theme: 'teenieping',
    themeName: '장난감 기차 여행 🚂 (블록 다리를 건너는 기차)',
    bgGradient: 'from-sky-100 via-amber-50 to-rose-100',
    originalImage: '/assets/theme1_20_toy_train.jpg',
    diffImage: '/assets/theme1_20_toy_train_diff.jpg',
    differences: [
      {
        leftX: 10.5, leftY: 6.5,
        rightX: 10.5, rightY: 6.5,
        radius: 6.5,
        description: '왼쪽 위 창가 선반 위 작은 로봇 색깔이 파란색에서 빨간색으로 바뀌었어요!'
      },
      {
        leftX: 18.5, leftY: 54.5,
        rightX: 18.5, rightY: 54.5,
        radius: 6.5,
        description: '왼쪽 나무 성 가운데 뾰족한 탑 지붕이 초록색에서 보라색으로 바뀌었어요!'
      },
      {
        leftX: 50.5, leftY: 58.0,
        rightX: 50.5, rightY: 58.0,
        radius: 6.5,
        description: '가운데 블록 다리 아치 아래 매달려 있던 황금 종이 사라졌어요!'
      },
      {
        leftX: 91.0, leftY: 21.5,
        rightX: 91.0, rightY: 21.5,
        radius: 6.5,
        description: '오른쪽 위 책장 위 작은 아기 공룡 장난감 모습이 달라졌어요!'
      },
      {
        leftX: 63.5, leftY: 76.0,
        rightX: 63.5, rightY: 76.0,
        radius: 7.0,
        description: '아래쪽 기차역 지붕 색깔이 빨간색에서 파란색으로 바뀌었어요!'
      }
    ]
  },
  'teenieping_5_1': {
    theme: 'teenieping',
    themeName: '팝콘 화산 🍿 (톡톡 튀어나오는 고소한 팝콘 마을)',
    bgGradient: 'from-amber-100 via-yellow-50 to-orange-100',
    originalImage: '/assets/theme1_21_popcorn_volcano.jpg',
    diffImage: '/assets/theme1_21_popcorn_volcano_diff.jpg',
    differences: [
      {
        leftX: 16.0, leftY: 15.0,
        rightX: 16.0, rightY: 15.0,
        radius: 5.5,
        description: '분홍색 솜사탕 장식이 주황색으로 바뀌었어요!'
      },
      {
        leftX: 89.5, leftY: 14.5,
        rightX: 89.5, rightY: 14.5,
        radius: 5.5,
        description: '오른쪽 하늘의 빨간 깃발이 파란색으로 바뀌었어요!'
      },
      {
        leftX: 34.0, leftY: 49.0,
        rightX: 34.0, rightY: 49.0,
        radius: 5.5,
        description: '물레방아 위 요정의 노란 옷이 보라색으로 바뀌었어요!'
      },
      {
        leftX: 20.0, leftY: 92.0,
        rightX: 20.0, rightY: 92.0,
        radius: 5.5,
        description: '바닥을 청소하는 요정의 빨간 옷이 초록색으로 바뀌었어요!'
      },
      {
        leftX: 84.5, leftY: 73.0,
        rightX: 84.5, rightY: 73.0,
        radius: 6.5,
        description: '오른쪽 아래 과자 가게 지붕이 하늘색에서 분홍색으로 바뀌었어요!'
      }
    ]
  },
  'teenieping_5_2': {
    theme: 'teenieping',
    themeName: '크리스마스 트리하우스 🎄 (트리 오너먼트 겨울 아지트)',
    bgGradient: 'from-rose-100 via-emerald-50 to-amber-100',
    originalImage: '/assets/theme1_22_christmas_treehouse.jpg',
    diffImage: '/assets/theme1_22_christmas_treehouse_diff.jpg',
    differences: [
      {
        leftX: 14.5, leftY: 18.0,
        rightX: 14.5, rightY: 18.0,
        radius: 5.5,
        description: '왼쪽 위 나무에 매달린 초록색 장식 방울이 하늘색으로 변했어요!'
      },
      {
        leftX: 18.0, leftY: 70.0,
        rightX: 18.0, rightY: 70.0,
        radius: 5.5,
        description: '왼쪽 아래 작업실 요정의 빨간 산타 모자가 초록색으로 바뀌었어요!'
      },
      {
        leftX: 54.5, leftY: 50.5,
        rightX: 54.5, rightY: 50.5,
        radius: 6.0,
        description: '중앙 나선형 계단 앞 빨간 카펫 위의 진저브레드 쿠키가 사라졌어요!'
      },
      {
        leftX: 93.5, leftY: 8.5,
        rightX: 93.5, rightY: 8.5,
        radius: 6.0,
        description: '오른쪽 위 새집의 빨간 지붕이 파란색으로 바뀌었어요!'
      },
      {
        leftX: 93.5, leftY: 89.5,
        rightX: 93.5, rightY: 89.5,
        radius: 5.5,
        description: '오른쪽 아래 데크 위 초록색 선물 상자가 보라색으로 변했어요!'
      }
    ]
  },
  'teenieping_5_3': {
    theme: 'teenieping',
    themeName: '거대 피자 놀이터 🍕 (페퍼로니 트램펄린과 치즈 미끄럼틀)',
    bgGradient: 'from-amber-100 via-rose-50 to-orange-100',
    originalImage: '/assets/theme1_23_pizza_playground.jpg',
    diffImage: '/assets/theme1_23_pizza_playground_diff.jpg',
    differences: [
      {
        leftX: 24.0, leftY: 5.5,
        rightX: 24.0, rightY: 5.5,
        radius: 5.5,
        description: '왼쪽 위 밤하늘에 떠 있던 별 모양 페퍼로니가 사라졌어요!'
      },
      {
        leftX: 76.5, leftY: 37.0,
        rightX: 76.5, rightY: 37.0,
        radius: 6.0,
        description: '오른쪽 타이어 그네 사이 요정의 분홍 치마가 하늘색으로 바뀌었어요!'
      },
      {
        leftX: 47.5, leftY: 61.5,
        rightX: 47.5, rightY: 61.5,
        radius: 5.5,
        description: '가운데 피자 치즈 위에 있던 초록 피망 조각이 없어졌어요!'
      },
      {
        leftX: 7.0, leftY: 59.5,
        rightX: 7.0, rightY: 59.5,
        radius: 5.8,
        description: '왼쪽 치즈 통 옆 빨간 피망 고리가 초록색으로 바뀌었어요!'
      },
      {
        leftX: 80.5, leftY: 71.5,
        rightX: 80.5, rightY: 71.5,
        radius: 5.5,
        description: '오른쪽 아래 피크닉 테이블 요정의 파란 헬멧이 노란색으로 바뀌었어요!'
      }
    ]
  },
  'teenieping_5_4': {
    theme: 'teenieping',
    themeName: '은빛 얼음 호수 ⛸️ (핑크빛 시럽 얼음 스케이트)',
    bgGradient: 'from-pink-100 via-sky-50 to-indigo-100',
    originalImage: '/assets/theme1_24_silver_ice_lake.jpg',
    diffImage: '/assets/theme1_24_silver_ice_lake_diff.jpg',
    differences: [
      {
        leftX: 17.0, leftY: 26.5,
        rightX: 17.0, rightY: 26.5,
        radius: 5.5,
        description: '왼쪽 진저브레드 집 지붕 위의 다람쥐가 사라졌어요!'
      },
      {
        leftX: 91.0, leftY: 37.5,
        rightX: 91.0, rightY: 37.5,
        radius: 6.0,
        description: '오른쪽 와플 가게 지붕 위 털모자와 목도리가 초록색으로 바뀌었어요!'
      },
      {
        leftX: 62.5, leftY: 65.0,
        rightX: 62.5, rightY: 65.0,
        radius: 6.0,
        description: '얼음 위에서 혼자 스케이트를 타는 작은 요정의 드레스가 노란색으로 바뀌었어요!'
      },
      {
        leftX: 19.3, leftY: 94.5,
        rightX: 19.3, rightY: 94.5,
        radius: 5.5,
        description: '왼쪽 아래 울타리에 걸린 분홍색 초롱이 민트빛 파란색으로 바뀌었어요!'
      },
      {
        leftX: 77.0, leftY: 87.5,
        rightX: 77.0, rightY: 87.5,
        radius: 5.5,
        description: '오른쪽 아래 눈밭에 앉아 있던 작은 파랑새가 사라졌어요!'
      }
    ]
  },
  'teenieping_5_5': {
    theme: 'teenieping',
    themeName: '우산 속 피난처 ☂️ (버섯우산 아래 따뜻한 코코아)',
    bgGradient: 'from-sky-100 via-teal-50 to-amber-100',
    originalImage: '/assets/theme1_25_umbrella_shelter.jpg',
    diffImage: '/assets/theme1_25_umbrella_shelter_diff.jpg',
    differences: [
      {
        leftX: 21.5, leftY: 64.5,
        rightX: 21.5, rightY: 64.5,
        radius: 6.0,
        description: '옷걸이 아래 빨간 장화가 파란색 장화로 바뀌었어요!'
      },
      {
        leftX: 33.0, leftY: 46.5,
        rightX: 33.0, rightY: 46.5,
        radius: 6.0,
        description: '옷걸이에 걸린 분홍 양말이 초록색 양말로 바뀌었어요!'
      },
      {
        leftX: 55.5, leftY: 60.5,
        rightX: 55.5, rightY: 60.5,
        radius: 5.5,
        description: '초록 개구리의 주황색 나비넥타이가 보라색으로 바뀌었어요!'
      },
      {
        leftX: 76.0, leftY: 17.5,
        rightX: 76.0, rightY: 17.5,
        radius: 6.0,
        description: '커다란 빨간 버섯 갓 오른쪽 위의 하얀 반점이 하나 사라졌어요!'
      },
      {
        leftX: 77.5, leftY: 87.5,
        rightX: 77.5, rightY: 87.5,
        radius: 6.0,
        description: '오른쪽 나무 벤치 아래 이끼 위에 있던 작은 달팽이가 사라졌어요!'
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
export function generatePuzzle(stage: number, round: number, theme: GameTheme = 'teenieping', mode: PlayMode = 'color'): PuzzleData {
  // 이 라운드의 짝 그림이 있으면 그것을 먼저 쓴다
  const pair = findPairPuzzle(theme, stage, round, mode);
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
