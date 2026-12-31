import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { checkIsAdminUser } from './consultancyService';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { autoTranslateInBackground } from './autoTranslateService';

export const WORKSHOP_EQUIPMENT_TYPES = [
  'Computador Desktop',
  'Computador Portátil',
  'Monitor',
  'Impressora',
  'Telemóvel / Tablet',
  'Outro',
] as const;

export type WorkshopEquipmentType = (typeof WORKSHOP_EQUIPMENT_TYPES)[number];

export const WORKSHOP_REPAIR_SERVICES = [
  'Reparação de Computadores (Desktop e Portátil)',
  'Reparação de Monitores',
  'Reparação de Impressoras',
  'Reparação de Telemóveis e Tablets',
  'Actualização de Hardware e Software',
  'Remoção de Vírus e Malware',
  'Recuperação de Dados',
  'Manutenção Preventiva',
  'Diagnóstico Geral',
] as const;

export type WorkshopRepairService = (typeof WORKSHOP_REPAIR_SERVICES)[number];

export interface WorkshopServiceCatalogCard {
  id: string;
  title: string;
  subtitle?: string;
  serviceValue: WorkshopRepairService;
  defaultEquipmentType: WorkshopEquipmentType;
  description: string;
}

export const WORKSHOP_PUBLIC_SERVICE_CARDS: WorkshopServiceCatalogCard[] = [
  {
    id: 'ws-computadores',
    title: 'Reparação de Computadores',
    subtitle: '(Desktop e Portátil)',
    serviceValue: 'Reparação de Computadores (Desktop e Portátil)',
    defaultEquipmentType: 'Computador Portátil',
    description: 'Diagnóstico e reparação de motherboards, fontes, ecrãs, teclados e aquecimento.',
  },
  {
    id: 'ws-monitores',
    title: 'Reparação de Monitores',
    serviceValue: 'Reparação de Monitores',
    defaultEquipmentType: 'Monitor',
    description: 'Reparação de fontes internas, placas de vídeo, retroiluminação e conectores.',
  },
  {
    id: 'ws-impressoras',
    title: 'Reparação de Impressoras',
    serviceValue: 'Reparação de Impressoras',
    defaultEquipmentType: 'Impressora',
    description: 'Manutenção de fusores, cabeças de impressão, tracionamento e configuração em rede.',
  },
  {
    id: 'ws-telemoveis',
    title: 'Reparação de Telemóveis e Tablets',
    serviceValue: 'Reparação de Telemóveis e Tablets',
    defaultEquipmentType: 'Telemóvel / Tablet',
    description: 'Substituição de ecrãs, baterias, conectores de carga e recuperação de sistema.',
  },
  {
    id: 'ws-hardware-software',
    title: 'Actualização de Hardware e Software',
    serviceValue: 'Actualização de Hardware e Software',
    defaultEquipmentType: 'Computador Desktop',
    description: 'Upgrades de SSD NVMe, memória RAM, drivers, sistemas operativos e suítes profissionais.',
  },
  {
    id: 'ws-virus',
    title: 'Remoção de Vírus e Malware',
    serviceValue: 'Remoção de Vírus e Malware',
    defaultEquipmentType: 'Computador Portátil',
    description: 'Limpeza profunda de ameaças, ransomware, adware e blindagem de segurança.',
  },
  {
    id: 'ws-dados',
    title: 'Recuperação de Dados',
    serviceValue: 'Recuperação de Dados',
    defaultEquipmentType: 'Outro',
    description: 'Extracção segura de ficheiros em discos HDD/SSD avariados, pens e partições.',
  },
  {
    id: 'ws-preventiva',
    title: 'Manutenção Preventiva',
    serviceValue: 'Manutenção Preventiva',
    defaultEquipmentType: 'Computador Desktop',
    description: 'Limpeza interna, substituição de pasta térmica, optimização e testes de estabilidade.',
  },
];

