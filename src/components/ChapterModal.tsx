import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { FONT_STYLES } from '../lib/typography';
import { LIMITS, validateChapterInput } from '../lib/validation';
import type { Chapter, ChapterFontOverride, FontStyle } from '../types/codex';

interface ChapterModalProps {
  open: boolean;
  editingChapter: Chapter | null;
  onClose: () => void;
  onSave: (data: {
    title: string;
    subtitle: string;
    fontStyleOverride: ChapterFontOverride;
  }) => Promise<void>;
}

export function ChapterModal({
  open,
  editingChapter,
  onClose,
  onSave,
}: ChapterModalProps) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [fontStyleOverride, setFontStyleOverride] = useState<ChapterFontOverride>('inherit');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(editingChapter?.title ?? '');
    setSubtitle(editingChapter?.subtitle ?? '');
    setFontStyleOverride(editingChapter?.fontStyleOverride ?? 'inherit');
    setError(null);
    setSaving(false);
  }, [open, editingChapter]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationError = validateChapterInput(title, subtitle);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({ title, subtitle, fontStyleOverride });
      onClose();
    } catch {
      setError('Не удалось сохранить главу. Попробуйте ещё раз.');
    } finally {
      setSaving(false);
    }
  };

  const styleOptions: { value: ChapterFontOverride; label: string }[] = [
    { value: 'inherit', label: 'Общий стиль' },
    ...(['serif', 'sans', 'manifesto'] as FontStyle[]).map((id) => ({
      value: id,
      label: FONT_STYLES[id].label,
    })),
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="chapter-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-[#121216] border border-black/[0.1] dark:border-white/[0.1] rounded-2xl p-6 sm:p-8"
      >
        <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-black/[0.08] dark:border-white/[0.08]">
          <h2 id="chapter-modal-title" className="text-lg font-semibold">
            {editingChapter ? 'Редактировать главу' : 'Новая глава'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] cursor-pointer"
            aria-label="Закрыть"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="chapter-title" className="text-xs font-medium text-[#6E6A63] dark:text-[#9A968E]">
                Название главы
              </label>
              <span className="text-[11px] tabular-nums text-[#6E6A63] dark:text-[#9A968E]">
                {title.trim().length}/{LIMITS.CHAPTER_TITLE_MAX}
              </span>
            </div>
            <input
              id="chapter-title"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={LIMITS.CHAPTER_TITLE_MAX}
              placeholder="Например: Границы и слово «Нет»"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F7F4EE] dark:bg-[#0B0B0D] border border-black/[0.12] dark:border-white/[0.12] text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#9A968E] focus:outline-none focus:border-[#8C5E2A] dark:focus:border-[#C8A97E]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="chapter-subtitle" className="text-xs font-medium text-[#6E6A63] dark:text-[#9A968E]">
                Контекст ситуации (необязательно)
              </label>
              <span className="text-[11px] tabular-nums text-[#6E6A63] dark:text-[#9A968E]">
                {subtitle.trim().length}/{LIMITS.CHAPTER_SUBTITLE_MAX}
              </span>
            </div>
            <textarea
              id="chapter-subtitle"
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              maxLength={LIMITS.CHAPTER_SUBTITLE_MAX}
              placeholder="Когда открывать эту главу и что она помогает удержать в фокусе"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F7F4EE] dark:bg-[#0B0B0D] border border-black/[0.12] dark:border-white/[0.12] text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#9A968E] focus:outline-none focus:border-[#8C5E2A] dark:focus:border-[#C8A97E] resize-none"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#6E6A63] dark:text-[#9A968E] mb-2">
              Стиль чтения для этой главы
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-lg bg-[#EFECE5] dark:bg-white/[0.05]">
              {styleOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFontStyleOverride(opt.value)}
                  className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    fontStyleOverride === opt.value
                      ? 'bg-white dark:bg-[#1C1C22] text-[#1C1917] dark:text-[#F2EFE9]'
                      : 'text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-600 dark:text-red-400" role="alert">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-black/[0.1] dark:border-white/[0.1] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-medium rounded-lg bg-[#1C1917] text-[#F7F4EE] dark:bg-[#C8A97E] dark:text-[#0B0B0D] hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
            >
              {saving ? 'Сохранение...' : editingChapter ? 'Сохранить' : 'Создать главу'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
