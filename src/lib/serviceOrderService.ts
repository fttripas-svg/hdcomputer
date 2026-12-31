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
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { autoTranslateInBackground } from './autoTranslateService';

export type ClientType = 'Empresa' | 'Individual';

export interface ItServiceCatalogItem {
  id: string;
  name: ServiceName;
  description: string;
  clientType: ClientType;
  requiresEquipmentHint: boolean;
}

export const ENTERPRISE_IT_SERVICES = [
  {
    id: 'emp-consultoria-ti',
    name: 'Consultoria de TI',
    description: 'Planeamento tecnológico empresarial.',
    clientType: 'Empresa',
    requiresEquipmentHint: false,
  },
  {
    id: 'emp-redes-infraestruturas',
    name: 'Redes e Infraestruturas',
    description: 'Instalação e configuração de redes.',
    clientType: 'Empresa',
    requiresEquipmentHint: true,
  },
  {
    id: 'emp-seguranca-informatica',
    name: 'Segurança Informática',
    description: 'Protecção de dados e sistemas.',
    clientType: 'Empresa',
    requiresEquipmentHint: false,
  },
  {
    id: 'emp-cloud-computing',
    name: 'Cloud Computing',
    description: 'Soluções de armazenamento na nuvem.',
    clientType: 'Empresa',
    requiresEquipmentHint: false,
  },
  {
    id: 'emp-servidores-sistemas',
    name: 'Servidores e Sistemas',
    description: 'Instalação e administração de servidores.',
    clientType: 'Empresa',
    requiresEquipmentHint: true,
  },
  {
    id: 'emp-desenvolvimento-sistemas',
    name: 'Desenvolvimento de Sistemas',
    description: 'Criação de aplicações empresariais.',
    clientType: 'Empresa',
    requiresEquipmentHint: false,
  },
  {
    id: 'emp-suporte-tecnico',
    name: 'Suporte Técnico Empresarial',
    description: 'Assistência técnica contínua.',
    clientType: 'Empresa',
    requiresEquipmentHint: true,
  },
  {
    id: 'emp-auditoria-informatica',
    name: 'Auditoria Informática',
    description: 'Avaliação de sistemas e equipamentos.',
    clientType: 'Empresa',
    requiresEquipmentHint: false,
  },
  {
    id: 'emp-backup-recuperacao',
    name: 'Backup e Recuperação',
    description: 'Protecção e recuperação de dados.',
    clientType: 'Empresa',
    requiresEquipmentHint: true,
  },
  {
    id: 'emp-manutencao-informatica',
    name: 'Manutenção Informática',
    description: 'Manutenção preventiva e correctiva.',
    clientType: 'Empresa',
    requiresEquipmentHint: true,
  },
] as const;

export const INDIVIDUAL_IT_SERVICES = [
  {
    id: 'ind-assistencia-tecnica',
    name: 'Assistência Técnica',
    description: 'Reparação de computadores.',
    clientType: 'Individual',
    requiresEquipmentHint: true,
  },
  {
    id: 'ind-instalacao-software',
    name: 'Instalação de Software',
    description: 'Instalação e configuração de programas.',
    clientType: 'Individual',
    requiresEquipmentHint: true,
  },
  {
    id: 'ind-redes-domesticas',
    name: 'Redes Domésticas',
    description: 'Configuração de Wi-Fi e Internet.',
    clientType: 'Individual',
    requiresEquipmentHint: true,
  },
  {
    id: 'ind-suporte-dispositivos',
    name: 'Suporte em Dispositivos',
    description: 'Computadores, tablets e smartphones.',
    clientType: 'Individual',
    requiresEquipmentHint: true,
  },
  {
    id: 'ind-backup-recuperacao',
    name: 'Backup e Recuperação',
    description: 'Recuperação de ficheiros.',
    clientType: 'Individual',
    requiresEquipmentHint: true,
  },
  {
    id: 'ind-actualizacao-sistemas',
    name: 'Actualização de Sistemas',
    description: 'Actualização de Windows e outros sistemas.',
    clientType: 'Individual',
    requiresEquipmentHint: true,
  },
  {
    id: 'ind-solucoes-impressao',
    name: 'Soluções de Impressão',
    description: 'Instalação e manutenção de impressoras.',
    clientType: 'Individual',
    requiresEquipmentHint: true,
  },
  {
    id: 'ind-venda-equipamentos',
    name: 'Venda de Equipamentos',
    description: 'Computadores e acessórios.',
    clientType: 'Individual',
    requiresEquipmentHint: false,
  },
  {
    id: 'ind-remocao-virus',
    name: 'Remoção de Vírus',
    description: 'Limpeza e protecção contra ameaças.',
    clientType: 'Individual',
    requiresEquipmentHint: true,
  },
  {
    id: 'ind-formatacao-computadores',
    name: 'Formatação de Computadores',
    description: 'Formatação e configuração de sistemas.',
    clientType: 'Individual',
    requiresEquipmentHint: true,
  },
] as const;

