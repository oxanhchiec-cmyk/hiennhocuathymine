import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Heart,
  KeyRound,
  Lock,
  MessageCircle,
  MousePointerClick,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { CharacterPublic } from '../types';
import { formatDateTime, isNewCharacter, resolveImageUrl } from '../utils/links';
import {
  CharacterPlaceholderArt,
  FabricButtonPin,
  WashiTape,
} from './ScrapbookArt';

interface CharacterProfileModalProps {
  character: CharacterPublic;
  adminToken: string | null;
  onClose: () => void;
  onToggleFavorite: (charId: string) => void;
  onRecordClick: (charId: string) => Promise<void>;
  onCommentAdded: () => void;
}

export function CharacterProfileModal({
  character,
  adminToken,
  onClose,
  onToggleFavorite,
  onRecordClick,
  onCommentAdded,
}: CharacterProfileModalProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [unlockPass, setUnlockPass] = useState('');
  const [unlockError, setUnlockError] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [unlockedUrls, setUnlockedUrls] = useState<{ characterUrl: string; plotUrl: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<'char' | 'plot' | null>(null);

  const [authorName, setAuthorName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const resolvedAvatar = resolveImageUrl(character.avatarUrl);
  const showNew = isNewCharacter(character.createdAt);

  const effectiveCharUrl = character.isPrivate
    ? unlockedUrls?.characterUrl || ''
    : character.characterUrl;
  const effectivePlotUrl = character.isPrivate
    ? unlockedUrls?.plotUrl || ''
    : character.plotUrl;
  const isLockedForUser = character.isPrivate && !unlockedUrls;

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError('');
    setUnlocking(true);
    try {
      const res = await fetch(`/api/characters/${character.id}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: unlockPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUnlockError(data.error || 'Chưa mở khóa được rồi, cậu thử lại nhé.');
      } else {
        setUnlockedUrls({
          characterUrl: data.characterUrl || '',
          plotUrl: data.plotUrl || '',
        });
        setUnlockPass('');
      }
    } catch {
      setUnlockError('Lỗi kết nối, cậu thử lại sau nhé.');
    } finally {
      setUnlocking(false);
    }
  };

  const handleExternalClick = async (url: string) => {
    if (!url) return;
    await onRecordClick(character.id);
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
  };

  const handleCopyLink = async (url: string, key: 'char' | 'plot') => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // ignore clipboard errors
    }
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
      const data = await res.json();
      if (!res.ok) {
        setCommentError(data.error || 'Không gửi được lời nhắn.');
      } else {
        setCommentText('');
        onCommentAdded();
      }
    } catch {
      setCommentError('Lỗi kết nối mạng.');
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
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#152418]/60 p-0 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-gentle-pop torn-paper-card paper-grid relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl sm:rounded-3xl p-5 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <WashiTape variant="green" className="hidden sm:block absolute left-10 -top-3 w-24 -rotate-3" />
        <FabricButtonPin color="#F2A7C3" size={26} className="hidden sm:block absolute right-14 -top-2.5 rotate-12" />

        {/* Header close row */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#5E8C4E] dark:text-[#B9DC9A]">
            {showNew && (
              <span className="rounded-sm bg-[#D46F96] px-2 py-0.5 font-cute text-xs font-bold text-white">
                Mới ra
              </span>
            )}
            <span>Hồ sơ nhân vật</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hồ sơ"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#CDEBD6]/60 text-[#34543A] hover:bg-[#CDEBD6] dark:bg-[#2a4430] dark:text-[#EDF6EE]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main Split Profile */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="polaroid-card rounded-xl p-2.5 -rotate-1">
              <div className="aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#CDEBD6]/40 dark:bg-[#1b2d1f]">
                {resolvedAvatar && !imgFailed ? (
                  <img
                    src={resolvedAvatar}
                    alt={character.name}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <CharacterPlaceholderArt name={character.name} />
                )}
              </div>
            </div>

            {/* Real Stats Row */}
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-white/85 px-4 py-3 text-sm tabular-nums border border-[#8DBB74]/25 dark:bg-[#233828] dark:border-[#CDEBD6]/15">
              <span className="inline-flex items-center gap-1.5" title="Lượt mở link">
                <MousePointerClick className="h-4 w-4 text-[#5E8C4E] dark:text-[#B9DC9A]" />
                <strong>{character.clicks}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5" title="Lời nhắn">
                <MessageCircle className="h-4 w-4 text-[#5E8C4E] dark:text-[#B9DC9A]" />
                <strong>{character.comments.length}</strong>
              </span>
              <button
                type="button"
                onClick={() => onToggleFavorite(character.id)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 font-bold transition-colors ${
                  character.isFavorited
                    ? 'bg-[#F8D6E0] text-[#A8486D] dark:bg-[#583344] dark:text-[#F8D6E0]'
                    : 'bg-[#CDEBD6]/60 text-[#34543A] hover:bg-[#F8D6E0]/70 dark:bg-[#2e4b34] dark:text-[#EDF6EE]'
                }`}
              >
                <Heart className={`h-4 w-4 ${character.isFavorited ? 'fill-current' : ''}`} />
                <span>{character.favoriteCount}</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col">
            <h2 className="font-display text-3xl text-[#3F6B3A] dark:text-[#CDEBD6]">
              {character.name}
            </h2>

            {character.tags.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {character.tags.map((tag) => {
                  const isMature = /^(nsfw|r18|18\+)$/i.test(tag.trim());
                  return (
                    <span
                      key={tag}
                      className={`inline-block rounded-md border border-dashed px-2.5 py-0.5 text-xs font-bold leading-snug ${
                        isMature
                          ? 'border-[#E59CB6] bg-[#FCE7EE] text-[#9A3558] dark:border-[#d48ba6]/55 dark:bg-[#4c2b38] dark:text-[#f7cedc]'
                          : 'border-[#8DBB74]/55 bg-[#EAF6EE] text-[#3F6B3A] dark:border-[#8DBB74]/40 dark:bg-[#28422f] dark:text-[#CDEBD6]'
                      }`}
                    >
                      {tag}
                    </span>
                  );
                })}
              </div>
            )}

            <div className="mt-4 rounded-2xl bg-white/90 p-5 text-base leading-relaxed text-[#34543A] border border-[#8DBB74]/25 dark:bg-[#233828] dark:border-[#CDEBD6]/15 dark:text-[#EDF6EE]">
              <p className="whitespace-pre-line">
                {character.fullDescription || character.shortDescription || 'Hồ sơ đang được Thymine viết tiếp.'}
              </p>
            </div>

            {/* Private Unlock Box OR Link Buttons */}
            <div className="mt-5 space-y-3">
              {isLockedForUser ? (
                <form
                  onSubmit={handleUnlock}
                  className="rounded-2xl border-2 border-dashed border-[#8DBB74] bg-[#F5E7A8]/35 p-4 dark:border-[#8DBB74]/70 dark:bg-[#3a3622]/45"
                >
                  <div className="flex items-start gap-2.5">
                    <Lock className="mt-1 h-5 w-5 shrink-0 text-[#3F6B3A] dark:text-[#F5E7A8]" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <p className="font-cute text-lg font-bold text-[#3F6B3A] dark:text-[#F5E7A8]">
                        {character.lockTitle || 'Hồ sơ riêng tư · Cần mật khẩu mở link'}
                      </p>
                      {character.lockHint && (
                        <p className="text-sm text-[#4E6F53] dark:text-[#EDF6EE]">
                          <strong>Gợi ý:</strong> {character.lockHint}
                        </p>
                      )}
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <input
                          type="password"
                          value={unlockPass}
                          onChange={(e) => setUnlockPass(e.target.value)}
                          placeholder="Nhập mật khẩu mở khóa..."
                          className="flex-1 min-h-[44px] rounded-xl border border-[#8DBB74]/60 bg-white px-3.5 text-base text-[#34543A] focus:outline-none focus:ring-2 focus:ring-[#5E8C4E] dark:bg-[#1c2e20] dark:text-[#EDF6EE]"
                        />
                        <button
                          type="submit"
                          disabled={unlocking}
                          className="fabric-btn inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#5E8C4E] px-5 font-bold text-[#FBF3EA] disabled:opacity-60"
                        >
                          <KeyRound className="h-4 w-4" />
                          <span>{unlocking ? 'Đang kiểm tra...' : 'Mở khóa'}</span>
                        </button>
                      </div>
                      {unlockError && (
                        <p className="text-sm font-semibold text-[#C85A82] dark:text-[#F2A7C3]">
                          {unlockError}
                        </p>
                      )}
                    </div>
                  </div>
                </form>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-stretch gap-2">
                    <button
                      type="button"
                      disabled={!effectiveCharUrl}
                      onClick={() => handleExternalClick(effectiveCharUrl)}
                      className={`fabric-btn flex flex-1 min-h-[48px] items-center justify-center gap-2 rounded-full px-5 text-base font-bold ${
                        effectiveCharUrl
                          ? 'bg-[#5E8C4E] text-[#FBF3EA] hover:bg-[#3F6B3A]'
                          : 'cursor-not-allowed bg-[#CDEBD6]/60 text-[#5E8C4E] opacity-75 dark:bg-[#2a4230] dark:text-[#B9DC9A]'
                      }`}
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>
                        {effectiveCharUrl ? character.linkLabel || 'Gặp gỡ nhân vật' : 'Chưa gắn link nhân vật'}
                      </span>
                    </button>
                    {effectiveCharUrl && (
                      <button
                        type="button"
                        onClick={() => handleCopyLink(effectiveCharUrl, 'char')}
                        aria-label="Sao chép link nhân vật để dán lên Google"
                        title="Sao chép link nhân vật"
                        className="fabric-btn flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#8DBB74] bg-[#FFFCF7] text-[#3F6B3A] hover:bg-[#CDEBD6]/60 dark:border-[#8DBB74]/60 dark:bg-[#223828] dark:text-[#CDEBD6]"
                      >
                        {copiedKey === 'char' ? (
                          <Check className="h-5 w-5 text-[#3F6B3A] dark:text-[#B9DC9A]" />
                        ) : (
                          <Copy className="h-5 w-5" />
                        )}
                      </button>
                    )}
                  </div>

                  {effectivePlotUrl ? (
                    <div className="flex items-stretch gap-2">
                      <button
                        type="button"
                        onClick={() => handleExternalClick(effectivePlotUrl)}
                        className="fabric-btn flex flex-1 min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-[#F2A7C3] bg-[#F8D6E0] px-5 text-base font-bold text-[#7A3550] hover:bg-[#F2A7C3]/75 dark:border-[#F2A7C3]/60 dark:bg-[#4c303c] dark:text-[#F8D6E0]"
                      >
                        <ExternalLink className="h-4 w-4" />
                        <span>Đọc plot Facebook</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyLink(effectivePlotUrl, 'plot')}
                        aria-label="Sao chép link plot"
                        title="Sao chép link plot"
                        className="fabric-btn flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#F2A7C3] bg-[#FFFCF7] text-[#7A3550] hover:bg-[#F8D6E0]/70 dark:border-[#F2A7C3]/60 dark:bg-[#3d2932] dark:text-[#F8D6E0]"
                      >
                        {copiedKey === 'plot' ? (
                          <Check className="h-5 w-5 text-[#7A3550] dark:text-[#F8D6E0]" />
                        ) : (
                          <Copy className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  ) : (
                    <span className="flex min-h-[44px] items-center justify-center rounded-full border border-dashed border-[#8DBB74]/50 px-4 text-sm text-[#5E8C4E] dark:text-[#B9DC9A]">
                      Plot đang cập nhật
                    </span>
                  )}

                  {copiedKey && (
                    <p className="text-center font-note text-sm font-bold text-[#3F6B3A] dark:text-[#B9DC9A]">
                      Đã sao chép link! Cậu có thể dán thẳng lên trình duyệt nhé.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Feedback / Comments Section */}
        <div className="mt-8 border-t-2 border-dashed border-[#8DBB74]/40 pt-6">
          <h3 className="font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
            Lời nhắn & cảm nhận ({character.comments.length})
          </h3>

          <form onSubmit={handleSubmitComment} className="mt-4 space-y-3 rounded-2xl bg-white/85 p-4 border border-[#8DBB74]/25 dark:bg-[#233828] dark:border-[#CDEBD6]/15">
            <input
              type="text"
              maxLength={50}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Tên của cậu (để trống sẽ là Khách ghé hiên)"
              className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/50 bg-[#FFFCF7] px-3.5 text-base text-[#34543A] focus:outline-none focus:ring-2 focus:ring-[#5E8C4E] dark:bg-[#1c2e20] dark:text-[#EDF6EE]"
            />
            <textarea
              rows={3}
              maxLength={1000}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Gửi vài dòng feedback đáng yêu về nhân vật nhé..."
              className="w-full rounded-xl border border-[#8DBB74]/50 bg-[#FFFCF7] px-3.5 py-2.5 text-base text-[#34543A] focus:outline-none focus:ring-2 focus:ring-[#5E8C4E] dark:bg-[#1c2e20] dark:text-[#EDF6EE]"
            />
            {commentError && (
              <p className="text-sm font-semibold text-[#C85A82] dark:text-[#F2A7C3]">{commentError}</p>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="fabric-btn inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#5E8C4E] px-5 text-base font-bold text-[#FBF3EA] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? 'Đang gửi...' : 'Gửi lời nhắn'}</span>
              </button>
            </div>
          </form>

          <div className="mt-4 space-y-3">
            {character.comments.length === 0 ? (
              <p className="py-5 text-center font-note text-base text-[#5E8C4E] dark:text-[#B9DC9A]">
                Chưa có lời nhắn nào cho nhân vật này — cậu hãy là người đầu tiên nhé.
              </p>
            ) : (
              character.comments.map((cmt) => (
                <div
                  key={cmt.id}
                  className="rounded-2xl bg-[#FFFCF7]/95 p-4 border border-[#8DBB74]/25 dark:bg-[#223828] dark:border-[#CDEBD6]/15"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-cute text-base font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                        {cmt.authorName}
                      </span>
                      {cmt.isAdmin && (
                        <span className="ml-2 rounded-sm bg-[#F8D6E0] px-1.5 py-0.5 text-xs font-bold text-[#A8486D]">
                          Quản trị
                        </span>
                      )}
                      <span className="ml-2 text-xs text-[#5E8C4E] dark:text-[#B9DC9A]">
                        {formatDateTime(cmt.createdAt)}
                      </span>
                    </div>
                    {cmt.canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(cmt.id)}
                        aria-label="Xóa lời nhắn"
                        className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-full text-[#C85A82] hover:bg-[#F8D6E0]/60"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-[#34543A] dark:text-[#EDF6EE]">
                    {cmt.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
