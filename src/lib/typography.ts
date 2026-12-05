import type { ChapterFontOverride, FontStyle } from '../types/codex';

export interface FontStyleTokens {
  id: FontStyle;
  label: string;
  description: string;
  titleClass: string;
  cardTitleClass: string;
  bodyClass: string;
  focusTitleClass: string;
  focusBodyClass: string;
  quoteClass: string;
}

export const FONT_STYLES: Record<FontStyle, FontStyleTokens> = {
  serif: {
    id: 'serif',
    label: 'Книжный',
    description: 'Выразительная антиква с журнальной гармонией',
    titleClass: 'font-codex-serif-display tracking-[-0.01em] font-semibold',
    cardTitleClass: 'font-codex-serif-display tracking-[-0.005em] font-semibold text-xl sm:text-[22px] leading-snug',
    bodyClass: 'font-codex-serif-body text-[15px] leading-[1.72]',
    focusTitleClass: 'font-codex-serif-display tracking-[-0.01em] font-semibold text-3xl sm:text-4xl leading-[1.15]',
    focusBodyClass: 'font-codex-serif-body text-base sm:text-[18px] leading-[1.82]',
    quoteClass: 'font-codex-serif-body italic text-[15px] sm:text-base leading-relaxed',
  },
  sans: {
    id: 'sans',
    label: 'Гротеск',
    description: 'Чистый современный швейцарский минимализм',
    titleClass: 'font-codex-sans tracking-[-0.02em] font-semibold',
    cardTitleClass: 'font-codex-sans tracking-[-0.015em] font-semibold text-[17px] sm:text-lg leading-snug',
    bodyClass: 'font-codex-sans text-[14.5px] leading-[1.68]',
    focusTitleClass: 'font-codex-sans tracking-[-0.025em] font-semibold text-2xl sm:text-[34px] leading-[1.2]',
    focusBodyClass: 'font-codex-sans text-[15.5px] sm:text-[17px] leading-[1.76]',
    quoteClass: 'font-codex-sans font-medium text-[14.5px] sm:text-[15.5px] leading-relaxed',
  },
  manifesto: {
    id: 'manifesto',
    label: 'Манифест',
    description: 'Строгий моноширинный слог без компромиссов',
    titleClass: 'font-codex-manifesto tracking-[-0.02em] font-medium',
    cardTitleClass: 'font-codex-manifesto tracking-[-0.015em] font-medium text-[16px] sm:text-[17px] leading-snug',
    bodyClass: 'font-codex-manifesto text-[13.5px] leading-[1.75]',
    focusTitleClass: 'font-codex-manifesto tracking-[-0.02em] font-medium text-xl sm:text-[28px] leading-[1.28]',
    focusBodyClass: 'font-codex-manifesto text-[14px] sm:text-[15.5px] leading-[1.82]',
    quoteClass: 'font-codex-manifesto text-[13.5px] sm:text-[14.5px] leading-relaxed',
  },
};

export function resolveFontStyle(
  globalStyle: FontStyle,
  chapterOverride?: ChapterFontOverride
): FontStyleTokens {
  if (chapterOverride && chapterOverride !== 'inherit') {
    return FONT_STYLES[chapterOverride];
  }
  return FONT_STYLES[globalStyle];
}