export const WORKSHOP_FLOW_STEPS = [
  {
    step: 1,
    title: 'Recepção do equipamento',
    description: 'Registo do cliente, equipamento e avaria.',
  },
  {
    step: 2,
    title: 'Diagnóstico técnico',
    description: 'Técnico identifica o problema e prepara o orçamento.',
  },
  {
    step: 3,
    title: 'Aprovação do cliente',
    description: 'Cliente aprova ou rejeita o orçamento.',
  },
  {
    step: 4,
    title: 'Reparação',
    description: 'Registo dos trabalhos e peças utilizadas.',
  },
  {
    step: 5,
    title: 'Teste e controlo de qualidade',
    description: 'Verificação do funcionamento do equipamento.',
  },
  {
    step: 6,
    title: 'Entrega e pagamento',
    description: 'Emissão do comprovativo e encerramento da ordem.',
  },
] as const;

export const WORKSHOP_STATUS_OPTIONS = [
  'Recebido',
  'Diagnóstico',
  'Aguarda aprovação',
  'Aprovado',
  'Orçamento rejeitado',
  'Em reparação',
  'Aguardando peças',
  'Teste e controlo de qualidade',
  'Pronto para entrega',
  'Concluído',
  'Cancelado',
] as const;

export type WorkshopOrderStatus = (typeof WORKSHOP_STATUS_OPTIONS)[number];

export const WORKSHOP_CLIENT_DECISIONS = ['Pendente', 'Aprovado', 'Rejeitado'] as const;
export type WorkshopClientDecision = (typeof WORKSHOP_CLIENT_DECISIONS)[number];

export const WORKSHOP_PAYMENT_STATUS_OPTIONS = ['Pendente', 'Parcial', 'Pago'] as const;
export type WorkshopPaymentStatus = (typeof WORKSHOP_PAYMENT_STATUS_OPTIONS)[number];

export const WORKSHOP_PAYMENT_METHOD_OPTIONS = [
  'Por definir',
  'Numerário',
  'M-Pesa / e-Mola',
  'Transferência Bancária',
  'POS / Cartão',
] as const;

export type WorkshopPaymentMethod = (typeof WORKSHOP_PAYMENT_METHOD_OPTIONS)[number];

