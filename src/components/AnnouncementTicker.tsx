import React, { useState } from 'react';
import { Bell, ChevronRight, X } from 'lucide-react';
import { Announcement } from '../types';
import { formatDateTime } from '../utils/links';
import { WashiTape } from './ScrapbookArt';

interface AnnouncementTickerProps {
  announcements: Announcement[];
}

export function AnnouncementTicker({ announcements }: AnnouncementTickerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (announcements.length === 0) return null;

  const selected = announcements.find((a) => a.id === selectedId) || null;
  // Duplicate items for seamless vertical scroll-up loop when multiple or even 1
  const loopItems = announcements.length === 1 ? [announcements[0], announcements[0]] : [...announcements, ...announcements];

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSelectedId(null);
          setModalOpen(true);
        }}
        className="torn-paper-card group flex h-12 w-full items-center gap-3 overflow-hidden rounded-2xl border border-[#8DBB74]/40 bg-[#FFFCF7] px-4 text-left transition-colors hover:bg-[#CDEBD6]/35 dark:border-[#CDEBD6]/20 dark:bg-[#213626] dark:hover:bg-[#2b4431]"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F8D6E0] text-[#A8486D] dark:bg-[#4e313e] dark:text-[#F2A7C3]">
          <Bell className="h-4 w-4" />
        </span>

        <div className="relative h-7 flex-1 overflow-hidden">
          <div className="animate-scroll-up flex flex-col">
            {loopItems.map((ann, idx) => (
              <span
                key={`${ann.id}-${idx}`}
                className="flex h-7 items-center truncate font-cute text-base font-semibold text-[#34543A] dark:text-[#EDF6EE]"
              >
                {ann.title}
              </span>
            ))}
          </div>
        </div>

        <span className="hidden sm:inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#5E8C4E] dark:text-[#B9DC9A]">
          Xem ({announcements.length})
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </button>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18281b]/55 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="animate-gentle-pop torn-paper-card paper-grid relative max-h-[85vh] w-full max-w-lg overflow-hidden rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <WashiTape variant="pink" className="absolute left-8 -top-3 w-24 -rotate-2" />
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-dashed border-[#8DBB74]/40">
              <h2 className="font-cute text-2xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                {selected ? 'Chi tiết thông báo' : 'Bảng thông báo'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Đóng thông báo"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full hover:bg-[#CDEBD6]/50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 max-h-[60vh] overflow-y-auto pr-1">
              {!selected ? (
                <div className="space-y-2.5">
                  {announcements.map((ann) => (
                    <button
                      key={ann.id}
                      type="button"
                      onClick={() => setSelectedId(ann.id)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#8DBB74]/30 bg-white/85 px-4 py-3.5 text-left transition-colors hover:bg-[#CDEBD6]/45 dark:border-[#CDEBD6]/15 dark:bg-[#233828] dark:hover:bg-[#2d4833]"
                    >
                      <div className="min-w-0">
                        <p className="font-cute text-base font-bold text-[#34543A] dark:text-[#EDF6EE] truncate">
                          {ann.title}
                        </p>
                        <p className="mt-0.5 text-sm text-[#5E8C4E] dark:text-[#B9DC9A]">
                          {formatDateTime(ann.createdAt)}
                        </p>
                      </div>
                      <ChevronRight className="h-5 w-5 shrink-0 text-[#5E8C4E]" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="text-sm font-bold text-[#5E8C4E] underline underline-offset-4 dark:text-[#B9DC9A]"
                  >
                    Quay lại danh sách tiêu đề
                  </button>
                  <div className="rounded-2xl bg-white/90 p-5 border border-[#8DBB74]/25 dark:bg-[#233828] dark:border-[#CDEBD6]/15">
                    <h3 className="font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                      {selected.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#5E8C4E] dark:text-[#B9DC9A]">
                      {formatDateTime(selected.createdAt)}
                    </p>
                    <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-[#34543A] dark:text-[#EDF6EE]">
                      {selected.content}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
