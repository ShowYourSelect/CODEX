import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { Chapter, Principle } from '../types/codex';

interface ChapterSidebarProps {
  chapters: Chapter[];
  principles: Principle[];
  selectedChapterId: string | 'all';
  onSelectChapter: (id: string | 'all') => void;
  onCreateChapter: () => void;
  onEditChapter: (chapter: Chapter) => void;
  onDeleteChapter: (chapter: Chapter) => void;
  onReorderChapter: (chapterId: string, direction: 'up' | 'down') => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function ChapterSidebar({
  chapters,
  principles,
  selectedChapterId,
  onSelectChapter,
  onCreateChapter,
  onEditChapter,
  onDeleteChapter,
  onReorderChapter,
  mobileOpen,
  onCloseMobile,
}: ChapterSidebarProps) {
  const countByChapter = principles.reduce<Record<string, number>>((acc, pr) => {
    acc[pr.chapterId] = (acc[pr.chapterId] || 0) + 1;
    return acc;
  }, {});

  const handleSelect = (id: string | 'all') => {
    onSelectChapter(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 pb-4 mb-3 border-b border-black/[0.08] dark:border-white/[0.08]">
        <h2 className="text-xs font-medium tracking-wide text-[#6E6A63] dark:text-[#9A968E]">
          Главы кодекса
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onCreateChapter();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md text-[#1C1917] dark:text-[#F2EFE9] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Глава</span>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-md text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] cursor-pointer"
            aria-label="Закрыть список глав"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Overview item: All principles */}
      <button
        type="button"
        onClick={() => handleSelect('all')}
        className={`w-full text-left px-3 py-2.5 rounded-lg mb-2 transition-colors flex items-center justify-between gap-3 cursor-pointer ${
          selectedChapterId === 'all'
            ? 'bg-black/[0.06] dark:bg-white/[0.07] text-[#1C1917] dark:text-[#F2EFE9] font-medium'
            : 'text-[#6E6A63] dark:text-[#9A968E] hover:bg-black/[0.03] dark:hover:bg-white/[0.04] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
        }`}
      >
        <span className="text-sm truncate">Весь кодекс</span>
        <span className="text-xs tabular-nums opacity-75 shrink-0">{principles.length}</span>
      </button>

      {/* Chapters list */}
      <nav aria-label="Главы" className="flex-1 overflow-y-auto space-y-1 pr-0.5">
        {chapters.map((chapter, index) => {
          const isSelected = selectedChapterId === chapter.id;
          const count = countByChapter[chapter.id] || 0;
          const numLabel = String(index + 1).padStart(2, '0');

          return (
            <div
              key={chapter.id}
              className={`group rounded-lg transition-colors ${
                isSelected
                  ? 'bg-black/[0.06] dark:bg-white/[0.07]'
                  : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
              }`}
            >
              <div className="flex items-start justify-between gap-2 px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => handleSelect(chapter.id)}
                  className="flex-1 min-w-0 text-left flex items-start gap-2.5 cursor-pointer"
                >
                  <span
                    className={`text-xs tabular-nums pt-0.5 shrink-0 ${
                      isSelected
                        ? 'text-[#8C5E2A] dark:text-[#C8A97E] font-medium'
                        : 'text-[#6E6A63] dark:text-[#9A968E]'
                    }`}
                  >
                    {numLabel}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span
                      className={`block text-sm leading-snug ${
                        isSelected
                          ? 'text-[#1C1917] dark:text-[#F2EFE9] font-medium'
                          : 'text-[#3F3C37] dark:text-[#D5D0C7]'
                      }`}
                    >
                      {chapter.title}
                    </span>
                    <span className="block text-[11px] text-[#6E6A63] dark:text-[#9A968E] mt-0.5 tabular-nums">
                      {count}{' '}
                      {count === 1 ? 'принцип' : count >= 2 && count <= 4 ? 'принципа' : 'принципов'}
                    </span>
                  </span>
                </button>
              </div>

              {/* Action bar for active or hovered chapter */}
              <div
                className={`px-3 pb-2 flex items-center justify-end gap-1 transition-opacity ${
                  isSelected
                    ? 'opacity-100'
                    : 'opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onReorderChapter(chapter.id, 'up')}
                  disabled={index === 0}
                  className="p-1.5 rounded text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
                  aria-label={`Переместить главу «${chapter.title}» выше`}
                  title="Выше"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onReorderChapter(chapter.id, 'down')}
                  disabled={index === chapters.length - 1}
                  className="p-1.5 rounded text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
                  aria-label={`Переместить главу «${chapter.title}» ниже`}
                  title="Ниже"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCloseMobile();
                    onEditChapter(chapter);
                  }}
                  className="p-1.5 rounded text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] cursor-pointer"
                  aria-label={`Редактировать главу «${chapter.title}»`}
                  title="Редактировать главу"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCloseMobile();
                    onDeleteChapter(chapter);
                  }}
                  className="p-1.5 rounded text-[#6E6A63] dark:text-[#9A968E] hover:text-red-600 dark:hover:text-red-400 hover:bg-black/[0.05] dark:hover:bg-white/[0.06] cursor-pointer"
                  aria-label={`Удалить главу «${chapter.title}»`}
                  title="Удалить главу"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}

        {chapters.length === 0 && (
          <div className="py-6 px-3 text-xs text-[#6E6A63] dark:text-[#9A968E] leading-relaxed">
            У вас пока нет ни одной главы. Создайте первую, чтобы структурировать принципы.
          </div>
        )}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden lg:block w-72 xl:w-80 shrink-0 border-r border-black/[0.08] dark:border-white/[0.08] pr-6">
        <div className="sticky top-24 max-h-[calc(100vh-7.5rem)] flex flex-col">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[84vw] max-w-xs h-full bg-[#F7F4EE] dark:bg-[#121216] border-r border-black/[0.08] dark:border-white/[0.08] p-5 flex flex-col">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