export interface WorkshopPartUsedItem {
  partId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface WorkshopHistoryItem {
  action: string;
  author: string;
  note: string;
  dateIso: string;
}

export interface WorkshopOrderStatusRecord {
  orderCode: string;
  equipmentType: WorkshopEquipmentType;
  repairService: WorkshopRepairService;
  equipmentBrandModel: string;
  diagnosisNotes: string;
  partsUsed: WorkshopPartUsedItem[];
  laborAmount: number;
  quoteAmount: number;
  clientDecision: WorkshopClientDecision;
  paymentStatus: WorkshopPaymentStatus;
  amountPaid: number;
  assignedTechnician: string;
  status: WorkshopOrderStatus;
  qaPassed: boolean;
  history: WorkshopHistoryItem[];
  createdAt?: Date | null;
  updatedAt?: Date | null;
  isIllustrativeDemo?: boolean;
}

export interface WorkshopOrderRecord extends WorkshopOrderStatusRecord {
  clientName: string;
  phone: string;
  email: string;
  serialNumber: string;
  problemDescription: string;
  repairWorkLog: string;
  qaNotes: string;
  paymentMethod: WorkshopPaymentMethod;
  ownerUid: string;
}

export interface WorkshopPartRecord {
  partId: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  minStock: number;
  unitPrice: number;
  updatedAt?: Date | null;
}

export interface WorkshopTechnicianRecord {
  techId: string;
  name: string;
  email: string;
  phone: string;
  specialty: string;
  active: boolean;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface IllustrativeRepairRow {
  orderCode: string;
  equipment: string;
  status: WorkshopOrderStatus;
  clientName: string;
  service: WorkshopRepairService;
  technician: string;
  quoteAmount: number;
}

export const ILLUSTRATIVE_DASHBOARD_METRICS = {
  totalOrders: 24,
  inRepair: 8,
  completed: 12,
  awaitingDiagnosis: 4,
} as const;

export const ILLUSTRATIVE_SAMPLE_ORDERS: IllustrativeRepairRow[] = [
  {
    orderCode: 'OS-001',
    equipment: 'HP ProBook',
    status: 'Em reparação',
    clientName: 'Cliente Modelo A',
    service: 'Reparação de Computadores (Desktop e Portátil)',
    technician: 'Técnico Hardware',
    quoteAmount: 4500,
  },
  {
    orderCode: 'OS-002',
    equipment: 'Dell Latitude',
    status: 'Diagnóstico',
    clientName: 'Cliente Modelo B',
    service: 'Actualização de Hardware e Software',
    technician: 'Técnico Diagnóstico',
    quoteAmount: 0,
  },
  {
    orderCode: 'OS-003',
    equipment: 'Lenovo ThinkPad',
    status: 'Concluído',
    clientName: 'Cliente Modelo C',
    service: 'Manutenção Preventiva',
    technician: 'Técnico Hardware',
    quoteAmount: 2800,
  },
  {
    orderCode: 'OS-004',
    equipment: 'Acer Aspire',
    status: 'Aguardando peças',
    clientName: 'Cliente Modelo D',
    service: 'Reparação de Computadores (Desktop e Portátil)',
    technician: 'Especialista Electrónica',
    quoteAmount: 6200,
  },
];

export interface PublicRepairSubmission {
  clientName: string;
  phone: string;
  email?: string;
  equipmentType: WorkshopEquipmentType;
  repairService: WorkshopRepairService;
  equipmentBrandModel?: string;
  problemDescription: string;
}

export interface WalkInOrderSubmission {
  clientName: string;
  phone: string;
  email: string;
  equipmentType: WorkshopEquipmentType;
  repairService: WorkshopRepairService;
  equipmentBrandModel: string;
  serialNumber: string;
  problemDescription: string;
  assignedTechnician: string;
}

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  return null;
}

export function normalizeWorkshopCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9\-]/g, '');
}

export function generateWorkshopOrderCode(): string {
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
  return `OS-${year}-${suffix}`;
}

export interface WorkshopStaffAccess {
  isStaff: boolean;
  isAdmin: boolean;
  techName: string;
}

export async function checkIsWorkshopStaffUser(): Promise<WorkshopStaffAccess> {
  const user = auth.currentUser;
  if (!user) {
    return { isStaff: false, isAdmin: false, techName: '' };
  }
  const adminOk = await checkIsAdminUser();
  if (adminOk) {
    return {
      isStaff: true,
      isAdmin: true,
      techName: user.displayName || user.email || 'Administrador',
    };
  }
  if (!user.emailVerified) {
    return { isStaff: false, isAdmin: false, techName: '' };
  }
  try {
    const techSnap = await getDoc(doc(db, 'workshopTechnicians', user.uid));
    if (techSnap.exists() && techSnap.data().active === true) {
      return {
        isStaff: true,
        isAdmin: false,
        techName: String(techSnap.data().name || user.displayName || user.email || 'Técnico'),
      };
    }
  } catch {
    // Non-staff user reading own nonexistent technician doc or permission rejected
  }
  return { isStaff: false, isAdmin: false, techName: '' };
}