export type ServiceName =
  | (typeof ENTERPRISE_IT_SERVICES)[number]['name']
  | (typeof INDIVIDUAL_IT_SERVICES)[number]['name'];

export const SERVICE_ORDER_STATUS_OPTIONS = [
  'Recebido',
  'Em análise',
  'Orçamento enviado',
  'Aprovado',
  'Em execução',
  'Concluído',
  'Cancelado',
] as const;

export type ServiceOrderStatus = (typeof SERVICE_ORDER_STATUS_OPTIONS)[number];

export const PAYMENT_STATUS_OPTIONS = ['Pendente', 'Parcial', 'Pago'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUS_OPTIONS)[number];

export const PAYMENT_METHOD_OPTIONS = [
  'Por definir',
  'Numerário',
  'M-Pesa / e-Mola',
  'Transferência Bancária',
  'POS / Cartão',
] as const;
export type PaymentMethod = (typeof PAYMENT_METHOD_OPTIONS)[number];

export const TECHNICIAN_PRESETS = [
  'Por atribuir',
  'Equipa Redes & Infraestruturas',
  'Técnico Hardware & Oficina',
  'Especialista Servidores & Cloud',
  'Equipa Sistemas & Software',
  'Assistência Remota / Domicílio',
] as const;

export interface ServiceAttachmentItem {
  name: string;
  sizeLabel: string;
  mimeType: string;
  previewDataUrl: string;
}

export interface ServiceHistoryItem {
  action: string;
  author: string;
  note: string;
  dateIso: string;
}

export interface NewServiceOrderPayload {
  fullName: string;
  phone: string;
  email: string;
  clientType: ClientType;
  serviceName: ServiceName;
  equipmentModel: string;
  problemDescription: string;
  location: string;
  attachments: ServiceAttachmentItem[];
  preferredDate: string;
}

export interface ServiceOrderStatusRecord {
  orderCode: string;
  clientType: ClientType;
  serviceName: ServiceName;
  preferredDate: string;
  status: ServiceOrderStatus;
  assignedTechnician: string;
  quoteAmount: number;
  quoteCurrency: 'MT' | 'USD';
  paymentStatus: PaymentStatus;
  amountPaid: number;
  adminNotes: string;
  history: ServiceHistoryItem[];
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface ServiceOrderRecord extends ServiceOrderStatusRecord {
  fullName: string;
  phone: string;
  email: string;
  equipmentModel: string;
  problemDescription: string;
  location: string;
  attachments: ServiceAttachmentItem[];
  paymentMethod: PaymentMethod;
  ownerUid: string;
}

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  return null;
}

export function generateServiceOrderCode(): string {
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
  return `HDS-${year}-${suffix}`;
}

export function normalizeOrderCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9\-]/g, '');
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve('');
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve('');
      img.onload = () => {
        const maxSide = 1200;
        let width = img.width;
        let height = img.height;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('');
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        let dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        if (dataUrl.length > 200000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.62);
        }
        resolve(dataUrl.length <= 235000 ? dataUrl : '');
      };
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.readAsDataURL(file);
  });
}

function readDocumentAsDataUrl(file: File): Promise<string> {
  if (file.size > 175 * 1024) {
    return Promise.resolve('');
  }
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve('');
    reader.onload = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      resolve(res.length <= 235000 ? res : '');
    };
    reader.readAsDataURL(file);
  });
}

export async function prepareServiceAttachments(
  fileList: FileList | File[],
  existingCount = 0
): Promise<ServiceAttachmentItem[]> {
  const availableSlots = Math.max(0, 3 - existingCount);
  const files = Array.from(fileList).slice(0, availableSlots);

  const prepared = await Promise.all(
    files.map(async (file): Promise<ServiceAttachmentItem> => {
      const isImage = file.type.startsWith('image/');
      const previewDataUrl = isImage
        ? await compressImageToDataUrl(file)
        : await readDocumentAsDataUrl(file);
      const inferredMime =
        file.type ||
        (file.name.toLowerCase().endsWith('.pdf')
          ? 'application/pdf'
          : file.name.toLowerCase().endsWith('.txt')
            ? 'text/plain'
            : file.name.toLowerCase().endsWith('.csv')
              ? 'text/csv'
              : 'application/octet-stream');
      return {
        name: file.name.trim().slice(0, 140) || 'anexo',
        sizeLabel: formatFileSize(file.size).slice(0, 32),
        mimeType: inferredMime.slice(0, 100),
        previewDataUrl,
      };
    })
  );

  return prepared;
}

