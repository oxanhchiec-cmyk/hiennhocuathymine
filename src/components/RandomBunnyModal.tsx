import React, { useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { CharacterPublic } from '../types';
import { resolveImageUrl } from '../utils/links';
import {
  BUNNY_MASCOT_URL,
  CharacterPlaceholderArt,
  UmbrellaStickerSvg,
  WashiTape,
} from './ScrapbookArt';

interface RandomBunnyModalProps {
  characters: CharacterPublic[];
  onClose: () => void;
  onOpenCharacter: (char: CharacterPublic) => void;
}

type Stage = 'choose' | 'running' | 'reveal';

const UMBRELLAS = [
  { id: 'pink', label: 'Dù hồng sen', color: '#F2A7C3' },
  { id: 'mint', label: 'Dù lá mint', color: '#8DBB74' },
  { id: 'butter', label: 'Dù vàng bơ', color: '#F5E7A8' },
];

export function RandomBunnyModal({ characters, onClose, onOpenCharacter }: RandomBunnyModalProps) {
  const [stage, setStage] = useState<Stage>('choose');
  const [pickedColor, setPickedColor] = useState('#F2A7C3');
  const [chosenChar, setChosenChar] = useState<CharacterPublic | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handlePickUmbrella = (color: string) => {
    if (characters.length === 0) return;
    setPickedColor(color);
    setStage('running');
    setImgFailed(false);

    const pick = characters[Math.floor(Math.random() * characters.length)];
    setChosenChar(pick);

    window.setTimeout(() => {
      setStage('reveal');
    }, 1700);
  };

  const handleReset = () => {
    setStage('choose');
    setChosenChar(null);
    setImgFailed(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#152418]/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-gentle-pop torn-paper-card paper-grid relative w-full max-w-md overflow-hidden rounded-3xl p-6 sm:p-7 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <WashiTape variant="butter" className="absolute left-8 -top-3 w-20 -rotate-3" />

        <div className="flex items-center justify-between gap-2 pb-3 border-b border-dashed border-[#8DBB74]/40">
          <h2 className="font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
            Chọn dù cho bé thỏ
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trò chơi"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full hover:bg-[#CDEBD6]/50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {characters.length === 0 ? (
          <p className="py-10 font-note text-base text-[#5E8C4E] dark:text-[#B9DC9A]">
            Hiện chưa có nhân vật nào trên hiên để bé thỏ đi tìm rồi.
          </p>
        ) : stage === 'choose' ? (
          <div className="mt-5 space-y-5">
            <div className="flex flex-col items-center">
              <div className="animate-float-gentle overflow-hidden rounded-full border-4 border-white bg-[#FBF3EA] shadow-md">
                <img
                  src={BUNNY_MASCOT_URL}
                  alt="Thỏ bông xanh"
                  referrerPolicy="no-referrer"
                  className="h-28 w-28 object-cover mix-blend-multiply dark:mix-blend-normal"
                />
              </div>
              <p className="mt-3 font-note text-lg text-[#34543A] dark:text-[#EDF6EE]">
                Hôm nay bạn chưa biết gặp ai? Chọn một chiếc ô nhỏ cho bé thỏ nhé!
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {UMBRELLAS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handlePickUmbrella(u.color)}
                  className="fabric-btn flex flex-col items-center gap-2 rounded-2xl border-2 border-white bg-white/90 p-3 hover:bg-[#CDEBD6]/35 dark:border-[#8DBB74]/40 dark:bg-[#233828]"
                >
                  <UmbrellaStickerSvg color={u.color} size={52} />
                  <span className="font-cute text-sm font-bold text-[#34543A] dark:text-[#EDF6EE]">
                    {u.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : stage === 'running' ? (
          <div className="py-8 space-y-5 overflow-hidden">
            <div className="relative h-32 flex items-center justify-start pl-6">
              <div className="animate-bunny-run flex items-end gap-1">
                <div className="overflow-hidden rounded-full border-4 border-white bg-[#FBF3EA] shadow-md">
                  <img
                    src={BUNNY_MASCOT_URL}
                    alt="Thỏ chạy đi tìm hoàng tử"
                    referrerPolicy="no-referrer"
                    className="h-24 w-24 object-cover mix-blend-multiply dark:mix-blend-normal"
                  />
                </div>
                <UmbrellaStickerSvg color={pickedColor} size={46} className="-ml-6 mb-10 rotate-12" />
              </div>
            </div>
            <p className="font-cute text-lg font-bold text-[#3F6B3A] dark:text-[#CDEBD6] px-2">
              Con thỏ sẽ đem đến cho bạn một chàng hoàng tử bất ngờ...
            </p>
          </div>
        ) : (
          chosenChar && (
            <div className="mt-5 space-y-4">
              <p className="font-note text-base text-[#5E8C4E] dark:text-[#B9DC9A]">
                Con thỏ đã đem tới một chiếc sticker đặc biệt!
              </p>

              <div className="animate-sticker-slap mx-auto w-60 rounded-2xl border-[6px] border-white bg-[#FFFCF7] p-2 shadow-xl dark:border-[#CDEBD6]/80 dark:bg-[#253b2b]">
                <div className="aspect-[4/5] w-full overflow-hidden rounded-xl">
                  {resolveImageUrl(chosenChar.avatarUrl) && !imgFailed ? (
                    <img
                      src={resolveImageUrl(chosenChar.avatarUrl)}
                      alt={chosenChar.name}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <CharacterPlaceholderArt name={chosenChar.name} />
                  )}
                </div>
                <h3 className="mt-3 font-cute text-xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                  {chosenChar.name}
                </h3>
                {chosenChar.shortDescription && (
                  <p className="mt-1 line-clamp-2 text-sm text-[#4E6F53] dark:text-[#D5E6D8]">
                    {chosenChar.shortDescription}
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="fabric-btn flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#8DBB74] bg-[#FBF3EA] px-4 text-base font-bold text-[#3F6B3A] dark:bg-[#223828] dark:text-[#CDEBD6]"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Chọn lại</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCharacter(chosenChar);
                  }}
                  className="fabric-btn flex min-h-[46px] flex-1 items-center justify-center rounded-full bg-[#5E8C4E] px-4 text-base font-bold text-[#FBF3EA] hover:bg-[#3F6B3A]"
                >
                  Xem hồ sơ ngay
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