export async function submitPublicWorkshopRepair(
  payload: PublicRepairSubmission
): Promise<string> {
  const orderCode = generateWorkshopOrderCode();
  const now = serverTimestamp();
  const ownerUid = auth.currentUser?.uid ?? '';

  const initialHistory: WorkshopHistoryItem[] = [
    {
      action: 'Pedido de reparação registado',
      author: 'Oficina Online HD Computer',
      note: `${payload.equipmentType} · ${payload.repairService}`,
      dateIso: new Date().toISOString(),
    },
  ];

  const batch = writeBatch(db);
  batch.set(doc(db, 'workshopOrders', orderCode), {
    orderCode,
    clientName: payload.clientName.trim().slice(0, 120),
    phone: payload.phone.trim().slice(0, 40),
    email: (payload.email ?? '').trim().slice(0, 160),
    equipmentType: payload.equipmentType,
    repairService: payload.repairService,
    equipmentBrandModel: (payload.equipmentBrandModel ?? '').trim().slice(0, 120),
    serialNumber: '',
    problemDescription: payload.problemDescription.trim().slice(0, 2000),
    diagnosisNotes: '',
    repairWorkLog: '',
    qaPassed: false,
    qaNotes: '',
    partsUsed: [],
    laborAmount: 0,
    quoteAmount: 0,
    clientDecision: 'Pendente',
    paymentStatus: 'Pendente',
    amountPaid: 0,
    paymentMethod: 'Por definir',
    assignedTechnician: '',
    status: 'Recebido',
    history: initialHistory,
    ownerUid,
    createdAt: now,
    updatedAt: now,
  });

  batch.set(doc(db, 'workshopOrderStatus', orderCode), {
    orderCode,
    equipmentType: payload.equipmentType,
    repairService: payload.repairService,
    equipmentBrandModel: (payload.equipmentBrandModel ?? '').trim().slice(0, 120),
    diagnosisNotes: '',
    partsUsed: [],
    laborAmount: 0,
    quoteAmount: 0,
    clientDecision: 'Pendente',
    paymentStatus: 'Pendente',
    amountPaid: 0,
    assignedTechnician: '',
    status: 'Recebido',
    qaPassed: false,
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
    handleFirestoreError(error, OperationType.WRITE, `workshopOrders/${orderCode}`);
  }
}

export async function createWalkInWorkshopOrderStaff(
  payload: WalkInOrderSubmission,
  authorLabel: string
): Promise<string> {
  const orderCode = generateWorkshopOrderCode();
  const now = serverTimestamp();
  const ownerUid = auth.currentUser?.uid ?? '';
  const cleanTech = payload.assignedTechnician.trim().slice(0, 120);

  const initialHistory: WorkshopHistoryItem[] = [
    {
      action: 'Recepção na oficina',
      author: authorLabel.slice(0, 120) || 'Recepção Oficina',
      note: `${payload.equipmentType}${payload.equipmentBrandModel ? ` (${payload.equipmentBrandModel.trim()})` : ''}${cleanTech ? ` · Atribuído a ${cleanTech}` : ''}`,
      dateIso: new Date().toISOString(),
    },
  ];

  const batch = writeBatch(db);
  batch.set(doc(db, 'workshopOrders', orderCode), {
    orderCode,
    clientName: payload.clientName.trim().slice(0, 120),
    phone: payload.phone.trim().slice(0, 40),
    email: payload.email.trim().slice(0, 160),
    equipmentType: payload.equipmentType,
    repairService: payload.repairService,
    equipmentBrandModel: payload.equipmentBrandModel.trim().slice(0, 120),
    serialNumber: payload.serialNumber.trim().slice(0, 80),
    problemDescription: payload.problemDescription.trim().slice(0, 2000),
    diagnosisNotes: '',
    repairWorkLog: '',
    qaPassed: false,
    qaNotes: '',
    partsUsed: [],
    laborAmount: 0,
    quoteAmount: 0,
    clientDecision: 'Pendente',
    paymentStatus: 'Pendente',
    amountPaid: 0,
    paymentMethod: 'Por definir',
    assignedTechnician: cleanTech,
    status: cleanTech ? 'Diagnóstico' : 'Recebido',
    history: initialHistory,
    ownerUid,
    createdAt: now,
    updatedAt: now,
  });

  batch.set(doc(db, 'workshopOrderStatus', orderCode), {
    orderCode,
    equipmentType: payload.equipmentType,
    repairService: payload.repairService,
    equipmentBrandModel: payload.equipmentBrandModel.trim().slice(0, 120),
    diagnosisNotes: '',
    partsUsed: [],
    laborAmount: 0,
    quoteAmount: 0,
    clientDecision: 'Pendente',
    paymentStatus: 'Pendente',
    amountPaid: 0,
    assignedTechnician: cleanTech,
    status: cleanTech ? 'Diagnóstico' : 'Recebido',
    qaPassed: false,
    history: initialHistory,
    createdAt: now,
    updatedAt: now,
  });

  try {
    await batch.commit();
    return orderCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `workshopOrders/${orderCode}`);
  }
}

