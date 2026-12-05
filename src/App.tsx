/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LogOut,
  Menu,
  Moon,
  Pencil,
  Plus,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { AppearanceModal } from './components/AppearanceModal';
import { ChapterModal } from './components/ChapterModal';
import { ChapterSidebar } from './components/ChapterSidebar';
import { ConfirmDialog } from './components/ConfirmDialog';
import { FocusReadingModal } from './components/FocusReadingModal';
import { PrincipleCard } from './components/PrincipleCard';
import { PrincipleModal } from './components/PrincipleModal';
import { SearchCommandModal } from './components/SearchCommandModal';
import { WelcomeScreen } from './components/WelcomeScreen';
import { useCodexData } from './hooks/useCodexData';
import { FONT_STYLES, resolveFontStyle } from './lib/typography';
import type {
  Chapter,
  ChapterFontOverride,
  FontStyle,
  Principle,
  ThemeMode,
} from './types/codex';

export default function App() {
  const {
    user,
    authReady,
    authError,
    signingIn,
    settings,
    chapters,
    principles,
    dataLoading,
    signInWithGoogle,
    signOut,
    updateUserPreferences,
    createChapter,
    updateChapter,
    deleteChapter,
    reorderChapter,
    createPrinciple,
    updatePrinciple,
    deletePrinciple,
    reorderPrinciple,
  } = useCodexData();

  const [localTheme, setLocalTheme] = useState<ThemeMode>('dark');
  const activeTheme: ThemeMode = settings?.theme ?? localTheme;
  const globalFontStyle: FontStyle = settings?.fontStyle ?? 'serif';

  const [selectedChapterId, setSelectedChapterId] = useState<string | 'all'>('all');
  const [hasUserSelectedChapter, setHasUserSelectedChapter] = useState(false);

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);

  const [focusedPrincipleId, setFocusedPrincipleId] = useState<string | null>(null);

  const [chapterModalOpen, setChapterModalOpen] = useState(false);
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);

  const [principleModalOpen, setPrincipleModalOpen] = useState(false);
  const [editingPrinciple, setEditingPrinciple] = useState<Principle | null>(null);

  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    action: () => Promise<void>;
  } | null>(null);

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', activeTheme === 'dark');
  }, [activeTheme]);

  // Select first chapter once chapters arrive
  useEffect(() => {
    if (!user) {
      setHasUserSelectedChapter(false);
      setSelectedChapterId('all');
      return;
    }
    if (!hasUserSelectedChapter && chapters.length > 0) {
      setSelectedChapterId(chapters[0].id);
      setHasUserSelectedChapter(true);
    } else if (
      selectedChapterId !== 'all' &&
      chapters.length > 0 &&
      !chapters.some((c) => c.id === selectedChapterId)
    ) {
      setSelectedChapterId(chapters[0].id);
    } else if (chapters.length === 0 && selectedChapterId !== 'all') {
      setSelectedChapterId('all');
    }
  }, [user, chapters, selectedChapterId, hasUserSelectedChapter]);

  // Global Cmd/Ctrl + K shortcut (using e.code so it works regardless of RU/EN layout)
  useEffect(() => {
    if (!user) return;
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.code === 'KeyK') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [user]);

  const chapterMap = useMemo(() => {
    const map = new Map<string, Chapter>();
    chapters.forEach((c) => map.set(c.id, c));
    return map;
  }, [chapters]);

  const activeChapter = useMemo(() => {
    if (selectedChapterId === 'all') return undefined;
    return chapterMap.get(selectedChapterId);
  }, [selectedChapterId, chapterMap]);

  const visiblePrinciples = useMemo(() => {
    if (selectedChapterId === 'all') {
      const chOrder = new Map<string, number>();
      chapters.forEach((c, idx) => chOrder.set(c.id, idx));
      return [...principles].sort((a, b) => {
        const ca = chOrder.get(a.chapterId) ?? 9999;
        const cb = chOrder.get(b.chapterId) ?? 9999;
        if (ca !== cb) return ca - cb;
        return a.order - b.order;
      });
    }
    return principles.filter((p) => p.chapterId === selectedChapterId);
  }, [principles, chapters, selectedChapterId]);

  const focusedPrinciple = useMemo(() => {
    if (!focusedPrincipleId) return null;
    return principles.find((p) => p.id === focusedPrincipleId) ?? null;
  }, [focusedPrincipleId, principles]);

  const focusedChapter = focusedPrinciple
    ? chapterMap.get(focusedPrinciple.chapterId)
    : undefined;

  const focusedList = useMemo(() => {
    if (!focusedPrinciple) return [];
    if (selectedChapterId === 'all') return visiblePrinciples;
    if (focusedPrinciple.chapterId === selectedChapterId) return visiblePrinciples;
    return principles.filter((p) => p.chapterId === focusedPrinciple.chapterId);
  }, [focusedPrinciple, selectedChapterId, visiblePrinciples, principles]);

  const focusedIndex = focusedPrinciple
    ? focusedList.findIndex((p) => p.id === focusedPrinciple.id)
    : -1;

  const handleToggleTheme = useCallback(() => {
    const next: ThemeMode = activeTheme === 'dark' ? 'light' : 'dark';
    setLocalTheme(next);
    if (user) {
      void updateUserPreferences({ theme: next });
    }
  }, [activeTheme, user, updateUserPreferences]);

  const handleChangeTheme = useCallback(
    (next: ThemeMode) => {
      setLocalTheme(next);
      if (user) {
        void updateUserPreferences({ theme: next });
      }
    },
    [user, updateUserPreferences]
  );

  const handleChangeGlobalFontStyle = useCallback(
    (next: FontStyle) => {
      if (user) {
        void updateUserPreferences({ fontStyle: next });
      }
    },
    [user, updateUserPreferences]
  );

  const handleRemindNow = useCallback(() => {
    if (principles.length === 0) return;
    const pool =
      principles.length > 1 && focusedPrincipleId
        ? principles.filter((p) => p.id !== focusedPrincipleId)
        : principles;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) {
      setFocusedPrincipleId(picked.id);
    }
  }, [principles, focusedPrincipleId]);

  const handleSelectChapter = useCallback((id: string | 'all') => {
    setSelectedChapterId(id);
    setHasUserSelectedChapter(true);
  }, []);

  const handleRequestDeleteChapter = useCallback(
    (chapter: Chapter) => {
      const childCount = principles.filter((p) => p.chapterId === chapter.id).length;
      const suffix =
        childCount > 0
          ? ` Вместе с ней будут удалены ${childCount} ${
              childCount === 1 ? 'принцип' : childCount <= 4 ? 'принципа' : 'принципов'
            }.`
          : '';
      setConfirmState({
        title: `Удалить главу «${chapter.title}»?`,
        description: `Это действие нельзя отменить.${suffix}`,
        confirmLabel: 'Удалить главу',
        action: async () => {
          await deleteChapter(chapter.id);
        },
      });
    },
    [principles, deleteChapter]
  );

  const handleRequestDeletePrinciple = useCallback(
    (principle: Principle) => {
      setConfirmState({
        title: `Удалить принцип «${principle.title}»?`,
        description: 'Карточка будет удалена без возможности восстановления.',
        confirmLabel: 'Удалить',
        action: async () => {
          if (focusedPrincipleId === principle.id) {
            setFocusedPrincipleId(null);
          }
          await deletePrinciple(principle.id);
        },
      });
    },
    [deletePrinciple, focusedPrincipleId]
  );

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#0B0B0D] text-[#1C1917] dark:text-[#F2EFE9] flex items-center justify-center">
        <span className="font-codex-serif-display text-2xl tracking-wide opacity-70">
          Кодекс
        </span>
      </div>
    );
  }

  if (!user) {
    return (
      <WelcomeScreen
        theme={activeTheme}
        onToggleTheme={handleToggleTheme}
        onSignIn={signInWithGoogle}
        signingIn={signingIn}
        authError={authError}
      />
    );
  }

  const activeChapterFontTokens = resolveFontStyle(
    globalFontStyle,
    activeChapter?.fontStyleOverride
  );
  const focusedFontTokens = resolveFontStyle(
    globalFontStyle,
    focusedChapter?.fontStyleOverride
  );

  const activeChapterIndex = activeChapter
    ? chapters.findIndex((c) => c.id === activeChapter.id)
    : -1;

  const chapterStyleOptions: { value: ChapterFontOverride; label: string }[] = [
    { value: 'inherit', label: 'Общий' },
    { value: 'serif', label: FONT_STYLES.serif.label },
    { value: 'sans', label: FONT_STYLES.sans.label },
    { value: 'manifesto', label: FONT_STYLES.manifesto.label },
  ];

  return (
    <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#0B0B0D] text-[#1C1917] dark:text-[#F2EFE9] transition-colors duration-200 flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-16 bg-[#F7F4EE]/90 dark:bg-[#0B0B0D]/90 backdrop-blur-md border-b border-black/[0.08] dark:border-white/[0.08]">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark (+ mobile drawer trigger) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] cursor-pointer"
              aria-label="Открыть главы"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleSelectChapter('all')}
              className="font-codex-serif-display text-2xl font-semibold tracking-[-0.02em] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Кодекс
            </button>
          </div>

          {/* Zone 2: Clean Single-Line Nav Controls */}
          <nav className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm text-[#6E6A63] dark:text-[#9A968E]">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 hover:text-[#1C1917] dark:hover:text-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Поиск по кодексу"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">Поиск</span>
              <span className="hidden md:inline text-[11px] opacity-60 tabular-nums">⌘K</span>
            </button>

            <button
              type="button"
              onClick={() => setAppearanceOpen(true)}
              className="inline-flex items-center gap-1.5 hover:text-[#1C1917] dark:hover:text-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Оформление и шрифт"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Оформление</span>
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              className="hidden md:inline-flex items-center gap-1.5 hover:text-[#1C1917] dark:hover:text-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Переключить тему"
            >
              {activeTheme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
              <span>{activeTheme === 'dark' ? 'Светлая' : 'Тёмная'}</span>
            </button>

            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1.5 hover:text-[#1C1917] dark:hover:text-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title={user.email ?? 'Выйти'}
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Выйти</span>
            </button>
          </nav>

          {/* Zone 3: Single Primary Action CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleRemindNow}
              disabled={principles.length === 0}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs font-medium rounded-lg bg-[#1C1917] text-[#F7F4EE] dark:bg-[#C8A97E] dark:text-[#0B0B0D] hover:opacity-90 disabled:opacity-40 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Напомнить сейчас</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-10 flex gap-8 xl:gap-12">
        <ChapterSidebar
          chapters={chapters}
          principles={principles}
          selectedChapterId={selectedChapterId}
          onSelectChapter={handleSelectChapter}
          onCreateChapter={() => {
            setEditingChapter(null);
            setChapterModalOpen(true);
          }}
          onEditChapter={(ch) => {
            setEditingChapter(ch);
            setChapterModalOpen(true);
          }}
          onDeleteChapter={handleRequestDeleteChapter}
          onReorderChapter={(id, dir) => void reorderChapter(id, dir)}
          mobileOpen={mobileDrawerOpen}
          onCloseMobile={() => setMobileDrawerOpen(false)}
        />

        {/* Workspace Canvas */}
        <main className="flex-1 min-w-0">
          {dataLoading && chapters.length === 0 ? (
            <div className="py-20 text-center text-sm text-[#6E6A63] dark:text-[#9A968E]">
              Синхронизация вашего кодекса...
            </div>
          ) : (
            <>
              {/* Chapter / Overview Header */}
              <div className="pb-7 mb-8 border-b border-black/[0.08] dark:border-white/[0.08]">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6A63] dark:text-[#9A968E] mb-3">
                  {activeChapter ? (
                    <>
                      <span className="text-[#8C5E2A] dark:text-[#C8A97E] tabular-nums">
                        Глава {String(activeChapterIndex + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {visiblePrinciples.length}{' '}
                        {visiblePrinciples.length === 1
                          ? 'принцип'
                          : visiblePrinciples.length >= 2 && visiblePrinciples.length <= 4
                            ? 'принципа'
                            : 'принципов'}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[#8C5E2A] dark:text-[#C8A97E]">
                        Полный обзор
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {chapters.length}{' '}
                        {chapters.length === 1
                          ? 'глава'
                          : chapters.length >= 2 && chapters.length <= 4
                            ? 'главы'
                            : 'глав'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{principles.length} записей</span>
                    </>
                  )}
                </div>

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
                  <div className="min-w-0 max-w-2xl">
                    <h1
                      className={`${activeChapterFontTokens.titleClass} text-3xl sm:text-4xl text-[#1C1917] dark:text-[#F2EFE9] text-balance`}
                    >
                      {activeChapter ? activeChapter.title : 'Весь личный кодекс'}
                    </h1>
                    {activeChapter?.subtitle ? (
                      <p className="mt-2.5 text-sm sm:text-base text-[#6E6A63] dark:text-[#9A968E] leading-relaxed">
                        {activeChapter.subtitle}
                      </p>
                    ) : !activeChapter ? (
                      <p className="mt-2.5 text-sm sm:text-base text-[#6E6A63] dark:text-[#9A968E] leading-relaxed">
                        Все ваши главы и ориентиры в одном месте. Нажмите на любую карточку, чтобы открыть режим концентрации.
                      </p>
                    ) : null}
                  </div>

                  {/* Chapter Actions */}
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {activeChapter && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingChapter(activeChapter);
                          setChapterModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-black/[0.1] dark:border-white/[0.1] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Изменить главу</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (chapters.length === 0) {
                          setEditingChapter(null);
                          setChapterModalOpen(true);
                          return;
                        }
                        setEditingPrinciple(null);
                        setPrincipleModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-[#8C5E2A]/40 dark:border-[#C8A97E]/40 text-[#8C5E2A] dark:text-[#C8A97E] hover:bg-[#8C5E2A]/10 dark:hover:bg-[#C8A97E]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {chapters.length === 0 ? 'Создать главу' : 'Добавить принцип'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Per-Chapter Font Style Switcher */}
                {activeChapter && (
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <span className="text-xs text-[#6E6A63] dark:text-[#9A968E]">
                      Стиль чтения главы:
                    </span>
                    <div
                      className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EFECE5] dark:bg-white/[0.05]"
                      role="group"
                      aria-label="Стиль чтения главы"
                    >
                      {chapterStyleOptions.map((opt) => {
                        const isActive = activeChapter.fontStyleOverride === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              void updateChapter(activeChapter.id, {
                                fontStyleOverride: opt.value,
                              })
                            }
                            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isActive
                                ? 'bg-white dark:bg-[#1C1C22] text-[#1C1917] dark:text-[#F2EFE9]'
                                : 'text-[#6E6A63] dark:text-[#9A968E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Principles Grid or Empty State */}
              {visiblePrinciples.length === 0 ? (
                <div className="border border-dashed border-black/[0.12] dark:border-white/[0.12] rounded-xl p-10 text-center max-w-xl mx-auto my-8">
                  <h2 className="text-base font-semibold mb-2">
                    {chapters.length === 0
                      ? 'В кодексе пока нет глав'
                      : 'В этой главе пока нет принципов'}
                  </h2>
                  <p className="text-sm text-[#6E6A63] dark:text-[#9A968E] leading-relaxed mb-6">
                    {chapters.length === 0
                      ? 'Создайте первую главу под важную для вас ситуацию — например, для защиты личных границ или рабочего фокуса.'
                      : 'Добавьте свой первый принцип, вставьте полезный текст от ИИ и при желании закрепите готовую фразу для быстрого копирования.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (chapters.length === 0) {
                        setEditingChapter(null);
                        setChapterModalOpen(true);
                      } else {
                        setEditingPrinciple(null);
                        setPrincipleModalOpen(true);
                      }
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium rounded-lg bg-[#1C1917] text-[#F7F4EE] dark:bg-[#C8A97E] dark:text-[#0B0B0D] hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {chapters.length === 0 ? 'Создать главу' : 'Добавить принцип'}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                  {visiblePrinciples.map((principle, idx) => {
                    const prChapter = chapterMap.get(principle.chapterId);
                    const cardTokens = resolveFontStyle(
                      globalFontStyle,
                      prChapter?.fontStyleOverride
                    );
                    const showReorder = selectedChapterId !== 'all';

                    return (
                      <PrincipleCard
                        key={principle.id}
                        principle={principle}
                        indexLabel={`Принцип ${String(idx + 1).padStart(2, '0')}`}
                        chapterLabel={selectedChapterId === 'all' ? prChapter?.title : undefined}
                        fontTokens={cardTokens}
                        showReorder={showReorder}
                        canMoveUp={idx > 0}
                        canMoveDown={idx < visiblePrinciples.length - 1}
                        onOpenFocus={(pr) => setFocusedPrincipleId(pr.id)}
                        onEdit={(pr) => {
                          setEditingPrinciple(pr);
                          setPrincipleModalOpen(true);
                        }}
                        onDelete={handleRequestDeletePrinciple}
                        onMove={(dir) =>
                          void reorderPrinciple(principle.id, principle.chapterId, dir)
                        }
                      />
                    );
                  })}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Focus Reading Mode */}
      <FocusReadingModal
        principle={focusedPrinciple}
        chapter={focusedChapter}
        fontTokens={focusedFontTokens}
        hasPrev={focusedIndex > 0}
        hasNext={focusedIndex !== -1 && focusedIndex < focusedList.length - 1}
        canRandom={principles.length > 1}
        onClose={() => setFocusedPrincipleId(null)}
        onPrev={() => {
          if (focusedIndex > 0) {
            setFocusedPrincipleId(focusedList[focusedIndex - 1].id);
          }
        }}
        onNext={() => {
          if (focusedIndex !== -1 && focusedIndex < focusedList.length - 1) {
            setFocusedPrincipleId(focusedList[focusedIndex + 1].id);
          }
        }}
        onRandom={handleRemindNow}
        onEdit={(pr) => {
          setFocusedPrincipleId(null);
          setEditingPrinciple(pr);
          setPrincipleModalOpen(true);
        }}
      />

      {/* Chapter Create / Edit */}
      <ChapterModal
        open={chapterModalOpen}
        editingChapter={editingChapter}
        onClose={() => setChapterModalOpen(false)}
        onSave={async (data) => {
          if (editingChapter) {
            await updateChapter(editingChapter.id, data);
          } else {
            const newId = await createChapter(data);
            if (newId) {
              handleSelectChapter(newId);
            }
          }
        }}
      />

      {/* Principle Create / Edit */}
      <PrincipleModal
        open={principleModalOpen}
        chapters={chapters}
        defaultChapterId={
          selectedChapterId !== 'all'
            ? selectedChapterId
            : chapters[0]?.id ?? ''
        }
        editingPrinciple={editingPrinciple}
        onClose={() => setPrincipleModalOpen(false)}
        onSave={async (data) => {
          if (editingPrinciple) {
            await updatePrinciple(editingPrinciple.id, data);
          } else {
            await createPrinciple(data);
          }
          if (selectedChapterId !== 'all' && data.chapterId !== selectedChapterId) {
            handleSelectChapter(data.chapterId);
          }
        }}
      />

      {/* Global Search (Cmd/Ctrl + K) */}
      <SearchCommandModal
        open={searchOpen}
        chapters={chapters}
        principles={principles}
        onClose={() => setSearchOpen(false)}
        onSelectChapter={(chId) => handleSelectChapter(chId)}
        onSelectPrinciple={(pr) => {
          handleSelectChapter(pr.chapterId);
          setFocusedPrincipleId(pr.id);
        }}
        onRemindNow={handleRemindNow}
      />

      {/* Appearance & Global Typography */}
      <AppearanceModal
        open={appearanceOpen}
        theme={activeTheme}
        fontStyle={globalFontStyle}
        onClose={() => setAppearanceOpen(false)}
        onChangeTheme={handleChangeTheme}
        onChangeFontStyle={handleChangeGlobalFontStyle}
      />

      {/* Safe Deletion Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        confirmLabel={confirmState?.confirmLabel ?? 'Удалить'}
        onCancel={() => setConfirmState(null)}
        onConfirm={async () => {
          if (confirmState) {
            await confirmState.action();
          }
        }}
      />
    </div>
  );
}
