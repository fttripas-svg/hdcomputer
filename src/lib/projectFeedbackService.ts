import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  autoTranslateFields,
  registerMultiLangEntries,
  type MultiLangText,
} from './autoTranslateService';

export type FeedbackProjectId = 'loja-online' | 'sistema-escolar' | 'sigep' | 'mocambola';

export type FeedbackCategory = 'Elogio' | 'Sugestão' | 'Design' | 'Erro / Bug' | 'Dúvida';

export const FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  'Elogio',
  'Sugestão',
  'Design',
  'Erro / Bug',
  'Dúvida',
];

export interface ProjectFeedbackRecord {
  feedbackId: string;
  projectId: FeedbackProjectId;
  visitorName: string;
  rating: number;
  category: FeedbackCategory;
  message: string;
  translations?: MultiLangText;
  ownerUid: string;
  createdAtMs: number;
}

const COLLECTION_NAME = 'projectFeedbacks';

function generateFeedbackId(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `fb_${Date.now()}_${rand}`;
}

export async function listProjectFeedbacks(
  projectId: FeedbackProjectId
): Promise<ProjectFeedbackRecord[]> {
  try {
    // Uses equality filter + limit without orderBy to avoid requiring a composite index.
    const q = query(
      collection(db, COLLECTION_NAME),
      where('projectId', '==', projectId),
      limit(50)
    );
    const snap = await getDocs(q);
    const items: ProjectFeedbackRecord[] = snap.docs.map((docSnap) => {
      const data = docSnap.data();
      const rawCreated = data.createdAt;
      let createdAtMs = Date.now();
      if (rawCreated instanceof Timestamp) {
        createdAtMs = rawCreated.toMillis();
      } else if (rawCreated && typeof rawCreated.toMillis === 'function') {
        createdAtMs = Number(rawCreated.toMillis());
      } else if (rawCreated && typeof rawCreated.seconds === 'number') {
        createdAtMs = rawCreated.seconds * 1000;
      }

      const rawTr = data.translations;
      const translations: MultiLangText | undefined =
        rawTr &&
        typeof rawTr === 'object' &&
        typeof rawTr.pt === 'string' &&
        typeof rawTr.en === 'string' &&
        typeof rawTr.fr === 'string' &&
        typeof rawTr.sw === 'string' &&
        typeof rawTr.ar === 'string'
          ? {
              pt: rawTr.pt,
              en: rawTr.en,
              fr: rawTr.fr,
              sw: rawTr.sw,
              ar: rawTr.ar,
            }
          : undefined;

      return {
        feedbackId: String(data.feedbackId ?? docSnap.id),
        projectId: String(data.projectId ?? projectId) as FeedbackProjectId,
        visitorName: String(data.visitorName ?? 'Visitante'),
        rating: Math.max(1, Math.min(5, Math.round(Number(data.rating) || 5))),
        category: (FEEDBACK_CATEGORIES.includes(data.category)
          ? data.category
          : 'Sugestão') as FeedbackCategory,
        message: String(data.message ?? ''),
        translations,
        ownerUid: String(data.ownerUid ?? ''),
        createdAtMs,
      };
    });

    registerMultiLangEntries(items.map((item) => item.translations));
    items.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
  }
}

export interface SubmitProjectFeedbackInput {
  projectId: FeedbackProjectId;
  visitorName: string;
  rating: number;
  category: FeedbackCategory;
  message: string;
}

export async function submitProjectFeedback(
  input: SubmitProjectFeedbackInput
): Promise<ProjectFeedbackRecord> {
  const feedbackId = generateFeedbackId();
  const cleanName = input.visitorName.trim().slice(0, 80);
  const cleanMessage = input.message.trim().slice(0, 1000);
  const cleanRating = Math.max(1, Math.min(5, Math.round(input.rating)));
  const ownerUid = auth.currentUser?.uid ?? '';

  if (cleanName.length < 2) {
    throw new Error('Por favor indique o seu nome (mínimo 2 caracteres).');
  }
  if (cleanMessage.length < 5) {
    throw new Error('Por favor escreva uma mensagem de feedback (mínimo 5 caracteres).');
  }

  const translated = await autoTranslateFields({ message: cleanMessage });
  const safeTranslations: MultiLangText = {
    pt: translated.message.pt.slice(0, 1500),
    en: translated.message.en.slice(0, 1500),
    fr: translated.message.fr.slice(0, 1500),
    sw: translated.message.sw.slice(0, 1500),
    ar: translated.message.ar.slice(0, 1500),
  };

  const payload = {
    feedbackId,
    projectId: input.projectId,
    visitorName: cleanName,
    rating: cleanRating,
    category: input.category,
    message: cleanMessage,
    translations: safeTranslations,
    ownerUid,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, COLLECTION_NAME, feedbackId), payload);
    return {
      feedbackId,
      projectId: input.projectId,
      visitorName: cleanName,
      rating: cleanRating,
      category: input.category,
      message: cleanMessage,
      translations: safeTranslations,
      ownerUid,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${COLLECTION_NAME}/${feedbackId}`);
  }
}

export async function deleteProjectFeedback(feedbackId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, feedbackId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_NAME}/${feedbackId}`);
  }
}
