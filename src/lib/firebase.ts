import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import { normalizeArabicTanween } from './arabicText';
import { firebaseConfig } from './firebaseConfig';
import { AxisId, LiteraryStory } from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId); /* CRITICAL: The app will break without this line */
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const AUTHORIZED_ADMIN_EMAIL = 'eng.abdullahahmed2007@gmail.com';

export const ALL_AXIS_IDS: AxisId[] = [
  'thought-identity',
  'society-life',
  'literature-art',
  'science-tech',
  'platforms-experiences',
  'photography',
];

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export function subscribeToAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export function isAuthorizedAdminUser(user: User | null): boolean {
  if (!user) return false;
  return (
    user.emailVerified === true &&
    user.email?.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase()
  );
}

interface FirestorePublicationDoc {
  axisId: AxisId;
  axisTitle: string;
  title: string;
  author: string;
  excerpt: string;
  pullQuote: string;
  paragraphs: string[];
  coverImage: string;
  coverAlt: string;
  readMinutes: number;
  createdAtLabel: string;
  authorUid: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

function mapDocToStory(id: string, data: FirestorePublicationDoc): LiteraryStory {
  return {
    id,
    axisId: data.axisId,
    axisTitle: normalizeArabicTanween(data.axisTitle),
    title: normalizeArabicTanween(data.title),
    author: normalizeArabicTanween(data.author),
    excerpt: normalizeArabicTanween(data.excerpt),
    pullQuote: data.pullQuote ? normalizeArabicTanween(data.pullQuote) : undefined,
    paragraphs: Array.isArray(data.paragraphs)
      ? data.paragraphs.map((p) => normalizeArabicTanween(p))
      : [],
    coverImage: data.coverImage || undefined,
    coverAlt: data.coverAlt ? normalizeArabicTanween(data.coverAlt) : undefined,
    readMinutes: typeof data.readMinutes === 'number' ? data.readMinutes : 4,
    createdAt: data.createdAtLabel,
    isDeveloperPublished: true,
  };
}

export function subscribeToPublications(
  onData: (stories: LiteraryStory[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'publications';
  const q = query(
    collection(db, path),
    where('axisId', 'in', ALL_AXIS_IDS),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => {
          const data = docSnap.data() as FirestorePublicationDoc;
          const sortMs =
            data.createdAt && typeof data.createdAt.toMillis === 'function'
              ? data.createdAt.toMillis()
              : 0;
          return {
            sortMs,
            story: mapDocToStory(docSnap.id, data),
          };
        })
        .sort((a, b) => b.sortMs - a.sortMs)
        .map((entry) => entry.story);

      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function fetchPublicationsOnce(): Promise<LiteraryStory[]> {
  const path = 'publications';
  try {
    const q = query(
      collection(db, path),
      where('axisId', 'in', ALL_AXIS_IDS),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const data = docSnap.data() as FirestorePublicationDoc;
        const sortMs =
          data.createdAt && typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : 0;
        return {
          sortMs,
          story: mapDocToStory(docSnap.id, data),
        };
      })
      .sort((a, b) => b.sortMs - a.sortMs)
      .map((entry) => entry.story);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface CreatePublicationInput {
  axisId: AxisId;
  axisTitle: string;
  title: string;
  author: string;
  excerpt: string;
  pullQuote?: string;
  paragraphs: string[];
  coverImage?: string;
  coverAlt?: string;
}

const SAFE_COVER_REGEX =
  /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export async function publishToFirestore(
  input: CreatePublicationInput
): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('يرجى تأكيد حساب المطور عبر جوجل أولًا للنشر الدائم.');
  }

  // Sanitize and clamp every field strictly to firebase-blueprint.json bounds
  const cleanTitle = normalizeArabicTanween(input.title.trim()).slice(0, 200);
  const cleanAuthor = normalizeArabicTanween(
    input.author.trim() || 'هيئة تحرير بصمة'
  ).slice(0, 120);
  const cleanAxisTitle = normalizeArabicTanween(input.axisTitle.trim()).slice(0, 80);

  const cleanParagraphs = input.paragraphs
    .map((p) => normalizeArabicTanween(p.trim()).slice(0, 12000))
    .filter(Boolean)
    .slice(0, 400);

  if (cleanParagraphs.length === 0) {
    throw new Error('يجب أن يحتوي النص على فقرة واحدة على الأقل.');
  }

  const rawExcerpt = normalizeArabicTanween(
    input.excerpt.trim() || cleanParagraphs[0]
  );
  const cleanExcerpt =
    rawExcerpt.length > 260
      ? `${rawExcerpt.slice(0, 257).trim()}...`
      : rawExcerpt.slice(0, 600);

  const cleanPullQuote = normalizeArabicTanween(
    (input.pullQuote || '').trim()
  ).slice(0, 400);

  const safeCover =
    input.coverImage &&
    input.coverImage.length <= 220000 &&
    SAFE_COVER_REGEX.test(input.coverImage)
      ? input.coverImage
      : '';

  const cleanCoverAlt = safeCover
    ? normalizeArabicTanween((input.coverAlt || cleanTitle).trim()).slice(0, 200)
    : '';

  const totalWords = cleanParagraphs
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const readMinutes = Math.min(180, Math.max(1, Math.ceil(totalWords / 155)));

  const createdAtLabel = new Date()
    .toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
    .slice(0, 60);

  const publicationId = `pub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const docPath = `publications/${publicationId}`;

  const payload = {
    axisId: input.axisId,
    axisTitle: cleanAxisTitle,
    title: cleanTitle,
    author: cleanAuthor,
    excerpt: cleanExcerpt,
    pullQuote: cleanPullQuote,
    paragraphs: cleanParagraphs,
    coverImage: safeCover,
    coverAlt: cleanCoverAlt,
    readMinutes,
    createdAtLabel,
    authorUid: currentUser.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'publications', publicationId), payload);
    return publicationId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function deletePublicationFromFirestore(
  publicationId: string
): Promise<void> {
  const docPath = `publications/${publicationId}`;
  try {
    await deleteDoc(doc(db, 'publications', publicationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export const DEFAULT_WEEKLY_TITLE = 'العدد الافتتاحي';

export function subscribeToWeeklyTitle(
  onData: (weeklyTitle: string) => void,
  onError?: (err: Error) => void
) {
  const path = 'settings/editorial';
  const docRef = doc(db, 'settings', 'editorial');

  return onSnapshot(
    docRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(DEFAULT_WEEKLY_TITLE);
        return;
      }
      const data = snapshot.data() as { weeklyTitle?: unknown };
      const raw =
        typeof data?.weeklyTitle === 'string' && data.weeklyTitle.trim()
          ? normalizeArabicTanween(data.weeklyTitle.trim())
          : DEFAULT_WEEKLY_TITLE;
      onData(raw);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function saveWeeklyTitleToFirestore(
  weeklyTitle: string
): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('يرجى تأكيد حساب المشرف عبر جوجل أولًا لحفظ عنوان الأسبوع.');
  }

  const cleanTitle = normalizeArabicTanween(weeklyTitle.trim()).slice(0, 140);
  if (!cleanTitle) {
    throw new Error('يرجى كتابة عنوان الأسبوع قبل الحفظ.');
  }

  const docPath = 'settings/editorial';
  try {
    await setDoc(doc(db, 'settings', 'editorial'), {
      weeklyTitle: cleanTitle,
      authorUid: currentUser.uid,
      updatedAt: serverTimestamp(),
    });
    return cleanTitle;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

