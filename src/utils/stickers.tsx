import React from 'react';
import { Sticker } from '../types';

interface StickerRendererProps {
  sticker: Sticker;
  isRightSide?: boolean;
}

export const StickerRenderer: React.FC<StickerRendererProps> = ({ sticker, isRightSide }) => {
  if (sticker.hidden) {
    return null;
  }

  const posX = sticker.x + (isRightSide ? (sticker.shiftX || 0) : 0);
  const posY = sticker.y + (isRightSide ? (sticker.shiftY || 0) : 0);
  const scale = sticker.scale || 1;
  const rotation = sticker.rotation || 0;
  const isFlipped = sticker.flipped || false;
  const mainColor = sticker.color;
  const altColor = sticker.altColor || '#fcd34d';

  const transformStyle: React.CSSProperties = {
    left: `${posX}%`,
    top: `${posY}%`,
    width: `${sticker.size}px`,
    height: `${sticker.size}px`,
    transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${isFlipped ? -scale : scale}, ${scale})`,
    position: 'absolute',
    transition: 'transform 0.2s ease',
    pointerEvents: 'none', // Board handles click detection
  };

  const renderShape = () => {
    switch (sticker.name) {
      // 1. Cute Teddy Bear 🐻
      case 'bear':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            {/* Ears */}
            <circle cx="28" cy="28" r="14" fill={mainColor} stroke="#451a03" strokeWidth="3" />
            <circle cx="28" cy="28" r="7" fill={altColor} />
            <circle cx="72" cy="28" r="14" fill={mainColor} stroke="#451a03" strokeWidth="3" />
            <circle cx="72" cy="28" r="7" fill={altColor} />
            {/* Head */}
            <ellipse cx="50" cy="54" rx="34" ry="30" fill={mainColor} stroke="#451a03" strokeWidth="3" />
            {/* Snout */}
            <ellipse cx="50" cy="62" rx="15" ry="12" fill={altColor} stroke="#451a03" strokeWidth="2.5" />
            <ellipse cx="50" cy="57" rx="6" ry="4" fill="#451a03" />
            <path d="M 50 61 L 50 67 M 46 66 Q 50 70 54 66" stroke="#451a03" strokeWidth="2" fill="none" strokeLinecap="round" />
            {/* Eyes */}
            <circle cx="38" cy="48" r="4.5" fill="#1e1b4b" />
            <circle cx="36.5" cy="46.5" r="1.5" fill="#ffffff" />
            <circle cx="62" cy="48" r="4.5" fill="#1e1b4b" />
            <circle cx="60.5" cy="46.5" r="1.5" fill="#ffffff" />
            {/* Cheeks */}
            <ellipse cx="32" cy="58" rx="5" ry="3" fill="#f472b6" opacity="0.6" />
            <ellipse cx="68" cy="58" rx="5" ry="3" fill="#f472b6" opacity="0.6" />
            {/* Accessory */}
            {sticker.accessory === 'ribbon' && (
              <path d="M 38 78 L 62 78 L 50 72 Z M 38 78 L 50 84 L 62 78 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            )}
            {sticker.accessory === 'hat' && (
              <polygon points="50,6 36,30 64,30" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2" />
            )}
          </svg>
        );

      // 2. Bunny Rabbit 🐰
      case 'bunny':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            {/* Long Ears */}
            <ellipse cx="36" cy="22" rx="9" ry="20" fill={mainColor} stroke="#374151" strokeWidth="3" transform="rotate(-10 36 22)" />
            <ellipse cx="36" cy="22" rx="5" ry="14" fill="#fbcfe8" transform="rotate(-10 36 22)" />
            <ellipse cx="64" cy="22" rx="9" ry="20" fill={mainColor} stroke="#374151" strokeWidth="3" transform="rotate(10 64 22)" />
            <ellipse cx="64" cy="22" rx="5" ry="14" fill="#fbcfe8" transform="rotate(10 64 22)" />
            {/* Face */}
            <circle cx="50" cy="58" r="30" fill={mainColor} stroke="#374151" strokeWidth="3" />
            {/* Cheeks & Eyes */}
            <circle cx="39" cy="52" r="4" fill="#1f2937" />
            <circle cx="61" cy="52" r="4" fill="#1f2937" />
            <circle cx="38" cy="50.5" r="1.5" fill="#fff" />
            <circle cx="60" cy="50.5" r="1.5" fill="#fff" />
            <polygon points="50,60 46,56 54,56" fill="#f472b6" />
            <path d="M 46 62 Q 50 67 54 62" stroke="#374151" strokeWidth="2" fill="none" strokeLinecap="round" />
            <ellipse cx="33" cy="62" rx="5" ry="3" fill="#f472b6" opacity="0.6" />
            <ellipse cx="67" cy="62" rx="5" ry="3" fill="#f472b6" opacity="0.6" />
            {sticker.accessory === 'flower' && (
              <circle cx="30" cy="38" r="7" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
            )}
          </svg>
        );

      // 3. Kitten Cat 🐱
      case 'cat':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            {/* Pointy Ears */}
            <polygon points="26,45 20,20 46,34" fill={mainColor} stroke="#1f2937" strokeWidth="3" />
            <polygon points="28,40 24,25 42,34" fill="#fbcfe8" />
            <polygon points="74,45 80,20 54,34" fill={mainColor} stroke="#1f2937" strokeWidth="3" />
            <polygon points="72,40 76,25 58,34" fill="#fbcfe8" />
            {/* Head */}
            <circle cx="50" cy="58" r="30" fill={mainColor} stroke="#1f2937" strokeWidth="3" />
            {/* Eyes */}
            <ellipse cx="38" cy="54" rx="4.5" ry="6" fill="#10b981" stroke="#1f2937" strokeWidth="2" />
            <ellipse cx="62" cy="54" rx="4.5" ry="6" fill="#10b981" stroke="#1f2937" strokeWidth="2" />
            <ellipse cx="38" cy="54" rx="2" ry="5" fill="#064e3b" />
            <ellipse cx="62" cy="54" rx="2" ry="5" fill="#064e3b" />
            {/* Nose & Mouth */}
            <polygon points="50,63 47,60 53,60" fill="#f472b6" />
            <path d="M 46 66 Q 50 70 54 66" stroke="#1f2937" strokeWidth="2" fill="none" />
            {/* Whiskers */}
            <line x1="20" y1="62" x2="34" y2="62" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" />
            <line x1="22" y1="68" x2="35" y2="67" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" />
            <line x1="80" y1="62" x2="66" y2="62" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" />
            <line x1="78" y1="68" x2="65" y2="67" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );

      // 4. Puppy Dog 🐶
      case 'puppy':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            {/* Floppy Ears */}
            <ellipse cx="22" cy="50" rx="10" ry="18" fill="#92400e" stroke="#451a03" strokeWidth="3" transform="rotate(-15 22 50)" />
            <ellipse cx="78" cy="50" rx="10" ry="18" fill="#92400e" stroke="#451a03" strokeWidth="3" transform="rotate(15 78 50)" />
            {/* Head */}
            <circle cx="50" cy="54" r="30" fill={mainColor} stroke="#451a03" strokeWidth="3" />
            {/* Big Snout */}
            <ellipse cx="50" cy="62" rx="14" ry="11" fill="#fef3c7" stroke="#451a03" strokeWidth="2" />
            <ellipse cx="50" cy="57" rx="7" ry="5" fill="#1f2937" />
            {/* Tongue */}
            <path d="M 48 68 Q 50 76 54 74 Q 55 69 51 68 Z" fill="#ef4444" />
            {/* Eyes */}
            <circle cx="38" cy="48" r="4.5" fill="#1f2937" />
            <circle cx="62" cy="48" r="4.5" fill="#1f2937" />
            <circle cx="36.5" cy="46.5" r="1.5" fill="#fff" />
            <circle cx="60.5" cy="46.5" r="1.5" fill="#fff" />
          </svg>
        );

      // 5. Cupcake 🧁
      case 'cupcake':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            {/* Wrapper */}
            <polygon points="28,55 72,55 65,90 35,90" fill="#fed7aa" stroke="#c2410c" strokeWidth="3" />
            <line x1="42" y1="56" x2="43" y2="89" stroke="#ea580c" strokeWidth="2" />
            <line x1="50" y1="56" x2="50" y2="89" stroke="#ea580c" strokeWidth="2" />
            <line x1="58" y1="56" x2="57" y2="89" stroke="#ea580c" strokeWidth="2" />
            {/* Cream Frosting */}
            <path d="M 24 55 Q 36 30 50 30 Q 64 30 76 55 Q 82 58 75 62 Q 50 66 25 62 Q 18 58 24 55 Z" fill={mainColor} stroke="#991b1b" strokeWidth="3" />
            {/* Cherry on Top */}
            <circle cx="50" cy="24" r="9" fill={altColor} stroke="#7f1d1d" strokeWidth="2" />
            <path d="M 52 18 Q 62 6 68 12" stroke="#15803d" strokeWidth="3" fill="none" strokeLinecap="round" />
            {/* Sprinkles */}
            <circle cx="40" cy="42" r="2.5" fill="#3b82f6" />
            <circle cx="60" cy="44" r="2.5" fill="#eab308" />
            <circle cx="48" cy="50" r="2.5" fill="#10b981" />
          </svg>
        );

      // 6. Ice Cream Cone 🍦
      case 'icecream':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            {/* Waffle Cone */}
            <polygon points="50,96 30,52 70,52" fill="#fde68a" stroke="#b45309" strokeWidth="3" />
            <line x1="40" y1="56" x2="56" y2="80" stroke="#d97706" strokeWidth="2" />
            <line x1="60" y1="56" x2="44" y2="80" stroke="#d97706" strokeWidth="2" />
            {/* Ice Cream Scoop 1 (Bottom) */}
            <circle cx="50" cy="46" r="22" fill={altColor} stroke="#854d0e" strokeWidth="3" />
            {/* Ice Cream Scoop 2 (Top) */}
            <circle cx="50" cy="30" r="18" fill={mainColor} stroke="#991b1b" strokeWidth="3" />
            {/* Cherry */}
            <circle cx="50" cy="12" r="6" fill="#ef4444" />
          </svg>
        );

      // 7. Shiny Star ⭐
      case 'star':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            <polygon
              points="50,8 62,36 94,38 69,59 77,90 50,73 23,90 31,59 6,38 38,36"
              fill={mainColor}
              stroke="#b45309"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Cute Face */}
            <circle cx="42" cy="50" r="3.5" fill="#451a03" />
            <circle cx="58" cy="50" r="3.5" fill="#451a03" />
            <ellipse cx="36" cy="56" rx="4" ry="2.5" fill="#f43f5e" opacity="0.7" />
            <ellipse cx="64" cy="56" rx="4" ry="2.5" fill="#f43f5e" opacity="0.7" />
            <path d="M 47 56 Q 50 60 53 56" stroke="#451a03" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        );

      // 8. Fluffy Cloud ☁️
      case 'cloud':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            <path
              d="M 25 65 L 75 65 A 15 15 0 0 0 75 35 A 18 18 0 0 0 45 28 A 16 16 0 0 0 25 45 A 12 12 0 0 0 25 65 Z"
              fill={mainColor}
              stroke="#0284c7"
              strokeWidth="3"
            />
            {/* Smile */}
            <circle cx="42" cy="48" r="3" fill="#0369a1" />
            <circle cx="58" cy="48" r="3" fill="#0369a1" />
            <path d="M 46 54 Q 50 58 54 54" stroke="#0369a1" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        );

      // 9. Apple / Fruit 🍎
      case 'apple':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            {/* Leaf and Stem */}
            <path d="M 50 25 Q 50 12 55 8" stroke="#78350f" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M 52 16 Q 68 12 65 24 Q 52 24 52 16 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
            {/* Body */}
            <path
              d="M 50 32 C 30 20, 15 40, 20 65 C 25 85, 45 92, 50 85 C 55 92, 75 85, 80 65 C 85 40, 70 20, 50 32 Z"
              fill={mainColor}
              stroke="#881337"
              strokeWidth="3"
            />
            {/* Shine */}
            <ellipse cx="34" cy="45" rx="5" ry="12" fill="#fff" opacity="0.4" transform="rotate(-25 34 45)" />
          </svg>
        );

      // 10. Flower 🌸
      case 'flower':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            <g stroke="#9d174d" strokeWidth="2.5">
              <circle cx="50" cy="28" r="14" fill={mainColor} />
              <circle cx="70" cy="42" r="14" fill={mainColor} />
              <circle cx="64" cy="68" r="14" fill={mainColor} />
              <circle cx="36" cy="68" r="14" fill={mainColor} />
              <circle cx="30" cy="42" r="14" fill={mainColor} />
            </g>
            <circle cx="50" cy="50" r="15" fill={altColor} stroke="#ca8a04" strokeWidth="3" />
            <circle cx="45" cy="48" r="2.5" fill="#713f12" />
            <circle cx="55" cy="48" r="2.5" fill="#713f12" />
            <path d="M 47 54 Q 50 57 53 54" stroke="#713f12" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        );

      // 11. Balloon 🎈
      case 'balloon':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            <ellipse cx="50" cy="45" rx="28" ry="34" fill={mainColor} stroke="#991b1b" strokeWidth="3" />
            <polygon points="50,80 44,87 56,87" fill={mainColor} stroke="#991b1b" strokeWidth="2" />
            <path d="M 50 87 Q 44 95 52 100" stroke="#4b5563" strokeWidth="2" fill="none" />
            <ellipse cx="38" cy="35" rx="6" ry="14" fill="#ffffff" opacity="0.4" transform="rotate(-20 38 35)" />
          </svg>
        );

      // 12. Toy Car 🚗
      case 'car':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            {/* Car Body */}
            <path d="M 12 62 L 20 48 L 40 40 L 68 40 L 84 52 L 92 62 L 92 74 L 12 74 Z" fill={mainColor} stroke="#1e293b" strokeWidth="3" />
            {/* Windows */}
            <polygon points="42,44 65,44 65,58 35,58" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
            {/* Wheels */}
            <circle cx="30" cy="74" r="12" fill="#334155" stroke="#0f172a" strokeWidth="3" />
            <circle cx="30" cy="74" r="5" fill="#94a3b8" />
            <circle cx="74" cy="74" r="12" fill="#334155" stroke="#0f172a" strokeWidth="3" />
            <circle cx="74" cy="74" r="5" fill="#94a3b8" />
            {/* Headlight */}
            <circle cx="90" cy="62" r="4" fill="#fde047" stroke="#ca8a04" strokeWidth="2" />
          </svg>
        );

      // Default Rainbow 🌈
      default:
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            <circle cx="50" cy="50" r="30" fill={mainColor} stroke="#333" strokeWidth="3" />
          </svg>
        );
    }
  };

  return (
    <div style={transformStyle}>
      {renderShape()}
    </div>
  );
};
