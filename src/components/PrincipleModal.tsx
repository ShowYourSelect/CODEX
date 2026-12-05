import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { LIMITS, validatePrincipleInput } from '../lib/validation';
import type { Chapter, Principle } from '../types/codex';

interface PrincipleModalProps {
  open: boolean;
  chapters: Chapter[];
  defaultChapterId: string;
  editingPrinciple: Principle | null;
  onClose: () => void;
  onSave: (data: {
    chapterId: string;
    title: string;
    body: string;
    quickPhrase: string;
  }) => Promise<void>;
}

export function PrincipleModal({
  open,
  chapters,
  defaultChapterId,
  editingPrinciple,
  onClose,
  onSave,
}: PrincipleModalProps) {
  const [chapterId, setChapterId] = useState(defaultChapterId);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [quickPhrase, setQuickPhrase] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setChapterId(editingPrinciple?.chapterId ?? defaultChapterId);
    setTitle(editingPrinciple?.title ?? '');
    setBody(editingPrinciple?.body ?? '');
    setQuickPhrase(editingPrinciple?.quickPhrase ?? '');
    setError(null);
    setSaving(false);
  }, [open, editingPrinciple, defaultChapterId]);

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
    if (!chapterId) {
      setError('Выберите главу для этого принципа.');
      return;
    }
    const validationError = validatePrincipleInput(title, body, quickPhrase);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({ chapterId, title, body, quickPhrase });
      onClose();
    } catch {
      setError('Не удалось сохранить принцип. Попробуйте ещё раз.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="principle-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white dark:bg-[#121216] border border-black/[0.1] dark:border-white/[0.1] rounded-2xl p-6 sm:p-8 my-auto"
      >
        <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-black/[0.08] dark:border-white/[0.08]">
          <h2 id="principle-modal-title" className="text-lg font-semibold">
            {editingPrinciple ? 'Редактировать принцип' : 'Новый принцип'}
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
            <label htmlFor="principle-chapter" className="block text-xs font-medium text-[#6E6A63] dark:text-[#9A968E] mb-1.5">
              Глава
            </label>
            <select
              id="principle-chapter"
              value={chapterId}
              onChange={(e) => setChapterId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F7F4EE] dark:bg-[#0B0B0D] border border-black/[0.12] dark:border-white/[0.12] text-[#1C1917] dark:text-[#F2EFE9] focus:outline-none focus:border-[#8C5E2A] dark:focus:border-[#C8A97E]"
            >
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="principle-title" className="text-xs font-medium text-[#6E6A63] dark:text-[#9A968E]">
                Короткий заголовок
              </label>
              <span className="text-[11px] tabular-nums text-[#6E6A63] dark:text-[#9A968E]">
                {title.trim().length}/{LIMITS.PRINCIPLE_TITLE_MAX}
              </span>
            </div>
            <input
              id="principle-title"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={LIMITS.PRINCIPLE_TITLE_MAX}
              placeholder="Суть принципа в одной фразе"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F7F4EE] dark:bg-[#0B0B0D] border border-black/[0.12] dark:border-white/[0.12] text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#9A968E] focus:outline-none focus:border-[#8C5E2A] dark:focus:border-[#C8A97E]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="principle-body" className="text-xs font-medium text-[#6E6A63] dark:text-[#9A968E]">
                Основной текст (можно вставить совет или разбор от ИИ)
              </label>
              <span className="text-[11px] tabular-nums text-[#6E6A63] dark:text-[#9A968E]">
                {body.trim().length}/{LIMITS.PRINCIPLE_BODY_MAX}
              </span>
            </div>
            <textarea
              id="principle-body"
              rows={8}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={LIMITS.PRINCIPLE_BODY_MAX}
              placeholder="Разделите абзацы пустой строкой — в режиме чтения они будут оформлены с комфортным ритмом..."
              className="w-full px-3.5 py-3 text-sm leading-relaxed rounded-lg bg-[#F7F4EE] dark:bg-[#0B0B0D] border border-black/[0.12] dark:border-white/[0.12] text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#9A968E] focus:outline-none focus:border-[#8C5E2A] dark:focus:border-[#C8A97E]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="principle-phrase" className="text-xs font-medium text-[#6E6A63] dark:text-[#9A968E]">
                Фраза для быстрого копирования в 1 клик (необязательно)
              </label>
              <span className="text-[11px] tabular-nums text-[#6E6A63] dark:text-[#9A968E]">
                {quickPhrase.trim().length}/{LIMITS.QUICK_PHRASE_MAX}
              </span>
            </div>
            <textarea
              id="principle-phrase"
              rows={2}
              value={quickPhrase}
              onChange={(e) => setQuickPhrase(e.target.value)}
              maxLength={LIMITS.QUICK_PHRASE_MAX}
              placeholder="Например: Спасибо, что обратился, но я не смогу взяться за это."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F7F4EE] dark:bg-[#0B0B0D] border border-black/[0.12] dark:border-white/[0.12] text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#9A968E] focus:outline-none focus:border-[#8C5E2A] dark:focus:border-[#C8A97E] resize-none"
            />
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
              {saving ? 'Сохранение...' : editingPrinciple ? 'Сохранить' : 'Добавить принцип'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
