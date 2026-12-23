import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Minus,
  Music,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  Trash2,
  X,
} from 'lucide-react';
import { MusicTrack } from '../types';
import { detectMusicSource } from '../utils/links';
import { synthMusicPlayer } from '../utils/synthAudio';
import { MiniVinylSvg, WashiTape } from './ScrapbookArt';

interface MusicPlayerDockProps {
  tracks: MusicTrack[];
  autoStartTrigger: boolean;
  externalOpen?: boolean;
  onExternalOpenChange?: (open: boolean) => void;
  hideFloatingBar?: boolean;
}

const LOCAL_TRACKS_KEY = 'thymine_user_tracks_v1';

export function MusicPlayerDock({
  tracks,
  autoStartTrigger,
  externalOpen,
  onExternalOpenChange,
  hideFloatingBar = false,
}: MusicPlayerDockProps) {
  const [userTracks, setUserTracks] = useState<MusicTrack[]>(() => {
    try {
      const saved = window.localStorage.getItem(LOCAL_TRACKS_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const allTracks = useMemo(() => [...tracks, ...userTracks], [tracks, userTracks]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [internalExpanded, setInternalExpanded] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const expanded = externalOpen !== undefined ? externalOpen : internalExpanded;
  const setExpanded = (val: boolean | ((prev: boolean) => boolean)) => {
    const next = typeof val === 'function' ? val(expanded) : val;
    setInternalExpanded(next);
    onExternalOpenChange?.(next);
  };
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [formError, setFormError] = useState('');
  const [hasAutoStarted, setHasAutoStarted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const safeIndex = allTracks.length > 0 ? currentIndex % allTracks.length : 0;
  const activeTrack = allTracks[safeIndex] || null;

  // Save user-added tracks
  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_TRACKS_KEY, JSON.stringify(userTracks));
    } catch {
      // ignore storage errors
    }
  }, [userTracks]);

  // Auto-play gently on first interaction anywhere in the web app
  useEffect(() => {
    if (!autoStartTrigger || hasAutoStarted) return;
    const startOnce = () => {
      setHasAutoStarted(true);
      setIsPlaying(true);
      window.removeEventListener('pointerdown', startOnce);
      window.removeEventListener('keydown', startOnce);
    };
    window.addEventListener('pointerdown', startOnce, { once: true });
    window.addEventListener('keydown', startOnce, { once: true });
    return () => {
      window.removeEventListener('pointerdown', startOnce);
      window.removeEventListener('keydown', startOnce);
    };
  }, [autoStartTrigger, hasAutoStarted]);

  // Drive playback for builtin Web Audio synth or direct HTML audio
  useEffect(() => {
    if (!activeTrack || !isPlaying) {
      synthMusicPlayer.stop();
      audioRef.current?.pause();
      return;
    }

    if (activeTrack.sourceType === 'builtin') {
      audioRef.current?.pause();
      synthMusicPlayer.play(activeTrack.url);
    } else if (activeTrack.sourceType === 'audio') {
      synthMusicPlayer.stop();
      if (audioRef.current) {
        audioRef.current.src = activeTrack.url;
        audioRef.current.play().catch(() => {});
      }
    } else {
      // Spotify / YouTube / Drive handled via embedded iframe
      synthMusicPlayer.stop();
      audioRef.current?.pause();
    }

    return () => {
      synthMusicPlayer.stop();
    };
  }, [activeTrack, isPlaying]);

  const handleNext = () => {
    if (allTracks.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % allTracks.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    if (allTracks.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + allTracks.length) % allTracks.length);
    setIsPlaying(true);
  };

  const handleAddUserTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const detected = detectMusicSource(newUrl);
    if (!detected.valid) {
      setFormError('Link chưa đúng định dạng Spotify, YouTube, Google Drive hoặc link nhạc https.');
      return;
    }
    const track: MusicTrack = {
      id: `user-${Date.now()}`,
      title: newTitle.trim() || 'Giai điệu tự thêm',
      artist: 'Danh sách của cậu',
      sourceType: detected.sourceType,
      url: detected.embedUrl,
      addedBy: 'user',
      createdAt: new Date().toISOString(),
    };
    const nextList = [...userTracks, track];
    setUserTracks(nextList);
    setCurrentIndex(tracks.length + nextList.length - 1);
    setIsPlaying(true);
    setExpanded(true);
    setNewTitle('');
    setNewUrl('');
    setShowAddForm(false);
  };

  const handleRemoveUserTrack = (id: string) => {
    setUserTracks((prev) => prev.filter((t) => t.id !== id));
    setCurrentIndex(0);
  };

  const embedInfo = useMemo(() => {
    if (!activeTrack) return null;
    if (activeTrack.sourceType === 'spotify' || activeTrack.sourceType === 'youtube' || activeTrack.sourceType === 'drive') {
      return detectMusicSource(activeTrack.url);
    }
    return null;
  }, [activeTrack]);

  if (!activeTrack) return null;

  return (
    <>
      <audio ref={audioRef} loop preload="none" className="hidden" />

      {/* Persistent floating vinyl player dock */}
      <div className="fixed bottom-16 right-3 z-40 sm:bottom-5 sm:right-5 max-w-[calc(100vw-24px)]">
        {/* Expanded playlist panel */}
        {expanded && (
          <div className="animate-gentle-pop torn-paper-card paper-grid relative mb-3 w-[320px] sm:w-[350px] max-w-[calc(100vw-24px)] rounded-2xl p-4">
            <WashiTape variant="butter" className="absolute left-6 -top-2.5 h-5 w-16 -rotate-3" />
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-dashed border-[#8DBB74]/40">
              <div className="flex items-center gap-2">
                <Music className="h-4 w-4 text-[#5E8C4E] dark:text-[#B9DC9A]" />
                <span className="font-cute text-base font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                  Tủ đĩa than
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setExpanded(false);
                    setMinimized(true);
                  }}
                  aria-label="Thu nhỏ khung nhạc"
                  title="Thu nhỏ khung nhạc"
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full hover:bg-[#CDEBD6]/50"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  aria-label="Đóng danh sách nhạc"
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full hover:bg-[#CDEBD6]/50"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* External embed viewer when active track is Spotify / YouTube / Drive */}
            {embedInfo && embedInfo.valid && isPlaying && (
              <div className="mt-3 overflow-hidden rounded-xl border border-[#8DBB74]/30 bg-[#FBF3EA] dark:bg-[#19291d]">
                <iframe
                  title={activeTrack.title}
                  src={embedInfo.embedUrl}
                  className={`w-full border-0 ${embedInfo.sourceType === 'spotify' ? 'h-20' : 'h-40'}`}
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                />
              </div>
            )}

            {/* Playlist list */}
            <div className="mt-3 max-h-44 space-y-1.5 overflow-y-auto pr-1">
              {allTracks.map((track, idx) => {
                const active = idx === safeIndex;
                return (
                  <div
                    key={track.id}
                    className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm transition-colors ${
                      active
                        ? 'bg-[#CDEBD6] font-bold text-[#34543A] dark:bg-[#315238] dark:text-[#EDF6EE]'
                        : 'hover:bg-[#CDEBD6]/40 dark:hover:bg-[#26402c]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentIndex(idx);
                        setIsPlaying(true);
                      }}
                      className="flex min-w-0 flex-1 flex-col text-left"
                    >
                      <span className="truncate text-[15px]">{track.title}</span>
                      <span className="truncate text-xs opacity-75">
                        {track.artist} ·{' '}
                        {track.sourceType === 'builtin'
                          ? 'Nhạc sẵn'
                          : track.sourceType.toUpperCase()}
                      </span>
                    </button>
                    {track.addedBy === 'user' && (
                      <button
                        type="button"
                        onClick={() => handleRemoveUserTrack(track.id)}
                        aria-label="Xóa bài tự thêm"
                        className="flex min-h-[32px] min-w-[32px] items-center justify-center rounded-full text-[#C85A82] hover:bg-[#F8D6E0]/60"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add custom track */}
            <div className="mt-3 pt-3 border-t border-dashed border-[#8DBB74]/40">
              {!showAddForm ? (
                <button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="fabric-btn flex w-full min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#CDEBD6] px-3 text-sm font-bold text-[#34543A] hover:bg-[#B9DC9A] dark:bg-[#2f4d36] dark:text-[#EDF6EE]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Thêm nhạc Spotify / YouTube / Drive</span>
                </button>
              ) : (
                <form onSubmit={handleAddUserTrack} className="space-y-2">
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Tên bài hát (tùy chọn)"
                    className="w-full rounded-xl border border-[#8DBB74]/50 bg-white/90 px-3 py-2 text-sm text-[#34543A] focus:outline-none focus:ring-2 focus:ring-[#5E8C4E] dark:bg-[#1c2e20] dark:text-[#EDF6EE]"
                  />
                  <input
                    type="url"
                    required
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="Dán link Spotify, YouTube hoặc Drive..."
                    className="w-full rounded-xl border border-[#8DBB74]/50 bg-white/90 px-3 py-2 text-sm text-[#34543A] focus:outline-none focus:ring-2 focus:ring-[#5E8C4E] dark:bg-[#1c2e20] dark:text-[#EDF6EE]"
                  />
                  {formError && <p className="text-xs text-[#C85A82] dark:text-[#F2A7C3]">{formError}</p>}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddForm(false);
                        setFormError('');
                      }}
                      className="flex-1 min-h-[38px] rounded-xl border border-[#8DBB74]/50 text-sm font-semibold"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      className="fabric-btn flex-1 min-h-[38px] rounded-xl bg-[#5E8C4E] text-sm font-bold text-[#FBF3EA]"
                    >
                      Phát ngay
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Compact Vinyl Pill Bar OR Minimized Tiny Vinyl Button */}
        {!hideFloatingBar && (minimized ? (
          <button
            type="button"
            onClick={() => setMinimized(false)}
            aria-label="Mở lại khung nhạc"
            title={`Mở lại khung nhạc (${activeTrack.title})`}
            className="animate-gentle-pop torn-paper-card fabric-btn flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#8DBB74]/50 bg-[#FFFAF3]/95 shadow-lg backdrop-blur-sm dark:border-[#CDEBD6]/30 dark:bg-[#213626]/95"
          >
            <MiniVinylSvg spinning={isPlaying} size={36} />
          </button>
        ) : (
          <div className="animate-gentle-pop torn-paper-card flex items-center gap-1.5 sm:gap-2 rounded-full border-2 border-[#8DBB74]/40 bg-[#FFFAF3]/95 py-1.5 pl-2 pr-2 shadow-lg backdrop-blur-sm dark:border-[#CDEBD6]/25 dark:bg-[#213626]/95">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-label={expanded ? 'Thu gọn danh sách nhạc' : 'Mở danh sách nhạc'}
              className="flex items-center gap-2 min-w-0"
            >
              <MiniVinylSvg spinning={isPlaying} size={36} />
              <div className="hidden sm:flex flex-col text-left max-w-[130px]">
                <span className="truncate font-cute text-sm font-bold leading-tight text-[#3F6B3A] dark:text-[#CDEBD6]">
                  {activeTrack.title}
                </span>
                <span className="truncate text-[11px] text-[#5E8C4E] dark:text-[#B9DC9A]">
                  {isPlaying ? 'Đang phát' : 'Tạm dừng'}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={handlePrev}
              aria-label="Bài trước"
              className="hidden sm:flex min-h-[34px] min-w-[34px] items-center justify-center rounded-full hover:bg-[#CDEBD6]/60"
            >
              <SkipBack className="h-4 w-4 text-[#3F6B3A] dark:text-[#CDEBD6]" />
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Tạm dừng nhạc' : 'Phát nhạc'}
              className="fabric-btn flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full bg-[#5E8C4E] text-[#FBF3EA] hover:bg-[#3F6B3A]"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Bài tiếp theo"
              className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-full hover:bg-[#CDEBD6]/60"
            >
              <SkipForward className="h-4 w-4 text-[#3F6B3A] dark:text-[#CDEBD6]" />
            </button>

            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-label={expanded ? 'Đóng danh sách' : 'Mở danh sách'}
              className="flex min-h-[34px] min-w-[28px] items-center justify-center rounded-full hover:bg-[#CDEBD6]/60"
            >
              {expanded ? (
                <ChevronDown className="h-4 w-4 text-[#3F6B3A] dark:text-[#CDEBD6]" />
              ) : (
                <ChevronUp className="h-4 w-4 text-[#3F6B3A] dark:text-[#CDEBD6]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                setMinimized(true);
              }}
              aria-label="Thu nhỏ khung nhạc"
              title="Thu nhỏ khung nhạc"
              className="flex min-h-[34px] min-w-[30px] items-center justify-center rounded-full text-[#5E8C4E] hover:bg-[#CDEBD6]/60 dark:text-[#B9DC9A]"
            >
              <Minus className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
