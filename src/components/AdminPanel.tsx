import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  BookMarked,
  Edit3,
  FolderOpen,
  ImagePlus,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  Music,
  Plus,
  Save,
  Settings,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  Announcement,
  CharacterAdmin,
  CharacterPublic,
  ForumTopic,
  MusicTrack,
  NoteColor,
  SiteConfig,
  StatsSummary,
  TipItem,
  TrackSourceType,
} from '../types';
import { detectMusicSource, formatDateTime, resolveImageUrl } from '../utils/links';
import { ChamomileSvg, WashiTape } from './ScrapbookArt';

interface AdminPanelProps {
  adminToken: string | null;
  adminConfigured: boolean;
  adminEnvManaged: boolean;
  siteConfig: SiteConfig;
  tags: string[];
  tracks: MusicTrack[];
  announcements: Announcement[];
  topics: ForumTopic[];
  charactersPublic: CharacterPublic[];
  tips: TipItem[];
  stats: StatsSummary;
  onAuthSuccess: (token: string) => void;
  onLogout: () => void;
  onRefreshAll: () => void;
}

type AdminTab =
  | 'stats'
  | 'characters'
  | 'tags'
  | 'music'
  | 'announcements'
  | 'moderation'
  | 'tips'
  | 'config';

const EMPTY_CHAR_FORM = {
  id: '',
  name: '',
  shortDescription: '',
  fullDescription: '',
  avatarUrl: '',
  tags: [] as string[],
  plotUrl: '',
  characterUrl: '',
  linkLabel: 'Gặp gỡ nhân vật',
  isPrivate: false,
  lockTitle: '',
  lockHint: '',
  lockPassword: '',
};