export async function submitServiceOrder(
  payload: NewServiceOrderPayload
): Promise<string> {
  const orderCode = generateServiceOrderCode();
  const now = serverTimestamp();
  const ownerUid = auth.currentUser?.uid ?? '';

  const sanitizedAttachments: ServiceAttachmentItem[] = payload.attachments
    .slice(0, 3)
    .map((att) => ({
      name: att.name.trim().slice(0, 140) || 'anexo',
      sizeLabel: att.sizeLabel.trim().slice(0, 32) || '0 KB',
      mimeType: att.mimeType.trim().slice(0, 100),
      previewDataUrl:
        att.previewDataUrl.length <= 238000 ? att.previewDataUrl : '',
    }));

  const initialHistory: ServiceHistoryItem[] = [
    {
      action: 'Pedido registado',
      author: 'Portal HD Computer',
      note: `Solicitação de ${payload.serviceName} (${payload.clientType}) submetida pelo cliente.`,
      dateIso: new Date().toISOString(),
    },
  ];

  const batch = writeBatch(db);
  const orderRef = doc(db, 'serviceOrders', orderCode);
  const statusRef = doc(db, 'serviceOrderStatus', orderCode);

  batch.set(orderRef, {
    orderCode,
    fullName: payload.fullName.trim().slice(0, 120),
    phone: payload.phone.trim().slice(0, 40),
    email: payload.email.trim().slice(0, 160),
    clientType: payload.clientType,
    serviceName: payload.serviceName,
    equipmentModel: payload.equipmentModel.trim().slice(0, 120),
    problemDescription: payload.problemDescription.trim().slice(0, 2000),
    location: payload.location.trim().slice(0, 160),
    attachments: sanitizedAttachments,
    preferredDate: payload.preferredDate.trim().slice(0, 20),
    status: 'Recebido',
    assignedTechnician: '',
    quoteAmount: 0,
    quoteCurrency: 'MT',
    paymentStatus: 'Pendente',
    amountPaid: 0,
    paymentMethod: 'Por definir',
    adminNotes: '',
    history: initialHistory,
    ownerUid,
    createdAt: now,
    updatedAt: now,
  });

  batch.set(statusRef, {
    orderCode,
    clientType: payload.clientType,
    serviceName: payload.serviceName,
    preferredDate: payload.preferredDate.trim().slice(0, 20),
    status: 'Recebido',
    assignedTechnician: '',
    quoteAmount: 0,
    quoteCurrency: 'MT',
    paymentStatus: 'Pendente',
    amountPaid: 0,
    adminNotes: '',
    history: initialHistory,
    createdAt: now,
    updatedAt: now,
  });

  try {
    await batch.commit();
    const desc = payload.problemDescription.trim();
    if (desc) {
      autoTranslateInBackground({ problemDescription: desc });
    }
    return orderCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `serviceOrders/${orderCode}`);
  }
}

