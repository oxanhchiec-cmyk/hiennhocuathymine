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

          <div className="relative mx-auto mt-8 sm:mt-5 flex flex-col items-center justify-center text-center">
            <p className="font-display italic text-lg sm:text-xl text-[#4F7256] dark:text-[#C7DFCB] mb-1">
              Chào mừng các cậu đến với
            </p>

            {/* Centered 3-line calligraphic title embraced by watercolor vine SVG */}
            <div className="relative mx-auto flex w-full max-w-[360px] sm:max-w-[430px] flex-col items-center justify-center py-6 px-5 sm:py-7 sm:px-8">
              {/* Hand-drawn watercolor botanical vine wrapping around the letters */}
              <svg
                viewBox="0 0 420 230"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="vineStemGrad" x1="25" y1="15" x2="395" y2="215" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#6D9B5E" stopOpacity="0.88" />
                    <stop offset="50%" stopColor="#4F7F4D" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#3E6B45" stopOpacity="0.85" />
                  </linearGradient>
                  <linearGradient id="leafWashA" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#A9D78C" stopOpacity="0.72" />
                    <stop offset="100%" stopColor="#4F844E" stopOpacity="0.58" />
                  </linearGradient>
                  <linearGradient id="leafWashB" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0%" stopColor="#8CC178" stopOpacity="0.68" />
                    <stop offset="100%" stopColor="#3E6B45" stopOpacity="0.5" />
                  </linearGradient>
                  <radialGradient id="blushWash" cx="50%" cy="50%" r="55%">
                    <stop offset="0%" stopColor="#F9CEDD" stopOpacity="0.92" />
                    <stop offset="65%" stopColor="#F19FBE" stopOpacity="0.72" />
                    <stop offset="100%" stopColor="#E683AA" stopOpacity="0.18" />
                  </radialGradient>
                  <radialGradient id="sageHalo" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#C8E9B8" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#C8E9B8" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="pinkHalo" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#F8D6E0" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#F8D6E0" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Subtle watercolor ambient washes behind the floral corners */}
                <ellipse cx="78" cy="54" rx="52" ry="34" fill="url(#sageHalo)" />
                <ellipse cx="348" cy="176" rx="56" ry="34" fill="url(#pinkHalo)" />
                <ellipse cx="338" cy="52" rx="40" ry="26" fill="url(#sageHalo)" />

                {/* Upper-left sweeping vine curving gracefully down the left side & curling toward "Của" */}
                <path
                  d="M 102 22 C 62 12, 26 36, 30 74 C 34 108, 66 120, 108 118 C 68 128, 36 148, 38 176 C 40 202, 74 218, 126 210"
                  stroke="url(#vineStemGrad)"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Delicate secondary tendril */}
                <path
                  d="M 32 76 C 14 78, 8 92, 18 100 C 26 106, 34 98, 28 91"
                  stroke="#6D9B5E"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                  strokeOpacity="0.72"
                  fill="none"
                />
                <path
                  d="M 46 148 C 22 146, 14 162, 24 169 C 32 174, 38 166, 32 161"
                  stroke="#6D9B5E"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  strokeOpacity="0.65"
                  fill="none"
                />

                {/* Right-side vine sweeping gently across bottom under "Thymine" and curling upward */}
                <path
                  d="M 304 209 C 350 214, 390 194, 392 156 C 394 122, 366 106, 322 114 C 362 104, 388 80, 382 50 C 376 26, 346 16, 308 24"
                  stroke="url(#vineStemGrad)"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 388 158 C 406 160, 412 146, 402 138 C 395 133, 388 140, 393 146"
                  stroke="#6D9B5E"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  strokeOpacity="0.7"
                  fill="none"
                />
                <path
                  d="M 378 52 C 395 46, 400 32, 390 27 C 382 23, 376 31, 382 36"
                  stroke="#6D9B5E"
                  strokeWidth="1.05"
                  strokeLinecap="round"
                  strokeOpacity="0.62"
                  fill="none"
                />

                {/* Watercolor sage & moss leaves along the left vine */}
                <g>
                  <path d="M 86 19 C 76 4, 62 2, 58 14 C 66 22, 78 24, 86 19 Z" fill="url(#leafWashA)" stroke="#4F7F4D" strokeWidth="0.65" strokeOpacity="0.45" />
                  <path d="M 86 19 Q 72 13 61 13" stroke="#3E6B45" strokeWidth="0.55" strokeOpacity="0.45" />

                  <path d="M 46 34 C 28 24, 16 32, 22 44 C 34 48, 44 43, 46 34 Z" fill="url(#leafWashB)" stroke="#3E6B45" strokeWidth="0.65" strokeOpacity="0.42" />
                  <path d="M 46 34 Q 33 36 23 41" stroke="#3E6B45" strokeWidth="0.55" strokeOpacity="0.42" />

                  <path d="M 31 64 C 14 55, 4 64, 11 75 C 20 78, 28 73, 31 64 Z" fill="url(#leafWashA)" stroke="#4F7F4D" strokeWidth="0.6" strokeOpacity="0.4" />
                  <path d="M 37 96 C 20 100, 14 114, 24 120 C 34 118, 40 106, 37 96 Z" fill="url(#leafWashB)" stroke="#3E6B45" strokeWidth="0.6" strokeOpacity="0.4" />
                  <path d="M 74 118 C 66 105, 52 104, 48 114 C 55 123, 66 124, 74 118 Z" fill="url(#leafWashA)" stroke="#4F7F4D" strokeWidth="0.6" strokeOpacity="0.42" />

                  <path d="M 40 170 C 22 175, 16 190, 26 196 C 36 194, 42 182, 40 170 Z" fill="url(#leafWashA)" stroke="#4F7F4D" strokeWidth="0.6" strokeOpacity="0.42" />
                  <path d="M 70 207 C 58 220, 44 220, 44 209 C 52 200, 64 200, 70 207 Z" fill="url(#leafWashB)" stroke="#3E6B45" strokeWidth="0.6" strokeOpacity="0.42" />
                  <path d="M 106 211 C 98 224, 86 226, 84 216 C 90 208, 100 207, 106 211 Z" fill="url(#leafWashA)" stroke="#4F7F4D" strokeWidth="0.55" strokeOpacity="0.4" />
                </g>

                {/* Watercolor sage & moss leaves along the right vine */}
                <g>
                  <path d="M 332 22 C 342 8, 358 6, 362 18 C 352 25, 340 26, 332 22 Z" fill="url(#leafWashA)" stroke="#4F7F4D" strokeWidth="0.6" strokeOpacity="0.42" />
                  <path d="M 372 38 C 388 30, 398 38, 392 50 C 382 52, 374 46, 372 38 Z" fill="url(#leafWashB)" stroke="#3E6B45" strokeWidth="0.6" strokeOpacity="0.4" />
                  <path d="M 380 86 C 396 84, 406 94, 398 104 C 388 105, 380 96, 380 86 Z" fill="url(#leafWashA)" stroke="#4F7F4D" strokeWidth="0.6" strokeOpacity="0.4" />
                  <path d="M 346 112 C 354 98, 368 98, 372 108 C 365 117, 354 118, 346 112 Z" fill="url(#leafWashB)" stroke="#3E6B45" strokeWidth="0.6" strokeOpacity="0.42" />

                  <path d="M 388 144 C 404 138, 414 148, 406 158 C 396 159, 388 152, 388 144 Z" fill="url(#leafWashA)" stroke="#4F7F4D" strokeWidth="0.6" strokeOpacity="0.4" />
                  <path d="M 372 192 C 388 198, 394 212, 382 217 C 372 213, 367 202, 372 192 Z" fill="url(#leafWashB)" stroke="#3E6B45" strokeWidth="0.65" strokeOpacity="0.45" />
                  <path d="M 332 211 C 338 224, 350 227, 354 217 C 348 208, 338 207, 332 211 Z" fill="url(#leafWashA)" stroke="#4F7F4D" strokeWidth="0.6" strokeOpacity="0.42" />
                </g>

                {/* Watercolor blush lotus blossom (top-left) */}
                <g transform="translate(52 46) rotate(-24)">
                  <ellipse cx="-8" cy="-2" rx="7" ry="12" transform="rotate(-24 -8 -2)" fill="url(#blushWash)" />
                  <ellipse cx="8" cy="-2" rx="7" ry="12" transform="rotate(24 8 -2)" fill="url(#blushWash)" />
                  <ellipse cx="0" cy="-4" rx="6.5" ry="13" fill="url(#blushWash)" stroke="#D97DA1" strokeWidth="0.5" strokeOpacity="0.45" />
                  <circle cx="0" cy="3" r="2.6" fill="#F6DC87" fillOpacity="0.9" />
                </g>

                {/* Watercolor blush lotus blossom (bottom-right) */}
                <g transform="translate(362 184) rotate(22)">
                  <ellipse cx="-8.5" cy="-2" rx="7.5" ry="12.5" transform="rotate(-26 -8.5 -2)" fill="url(#blushWash)" />
                  <ellipse cx="8.5" cy="-2" rx="7.5" ry="12.5" transform="rotate(26 8.5 -2)" fill="url(#blushWash)" />
                  <ellipse cx="0" cy="-4.5" rx="6.8" ry="13.5" fill="url(#blushWash)" stroke="#D97DA1" strokeWidth="0.5" strokeOpacity="0.45" />
                  <circle cx="0" cy="3" r="2.8" fill="#F6DC87" fillOpacity="0.92" />
                </g>

                {/* Tiny delicate white chamomile flowers & pink buds tucked along the vine */}
                <g transform="translate(342 36)">
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <ellipse
                      key={deg}
                      cx="0"
                      cy="-5.2"
                      rx="2.6"
                      ry="4.2"
                      transform={`rotate(${deg})`}
                      fill="#FFFDF6"
                      fillOpacity="0.92"
                      stroke="#7DB36B"
                      strokeWidth="0.35"
                      strokeOpacity="0.45"
                    />
                  ))}
                  <circle cx="0" cy="0" r="2.5" fill="#F3D675" />
                </g>

                <g transform="translate(49 188) scale(0.86)">
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <ellipse
                      key={deg}
                      cx="0"
                      cy="-5.2"
                      rx="2.6"
                      ry="4.2"
                      transform={`rotate(${deg})`}
                      fill="#FFFDF6"
                      fillOpacity="0.92"
                      stroke="#7DB36B"
                      strokeWidth="0.35"
                      strokeOpacity="0.45"
                    />
                  ))}
                  <circle cx="0" cy="0" r="2.5" fill="#F3D675" />
                </g>

                {/* Tiny watercolor rosebud dots */}
                <circle cx="96" cy="21" r="3" fill="#F4A9C4" fillOpacity="0.82" />
                <circle cx="318" cy="209" r="3.2" fill="#F4A9C4" fillOpacity="0.8" />
                <circle cx="29" cy="118" r="2.5" fill="#F8D2DF" fillOpacity="0.88" />
                <circle cx="388" cy="108" r="2.4" fill="#F8D2DF" fillOpacity="0.86" />
              </svg>

              <h1 className="relative z-10 flex flex-col items-center justify-center text-center leading-none">
                {/* Line 1: Hiên Nhỏ */}
                <span className="gate-calli-wrap">
                  <span
                    aria-hidden="true"
                    className="gate-calli-layer gate-calli-outline text-[56px] sm:text-[66px]"
                  >
                    <span className="gate-calli-cap">H</span>iên Nhỏ
                  </span>
                  <span className="gate-calli-layer gate-calli-fill-top text-[56px] sm:text-[66px]">
                    <span className="gate-calli-cap">H</span>iên Nhỏ
                  </span>
                </span>

                {/* Line 2: Của (Cormorant Garamond italic with fine curved lines on both sides) */}
                <span className="my-0.5 flex items-center justify-center gap-2.5 sm:gap-3">
                  <svg width="42" height="12" viewBox="0 0 42 12" fill="none" aria-hidden="true" className="opacity-80">
                    <path
                      d="M 2 9 C 12 10, 18 3, 28 5 C 33 6, 37 6, 40 6"
                      stroke="#5E8C4E"
                      strokeWidth="1.05"
                      strokeLinecap="round"
                    />
                    <circle cx="2" cy="9" r="1.4" fill="#8DBB74" />
                  </svg>
                  <span className="gate-calli-cua text-[19px] sm:text-[22px] tracking-[0.06em]">
                    Của
                  </span>
                  <svg width="42" height="12" viewBox="0 0 42 12" fill="none" aria-hidden="true" className="opacity-80">
                    <path
                      d="M 40 9 C 30 10, 24 3, 14 5 C 9 6, 5 6, 2 6"
                      stroke="#5E8C4E"
                      strokeWidth="1.05"
                      strokeLinecap="round"
                    />
                    <circle cx="40" cy="9" r="1.4" fill="#8DBB74" />
                  </svg>
                </span>

                {/* Line 3: Thymine */}
                <span className="gate-calli-wrap -mt-1">
                  <span
                    aria-hidden="true"
                    className="gate-calli-layer gate-calli-outline text-[52px] sm:text-[62px]"
                  >
                    <span className="gate-calli-cap">T</span>hymine
                  </span>
                  <span className="gate-calli-layer gate-calli-fill-bottom text-[52px] sm:text-[62px]">
                    <span className="gate-calli-cap">T</span>hymine
                  </span>
                </span>
              </h1>
            </div>
          </div>

          {/* Inner note warning card */}
          <div className="paper-grid relative mt-4 rounded-xl border-2 border-dashed border-[#8DBB74]/60 p-5 sm:p-6">
            <FabricButtonPin
              color="#F2A7C3"
              size={26}
              className="absolute -left-3 -top-3 rotate-12"
            />
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-[#C85A82] dark:text-[#F2A7C3]" />
              <div className="space-y-2 text-base leading-relaxed text-[#34543A] dark:text-[#EDF6EE]">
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

            <span className="font-display italic text-lg text-[#4F7256] dark:text-[#C7DFCB]">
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
