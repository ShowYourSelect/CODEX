import { useCallback, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { STARTER_CHAPTERS } from '../data/starterCodex';
import {
  clampOrder,
  generateSafeId,
  LIMITS,
  sanitizeText,
} from '../lib/validation';
import type {
  Chapter,
  ChapterFontOverride,
  FontStyle,
  Principle,
  ThemeMode,
  UserCodexSettings,
} from '../types/codex';

export function useCodexData() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [settings, setSettings] = useState<UserCodexSettings | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [principles, setPrinciples] = useState<Principle[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const seedingRef = useRef<string | null>(null);

  // Throw fatal Firestore errors during render so ErrorBoundary catches them cleanly
  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setSettings(null);
        setChapters([]);
        setPrinciples([]);
        setDataLoading(false);
        seedingRef.current = null;
      }
    });
    return unsub;
  }, []);

  // Ensure new user document and starter Russian chapters exist
  const ensureInitialCodex = useCallback(async (uid: string) => {
    if (seedingRef.current === uid) return;
    seedingRef.current = uid;

    const userDocRef = doc(db, 'users', uid);
    try {
      const snap = await getDoc(userDocRef);
      if (snap.exists()) {
        const data = snap.data() as Partial<UserCodexSettings>;
        if (data.seeded) {
          return;
        }
      }

      const batch = writeBatch(db);
      if (!snap.exists()) {
        batch.set(userDocRef, {
          uid,
          theme: 'dark',
          fontStyle: 'serif',
          seeded: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.update(userDocRef, {
          seeded: true,
          updatedAt: serverTimestamp(),
        });
      }

      STARTER_CHAPTERS.forEach((ch, chIndex) => {
        const chRef = doc(db, 'users', uid, 'chapters', ch.id);
        batch.set(chRef, {
          id: ch.id,
          ownerId: uid,
          title: ch.title,
          subtitle: ch.subtitle,
          order: (chIndex + 1) * 100,
          fontStyleOverride: ch.fontStyleOverride,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        ch.principles.forEach((pr, prIndex) => {
          const prRef = doc(db, 'users', uid, 'principles', pr.id);
          batch.set(prRef, {
            id: pr.id,
            ownerId: uid,
            chapterId: ch.id,
            title: pr.title,
            body: pr.body,
            quickPhrase: pr.quickPhrase,
            order: (prIndex + 1) * 100,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
      });

      await batch.commit();
    } catch (err) {
      seedingRef.current = null;
      try {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  }, []);

  // Subscribe to private Firestore streams once authenticated
  useEffect(() => {
    if (!authReady || !user) return;

    const uid = user.uid;
    setDataLoading(true);
    void ensureInitialCodex(uid);

    const userPath = `users/${uid}`;
    const chaptersPath = `users/${uid}/chapters`;
    const principlesPath = `users/${uid}/principles`;

    let settingsLoaded = false;
    let chaptersLoaded = false;
    let principlesLoaded = false;

    const markLoadedIfReady = () => {
      if (settingsLoaded && chaptersLoaded && principlesLoaded) {
        setDataLoading(false);
      }
    };

    const unsubSettings = onSnapshot(
      doc(db, 'users', uid),
      (snapshot) => {
        if (snapshot.exists()) {
          setSettings(snapshot.data() as UserCodexSettings);
        }
        settingsLoaded = true;
        markLoadedIfReady();
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, userPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    );

    const chaptersQuery = query(
      collection(db, 'users', uid, 'chapters'),
      where('ownerId', '==', uid)
    );
    const unsubChapters = onSnapshot(
      chaptersQuery,
      (snapshot) => {
        const list = snapshot.docs.map((d) => d.data() as Chapter);
        list.sort((a, b) => a.order - b.order);
        setChapters(list);
        chaptersLoaded = true;
        markLoadedIfReady();
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, chaptersPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    );

    const principlesQuery = query(
      collection(db, 'users', uid, 'principles'),
      where('ownerId', '==', uid)
    );
    const unsubPrinciples = onSnapshot(
      principlesQuery,
      (snapshot) => {
        const list = snapshot.docs.map((d) => d.data() as Principle);
        list.sort((a, b) => a.order - b.order);
        setPrinciples(list);
        principlesLoaded = true;
        markLoadedIfReady();
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, principlesPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    );

    return () => {
      unsubSettings();
      unsubChapters();
      unsubPrinciples();
    };
  }, [authReady, user, ensureInitialCodex]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user') || msg.includes('cancelled-popup-request')) {
        setAuthError(null);
      } else if (msg.includes('unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setAuthError(
          `Домен «${host}» ещё не добавлен в Firebase Authentication. Добавьте его в Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else {
        setAuthError('Не удалось выполнить вход через Google. Проверьте, разрешены ли всплывающие окна.');
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
  }, []);

  const updateUserPreferences = useCallback(
    async (patch: { theme?: ThemeMode; fontStyle?: FontStyle }) => {
      if (!user) return;
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const createChapter = useCallback(
    async (input: {
      title: string;
      subtitle: string;
      fontStyleOverride: ChapterFontOverride;
    }): Promise<string | null> => {
      if (!user) return null;
      const id = generateSafeId('ch');
      const maxOrder = chapters.reduce((max, c) => Math.max(max, c.order), 0);
      const path = `users/${user.uid}/chapters/${id}`;
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'users', user.uid, 'chapters', id), {
          id,
          ownerId: user.uid,
          title: sanitizeText(input.title, LIMITS.CHAPTER_TITLE_MAX),
          subtitle: sanitizeText(input.subtitle, LIMITS.CHAPTER_SUBTITLE_MAX),
          order: clampOrder(maxOrder + 100),
          fontStyleOverride: input.fontStyleOverride,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user, chapters]
  );

  const updateChapter = useCallback(
    async (
      chapterId: string,
      patch: {
        title?: string;
        subtitle?: string;
        fontStyleOverride?: ChapterFontOverride;
      }
    ) => {
      if (!user) return;
      const path = `users/${user.uid}/chapters/${chapterId}`;
      const cleanPatch: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (patch.title !== undefined) {
        cleanPatch.title = sanitizeText(patch.title, LIMITS.CHAPTER_TITLE_MAX);
      }
      if (patch.subtitle !== undefined) {
        cleanPatch.subtitle = sanitizeText(patch.subtitle, LIMITS.CHAPTER_SUBTITLE_MAX);
      }
      if (patch.fontStyleOverride !== undefined) {
        cleanPatch.fontStyleOverride = patch.fontStyleOverride;
      }
      try {
        await updateDoc(doc(db, 'users', user.uid, 'chapters', chapterId), cleanPatch);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const deleteChapter = useCallback(
    async (chapterId: string) => {
      if (!user) return;
      const path = `users/${user.uid}/chapters/${chapterId}`;
      try {
        const batch = writeBatch(db);
        const childPrinciples = principles.filter((p) => p.chapterId === chapterId);
        for (const pr of childPrinciples) {
          batch.delete(doc(db, 'users', user.uid, 'principles', pr.id));
        }
        batch.delete(doc(db, 'users', user.uid, 'chapters', chapterId));
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user, principles]
  );

  const reorderChapter = useCallback(
    async (chapterId: string, direction: 'up' | 'down') => {
      if (!user) return;
      const index = chapters.findIndex((c) => c.id === chapterId);
      if (index === -1) return;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= chapters.length) return;

      const reordered = [...chapters];
      const [moved] = reordered.splice(index, 1);
      reordered.splice(targetIndex, 0, moved);

      const path = `users/${user.uid}/chapters`;
      try {
        const batch = writeBatch(db);
        reordered.forEach((ch, idx) => {
          const nextOrder = clampOrder((idx + 1) * 100);
          if (ch.order !== nextOrder) {
            batch.update(doc(db, 'users', user.uid, 'chapters', ch.id), {
              order: nextOrder,
              updatedAt: serverTimestamp(),
            });
          }
        });
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, chapters]
  );

  const createPrinciple = useCallback(
    async (input: {
      chapterId: string;
      title: string;
      body: string;
      quickPhrase: string;
    }): Promise<string | null> => {
      if (!user) return null;
      const id = generateSafeId('pr');
      const chapterPrinciples = principles.filter((p) => p.chapterId === input.chapterId);
      const maxOrder = chapterPrinciples.reduce((max, p) => Math.max(max, p.order), 0);
      const path = `users/${user.uid}/principles/${id}`;
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'users', user.uid, 'principles', id), {
          id,
          ownerId: user.uid,
          chapterId: input.chapterId,
          title: sanitizeText(input.title, LIMITS.PRINCIPLE_TITLE_MAX),
          body: sanitizeText(input.body, LIMITS.PRINCIPLE_BODY_MAX),
          quickPhrase: sanitizeText(input.quickPhrase, LIMITS.QUICK_PHRASE_MAX),
          order: clampOrder(maxOrder + 100),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user, principles]
  );

  const updatePrinciple = useCallback(
    async (
      principleId: string,
      patch: {
        chapterId: string;
        title: string;
        body: string;
        quickPhrase: string;
      }
    ) => {
      if (!user) return;
      const path = `users/${user.uid}/principles/${principleId}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'principles', principleId), {
          chapterId: patch.chapterId,
          title: sanitizeText(patch.title, LIMITS.PRINCIPLE_TITLE_MAX),
          body: sanitizeText(patch.body, LIMITS.PRINCIPLE_BODY_MAX),
          quickPhrase: sanitizeText(patch.quickPhrase, LIMITS.QUICK_PHRASE_MAX),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const deletePrinciple = useCallback(
    async (principleId: string) => {
      if (!user) return;
      const path = `users/${user.uid}/principles/${principleId}`;
      try {
        const batch = writeBatch(db);
        batch.delete(doc(db, 'users', user.uid, 'principles', principleId));
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user]
  );

  const reorderPrinciple = useCallback(
    async (principleId: string, chapterId: string, direction: 'up' | 'down') => {
      if (!user) return;
      const list = principles.filter((p) => p.chapterId === chapterId);
      const index = list.findIndex((p) => p.id === principleId);
      if (index === -1) return;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= list.length) return;

      const reordered = [...list];
      const [moved] = reordered.splice(index, 1);
      reordered.splice(targetIndex, 0, moved);

      const path = `users/${user.uid}/principles`;
      try {
        const batch = writeBatch(db);
        reordered.forEach((pr, idx) => {
          const nextOrder = clampOrder((idx + 1) * 100);
          if (pr.order !== nextOrder) {
            batch.update(doc(db, 'users', user.uid, 'principles', pr.id), {
              order: nextOrder,
              updatedAt: serverTimestamp(),
            });
          }
        });
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, principles]
  );

  return {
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
  };
}
