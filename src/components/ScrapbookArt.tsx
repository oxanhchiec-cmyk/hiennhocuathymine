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
      <circle cx="12.5" cy="12.5" r="1.8" fill="#34543A" fillOpacity="0.65" />
      <circle cx="19.5" cy="12.5" r="1.8" fill="#34543A" fillOpacity="0.65" />
      <circle cx="12.5" cy="19.5" r="1.8" fill="#34543A" fillOpacity="0.65" />
      <circle cx="19.5" cy="19.5" r="1.8" fill="#34543A" fillOpacity="0.65" />
      <path d="M12.5 12.5 L19.5 19.5 M19.5 12.5 L12.5 19.5" stroke="#fffaf3" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function LotusBlossomSvg({ size = 48, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={`flower-glow pointer-events-none ${className}`}>
      <g>
        <path d="M32 10 C25 20, 23 32, 32 46 C41 32, 39 20, 32 10Z" fill="#F8D6E0" stroke="#fff" strokeWidth="1.8" />
        <path d="M19 18 C17 30, 22 40, 32 46 C29 33, 25 23, 19 18Z" fill="#F2A7C3" stroke="#fff" strokeWidth="1.6" />
        <path d="M45 18 C47 30, 42 40, 32 46 C35 33, 39 23, 45 18Z" fill="#F2A7C3" stroke="#fff" strokeWidth="1.6" />
        <path d="M10 30 C14 40, 22 46, 32 46 C24 38, 17 33, 10 30Z" fill="#F8D6E0" stroke="#fff" strokeWidth="1.5" />
        <path d="M54 30 C50 40, 42 46, 32 46 C40 38, 47 33, 54 30Z" fill="#F8D6E0" stroke="#fff" strokeWidth="1.5" />
        <ellipse cx="32" cy="48" rx="14" ry="4" fill="#8DBB74" opacity="0.85" />
      </g>
    </svg>
  );
}

export function ChamomileSvg({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className={`flower-glow pointer-events-none ${className}`}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <ellipse
          key={angle}
          cx="20"
          cy="10"
          rx="4.2"
          ry="7.5"
          fill="#FFFCF7"
          stroke="#DCE9DF"
          strokeWidth="0.9"
          transform={`rotate(${angle} 20 20)`}
        />
      ))}
      <circle cx="20" cy="20" r="5.5" fill="#F5E7A8" stroke="#E0C36A" strokeWidth="1.2" />
    </svg>
  );
}

export function LotusLeafSvg({ size = 80, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size * 0.65} viewBox="0 0 120 78" aria-hidden="true" className={`pointer-events-none ${className}`}>
      <ellipse cx="60" cy="40" rx="54" ry="30" fill="#8DBB74" stroke="#5E8C4E" strokeWidth="2" />
      <path d="M60 40 L94 20 L108 32 Z" fill="#CDEBD6" opacity="0.35" />
      <path d="M60 40 L18 28 M60 40 L25 58 M60 40 L60 12 M60 40 L60 68 M60 40 L95 56" stroke="#5E8C4E" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

export function VineCornerSvg({ className = '' }: { className?: string }) {
  return (
    <svg width="110" height="110" viewBox="0 0 120 120" fill="none" aria-hidden="true" className={`flower-glow pointer-events-none ${className}`}>
      <path
        d="M8 10 C32 16, 46 34, 48 60 C50 82, 68 96, 108 106"
        stroke="#5E8C4E"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M22 16 C38 8, 52 14, 44 26" stroke="#F2A7C3" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M52 72 C70 68, 84 78, 72 90" stroke="#F2A7C3" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <ellipse cx="26" cy="34" rx="8" ry="4.5" transform="rotate(-35 26 34)" fill="#B9DC9A" stroke="#5E8C4E" strokeWidth="1.2" />
      <ellipse cx="64" cy="54" rx="9" ry="5" transform="rotate(28 64 54)" fill="#8DBB74" stroke="#3F6B3A" strokeWidth="1.2" />
      <ellipse cx="86" cy="96" rx="8" ry="4.5" transform="rotate(-18 86 96)" fill="#B9DC9A" stroke="#5E8C4E" strokeWidth="1.2" />
      <circle cx="48" cy="38" r="5" fill="#F8D6E0" stroke="#F2A7C3" strokeWidth="1.2" />
      <circle cx="48" cy="38" r="1.8" fill="#F5E7A8" />
      <circle cx="72" cy="84" r="4.5" fill="#fffaf3" stroke="#DCE9DF" strokeWidth="1" />
      <circle cx="72" cy="84" r="1.8" fill="#F5E7A8" />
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

export function HeartStickerSvg({ color = '#B9DC9A', size = 22, className = '' }: { color?: string; size?: number; className?: string }) {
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

export function VintageCameraSvg({ size = 34, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" className={`pointer-events-none drop-shadow-sm ${className}`}>
      <rect x="6" y="13" width="32" height="22" rx="5" fill="#CDEBD6" stroke="#3F6B3A" strokeWidth="2" />
      <path d="M14 13 L17 8 H27 L30 13" fill="#B9DC9A" stroke="#3F6B3A" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="22" cy="24" r="6.5" fill="#FBF3EA" stroke="#3F6B3A" strokeWidth="2" />
      <circle cx="22" cy="24" r="3" fill="#5E8C4E" />
      <circle cx="32" cy="18" r="1.8" fill="#F2A7C3" />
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
      <circle cx="24" cy="24" r="22" fill="#2F4F35" stroke="#5E8C4E" strokeWidth="2" />
      <circle cx="24" cy="24" r="17" fill="none" stroke="rgba(205,235,214,0.22)" strokeWidth="1" />
      <circle cx="24" cy="24" r="13" fill="none" stroke="rgba(205,235,214,0.18)" strokeWidth="1" />
      <circle cx="24" cy="24" r="8" fill="#F8D6E0" stroke="#FBF3EA" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="2.2" fill="#34543A" />
    </svg>
  );
}

export function CharacterPlaceholderArt({ name }: { name: string }) {
  const initial = (name.trim()[0] || 'T').toUpperCase();
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#CDEBD6] via-[#FBF3EA] to-[#F8D6E0] dark:from-[#263f2c] dark:via-[#1e3223] dark:to-[#3f2c36]">
      <LotusBlossomSvg size={54} className="absolute -bottom-2 -right-2 opacity-65" />
      <ChamomileSvg size={28} className="absolute left-3 top-3 opacity-75" />
      <span className="font-display text-5xl text-[#3F6B3A] dark:text-[#CDEBD6]">{initial}</span>
      <span className="mt-2 font-note text-sm text-[#5E8C4E] dark:text-[#B9DC9A]">Chưa gắn ảnh bìa</span>
    </div>
  );
}

export function PostageStamp({
  label,
  sublabel,
  className = '',
}: {
  label: string;
  sublabel?: string;
  className?: string;
}) {
  return (
    <div
      className={`stamp-frame inline-flex flex-col items-center justify-center rounded-sm bg-[#FBF3EA] px-3 py-1.5 text-center text-[#3F6B3A] dark:bg-[#223828] dark:text-[#CDEBD6] ${className}`}
    >
      <span className="font-cute text-xs font-bold leading-tight">{label}</span>
      {sublabel && <span className="text-[11px] opacity-80">{sublabel}</span>}
    </div>
  );
}
