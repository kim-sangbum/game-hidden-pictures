import { CharacterItem } from '../types';

// ==========================================
// 1. CATCH! TEENIEPING (60 Characters)
// Image size: 736 x 737
// ==========================================

const TEENIEPING_NAMES_Q1 = [ // Top-Left
  ['나르핑', '무셔핑', '투투핑', '차캐핑', '떠벌핑'],
  ['다조핑', '화나핑', '시러핑', '바네핑', '덜덜핑'],
  ['그림핑', '무거핑', '꺼끌핑', '씽씽핑', '베베핑']
];

const TEENIEPING_NAMES_Q2 = [ // Top-Right
  ['코자핑', '딱풀핑', '모아핑', '토이핑', '또까핑'],
  ['플라핑', '노라핑', '노리핑', '아휴핑', '똑똑핑'],
  ['꽁꽁핑', '찌릿핑', '홀로핑', '앙대핑', '악동핑']
];

const TEENIEPING_NAMES_Q3 = [ // Bottom-Left
  ['주네핑', '뚝딱핑', '발레핑', '원더핑', '가면핑'],
  ['다해핑', '플로라하츄핑', '꾸래핑', '나나핑', '솔찌핑'],
  ['행운핑', '빨리핑', '얌얌핑', '뜨거핑', '삐뽀핑']
];

const TEENIEPING_NAMES_Q4 = [ // Bottom-Right
  ['말랑핑', '새콤핑', '달콤핑', '캔디핑', '머랭핑'],
  ['샌드핑', '또너핑', '와플핑', '롤리핑', '마카핑'],
  ['핫케핑', '커핑', '머핑', '요거핑', '눈꽃핑']
];

function generateQuadrantCharacters(
  names: string[][],
  startX: number,
  startY: number,
  cellW: number,
  cellH: number,
  prefix: string
): CharacterItem[] {
  const result: CharacterItem[] = [];
  names.forEach((row, r) => {
    row.forEach((name, c) => {
      const x = startX + c * cellW;
      const y = startY + r * cellH;

      // Calculate backgroundPosition for CSS background
      // Rendered box is typically 75px wide x 90px tall
      result.push({
        id: `${prefix}_${r}_${c}`,
        name,
        theme: 'teenieping',
        spriteType: 'image_grid',
        spriteSheet: '/assets/teenieping_sprites.jpg',
        cropStyle: {
          backgroundPosition: `-${x}px -${y}px`,
          backgroundSize: '736px 737px'
        }
      });
    });
  });
  return result;
}

export const TEENIEPING_CHARACTERS: CharacterItem[] = [
  ...generateQuadrantCharacters(TEENIEPING_NAMES_Q1, 18, 18, 67.4, 112, 'tp_q1'),
  ...generateQuadrantCharacters(TEENIEPING_NAMES_Q2, 384, 18, 67.4, 112, 'tp_q2'),
  ...generateQuadrantCharacters(TEENIEPING_NAMES_Q3, 18, 384, 67.4, 112, 'tp_q3'),
  ...generateQuadrantCharacters(TEENIEPING_NAMES_Q4, 384, 384, 67.4, 112, 'tp_q4'),
];

// ==========================================
// 2. KOREAN GREAT FIGURES (한국을 빛낸 100명의 위인들)
// Image size: 447 x 447
// ==========================================

const HERO_NAMES = [
  // Row 0: 고조선 ~ 삼국 초기
  '단군 할아버지', '동명왕 주몽', '온조왕', '광개토대왕', '이사부 장군',
  '백결 선생', '의자왕', '계백 장군', '관창', '김유신 장군',
  // Row 1: 삼국 통일 ~ 고려
  '문무왕', '원효대사', '혜초', '장보고', '대조영',
  '강감찬 장군', '서희', '정중부', '최무선', '김부식',
  // Row 2: 고려 말 ~ 조선 초기
  '일연', '최영 장군', '이성계', '태종 이방원', '정몽주',
  '문익점', '이종무', '세종대왕', '신숙주', '한명회',
  // Row 3: 조선 중기 ~ 근현대
  '율곡 이이', '퇴계 이황', '신사임당', '허균', '충무공 이순신',
  '권율 장군', '곽재우', '암행어사 박문수', '김정호', '유관순 열사'
];

export const HERO_CHARACTERS: CharacterItem[] = HERO_NAMES.map((name, index) => {
  const r = Math.floor(index / 10);
  const c = index % 10;
  const cellW = 44.7;
  const cellH = 64;
  const x = c * cellW;
  const y = 14 + r * cellH;

  return {
    id: `hero_${index}`,
    name,
    theme: 'heroes',
    spriteType: 'image_grid',
    spriteSheet: '/assets/heroes_sprites.jpg',
    cropStyle: {
      backgroundPosition: `-${x}px -${y}px`,
      backgroundSize: '447px 447px'
    }
  };
});

// ==========================================
// 3. CUTE ANIMALS & DESSERTS (SVG Vector)
// ==========================================

export const CUTE_ANIMAL_CHARACTERS: CharacterItem[] = [
  { id: 'ca_bear', name: '아기곰 뽀뽀', theme: 'cute_animals', spriteType: 'svg_vector', svgName: 'bear', color: '#f59e0b', altColor: '#ec4899' },
  { id: 'ca_bunny', name: '토끼 토토', theme: 'cute_animals', spriteType: 'svg_vector', svgName: 'bunny', color: '#f472b6', altColor: '#38bdf8' },
  { id: 'ca_cat', name: '야옹이 나비', theme: 'cute_animals', spriteType: 'svg_vector', svgName: 'cat', color: '#f97316', altColor: '#10b981' },
  { id: 'ca_puppy', name: '멍멍이 뭉치', theme: 'cute_animals', spriteType: 'svg_vector', svgName: 'puppy', color: '#d97706', altColor: '#8b5cf6' },
  { id: 'ca_cupcake', name: '딸기 컵케이크', theme: 'cute_animals', spriteType: 'svg_vector', svgName: 'cupcake', color: '#f43f5e', altColor: '#fbbf24' },
  { id: 'ca_icecream', name: '무지개 아이스크림', theme: 'cute_animals', spriteType: 'svg_vector', svgName: 'icecream', color: '#38bdf8', altColor: '#f472b6' },
  { id: 'ca_star', name: '반짝별 스타', theme: 'cute_animals', spriteType: 'svg_vector', svgName: 'star', color: '#facc15', altColor: '#c084fc' },
  { id: 'ca_car', name: '붕붕이 자동차', theme: 'cute_animals', spriteType: 'svg_vector', svgName: 'car', color: '#ef4444', altColor: '#06b6d4' },
  { id: 'ca_flower', name: '예쁜 꽃송이', theme: 'cute_animals', spriteType: 'svg_vector', svgName: 'flower', color: '#ec4899', altColor: '#f59e0b' },
  { id: 'ca_balloon', name: '하늘 풍선', theme: 'cute_animals', spriteType: 'svg_vector', svgName: 'balloon', color: '#06b6d4', altColor: '#ef4444' }
];

export function getCharactersByTheme(theme: string): CharacterItem[] {
  switch (theme) {
    case 'teenieping':
      return TEENIEPING_CHARACTERS;
    case 'heroes':
      return HERO_CHARACTERS;
    default:
      return CUTE_ANIMAL_CHARACTERS;
  }
}
