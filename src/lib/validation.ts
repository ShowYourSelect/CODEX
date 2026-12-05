// Synchronized with firebase-blueprint.json and firestore.rules
export const LIMITS = {
  ID_MAX_LENGTH: 128,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  CHAPTER_TITLE_MIN: 1,
  CHAPTER_TITLE_MAX: 140,
  CHAPTER_SUBTITLE_MAX: 280,
  PRINCIPLE_TITLE_MIN: 1,
  PRINCIPLE_TITLE_MAX: 200,
  PRINCIPLE_BODY_MIN: 1,
  PRINCIPLE_BODY_MAX: 12000,
  QUICK_PHRASE_MAX: 600,
  ORDER_MIN: 0,
  ORDER_MAX: 1000000,
} as const;

export function generateSafeId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16) || 'item';
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  return `${cleanPrefix}_${rand}`.slice(0, LIMITS.ID_MAX_LENGTH);
}

export function isValidSafeId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= LIMITS.ID_MAX_LENGTH &&
    LIMITS.ID_PATTERN.test(id)
  );
}

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function clampOrder(order: number): number {
  if (!Number.isFinite(order)) return 0;
  return Math.max(LIMITS.ORDER_MIN, Math.min(LIMITS.ORDER_MAX, Math.round(order)));
}

export function validateChapterInput(title: string, subtitle: string): string | null {
  const trimmedTitle = title.trim();
  if (trimmedTitle.length < LIMITS.CHAPTER_TITLE_MIN) {
    return 'Введите название главы.';
  }
  if (trimmedTitle.length > LIMITS.CHAPTER_TITLE_MAX) {
    return `Название главы не должно превышать ${LIMITS.CHAPTER_TITLE_MAX} символов.`;
  }
  if (subtitle.trim().length > LIMITS.CHAPTER_SUBTITLE_MAX) {
    return `Описание главы не должно превышать ${LIMITS.CHAPTER_SUBTITLE_MAX} символов.`;
  }
  return null;
}

export function validatePrincipleInput(
  title: string,
  body: string,
  quickPhrase: string
): string | null {
  const trimmedTitle = title.trim();
  const trimmedBody = body.trim();
  if (trimmedTitle.length < LIMITS.PRINCIPLE_TITLE_MIN) {
    return 'Введите заголовок принципа.';
  }
  if (trimmedTitle.length > LIMITS.PRINCIPLE_TITLE_MAX) {
    return `Заголовок не должен превышать ${LIMITS.PRINCIPLE_TITLE_MAX} символов.`;
  }
  if (trimmedBody.length < LIMITS.PRINCIPLE_BODY_MIN) {
    return 'Добавьте основной текст совета или принципа.';
  }
  if (trimmedBody.length > LIMITS.PRINCIPLE_BODY_MAX) {
    return `Текст не должен превышать ${LIMITS.PRINCIPLE_BODY_MAX} символов.`;
  }
  if (quickPhrase.trim().length > LIMITS.QUICK_PHRASE_MAX) {
    return `Фраза для копирования не должна превышать ${LIMITS.QUICK_PHRASE_MAX} символов.`;
  }
  return null;
}
