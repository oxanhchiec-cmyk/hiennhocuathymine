import React, { useState } from 'react';
import { MessageSquare, Plus, Send, Trash2, Edit3, X, Check } from 'lucide-react';
import { ForumTopic, NoteColor, SiteConfig } from '../types';
import { formatDateTime } from '../utils/links';
import { ChamomileSvg, FabricButtonPin, WashiTape } from './ScrapbookArt';

interface ForumBoardProps {
  topics: ForumTopic[];
  siteConfig: SiteConfig;
  adminToken: string | null;
  onRefresh: () => void;
}

const NOTE_STYLES: Record<NoteColor, string> = {
  cream: 'bg-[#FFFDF5] border-[#E8DEC8] dark:bg-[#263729] dark:border-[#49634d]',
  mint: 'bg-[#E1F4E7] border-[#B6DEC3] dark:bg-[#213b29] dark:border-[#3e6b4c]',
  pink: 'bg-[#FDEBF1] border-[#F2C3D4] dark:bg-[#3d2932] dark:border-[#6e4557]',
  butter: 'bg-[#FDF6CF] border-[#E8DC9D] dark:bg-[#3a3621] dark:border-[#665f39]',
  sage: 'bg-[#E6F1DA] border-[#C1D9A8] dark:bg-[#283a24] dark:border-[#496942]',
};

const COLOR_OPTIONS: { value: NoteColor; label: string; swatch: string }[] = [
  { value: 'mint', label: 'Xanh mint', swatch: 'bg-[#CDEBD6]' },
  { value: 'pink', label: 'Hồng phấn', swatch: 'bg-[#F8D6E0]' },
  { value: 'butter', label: 'Vàng bơ', swatch: 'bg-[#F5E7A8]' },
  { value: 'sage', label: 'Xanh non', swatch: 'bg-[#B9DC9A]' },
  { value: 'cream', label: 'Kem sữa', swatch: 'bg-[#FBF3EA]' },
];

const NOTE_TILTS = ['-rotate-[1.2deg]', 'rotate-[1deg]', '-rotate-[0.6deg]', 'rotate-[1.4deg]'];
const PIN_COLORS = ['#F2A7C3', '#5E8C4E', '#F5E7A8', '#8DBB74'];

