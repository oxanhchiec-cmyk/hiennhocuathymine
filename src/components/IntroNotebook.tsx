import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Compass, Moon, Sparkles, Sun } from 'lucide-react';
import { IntroStep, SiteConfig } from '../types';
import {
  BUNNY_MASCOT_URL,
  ChamomileSvg,
  FabricButtonPin,
  HeartStickerSvg,
  MiniVinylSvg,
  StarStickerSvg,
  VintageCameraSvg,
  VineCornerSvg,
  WashiTape,
} from './ScrapbookArt';

interface IntroNotebookProps {
  siteConfig: SiteConfig;
  step: IntroStep;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onChangeStep: (step: IntroStep) => void;
  onBackToGate: () => void;
  onEnterMain: () => void;
}

const STEPS: IntroStep[] = ['guide', 'ggai', 'thymine'];

export function IntroNotebook({
  siteConfig,
  step,
  darkMode,
  onToggleDarkMode,
  onChangeStep,
  onBackToGate,
  onEnterMain,
}: IntroNotebookProps) {
  const stepIndex = STEPS.indexOf(step) === -1 ? 0 : STEPS.indexOf(step);

  const stepMeta: Record<
    IntroStep,
    { labelGreen: string; labelPink: string; badge: string; title: string }
  > = {
    guide: {
      labelGreen: 'Hướng dẫn',
      labelPink: 'Dạo web',
      badge: 'Trang 1 / 3',
      title: siteConfig.introGuideTitle || 'Hướng dẫn dạo chơi web',
    },
    ggai: {
      labelGreen: 'Cách',
      labelPink: 'Roleplay AI',
      badge: 'Trang 2 / 3',
      title: siteConfig.introGgaiTitle || 'Đôi lời về cách roleplay AI',
    },
    thymine: {
      labelGreen: 'Char nhà',
      labelPink: 'Thymine',
      badge: 'Trang 3 / 3',
      title: siteConfig.introThymineTitle || 'Đôi lời về char nhà Thymine',
    },
  };

  const current = stepMeta[step] || stepMeta.guide;

  const handleBack = () => {
    if (stepIndex === 0) {
      onBackToGate();
    } else {
      onChangeStep(STEPS[stepIndex - 1]);
    }
  };

  const handleNext = () => {
    if (stepIndex < STEPS.length - 1) {
      onChangeStep(STEPS[stepIndex + 1]);
    } else {
      onEnterMain();
    }
  };

  return (
    <div className="paper-grid relative min-h-screen w-full overflow-x-hidden flex items-center justify-center px-3 py-8 sm:px-6 sm:py-12">
      {/* Left vertical gingham ribbon with scalloped lace edge */}
      <div
        aria-hidden="true"
        className="fabric-gingham pointer-events-none fixed bottom-0 left-0 top-0 z-0 w-7 sm:w-12 shadow-md"
      >
        <div className="lace-edge-right absolute bottom-0 right-0 top-0 w-3" />
      </div>

      {/* Top-right vine */}
      <VineCornerSvg className="pointer-events-none fixed right-0 top-0 z-0 opacity-80" />

      {/* Theme toggle */}
      <button
        type="button"
        onClick={onToggleDarkMode}
        aria-label={darkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
        className="fabric-btn fixed right-4 top-4 z-30 flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border-2 border-white bg-[#FBF3EA] px-3.5 text-sm font-bold text-[#34543A] dark:border-[#8DBB74]/40 dark:bg-[#223828] dark:text-[#EDF6EE]"
      >
        {darkMode ? <Sun className="h-4 w-4 text-[#F5E7A8]" /> : <Moon className="h-4 w-4 text-[#5E8C4E]" />}
        <span className="hidden sm:inline">{darkMode ? 'Sáng' : 'Tối'}</span>
      </button>

      {/* Main notebook spread */}
      <div key={step} className="animate-page-flip relative z-10 ml-5 sm:ml-8 w-full max-w-2xl">
        {/* Scattered cute stickers around page */}
        <StarStickerSvg color="#F5E7A8" size={30} className="absolute -left-5 -top-5 z-20 -rotate-12" />
        <HeartStickerSvg color="#B9DC9A" size={26} className="absolute right-8 -top-4 z-20 rotate-12" />
        <VintageCameraSvg size={38} className="absolute -right-4 bottom-12 z-20 rotate-[10deg] hidden sm:block" />
        <ChamomileSvg size={28} className="absolute -left-3 bottom-16 z-20 -rotate-6" />

        <div className="torn-paper-card paper-grid relative rounded-3xl px-6 py-8 sm:px-10 sm:py-10">
          <WashiTape variant="pink" className="absolute left-8 -top-3 w-24 -rotate-3" />
          <WashiTape variant="green" className="absolute right-12 -top-3 w-20 rotate-6 hidden sm:block" />

          {/* Step progress tabs */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {STEPS.map((s, idx) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChangeStep(s)}
                  className={`min-h-[36px] rounded-full px-3.5 text-sm font-bold transition-colors ${
                    s === step
                      ? 'bg-[#5E8C4E] text-[#FBF3EA] shadow-sm'
                      : 'bg-[#CDEBD6]/65 text-[#34543A] hover:bg-[#CDEBD6] dark:bg-[#2a4530] dark:text-[#CDEBD6]'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
            <span className="font-note text-base text-[#5E8C4E] dark:text-[#B9DC9A]">
              {current.badge}
            </span>
          </div>

          {/* Cloud scalloped "NOTES"-style header */}
          <div className="mb-6 flex justify-center">
            <div className="cloud-label inline-flex items-center gap-2 px-6 py-2.5 -rotate-1">
              <StarStickerSvg color="#F5E7A8" size={20} />
              <h1 className="font-cute text-2xl sm:text-3xl font-bold tracking-wide">
                <span className="text-[#3F6B3A] dark:text-[#CDEBD6]">{current.labelGreen}</span>{' '}
                <span className="text-[#D46F96] dark:text-[#F2A7C3]">{current.labelPink}</span>
              </h1>
              <FabricButtonPin color="#8DBB74" size={20} />
            </div>
          </div>

          {/* Content area */}
          <div className="relative rounded-2xl bg-[#FFFCF7]/92 p-5 sm:p-7 shadow-inner border border-[#8DBB74]/25 dark:bg-[#233929]/92 dark:border-[#CDEBD6]/15">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              {/* Cute visual badge matching step */}
              <div className="shrink-0">
                {step === 'guide' && (
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-[#F8D6E0]/85 shadow-md rotate-3 dark:bg-[#4a323d]">
                    <MiniVinylSvg spinning size={60} />
                  </div>
                )}
                {step === 'ggai' && (
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-[#CDEBD6]/80 shadow-md -rotate-3 dark:bg-[#2e4b34]">
                    <BookOpen className="h-11 w-11 text-[#3F6B3A] dark:text-[#CDEBD6]" />
                  </div>
                )}
                {step === 'thymine' && (
                  <div className="overflow-hidden rounded-full border-4 border-white bg-[#FBF3EA] shadow-md -rotate-2">
                    <img
                      src={BUNNY_MASCOT_URL}
                      alt="Thỏ bông xanh cầm dù"
                      referrerPolicy="no-referrer"
                      className="h-24 w-24 object-cover mix-blend-multiply dark:mix-blend-normal"
                    />
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-3 text-center sm:text-left">
                <h2 className="font-cute text-xl sm:text-2xl font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                  {current.title}
                </h2>

                {step === 'guide' && (
                  <div className="relative mt-2 text-left">
                    {/* Dashed vertical path line */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-5 left-[18px] top-5 border-l-2 border-dashed border-[#8DBB74]/65 dark:border-[#8DBB74]/45"
                    />
                    <ol className="relative space-y-3">
                      {siteConfig.introGuideBody
                        .split(/\r?\n/)
                        .map((line) => line.trim())
                        .filter(Boolean)
                        .map((line, idx) => {
                          const cleaned = line.replace(/^\d+[.)]\s*/, '').replace(/^[-•*]\s*/, '').trim();
                          const colonIdx = cleaned.indexOf(':');
                          const hasTitle = colonIdx > 0 && colonIdx <= 36;
                          const itemTitle = hasTitle ? cleaned.slice(0, colonIdx).trim() : '';
                          const itemText = hasTitle ? cleaned.slice(colonIdx + 1).trim() : cleaned;
                          const dotStyles = [
                            'bg-[#5E8C4E] text-[#FBF3EA] border-white',
                            'bg-[#F2A7C3] text-[#6A2842] border-white',
                            'bg-[#F5E7A8] text-[#5C4911] border-white',
                            'bg-[#8DBB74] text-[#FBF3EA] border-white',
                          ];
                          const cardStyles = [
                            'bg-[#CDEBD6]/40 border-[#8DBB74]/45 dark:bg-[#2a4530]',
                            'bg-[#F8D6E0]/45 border-[#F2A7C3]/55 dark:bg-[#422c37]',
                            'bg-[#FDF6CF]/65 border-[#E8DC9D]/75 dark:bg-[#3a3621]',
                            'bg-[#E6F1DA]/70 border-[#8DBB74]/50 dark:bg-[#283a24]',
                          ];
                          return (
                            <li key={`${idx}-${itemTitle}`} className="relative flex items-start gap-3">
                              <span
                                className={`relative z-10 mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 font-cute text-sm font-extrabold shadow-sm ${
                                  dotStyles[idx % dotStyles.length]
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <div
                                className={`flex-1 rounded-2xl border border-dashed px-3.5 py-2.5 ${
                                  cardStyles[idx % cardStyles.length]
                                }`}
                              >
                                {itemTitle && (
                                  <p className="font-cute text-sm font-bold text-[#3F6B3A] dark:text-[#CDEBD6]">
                                    {itemTitle}
                                  </p>
                                )}
                                <p className="text-sm leading-relaxed text-[#34543A] dark:text-[#EDF6EE]">
                                  {itemText}
                                </p>
                              </div>
                            </li>
                          );
                        })}
                    </ol>
                  </div>
                )}

                {step === 'ggai' && (
                  <div className="space-y-2.5 text-left">
                    {siteConfig.introGgaiBody
                      .split(/\r?\n/)
                      .map((line) => line.trim())
                      .filter(Boolean)
                      .map((line, idx) => {
                        const colonIdx = line.indexOf(':');
                        const hasPrefix = colonIdx > 0 && colonIdx <= 20;
                        const label = hasPrefix ? line.slice(0, colonIdx).trim() : '';
                        const text = hasPrefix ? line.slice(colonIdx + 1).trim() : line;
                        return (
                          <div
                            key={`${idx}-${label}`}
                            className="rounded-xl border border-dashed border-[#8DBB74]/55 bg-[#CDEBD6]/35 px-4 py-3 dark:border-[#8DBB74]/40 dark:bg-[#2b4530]"
                          >
                            {label && (
                              <p className="font-cute text-base font-bold text-[#3F6B3A] dark:text-[#B9DC9A]">
                                {label}
                              </p>
                            )}
                            <p className="mt-0.5 text-base leading-relaxed text-[#34543A] dark:text-[#EDF6EE]">
                              {text}
                            </p>
                          </div>
                        );
                      })}
                  </div>
                )}

                {step === 'thymine' && (
                  <ul className="space-y-2.5 text-left text-base leading-relaxed text-[#34543A] dark:text-[#EDF6EE]">
                    {siteConfig.introThymineBody
                      .split(/\r?\n/)
                      .map((line) => line.replace(/^[-•*]\s*/, '').trim())
                      .filter(Boolean)
                      .map((line, idx) => {
                        const bgVariants = [
                          'bg-[#CDEBD6]/35 dark:bg-[#2b4530]',
                          'bg-[#F8D6E0]/40 dark:bg-[#442d38]',
                          'bg-[#F5E7A8]/40 dark:bg-[#3f3b22]',
                        ];
                        const dotVariants = [
                          'bg-[#5E8C4E] dark:bg-[#B9DC9A]',
                          'bg-[#D46F96] dark:bg-[#F2A7C3]',
                          'bg-[#8DBB74] dark:bg-[#F5E7A8]',
                        ];
                        return (
                          <li
                            key={`${idx}-${line.slice(0, 12)}`}
                            className={`flex items-start gap-2.5 rounded-xl px-4 py-2.5 ${bgVariants[idx % 3]}`}
                          >
                            <span
                              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dotVariants[idx % 3]}`}
                            />
                            <span>{line}</span>
                          </li>
                        );
                      })}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Navigation buttons */}
          <div className="mt-7 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="fabric-btn flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-[#8DBB74] bg-[#FBF3EA] px-5 text-base font-bold text-[#3F6B3A] hover:bg-[#CDEBD6]/60 dark:border-[#8DBB74]/60 dark:bg-[#223828] dark:text-[#CDEBD6]"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>{stepIndex === 0 ? 'Về cổng chào' : 'Quay lại'}</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="fabric-btn flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-white bg-[#5E8C4E] px-6 text-base font-bold text-[#FBF3EA] hover:bg-[#3F6B3A]"
            >
              {stepIndex === 0 && (
                <>
                  <Compass className="h-5 w-5" />
                  <span>Cách roleplay AI</span>
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
              {stepIndex === 1 && (
                <>
                  <Sparkles className="h-5 w-5" />
                  <span>Đôi lời về nhà Thymine</span>
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
              {stepIndex === 2 && (
                <>
                  <Sparkles className="h-5 w-5" />
                  <span>Bước vào Hiên Nhỏ</span>
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
