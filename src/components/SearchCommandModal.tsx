import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Search, Shuffle, X } from 'lucide-react';
import type { Chapter, Principle } from '../types/codex';

interface SearchCommandModalProps {
  open: boolean;
  chapters: Chapter[];
  principles: Principle[];
  onClose: () => void;
  onSelectChapter: (chapterId: string) => void;
  onSelectPrinciple: (principle: Principle) => void;
  onRemindNow: () => void;
}

type SearchResultItem =
  | { type: 'chapter'; chapter: Chapter }
  | { type: 'principle'; principle: Principle; chapterTitle: string };

export function SearchCommandModal({
  open,
  chapters,
  principles,
  onClose,
  onSelectChapter,
  onSelectPrinciple,
  onRemindNow,
}: SearchCommandModalProps) {
  const [queryText, setQueryText] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const chapterMap = useMemo(() => {
    const map = new Map<string, Chapter>();
    chapters.forEach((c) => map.set(c.id, c));
    return map;
  }, [chapters]);

  const results = useMemo<SearchResultItem[]>(() => {
    const q = queryText.trim().toLowerCase();
    const items: SearchResultItem[] = [];

    if (!q) {
      chapters.slice(0, 4).forEach((ch) => items.push({ type: 'chapter', chapter: ch }));
      principles.slice(0, 6).forEach((pr) => {
        items.push({
          type: 'principle',
          principle: pr,
          chapterTitle: chapterMap.get(pr.chapterId)?.title ?? '',
        });
      });
      return items;
    }

    chapters.forEach((ch) => {
      if (
        ch.title.toLowerCase().includes(q) ||
        ch.subtitle.toLowerCase().includes(q)
      ) {
        items.push({ type: 'chapter', chapter: ch });
      }
    });

    principles.forEach((pr) => {
      const chTitle = chapterMap.get(pr.chapterId)?.title ?? '';
      if (
        pr.title.toLowerCase().includes(q) ||
        pr.body.toLowerCase().includes(q) ||
        pr.quickPhrase.toLowerCase().includes(q) ||
        chTitle.toLowerCase().includes(q)
      ) {
        items.push({
          type: 'principle',
          principle: pr,
          chapterTitle: chTitle,
        });
      }
    });

    return items.slice(0, 20);
  }, [queryText, chapters, principles, chapterMap]);

  useEffect(() => {
    if (!open) return;
    setQueryText('');
    setActiveIndex(0);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [queryText]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        const chosen = results[activeIndex];
        if (chosen.type === 'chapter') {
          onSelectChapter(chosen.chapter.id);
        } else {
          onSelectPrinciple(chosen.principle);
        }
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, results, activeIndex, onClose, onSelectChapter, onSelectPrinciple]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-start justify-center pt-[10vh] px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Поиск по кодексу"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-white dark:bg-[#121216] border border-black/[0.1] dark:border-white/[0.1] rounded-2xl overflow-hidden"
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-black/[0.08] dark:border-white/[0.08]">
          <Search className="w-4 h-4 text-[#6E6A63] dark:text-[#9A968E] shrink-0" />
          <input
            type="text"
            autoFocus
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Найти главу, принцип или фразу..."
            className="flex-1 bg-transparent text-sm text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#9A968E] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] cursor-pointer"
            aria-label="Закрыть поиск"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Reminder Shortcut when input is empty */}
        {!queryText.trim() && principles.length > 0 && (
          <div className="px-3 pt-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onRemindNow();
              }}
              className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-[#F7F4EE] dark:bg-white/[0.04] hover:bg-[#EFECE5] dark:hover:bg-white/[0.08] transition-colors text-left cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5 text-xs font-medium text-[#8C5E2A] dark:text-[#C8A97E]">
                <Shuffle className="w-3.5 h-3.5" />
                <span>Напомнить сейчас — открыть случайный принцип</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#6E6A63] dark:text-[#9A968E]" />
            </button>
          </div>
        )}

        {/* Results */}
        <div className="max-h-[55vh] overflow-y-auto p-3 space-y-1">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#6E6A63] dark:text-[#9A968E]">
              Ничего не найдено по запросу «{queryText}»
            </div>
          ) : (
            results.map((item, idx) => {
              const isActive = idx === activeIndex;
              if (item.type === 'chapter') {
                return (
                  <button
                    key={`ch_${item.chapter.id}`}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onSelectChapter(item.chapter.id);
                      onClose();
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-black/[0.06] dark:bg-white/[0.08]'
                        : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <BookOpen className="w-4 h-4 text-[#8C5E2A] dark:text-[#C8A97E] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate text-[#1C1917] dark:text-[#F2EFE9]">
                          {item.chapter.title}
                        </p>
                        {item.chapter.subtitle && (
                          <p className="text-xs text-[#6E6A63] dark:text-[#9A968E] truncate">
                            {item.chapter.subtitle}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-[11px] text-[#6E6A63] dark:text-[#9A968E] shrink-0">
                      Глава
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={`pr_${item.principle.id}`}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onSelectPrinciple(item.principle);
                    onClose();
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-black/[0.06] dark:bg-white/[0.08]'
                      : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate text-[#1C1917] dark:text-[#F2EFE9]">
                      {item.principle.title}
                    </p>
                    <p className="text-xs text-[#6E6A63] dark:text-[#9A968E] truncate">
                      {item.chapterTitle ? `${item.chapterTitle} · ` : ''}
                      {item.principle.quickPhrase
                        ? `«${item.principle.quickPhrase}»`
                        : item.principle.body}
                    </p>
                  </div>
                  <span className="text-[11px] text-[#8C5E2A] dark:text-[#C8A97E] shrink-0">
                    Открыть
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between text-[11px] text-[#6E6A63] dark:text-[#9A968E]">
          <span>↑↓ для выбора · Enter для перехода</span>
          <span>Esc — закрыть</span>
        </div>
      </div>
    </div>
  );
}
