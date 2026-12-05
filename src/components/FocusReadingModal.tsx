import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Copy, Pencil, Shuffle, X } from 'lucide-react';
import type { FontStyleTokens } from '../lib/typography';
import type { Chapter, Principle } from '../types/codex';

interface FocusReadingModalProps {
  principle: Principle | null;
  chapter: Chapter | undefined;
  fontTokens: FontStyleTokens;
  hasPrev: boolean;
  hasNext: boolean;
  canRandom: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRandom: () => void;
  onEdit: (principle: Principle) => void;
}

export function FocusReadingModal({
  principle,
  chapter,
  fontTokens,
  hasPrev,
  hasNext,
  canRandom,
  onClose,
  onPrev,
  onNext,
  onRandom,
  onEdit,
}: FocusReadingModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [principle?.id]);

  useEffect(() => {
    if (!principle) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && hasPrev) {
        onPrev();
      } else if (e.key === 'ArrowRight' && hasNext) {
        onNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [principle, hasPrev, hasNext, onClose, onPrev, onNext]);

  const handleCopy = () => {
    if (!principle?.quickPhrase) return;
    void navigator.clipboard.writeText(principle.quickPhrase);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const paragraphs = principle
    ? principle.body
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <AnimatePresence>
      {principle && (
        <motion.div
          key="focus-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 overflow-y-auto bg-[#F7F4EE]/92 dark:bg-[#070709]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="focus-principle-title"
        >
          <motion.div
            key={principle.id}
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white dark:bg-[#121216] border border-black/[0.09] dark:border-white/[0.09] rounded-2xl p-6 sm:p-11 my-auto"
          >
            {/* Top Context Bar */}
            <div className="flex items-center justify-between gap-4 pb-5 mb-7 border-b border-black/[0.07] dark:border-white/[0.07]">
              <div className="flex items-center gap-2 text-xs text-[#6E6A63] dark:text-[#9A968E] min-w-0">
                <span className="text-[#8C5E2A] dark:text-[#C8A97E] shrink-0">
                  Режим концентрации
                </span>
                {chapter && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{chapter.title}</span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors shrink-0 cursor-pointer"
                aria-label="Закрыть режим чтения"
              >
                <span className="hidden sm:inline">Esc</span>
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Principle Heading */}
            <h2
              id="focus-principle-title"
              className={`${fontTokens.focusTitleClass} text-[#1C1917] dark:text-[#F2EFE9] text-balance mb-6`}
            >
              {principle.title}
            </h2>

            {/* Main Prose */}
            <div className="space-y-4 max-w-prose">
              {paragraphs.map((para, idx) => (
                <p
                  key={idx}
                  className={`${fontTokens.focusBodyClass} text-[#33302B] dark:text-[#CFCAC1] whitespace-pre-line ${
                    idx === 0 && fontTokens.id === 'serif'
                      ? 'first-letter:text-5xl first-letter:font-codex-serif-display first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.85] first-letter:text-[#8C5E2A] dark:first-letter:text-[#C8A97E]'
                      : ''
                  }`}
                >
                  {para}
                </p>
              ))}
            </div>

            {/* Optional Quick-Copy Phrase Block */}
            {principle.quickPhrase.trim().length > 0 && (
              <div className="mt-9 py-6 border-y border-black/[0.08] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] tracking-wide text-[#8C5E2A] dark:text-[#C8A97E] mb-1.5">
                    Фраза для быстрого ответа
                  </p>
                  <p className={`${fontTokens.quoteClass} text-[#1C1917] dark:text-[#F2EFE9]`}>
                    «{principle.quickPhrase}»
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg bg-[#1C1917] text-[#F7F4EE] dark:bg-[#C8A97E] dark:text-[#0B0B0D] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Скопировано</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Копировать фразу</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Footer Controls */}
            <div className="mt-8 pt-5 border-t border-black/[0.06] dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!hasPrev}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-black/[0.1] dark:border-white/[0.1] text-[#1C1917] dark:text-[#F2EFE9] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] disabled:opacity-30 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Предыдущий</span>
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  disabled={!hasNext}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-black/[0.1] dark:border-white/[0.1] text-[#1C1917] dark:text-[#F2EFE9] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] disabled:opacity-30 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Следующий</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {canRandom && (
                  <button
                    type="button"
                    onClick={onRandom}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Другой</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onEdit(principle)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Изменить</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
