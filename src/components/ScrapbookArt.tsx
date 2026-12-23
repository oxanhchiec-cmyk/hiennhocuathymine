import React from 'react';

export const BUNNY_MASCOT_URL = '/src/assets/images/bunny_umbrella_mascot_1797676629837.jpg';
export const GATE_LIGHT_BG = '/src/assets/images/gate_watercolor_bg_1797676625941.jpg';
export const GATE_DARK_BG = '/src/assets/images/dark_gate_watercolor_bg_1797676628051.jpg';

export function WashiTape({
  className = '',
  variant = 'green',
}: {
  className?: string;
  variant?: 'green' | 'pink' | 'butter';
}) {
  const cls =
    variant === 'pink' ? 'washi-pink' : variant === 'butter' ? 'washi-butter' : 'washi-tape';
  return <span aria-hidden="true" className={`pointer-events-none block h-6 w-20 ${cls} ${className}`} />;
}

export function GinghamBowSvg({
  size = 42,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size * 0.7}
      viewBox="0 0 80 56"
      aria-hidden="true"
      className={`pointer-events-none drop-shadow-sm ${className}`}
    >
      <defs>
        <pattern id="cardGinghamBow" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="#EEF7EF" />
          <rect width="4" height="8" fill="#6FA36B" fillOpacity="0.45" />
          <rect width="8" height="4" fill="#6FA36B" fillOpacity="0.45" />
        </pattern>
      </defs>
      <path d="M36 28 L18 52 L28 48 L31 54 L40 31 Z" fill="url(#cardGinghamBow)" stroke="#3E6B45" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M44 28 L62 52 L52 48 L49 54 L40 31 Z" fill="url(#cardGinghamBow)" stroke="#3E6B45" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M40 24 C28 6, 8 8, 8 22 C8 36, 26 36, 40 24 Z" fill="url(#cardGinghamBow)" stroke="#3E6B45" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M40 24 C52 6, 72 8, 72 22 C72 36, 54 36, 40 24 Z" fill="url(#cardGinghamBow)" stroke="#3E6B45" strokeWidth="1.9" strokeLinejoin="round" />
      <circle cx="40" cy="24" r="7.5" fill="#F8D6E0" stroke="#3E6B45" strokeWidth="1.7" />
      <circle cx="38" cy="22" r="1.1" fill="#3E6B45" />
      <circle cx="42" cy="22" r="1.1" fill="#3E6B45" />
      <circle cx="38" cy="26" r="1.1" fill="#3E6B45" />
      <circle cx="42" cy="26" r="1.1" fill="#3E6B45" />
    </svg>
  );
}

export function BunnyNavIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M9 11C7.6 6.2 7.2 3 9 2.6C10.5 2.3 11.4 5.5 11.8 10" />
      <path d="M15 11C16.4 6.2 16.8 3 15 2.6C13.5 2.3 12.6 5.5 12.2 10" />
      <ellipse cx="12" cy="15.5" rx="6.5" ry="5.5" />
      <circle cx="9.6" cy="15" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="14.4" cy="15" r="0.8" fill="currentColor" stroke="none" />
      <path d="M11.2 17.2C11.7 17.7 12.3 17.7 12.8 17.2" />
    </svg>
  );
}

