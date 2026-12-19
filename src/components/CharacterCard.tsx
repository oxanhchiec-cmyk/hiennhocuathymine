import React, { useState } from 'react';
import { Lock, MessageCircle, Heart, MousePointerClick } from 'lucide-react';
import { CharacterPublic } from '../types';
import { isNewCharacter, resolveImageUrl } from '../utils/links';
import {
  CharacterPlaceholderArt,
  FabricButtonPin,
  WashiTape,
} from './ScrapbookArt';

interface CharacterCardProps {
  character: CharacterPublic;
  index: number;
  onOpen: (char: CharacterPublic) => void;
  onToggleFavorite: (charId: string) => void;
}

const TILTS = ['-rotate-[1.6deg]', 'rotate-[1.2deg]', '-rotate-[0.8deg]', 'rotate-[1.5deg]'];
const TAPE_VARIANTS: Array<'green' | 'pink' | 'butter'> = ['green', 'pink', 'butter'];
const PIN_COLORS = ['#F2A7C3', '#8DBB74', '#F5E7A8'];

export function CharacterCard({ character, index, onOpen, onToggleFavorite }: CharacterCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedAvatar = resolveImageUrl(character.avatarUrl);
  const showNewBadge = isNewCharacter(character.createdAt);
  const tilt = TILTS[index % TILTS.length];
  const tape = TAPE_VARIANTS[index % TAPE_VARIANTS.length];
  const pinColor = PIN_COLORS[index % PIN_COLORS.length];

  return (
    <article
      className={`polaroid-card group relative flex flex-col rounded-xl p-3 pb-4 ${tilt}`}
    >
      {/* Top washi tape sticker */}
      <WashiTape
        variant={tape}
        className="absolute left-1/2 -top-3 z-20 h-6 w-20 -translate-x-1/2 rotate-[2deg]"
      />
      {/* Corner fabric button pin */}
      <FabricButtonPin
        color={pinColor}
        size={22}
        className="absolute -right-2 -top-2 z-20 rotate-12"
      />

      {/* Clickable photo & body */}
      <button
        type="button"
        onClick={() => onOpen(character)}
        className="flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E8C4E] rounded-lg"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#CDEBD6]/40 dark:bg-[#1c2e20]">
          {resolvedAvatar && !imgFailed ? (
            <img
              src={resolvedAvatar}
              alt={character.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <CharacterPlaceholderArt name={character.name} />
          )}

          {/* Subtle corner stamps only when genuinely applicable */}
          {showNewBadge && (
            <span className="absolute left-2.5 top-2.5 rounded-sm border border-dashed border-white bg-[#D46F96]/95 px-2 py-0.5 font-cute text-xs font-bold text-white shadow-sm -rotate-3">
              Mới ra
            </span>
          )}
          {character.isPrivate && (
            <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-sm border border-white/80 bg-[#3F6B3A]/90 px-2 py-0.5 font-cute text-xs font-bold text-[#FBF3EA] shadow-sm">
              <Lock className="h-3 w-3" />
              Riêng tư
            </span>
          )}
        </div>

        {/* Name & short description */}
        <div className="mt-3 flex flex-1 flex-col px-1">
          <h3 className="font-cute text-xl font-bold leading-snug text-[#3F6B3A] dark:text-[#CDEBD6]">
            {character.name}
          </h3>
          {character.shortDescription && (
            <p className="mt-1 line-clamp-2 text-base leading-snug text-[#4E6F53] dark:text-[#D5E6D8]">
              {character.shortDescription}
            </p>
          )}
          {/* Tags rendered as clean unboxed typographic metadata */}
          {character.tags.length > 0 && (
            <p className="mt-2 truncate text-sm font-medium text-[#5E8C4E] dark:text-[#B9DC9A]">
              {character.tags.slice(0, 4).join(' · ')}
            </p>
          )}
        </div>
      </button>

      {/* Bottom real-count strip & favorite toggle */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-[#8DBB74]/35 px-1 pt-2.5 text-sm text-[#5E8C4E] dark:border-[#CDEBD6]/20 dark:text-[#B9DC9A]">
        <div className="flex items-center gap-3 tabular-nums">
          <span className="inline-flex items-center gap-1" title="Lượt mở link">
            <MousePointerClick className="h-3.5 w-3.5" />
            {character.clicks}
          </span>
          <span className="inline-flex items-center gap-1" title="Lời nhắn">
            <MessageCircle className="h-3.5 w-3.5" />
            {character.comments.length}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(character.id);
          }}
          aria-label={character.isFavorited ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
          className={`flex min-h-[38px] items-center gap-1.5 rounded-full px-3 text-sm font-bold tabular-nums transition-colors ${
            character.isFavorited
              ? 'bg-[#F8D6E0] text-[#A8486D] dark:bg-[#583344] dark:text-[#F8D6E0]'
              : 'hover:bg-[#F8D6E0]/50 text-[#5E8C4E] dark:text-[#B9DC9A] dark:hover:bg-[#3a2a33]'
          }`}
        >
          <Heart className={`h-4 w-4 ${character.isFavorited ? 'fill-current' : ''}`} />
          <span>{character.favoriteCount}</span>
        </button>
      </div>
    </article>
  );
}
