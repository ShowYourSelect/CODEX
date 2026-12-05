import { useEffect } from 'react';
import { Moon, Sun, X } from 'lucide-react';
import { FONT_STYLES } from '../lib/typography';
import type { FontStyle, ThemeMode } from '../types/codex';

interface AppearanceModalProps {
  open: boolean;
  theme: ThemeMode;
  fontStyle: FontStyle;
  onClose: () => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeFontStyle: (style: FontStyle) => void;
}

export function AppearanceModal({
  open,
  theme,
  fontStyle,
  onClose,
  onChangeTheme,
  onChangeFontStyle,
}: AppearanceModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="appearance-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-[#121216] border border-black/[0.1] dark:border-white/[0.1] rounded-2xl p-6 sm:p-7"
      >
        <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-black/[0.08] dark:border-white/[0.08]">
          <h2 id="appearance-modal-title" className="text-base font-semibold">
            Оформление кодекса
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

        <div className="space-y-6">
          {/* Theme */}
          <div>
            <p className="text-xs font-medium text-[#6E6A63] dark:text-[#9A968E] mb-2.5">
              Цветовая тема
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeTheme('dark')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'border-[#8C5E2A] dark:border-[#C8A97E] bg-black/[0.04] dark:bg-white/[0.06] text-[#1C1917] dark:text-[#F2EFE9]'
                    : 'border-black/[0.1] dark:border-white/[0.1] text-[#6E6A63] dark:text-[#9A968E]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Тёмная</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeTheme('light')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'border-[#8C5E2A] dark:border-[#C8A97E] bg-black/[0.04] dark:bg-white/[0.06] text-[#1C1917] dark:text-[#F2EFE9]'
                    : 'border-black/[0.1] dark:border-white/[0.1] text-[#6E6A63] dark:text-[#9A968E]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Светлая</span>
              </button>
            </div>
          </div>

          {/* Global Font Style */}
          <div>
            <p className="text-xs font-medium text-[#6E6A63] dark:text-[#9A968E] mb-2.5">
              Типографика по умолчанию
            </p>
            <div className="space-y-2">
              {(['serif', 'sans', 'manifesto'] as FontStyle[]).map((styleId) => {
                const token = FONT_STYLES[styleId];
                const active = fontStyle === styleId;
                return (
                  <button
                    key={styleId}
                    type="button"
                    onClick={() => onChangeFontStyle(styleId)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#8C5E2A] dark:border-[#C8A97E] bg-black/[0.04] dark:bg-white/[0.06]'
                        : 'border-black/[0.08] dark:border-white/[0.08] hover:border-black/[0.2] dark:hover:border-white/[0.2]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className={`${token.titleClass} text-base text-[#1C1917] dark:text-[#F2EFE9]`}>
                        {token.label}
                      </span>
                      {active && (
                        <span className="text-[11px] text-[#8C5E2A] dark:text-[#C8A97E]">
                          Активен
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6E6A63] dark:text-[#9A968E]">
                      {token.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
