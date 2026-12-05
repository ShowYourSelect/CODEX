import { useState, type MouseEvent } from 'react';
import { ArrowDown, ArrowUp, Check, Copy, Pencil, Trash2 } from 'lucide-react';
import type { FontStyleTokens } from '../lib/typography';
import type { Principle } from '../types/codex';

interface PrincipleCardProps {
  principle: Principle;
  indexLabel: string;
  chapterLabel?: string;
  fontTokens: FontStyleTokens;
  canMoveUp: boolean;
  canMoveDown: boolean;
  showReorder: boolean;
  onOpenFocus: (principle: Principle) => void;
  onEdit: (principle: Principle) => void;
  onDelete: (principle: Principle) => void;
  onMove: (direction: 'up' | 'down') => void;
}

export function PrincipleCard({
  principle,
  indexLabel,
  chapterLabel,
  fontTokens,
  canMoveUp,
  canMoveDown,
  showReorder,
  onOpenFocus,
  onEdit,
  onDelete,
  onMove,
}: PrincipleCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyPhrase = (e: MouseEvent) => {
    e.stopPropagation();
    if (!principle.quickPhrase) return;
    void navigator.clipboard.writeText(principle.quickPhrase);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article
      onClick={() => onOpenFocus(principle)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenFocus(principle);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Открыть принцип: ${principle.title}`}
      className="group bg-white dark:bg-[#121216] border border-black/[0.08] dark:border-white/[0.08] hover:border-black/[0.2] dark:hover:border-white/[0.2] rounded-xl p-6 sm:p-7 transition-colors duration-150 flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5E2A] dark:focus-visible:ring-[#C8A97E]"
    >
      <div>
        {/* Quiet unboxed metadata row */}
        <div className="flex items-center justify-between gap-3 mb-3.5">
          <div className="flex items-center gap-2 text-xs text-[#6E6A63] dark:text-[#9A968E] min-w-0">
            <span className="text-[#8C5E2A] dark:text-[#C8A97E] tabular-nums shrink-0">
              {indexLabel}
            </span>
            {chapterLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">{chapterLabel}</span>
              </>
            )}
          </div>

          <div
            className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {showReorder && (
              <>
                <button
                  type="button"
                  onClick={() => onMove('up')}
                  disabled={!canMoveUp}
                  className="p-1.5 rounded text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
                  aria-label="Переместить выше"
                  title="Выше"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onMove('down')}
                  disabled={!canMoveDown}
                  className="p-1.5 rounded text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
                  aria-label="Переместить ниже"
                  title="Ниже"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => onEdit(principle)}
              className="p-1.5 rounded text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] cursor-pointer"
              aria-label={`Редактировать принцип «${principle.title}»`}
              title="Редактировать"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(principle)}
              className="p-1.5 rounded text-[#6E6A63] dark:text-[#9A968E] hover:text-red-600 dark:hover:text-red-400 hover:bg-black/[0.05] dark:hover:bg-white/[0.06] cursor-pointer"
              aria-label={`Удалить принцип «${principle.title}»`}
              title="Удалить"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Title & Body Excerpt */}
        <h3 className={`${fontTokens.cardTitleClass} text-[#1C1917] dark:text-[#F2EFE9] mb-3`}>
          {principle.title}
        </h3>

        <p className={`${fontTokens.bodyClass} text-[#4A4640] dark:text-[#B8B3AA] line-clamp-4 whitespace-pre-line`}>
          {principle.body}
        </p>
      </div>

      {/* Optional Quick Copy Footer */}
      {principle.quickPhrase.trim().length > 0 && (
        <div
          className="mt-5 pt-4 border-t border-black/[0.06] dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <p className={`${fontTokens.quoteClass} text-[#1C1917] dark:text-[#EAE6DF] line-clamp-2`}>
            «{principle.quickPhrase}»
          </p>
          <button
            type="button"
            onClick={handleCopyPhrase}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-black/[0.12] dark:border-white/[0.12] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#8C5E2A] dark:text-[#C8A97E]" />
                <span>Скопировано</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Копировать</span>
              </>
            )}
          </button>
        </div>
      )}
    </article>
  );
}
