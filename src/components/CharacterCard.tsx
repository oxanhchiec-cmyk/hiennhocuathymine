import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Heart,
  Lock,
  PenLine,
  Send,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CharacterPublic } from '../types';
import { formatDateTime, isNewCharacter, resolveImageUrl } from '../utils/links';
import {
  ChamomileSvg,
  CharacterPlaceholderArt,
  FabricButtonPin,
  GinghamBowSvg,
  LotusBlossomSvg,
  VineCornerSvg,
  WashiTape,
} from './ScrapbookArt';

interface CharacterCardProps {
  character: CharacterPublic;
  index: number;
  adminToken: string | null;
  onOpen: (char: CharacterPublic) => void;
  onToggleFavorite: (charId: string) => void;
  onRecordClick: (charId: string) => Promise<void>;
  onCommentAdded: () => void;
}

const TILTS = ['-rotate-[0.9deg]', 'rotate-[0.9deg]', '-rotate-[0.7deg]', 'rotate-[0.8deg]'];
const PIN_COLORS = ['#F2A7C3', '#8DBB74', '#F5E7A8'];

export function CharacterCard({
  character,
  index,
  adminToken,
  onOpen,
  onToggleFavorite,
  onRecordClick,
  onCommentAdded,
}: CharacterCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [shared, setShared] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const resolvedAvatar = resolveImageUrl(character.avatarUrl);
  const showNewBadge = isNewCharacter(character.createdAt);
  const tilt = TILTS[index % TILTS.length];
  const pinColor = PIN_COLORS[index % PIN_COLORS.length];
  const useBow = index % 2 === 1;

  const hasOpenLink = !character.isPrivate && Boolean(character.characterUrl);
  const hasAnyDetail =
    hasOpenLink || Boolean(character.plotUrl) || Boolean(character.fullDescription);
  const buttonText = character.isPrivate
    ? 'Mở khóa hồ sơ & link'
    : character.linkLabel && character.linkLabel !== 'Gặp gỡ nhân vật'
      ? character.linkLabel
      : 'Xem chi tiết & link';

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const shareText = `${character.name} · Hiên Nhỏ của Thymine${
      hasOpenLink && character.characterUrl ? `\n${character.characterUrl}` : ''
    }`;
    try {
      await navigator.clipboard.writeText(shareText);
      setShared(true);
      window.setTimeout(() => setShared(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handlePrimaryButtonClick = () => {
    onOpen(character);
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError('');
    if (!commentText.trim()) {
      setCommentError('Hãy viết đôi dòng cảm nhận trước khi gửi nhé.');
      return;
    }
    setSubmitting(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      const res = await fetch(`/api/characters/${character.id}/comments`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          authorName: authorName.trim(),
          content: commentText.trim(),
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setCommentError(payload.error || 'Không gửi được bình luận.');
      } else {
        setCommentText('');
        onCommentAdded();
      }
    } catch {
      setCommentError('Lỗi kết nối mạng, cậu thử lại nhé.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      const headers: Record<string, string> = {};
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      const res = await fetch(`/api/characters/${character.id}/comments/${commentId}`, {
        method: 'DELETE',
        headers,
      });
      if (res.ok) onCommentAdded();
    } catch {
      // ignore
    }
  };

  return (
    <div data-char-card-index={index} className="relative scroll-mt-24">
      <article className={`character-scrapbook-card group p-[14px] ${tilt}`}>
        {/* Top corner green gingham washi tape */}
        <WashiTape
          variant="green"
          className="absolute -left-2 -top-2.5 z-20 h-5 w-16 -rotate-[14deg]"
        />

        {/* Opposite corner button pin or gingham bow */}
        {useBow ? (
          <GinghamBowSvg
            size={40}
            className="absolute -right-2.5 -top-3 z-20 rotate-[10deg]"
          />
        ) : (
          <FabricButtonPin
            color={pinColor}
            size={24}
            className="absolute -right-2 -top-2 z-20 rotate-12"
          />
        )}

        {/* Peeking botanical edge stickers (strictly behind content & out of text zones) */}
        <LotusBlossomSvg
          size={36}
          className="absolute -bottom-3 -left-3 -z-10 opacity-85 -rotate-12"
        />
        <ChamomileSvg
          size={24}
          className="absolute -right-2.5 bottom-16 -z-10 opacity-90 rotate-6"
        />
        <VineCornerSvg className="absolute -bottom-3 -right-3 -z-10 h-16 w-16 opacity-45 rotate-180" />

        {/* 1. AVATAR PHOTO (16:10, rounded 20px, 14px inset from card padding) */}
        <div className="relative">
          {/* Four subtle cream paper mounting corners */}
          <span
            aria-hidden="true"
            className="photo-corner -left-1.5 -top-1.5 rounded-br-md"
            style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
          />
          <span
            aria-hidden="true"
            className="photo-corner -right-1.5 -top-1.5 rounded-bl-md"
            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
          />
          <span
            aria-hidden="true"
            className="photo-corner -bottom-1.5 -left-1.5 rounded-tr-md"
            style={{ clipPath: 'polygon(0 0, 0 100%, 100% 100%)' }}
          />
          <span
            aria-hidden="true"
            className="photo-corner -bottom-1.5 -right-1.5 rounded-tl-md"
            style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
          />

          <div
            role="button"
            tabIndex={0}
            onClick={() => onOpen(character)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpen(character);
              }
            }}
            aria-label={`Xem hồ sơ ${character.name}`}
            className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[20px] bg-[#CDEBD6]/45 dark:bg-[#1a2f23]"
          >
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

            {/* Top-right 2 frosted white pill buttons */}
            <div className="absolute right-2.5 top-2.5 z-20 flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(character.id);
                }}
                aria-label={character.isFavorited ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
                className={`inline-flex min-h-[32px] items-center gap-1 rounded-full px-3 text-[13px] font-bold tabular-nums shadow-sm backdrop-blur-md transition-transform active:scale-95 ${
                  character.isFavorited
                    ? 'bg-[#FCE7EE]/95 text-[#B43F68] border border-[#E59CB6]/70'
                    : 'bg-white/82 text-[#2F4F37] border border-white/80 hover:bg-white/95'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${character.isFavorited ? 'fill-current text-[#C85A82]' : ''}`}
                />
                <span>{character.favoriteCount}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label="Chia sẻ nhân vật"
                className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-white/80 bg-white/82 px-3 text-[13px] font-bold text-[#2F4F37] shadow-sm backdrop-blur-md transition-transform hover:bg-white/95 active:scale-95"
              >
                {shared ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#3E6B45]" />
                    <span>Đã chép</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" />
                    <span>Chia sẻ</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 2. CHARACTER NAME (22px, bold Cormorant Garamond) */}
        <div className="mt-3.5 px-1">
          <button
            type="button"
            onClick={() => onOpen(character)}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E8C4E] rounded-md"
          >
            <h3 className="font-display text-[22px] font-bold leading-snug text-[#2F4F37] transition-colors hover:text-[#3E6B45] dark:text-[#F4EFE3] dark:hover:text-[#BCE08F]">
              {character.name}
            </h3>
          </button>

          {/* 3. SHORT QUOTE / DESCRIPTION (italic muted, max 2 lines, 16px) */}
          {character.shortDescription && (
            <p className="mt-1 line-clamp-2 text-[16px] italic leading-relaxed text-[#52705A] dark:text-[#CBE0CE]">
              {character.shortDescription}
            </p>
          )}

          {/* 4. TAGS ROW (pill badges, min 14px, "Mới ra" highlighted in blush pink) */}
          {(showNewBadge || character.tags.length > 0) && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {showNewBadge && (
                <span className="inline-flex items-center rounded-full border border-[#E59CB6] bg-[#F8D6E0] px-3 py-0.5 text-[14px] font-bold leading-snug text-[#9A3558] dark:border-[#E59CB6]/65 dark:bg-[#5A2F41] dark:text-[#FCE1EA]">
                  Mới ra
                </span>
              )}
              {character.tags.map((tag) => {
                const isMature = /^(nsfw|r18|18\+)$/i.test(tag.trim());
                return (
                  <span
                    key={tag}
                    className={`inline-flex items-center rounded-full border px-3 py-0.5 text-[14px] font-semibold leading-snug ${
                      isMature
                        ? 'border-[#E59CB6]/75 bg-[#FDF0F4] text-[#9A3558] dark:border-[#d48ba6]/55 dark:bg-[#492B37] dark:text-[#F7CEDC]'
                        : 'border-[#8DBB74]/45 bg-[#EDF7EE] text-[#3B6241] dark:border-[#8DBB74]/35 dark:bg-[#234130] dark:text-[#D5ECD9]'
                    }`}
                  >
                    {tag}
                  </span>
                );
              })}
            </div>
          )}

          {/* 5. FULL-WIDTH DETAIL BUTTON (48px tall, opens full description + Plot + GGAI links) */}
          <div className="mt-4">
            <button
              type="button"
              onClick={handlePrimaryButtonClick}
              className={`font-btn flex h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold tracking-wide transition-all active:scale-[0.985] ${
                !character.isPrivate && hasAnyDetail
                  ? 'bg-gradient-to-r from-[#5F9254] to-[#3E6B45] text-white shadow-[0_8px_18px_-6px_rgba(62,107,69,0.55)] hover:from-[#528247] hover:to-[#325938] dark:from-[#79B86B] dark:to-[#538E52] dark:text-[#0F2117] dark:shadow-[0_8px_20px_-6px_rgba(121,184,107,0.45)]'
                  : 'bg-[#D7DDD9] text-[#4E5E53] hover:bg-[#C9D2CC] dark:bg-[#2F4237] dark:text-[#BFD0C3]'
              }`}
            >
              {character.isPrivate || !hasAnyDetail ? (
                <Lock className="h-4 w-4 shrink-0" />
              ) : (
                <BookOpen className="h-4 w-4 shrink-0" />
              )}
              <span className="truncate">{buttonText}</span>
            </button>
          </div>

          {/* 6. FOOTER ROW: Cozy scrapbook visit note & sticky-note message trigger */}
          <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-dashed border-[#8DBB74]/40 pt-3 dark:border-[#CDEBD6]/18">
            <span className="inline-flex items-center gap-1.5 text-[14px] italic text-[#4F7256] dark:text-[#C2DEC8]">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D49A45] dark:text-[#F3DE86]" />
              <span>
                {character.clicks > 0
                  ? `${character.clicks} bạn đã ghé chơi`
                  : 'Chờ cậu ghé chơi'}
              </span>
            </span>

            <button
              type="button"
              onClick={() => setCommentsOpen((prev) => !prev)}
              aria-expanded={commentsOpen}
              className={`font-btn inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-dashed px-3 text-[13px] font-semibold shadow-sm transition-all active:scale-95 ${
                commentsOpen
                  ? 'border-[#5E8C4E] bg-[#F5E7A8]/75 text-[#2F4F37] -rotate-1 dark:border-[#F3DE86]/60 dark:bg-[#4B4429] dark:text-[#FFF8DD]'
                  : 'border-[#E5B84B]/70 bg-[#FFF9E6]/90 text-[#694E18] rotate-[1deg] hover:rotate-0 hover:bg-[#FDF0C7] dark:border-[#E5B84B]/45 dark:bg-[#3A331E] dark:text-[#F5E4A4]'
              }`}
            >
              <PenLine className="h-3.5 w-3.5 shrink-0" />
              <span>
                {character.comments.length > 0
                  ? `Lời nhắn · ${character.comments.length}`
                  : 'Nhắn đôi lời'}
              </span>
              {commentsOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </article>

      {/* Inline expandable taped cream note drawer directly beneath the card */}
      {commentsOpen && (
        <div className="animate-gentle-pop paper-grid relative mx-3 mt-3 rounded-2xl border border-dashed border-[#8DBB74]/55 p-4 pt-5 shadow-[0_10px_24px_-8px_rgba(47,79,55,0.2)] dark:border-[#BCE08F]/30">
          <WashiTape
            variant="butter"
            className="absolute left-1/2 -top-2.5 h-5 w-16 -translate-x-1/2 -rotate-2"
          />
          <p className="mb-2.5 text-center font-display text-[17px] font-bold text-[#3E6B45] dark:text-[#D3EFDA]">
            Mảnh giấy nhắn cho {character.name}
          </p>

          <form onSubmit={handleSubmitComment} className="space-y-2.5">
            <input
              type="text"
              maxLength={50}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Tên của cậu (bỏ trống cũng được nè)"
              className="w-full min-h-[42px] rounded-xl border border-dashed border-[#8DBB74]/55 bg-[#FFFDF8]/95 px-3.5 text-[15px] text-[#2F4F37] focus:outline-none focus:ring-2 focus:ring-[#5E8C4E] dark:border-[#CDEBD6]/25 dark:bg-[#14261D] dark:text-[#F3EFE4]"
            />
            <textarea
              rows={2}
              maxLength={1000}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Viết vài dòng tâm sự hoặc cảm nhận của cậu..."
              className="w-full rounded-xl border border-dashed border-[#8DBB74]/55 bg-[#FFFDF8]/95 px-3.5 py-2.5 text-[15px] text-[#2F4F37] focus:outline-none focus:ring-2 focus:ring-[#5E8C4E] dark:border-[#CDEBD6]/25 dark:bg-[#14261D] dark:text-[#F3EFE4]"
            />
            {commentError && (
              <p className="text-[14px] font-semibold text-[#C85A82] dark:text-[#F8D6E0]">
                {commentError}
              </p>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="font-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#5F9254] to-[#3E6B45] px-5 text-[13px] font-semibold text-white shadow-sm disabled:opacity-60 dark:from-[#79B86B] dark:to-[#538E52] dark:text-[#0F2117]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{submitting ? 'Đang ghim...' : 'Ghim lời nhắn'}</span>
              </button>
            </div>
          </form>

          <div className="mt-3.5 space-y-2.5 border-t border-dashed border-[#8DBB74]/35 pt-3">
            {character.comments.length === 0 ? (
              <p className="py-2 text-center text-[15px] italic text-[#5A7861] dark:text-[#BBD3C1]">
                Chưa có mảnh giấy nhắn nào — cậu ghim vài dòng đầu tiên nha ♡
              </p>
            ) : (
              character.comments.map((cmt, cIdx) => (
                <div
                  key={cmt.id}
                  className={`rounded-xl border border-dashed border-[#8DBB74]/35 bg-[#FFFDF8]/92 p-3 shadow-sm dark:border-[#CDEBD6]/20 dark:bg-[#20392B] ${
                    cIdx % 2 === 0 ? '-rotate-[0.4deg]' : 'rotate-[0.4deg]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[15px] font-bold text-[#2F4F37] dark:text-[#F3EFE4]">
                        {cmt.authorName}
                      </span>
                      {cmt.isAdmin && (
                        <span className="ml-2 rounded-full bg-[#F8D6E0] px-2 py-0.5 text-[12px] font-bold text-[#9A3558]">
                          Quản trị
                        </span>
                      )}
                      <span className="ml-2 text-[12px] text-[#5A7861] dark:text-[#BBD3C1]">
                        {formatDateTime(cmt.createdAt)}
                      </span>
                    </div>
                    {cmt.canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(cmt.id)}
                        aria-label="Xóa lời nhắn"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#C85A82] hover:bg-[#F8D6E0]/60"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed text-[#2F4F37] dark:text-[#EDF6EE]">
                    {cmt.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
