import React, { useState } from 'react';
import { BookMarked, Check, Copy, Terminal } from 'lucide-react';
import { SiteConfig, TipItem } from '../types';
import { FabricButtonPin, WashiTape } from './ScrapbookArt';

interface TipsVaultProps {
  tips: TipItem[];
  siteConfig: SiteConfig;
}

export function TipsVault({ tips, siteConfig }: TipsVaultProps) {
  const [filter, setFilter] = useState<'all' | 'tip' | 'command'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visible = tips.filter((t) => (filter === 'all' ? true : t.category === filter));

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section className="torn-paper-card paper-grid relative rounded-3xl p-5 sm:p-8">
      <WashiTape variant="green" className="absolute left-8 -top-3 w-24 -rotate-2" />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-dashed border-[#8DBB74]/45">
        <div>
          <h2 className="font-display text-3xl text-[#3F6B3A] dark:text-[#CDEBD6]">
            {siteConfig.tipsTitle || 'Kho Tips & Lệnh Hỗ Trợ'}
          </h2>
          {siteConfig.tipsSubtitle && (
            <p className="mt-1 whitespace-pre-line text-base text-[#4E6F53] dark:text-[#D5E6D8]">
              {siteConfig.tipsSubtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 rounded-full bg-[#CDEBD6]/60 p-1 dark:bg-[#233828]">
          {[
            { key: 'all', label: 'Tất cả' },
            { key: 'tip', label: 'Mẹo chơi' },
            { key: 'command', label: 'Lệnh OOC' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key as 'all' | 'tip' | 'command')}
              className={`min-h-[38px] whitespace-nowrap rounded-full px-4 text-sm font-bold transition-colors ${
                filter === tab.key
                  ? 'bg-[#5E8C4E] text-[#FBF3EA] shadow-sm'
                  : 'text-[#34543A] hover:bg-white/50 dark:text-[#CDEBD6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="py-12 text-center font-note text-base text-[#5E8C4E] dark:text-[#B9DC9A]">
          Chưa có mục nào trong nhóm này.
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {visible.map((item, idx) => (
            <article
              key={item.id}
              className="relative rounded-2xl border border-[#8DBB74]/35 bg-[#FFFCF7]/95 p-5 shadow-sm dark:border-[#CDEBD6]/15 dark:bg-[#233828]"
            >
              <FabricButtonPin
                color={item.category === 'command' ? '#F5E7A8' : '#F2A7C3'}
                size={20}
                className="absolute -right-2 -top-2"
              />
              <div className="flex items-center gap-2 text-sm font-bold text-[#5E8C4E] dark:text-[#B9DC9A]">
                {item.category === 'command' ? (
                  <>
                    <Terminal className="h-4 w-4" />
                    <span>Lệnh hỗ trợ</span>
                  </>
                ) : (
                  <>
                    <BookMarked className="h-4 w-4" />
                    <span>Mẹo #{idx + 1}</span>
                  </>
                )}
              </div>
              <h3 className="mt-2 font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                {item.title}
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[#34543A] dark:text-[#EDF6EE]">
                {item.content}
              </p>

              {item.code && (
                <div className="mt-4 rounded-xl border border-dashed border-[#8DBB74]/60 bg-[#CDEBD6]/35 p-3.5 dark:bg-[#1a2c1e]">
                  <p className="break-words text-sm leading-relaxed text-[#34543A] dark:text-[#EDF6EE]">
                    {item.code}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, item.code)}
                    className="fabric-btn mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#5E8C4E] px-4 text-sm font-bold text-[#FBF3EA]"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Đã sao chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>Sao chép lệnh</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