export async function trackWorkshopOrder(
  rawCode: string
): Promise<WorkshopOrderStatusRecord | null> {
  const code = normalizeWorkshopCode(rawCode);
  if (code.length < 6 || code.length > 32) {
    return null;
  }

  // Allow checking illustrative sample codes if searched by visitor
  const sample = ILLUSTRATIVE_SAMPLE_ORDERS.find((item) => item.orderCode === code);
  const path = `workshopOrderStatus/${code}`;
  try {
    const snap = await getDoc(doc(db, 'workshopOrderStatus', code));
    if (!snap.exists()) {
      if (sample) {
        return {
          orderCode: sample.orderCode,
          equipmentType: 'Computador Portátil',
          repairService: sample.service,
          equipmentBrandModel: sample.equipment,
          diagnosisNotes:
            sample.status === 'Diagnóstico'
              ? 'Equipamento em bancada para análise técnica completa.'
              : 'Diagnóstico técnico concluído na oficina modelo.',
          partsUsed: [],
          laborAmount: sample.quoteAmount,
          quoteAmount: sample.quoteAmount,
          clientDecision: sample.quoteAmount > 0 ? 'Aprovado' : 'Pendente',
          paymentStatus: sample.status === 'Concluído' ? 'Pago' : 'Pendente',
          amountPaid: sample.status === 'Concluído' ? sample.quoteAmount : 0,
          assignedTechnician: sample.technician,
          status: sample.status,
          qaPassed: sample.status === 'Concluído',
          history: [
            {
              action: `Estado ilustrativo: ${sample.status}`,
              author: sample.technician,
              note: 'Registo de demonstração ilustrativa do modelo de oficina.',
              dateIso: new Date().toISOString(),
            },
          ],
          createdAt: new Date(),
          updatedAt: new Date(),
          isIllustrativeDemo: true,
        };
      }
      return null;
    }

    const data = snap.data();
    return {
      orderCode: String(data.orderCode),
      equipmentType: data.equipmentType as WorkshopEquipmentType,
      repairService: data.repairService as WorkshopRepairService,
      equipmentBrandModel: String(data.equipmentBrandModel ?? ''),
      diagnosisNotes: String(data.diagnosisNotes ?? ''),
      partsUsed: Array.isArray(data.partsUsed) ? (data.partsUsed as WorkshopPartUsedItem[]) : [],
      laborAmount: Number(data.laborAmount ?? 0),
      quoteAmount: Number(data.quoteAmount ?? 0),
      clientDecision: (data.clientDecision ?? 'Pendente') as WorkshopClientDecision,
      paymentStatus: (data.paymentStatus ?? 'Pendente') as WorkshopPaymentStatus,
      amountPaid: Number(data.amountPaid ?? 0),
      assignedTechnician: String(data.assignedTechnician ?? ''),
      status: data.status as WorkshopOrderStatus,
      qaPassed: Boolean(data.qaPassed),
      history: Array.isArray(data.history) ? (data.history as WorkshopHistoryItem[]) : [],
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function respondToWorkshopQuotePublic(
  orderCode: string,
  decision: 'Aprovado' | 'Rejeitado'
): Promise<void> {
  const code = normalizeWorkshopCode(orderCode);
  const path = `workshopOrderStatus/${code}`;
  const nextStatus: WorkshopOrderStatus =
    decision === 'Aprovado' ? 'Aprovado' : 'Orçamento rejeitado';

  try {
    await updateDoc(doc(db, 'workshopOrderStatus', code), {
      clientDecision: decision,
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listWorkshopOrdersStaff(): Promise<WorkshopOrderRecord[]> {
  const path = 'workshopOrders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snapshot = await getDocs(q);
    const rows: WorkshopOrderRecord[] = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        orderCode: String(data.orderCode),
        clientName: String(data.clientName ?? ''),
        phone: String(data.phone ?? ''),
        email: String(data.email ?? ''),
        equipmentType: data.equipmentType as WorkshopEquipmentType,
        repairService: data.repairService as WorkshopRepairService,
        equipmentBrandModel: String(data.equipmentBrandModel ?? ''),
        serialNumber: String(data.serialNumber ?? ''),
        problemDescription: String(data.problemDescription ?? ''),
        diagnosisNotes: String(data.diagnosisNotes ?? ''),
        repairWorkLog: String(data.repairWorkLog ?? ''),
        qaPassed: Boolean(data.qaPassed),
        qaNotes: String(data.qaNotes ?? ''),
        partsUsed: Array.isArray(data.partsUsed) ? (data.partsUsed as WorkshopPartUsedItem[]) : [],
        laborAmount: Number(data.laborAmount ?? 0),
        quoteAmount: Number(data.quoteAmount ?? 0),
        clientDecision: (data.clientDecision ?? 'Pendente') as WorkshopClientDecision,
        paymentStatus: (data.paymentStatus ?? 'Pendente') as WorkshopPaymentStatus,
        amountPaid: Number(data.amountPaid ?? 0),
        paymentMethod: (data.paymentMethod ?? 'Por definir') as WorkshopPaymentMethod,
        assignedTechnician: String(data.assignedTechnician ?? ''),
        status: data.status as WorkshopOrderStatus,
        history: Array.isArray(data.history) ? (data.history as WorkshopHistoryItem[]) : [],
        ownerUid: String(data.ownerUid ?? ''),
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
      };
    });

    // Check if any awaiting-approval order has a fresh public client decision in workshopOrderStatus
    const awaiting = rows.filter((r) => r.status === 'Aguarda aprovação');
    if (awaiting.length > 0) {
      await Promise.all(
        awaiting.slice(0, 10).map(async (item) => {
          try {
            const pubSnap = await getDoc(doc(db, 'workshopOrderStatus', item.orderCode));
            if (pubSnap.exists()) {
              const pubData = pubSnap.data();
              if (
                pubData.clientDecision === 'Aprovado' ||
                pubData.clientDecision === 'Rejeitado'
              ) {
                item.clientDecision = pubData.clientDecision;
                item.status =
                  pubData.clientDecision === 'Aprovado'
                    ? 'Aprovado'
                    : 'Orçamento rejeitado';
              }
            }
          } catch {
            // Non-blocking sync check
          }
        })
      );
    }

    return rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface StaffOrderUpdateInput {
  clientName: string;
  phone: string;
  email: string;
  equipmentType: WorkshopEquipmentType;
  repairService: WorkshopRepairService;
  equipmentBrandModel: string;
  serialNumber: string;
  problemDescription: string;
  diagnosisNotes: string;
  repairWorkLog: string;
  qaPassed: boolean;
  qaNotes: string;
  partsUsed: WorkshopPartUsedItem[];
  laborAmount: number;
  quoteAmount: number;
  clientDecision: WorkshopClientDecision;
  paymentStatus: WorkshopPaymentStatus;
  amountPaid: number;
  paymentMethod: WorkshopPaymentMethod;
  assignedTechnician: string;
  status: WorkshopOrderStatus;
  historyNote?: string;
}

export async function updateWorkshopOrderStaff(
  previous: WorkshopOrderRecord,
  updates: StaffOrderUpdateInput,
  authorLabel: string,
  stockAdjustments?: Array<{ part: WorkshopPartRecord; newQuantity: number }>
): Promise<WorkshopHistoryItem[]> {
  const now = serverTimestamp();
  const cleanParts = updates.partsUsed.slice(0, 15).map((p) => ({
    partId: String(p.partId).slice(0, 60),
    sku: String(p.sku).slice(0, 40),
    name: String(p.name).slice(0, 120),
    quantity: Math.max(1, Math.min(100, Math.round(p.quantity))),
    unitPrice: Math.max(0, Number(p.unitPrice) || 0),
  }));

  const cleanLabor = Math.max(0, Number(updates.laborAmount) || 0);
  const cleanQuote = Math.max(0, Number(updates.quoteAmount) || 0);
  const cleanPaid = Math.max(0, Number(updates.amountPaid) || 0);

  const changes: string[] = [];
  if (updates.status !== previous.status) changes.push(`Estado: ${updates.status}`);
  if (updates.assignedTechnician.trim() !== previous.assignedTechnician && updates.assignedTechnician.trim()) {
    changes.push(`Técnico: ${updates.assignedTechnician.trim()}`);
  }
  if (cleanQuote !== previous.quoteAmount) {
    changes.push(`Orçamento: ${cleanQuote.toLocaleString('pt-PT')} MT`);
  }
  if (updates.clientDecision !== previous.clientDecision) {
    changes.push(`Aprovação: ${updates.clientDecision}`);
  }
  if (updates.qaPassed && !previous.qaPassed) {
    changes.push('Controlo de qualidade aprovado');
  }
  if (updates.paymentStatus !== previous.paymentStatus || cleanPaid !== previous.amountPaid) {
    changes.push(`Pagamento: ${updates.paymentStatus} (${cleanPaid.toLocaleString('pt-PT')} MT)`);
  }

  const customNote = (updates.historyNote ?? '').trim();
  const nextEntry: WorkshopHistoryItem = {
    action: (changes[0] ?? 'Actualização da ordem').slice(0, 100),
    author: authorLabel.slice(0, 120) || 'Oficina HD Computer',
    note: ([...changes, customNote].filter(Boolean).join(' · ') || 'Ordem actualizada no painel da oficina.').slice(0, 400),
    dateIso: new Date().toISOString(),
  };

  const nextHistory = [...previous.history, nextEntry].slice(-25);

  const batch = writeBatch(db);
  batch.update(doc(db, 'workshopOrders', previous.orderCode), {
    clientName: updates.clientName.trim().slice(0, 120),
    phone: updates.phone.trim().slice(0, 40),
    email: updates.email.trim().slice(0, 160),
    equipmentType: updates.equipmentType,
    repairService: updates.repairService,
    equipmentBrandModel: updates.equipmentBrandModel.trim().slice(0, 120),
    serialNumber: updates.serialNumber.trim().slice(0, 80),
    problemDescription: updates.problemDescription.trim().slice(0, 2000),
    diagnosisNotes: updates.diagnosisNotes.trim().slice(0, 2000),
    repairWorkLog: updates.repairWorkLog.trim().slice(0, 2000),
    qaPassed: updates.qaPassed,
    qaNotes: updates.qaNotes.trim().slice(0, 500),
    partsUsed: cleanParts,
    laborAmount: cleanLabor,
    quoteAmount: cleanQuote,
    clientDecision: updates.clientDecision,
    paymentStatus: updates.paymentStatus,
    amountPaid: cleanPaid,
    paymentMethod: updates.paymentMethod,
    assignedTechnician: updates.assignedTechnician.trim().slice(0, 120),
    status: updates.status,
    history: nextHistory,
    updatedAt: now,
  });

  batch.update(doc(db, 'workshopOrderStatus', previous.orderCode), {
    equipmentType: updates.equipmentType,
    repairService: updates.repairService,
    equipmentBrandModel: updates.equipmentBrandModel.trim().slice(0, 120),
    diagnosisNotes: updates.diagnosisNotes.trim().slice(0, 2000),
    partsUsed: cleanParts,
    laborAmount: cleanLabor,
    quoteAmount: cleanQuote,
    clientDecision: updates.clientDecision,
    paymentStatus: updates.paymentStatus,
    amountPaid: cleanPaid,
    assignedTechnician: updates.assignedTechnician.trim().slice(0, 120),
    status: updates.status,
    qaPassed: updates.qaPassed,
    history: nextHistory,
    updatedAt: now,
  });

  if (stockAdjustments && stockAdjustments.length > 0) {
    for (const adj of stockAdjustments) {
      batch.update(doc(db, 'workshopParts', adj.part.partId), {
        partId: adj.part.partId,
        sku: adj.part.sku,
        name: adj.part.name,
        category: adj.part.category,
        quantity: Math.max(0, Math.round(adj.newQuantity)),
        minStock: adj.part.minStock,
        unitPrice: adj.part.unitPrice,
        updatedAt: now,
      });
    }
  }

  try {
    await batch.commit();
    return nextHistory;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `workshopOrders/${previous.orderCode}`);
  }
}

export async function listWorkshopPartsStaff(): Promise<WorkshopPartRecord[]> {
  const path = 'workshopParts';
  try {
    const q = query(collection(db, path), orderBy('name', 'asc'), limit(120));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        partId: String(data.partId),
        sku: String(data.sku),
        name: String(data.name),
        category: String(data.category),
        quantity: Number(data.quantity ?? 0),
        minStock: Number(data.minStock ?? 0),
        unitPrice: Number(data.unitPrice ?? 0),
        updatedAt: toDate(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertWorkshopPartStaff(input: {
  partId?: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  minStock: number;
  unitPrice: number;
}): Promise<WorkshopPartRecord> {
  const cleanId =
    input.partId && /^[A-Z0-9_\-]+$/.test(input.partId)
      ? input.partId
      : `PRT-${Date.now().toString(36).toUpperCase()}`;

  const payload = {
    partId: cleanId,
    sku: input.sku.trim().toUpperCase().slice(0, 40),
    name: input.name.trim().slice(0, 120),
    category: input.category.trim().slice(0, 80),
    quantity: Math.max(0, Math.round(input.quantity)),
    minStock: Math.max(0, Math.round(input.minStock)),
    unitPrice: Math.max(0, Number(input.unitPrice) || 0),
    updatedAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'workshopParts', cleanId), payload);
  try {
    await batch.commit();
    return {
      ...payload,
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `workshopParts/${cleanId}`);
  }
}

export async function deleteWorkshopPartAdmin(partId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'workshopParts', partId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `workshopParts/${partId}`);
  }
}

export async function listWorkshopTechniciansStaff(): Promise<WorkshopTechnicianRecord[]> {
  const path = 'workshopTechnicians';
  try {
    const q = query(collection(db, path), orderBy('name', 'asc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        techId: String(data.techId),
        name: String(data.name),
        email: String(data.email ?? ''),
        phone: String(data.phone ?? ''),
        specialty: String(data.specialty ?? ''),
        active: Boolean(data.active),
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveWorkshopTechnicianAdmin(
  input: {
    techId?: string;
    name: string;
    email: string;
    phone: string;
    specialty: string;
    active: boolean;
  },
  isExisting: boolean
): Promise<void> {
  const cleanId =
    input.techId && /^[a-zA-Z0-9_\-]{3,128}$/.test(input.techId.trim())
      ? input.techId.trim()
      : `TECH_${Date.now().toString(36).toUpperCase()}`;

  const ref = doc(db, 'workshopTechnicians', cleanId);
  try {
    if (isExisting) {
      await updateDoc(ref, {
        name: input.name.trim().slice(0, 120),
        email: input.email.trim().slice(0, 160),
        phone: input.phone.trim().slice(0, 40),
        specialty: input.specialty.trim().slice(0, 120),
        active: input.active,
        updatedAt: serverTimestamp(),
      });
    } else {
      const batch = writeBatch(db);
      batch.set(ref, {
        techId: cleanId,
        name: input.name.trim().slice(0, 120),
        email: input.email.trim().slice(0, 160),
        phone: input.phone.trim().slice(0, 40),
        specialty: input.specialty.trim().slice(0, 120),
        active: input.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `workshopTechnicians/${cleanId}`);
  }
}

export async function deleteWorkshopTechnicianAdmin(techId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'workshopTechnicians', techId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `workshopTechnicians/${techId}`);
  }
}