export function FabricButtonPin({
  color = '#F2A7C3',
  size = 24,
  className = '',
}: {
  color?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={`pointer-events-none drop-shadow-sm ${className}`}
    >
      <circle cx="16" cy="16" r="14" fill={color} stroke="#ffffff" strokeWidth="2" />
      <circle cx="16" cy="16" r="9.5" fill="none" stroke="rgba(52,84,58,0.22)" strokeWidth="1.2" strokeDasharray="2 2" />
      <circle cx="12.5" cy="12.5" r="1.8" fill="#34543A" fillOpacity="0.6" />
      <circle cx="19.5" cy="12.5" r="1.8" fill="#34543A" fillOpacity="0.6" />
      <circle cx="12.5" cy="19.5" r="1.8" fill="#34543A" fillOpacity="0.6" />
      <circle cx="19.5" cy="19.5" r="1.8" fill="#34543A" fillOpacity="0.6" />
      <path d="M12.5 12.5 L19.5 19.5 M19.5 12.5 L12.5 19.5" stroke="#FBF3EA" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function LotusBlossomSvg({ size = 54, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 64" aria-hidden="true" className={`pointer-events-none ${className}`}>
      <g>
        <path d="M36 8 C28 20, 26 34, 36 49 C46 34, 44 20, 36 8Z" fill="#F8D6E0" stroke="#fff" strokeWidth="1.7" />
        <path d="M22 15 C19 29, 25 41, 36 49 C32 34, 28 22, 22 15Z" fill="#F2A7C3" stroke="#fff" strokeWidth="1.5" />
        <path d="M50 15 C53 29, 47 41, 36 49 C40 34, 44 22, 50 15Z" fill="#F2A7C3" stroke="#fff" strokeWidth="1.5" />
        <path d="M11 26 C15 39, 24 47, 36 49 C27 39, 19 31, 11 26Z" fill="#F8D6E0" stroke="#fff" strokeWidth="1.4" />
        <path d="M61 26 C57 39, 48 47, 36 49 C45 39, 53 31, 61 26Z" fill="#F8D6E0" stroke="#fff" strokeWidth="1.4" />
        <path d="M27 38 C31 44, 41 44, 45 38 C42 46, 30 46, 27 38Z" fill="#F5E7A8" opacity="0.9" />
        <ellipse cx="36" cy="51" rx="16" ry="4.5" fill="#8DBB74" opacity="0.9" />
      </g>
    </svg>
  );
}

export function ChamomileSvg({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className={`pointer-events-none ${className}`}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <ellipse
          key={angle}
          cx="20"
          cy="10"
          rx="3.8"
          ry="7.2"
          fill="#FFFCF7"
          stroke="#DFEAD9"
          strokeWidth="0.9"
          transform={`rotate(${angle} 20 20)`}
        />
      ))}
      <circle cx="20" cy="20" r="5.5" fill="#F5D76E" stroke="#E0BD4A" strokeWidth="1.1" />
    </svg>
  );
}

