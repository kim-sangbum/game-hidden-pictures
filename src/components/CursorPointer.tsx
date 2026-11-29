import React, { useEffect, useState } from 'react';
import { ShopItem } from '../types';

export const SHOP_ITEMS: ShopItem[] = [
  // 1. 음식점 (최고 가성비: 20~35 코인)
  {
    id: 'food_icecream',
    name: '딸기 소프트콘',
    category: '음식점',
    price: 20,
    emoji: '🍦',
    description: '달콤하고 시원한 딸기맛 소프트 아이스크림!',
    sparkleColor: '#f43f5e'
  },
  {
    id: 'food_lollipop',
    name: '무지개 롤리팝',
    category: '음식점',
    price: 25,
    emoji: '🍭',
    description: '알록달록 달콤한 왕사탕 막대과자!',
    sparkleColor: '#ec4899'
  },
  {
    id: 'food_pizza',
    name: '치즈 퐁당 피자',
    category: '음식점',
    price: 35,
    emoji: '🍕',
    description: '치즈가 쭉쭉 늘어나는 고소한 피자 한 조각!',
    sparkleColor: '#f59e0b'
  },
  {
    id: 'food_donut',
    name: '초코 딸기 도넛',
    category: '음식점',
    price: 30,
    emoji: '🍩',
    description: '달콤한 스프링클이 콕콕 박힌 도넛!',
    sparkleColor: '#8b5cf6'
  },

  // 2. 문구 / 미술 (50~80 코인)
  {
    id: 'art_brush',
    name: '무지개 마법 붓',
    category: '문구/미술',
    price: 50,
    emoji: '🎨',
    description: '터치할 때마다 무지개 물감이 톡톡 튀어나와요!',
    sparkleColor: '#06b6d4'
  },
  {
    id: 'art_crayon',
    name: '반짝이 크레파스',
    category: '문구/미술',
    price: 60,
    emoji: '🖍️',
    description: '반짝반짝 빛나는 신기한 별빛 크레파스!',
    sparkleColor: '#10b981'
  },
  {
    id: 'art_stamp',
    name: '참 잘했어요 요술도장',
    category: '문구/미술',
    price: 80,
    emoji: '💮',
    description: '화면을 콕 찍으면 예쁜 꽃도장이 찍혀요!',
    sparkleColor: '#ef4444'
  },

  // 3. 티니핑 매직 (90~130 코인)
  {
    id: 'tp_wand',
    name: '하츄핑 요술봉',
    category: '티니핑 매직',
    price: 90,
    emoji: '🪄',
    description: '피리피리 매직컬! 핑크빛 하트 가루가 흩날려요!',
    sparkleColor: '#f43f5e'
  },
  {
    id: 'tp_crown',
    name: '로열 티니핑 왕관',
    category: '티니핑 매직',
    price: 110,
    emoji: '👑',
    description: '반짝이는 보석이 빛나는 공주 왕관!',
    sparkleColor: '#eab308'
  },

  // 4. 스페셜 위인 (120~180 코인)
  {
    id: 'hero_turtle_ship',
    name: '이순신 꼬마 거북선',
    category: '스페셜 위인',
    price: 120,
    emoji: '🐢',
    description: '나를 따르라! 파도를 가르는 용감한 거북선!',
    sparkleColor: '#0284c7'
  },
  {
    id: 'hero_mapae',
    name: '암행어사 황금 마패',
    category: '스페셜 위인',
    price: 130,
    emoji: '🐎',
    description: '암행어사 출도요! 황금빛 말이 달립니다!',
    sparkleColor: '#d97706'
  },
  {
    id: 'hero_hangul',
    name: '세종대왕 훈민정음',
    category: '스페셜 위인',
    price: 140,
    emoji: '📜',
    description: '나라말싸미 듕귁에 달아! 한글 별빛이 쏟아져요!',
    sparkleColor: '#854d0e'
  },
  {
    id: 'hero_flag',
    name: '대한민국 태극기',
    category: '스페셜 위인',
    price: 150,
    emoji: '🇰🇷',
    description: '대한독립 만세! 자랑스러운 태극 별빛!',
    sparkleColor: '#dc2626'
  },

  // 5. 장난감 (150~200 코인)
  {
    id: 'toy_teddy',
    name: '포근포근 테디베어',
    category: '장난감',
    price: 150,
    emoji: '🧸',
    description: '언제나 곁을 지켜주는 사랑스러운 곰인형!',
    sparkleColor: '#b45309'
  },
  {
    id: 'toy_car',
    name: '씽씽 레이싱 카',
    category: '장난감',
    price: 180,
    emoji: '🚗',
    description: '터치할 때마다 부릉부릉 빠르게 달려가요!',
    sparkleColor: '#dc2626'
  },
  {
    id: 'toy_robot',
    name: '슈퍼 로봇 친구',
    category: '장난감',
    price: 200,
    emoji: '🤖',
    description: '삐리삐리! 모든 숨은그림을 찾아주는 든든한 로봇!',
    sparkleColor: '#3b82f6'
  }
];

interface Particle {
  id: number;
  x: number;
  y: number;
  emoji: string;
}

interface CursorPointerProps {
  equippedItem: ShopItem;
}

export const CursorPointer: React.FC<CursorPointerProps> = ({ equippedItem }) => {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isPointerDevice, setIsPointerDevice] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setIsPointerDevice(true);
      setPos({ x: e.clientX, y: e.clientY });
    };

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      let clientX = 0;
      let clientY = 0;
      if ('touches' in e && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if ('clientX' in e) {
        clientX = e.clientX;
        clientY = e.clientY;
      }

      const newParticle: Particle = {
        id: Date.now() + Math.random(),
        x: clientX,
        y: clientY,
        emoji: equippedItem.emoji,
      };

      setParticles(prev => [...prev.slice(-6), newParticle]);
      setTimeout(() => {
        setParticles(prev => prev.filter(p => p.id !== newParticle.id));
      }, 700);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('touchstart', handlePointerDown);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('touchstart', handlePointerDown);
    };
  }, [equippedItem]);

  return (
    <>
      {/* Desktop Mouse Cursor */}
      {isPointerDevice && pos.x > 0 && (
        <div
          className="pointer-events-none fixed z-50 transition-transform duration-75 ease-out select-none"
          style={{
            left: `${pos.x}px`,
            top: `${pos.y}px`,
            transform: 'translate(-30%, -30%)',
          }}
        >
          <div className="relative">
            <span className="text-3xl filter drop-shadow-lg animate-bounce-short">
              {equippedItem.emoji}
            </span>
            <span className="absolute -top-1 -right-1 text-xs animate-ping">
              ✨
            </span>
          </div>
        </div>
      )}

      {/* Touch / Click Particle Burst */}
      {particles.map(p => (
        <div
          key={p.id}
          className="pointer-events-none fixed z-50 select-none animate-ping text-3xl font-bold"
          style={{
            left: `${p.x}px`,
            top: `${p.y}px`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          {p.emoji}
        </div>
      ))}
    </>
  );
};
