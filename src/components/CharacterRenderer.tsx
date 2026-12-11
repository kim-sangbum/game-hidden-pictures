import React from 'react';
import { CharacterItem } from '../types';
import { StickerRenderer } from '../utils/stickers';
import { assetUrl } from '../utils/assetUrl';

interface CharacterRendererProps {
  character: CharacterItem;
  x: number;
  y: number;
  size: number;
  rotation?: number;
  flipped?: boolean;
  hueRotate?: number;
  hidden?: boolean;
}

export const CharacterRenderer: React.FC<CharacterRendererProps> = ({
  character,
  x,
  y,
  size,
  rotation = 0,
  flipped = false,
  hueRotate = 0,
  hidden = false,
}) => {
  if (hidden) return null;

  const style: React.CSSProperties = {
    left: `${x}%`,
    top: `${y}%`,
    width: `${size}px`,
    height: `${size * 1.15}px`, // Slightly taller for character portraits
    transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${flipped ? -1 : 1}, 1)`,
    filter: hueRotate ? `hue-rotate(${hueRotate}deg)` : undefined,
    position: 'absolute',
    pointerEvents: 'none',
  };

  if (character.spriteType === 'image_grid' && character.cropStyle && character.spriteSheet) {
    return (
      <div style={style} className="flex flex-col items-center justify-center select-none group">
        <div
          className="w-full h-full rounded-2xl shadow-md border-2 border-white/90 bg-white/40 overflow-hidden transform hover:scale-105 transition-transform"
          style={{
            backgroundImage: `url(${assetUrl(character.spriteSheet)})`,
            backgroundPosition: character.cropStyle.backgroundPosition,
            backgroundSize: character.cropStyle.backgroundSize,
            backgroundRepeat: 'no-repeat',
          }}
        />
        {/* Cute Name tag */}
        <span className="mt-0.5 bg-black/60 backdrop-blur-xs text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full whitespace-nowrap shadow-sm scale-90">
          {character.name}
        </span>
      </div>
    );
  }

  // Fallback SVG Sticker
  return (
    <StickerRenderer
      sticker={{
        id: character.id,
        name: character.svgName || 'star',
        category: 'character',
        x,
        y,
        size,
        rotation,
        color: character.color || '#f43f5e',
        altColor: character.altColor || '#38bdf8',
        flipped,
        scale: 1,
      }}
    />
  );
};