export function LotusLeafSvg({ size = 86, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size * 0.65} viewBox="0 0 120 78" aria-hidden="true" className={`pointer-events-none ${className}`}>
      <ellipse cx="60" cy="40" rx="54" ry="30" fill="#8DBB74" stroke="#5E8C4E" strokeWidth="2" />
      <ellipse cx="58" cy="38" rx="44" ry="23" fill="#B9DC9A" opacity="0.32" />
      <path d="M60 40 L94 18 L110 30 Z" fill="#CDEBD6" opacity="0.45" />
      <path d="M60 40 L18 28 M60 40 L25 58 M60 40 L60 12 M60 40 L60 68 M60 40 L95 56" stroke="#3F6B3A" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

export function VineCornerSvg({ className = '' }: { className?: string }) {
  return (
    <svg width="118" height="118" viewBox="0 0 124 124" fill="none" aria-hidden="true" className={`pointer-events-none ${className}`}>
      <path
        d="M8 10 C32 16, 46 34, 48 60 C50 82, 68 96, 112 108"
        stroke="#5E8C4E"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse cx="26" cy="34" rx="9" ry="4.5" transform="rotate(-35 26 34)" fill="#B9DC9A" stroke="#5E8C4E" strokeWidth="1.2" />
      <ellipse cx="64" cy="54" rx="10" ry="5" transform="rotate(28 64 54)" fill="#8DBB74" stroke="#5E8C4E" strokeWidth="1.2" />
      <ellipse cx="88" cy="98" rx="8.5" ry="4.5" transform="rotate(-18 88 98)" fill="#B9DC9A" stroke="#5E8C4E" strokeWidth="1.2" />
      <circle cx="48" cy="38" r="5" fill="#F8D6E0" stroke="#F2A7C3" strokeWidth="1.2" />
      <circle cx="48" cy="38" r="1.8" fill="#F5E7A8" />
    </svg>
  );
}

export function StarStickerSvg({ color = '#F5E7A8', size = 24, className = '' }: { color?: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className={`pointer-events-none drop-shadow-sm ${className}`}>
      <path
        d="M16 3 L19.8 11.4 L29 12.6 L22.2 19 L23.9 28 L16 23.5 L8.1 28 L9.8 19 L3 12.6 L12.2 11.4 Z"
        fill={color}
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HeartStickerSvg({ color = '#F2A7C3', size = 22, className = '' }: { color?: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className={`pointer-events-none drop-shadow-sm ${className}`}>
      <path
        d="M16 27 C16 27 5 20.2 5 12.4 C5 8.2 8.2 5.2 11.8 5.2 C13.9 5.2 15.2 6.4 16 7.8 C16.8 6.4 18.1 5.2 20.2 5.2 C23.8 5.2 27 8.2 27 12.4 C27 20.2 16 27 16 27 Z"
        fill={color}
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function UmbrellaStickerSvg({
  color = '#F2A7C3',
  handleColor = '#6B4E3D',
  size = 64,
  className = '',
}: {
  color?: string;
  handleColor?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={`drop-shadow-sm ${className}`}>
      <path d="M32 10 L32 48 C32 53, 25 53, 25 48" stroke={handleColor} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path
        d="M8 32 C10 15, 22 10, 32 10 C42 10, 54 15, 56 32 C50 28, 44 28, 40 32 C36 28, 28 28, 24 32 C20 28, 14 28, 8 32 Z"
        fill={color}
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M32 10 C27 17, 25 24, 24 32 M32 10 C37 17, 39 24, 40 32" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" fill="none" />
      <circle cx="32" cy="8.5" r="2.2" fill={handleColor} />
    </svg>
  );
}

export function VintageCameraSvg({ size = 38, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 46 42" aria-hidden="true" className={`pointer-events-none drop-shadow-sm ${className}`}>
      <rect x="4" y="11" width="38" height="24" rx="5" fill="#FBF3EA" stroke="#5E8C4E" strokeWidth="2" />
      <rect x="4" y="18" width="38" height="10" fill="#B9DC9A" opacity="0.45" />
      <path d="M13 11 L16 6 H28 L31 11" fill="#FBF3EA" stroke="#5E8C4E" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="23" cy="23" r="7.5" fill="#FFFCF7" stroke="#3F6B3A" strokeWidth="2" />
      <circle cx="23" cy="23" r="4" fill="#34543A" />
      <circle cx="21.5" cy="21.5" r="1.2" fill="#FFFFFF" />
      <circle cx="34" cy="15.5" r="2" fill="#F2A7C3" />
    </svg>
  );
}

export function MiniVinylSvg({ spinning = false, size = 40 }: { spinning?: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={`${spinning ? 'animate-vinyl' : ''} shrink-0 drop-shadow-sm`}
    >
      <circle cx="24" cy="24" r="22" fill="#2A342C" stroke="#5E8C4E" strokeWidth="1.6" />
      <circle cx="24" cy="24" r="17" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
      <circle cx="24" cy="24" r="13" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
      <circle cx="24" cy="24" r="8.5" fill="#F2A7C3" stroke="#FFFCF7" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="2.6" fill="#34543A" />
    </svg>
  );
}

export function CharacterPlaceholderArt({ name }: { name: string }) {
  const initial = (name.trim()[0] || 'T').toUpperCase();
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#CDEBD6] via-[#FBF3EA] to-[#F8D6E0] dark:from-[#1f3425] dark:via-[#192b1e] dark:to-[#3b2630]">
      <LotusBlossomSvg size={54} className="absolute -bottom-2 -right-2 opacity-70" />
      <ChamomileSvg size={28} className="absolute left-3 top-3 opacity-80" />
      <span className="font-display text-5xl text-[#3F6B3A] dark:text-[#CDEBD6]">{initial}</span>
      <span className="mt-2 font-cute text-xs uppercase tracking-wider text-[#5E8C4E] dark:text-[#B9DC9A]">
        Chưa gắn ảnh
      </span>
    </div>
  );
}

export function PostageStamp({
  label,
  sublabel,
  variant = 'moss',
  className = '',
}: {
  label: string;
  sublabel?: string;
  variant?: 'moss' | 'pink';
  className?: string;
}) {
  const colors =
    variant === 'pink'
      ? 'border-[#F2A7C3] bg-[#FDF0F4] text-[#A8486D] dark:border-[#F2A7C3]/65 dark:bg-[#3A232E] dark:text-[#F8D6E0]'
      : 'border-[#8DBB74] bg-[#FBF3EA] text-[#3F6B3A] dark:border-[#B9DC9A]/65 dark:bg-[#1E3323] dark:text-[#CDEBD6]';

  return (
    <div
      className={`inline-flex flex-col items-center justify-center rounded-sm border-2 border-dashed px-3 py-1.5 text-center shadow-sm ${colors} ${className}`}
    >
      <span className="font-cute text-xs font-bold leading-tight">{label}</span>
      {sublabel && <span className="text-[11px] opacity-80">{sublabel}</span>}
    </div>
  );
}
