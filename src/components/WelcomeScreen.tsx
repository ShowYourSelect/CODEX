import { useState } from 'react';
import { Check, Copy, Lock, Moon, Sun } from 'lucide-react';
import { FONT_STYLES } from '../lib/typography';
import type { FontStyle, ThemeMode } from '../types/codex';

interface WelcomeScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSignIn: () => void;
  signingIn: boolean;
  authError: string | null;
}

export function WelcomeScreen({
  theme,
  onToggleTheme,
  onSignIn,
  signingIn,
  authError,
}: WelcomeScreenProps) {
  const [previewStyle, setPreviewStyle] = useState<FontStyle>('serif');
  const [copiedSample, setCopiedSample] = useState(false);

  const tokens = FONT_STYLES[previewStyle];
  const samplePhrase = 'Спасибо, что обратился, но я не смогу взяться за это.';

  const handleCopySample = () => {
    void navigator.clipboard.writeText(samplePhrase);
    setCopiedSample(true);
    window.setTimeout(() => setCopiedSample(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#0B0B0D] text-[#1C1917] dark:text-[#F2EFE9] transition-colors duration-200 flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="w-full border-b border-black/[0.08] dark:border-white/[0.08]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <span className="font-codex-serif-display text-2xl font-semibold tracking-[-0.02em] whitespace-nowrap shrink-0">
            Кодекс
          </span>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[#6E6A63] dark:text-[#9A968E]">
            <a
              href="#how-it-works"
              className="hover:text-[#1C1917] dark:hover:text-[#F2EFE9] transition-colors whitespace-nowrap shrink-0"
            >
              Устройство
            </a>
            <a
              href="#privacy"
              className="hover:text-[#1C1917] dark:hover:text-[#F2EFE9] transition-colors whitespace-nowrap shrink-0"
            >
              Приватность
            </a>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 hover:text-[#1C1917] dark:hover:text-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Переключить тему"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}</span>
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              className="md:hidden p-2 rounded-lg text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] transition-colors cursor-pointer"
              aria-label="Переключить тему"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#1C1917] text-[#F7F4EE] dark:bg-[#C8A97E] dark:text-[#0B0B0D] hover:opacity-90 transition-opacity disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {signingIn ? 'Вход...' : 'Войти через Google'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Editorial Hero */}
      <main className="flex-1 w-full max-w-[1320px] mx-auto px-5 sm:px-8 py-12 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <div className="flex items-center gap-2 text-xs tracking-wide text-[#8C5E2A] dark:text-[#C8A97E] mb-6">
                <span>Личный свод принципов</span>
                <span aria-hidden="true">·</span>
                <span>Приватное хранение</span>
              </div>

              <h1 className="font-codex-serif-display text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.08] tracking-[-0.02em] text-balance mb-6">
                Точка опоры, когда трудно сказать «Нет» или удержать фокус
              </h1>

              <p className="text-base sm:text-lg text-[#6E6A63] dark:text-[#9A968E] leading-relaxed max-w-xl mb-8">
                Спокойное личное пространство для ваших жизненных ориентиров, заметок и готовых формулировок ответа. Открывается за секунду, когда вы сомневаетесь или чувствуете давление.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={signingIn}
                  className="px-6 py-3 text-sm font-medium rounded-lg bg-[#1C1917] text-[#F7F4EE] dark:bg-[#C8A97E] dark:text-[#0B0B0D] hover:opacity-90 transition-opacity disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {signingIn ? 'Выполняется вход...' : 'Открыть мой Кодекс через Google'}
                </button>
              </div>

              {authError && (
                <p className="mt-4 text-sm text-red-600 dark:text-red-400" role="alert">
                  {authError}
                </p>
              )}
            </div>

            <div className="mt-12 pt-6 border-t border-black/[0.08] dark:border-white/[0.08] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#6E6A63] dark:text-[#9A968E]">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#8C5E2A] dark:text-[#C8A97E]" />
                Доступ только владельцу аккаунта (UID)
              </span>
              <span aria-hidden="true">·</span>
              <span>4 стартовые главы готовы сразу после входа</span>
            </div>
          </div>

          {/* Right Column: Interactive Typography Preview */}
          <div className="lg:col-span-6 flex flex-col justify-between bg-white dark:bg-[#121216] border border-black/[0.08] dark:border-white/[0.08] rounded-xl p-6 sm:p-9">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-black/[0.07] dark:border-white/[0.07]">
                <div className="flex items-center gap-2 text-xs text-[#6E6A63] dark:text-[#9A968E]">
                  <span>Глава 01</span>
                  <span aria-hidden="true">·</span>
                  <span>Границы и слово «Нет»</span>
                </div>

                <div
                  className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EFECE5] dark:bg-white/[0.05]"
                  role="group"
                  aria-label="Предпросмотр стиля чтения"
                >
                  {(['serif', 'sans', 'manifesto'] as FontStyle[]).map((styleId) => (
                    <button
                      key={styleId}
                      type="button"
                      onClick={() => setPreviewStyle(styleId)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        previewStyle === styleId
                          ? 'bg-white dark:bg-[#1C1C22] text-[#1C1917] dark:text-[#F2EFE9]'
                          : 'text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                      }`}
                    >
                      {FONT_STYLES[styleId].label}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-xs text-[#8C5E2A] dark:text-[#C8A97E] tabular-nums mb-2">
                Принцип 01
              </p>

              <h2 className={`${tokens.focusTitleClass} text-balance mb-4`}>
                Отказ не требует судебной защиты
              </h2>

              <p className={`${tokens.focusBodyClass} text-[#4A4640] dark:text-[#C8C3BA] mb-8`}>
                Когда вы начинаете подробно объяснять, почему не можете помочь, собеседник слышит не отказ, а приглашение к торгу. Достаточно короткой, уважительной и твёрдой формулировки — ваше время принадлежит вам по умолчанию.
              </p>
            </div>

            <div className="pt-5 border-t border-black/[0.07] dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className={`${tokens.quoteClass} text-[#1C1917] dark:text-[#EAE6DF]`}>
                «{samplePhrase}»
              </p>
              <button
                type="button"
                onClick={handleCopySample}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-black/[0.12] dark:border-white/[0.12] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedSample ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#8C5E2A] dark:text-[#C8A97E]" />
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
          </div>
        </div>

        {/* Full-Width 3-Column Feature Summary */}
        <section
          id="how-it-works"
          className="mt-16 sm:mt-24 pt-10 border-t border-black/[0.08] dark:border-white/[0.08] grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          <div>
            <p className="text-xs text-[#8C5E2A] dark:text-[#C8A97E] tabular-nums mb-2">01</p>
            <h3 className="text-base font-semibold mb-2">Главы под конкретные ситуации</h3>
            <p className="text-sm text-[#6E6A63] dark:text-[#9A968E] leading-relaxed">
              Создавайте разделы, меняйте их порядок, свободно вставляйте заметки и советы от ИИ, редактируйте текст и сохраняйте готовые фразы для копирования в 1 клик.
            </p>
          </div>
          <div>
            <p className="text-xs text-[#8C5E2A] dark:text-[#C8A97E] tabular-nums mb-2">02</p>
            <h3 className="text-base font-semibold mb-2">Режим чтения и быстрый вызов</h3>
            <p className="text-sm text-[#6E6A63] dark:text-[#9A968E] leading-relaxed">
              Открывайте любой принцип в тихой фокус-карточке, вызывайте поиск по ⌘K или нажимайте «Напомнить сейчас», чтобы получить нужный ориентир.
            </p>
          </div>
          <div id="privacy">
            <p className="text-xs text-[#8C5E2A] dark:text-[#C8A97E] tabular-nums mb-2">03</p>
            <h3 className="text-base font-semibold mb-2">Закрытое хранение в Cloud Firestore</h3>
            <p className="text-sm text-[#6E6A63] dark:text-[#9A968E] leading-relaxed">
              Записи синхронизируются между компьютером и телефоном через ваш Google-аккаунт. Строгие правила безопасности разрешают чтение и запись только владельцу (UID).
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