export function AdminPanel({
  adminToken,
  adminConfigured,
  adminEnvManaged,
  siteConfig,
  tags,
  tracks,
  announcements,
  topics,
  charactersPublic,
  tips,
  stats,
  onAuthSuccess,
  onLogout,
  onRefreshAll,
}: AdminPanelProps) {
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('stats');
  const [toast, setToast] = useState('');

  // Admin full character list (includes raw URLs)
  const [adminChars, setAdminChars] = useState<CharacterAdmin[]>([]);
  const [charForm, setCharForm] = useState(EMPTY_CHAR_FORM);
  const [charError, setCharError] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadAvatarError, setUploadAvatarError] = useState('');
  const [customTagInput, setCustomTagInput] = useState('');
  const [addingCustomTag, setAddingCustomTag] = useState(false);

  // Tags
  const [newTag, setNewTag] = useState('');

  // Music
  const [trackId, setTrackId] = useState('');
  const [trackTitle, setTrackTitle] = useState('');
  const [trackArtist, setTrackArtist] = useState('');
  const [trackUrl, setTrackUrl] = useState('');
  const [trackSource, setTrackSource] = useState<TrackSourceType>('spotify');
  const [trackError, setTrackError] = useState('');

  // Announcements
  const [annId, setAnnId] = useState('');
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');

  // Tips
  const [tipId, setTipId] = useState('');
  const [tipCat, setTipCat] = useState<'tip' | 'command'>('tip');
  const [tipTitle, setTipTitle] = useState('');
  const [tipContent, setTipContent] = useState('');
  const [tipCode, setTipCode] = useState('');

  // Moderation inline edit for Share Idea
  const [editTopicId, setEditTopicId] = useState('');
  const [editTopicTitle, setEditTopicTitle] = useState('');
  const [editTopicContent, setEditTopicContent] = useState('');
  const [editTopicColor, setEditTopicColor] = useState<NoteColor>('mint');

  // Site Config
  const [cfg, setCfg] = useState<SiteConfig>(siteConfig);

  useEffect(() => {
    setCfg(siteConfig);
  }, [siteConfig]);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  };

  const loadAdminChars = async () => {
    if (!adminToken) return;
    try {
      const res = await fetch('/api/admin/characters', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        const data = (await res.json()) as CharacterAdmin[];
        setAdminChars(data);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (adminToken) {
      loadAdminChars();
    }
  }, [adminToken, charactersPublic.length]);

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${adminToken || ''}`,
  });

  // --- Auth Handlers ---
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const endpoint = adminConfigured ? '/api/admin/login' : '/api/admin/setup';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Không xác minh được mật khẩu.');
      } else if (data.token) {
        setPasswordInput('');
        onAuthSuccess(data.token);
        showNotice(adminConfigured ? 'Đăng nhập quản trị thành công!' : 'Đã thiết lập mật khẩu quản trị.');
      }
    } catch {
      setAuthError('Lỗi kết nối máy chủ.');
    } finally {
      setAuthLoading(false);
    }
  };

  // --- Character CRUD ---
  const handleSaveChar = async (e: React.FormEvent) => {
    e.preventDefault();
    setCharError('');
    if (!charForm.name.trim()) {
      setCharError('Vui lòng nhập tên nhân vật.');
      return;
    }
    const isEdit = Boolean(charForm.id);
    const url = isEdit ? `/api/admin/characters/${charForm.id}` : '/api/admin/characters';
    try {
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: authHeaders(),
        body: JSON.stringify(charForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setCharError(data.error || 'Lưu nhân vật thất bại.');
      } else {
        setCharForm(EMPTY_CHAR_FORM);
        await loadAdminChars();
        onRefreshAll();
        showNotice(isEdit ? 'Đã cập nhật hồ sơ nhân vật.' : 'Đã đăng nhân vật mới!');
      }
    } catch {
      setCharError('Lỗi kết nối mạng.');
    }
  };

  const compressImageIfNeeded = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không đọc được tệp ảnh.'));
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        if (!result) {
          reject(new Error('Dữ liệu ảnh trống.'));
          return;
        }
        // Keep animated GIFs or already-small files intact
        if (file.type === 'image/gif' || file.size <= 1.2 * 1024 * 1024) {
          resolve(result);
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(result);
        img.onload = () => {
          const MAX_SIDE = 1280;
          let { width, height } = img;
          if (width > MAX_SIDE || height > MAX_SIDE) {
            const scale = Math.min(MAX_SIDE / width, MAX_SIDE / height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(result);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.86));
        };
        img.src = result;
      };
      reader.readAsDataURL(file);
    });

  const handleAvatarFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadAvatarError('');
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setUploadAvatarError('Vui lòng chọn ảnh định dạng JPG, PNG, WebP hoặc GIF.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setUploadAvatarError('Ảnh quá lớn (tối đa 15MB trước khi tối ưu).');
      return;
    }
    setUploadingAvatar(true);
    try {
      const dataUrl = await compressImageIfNeeded(file);
      const res = await fetch('/api/admin/upload-image', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadAvatarError(data.error || 'Tải ảnh lên thất bại.');
      } else if (data.url) {
        setCharForm((prev) => ({ ...prev, avatarUrl: data.url }));
        showNotice('Đã tải ảnh đại diện lên thành công!');
      }
    } catch {
      setUploadAvatarError('Lỗi kết nối khi tải ảnh.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleEditChar = (c: CharacterAdmin) => {
    setCharForm({
      id: c.id,
      name: c.name,
      shortDescription: c.shortDescription,
      fullDescription: c.fullDescription,
      avatarUrl: c.avatarUrl,
      tags: c.tags,
      plotUrl: c.rawPlotUrl,
      characterUrl: c.rawCharacterUrl,
      linkLabel: c.linkLabel || 'Gặp gỡ nhân vật',
      isPrivate: c.isPrivate,
      lockTitle: c.lockTitle,
      lockHint: c.lockHint,
      lockPassword: '',
    });
    setCharError('');
  };

  const handleDeleteChar = async (id: string) => {
    const res = await fetch(`/api/admin/characters/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      if (charForm.id === id) setCharForm(EMPTY_CHAR_FORM);
      await loadAdminChars();
      onRefreshAll();
      showNotice('Đã xóa nhân vật.');
    }
  };

  const toggleFormTag = (tag: string) => {
    setCharForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
    }));
  };

  const handleAddInlineTag = async () => {
    const cleaned = customTagInput.trim().slice(0, 40);
    if (!cleaned) return;
    setAddingCustomTag(true);
    try {
      const res = await fetch('/api/admin/tags', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ tag: cleaned }),
      });
      if (res.ok) {
        setCharForm((prev) => ({
          ...prev,
          tags: prev.tags.some((t) => t.toLowerCase() === cleaned.toLowerCase())
            ? prev.tags
            : [...prev.tags, cleaned],
        }));
        setCustomTagInput('');
        onRefreshAll();
        showNotice(`Đã thêm và chọn thẻ "${cleaned}".`);
      }
    } catch {
      // ignore network error
    } finally {
      setAddingCustomTag(false);
    }
  };

  // --- Tags CRUD ---
  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTag.trim()) return;
    const res = await fetch('/api/admin/tags', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ tag: newTag.trim() }),
    });
    if (res.ok) {
      setNewTag('');
      onRefreshAll();
      showNotice('Đã thêm thẻ mới.');
    }
  };

  const handleDeleteTag = async (tag: string) => {
    const res = await fetch(`/api/admin/tags/${encodeURIComponent(tag)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      onRefreshAll();
      showNotice('Đã xóa thẻ.');
    }
  };

  // --- Music CRUD ---
  const handleSaveTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError('');
    const detected = detectMusicSource(trackUrl);
    const finalSource = detected.valid ? detected.sourceType : trackSource;
    const finalUrl = detected.valid && finalSource !== 'builtin' ? trackUrl.trim() : trackUrl.trim();
    if (!trackTitle.trim() || !finalUrl) {
      setTrackError('Vui lòng nhập tên bài và đường dẫn.');
      return;
    }
    const isEdit = Boolean(trackId);
    const res = await fetch(isEdit ? `/api/admin/tracks/${trackId}` : '/api/admin/tracks', {
      method: isEdit ? 'PUT' : 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        title: trackTitle.trim(),
        artist: trackArtist.trim() || 'Góc nhạc Thymine',
        sourceType: finalSource,
        url: finalUrl,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setTrackError(data.error || 'Chưa lưu được bài hát.');
    } else {
      setTrackId('');
      setTrackTitle('');
      setTrackArtist('');
      setTrackUrl('');
      onRefreshAll();
      showNotice(isEdit ? 'Đã cập nhật bài hát.' : 'Đã thêm bài hát vào thư viện.');
    }
  };

  const handleDeleteTrack = async (id: string) => {
    const res = await fetch(`/api/admin/tracks/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      onRefreshAll();
      showNotice('Đã xóa bài hát.');
    }
  };

  // --- Announcements CRUD ---
  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;
    const isEdit = Boolean(annId);
    const res = await fetch(isEdit ? `/api/admin/announcements/${annId}` : '/api/admin/announcements', {
      method: isEdit ? 'PUT' : 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ title: annTitle.trim(), content: annContent.trim() }),
    });
    if (res.ok) {
      setAnnId('');
      setAnnTitle('');
      setAnnContent('');
      onRefreshAll();
      showNotice(isEdit ? 'Đã cập nhật thông báo.' : 'Đã gửi thông báo mới.');
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    const res = await fetch(`/api/admin/announcements/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      onRefreshAll();
      showNotice('Đã xóa thông báo.');
    }
  };

  // --- Tips CRUD ---
  const handleSaveTip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tipTitle.trim() || !tipContent.trim()) return;
    const isEdit = Boolean(tipId);
    const res = await fetch(isEdit ? `/api/admin/tips/${tipId}` : '/api/admin/tips', {
      method: isEdit ? 'PUT' : 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        category: tipCat,
        title: tipTitle.trim(),
        content: tipContent.trim(),
        code: tipCode.trim(),
      }),
    });
    if (res.ok) {
      setTipId('');
      setTipTitle('');
      setTipContent('');
      setTipCode('');
      onRefreshAll();
      showNotice(isEdit ? 'Đã cập nhật mục hướng dẫn.' : 'Đã thêm tips/lệnh mới.');
    }
  };

  const handleDeleteTip = async (id: string) => {
    const res = await fetch(`/api/admin/tips/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      onRefreshAll();
      showNotice('Đã xóa mục này.');
    }
  };

  // --- Site Config Save ---
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/config', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(cfg),
    });
    if (res.ok) {
      onRefreshAll();
      showNotice('Đã lưu cấu hình Header, Footer & Giới thiệu.');
    }
  };

  // --- Moderation Edit & Delete ---
  const handleSaveTopicEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTopicId || !editTopicTitle.trim() || !editTopicContent.trim()) return;
    const res = await fetch(`/api/forum/topics/${editTopicId}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({
        title: editTopicTitle.trim(),
        content: editTopicContent.trim(),
        color: editTopicColor,
      }),
    });
    if (res.ok) {
      setEditTopicId('');
      setEditTopicTitle('');
      setEditTopicContent('');
      onRefreshAll();
      showNotice('Đã cập nhật bài đăng Share Idea.');
    }
  };

  const handleDeleteTopic = async (id: string) => {
    const res = await fetch(`/api/forum/topics/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      if (editTopicId === id) setEditTopicId('');
      onRefreshAll();
      showNotice('Đã xóa ghi chú Share Idea.');
    }
  };

  const handleDeleteComment = async (charId: string, commentId: string) => {
    const res = await fetch(`/api/characters/${charId}/comments/${commentId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      onRefreshAll();
      showNotice('Đã xóa lời nhắn.');
    }
  };

  // --- Unauthenticated Lock Screen ---
  if (!adminToken) {
    return (
      <section className="paper-grid torn-paper-card relative mx-auto max-w-md rounded-3xl p-6 sm:p-8">
        <WashiTape variant="green" className="absolute left-8 -top-3 w-20 -rotate-3" />
        <ChamomileSvg size={28} className="absolute right-5 top-5 opacity-80" />

        <div className="text-center space-y-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#CDEBD6] text-[#3F6B3A] dark:bg-[#2a4530] dark:text-[#CDEBD6]">
            {adminConfigured ? <Lock className="h-7 w-7" /> : <KeyRound className="h-7 w-7" />}
          </div>
          <h2 className="font-display text-2xl text-[#3F6B3A] dark:text-[#CDEBD6]">
            {adminConfigured ? 'Bảng Quản Trị' : 'Thiết lập mật khẩu Admin'}
          </h2>
          <p className="text-base text-[#4E6F53] dark:text-[#D5E6D8]">
            {adminConfigured
              ? 'Nhập mật khẩu quản trị để mở tờ kế hoạch chỉnh sửa nội dung.'
              : adminEnvManaged
              ? 'Mật khẩu được quản lý từ biến môi trường máy chủ.'
              : 'Lần đầu mở góc quản trị: hãy tạo mật khẩu riêng của bạn (được mã hóa an toàn trên máy chủ).'}
          </p>
        </div>

        <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
          <input
            type="password"
            required
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            placeholder={adminConfigured ? 'Nhập mật khẩu...' : 'Tạo mật khẩu quản trị (từ 6 ký tự)'}
            className="w-full min-h-[48px] rounded-xl border-2 border-[#8DBB74]/60 bg-white px-4 text-base text-[#34543A] focus:outline-none focus:ring-2 focus:ring-[#5E8C4E] dark:bg-[#1c2e20] dark:text-[#EDF6EE]"
          />
          {authError && (
            <p className="text-sm font-semibold text-[#C85A82] dark:text-[#F2A7C3]">{authError}</p>
          )}
          <button
            type="submit"
            disabled={authLoading}
            className="fabric-btn w-full min-h-[48px] rounded-full bg-[#5E8C4E] text-base font-bold text-[#FBF3EA] hover:bg-[#3F6B3A] disabled:opacity-60"
          >
            {authLoading
              ? 'Đang xác minh...'
              : adminConfigured
              ? 'Xác minh & mở bảng'
              : 'Lưu mật khẩu & mở bảng'}
          </button>
        </form>
      </section>
    );
  }

  const tabs: { key: AdminTab; label: string; icon: React.ReactNode }[] = [
    { key: 'stats', label: 'Thống kê', icon: <BarChart3 className="h-4 w-4" /> },
    { key: 'characters', label: 'Nhân vật', icon: <Users className="h-4 w-4" /> },
    { key: 'tags', label: 'Thẻ (Tags)', icon: <Tag className="h-4 w-4" /> },
    { key: 'music', label: 'Nhạc', icon: <Music className="h-4 w-4" /> },
    { key: 'announcements', label: 'Thông báo', icon: <Bell className="h-4 w-4" /> },
    { key: 'moderation', label: 'Share Idea & Feedback', icon: <MessageSquare className="h-4 w-4" /> },
    { key: 'tips', label: 'Tips & Lệnh', icon: <BookMarked className="h-4 w-4" /> },
    { key: 'config', label: 'Header / Footer', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <section className="paper-grid torn-paper-card relative rounded-3xl p-4 sm:p-8">
      <WashiTape variant="butter" className="hidden sm:block absolute left-10 -top-3 w-24 -rotate-2" />

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-dashed border-[#8DBB74]/45">
        <div>
          <h2 className="font-display text-3xl text-[#3F6B3A] dark:text-[#CDEBD6]">
            Tờ Kế Hoạch Quản Trị
          </h2>
          <p className="text-sm text-[#5E8C4E] dark:text-[#B9DC9A]">
            Mọi thay đổi được đồng bộ trực tiếp tới tất cả người đang mở web.
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="fabric-btn inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border-2 border-[#F2A7C3] bg-[#F8D6E0] px-4 text-sm font-bold text-[#7A3550]"
        >
          <LogOut className="h-4 w-4" />
          <span>Khóa bảng</span>
        </button>
      </div>

      {toast && (
        <div className="animate-gentle-pop mt-4 rounded-xl bg-[#CDEBD6] px-4 py-2.5 text-sm font-bold text-[#34543A] dark:bg-[#2d4e34] dark:text-[#EDF6EE]">
          {toast}
        </div>
      )}

      {/* Tabs */}
      <div className="mt-5 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-sm font-bold transition-colors ${
              activeTab === tab.key
                ? 'bg-[#5E8C4E] text-[#FBF3EA] shadow-sm'
                : 'bg-white/80 text-[#34543A] hover:bg-[#CDEBD6]/60 dark:bg-[#233828] dark:text-[#CDEBD6]'
            }`}
          >
            {tab.icon}
            <span className="whitespace-nowrap">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="mt-6">
        {/* 1. STATS */}
        {activeTab === 'stats' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 tabular-nums">
              {[
                { label: 'Lượt truy cập web', value: stats.visits },
                { label: 'Nhân vật đã đăng', value: stats.totalCharacters },
                { label: 'Lượt mở link', value: stats.totalClicks },
                { label: 'Lượt yêu thích', value: stats.totalFavorites },
                { label: 'Feedback nhân vật', value: stats.totalComments },
                { label: 'Bài đăng Share Idea', value: stats.totalTopics },
                { label: 'Phản hồi Share Idea', value: stats.totalReplies },
                { label: 'Bài nhạc thư viện', value: tracks.length },
              ].map((m) => (
                <div
                  key={m.label}
                  className="rounded-2xl border border-[#8DBB74]/35 bg-white/95 p-4 dark:border-[#CDEBD6]/15 dark:bg-[#233828]"
                >
                  <p className="text-sm text-[#5E8C4E] dark:text-[#B9DC9A]">{m.label}</p>
                  <p className="mt-1 font-cute text-3xl font-bold text-[#3F6B3A] dark:text-[#EDF6EE]">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/90 p-5 border border-[#8DBB74]/30 dark:bg-[#233828] dark:border-[#CDEBD6]/15">
                <h3 className="font-cute text-lg font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                  Top 3 nhân vật nhiều lượt click
                </h3>
                {stats.top3Clicks.length === 0 ? (
                  <p className="mt-2 text-sm text-[#5E8C4E] dark:text-[#B9DC9A]">Chưa có lượt click nào.</p>
                ) : (
                  <ol className="mt-3 space-y-2 tabular-nums">
                    {stats.top3Clicks.map((c, idx) => (
                      <li key={c.id} className="flex justify-between text-base">
                        <span>{idx + 1}. {c.name}</span>
                        <strong className="text-[#3F6B3A] dark:text-[#B9DC9A]">{c.clicks} lượt</strong>
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              <div className="rounded-2xl bg-white/90 p-5 border border-[#8DBB74]/30 dark:bg-[#233828] dark:border-[#CDEBD6]/15">
                <h3 className="font-cute text-lg font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                  Top 3 nhân vật được yêu thích
                </h3>
                {stats.top3Favorites.length === 0 ? (
                  <p className="mt-2 text-sm text-[#5E8C4E] dark:text-[#B9DC9A]">Chưa có lượt thả tim nào.</p>
                ) : (
                  <ol className="mt-3 space-y-2 tabular-nums">
                    {stats.top3Favorites.map((c, idx) => (
                      <li key={c.id} className="flex justify-between text-base">
                        <span>{idx + 1}. {c.name}</span>
                        <strong className="text-[#A8486D] dark:text-[#F2A7C3]">{c.favoriteCount} tim</strong>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. CHARACTERS */}
        {activeTab === 'characters' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveChar}
              className="lg:col-span-6 space-y-3.5 rounded-2xl border border-[#8DBB74]/40 bg-white/95 p-5 dark:border-[#CDEBD6]/15 dark:bg-[#233828]"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                  {charForm.id ? 'Chỉnh sửa hồ sơ' : 'Tạo nhân vật mới'}
                </h3>
                {charForm.id && (
                  <button
                    type="button"
                    onClick={() => setCharForm(EMPTY_CHAR_FORM)}
                    className="text-sm font-bold text-[#C85A82] underline"
                  >
                    Tạo mới
                  </button>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">Tên nhân vật *</label>
                <input
                  type="text"
                  required
                  value={charForm.name}
                  onChange={(e) => setCharForm({ ...charForm, name: e.target.value })}
                  placeholder="Ví dụ: Lục Minh Hiên"
                  className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 text-base dark:bg-[#1c2e20]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold">
                  Ảnh đại diện (dán link hoặc tải từ bộ sưu tập / tệp)
                </label>
                <input
                  type="text"
                  value={charForm.avatarUrl}
                  onChange={(e) => setCharForm({ ...charForm, avatarUrl: e.target.value })}
                  placeholder="https://drive.google.com/file/d/... hoặc tải ảnh bên dưới"
                  className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 text-base dark:bg-[#1c2e20]"
                />

                <div className="flex flex-wrap gap-2">
                  <label
                    className={`fabric-btn inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[#CDEBD6] px-4 text-sm font-bold text-[#34543A] hover:bg-[#B9DC9A] dark:bg-[#2d4c34] dark:text-[#EDF6EE] ${
                      uploadingAvatar ? 'opacity-60 pointer-events-none' : ''
                    }`}
                  >
                    <ImagePlus className="h-4 w-4" />
                    <span>{uploadingAvatar ? 'Đang tải...' : 'Từ bộ sưu tập'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarFileSelected}
                      className="sr-only"
                    />
                  </label>

                  <label
                    className={`fabric-btn inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[#8DBB74]/60 bg-[#FFFCF7] px-4 text-sm font-bold text-[#3F6B3A] hover:bg-[#CDEBD6]/40 dark:bg-[#1c2e20] dark:text-[#CDEBD6] ${
                      uploadingAvatar ? 'opacity-60 pointer-events-none' : ''
                    }`}
                  >
                    <FolderOpen className="h-4 w-4" />
                    <span>Chọn từ tệp</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleAvatarFileSelected}
                      className="sr-only"
                    />
                  </label>
                </div>

                {uploadAvatarError && (
                  <p className="text-sm font-semibold text-[#C85A82] dark:text-[#F2A7C3]">
                    {uploadAvatarError}
                  </p>
                )}

                {charForm.avatarUrl && resolveImageUrl(charForm.avatarUrl) && (
                  <div className="relative inline-block pt-1">
                    <img
                      src={resolveImageUrl(charForm.avatarUrl)}
                      alt="Xem trước ảnh"
                      referrerPolicy="no-referrer"
                      className="h-28 w-24 rounded-xl object-cover border-2 border-white shadow-md dark:border-[#8DBB74]/50"
                    />
                    <button
                      type="button"
                      onClick={() => setCharForm((prev) => ({ ...prev, avatarUrl: '' }))}
                      aria-label="Gỡ ảnh đại diện"
                      className="absolute -right-2 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#C85A82] text-white shadow-sm hover:opacity-90"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">Mô tả ngắn (hiện trên thẻ ngoài)</label>
                <input
                  type="text"
                  maxLength={220}
                  value={charForm.shortDescription}
                  onChange={(e) => setCharForm({ ...charForm, shortDescription: e.target.value })}
                  className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 text-base dark:bg-[#1c2e20]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">Mô tả chi tiết (hiện trong profile)</label>
                <textarea
                  rows={4}
                  value={charForm.fullDescription}
                  onChange={(e) => setCharForm({ ...charForm, fullDescription: e.target.value })}
                  className="w-full rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 py-2.5 text-base dark:bg-[#1c2e20]"
                />
              </div>

              <div className="space-y-2.5">
                <label className="block text-sm font-bold">Chọn hoặc tự thêm thẻ (Tags)</label>
                <div className="flex flex-wrap gap-2">
                  {Array.from(new Set([...tags, ...charForm.tags])).map((t) => {
                    const active = charForm.tags.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => toggleFormTag(t)}
                        className={`min-h-[34px] rounded-full px-3 text-sm font-semibold border transition-colors ${
                          active
                            ? 'bg-[#5E8C4E] border-[#5E8C4E] text-[#FBF3EA]'
                            : 'bg-[#FFFCF7] border-[#8DBB74]/50 text-[#34543A] dark:bg-[#1c2e20] dark:text-[#CDEBD6]'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={40}
                    value={customTagInput}
                    onChange={(e) => setCustomTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddInlineTag();
                      }
                    }}
                    placeholder="Nhập tag mới (vd: Ngọt sâu, Thanh mai...)"
                    className="flex-1 min-h-[42px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 text-sm dark:bg-[#1c2e20]"
                  />
                  <button
                    type="button"
                    disabled={addingCustomTag || !customTagInput.trim()}
                    onClick={handleAddInlineTag}
                    className="fabric-btn inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-[#CDEBD6] px-4 text-sm font-bold text-[#34543A] hover:bg-[#B9DC9A] disabled:opacity-55 dark:bg-[#2d4c34] dark:text-[#EDF6EE]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Thêm tag</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold mb-1">Link nhân vật (GGAI)</label>
                  <input
                    type="url"
                    value={charForm.characterUrl}
                    onChange={(e) => setCharForm({ ...charForm, characterUrl: e.target.value })}
                    placeholder="Để trống nếu muốn khóa nút"
                    className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 text-sm dark:bg-[#1c2e20]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">Link plot (Facebook)</label>
                  <input
                    type="url"
                    value={charForm.plotUrl}
                    onChange={(e) => setCharForm({ ...charForm, plotUrl: e.target.value })}
                    placeholder="https://facebook.com/..."
                    className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 text-sm dark:bg-[#1c2e20]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">Tên nhãn nút bấm dẫn link</label>
                <input
                  type="text"
                  value={charForm.linkLabel}
                  onChange={(e) => setCharForm({ ...charForm, linkLabel: e.target.value })}
                  placeholder="Gặp gỡ nhân vật"
                  className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 text-base dark:bg-[#1c2e20]"
                />
              </div>

              {/* Private Lock Toggle */}
              <div className="rounded-xl border border-dashed border-[#8DBB74] bg-[#F5E7A8]/25 p-4 space-y-3 dark:bg-[#3a3622]/35">
                <label className="flex items-center gap-2.5 cursor-pointer font-bold">
                  <input
                    type="checkbox"
                    checked={charForm.isPrivate}
                    onChange={(e) => setCharForm({ ...charForm, isPrivate: e.target.checked })}
                    className="h-5 w-5 accent-[#5E8C4E]"
                  />
                  <span>Thiết lập riêng tư (cần giải pass để mở link)</span>
                </label>

                {charForm.isPrivate && (
                  <div className="space-y-2.5 pt-1">
                    <input
                      type="text"
                      value={charForm.lockTitle}
                      onChange={(e) => setCharForm({ ...charForm, lockTitle: e.target.value })}
                      placeholder="Tiêu đề câu hỏi khóa (vd: Sinh nhật của anh ấy?)"
                      className="w-full min-h-[42px] rounded-xl border border-[#8DBB74]/55 bg-white px-3 text-sm dark:bg-[#1c2e20]"
                    />
                    <input
                      type="text"
                      value={charForm.lockHint}
                      onChange={(e) => setCharForm({ ...charForm, lockHint: e.target.value })}
                      placeholder="Gợi ý giải mật khẩu"
                      className="w-full min-h-[42px] rounded-xl border border-[#8DBB74]/55 bg-white px-3 text-sm dark:bg-[#1c2e20]"
                    />
                    <input
                      type="password"
                      value={charForm.lockPassword}
                      onChange={(e) => setCharForm({ ...charForm, lockPassword: e.target.value })}
                      placeholder={charForm.id ? 'Nhập mật khẩu mới nếu muốn đổi' : 'Mật khẩu mở khóa link'}
                      className="w-full min-h-[42px] rounded-xl border border-[#8DBB74]/55 bg-white px-3 text-sm dark:bg-[#1c2e20]"
                    />
                  </div>
                )}
              </div>

              {charError && <p className="text-sm font-semibold text-[#C85A82]">{charError}</p>}

              <button
                type="submit"
                className="fabric-btn inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#5E8C4E] text-base font-bold text-[#FBF3EA] hover:bg-[#3F6B3A]"
              >
                <Save className="h-4 w-4" />
                <span>{charForm.id ? 'Cập nhật nhân vật' : 'Đăng nhân vật lên hiên'}</span>
              </button>
            </form>

            {/* List of existing characters */}
            <div className="lg:col-span-6 space-y-3">
              <h3 className="font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                Danh sách nhân vật ({adminChars.length})
              </h3>
              {adminChars.length === 0 ? (
                <p className="text-sm text-[#5E8C4E]">Chưa có nhân vật nào.</p>
              ) : (
                adminChars.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#8DBB74]/35 bg-white/95 p-4 dark:border-[#CDEBD6]/15 dark:bg-[#233828]"
                  >
                    <div className="min-w-0">
                      <p className="font-cute text-lg font-bold text-[#3F6B3A] dark:text-[#CDEBD6] truncate">
                        {c.name}
                      </p>
                      <p className="text-sm text-[#5E8C4E] dark:text-[#B9DC9A] tabular-nums">
                        {c.isPrivate ? 'Riêng tư' : 'Công khai'} · {c.rawCharacterUrl ? 'Đã gắn link' : 'Khóa link'} · {c.clicks} click · {c.favoriteCount} tim
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditChar(c)}
                        aria-label="Sửa nhân vật"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-[#CDEBD6]/70 text-[#34543A] hover:bg-[#CDEBD6]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteChar(c.id)}
                        aria-label="Xóa nhân vật"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-[#F8D6E0]/70 text-[#A8486D] hover:bg-[#F2A7C3]/70"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 3. TAGS */}
        {activeTab === 'tags' && (
          <div className="space-y-4 max-w-2xl">
            <form onSubmit={handleAddTag} className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Tên thẻ mới (vd: Ngược nhẹ, Thanh xuân...)"
                className="flex-1 min-h-[46px] rounded-xl border border-[#8DBB74]/55 bg-white px-4 text-base dark:bg-[#1c2e20]"
              />
              <button
                type="submit"
                className="fabric-btn inline-flex min-h-[46px] items-center gap-1.5 rounded-xl bg-[#5E8C4E] px-5 font-bold text-[#FBF3EA]"
              >
                <Plus className="h-4 w-4" />
                Thêm
              </button>
            </form>
            <div className="flex flex-wrap gap-2.5">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-2 rounded-full border border-[#8DBB74]/45 bg-white/95 px-4 py-2 text-base font-semibold dark:bg-[#233828]"
                >
                  {t}
                  <button
                    type="button"
                    onClick={() => handleDeleteTag(t)}
                    aria-label={`Xóa thẻ ${t}`}
                    className="text-[#C85A82] hover:opacity-75"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 4. MUSIC */}
        {activeTab === 'music' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveTrack}
              className="lg:col-span-5 space-y-3 rounded-2xl border border-[#8DBB74]/35 bg-white/95 p-5 dark:bg-[#233828]"
            >
              <h3 className="font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                {trackId ? 'Sửa bài nhạc' : 'Thêm nhạc cho toàn web'}
              </h3>
              <input
                type="text"
                required
                value={trackTitle}
                onChange={(e) => setTrackTitle(e.target.value)}
                placeholder="Tên bài hát"
                className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 dark:bg-[#1c2e20]"
              />
              <input
                type="text"
                value={trackArtist}
                onChange={(e) => setTrackArtist(e.target.value)}
                placeholder="Nghệ sĩ / nguồn"
                className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 dark:bg-[#1c2e20]"
              />
              <select
                value={trackSource}
                onChange={(e) => setTrackSource(e.target.value as TrackSourceType)}
                className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 dark:bg-[#1c2e20]"
              >
                <option value="spotify">Spotify</option>
                <option value="youtube">YouTube</option>
                <option value="drive">Google Drive</option>
                <option value="audio">Link nhạc trực tiếp (mp3/ogg)</option>
                <option value="builtin">Nhạc sẵn (lotus-rain / mint-musicbox / evening-tea)</option>
              </select>
              <input
                type="text"
                required
                value={trackUrl}
                onChange={(e) => setTrackUrl(e.target.value)}
                placeholder="Dán URL Spotify, YouTube, Drive..."
                className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 text-sm dark:bg-[#1c2e20]"
              />
              {trackError && <p className="text-sm text-[#C85A82]">{trackError}</p>}
              <button
                type="submit"
                className="fabric-btn w-full min-h-[46px] rounded-full bg-[#5E8C4E] font-bold text-[#FBF3EA]"
              >
                {trackId ? 'Lưu bài hát' : 'Thêm vào tủ đĩa than'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-2.5">
              {tracks.map((tr) => (
                <div
                  key={tr.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#8DBB74]/35 bg-white/95 p-4 dark:bg-[#233828]"
                >
                  <div className="min-w-0">
                    <p className="font-cute text-base font-bold truncate">{tr.title}</p>
                    <p className="text-sm text-[#5E8C4E] dark:text-[#B9DC9A] truncate">
                      {tr.artist} · {tr.sourceType.toUpperCase()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setTrackId(tr.id);
                        setTrackTitle(tr.title);
                        setTrackArtist(tr.artist);
                        setTrackSource(tr.sourceType);
                        setTrackUrl(tr.url);
                      }}
                      className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl bg-[#CDEBD6]/70"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTrack(tr.id)}
                      className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl bg-[#F8D6E0]/70 text-[#A8486D]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. ANNOUNCEMENTS */}
        {activeTab === 'announcements' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveAnnouncement}
              className="lg:col-span-5 space-y-3 rounded-2xl border border-[#8DBB74]/35 bg-white/95 p-5 dark:bg-[#233828]"
            >
              <h3 className="font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                {annId ? 'Sửa thông báo' : 'Đăng thông báo mới'}
              </h3>
              <input
                type="text"
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Tiêu đề chạy trên thanh thông báo"
                className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 dark:bg-[#1c2e20]"
              />
              <textarea
                rows={4}
                required
                value={annContent}
                onChange={(e) => setAnnContent(e.target.value)}
                placeholder="Nội dung chi tiết..."
                className="w-full rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 py-2.5 dark:bg-[#1c2e20]"
              />
              <button
                type="submit"
                className="fabric-btn w-full min-h-[46px] rounded-full bg-[#5E8C4E] font-bold text-[#FBF3EA]"
              >
                {annId ? 'Cập nhật thông báo' : 'Gửi thông báo'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {announcements.map((a) => (
                <div
                  key={a.id}
                  className="rounded-2xl border border-[#8DBB74]/35 bg-white/95 p-4 dark:bg-[#233828]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-cute text-lg font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                        {a.title}
                      </p>
                      <p className="text-xs text-[#5E8C4E]">{formatDateTime(a.createdAt)}</p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAnnId(a.id);
                          setAnnTitle(a.title);
                          setAnnContent(a.content);
                        }}
                        className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl bg-[#CDEBD6]/70"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAnnouncement(a.id)}
                        className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl bg-[#F8D6E0]/70 text-[#A8486D]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-sm whitespace-pre-line">{a.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. MODERATION */}
        {activeTab === 'moderation' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                Bài đăng Share Idea ({topics.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {topics.length === 0 ? (
                  <p className="text-sm text-[#5E8C4E]">Chưa có bài đăng nào.</p>
                ) : (
                  topics.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-2xl border border-[#8DBB74]/35 bg-white/95 p-4 dark:bg-[#233828]"
                    >
                      {editTopicId === t.id ? (
                        <form onSubmit={handleSaveTopicEdit} className="space-y-3">
                          <input
                            type="text"
                            required
                            maxLength={120}
                            value={editTopicTitle}
                            onChange={(e) => setEditTopicTitle(e.target.value)}
                            placeholder="Tiêu đề bài đăng"
                            className="w-full min-h-[42px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 text-sm font-bold dark:bg-[#1c2e20]"
                          />
                          <textarea
                            rows={3}
                            required
                            maxLength={2000}
                            value={editTopicContent}
                            onChange={(e) => setEditTopicContent(e.target.value)}
                            placeholder="Nội dung bài đăng"
                            className="w-full rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 py-2 text-sm dark:bg-[#1c2e20]"
                          />
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[#5E8C4E] dark:text-[#B9DC9A]">Màu note:</span>
                              {(
                                [
                                  { value: 'mint', swatch: 'bg-[#CDEBD6]', label: 'Xanh mint' },
                                  { value: 'pink', swatch: 'bg-[#F8D6E0]', label: 'Hồng phấn' },
                                  { value: 'butter', swatch: 'bg-[#F5E7A8]', label: 'Vàng bơ' },
                                  { value: 'sage', swatch: 'bg-[#B9DC9A]', label: 'Xanh non' },
                                  { value: 'cream', swatch: 'bg-[#FBF3EA]', label: 'Kem sữa' },
                                ] as { value: NoteColor; swatch: string; label: string }[]
                              ).map((opt) => (
                                <button
                                  key={opt.value}
                                  type="button"
                                  aria-label={opt.label}
                                  onClick={() => setEditTopicColor(opt.value)}
                                  className={`h-7 w-7 rounded-full border-2 ${opt.swatch} ${
                                    editTopicColor === opt.value
                                      ? 'border-[#3F6B3A] scale-110 ring-2 ring-[#F2A7C3]'
                                      : 'border-white'
                                  }`}
                                />
                              ))}
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => setEditTopicId('')}
                                className="min-h-[38px] rounded-full border border-[#8DBB74]/55 px-4 text-sm font-semibold"
                              >
                                Hủy
                              </button>
                              <button
                                type="submit"
                                className="fabric-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#5E8C4E] px-4 text-sm font-bold text-[#FBF3EA]"
                              >
                                <Save className="h-3.5 w-3.5" />
                                Lưu
                              </button>
                            </div>
                          </div>
                        </form>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-cute font-bold">{t.title}</p>
                            <p className="text-xs text-[#5E8C4E]">{t.authorName} · {t.replies.length} trả lời</p>
                            <p className="mt-1 text-sm whitespace-pre-line line-clamp-3">{t.content}</p>
                          </div>
                          <div className="flex gap-1.5 shrink-0">
                            <button
                              type="button"
                              aria-label="Sửa bài đăng Share Idea"
                              onClick={() => {
                                setEditTopicId(t.id);
                                setEditTopicTitle(t.title);
                                setEditTopicContent(t.content);
                                setEditTopicColor(t.color);
                              }}
                              className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl bg-[#CDEBD6]/70"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              aria-label="Xóa bài đăng Share Idea"
                              onClick={() => handleDeleteTopic(t.id)}
                              className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl bg-[#F8D6E0]/70 text-[#A8486D]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <h3 className="font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                Feedback trên hồ sơ nhân vật
              </h3>
              <div className="mt-3 space-y-2.5">
                {charactersPublic.flatMap((c) =>
                  c.comments.map((cmt) => ({ charId: c.id, charName: c.name, ...cmt })),
                ).length === 0 ? (
                  <p className="text-sm text-[#5E8C4E]">Chưa có lời nhắn nào.</p>
                ) : (
                  charactersPublic.flatMap((c) =>
                    c.comments.map((cmt) => (
                      <div
                        key={cmt.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-[#8DBB74]/35 bg-white/95 p-4 dark:bg-[#233828]"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                            {cmt.authorName} <span className="font-normal opacity-75">→ {c.name}</span>
                          </p>
                          <p className="mt-1 text-sm">{cmt.content}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(c.id, cmt.id)}
                          className="flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-xl bg-[#F8D6E0]/70 text-[#A8486D]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )),
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* 7. TIPS & COMMANDS */}
        {activeTab === 'tips' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveTip}
              className="lg:col-span-5 space-y-3 rounded-2xl border border-[#8DBB74]/35 bg-white/95 p-5 dark:bg-[#233828]"
            >
              <h3 className="font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                {tipId ? 'Sửa tips / lệnh' : 'Thêm tips / lệnh mới'}
              </h3>
              <select
                value={tipCat}
                onChange={(e) => setTipCat(e.target.value as 'tip' | 'command')}
                className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 dark:bg-[#1c2e20]"
              >
                <option value="tip">Mẹo chơi char</option>
                <option value="command">Lệnh OOC hỗ trợ</option>
              </select>
              <input
                type="text"
                required
                value={tipTitle}
                onChange={(e) => setTipTitle(e.target.value)}
                placeholder="Tiêu đề"
                className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 dark:bg-[#1c2e20]"
              />
              <textarea
                rows={3}
                required
                value={tipContent}
                onChange={(e) => setTipContent(e.target.value)}
                placeholder="Mô tả ngắn"
                className="w-full rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 py-2.5 dark:bg-[#1c2e20]"
              />
              <textarea
                rows={2}
                value={tipCode}
                onChange={(e) => setTipCode(e.target.value)}
                placeholder="Câu lệnh để người dùng bấm sao chép (tùy chọn)"
                className="w-full rounded-xl border border-[#8DBB74]/55 bg-[#FFFCF7] px-3.5 py-2 dark:bg-[#1c2e20]"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="fabric-btn flex-1 min-h-[46px] rounded-full bg-[#5E8C4E] font-bold text-[#FBF3EA]"
                >
                  {tipId ? 'Lưu cập nhật' : 'Thêm vào kho'}
                </button>
                {tipId && (
                  <button
                    type="button"
                    onClick={() => {
                      setTipId('');
                      setTipTitle('');
                      setTipContent('');
                      setTipCode('');
                    }}
                    className="min-h-[46px] rounded-full border border-[#8DBB74]/55 px-4 font-semibold"
                  >
                    Hủy
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-2.5">
              {tips.map((t) => (
                <div
                  key={t.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[#8DBB74]/35 bg-white/95 p-4 dark:bg-[#233828]"
                >
                  <div>
                    <p className="text-xs font-bold text-[#5E8C4E]">
                      {t.category === 'command' ? 'Lệnh OOC' : 'Mẹo chơi'}
                    </p>
                    <p className="font-cute font-bold">{t.title}</p>
                    <p className="text-sm mt-1">{t.content}</p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setTipId(t.id);
                        setTipCat(t.category);
                        setTipTitle(t.title);
                        setTipContent(t.content);
                        setTipCode(t.code || '');
                      }}
                      className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl bg-[#CDEBD6]/70"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTip(t.id)}
                      className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl bg-[#F8D6E0]/70 text-[#A8486D]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8. HEADER / FOOTER / INTRO CONFIG */}
        {activeTab === 'config' && (
          <form onSubmit={handleSaveConfig} className="space-y-4 max-w-2xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-sm font-bold mb-1">Tên trang (Header)</label>
                <input
                  type="text"
                  value={cfg.brandTitle}
                  onChange={(e) => setCfg({ ...cfg, brandTitle: e.target.value })}
                  className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 dark:bg-[#1c2e20]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Dòng mô tả ngắn (Header)</label>
                <input
                  type="text"
                  value={cfg.headerSubtitle}
                  onChange={(e) => setCfg({ ...cfg, headerSubtitle: e.target.value })}
                  className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 dark:bg-[#1c2e20]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1">Dòng chữ chân trang (Footer)</label>
              <input
                type="text"
                value={cfg.footerNote}
                onChange={(e) => setCfg({ ...cfg, footerNote: e.target.value })}
                className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 dark:bg-[#1c2e20]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-sm font-bold mb-1">Link Discord</label>
                <input
                  type="url"
                  value={cfg.discordUrl}
                  onChange={(e) => setCfg({ ...cfg, discordUrl: e.target.value })}
                  placeholder="https://discord.gg/..."
                  className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 dark:bg-[#1c2e20]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Link Fanpage / Facebook</label>
                <input
                  type="url"
                  value={cfg.pageUrl}
                  onChange={(e) => setCfg({ ...cfg, pageUrl: e.target.value })}
                  placeholder="https://facebook.com/..."
                  className="w-full min-h-[44px] rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 dark:bg-[#1c2e20]"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-dashed border-[#8DBB74]/40 space-y-4">
              <p className="font-cute text-lg font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                Nội dung 3 trang Giới thiệu
              </p>

              <div className="space-y-2 rounded-2xl border border-[#8DBB74]/35 bg-[#FFFCF7]/80 p-4 dark:bg-[#1e3223]/70">
                <label className="block text-sm font-bold text-[#3F6B3A] dark:text-[#B9DC9A]">
                  Trang 1: Hướng dẫn dạo chơi web
                </label>
                <input
                  type="text"
                  value={cfg.introGuideTitle}
                  onChange={(e) => setCfg({ ...cfg, introGuideTitle: e.target.value })}
                  placeholder="Tiêu đề Trang 1"
                  className="w-full min-h-[42px] rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 text-sm font-bold dark:bg-[#1c2e20]"
                />
                <textarea
                  rows={3}
                  value={cfg.introGuideBody}
                  onChange={(e) => setCfg({ ...cfg, introGuideBody: e.target.value })}
                  placeholder="Nội dung Trang 1"
                  className="w-full rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 py-2 text-sm dark:bg-[#1c2e20]"
                />
              </div>

              <div className="space-y-2 rounded-2xl border border-[#8DBB74]/35 bg-[#FFFCF7]/80 p-4 dark:bg-[#1e3223]/70">
                <label className="block text-sm font-bold text-[#3F6B3A] dark:text-[#B9DC9A]">
                  Trang 2: Đôi lời về cách roleplay AI (mỗi bước 1 dòng)
                </label>
                <input
                  type="text"
                  value={cfg.introGgaiTitle}
                  onChange={(e) => setCfg({ ...cfg, introGgaiTitle: e.target.value })}
                  placeholder="Tiêu đề Trang 2"
                  className="w-full min-h-[42px] rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 text-sm font-bold dark:bg-[#1c2e20]"
                />
                <textarea
                  rows={4}
                  value={cfg.introGgaiBody}
                  onChange={(e) => setCfg({ ...cfg, introGgaiBody: e.target.value })}
                  placeholder="Bước 1: ...\nBước 2: ...\nBước 3: ..."
                  className="w-full rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 py-2 text-sm dark:bg-[#1c2e20]"
                />
              </div>

              <div className="space-y-2 rounded-2xl border border-[#8DBB74]/35 bg-[#FFFCF7]/80 p-4 dark:bg-[#1e3223]/70">
                <label className="block text-sm font-bold text-[#3F6B3A] dark:text-[#B9DC9A]">
                  Trang 3: Đôi lời về char nhà Thymine (mỗi ý bắt đầu bằng dấu -)
                </label>
                <input
                  type="text"
                  value={cfg.introThymineTitle}
                  onChange={(e) => setCfg({ ...cfg, introThymineTitle: e.target.value })}
                  placeholder="Tiêu đề Trang 3"
                  className="w-full min-h-[42px] rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 text-sm font-bold dark:bg-[#1c2e20]"
                />
                <textarea
                  rows={4}
                  value={cfg.introThymineBody}
                  onChange={(e) => setCfg({ ...cfg, introThymineBody: e.target.value })}
                  placeholder="- Ý 1\n- Ý 2\n- Ý 3"
                  className="w-full rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 py-2 text-sm dark:bg-[#1c2e20]"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-dashed border-[#8DBB74]/40 space-y-4">
              <p className="font-cute text-lg font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                Nội dung mục Share Idea & Share Tips
              </p>

              <div className="space-y-2 rounded-2xl border border-[#8DBB74]/35 bg-[#FFFCF7]/80 p-4 dark:bg-[#1e3223]/70">
                <label className="block text-sm font-bold text-[#3F6B3A] dark:text-[#B9DC9A]">
                  Trang Share Idea
                </label>
                <input
                  type="text"
                  value={cfg.shareIdeaTitle}
                  onChange={(e) => setCfg({ ...cfg, shareIdeaTitle: e.target.value })}
                  placeholder="Tiêu đề mục Share Idea"
                  className="w-full min-h-[42px] rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 text-sm font-bold dark:bg-[#1c2e20]"
                />
                <textarea
                  rows={3}
                  value={cfg.shareIdeaSubtitle}
                  onChange={(e) => setCfg({ ...cfg, shareIdeaSubtitle: e.target.value })}
                  placeholder="Lời mở đầu / mô tả mục Share Idea"
                  className="w-full rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 py-2 text-sm dark:bg-[#1c2e20]"
                />
              </div>

              <div className="space-y-2 rounded-2xl border border-[#8DBB74]/35 bg-[#FFFCF7]/80 p-4 dark:bg-[#1e3223]/70">
                <label className="block text-sm font-bold text-[#3F6B3A] dark:text-[#B9DC9A]">
                  Trang Share Tips & Lệnh
                </label>
                <input
                  type="text"
                  value={cfg.tipsTitle}
                  onChange={(e) => setCfg({ ...cfg, tipsTitle: e.target.value })}
                  placeholder="Tiêu đề mục Tips & Lệnh"
                  className="w-full min-h-[42px] rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 text-sm font-bold dark:bg-[#1c2e20]"
                />
                <textarea
                  rows={3}
                  value={cfg.tipsSubtitle}
                  onChange={(e) => setCfg({ ...cfg, tipsSubtitle: e.target.value })}
                  placeholder="Lời mở đầu / mô tả mục Share Tips"
                  className="w-full rounded-xl border border-[#8DBB74]/55 bg-white px-3.5 py-2 text-sm dark:bg-[#1c2e20]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="fabric-btn inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#5E8C4E] px-6 text-base font-bold text-[#FBF3EA]"
            >
              <Save className="h-4 w-4" />
              Lưu cấu hình trang
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
