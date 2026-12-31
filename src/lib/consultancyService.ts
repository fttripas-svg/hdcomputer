import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { ADMIN_BOOTSTRAP_EMAIL, auth, db, handleFirestoreError, OperationType } from './firebase';
import { autoTranslateInBackground } from './autoTranslateService';

export const CONSULTING_TYPES = [
  'Consultoria estratégica de TI',
  'Consultoria em redes e infraestruturas',
  'Segurança informática e cibersegurança',
  'Cloud Computing',
  'Instalação e configuração de servidores',
  'Desenvolvimento de sistemas e aplicações',
  'Consultoria em hardware e software',
  'Auditoria informática',
  'Transformação digital',
  'Assistência e suporte técnico',
] as const;

export type ConsultingType = (typeof CONSULTING_TYPES)[number];
export type ConsultingUrgency = 'Normal' | 'Alta' | 'Urgente';
export type ConsultingStatus =
  | 'Recebido'
  | 'Em análise'
  | 'Em curso'
  | 'Concluído'
  | 'Arquivado';

export const CONSULTING_STATUS_OPTIONS: ConsultingStatus[] = [
  'Recebido',
  'Em análise',
  'Em curso',
  'Concluído',
  'Arquivado',
];

export interface NewConsultancyPayload {
  clientName: string;
  company: string;
  email: string;
  phone: string;
  consultingType: ConsultingType;
  urgency: ConsultingUrgency;
  preferredDate: string;
  notes: string;
  acceptedContact: boolean;
}

export interface ConsultancyStatusRecord {
  ticketCode: string;
  consultingType: ConsultingType;
  urgency: ConsultingUrgency;
  preferredDate: string;
  status: ConsultingStatus;
  adminResponse: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface ConsultancyRequestRecord extends ConsultancyStatusRecord {
  clientName: string;
  company: string;
  email: string;
  phone: string;
  notes: string;
  acceptedContact: boolean;
  ownerUid: string;
}

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  return null;
}

export function generateTicketCode(): string {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = new Uint8Array(4);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 4; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  for (let i = 0; i < 4; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `HDC-${year}-${suffix}`;
}

export function normalizeTicketCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9\-]/g, '');
}

export async function submitConsultancyRequest(
  payload: NewConsultancyPayload
): Promise<string> {
  const ticketCode = generateTicketCode();
  const now = serverTimestamp();
  const ownerUid = auth.currentUser?.uid ?? '';

  const sanitizedClientName = payload.clientName.trim().slice(0, 120);
  const sanitizedCompany = payload.company.trim().slice(0, 120);
  const sanitizedEmail = payload.email.trim().slice(0, 160);
  const sanitizedPhone = payload.phone.trim().slice(0, 40);
  const sanitizedPreferredDate = payload.preferredDate.trim().slice(0, 20);
  const sanitizedNotes = payload.notes.trim().slice(0, 2000);

  const batch = writeBatch(db);
  const requestRef = doc(db, 'consultancyRequests', ticketCode);
  const statusRef = doc(db, 'consultancyStatus', ticketCode);

  batch.set(requestRef, {
    ticketCode,
    clientName: sanitizedClientName,
    company: sanitizedCompany,
    email: sanitizedEmail,
    phone: sanitizedPhone,
    consultingType: payload.consultingType,
    urgency: payload.urgency,
    preferredDate: sanitizedPreferredDate,
    notes: sanitizedNotes,
    acceptedContact: true,
    status: 'Recebido',
    adminResponse: '',
    ownerUid,
    createdAt: now,
    updatedAt: now,
  });

  batch.set(statusRef, {
    ticketCode,
    consultingType: payload.consultingType,
    urgency: payload.urgency,
    preferredDate: sanitizedPreferredDate,
    status: 'Recebido',
    adminResponse: '',
    createdAt: now,
    updatedAt: now,
  });

  try {
    await batch.commit();
    if (sanitizedNotes) {
      autoTranslateInBackground({ notes: sanitizedNotes });
    }
    return ticketCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `consultancyRequests/${ticketCode}`);
  }
}

export async function trackConsultancyTicket(
  rawCode: string
): Promise<ConsultancyStatusRecord | null> {
  const code = normalizeTicketCode(rawCode);
  if (code.length < 8 || code.length > 32) {
    return null;
  }
  const path = `consultancyStatus/${code}`;
  try {
    const snap = await getDoc(doc(db, 'consultancyStatus', code));
    if (!snap.exists()) return null;
    const data = snap.data();
    const adminResponse = String(data.adminResponse ?? '');
    if (adminResponse.trim()) {
      autoTranslateInBackground({ adminResponse });
    }
    return {
      ticketCode: String(data.ticketCode),
      consultingType: data.consultingType as ConsultingType,
      urgency: data.urgency as ConsultingUrgency,
      preferredDate: String(data.preferredDate ?? ''),
      status: data.status as ConsultingStatus,
      adminResponse,
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function checkIsAdminUser(): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) return false;
  if (
    user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase() &&
    user.emailVerified
  ) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function listConsultancyRequestsAdmin(): Promise<ConsultancyRequestRecord[]> {
  const path = 'consultancyRequests';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        ticketCode: String(data.ticketCode),
        clientName: String(data.clientName ?? ''),
        company: String(data.company ?? ''),
        email: String(data.email ?? ''),
        phone: String(data.phone ?? ''),
        consultingType: data.consultingType as ConsultingType,
        urgency: data.urgency as ConsultingUrgency,
        preferredDate: String(data.preferredDate ?? ''),
        notes: String(data.notes ?? ''),
        acceptedContact: Boolean(data.acceptedContact),
        status: data.status as ConsultingStatus,
        adminResponse: String(data.adminResponse ?? ''),
        ownerUid: String(data.ownerUid ?? ''),
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateConsultancyRequestAdmin(
  ticketCode: string,
  status: ConsultingStatus,
  adminResponse: string
): Promise<void> {
  const cleanResponse = adminResponse.trim().slice(0, 2000);
  const now = serverTimestamp();
  const batch = writeBatch(db);

  batch.update(doc(db, 'consultancyRequests', ticketCode), {
    status,
    adminResponse: cleanResponse,
    updatedAt: now,
  });

  batch.update(doc(db, 'consultancyStatus', ticketCode), {
    status,
    adminResponse: cleanResponse,
    updatedAt: now,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `consultancyRequests/${ticketCode}`);
  }
}
