import React, { useState } from 'react';
import { Moon, Sun, ShieldAlert, Stamp } from 'lucide-react';
import { SiteConfig } from '../types';
import {
  BUNNY_MASCOT_URL,
  GATE_DARK_BG,
  GATE_LIGHT_BG,
  ChamomileSvg,
  FabricButtonPin,
  LotusBlossomSvg,
  LotusLeafSvg,
  PostageStamp,
  VineCornerSvg,
  WashiTape,
} from './ScrapbookArt';

interface EntryGateProps {
  siteConfig: SiteConfig;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onConfirm: () => void;
}

export function EntryGate({ siteConfig, darkMode, onToggleDarkMode, onConfirm }: EntryGateProps) {
  const [stamped, setStamped] = useState(false);

  const handleConfirmClick = () => {
    if (stamped) return;
    setStamped(true);
    window.setTimeout(() => {
      onConfirm();
    }, 560);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex items-center justify-center px-4 py-10 sm:py-14">
      {/* Watercolor backdrop */}
      <img
        src={darkMode ? GATE_DARK_BG : GATE_LIGHT_BG}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover transition-opacity duration-500"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[#CDEBD6]/25 dark:bg-[#101c13]/35"
      />

      {/* Theme toggle in top-right */}
      <button
        type="button"
        onClick={onToggleDarkMode}
        aria-label={darkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
        className="fabric-btn fixed right-4 top-4 z-30 flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border-2 border-white bg-[#FBF3EA]/95 px-3.5 text-sm font-bold text-[#34543A] dark:border-[#8DBB74]/40 dark:bg-[#223828]/95 dark:text-[#EDF6EE]"
      >
        {darkMode ? <Sun className="h-4 w-4 text-[#F5E7A8]" /> : <Moon className="h-4 w-4 text-[#5E8C4E]" />}
        <span className="hidden sm:inline">{darkMode ? 'Sáng' : 'Tối'}</span>
      </button>

      {/* Main Torn Cream Paper Card */}
      <div
        className={`relative z-10 w-full max-w-xl transition-all duration-500 ${
          stamped ? 'scale-95 -rotate-2 opacity-0 translate-y-4' : 'animate-page-flip'
        }`}
      >
        {/* Corner botanical decorations around the torn paper */}
        <LotusBlossomSvg size={64} className="absolute -left-7 -top-8 z-20 -rotate-12 hidden sm:block" />
        <LotusBlossomSvg size={50} className="absolute -right-6 -bottom-6 z-20 rotate-12 hidden sm:block" />
        <ChamomileSvg size={34} className="absolute -left-4 bottom-12 z-20 rotate-6" />
        <VineCornerSvg className="pointer-events-none absolute -right-10 -top-10 z-0 opacity-85 hidden sm:block" />

        {/* Two diagonal checkered green washi tapes */}
        <WashiTape className="absolute -left-5 -top-3 z-20 -rotate-[22deg] w-24" />
        <WashiTape className="absolute -right-5 -top-3 z-20 rotate-[19deg] w-24" />

        <div className="torn-paper-card relative rounded-2xl px-6 py-8 sm:px-10 sm:py-10 -rotate-[0.6deg]">
          {/* Moss postage stamp */}
          <PostageStamp
            label="LƯU Ý"
            sublabel="XÁC NHẬN"
            className="absolute right-4 top-5 rotate-[6deg]"
          />

          <div className="pr-14 sm:pr-20">
            <p className="gate-neon-sub text-xl sm:text-2xl leading-snug">
              Chào mừng các cậu đến với
            </p>
            <h1 className="gate-neon-title mt-1 text-4xl sm:text-5xl leading-[1.18] tracking-wide">
              {siteConfig.brandTitle}
            </h1>
          </div>

          {/* Inner note warning card */}
          <div className="paper-grid relative mt-6 rounded-xl border-2 border-dashed border-[#8DBB74]/60 p-5 sm:p-6">
            <FabricButtonPin
              color="#F2A7C3"
              size={26}
              className="absolute -left-3 -top-3 rotate-12"
            />
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-[#C85A82] dark:text-[#F2A7C3]" />
              <div className="space-y-2.5 text-base leading-relaxed text-[#34543A] dark:text-[#EDF6EE]">
                <p className="gate-neon-sub text-2xl leading-snug">
                  Chào mừng các cậu đến với Hiên Nhỏ Của Thymine
                </p>
                <p>
                  Nơi đây là góc nhỏ Thymine lưu trữ các cậu trai nhà Thy. Sẽ có cả nội dung 18+ và không, vậy nên các cậu hãy cân nhắc lựa chọn nội dung phù hợp với lứa tuổi nhé!
                </p>
              </div>
            </div>
          </div>

          {/* Stamp confirmation button */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleConfirmClick}
              className={`stamp-seal-btn relative flex min-h-[112px] min-w-[112px] flex-col items-center justify-center bg-[#5E8C4E] px-5 py-4 text-[#FBF3EA] hover:bg-[#3F6B3A] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#F2A7C3] ${
                stamped ? 'animate-stamp-thud bg-[#3F6B3A]' : ''
              }`}
            >
              <Stamp className="mb-1 h-5 w-5" />
              <span className="font-cute text-base font-bold leading-snug text-center">
                Xác nhận
              </span>
            </button>

            <span className="font-script text-xl text-[#2E8C62] drop-shadow-[0_0_8px_rgba(116,238,176,0.55)] dark:text-[#D9FFEC] dark:drop-shadow-[0_0_10px_rgba(92,245,176,0.75)]">
              {stamped ? 'Đã đóng dấu · Đang lật mở sổ tay...' : 'Chạm con tem để đóng dấu vào hiên nhé'}
            </span>
          </div>
        </div>

        {/* Cute plush green bunny holding umbrella sitting on a large lotus leaf in lower corner */}
        <div className="pointer-events-none relative -mt-8 ml-auto mr-1 flex w-36 sm:w-44 flex-col items-center justify-end sm:-right-8 sm:-mt-20">
          <div className="animate-float-gentle relative z-10 overflow-hidden rounded-full border-4 border-white bg-[#FBF3EA] shadow-lg">
            <img
              src={BUNNY_MASCOT_URL}
              alt="Thỏ bông xanh lá cầm dù hoa sen"
              referrerPolicy="no-referrer"
              className="h-28 w-28 sm:h-32 sm:w-32 object-cover mix-blend-multiply dark:mix-blend-normal"
            />
          </div>
          <LotusLeafSvg size={118} className="-mt-6 opacity-95" />
        </div>
      </div>
    </div>
  );
}
