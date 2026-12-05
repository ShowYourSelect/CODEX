import type { Timestamp } from 'firebase/firestore';

export type ThemeMode = 'dark' | 'light';
export type FontStyle = 'serif' | 'sans' | 'manifesto';
export type ChapterFontOverride = 'inherit' | FontStyle;

export interface UserCodexSettings {
  uid: string;
  theme: ThemeMode;
  fontStyle: FontStyle;
  seeded: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface Chapter {
  id: string;
  ownerId: string;
  title: string;
  subtitle: string;
  order: number;
  fontStyleOverride: ChapterFontOverride;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface Principle {
  id: string;
  ownerId: string;
  chapterId: string;
  title: string;
  body: string;
  quickPhrase: string;
  order: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}
