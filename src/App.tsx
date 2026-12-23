import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Heart,
  Home,
  MessageSquare,
  Moon,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sun,
  TrendingUp,
  Umbrella,
} from 'lucide-react';
import {
  AppView,
  BootstrapPayload,
  CharacterPublic,
  IntroStep,
} from './types';
import { isNewCharacter, resolveImageUrl } from './utils/links';
import { EntryGate } from './components/EntryGate';
import { IntroNotebook } from './components/IntroNotebook';
import { MusicPlayerDock } from './components/MusicPlayerDock';
import { AnnouncementTicker } from './components/AnnouncementTicker';
import { CharacterCard } from './components/CharacterCard';
import { CharacterProfileModal } from './components/CharacterProfileModal';
import { RandomBunnyModal } from './components/RandomBunnyModal';
import { ForumBoard } from './components/ForumBoard';
import { TipsVault } from './components/TipsVault';
import { AdminPanel } from './components/AdminPanel';
import { SparkleLayer } from './components/SparkleLayer';
import {
  BUNNY_MASCOT_URL,
  ChamomileSvg,
  FabricButtonPin,
  LotusBlossomSvg,
  VineCornerSvg,
  WashiTape,
} from './components/ScrapbookArt';

const DARK_KEY = 'thymine_dark_mode_v1';
const GATE_SESSION_KEY = 'thymine_gate_passed_v1';
const VISIT_KEY = 'thymine_visit_counted_v1';