export function ForumBoard({ topics, siteConfig, adminToken, onRefresh }: ForumBoardProps) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState<NoteColor>('mint');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);
  const [replyAuthor, setReplyAuthor] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyError, setReplyError] = useState('');

  const [editingTopic, setEditingTopic] = useState<ForumTopic | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editColor, setEditColor] = useState<NoteColor>('mint');

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim() || !content.trim()) {
      setError('Vui lòng nhập đầy đủ tiêu đề và nội dung.');
      return;
    }
    setSubmitting(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      const res = await fetch('/api/forum/topics', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          authorName: authorName.trim(),
          title: title.trim(),
          content: content.trim(),
          color,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Chưa đăng được bài.');
      } else {
        setTitle('');
        setContent('');
        setComposerOpen(false);
        onRefresh();
      }
    } catch {
      setError('Lỗi kết nối mạng.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTopic = async (id: string) => {
    try {
      const headers: Record<string, string> = {};
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      const res = await fetch(`/api/forum/topics/${id}`, {
        method: 'DELETE',
        headers,
      });
      if (res.ok) {
        if (expandedTopicId === id) setExpandedTopicId(null);
        onRefresh();
      }
    } catch {
      // ignore
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTopic || !adminToken) return;
    try {
      const res = await fetch(`/api/forum/topics/${editingTopic.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          title: editTitle.trim(),
          content: editContent.trim(),
          color: editColor,
        }),
      });
      if (res.ok) {
        setEditingTopic(null);
        onRefresh();
      }
    } catch {
      // ignore
    }
  };

  const handleAddReply = async (e: React.FormEvent, topicId: string) => {
    e.preventDefault();
    setReplyError('');
    if (!replyText.trim()) {
      setReplyError('Hãy nhập lời trả lời nhé.');
      return;
    }
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      const res = await fetch(`/api/forum/topics/${topicId}/replies`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          authorName: replyAuthor.trim(),
          content: replyText.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReplyError(data.error || 'Chưa gửi được trả lời.');
      } else {
        setReplyText('');
        onRefresh();
      }
    } catch {
      setReplyError('Lỗi kết nối mạng.');
    }
  };

  const handleDeleteReply = async (topicId: string, replyId: string) => {
    try {
      const headers: Record<string, string> = {};
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      const res = await fetch(`/api/forum/topics/${topicId}/replies/${replyId}`, {
        method: 'DELETE',
        headers,
      });
      if (res.ok) onRefresh();
    } catch {
      // ignore
    }
  };

  return (
    <section className="board-polka relative min-h-[70vh] rounded-3xl border-2 border-dashed border-[#8DBB74]/45 p-5 sm:p-8 shadow-inner">
      <WashiTape variant="pink" className="absolute left-8 -top-3 w-24 -rotate-3" />
      <WashiTape variant="green" className="hidden sm:block absolute right-10 -top-3 w-20 rotate-6" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-dashed border-[#8DBB74]/45">
        <div>
          <h2 className="font-display text-3xl text-[#3F6B3A] dark:text-[#CDEBD6]">
            {siteConfig.shareIdeaTitle || 'Share Idea'}
          </h2>
          {siteConfig.shareIdeaSubtitle && (
            <p className="mt-1 whitespace-pre-line text-base text-[#4E6F53] dark:text-[#D5E6D8]">
              {siteConfig.shareIdeaSubtitle}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setComposerOpen((prev) => !prev)}
          className="fabric-btn inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#5E8C4E] px-6 text-base font-bold text-[#FBF3EA] hover:bg-[#3F6B3A]"
        >
          {composerOpen ? <X className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          <span>{composerOpen ? 'Đóng khung' : 'Gửi idea mới'}</span>
        </button>
      </div>

      {/* New topic sticky composer */}
      {composerOpen && (
        <form
          onSubmit={handleCreateTopic}
          className="animate-gentle-pop torn-paper-card paper-grid relative mt-6 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              maxLength={50}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Tên hiển thị của bạn"
              className="min-h-[46px] rounded-xl border border-[#8DBB74]/50 bg-white px-4 text-base text-[#34543A] focus:outline-none focus:ring-2 focus:ring-[#5E8C4E] dark:bg-[#1c2e20] dark:text-[#EDF6EE]"
            />
            <input
              type="text"
              maxLength={120}
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tiêu đề idea hoặc chủ đề bạn muốn gửi"
              className="min-h-[46px] rounded-xl border border-[#8DBB74]/50 bg-white px-4 text-base text-[#34543A] focus:outline-none focus:ring-2 focus:ring-[#5E8C4E] dark:bg-[#1c2e20] dark:text-[#EDF6EE]"
            />
          </div>

          <textarea
            rows={4}
            maxLength={2000}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Kể cho Thymine nghe idea nhân vật, cốt truyện hoặc điều bạn muốn Thy thực hiện nhé..."
            className="w-full rounded-xl border border-[#8DBB74]/50 bg-white px-4 py-3 text-base text-[#34543A] focus:outline-none focus:ring-2 focus:ring-[#5E8C4E] dark:bg-[#1c2e20] dark:text-[#EDF6EE]"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-[#5E8C4E] dark:text-[#B9DC9A]">Màu giấy note:</span>
              {COLOR_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setColor(opt.value)}
                  aria-label={opt.label}
                  className={`h-8 w-8 rounded-full border-2 transition-transform ${opt.swatch} ${
                    color === opt.value
                      ? 'scale-110 border-[#3F6B3A] ring-2 ring-[#F2A7C3]'
                      : 'border-white'
                  }`}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="fabric-btn inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#5E8C4E] px-6 text-base font-bold text-[#FBF3EA] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? 'Đang gửi...' : 'Ghim idea'}</span>
            </button>
          </div>
          {error && <p className="text-sm font-semibold text-[#C85A82] dark:text-[#F2A7C3]">{error}</p>}
        </form>
      )}

      {/* Admin edit modal */}
      {editingTopic && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#152418]/60 p-4 backdrop-blur-sm"
          onClick={() => setEditingTopic(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="torn-paper-card paper-grid w-full max-w-lg rounded-3xl p-6 space-y-4"
          >
            <h3 className="font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
              Chỉnh sửa bài đăng
            </h3>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/60 bg-white px-3.5 text-base dark:bg-[#1c2e20]"
            />
            <textarea
              rows={5}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full rounded-xl border border-[#8DBB74]/60 bg-white px-3.5 py-2.5 text-base dark:bg-[#1c2e20]"
            />
            <div className="flex items-center gap-2">
              {COLOR_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setEditColor(opt.value)}
                  className={`h-8 w-8 rounded-full border-2 ${opt.swatch} ${
                    editColor === opt.value ? 'border-[#3F6B3A] scale-110' : 'border-white'
                  }`}
                />
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingTopic(null)}
                className="min-h-[42px] rounded-full border border-[#8DBB74]/60 px-5 font-semibold"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="fabric-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#5E8C4E] px-5 font-bold text-[#FBF3EA]"
              >
                <Check className="h-4 w-4" />
                Lưu thay đổi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pinned sticky notes grid */}
      {topics.length === 0 ? (
        <div className="py-16 text-center">
          <ChamomileSvg size={42} className="mx-auto mb-3 opacity-80" />
          <p className="font-cute text-xl text-[#3F6B3A] dark:text-[#CDEBD6]">
            Chưa có idea nào được ghim nè
          </p>
          <p className="mt-1 font-note text-base text-[#5E8C4E] dark:text-[#B9DC9A]">
            Bạn hãy là người đầu tiên gửi một ý tưởng xinh xắn cho Thymine thực hiện nhé!
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic, idx) => {
            const isExpanded = expandedTopicId === topic.id;
            const noteStyle = NOTE_STYLES[topic.color] || NOTE_STYLES.mint;
            const tilt = isExpanded ? 'rotate-0' : NOTE_TILTS[idx % NOTE_TILTS.length];
            const pinColor = PIN_COLORS[idx % PIN_COLORS.length];

            return (
              <article
                key={topic.id}
                className={`relative flex flex-col rounded-xl border-2 p-5 pt-6 shadow-md transition-transform duration-200 hover:rotate-0 hover:-translate-y-1 ${noteStyle} ${tilt} ${
                  isExpanded ? 'md:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <FabricButtonPin
                  color={pinColor}
                  size={26}
                  className="absolute left-1/2 -top-3.5 -translate-x-1/2"
                />
                <ChamomileSvg size={22} className="absolute -right-2 -bottom-2 opacity-85" />

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm text-[#5E8C4E] dark:text-[#B9DC9A]">
                      <span className="font-cute font-bold text-[#3F6B3A] dark:text-[#EDF6EE]">
                        {topic.authorName}
                      </span>
                      {topic.isAdmin && (
                        <span className="rounded-sm bg-[#D46F96] px-1.5 py-0.5 text-xs font-bold text-white">
                          Quản trị
                        </span>
                      )}
                      <span>·</span>
                      <span className="text-xs">{formatDateTime(topic.createdAt)}</span>
                    </div>
                    <h3 className="mt-2 font-cute text-xl font-bold leading-snug text-[#34543A] dark:text-[#EDF6EE]">
                      {topic.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {adminToken && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTopic(topic);
                          setEditTitle(topic.title);
                          setEditContent(topic.content);
                          setEditColor(topic.color);
                        }}
                        aria-label="Sửa bài đăng"
                        className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-full text-[#3F6B3A] hover:bg-white/60 dark:text-[#CDEBD6]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                    )}
                    {topic.canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDeleteTopic(topic.id)}
                        aria-label="Xóa ghi chú"
                        className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-full text-[#C85A82] hover:bg-white/60"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-[#34543A] dark:text-[#EDF6EE]">
                  {topic.content}
                </p>

                <div className="mt-4 pt-3 border-t border-dashed border-[#34543A]/15 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setExpandedTopicId(isExpanded ? null : topic.id);
                      setReplyError('');
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white/75 px-3.5 text-sm font-bold text-[#3F6B3A] hover:bg-white dark:bg-[#1a2b1d]/75 dark:text-[#CDEBD6]"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>
                      {isExpanded ? 'Ẩn trả lời' : `Trả lời (${topic.replies.length})`}
                    </span>
                  </button>
                </div>

                {isExpanded && (
                  <div className="mt-4 space-y-3 border-t border-dashed border-[#34543A]/15 pt-4">
                    {topic.replies.length === 0 ? (
                      <p className="font-note text-sm text-[#5E8C4E] dark:text-[#B9DC9A]">
                        Chưa có phản hồi nào cho mẩu note này.
                      </p>
                    ) : (
                      <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                        {topic.replies.map((r) => (
                          <div
                            key={r.id}
                            className="rounded-xl bg-white/80 p-3 text-sm dark:bg-[#1b2d1f]/80"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="font-cute font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                                  {r.authorName}
                                </span>
                                {r.isAdmin && (
                                  <span className="ml-1.5 rounded-sm bg-[#D46F96] px-1 py-0.5 text-[11px] font-bold text-white">
                                    Admin
                                  </span>
                                )}
                                <span className="ml-2 text-xs opacity-70">
                                  {formatDateTime(r.createdAt)}
                                </span>
                              </div>
                              {r.canDelete && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteReply(topic.id, r.id)}
                                  aria-label="Xóa phản hồi"
                                  className="text-[#C85A82] hover:opacity-80"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                            <p className="mt-1 whitespace-pre-line text-[15px] text-[#34543A] dark:text-[#EDF6EE]">
                              {r.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    <form onSubmit={(e) => handleAddReply(e, topic.id)} className="space-y-2 pt-2">
                      <input
                        type="text"
                        maxLength={50}
                        value={replyAuthor}
                        onChange={(e) => setReplyAuthor(e.target.value)}
                        placeholder="Tên của bạn (tùy chọn)"
                        className="w-full min-h-[40px] rounded-xl border border-[#8DBB74]/40 bg-white/95 px-3 text-sm dark:bg-[#1a2c1e]"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={1200}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Viết phản hồi..."
                          className="flex-1 min-h-[42px] rounded-xl border border-[#8DBB74]/40 bg-white/95 px-3 text-sm dark:bg-[#1a2c1e]"
                        />
                        <button
                          type="submit"
                          className="fabric-btn flex min-h-[42px] min-w-[44px] items-center justify-center rounded-xl bg-[#5E8C4E] px-3 text-[#FBF3EA]"
                        >
                          <Send className="h-4 w-4" />
                        </button>
                      </div>
                      {replyError && (
                        <p className="text-xs font-semibold text-[#C85A82]">{replyError}</p>
                      )}
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