export async function trackServiceOrder(
  rawCode: string
): Promise<ServiceOrderStatusRecord | null> {
  const code = normalizeOrderCode(rawCode);
  if (code.length < 8 || code.length > 32) {
    return null;
  }
  const path = `serviceOrderStatus/${code}`;
  try {
    const snap = await getDoc(doc(db, 'serviceOrderStatus', code));
    if (!snap.exists()) return null;
    const data = snap.data();
    const adminNotes = String(data.adminNotes ?? '');
    const history = Array.isArray(data.history)
      ? (data.history as ServiceHistoryItem[])
      : [];
    const bgFields: Record<string, string> = {};
    if (adminNotes.trim()) bgFields.adminNotes = adminNotes;
    history.slice(-4).forEach((h, i) => {
      if (h.note?.trim()) bgFields[`h_${i}`] = h.note;
    });
    if (Object.keys(bgFields).length > 0) {
      autoTranslateInBackground(bgFields);
    }
    return {
      orderCode: String(data.orderCode),
      clientType: data.clientType as ClientType,
      serviceName: data.serviceName as ServiceName,
      preferredDate: String(data.preferredDate ?? ''),
      status: data.status as ServiceOrderStatus,
      assignedTechnician: String(data.assignedTechnician ?? ''),
      quoteAmount: Number(data.quoteAmount ?? 0),
      quoteCurrency: data.quoteCurrency === 'USD' ? 'USD' : 'MT',
      paymentStatus: (data.paymentStatus ?? 'Pendente') as PaymentStatus,
      amountPaid: Number(data.amountPaid ?? 0),
      adminNotes,
      history,
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function listServiceOrdersAdmin(): Promise<ServiceOrderRecord[]> {
  const path = 'serviceOrders';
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
        orderCode: String(data.orderCode),
        fullName: String(data.fullName ?? ''),
        phone: String(data.phone ?? ''),
        email: String(data.email ?? ''),
        clientType: data.clientType as ClientType,
        serviceName: data.serviceName as ServiceName,
        equipmentModel: String(data.equipmentModel ?? ''),
        problemDescription: String(data.problemDescription ?? ''),
        location: String(data.location ?? ''),
        attachments: Array.isArray(data.attachments)
          ? (data.attachments as ServiceAttachmentItem[])
          : [],
        preferredDate: String(data.preferredDate ?? ''),
        status: data.status as ServiceOrderStatus,
        assignedTechnician: String(data.assignedTechnician ?? ''),
        quoteAmount: Number(data.quoteAmount ?? 0),
        quoteCurrency: data.quoteCurrency === 'USD' ? 'USD' : 'MT',
        paymentStatus: (data.paymentStatus ?? 'Pendente') as PaymentStatus,
        amountPaid: Number(data.amountPaid ?? 0),
        paymentMethod: (data.paymentMethod ?? 'Por definir') as PaymentMethod,
        adminNotes: String(data.adminNotes ?? ''),
        history: Array.isArray(data.history)
          ? (data.history as ServiceHistoryItem[])
          : [],
        ownerUid: String(data.ownerUid ?? ''),
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface AdminOrderUpdateInput {
  status: ServiceOrderStatus;
  assignedTechnician: string;
  quoteAmount: number;
  quoteCurrency: 'MT' | 'USD';
  paymentStatus: PaymentStatus;
  amountPaid: number;
  paymentMethod: PaymentMethod;
  adminNotes: string;
  historyNote?: string;
}

export async function updateServiceOrderAdmin(
  previous: ServiceOrderRecord,
  updates: AdminOrderUpdateInput,
  authorLabel: string
): Promise<ServiceHistoryItem[]> {
  const cleanTech = updates.assignedTechnician.trim().slice(0, 120);
  const cleanQuote = Math.max(0, Number.isFinite(updates.quoteAmount) ? updates.quoteAmount : 0);
  const cleanPaid = Math.max(0, Number.isFinite(updates.amountPaid) ? updates.amountPaid : 0);
  const cleanNotes = updates.adminNotes.trim().slice(0, 2000);
  const now = serverTimestamp();

  const changeParts: string[] = [];
  if (updates.status !== previous.status) {
    changeParts.push(`Estado: ${updates.status}`);
  }
  if (cleanTech !== previous.assignedTechnician && cleanTech) {
    changeParts.push(`Técnico: ${cleanTech}`);
  }
  if (cleanQuote !== previous.quoteAmount || updates.quoteCurrency !== previous.quoteCurrency) {
    changeParts.push(`Orçamento: ${cleanQuote.toLocaleString('pt-PT')} ${updates.quoteCurrency}`);
  }
  if (updates.paymentStatus !== previous.paymentStatus || cleanPaid !== previous.amountPaid) {
    changeParts.push(
      `Pagamento: ${updates.paymentStatus} (${cleanPaid.toLocaleString('pt-PT')} ${updates.quoteCurrency})`
    );
  }

  const customNote = (updates.historyNote ?? '').trim();
  const actionLabel =
    changeParts.length > 0
      ? changeParts[0].slice(0, 100)
      : 'Actualização de atendimento';
  const noteSummary = [
    ...changeParts,
    customNote || (cleanNotes !== previous.adminNotes ? cleanNotes : ''),
  ]
    .filter(Boolean)
    .join(' · ')
    .slice(0, 400);

  const nextEntry: ServiceHistoryItem = {
    action: actionLabel,
    author: authorLabel.slice(0, 120) || 'Equipa HD Computer',
    note: noteSummary || 'Registo actualizado pela equipa técnica.',
    dateIso: new Date().toISOString(),
  };

  const nextHistory = [...previous.history, nextEntry].slice(-20);

  const batch = writeBatch(db);
  batch.update(doc(db, 'serviceOrders', previous.orderCode), {
    status: updates.status,
    assignedTechnician: cleanTech,
    quoteAmount: cleanQuote,
    quoteCurrency: updates.quoteCurrency,
    paymentStatus: updates.paymentStatus,
    amountPaid: cleanPaid,
    paymentMethod: updates.paymentMethod,
    adminNotes: cleanNotes,
    history: nextHistory,
    updatedAt: now,
  });

  batch.update(doc(db, 'serviceOrderStatus', previous.orderCode), {
    status: updates.status,
    assignedTechnician: cleanTech,
    quoteAmount: cleanQuote,
    quoteCurrency: updates.quoteCurrency,
    paymentStatus: updates.paymentStatus,
    amountPaid: cleanPaid,
    adminNotes: cleanNotes,
    history: nextHistory,
    updatedAt: now,
  });

  try {
    await batch.commit();
    return nextHistory;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `serviceOrders/${previous.orderCode}`);
  }
}