export default function App() {
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [view, setView] = useState<AppView>(() => {
    try {
      return window.sessionStorage.getItem(GATE_SESSION_KEY) === '1' ? 'main' : 'gate';
    } catch {
      return 'gate';
    }
  });
  const [introStep, setIntroStep] = useState<IntroStep>('ggai');

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(DARK_KEY) === '1';
    } catch {
      return false;
    }
  });

  // In-memory Admin token ONLY (never stored in localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const adminTokenRef = useRef<string | null>(null);
  adminTokenRef.current = adminToken;

  // Main gallery search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'new' | 'public' | 'private'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'clicks' | 'favorites'>('newest');

  // Modals
  const [openCharId, setOpenCharId] = useState<string | null>(null);
  const [randomOpen, setRandomOpen] = useState(false);

  // Sync dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      window.localStorage.setItem(DARK_KEY, darkMode ? '1' : '0');
    } catch {
      // ignore
    }
  }, [darkMode]);

  const fetchBootstrap = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      if (adminTokenRef.current) {
        headers.Authorization = `Bearer ${adminTokenRef.current}`;
      }
      const res = await fetch('/api/bootstrap', { headers });
      if (!res.ok) throw new Error('Không tải được dữ liệu máy chủ.');
      const payload = (await res.json()) as BootstrapPayload;
      setData(payload);
      setLoadError('');
    } catch {
      setLoadError('Không thể kết nối tới Hiên Nhỏ. Cậu vui lòng tải lại trang nhé.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  // Count real site visit once per session
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(VISIT_KEY) === '1') return;
      window.sessionStorage.setItem(VISIT_KEY, '1');
    } catch {
      // continue
    }
    fetch('/api/visit', { method: 'POST' }).catch(() => {});
  }, []);

  // Real-time SSE listener for multi-user sync
  useEffect(() => {
    const es = new EventSource('/api/events');
    es.addEventListener('sync', () => {
      fetchBootstrap();
    });
    return () => {
      es.close();
    };
  }, [fetchBootstrap]);

  const handleConfirmGate = () => {
    try {
      window.sessionStorage.setItem(GATE_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    setIntroStep('guide');
    setView('intro');
  };

  const handleToggleFavorite = async (charId: string) => {
    try {
      const res = await fetch(`/api/characters/${charId}/favorite`, { method: 'POST' });
      if (res.ok) {
        const result = (await res.json()) as { isFavorited: boolean; favoriteCount: number };
        setData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            characters: prev.characters.map((c) =>
              c.id === charId
                ? { ...c, isFavorited: result.isFavorited, favoriteCount: result.favoriteCount }
                : c,
            ),
          };
        });
        fetchBootstrap();
      }
    } catch {
      // ignore
    }
  };

  const handleRecordClick = async (charId: string) => {
    try {
      await fetch(`/api/characters/${charId}/click`, { method: 'POST' });
      fetchBootstrap();
    } catch {
      // ignore
    }
  };

  const handleLogoutAdmin = async () => {
    if (adminToken) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminToken(null);
    adminTokenRef.current = null;
    fetchBootstrap();
  };

  const filteredCharacters = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    const list = data.characters.filter((c) => {
      if (q) {
        const matchName = c.name.toLowerCase().includes(q);
        const matchDesc = c.shortDescription.toLowerCase().includes(q);
        const matchTag = c.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchName && !matchDesc && !matchTag) return false;
      }
      if (selectedTags.length > 0 && !selectedTags.every((t) => c.tags.includes(t))) {
        return false;
      }
      if (visibilityFilter === 'new' && !isNewCharacter(c.createdAt)) return false;
      if (visibilityFilter === 'public' && c.isPrivate) return false;
      if (visibilityFilter === 'private' && !c.isPrivate) return false;
      return true;
    });

    if (sortBy === 'clicks') return [...list].sort((a, b) => b.clicks - a.clicks);
    if (sortBy === 'favorites') return [...list].sort((a, b) => b.favoriteCount - a.favoriteCount);
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [data, searchQuery, selectedTags, visibilityFilter, sortBy]);

  const favoriteCharacters = useMemo(
    () => (data ? data.characters.filter((c) => c.isFavorited) : []),
    [data],
  );

  const openCharacter: CharacterPublic | null = useMemo(
    () => (data && openCharId ? data.characters.find((c) => c.id === openCharId) || null : null),
    [data, openCharId],
  );

  const toggleFilterTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  if (loading) {
    return (
      <div className="paper-grid flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <LotusBlossomSvg size={56} className="animate-float-gentle" />
        <p className="mt-4 font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
          Đang mở sổ tay Hiên Nhỏ của Thymine...
        </p>
      </div>
    );
  }

  if (loadError || !data) {
    return (
      <div className="paper-grid flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <p className="font-cute text-xl font-bold text-[#C85A82]">{loadError || 'Có lỗi xảy ra.'}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            fetchBootstrap();
          }}
          className="fabric-btn mt-4 rounded-full bg-[#5E8C4E] px-6 py-3 font-bold text-[#FBF3EA]"
        >
          Thử tải lại
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-[#34543A] dark:text-[#EDF6EE]">
      <SparkleLayer />

      {/* Entry Gate (Zone 1) */}
      {view === 'gate' && (
        <EntryGate
          siteConfig={data.siteConfig}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onConfirm={handleConfirmGate}
        />
      )}

      {/* Intro & Guide Notebook (Zone 2) */}
      {view === 'intro' && (
        <IntroNotebook
          siteConfig={data.siteConfig}
          step={introStep}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onChangeStep={setIntroStep}
          onBackToGate={() => setView('gate')}
          onEnterMain={() => setView('main')}
        />
      )}

      {/* Main Scrapbook Desk (Zones 3, 4, 5) */}
      {view !== 'gate' && view !== 'intro' && (
        <div className="desk-stripes relative min-h-screen flex flex-col">
          {/* Subtle decorative side floral column & fabric accents (desktop) */}
          <div
            aria-hidden="true"
            className="fabric-polka-green pointer-events-none fixed bottom-0 left-0 top-0 z-0 hidden xl:block w-14 border-r-2 border-dashed border-[#8DBB74]/35 opacity-80"
          >
            <div className="flex h-full flex-col items-center justify-around py-12">
              <ChamomileSvg size={28} />
              <LotusBlossomSvg size={34} />
              <ChamomileSvg size={26} />
              <LotusBlossomSvg size={32} />
            </div>
          </div>
          <VineCornerSvg className="pointer-events-none fixed right-0 top-14 z-0 opacity-50 hidden lg:block" />

          {/* Clean 3-Zone Sticky Top Bar */}
          <header className="sticky top-0 z-30 border-b border-[#8DBB74]/35 bg-[#FBF3EA]/95 backdrop-blur-md dark:border-[#CDEBD6]/15 dark:bg-[#192b1e]/95">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
              {/* Zone 1: Brand Title */}
              <button
                type="button"
                onClick={() => setView('main')}
                className="font-display text-lg sm:text-xl text-[#3F6B3A] dark:text-[#CDEBD6] whitespace-nowrap shrink-0 truncate"
              >
                {data.siteConfig.brandTitle}
              </button>

              {/* Zone 2: Desktop Navigation Links */}
              <nav className="hidden md:flex items-center gap-6 text-[15px] font-bold">
                {[
                  { id: 'main' as AppView, label: 'Hồ sơ' },
                  { id: 'favorites' as AppView, label: `Yêu thích (${favoriteCharacters.length})` },
                  { id: 'forum' as AppView, label: 'Share Idea' },
                  { id: 'tips' as AppView, label: 'Tips & Lệnh' },
                ].map((nav) => (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => setView(nav.id)}
                    className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                      view === nav.id
                        ? 'border-[#5E8C4E] text-[#3F6B3A] dark:border-[#F2A7C3] dark:text-[#F2A7C3]'
                        : 'border-transparent text-[#4E6F53] hover:text-[#3F6B3A] dark:text-[#B8D3BC] dark:hover:text-[#EDF6EE]'
                    }`}
                  >
                    {nav.label}
                  </button>
                ))}
              </nav>

              {/* Zone 3: Discreet tiny flower trigger + Dark/Light toggle */}
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setView('admin')}
                  aria-label="Bông hoa nhỏ"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-200 hover:scale-110 hover:rotate-12 ${
                    view === 'admin' ? 'opacity-100 ring-1 ring-[#F2A7C3]/70' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <ChamomileSvg size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setDarkMode((d) => !d)}
                  aria-label={darkMode ? 'Bật chế độ sáng' : 'Bật chế độ tối'}
                  className="fabric-btn flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#8DBB74]/50 bg-white px-3 text-sm font-bold text-[#3F6B3A] dark:border-[#CDEBD6]/30 dark:bg-[#243929] dark:text-[#EDF6EE]"
                >
                  {darkMode ? <Sun className="h-4 w-4 text-[#F5E7A8]" /> : <Moon className="h-4 w-4 text-[#5E8C4E]" />}
                  <span className="hidden sm:inline whitespace-nowrap">{darkMode ? 'Sáng' : 'Tối'}</span>
                </button>
              </div>
            </div>
          </header>

          {/* Main Content Container */}
          <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-32 sm:px-6 sm:pt-7 sm:pb-24 xl:pl-20">
            {/* Persistent Announcement Ticker */}
            <div className="mb-5">
              <AnnouncementTicker announcements={data.announcements} />
            </div>

            {/* VIEW: MAIN CHARACTER DESK */}
            {view === 'main' && (
              <div className="animate-page-flip space-y-7">
                {/* Desk Hero Toolbar: subtitle, total count, random bunny button */}
                <section className="torn-paper-card paper-grid relative rounded-3xl p-5 sm:p-7">
                  <WashiTape variant="green" className="absolute left-8 -top-3 w-24 -rotate-2" />
                  <FabricButtonPin color="#F2A7C3" size={24} className="hidden sm:block absolute right-6 -top-2.5 rotate-12" />

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div className="space-y-1.5">
                      <h1 className="font-display text-3xl sm:text-4xl text-[#3F6B3A] dark:text-[#CDEBD6]">
                        {data.siteConfig.brandTitle}
                      </h1>
                      <p className="font-note text-base sm:text-lg text-[#4E6F53] dark:text-[#D5E6D8]">
                        {data.siteConfig.headerSubtitle} ·{' '}
                        <strong className="tabular-nums text-[#3F6B3A] dark:text-[#B9DC9A]">
                          {data.stats.totalCharacters} nhân vật
                        </strong>{' '}
                        đã được dán lên sổ.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setRandomOpen(true)}
                      className="fabric-btn inline-flex min-h-[50px] shrink-0 items-center justify-center gap-2 rounded-full border-2 border-white bg-[#F2A7C3] px-6 text-base font-bold text-[#5E243C] hover:bg-[#ea92b3] dark:border-[#F8D6E0]/40 dark:bg-[#9c4c6b] dark:text-[#FFF6F9]"
                    >
                      <Umbrella className="h-5 w-5" />
                      <span>Chọn dù random</span>
                    </button>
                  </div>

                  {/* Search & Collapsible Tag Filter Bar */}
                  <div className="mt-5 flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#5E8C4E]" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Tìm tên nhân vật hoặc tag..."
                        className="w-full min-h-[46px] rounded-full border-2 border-[#8DBB74]/45 bg-white/95 pl-11 pr-4 text-base text-[#34543A] focus:outline-none focus:ring-2 focus:ring-[#5E8C4E] dark:border-[#CDEBD6]/25 dark:bg-[#1e3223] dark:text-[#EDF6EE]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowFilters((s) => !s)}
                      className={`fabric-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border-2 px-5 text-base font-bold whitespace-nowrap ${
                        showFilters || selectedTags.length > 0 || visibilityFilter !== 'all'
                          ? 'border-[#5E8C4E] bg-[#CDEBD6] text-[#34543A] dark:bg-[#2f5236] dark:text-[#EDF6EE]'
                          : 'border-[#8DBB74]/50 bg-white text-[#3F6B3A] dark:border-[#CDEBD6]/25 dark:bg-[#233828] dark:text-[#CDEBD6]'
                      }`}
                    >
                      <SlidersHorizontal className="h-4 w-4" />
                      <span>Lọc & Tags</span>
                      {selectedTags.length > 0 && (
                        <span className="tabular-nums text-sm">({selectedTags.length})</span>
                      )}
                      {showFilters ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>

                  {/* Collapsible Advanced Filter Drawer */}
                  {showFilters && (
                    <div className="animate-gentle-pop mt-4 space-y-4 rounded-2xl border border-dashed border-[#8DBB74]/60 bg-white/85 p-4 dark:bg-[#203425]/90">
                      <div>
                        <p className="mb-2 text-sm font-bold text-[#5E8C4E] dark:text-[#B9DC9A]">
                          Phân loại theo thẻ (Tags):
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {data.tags.map((tag) => {
                            const active = selectedTags.includes(tag);
                            return (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => toggleFilterTag(tag)}
                                className={`min-h-[36px] rounded-full px-3.5 text-sm font-bold border transition-colors ${
                                  active
                                    ? 'bg-[#5E8C4E] border-[#5E8C4E] text-[#FBF3EA]'
                                    : 'bg-[#FFFCF7] border-[#8DBB74]/45 text-[#34543A] hover:bg-[#CDEBD6]/50 dark:bg-[#1c2e20] dark:text-[#CDEBD6]'
                                }`}
                              >
                                {tag}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-dashed border-[#8DBB74]/30">
                        <div className="flex flex-wrap items-center gap-2">
                          {[
                            { key: 'all', label: 'Tất cả' },
                            { key: 'new', label: 'Mới ra (7 ngày)' },
                            { key: 'public', label: 'Công khai' },
                            { key: 'private', label: 'Riêng tư' },
                          ].map((opt) => (
                            <button
                              key={opt.key}
                              type="button"
                              onClick={() => setVisibilityFilter(opt.key as 'all' | 'new' | 'public' | 'private')}
                              className={`min-h-[36px] rounded-full px-3.5 text-sm font-bold ${
                                visibilityFilter === opt.key
                                  ? 'bg-[#F8D6E0] text-[#7A3550] dark:bg-[#583344] dark:text-[#F8D6E0]'
                                  : 'bg-[#CDEBD6]/45 text-[#34543A] dark:bg-[#2a4230] dark:text-[#CDEBD6]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-2">
                          <label htmlFor="sort-select" className="text-sm font-bold text-[#5E8C4E] dark:text-[#B9DC9A]">
                            Sắp xếp:
                          </label>
                          <select
                            id="sort-select"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as 'newest' | 'clicks' | 'favorites')}
                            className="min-h-[38px] rounded-full border border-[#8DBB74]/50 bg-white px-3 text-sm font-bold dark:bg-[#1c2e20]"
                          >
                            <option value="newest">Mới nhất</option>
                            <option value="clicks">Hot theo lượt click</option>
                            <option value="favorites">Nhiều tim nhất</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </section>

                {/* Top 3 Hot & Top 3 Favorites (Real data ONLY — zero fabricated numbers!) */}
                <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    {
                      key: 'clicks',
                      title: 'Top 3 nhân vật hot (lượt click)',
                      titleClass: 'text-[#3F6B3A] dark:text-[#CDEBD6]',
                      icon: <TrendingUp className="h-5 w-5 text-[#5E8C4E]" />,
                      emptyText: 'Chưa có lượt nhấn link nào — tất cả đang ở số 0.',
                      items: data.stats.top3Clicks.map((it) => ({
                        id: it.id,
                        name: it.name,
                        countLabel: `${it.clicks} lượt click`,
                      })),
                    },
                    {
                      key: 'favorites',
                      title: 'Top 3 được yêu thích',
                      titleClass: 'text-[#A8486D] dark:text-[#F2A7C3]',
                      icon: <Heart className="h-5 w-5" />,
                      emptyText: 'Chưa có lượt yêu thích nào — hãy thả tim cho nhân vật cậu thích nhé.',
                      items: data.stats.top3Favorites.map((it) => ({
                        id: it.id,
                        name: it.name,
                        countLabel: `${it.favoriteCount} lượt thích`,
                      })),
                    },
                  ].map((board) => {
                    const rankStyles = [
                      {
                        label: 'Hạng 1',
                        img: '/src/assets/images/bunny_trophy_gold_1797682494770.jpg',
                        frame:
                          'border-2 border-[#E5B84B] bg-gradient-to-br from-[#FFF9E6] via-[#FFFDF5] to-[#F7E8BC] shadow-sm ring-1 ring-[#F5D67B]/60 dark:border-[#E5B84B]/80 dark:from-[#3d331d] dark:via-[#2f2818] dark:to-[#241e12]',
                        badge: 'bg-[#E5B84B] text-[#3F2E05]',
                        imgRing: 'border-[#E5B84B]/80',
                        count: 'text-[#8C6410] dark:text-[#F5D67B]',
                      },
                      {
                        label: 'Hạng 2',
                        img: '/src/assets/images/bunny_trophy_silver_1797682497161.jpg',
                        frame:
                          'border-2 border-[#AEBCCC] bg-gradient-to-br from-[#F7FAFC] via-[#FFFFFF] to-[#E2E8EE] shadow-sm dark:border-[#AEBCCC]/70 dark:from-[#27323b] dark:via-[#202931] dark:to-[#182026]',
                        badge: 'bg-[#CBD5E1] text-[#2B3744]',
                        imgRing: 'border-[#AEBCCC]/85',
                        count: 'text-[#4D6073] dark:text-[#CBD5E1]',
                      },
                      {
                        label: 'Hạng 3',
                        img: '/src/assets/images/bunny_trophy_bronze_1797682496335.jpg',
                        frame:
                          'border-2 border-[#D49A74] bg-gradient-to-br from-[#FFF6F0] via-[#FFFDFB] to-[#EED4C2] shadow-sm dark:border-[#D49A74]/75 dark:from-[#38271e] dark:via-[#2c2019] dark:to-[#231914]',
                        badge: 'bg-[#D99B72] text-[#3E2110]',
                        imgRing: 'border-[#D49A74]/85',
                        count: 'text-[#8B4D2B] dark:text-[#E8B899]',
                      },
                    ];

                    return (
                      <div key={board.key} className="torn-paper-card rounded-2xl p-4 sm:p-5">
                        <div className={`flex items-center gap-2 font-cute text-lg font-bold ${board.titleClass}`}>
                          {board.icon}
                          <span>{board.title}</span>
                        </div>
                        {board.items.length === 0 ? (
                          <p className="mt-2 font-note text-base text-[#5E8C4E] dark:text-[#B9DC9A]">
                            {board.emptyText}
                          </p>
                        ) : (
                          <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {board.items.map((item, idx) => {
                              const style = rankStyles[idx] || rankStyles[2];
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => setOpenCharId(item.id)}
                                  className={`group relative flex sm:flex-col items-center gap-3 sm:gap-2 rounded-2xl p-2.5 text-left sm:text-center transition-transform duration-200 hover:-translate-y-0.5 ${style.frame}`}
                                >
                                  <span
                                    className={`absolute -top-2 left-2.5 sm:left-1/2 sm:-translate-x-1/2 rounded-full px-2 py-0.5 text-[10px] font-extrabold tracking-wide shadow-sm whitespace-nowrap ${style.badge}`}
                                  >
                                    {style.label}
                                  </span>
                                  <div
                                    className={`relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-[#FBF3EA] sm:mt-1.5 ${style.imgRing}`}
                                  >
                                    <img
                                      src={style.img}
                                      alt={`Thỏ ôm cúp ${style.label}`}
                                      className="h-full w-full scale-[1.35] object-cover object-[50%_72%] transition-transform duration-300 group-hover:scale-[1.45]"
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1 sm:w-full">
                                    <p className="truncate font-cute text-sm font-bold text-[#34543A] dark:text-[#EDF6EE]">
                                      {item.name}
                                    </p>
                                    <p className={`mt-0.5 text-xs font-bold tabular-nums ${style.count}`}>
                                      {item.countLabel}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </section>

                {/* Character Scrapbook Cards Grid */}
                <section>
                  {filteredCharacters.length === 0 ? (
                    <div className="torn-paper-card paper-grid rounded-3xl py-16 text-center px-4">
                      <ChamomileSvg size={42} className="mx-auto mb-3 opacity-80" />
                      <p className="font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                        Không tìm thấy nhân vật nào khớp bộ lọc rồi
                      </p>
                      {(searchQuery || selectedTags.length > 0 || visibilityFilter !== 'all') && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setSelectedTags([]);
                            setVisibilityFilter('all');
                          }}
                          className="fabric-btn mt-4 rounded-full bg-[#5E8C4E] px-5 py-2.5 text-sm font-bold text-[#FBF3EA]"
                        >
                          Xóa bộ lọc
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-7 pt-2 md:grid-cols-2">
                      {filteredCharacters.map((char, idx) => (
                        <CharacterCard
                          key={char.id}
                          character={char}
                          index={idx}
                          adminToken={adminToken}
                          onOpen={(c) => setOpenCharId(c.id)}
                          onToggleFavorite={handleToggleFavorite}
                          onRecordClick={handleRecordClick}
                          onCommentAdded={fetchBootstrap}
                        />
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* VIEW: FAVORITES (IP SYNCED) */}
            {view === 'favorites' && (
              <div className="animate-page-flip space-y-6">
                <section className="torn-paper-card paper-grid relative rounded-3xl p-5 sm:p-7">
                  <WashiTape variant="pink" className="absolute left-8 -top-3 w-24 -rotate-2" />
                  <h1 className="font-display text-3xl text-[#3F6B3A] dark:text-[#CDEBD6]">
                    Góc Yêu Thích Của Cậu
                  </h1>
                  <p className="mt-1 font-note text-base text-[#4E6F53] dark:text-[#D5E6D8]">
                    Nơi lưu giữ những nhân vật cậu đã thả tim.
                  </p>
                </section>

                {favoriteCharacters.length === 0 ? (
                  <div className="torn-paper-card paper-grid rounded-3xl py-16 text-center px-4">
                    <LotusBlossomSvg size={50} className="mx-auto mb-3 opacity-80" />
                    <p className="font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                      Cậu chưa thả tim nhân vật nào nè
                    </p>
                    <button
                      type="button"
                      onClick={() => setView('main')}
                      className="fabric-btn mt-4 rounded-full bg-[#5E8C4E] px-6 py-2.5 text-base font-bold text-[#FBF3EA]"
                    >
                      Quay lại xem hồ sơ
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {favoriteCharacters.map((char) => {
                      const imgSrc = char.avatarUrl ? resolveImageUrl(char.avatarUrl) : '';
                      return (
                        <article
                          key={char.id}
                          onClick={() => setOpenCharId(char.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setOpenCharId(char.id);
                            }
                          }}
                          className="group relative flex cursor-pointer flex-col rounded-2xl border-2 border-white bg-[#FFFCF7] p-2 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-[#CDEBD6]/20 dark:bg-[#233828]"
                        >
                          <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#CDEBD6]/35 dark:bg-[#1a2c1e]">
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={char.name}
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  const el = e.currentTarget;
                                  if (el.src !== window.location.origin + BUNNY_MASCOT_URL) {
                                    el.src = BUNNY_MASCOT_URL;
                                  }
                                }}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-[#FBF3EA] dark:bg-[#1f3324]">
                                <img
                                  src={BUNNY_MASCOT_URL}
                                  alt=""
                                  aria-hidden="true"
                                  className="h-3/4 w-3/4 object-contain opacity-85 mix-blend-multiply dark:mix-blend-normal"
                                />
                              </div>
                            )}

                            <button
                              type="button"
                              aria-label={`Bỏ thích ${char.name}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleFavorite(char.id);
                              }}
                              className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#D46F96] shadow-sm transition-transform hover:scale-110 dark:bg-[#1a2b1e]/90 dark:text-[#F2A7C3]"
                            >
                              <Heart className="h-4 w-4 fill-current" />
                            </button>
                          </div>

                          <div className="mt-2 px-0.5">
                            <h3 className="truncate font-cute text-sm font-bold text-[#34543A] dark:text-[#EDF6EE]">
                              {char.name}
                            </h3>
                            {char.tags.length > 0 && (
                              <p className="mt-0.5 truncate text-[11px] font-medium text-[#5E8C4E] dark:text-[#B9DC9A]">
                                {char.tags.slice(0, 2).join(' · ')}
                              </p>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* VIEW: FORUM */}
            {view === 'forum' && (
              <div className="animate-page-flip">
                <ForumBoard
                  topics={data.topics}
                  siteConfig={data.siteConfig}
                  adminToken={adminToken}
                  onRefresh={fetchBootstrap}
                />
              </div>
            )}

            {/* VIEW: TIPS & COMMANDS VAULT */}
            {view === 'tips' && (
              <div className="animate-page-flip">
                <TipsVault tips={data.tips} siteConfig={data.siteConfig} />
              </div>
            )}

            {/* VIEW: ADMIN PLANNER */}
            {view === 'admin' && (
              <div className="animate-page-flip">
                <AdminPanel
                  adminToken={adminToken}
                  adminConfigured={data.adminConfigured}
                  adminEnvManaged={data.adminEnvManaged}
                  siteConfig={data.siteConfig}
                  tags={data.tags}
                  tracks={data.tracks}
                  announcements={data.announcements}
                  topics={data.topics}
                  charactersPublic={data.characters}
                  tips={data.tips}
                  stats={data.stats}
                  onAuthSuccess={(token) => {
                    setAdminToken(token);
                    adminTokenRef.current = token;
                    fetchBootstrap();
                  }}
                  onLogout={handleLogoutAdmin}
                  onRefreshAll={fetchBootstrap}
                />
              </div>
            )}
          </main>

          {/* Footer with Social Links (Discord, Page) & Guide Link */}
          <footer className="relative z-10 border-t border-dashed border-[#8DBB74]/45 bg-[#FBF3EA]/90 px-4 pt-6 pb-28 sm:pb-8 dark:border-[#CDEBD6]/15 dark:bg-[#192b1e]/90 xl:pl-20">
            <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div>
                <p className="font-cute text-base font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                  {data.siteConfig.footerNote}
                </p>
                <div className="mt-1 flex items-center justify-center sm:justify-start gap-4 text-sm text-[#5E8C4E] dark:text-[#B9DC9A]">
                  <button
                    type="button"
                    onClick={() => {
                      setIntroStep('guide');
                      setView('intro');
                    }}
                    className="hover:underline underline-offset-4 inline-flex items-center gap-1"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Xem lại giới thiệu
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('gate')}
                    className="hover:underline underline-offset-4"
                  >
                    Về cổng chào
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3">
                {data.siteConfig.discordUrl ? (
                  <a
                    href={data.siteConfig.discordUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fabric-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#CDEBD6] px-4 text-sm font-bold text-[#34543A] hover:bg-[#B9DC9A] dark:bg-[#2c4a33] dark:text-[#EDF6EE]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Discord</span>
                  </a>
                ) : (
                  <span className="inline-flex min-h-[42px] items-center rounded-full border border-dashed border-[#8DBB74]/55 px-4 py-2 text-center text-sm text-[#5E8C4E] dark:text-[#B9DC9A]">
                    Discord (Tương lai sẽ sớm có sever discord ạ)
                  </span>
                )}

                {data.siteConfig.pageUrl ? (
                  <a
                    href={data.siteConfig.pageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fabric-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#F8D6E0] px-4 text-sm font-bold text-[#7A3550] hover:bg-[#F2A7C3] dark:bg-[#4e313e] dark:text-[#F8D6E0]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Page</span>
                  </a>
                ) : (
                  <span className="inline-flex min-h-[42px] items-center rounded-full border border-dashed border-[#F2A7C3]/75 px-4 text-sm text-[#A8486D] dark:text-[#F2A7C3]">
                    Page
                  </span>
                )}
              </div>
            </div>
          </footer>

          {/* Mobile Fixed Bottom Tab Bar (Thumb-zone navigation) */}
          <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-4 border-t border-[#8DBB74]/35 bg-[#FBF3EA]/95 backdrop-blur-md md:hidden dark:border-[#CDEBD6]/15 dark:bg-[#192b1e]/95">
            {[
              { id: 'main' as AppView, label: 'Hồ sơ', icon: Home },
              { id: 'favorites' as AppView, label: 'Thích', icon: Heart },
              { id: 'forum' as AppView, label: 'Idea', icon: MessageSquare },
              { id: 'tips' as AppView, label: 'Tips', icon: BookMarked },
            ].map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
                    active
                      ? 'text-[#3F6B3A] dark:text-[#F2A7C3]'
                      : 'text-[#5E8C4E]/80 dark:text-[#B8D3BC]'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? 'fill-current opacity-90' : ''}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Always-visible Vinyl Music Player (auto-plays on first interaction once entered) */}
      <MusicPlayerDock
        tracks={data.tracks}
        autoStartTrigger={view !== 'gate'}
      />

      {/* Character Profile Detail Modal */}
      {openCharacter && (
        <CharacterProfileModal
          character={openCharacter}
          adminToken={adminToken}
          onClose={() => setOpenCharId(null)}
          onToggleFavorite={handleToggleFavorite}
          onRecordClick={handleRecordClick}
          onCommentAdded={fetchBootstrap}
        />
      )}

      {/* Random Bunny Umbrella Mini-Game */}
      {randomOpen && (
        <RandomBunnyModal
          characters={data.characters}
          onClose={() => setRandomOpen(false)}
          onOpenCharacter={(char) => setOpenCharId(char.id)}
        />
      )}
    </div>
  );
}
