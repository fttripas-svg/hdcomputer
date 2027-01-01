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
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import type { StoreOrderRecord } from './storeOrderService';

export const DEPARTMENTS = [
  'Consultoria TI',
  'Serviços Informáticos',
  'Projetos Web',
  'Oficina',
  'Montagem de PCs',
  'Importação e Exportação',
  'Loja',
  'Marketing',
  'Administração',
  'Financeiro',
] as const;

export type DepartmentName = (typeof DEPARTMENTS)[number];

export const CONTRACT_TYPES = [
  'Efectivo',
  'A prazo',
  'Prestação de serviços',
  'Estágio',
] as const;
export type ContractType = (typeof CONTRACT_TYPES)[number];

export const EMPLOYEE_STATUS_OPTIONS = ['Activo', 'Inactivo'] as const;
export type EmployeeStatus = (typeof EMPLOYEE_STATUS_OPTIONS)[number];

export const ATTENDANCE_STATUS_OPTIONS = [
  'Presente',
  'Concluído',
  'Atraso',
  'Falta Justificada',
] as const;
export type AttendanceStatus = (typeof ATTENDANCE_STATUS_OPTIONS)[number];

export const LEAVE_KIND_OPTIONS = [
  'Férias',
  'Dispensa',
  'Justificação de Falta',
] as const;
export type LeaveKind = (typeof LEAVE_KIND_OPTIONS)[number];

export const LEAVE_STATUS_OPTIONS = ['Pendente', 'Aprovado', 'Rejeitado'] as const;
export type LeaveStatus = (typeof LEAVE_STATUS_OPTIONS)[number];

export const TASK_PRIORITY_OPTIONS = ['Baixa', 'Normal', 'Alta', 'Urgente'] as const;
export type TaskPriority = (typeof TASK_PRIORITY_OPTIONS)[number];

export const TASK_STATUS_OPTIONS = [
  'Pendente',
  'Em curso',
  'Submetida',
  'Concluída',
  'Com dificuldade',
] as const;
export type TaskStatus = (typeof TASK_STATUS_OPTIONS)[number];

export const INTERNAL_CLIENT_STATUS_OPTIONS = [
  'Activo',
  'Prospecção',
  'Atendimento',
  'Reclamação',
] as const;
export type InternalClientStatus = (typeof INTERNAL_CLIENT_STATUS_OPTIONS)[number];

export const QUOTE_STATUS_OPTIONS = [
  'Nenhum',
  'Rascunho',
  'Enviado',
  'Aprovado',
] as const;
export type QuoteStatus = (typeof QUOTE_STATUS_OPTIONS)[number];

export const MESSAGE_KIND_OPTIONS = [
  'mensagem',
  'comunicado',
  'solicitacao',
  'reuniao',
] as const;
export type MessageKind = (typeof MESSAGE_KIND_OPTIONS)[number];

export const MESSAGE_PRIORITY_OPTIONS = ['Normal', 'Alta', 'Urgente'] as const;
export type MessagePriority = (typeof MESSAGE_PRIORITY_OPTIONS)[number];

export const FINANCE_KIND_OPTIONS = [
  'receita',
  'despesa',
  'a_receber',
  'a_pagar',
  'salario',
] as const;
export type FinanceKind = (typeof FINANCE_KIND_OPTIONS)[number];

export const FINANCE_PAYMENT_STATUS_OPTIONS = ['Pendente', 'Pago', 'Vencido'] as const;
export type FinancePaymentStatus = (typeof FINANCE_PAYMENT_STATUS_OPTIONS)[number];

export const PROJECT_STATUS_OPTIONS = [
  'Planeamento',
  'Em desenvolvimento',
  'Em revisão',
  'Concluído',
  'Suspenso',
] as const;
export type CompanyProjectStatus = (typeof PROJECT_STATUS_OPTIONS)[number];

export const DEPARTMENT_CAPABILITIES: Record<
  DepartmentName,
  { summary: string; tools: string[]; linkedPage?: string; linkedLabel?: string }
> = {
  'Consultoria TI': {
    summary: 'Gestão de consultorias e relatórios técnicos para empresas e instituições.',
    tools: ['Pedidos de consultoria', 'Relatórios técnicos', 'Diagnóstico estratégico', 'Auditorias'],
    linkedPage: 'consultoria-ti',
    linkedLabel: 'Abrir Consultoria TI',
  },
  'Serviços Informáticos': {
    summary: 'Gestão de serviços, assistência técnica presencial/remota e contratos.',
    tools: ['Ordens de serviço', 'Manutenção preventiva', 'Redes e servidores', 'Suporte N1/N2'],
    linkedPage: 'servicos-informaticos',
    linkedLabel: 'Abrir Serviços Informáticos',
  },
  'Projetos Web': {
    summary: 'Gestão de projectos, desenvolvimento de plataformas e entregas digitais.',
    tools: ['Sprints e entregas', 'SIGEP & Moçambola', 'Revisões de código', 'Deploy e QA'],
    linkedPage: 'projetos-web',
    linkedLabel: 'Abrir Projetos Web',
  },
  Oficina: {
    summary: 'Diagnósticos técnicos, ordens de reparação, peças e controlo de qualidade.',
    tools: ['Ordens de reparação', 'Diagnósticos de bancada', 'Controlo de peças', 'Testes QA'],
    linkedPage: 'oficina-reparacao',
    linkedLabel: 'Abrir Oficina & Reparação',
  },
  'Montagem de PCs': {
    summary: 'Configuração personalizada, compatibilidade e montagem de equipamentos.',
    tools: ['Orçamentos à medida', 'Verificação de compatibilidade', 'Montagem e stress test', 'Entrega'],
    linkedPage: 'montagem-pcs',
    linkedLabel: 'Abrir Montagem de PCs',
  },
  'Importação e Exportação': {
    summary: 'Acompanhamento de encomendas internacionais, fornecedores e mercadorias.',
    tools: ['Ordens de compra', 'Rastreio de remessas', 'Desalfandegamento', 'Logística'],
    linkedPage: 'importacao-exportacao',
    linkedLabel: 'Abrir Importação & Exportação',
  },
  Loja: {
    summary: 'Gestão de produtos, atendimento comercial, vendas e encomendas da loja.',
    tools: ['Catálogo de produtos', 'Encomendas de clientes', 'Apoio pré-venda', 'Expedição'],
    linkedPage: 'loja',
    linkedLabel: 'Abrir Loja',
  },
  Marketing: {
    summary: 'Planeamento de campanhas comerciais, conteúdos digitais e redes sociais.',
    tools: ['Campanhas mensais', 'Calendário de conteúdos', 'Redes sociais', 'Material institucional'],
    linkedPage: 'portfolio',
    linkedLabel: 'Ver Portfólio & Marca',
  },
  Administração: {
    summary: 'Gestão documental, expediente interno e tarefas administrativas da sede.',
    tools: ['Documentos institucionais', 'Expediente diário', 'Apoio à Direcção', 'Arquivo'],
    linkedPage: 'sobre',
    linkedLabel: 'Ver Página Institucional',
  },
  Financeiro: {
    summary: 'Registo e conferência de operações financeiras autorizadas pela Direcção.',
    tools: ['Conciliação de pagamentos', 'Faturação e recibos', 'Contas a receber/pagar', 'Apoio salarial'],
  },
};

export interface EmployeeFunctionPreset {
  id: string;
  label: string;
  department: DepartmentName;
  defaultRoleTitle: string;
  summary: string;
  defaultResponsibilities: string;
  targetPage: string;
  targetLabel: string;
  defaults: {
    canManageMarketing: boolean;
    canManageStore: boolean;
    canManageWorkshop: boolean;
    canApproveQuotes: boolean;
    canManageFinance: boolean;
  };
}

export const EMPLOYEE_FUNCTION_PRESETS: EmployeeFunctionPreset[] = [
  {
    id: 'imagem-publicidade',
    label: 'Imagem e Publicidade',
    department: 'Marketing',
    defaultRoleTitle: 'Gestor de Imagem e Publicidade',
    summary: 'Criação de campanhas, panfletos, gestão de destaques, imagem institucional e redes sociais.',
    defaultResponsibilities: 'Produzir artes e campanhas publicitárias, gerir destaques do site e promover serviços e produtos HD Computer.',
    targetPage: 'destaques',
    targetLabel: 'Executar Destaques & Publicidade',
    defaults: {
      canManageMarketing: true,
      canManageStore: false,
      canManageWorkshop: false,
      canApproveQuotes: false,
      canManageFinance: false,
    },
  },
  {
    id: 'vendas-loja',
    label: 'Vendas e Atendimento Comercial',
    department: 'Loja',
    defaultRoleTitle: 'Consultor de Vendas & Loja',
    summary: 'Gestão de loja online e física, stock, atendimento ao cliente, cotações e encomendas.',
    defaultResponsibilities: 'Registar vendas, controlar encomendas e stock da loja (novos e usados) e apoiar clientes na compra.',
    targetPage: 'loja',
    targetLabel: 'Executar Vendas & Loja',
    defaults: {
      canManageMarketing: false,
      canManageStore: true,
      canManageWorkshop: false,
      canApproveQuotes: true,
      canManageFinance: false,
    },
  },
  {
    id: 'tecnico-oficina',
    label: 'Técnico de Oficina e Hardware',
    department: 'Oficina',
    defaultRoleTitle: 'Técnico de Oficina e Reparação',
    summary: 'Diagnóstico de bancada, reparação de portáteis e desktops, peças e testes de qualidade.',
    defaultResponsibilities: 'Executar diagnósticos técnicos, reparações de hardware/software, controlo de peças e ordens de serviço da oficina.',
    targetPage: 'oficina-reparacao',
    targetLabel: 'Executar Oficina Técnica',
    defaults: {
      canManageMarketing: false,
      canManageStore: false,
      canManageWorkshop: true,
      canApproveQuotes: true,
      canManageFinance: false,
    },
  },
  {
    id: 'tecnico-servicos-ti',
    label: 'Técnico de Serviços Informáticos e Redes',
    department: 'Serviços Informáticos',
    defaultRoleTitle: 'Técnico de Redes e Suporte TI',
    summary: 'Redes estruturadas, servidores, CCTV, suporte técnico presencial e atendimento de ordens TI.',
    defaultResponsibilities: 'Executar instalações de redes e servidores, responder a documentos/anexos de clientes e prestar assistência técnica.',
    targetPage: 'servicos-informaticos',
    targetLabel: 'Executar Serviços Informáticos',
    defaults: {
      canManageMarketing: false,
      canManageStore: false,
      canManageWorkshop: true,
      canApproveQuotes: true,
      canManageFinance: false,
    },
  },
  {
    id: 'montagem-pcs',
    label: 'Técnico de Montagem de PCs',
    department: 'Montagem de PCs',
    defaultRoleTitle: 'Especialista em Montagem de PCs',
    summary: 'Configuração de PCs à medida, estações de trabalho, upgrades e compatibilidade de componentes.',
    defaultResponsibilities: 'Aprovar configurações de PCs personalizados, montar equipamentos e efectuar testes de desempenho.',
    targetPage: 'montagem-pcs',
    targetLabel: 'Executar Montagem de PCs',
    defaults: {
      canManageMarketing: false,
      canManageStore: true,
      canManageWorkshop: true,
      canApproveQuotes: true,
      canManageFinance: false,
    },
  },
  {
    id: 'consultor-ti',
    label: 'Consultor de TI e Segurança',
    department: 'Consultoria TI',
    defaultRoleTitle: 'Consultor de TI e Auditoria',
    summary: 'Análise estratégica, cibersegurança, cloud computing, auditoria informática e propostas.',
    defaultResponsibilities: 'Analisar pedidos de consultoria TI, emitir pareceres técnicos e responder aos clientes.',
    targetPage: 'consultoria-ti',
    targetLabel: 'Executar Consultoria TI',
    defaults: {
      canManageMarketing: false,
      canManageStore: false,
      canManageWorkshop: false,
      canApproveQuotes: true,
      canManageFinance: false,
    },
  },
  {
    id: 'projetos-web',
    label: 'Programador / Projectos Web',
    department: 'Projetos Web',
    defaultRoleTitle: 'Desenvolvedor Web & Sistemas',
    summary: 'Desenvolvimento de plataformas web, SIGEP, Moçambola, lojas online e sistemas escolares.',
    defaultResponsibilities: 'Desenvolver e manter portais web institucionais, sistemas à medida e acompanhar feedbacks técnicos.',
    targetPage: 'projetos-web',
    targetLabel: 'Executar Projectos Web',
    defaults: {
      canManageMarketing: false,
      canManageStore: false,
      canManageWorkshop: false,
      canApproveQuotes: false,
      canManageFinance: false,
    },
  },
  {
    id: 'importacao-exportacao',
    label: 'Gestor de Importação e Exportação',
    department: 'Importação e Exportação',
    defaultRoleTitle: 'Gestor de Importação & Logística',
    summary: 'Cotações internacionais, aprovisionamento técnico, desembaraço e entregas empresariais.',
    defaultResponsibilities: 'Coordenar importações de equipamentos TI, encomendas especiais e entregas.',
    targetPage: 'importacao-exportacao',
    targetLabel: 'Executar Importação & Exportação',
    defaults: {
      canManageMarketing: false,
      canManageStore: true,
      canManageWorkshop: false,
      canApproveQuotes: true,
      canManageFinance: false,
    },
  },
  {
    id: 'administracao-rh',
    label: 'Administração e Recursos Humanos',
    department: 'Administração',
    defaultRoleTitle: 'Assistente Administrativo & RH',
    summary: 'Coordenação interna, assiduidade, férias, atendimento institucional e expediente.',
    defaultResponsibilities: 'Gerir atendimento geral, documentação de colaboradores, assiduidade e tarefas administrativas.',
    targetPage: 'painel-director',
    targetLabel: 'Executar Gestão & RH',
    defaults: {
      canManageMarketing: true,
      canManageStore: true,
      canManageWorkshop: false,
      canApproveQuotes: true,
      canManageFinance: false,
    },
  },
  {
    id: 'financeiro',
    label: 'Gestor Financeiro e Facturação',
    department: 'Financeiro',
    defaultRoleTitle: 'Técnico Financeiro e Contabilidade',
    summary: 'Controlo de receitas, despesas, recibos salariais, pagamentos de serviços e contas a receber.',
    defaultResponsibilities: 'Registar pagamentos, emitir recibos, acompanhar orçamentos aprovados e conciliação financeira.',
    targetPage: 'painel-director',
    targetLabel: 'Executar Módulo Financeiro',
    defaults: {
      canManageMarketing: false,
      canManageStore: true,
      canManageWorkshop: false,
      canApproveQuotes: true,
      canManageFinance: true,
    },
  },
];

export interface EmployeeRecord {
  employeeId: string;
  authUid: string;
  fullName: string;
  email: string;
  phone: string;
  documentNumber: string;
  hireDate: string;
  address: string;
  emergencyContact: string;
  functionArea: string;
  roleTitle: string;
  department: DepartmentName;
  shiftSchedule: string;
  baseSalary: number;
  benefits: string;
  contractType: ContractType;
  contractEndDate: string;
  status: EmployeeStatus;
  responsibilities: string;
  canViewPayroll: boolean;
  canApproveQuotes: boolean;
  canManageFinance: boolean;
  canManageStore: boolean;
  canManageWorkshop: boolean;
  canManageMarketing: boolean;
  performanceScore: number;
  performanceNotes: string;
  promotionHistory: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface EmployeeDirectoryEntry {
  employeeId: string;
  authUid: string;
  fullName: string;
  functionArea: string;
  roleTitle: string;
  department: DepartmentName;
  status: EmployeeStatus;
  updatedAt?: Date | null;
}

export interface AttendanceRecord {
  recordId: string;
  employeeUid: string;
  employeeName: string;
  department: DepartmentName;
  dateKey: string;
  checkInTime: string;
  checkOutTime: string;
  status: AttendanceStatus;
  notes: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface LeaveRequestRecord {
  requestId: string;
  employeeUid: string;
  employeeName: string;
  department: DepartmentName;
  kind: LeaveKind;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  directorNotes: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface EmployeeTaskRecord {
  taskId: string;
  title: string;
  description: string;
  department: DepartmentName;
  assigneeUid: string;
  assigneeName: string;
  priority: TaskPriority;
  status: TaskStatus;
  progress: number;
  dueDate: string;
  attachmentNote: string;
  difficultyNote: string;
  supervisorReview: string;
  rating: number;
  createdByUid: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface InternalClientRecord {
  clientId: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  department: DepartmentName;
  assignedToUid: string;
  status: InternalClientStatus;
  lastNote: string;
  complaintSummary: string;
  quoteAmount: number;
  quoteStatus: QuoteStatus;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface InternalMessageRecord {
  messageId: string;
  kind: MessageKind;
  title: string;
  body: string;
  senderUid: string;
  senderName: string;
  recipientUid: string;
  department: string;
  meetingDate: string;
  priority: MessagePriority;
  createdAt?: Date | null;
}

export interface FinanceEntryRecord {
  entryId: string;
  kind: FinanceKind;
  category: string;
  department: DepartmentName;
  description: string;
  amount: number;
  paymentStatus: FinancePaymentStatus;
  dueDate: string;
  sensitiveApproved: boolean;
  createdByUid: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface CompanyProjectRecord {
  projectId: string;
  title: string;
  department: DepartmentName;
  managerName: string;
  managerUid: string;
  status: CompanyProjectStatus;
  budget: number;
  costSpent: number;
  progress: number;
  deadline: string;
  technicalReport: string;
  deliveryApproved: boolean;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface CompanyInventoryItemRecord {
  itemId: string;
  sku: string;
  name: string;
  category: string;
  supplier: string;
  costPrice: number;
  salePrice: number;
  discountPct: number;
  quantity: number;
  minStock: number;
  soldCount: number;
  campaignTag: string;
  updatedAt?: Date | null;
}

export interface CompanySettingRecord {
  settingId: string;
  companyName: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  schedule: string;
  institutionalNotice: string;
  partnersSummary: string;
  accessPolicyNote: string;
  lastBackupIso: string;
  updatedAt?: Date | null;
}

export interface AuditLogRecord {
  logId: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  module: string;
  details: string;
  createdAt?: Date | null;
}

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  return null;
}

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}_${Date.now().toString(36).toUpperCase()}_${rand}`.slice(0, 60);
}

function cleanStr(value: string | undefined, max: number): string {
  return (value ?? '').trim().slice(0, max);
}

function cleanNum(value: number | undefined, min = 0, max = 1000000000): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function ensureAuthUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Sessão não autenticada.');
  }
  return uid;
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentTimeLabel(): string {
  return new Date().toLocaleTimeString('pt-PT', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function sortByDateDesc<T extends { createdAt?: Date | null; updatedAt?: Date | null }>(
  rows: T[]
): T[] {
  return [...rows].sort((a, b) => {
    const ta = (a.createdAt ?? a.updatedAt)?.getTime() ?? 0;
    const tb = (b.createdAt ?? b.updatedAt)?.getTime() ?? 0;
    return tb - ta;
  });
}

function mapEmployee(data: Record<string, unknown>, id: string): EmployeeRecord {
  const roleTitle = String(data.roleTitle ?? '');
  return {
    employeeId: String(data.employeeId ?? id),
    authUid: String(data.authUid ?? ''),
    fullName: String(data.fullName ?? ''),
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    documentNumber: String(data.documentNumber ?? ''),
    hireDate: String(data.hireDate ?? ''),
    address: String(data.address ?? ''),
    emergencyContact: String(data.emergencyContact ?? ''),
    functionArea: String(data.functionArea ?? roleTitle),
    roleTitle,
    department: (DEPARTMENTS.includes(data.department as DepartmentName)
      ? data.department
      : 'Administração') as DepartmentName,
    shiftSchedule: String(data.shiftSchedule ?? ''),
    baseSalary: Number(data.baseSalary ?? 0),
    benefits: String(data.benefits ?? ''),
    contractType: (CONTRACT_TYPES.includes(data.contractType as ContractType)
      ? data.contractType
      : 'Efectivo') as ContractType,
    contractEndDate: String(data.contractEndDate ?? ''),
    status: data.status === 'Inactivo' ? 'Inactivo' : 'Activo',
    responsibilities: String(data.responsibilities ?? ''),
    canViewPayroll: Boolean(data.canViewPayroll),
    canApproveQuotes: Boolean(data.canApproveQuotes),
    canManageFinance: Boolean(data.canManageFinance),
    canManageStore: Boolean(data.canManageStore),
    canManageWorkshop: Boolean(data.canManageWorkshop),
    canManageMarketing: Boolean(data.canManageMarketing),
    performanceScore: Number(data.performanceScore ?? 0),
    performanceNotes: String(data.performanceNotes ?? ''),
    promotionHistory: String(data.promotionHistory ?? ''),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapDirectory(data: Record<string, unknown>, id: string): EmployeeDirectoryEntry {
  const roleTitle = String(data.roleTitle ?? '');
  return {
    employeeId: String(data.employeeId ?? id),
    authUid: String(data.authUid ?? ''),
    fullName: String(data.fullName ?? ''),
    functionArea: String(data.functionArea ?? roleTitle),
    roleTitle,
    department: (DEPARTMENTS.includes(data.department as DepartmentName)
      ? data.department
      : 'Administração') as DepartmentName,
    status: data.status === 'Inactivo' ? 'Inactivo' : 'Activo',
    updatedAt: toDate(data.updatedAt),
  };
}

function mapAttendance(data: Record<string, unknown>, id: string): AttendanceRecord {
  return {
    recordId: String(data.recordId ?? id),
    employeeUid: String(data.employeeUid ?? ''),
    employeeName: String(data.employeeName ?? ''),
    department: (DEPARTMENTS.includes(data.department as DepartmentName)
      ? data.department
      : 'Administração') as DepartmentName,
    dateKey: String(data.dateKey ?? ''),
    checkInTime: String(data.checkInTime ?? ''),
    checkOutTime: String(data.checkOutTime ?? ''),
    status: (ATTENDANCE_STATUS_OPTIONS.includes(data.status as AttendanceStatus)
      ? data.status
      : 'Presente') as AttendanceStatus,
    notes: String(data.notes ?? ''),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapLeave(data: Record<string, unknown>, id: string): LeaveRequestRecord {
  return {
    requestId: String(data.requestId ?? id),
    employeeUid: String(data.employeeUid ?? ''),
    employeeName: String(data.employeeName ?? ''),
    department: (DEPARTMENTS.includes(data.department as DepartmentName)
      ? data.department
      : 'Administração') as DepartmentName,
    kind: (LEAVE_KIND_OPTIONS.includes(data.kind as LeaveKind)
      ? data.kind
      : 'Férias') as LeaveKind,
    startDate: String(data.startDate ?? ''),
    endDate: String(data.endDate ?? ''),
    reason: String(data.reason ?? ''),
    status: (LEAVE_STATUS_OPTIONS.includes(data.status as LeaveStatus)
      ? data.status
      : 'Pendente') as LeaveStatus,
    directorNotes: String(data.directorNotes ?? ''),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapTask(data: Record<string, unknown>, id: string): EmployeeTaskRecord {
  return {
    taskId: String(data.taskId ?? id),
    title: String(data.title ?? ''),
    description: String(data.description ?? ''),
    department: (DEPARTMENTS.includes(data.department as DepartmentName)
      ? data.department
      : 'Administração') as DepartmentName,
    assigneeUid: String(data.assigneeUid ?? ''),
    assigneeName: String(data.assigneeName ?? ''),
    priority: (TASK_PRIORITY_OPTIONS.includes(data.priority as TaskPriority)
      ? data.priority
      : 'Normal') as TaskPriority,
    status: (TASK_STATUS_OPTIONS.includes(data.status as TaskStatus)
      ? data.status
      : 'Pendente') as TaskStatus,
    progress: Number(data.progress ?? 0),
    dueDate: String(data.dueDate ?? ''),
    attachmentNote: String(data.attachmentNote ?? ''),
    difficultyNote: String(data.difficultyNote ?? ''),
    supervisorReview: String(data.supervisorReview ?? ''),
    rating: Number(data.rating ?? 0),
    createdByUid: String(data.createdByUid ?? ''),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapClient(data: Record<string, unknown>, id: string): InternalClientRecord {
  return {
    clientId: String(data.clientId ?? id),
    name: String(data.name ?? ''),
    company: String(data.company ?? ''),
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    department: (DEPARTMENTS.includes(data.department as DepartmentName)
      ? data.department
      : 'Loja') as DepartmentName,
    assignedToUid: String(data.assignedToUid ?? ''),
    status: (INTERNAL_CLIENT_STATUS_OPTIONS.includes(data.status as InternalClientStatus)
      ? data.status
      : 'Activo') as InternalClientStatus,
    lastNote: String(data.lastNote ?? ''),
    complaintSummary: String(data.complaintSummary ?? ''),
    quoteAmount: Number(data.quoteAmount ?? 0),
    quoteStatus: (QUOTE_STATUS_OPTIONS.includes(data.quoteStatus as QuoteStatus)
      ? data.quoteStatus
      : 'Nenhum') as QuoteStatus,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapMessage(data: Record<string, unknown>, id: string): InternalMessageRecord {
  return {
    messageId: String(data.messageId ?? id),
    kind: (MESSAGE_KIND_OPTIONS.includes(data.kind as MessageKind)
      ? data.kind
      : 'mensagem') as MessageKind,
    title: String(data.title ?? ''),
    body: String(data.body ?? ''),
    senderUid: String(data.senderUid ?? ''),
    senderName: String(data.senderName ?? ''),
    recipientUid: String(data.recipientUid ?? 'all'),
    department: String(data.department ?? ''),
    meetingDate: String(data.meetingDate ?? ''),
    priority: (MESSAGE_PRIORITY_OPTIONS.includes(data.priority as MessagePriority)
      ? data.priority
      : 'Normal') as MessagePriority,
    createdAt: toDate(data.createdAt),
  };
}

function mapFinance(data: Record<string, unknown>, id: string): FinanceEntryRecord {
  return {
    entryId: String(data.entryId ?? id),
    kind: (FINANCE_KIND_OPTIONS.includes(data.kind as FinanceKind)
      ? data.kind
      : 'receita') as FinanceKind,
    category: String(data.category ?? ''),
    department: (DEPARTMENTS.includes(data.department as DepartmentName)
      ? data.department
      : 'Financeiro') as DepartmentName,
    description: String(data.description ?? ''),
    amount: Number(data.amount ?? 0),
    paymentStatus: (FINANCE_PAYMENT_STATUS_OPTIONS.includes(
      data.paymentStatus as FinancePaymentStatus
    )
      ? data.paymentStatus
      : 'Pendente') as FinancePaymentStatus,
    dueDate: String(data.dueDate ?? ''),
    sensitiveApproved: Boolean(data.sensitiveApproved),
    createdByUid: String(data.createdByUid ?? ''),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapProject(data: Record<string, unknown>, id: string): CompanyProjectRecord {
  return {
    projectId: String(data.projectId ?? id),
    title: String(data.title ?? ''),
    department: (DEPARTMENTS.includes(data.department as DepartmentName)
      ? data.department
      : 'Projetos Web') as DepartmentName,
    managerName: String(data.managerName ?? ''),
    managerUid: String(data.managerUid ?? ''),
    status: (PROJECT_STATUS_OPTIONS.includes(data.status as CompanyProjectStatus)
      ? data.status
      : 'Planeamento') as CompanyProjectStatus,
    budget: Number(data.budget ?? 0),
    costSpent: Number(data.costSpent ?? 0),
    progress: Number(data.progress ?? 0),
    deadline: String(data.deadline ?? ''),
    technicalReport: String(data.technicalReport ?? ''),
    deliveryApproved: Boolean(data.deliveryApproved),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapInventory(data: Record<string, unknown>, id: string): CompanyInventoryItemRecord {
  return {
    itemId: String(data.itemId ?? id),
    sku: String(data.sku ?? ''),
    name: String(data.name ?? ''),
    category: String(data.category ?? ''),
    supplier: String(data.supplier ?? ''),
    costPrice: Number(data.costPrice ?? 0),
    salePrice: Number(data.salePrice ?? 0),
    discountPct: Number(data.discountPct ?? 0),
    quantity: Number(data.quantity ?? 0),
    minStock: Number(data.minStock ?? 0),
    soldCount: Number(data.soldCount ?? 0),
    campaignTag: String(data.campaignTag ?? ''),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapAuditLog(data: Record<string, unknown>, id: string): AuditLogRecord {
  return {
    logId: String(data.logId ?? id),
    actorUid: String(data.actorUid ?? ''),
    actorEmail: String(data.actorEmail ?? ''),
    action: String(data.action ?? ''),
    module: String(data.module ?? ''),
    details: String(data.details ?? ''),
    createdAt: toDate(data.createdAt),
  };
}

// =====================================================================
// AUDITORIA (não bloqueante para o utilizador em caso de erro secundário)
// =====================================================================
export async function logAuditEvent(
  action: string,
  module: string,
  details: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const logId = makeId('AUD');
  try {
    await setDoc(doc(db, 'auditLogs', logId), {
      logId,
      actorUid: user.uid,
      actorEmail: cleanStr(user.email ?? '', 160),
      action: cleanStr(action, 120) || 'Operação',
      module: cleanStr(module, 60) || 'Sistema',
      details: cleanStr(details, 600),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Registo de auditoria não deve bloquear o fluxo principal já validado
  }
}

export async function listAuditLogsAdmin(): Promise<AuditLogRecord[]> {
  ensureAuthUid();
  try {
    const q = query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapAuditLog(d.data(), d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'auditLogs');
  }
}

// =====================================================================
// FUNCIONÁRIOS & DIRECTÓRIO
// =====================================================================
export async function getMyEmployeeProfile(): Promise<EmployeeRecord | null> {
  const uid = ensureAuthUid();
  try {
    const q = query(
      collection(db, 'employees'),
      where('authUid', '==', uid),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return mapEmployee(d.data(), d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'employees');
  }
}

export async function updateMyEmployeePhone(
  employeeId: string,
  phone: string
): Promise<void> {
  ensureAuthUid();
  const cleanPhone = cleanStr(phone, 40);
  try {
    await updateDoc(doc(db, 'employees', employeeId), {
      phone: cleanPhone,
      updatedAt: serverTimestamp(),
    });
    void logAuditEvent('Actualização de telefone', 'Perfil', `Funcionário ${employeeId} actualizou contacto.`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `employees/${employeeId}`);
  }
}

export async function listEmployeesAdmin(): Promise<EmployeeRecord[]> {
  ensureAuthUid();
  try {
    const q = query(collection(db, 'employees'), orderBy('createdAt', 'desc'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapEmployee(d.data(), d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'employees');
  }
}

export async function listEmployeeDirectory(isAdminUser: boolean): Promise<EmployeeDirectoryEntry[]> {
  ensureAuthUid();
  try {
    const q = isAdminUser
      ? query(collection(db, 'employeeDirectory'), limit(150))
      : query(
          collection(db, 'employeeDirectory'),
          where('status', '==', 'Activo'),
          limit(150)
        );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDirectory(d.data(), d.id))
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'employeeDirectory');
  }
}

export interface SaveEmployeeInput {
  employeeId?: string;
  authUid: string;
  fullName: string;
  email: string;
  phone: string;
  documentNumber?: string;
  hireDate?: string;
  address?: string;
  emergencyContact?: string;
  functionArea?: string;
  roleTitle: string;
  department: DepartmentName;
  shiftSchedule: string;
  baseSalary: number;
  benefits: string;
  contractType: ContractType;
  contractEndDate: string;
  status: EmployeeStatus;
  responsibilities: string;
  canViewPayroll: boolean;
  canApproveQuotes: boolean;
  canManageFinance: boolean;
  canManageStore?: boolean;
  canManageWorkshop?: boolean;
  canManageMarketing?: boolean;
  performanceScore: number;
  performanceNotes: string;
  promotionHistory: string;
}

export async function saveEmployeeAdmin(
  input: SaveEmployeeInput,
  existing?: EmployeeRecord | null
): Promise<string> {
  ensureAuthUid();
  const employeeId =
    existing?.employeeId ??
    (input.employeeId && /^[a-zA-Z0-9_\-]{3,128}$/.test(input.employeeId.trim())
      ? input.employeeId.trim()
      : makeId('EMP'));
  const now = serverTimestamp();

  const fullName = cleanStr(input.fullName, 120);
  const email = cleanStr(input.email, 160);
  const roleTitle = cleanStr(input.roleTitle, 100);
  const functionArea = cleanStr(input.functionArea || roleTitle, 100);
  if (fullName.length < 2) throw new Error('Nome do funcionário deve ter pelo menos 2 caracteres.');
  if (email.length < 5) throw new Error('Introduza um e-mail válido.');
  if (roleTitle.length < 2) throw new Error('Informe o cargo do funcionário.');

  const batch = writeBatch(db);
  const empRef = doc(db, 'employees', employeeId);
  const dirRef = doc(db, 'employeeDirectory', employeeId);

  const payload = {
    employeeId,
    authUid: cleanStr(input.authUid, 128),
    fullName,
    email,
    phone: cleanStr(input.phone, 40),
    documentNumber: cleanStr(input.documentNumber ?? '', 60),
    hireDate: cleanStr(input.hireDate ?? '', 20),
    address: cleanStr(input.address ?? '', 200),
    emergencyContact: cleanStr(input.emergencyContact ?? '', 120),
    functionArea,
    roleTitle,
    department: input.department,
    shiftSchedule: cleanStr(input.shiftSchedule, 120),
    baseSalary: cleanNum(input.baseSalary, 0, 100000000),
    benefits: cleanStr(input.benefits, 300),
    contractType: input.contractType,
    contractEndDate: cleanStr(input.contractEndDate, 20),
    status: input.status,
    responsibilities: cleanStr(input.responsibilities, 1000),
    canViewPayroll: Boolean(input.canViewPayroll),
    canApproveQuotes: Boolean(input.canApproveQuotes),
    canManageFinance: Boolean(input.canManageFinance),
    canManageStore: Boolean(input.canManageStore),
    canManageWorkshop: Boolean(input.canManageWorkshop),
    canManageMarketing: Boolean(input.canManageMarketing),
    performanceScore: cleanNum(input.performanceScore, 0, 5),
    performanceNotes: cleanStr(input.performanceNotes, 1000),
    promotionHistory: cleanStr(input.promotionHistory, 1000),
    updatedAt: now,
  };

  if (existing) {
    batch.update(empRef, payload);
  } else {
    batch.set(empRef, { ...payload, createdAt: now });
  }

  batch.set(dirRef, {
    employeeId,
    authUid: cleanStr(input.authUid, 128),
    fullName,
    functionArea,
    roleTitle,
    department: input.department,
    status: input.status,
    updatedAt: now,
  });

  try {
    await batch.commit();
    void logAuditEvent(
      existing ? 'Edição de funcionário' : 'Cadastro de funcionário',
      'Funcionários',
      `${fullName} (${input.department} · ${input.status})`
    );
    return employeeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `employees/${employeeId}`);
  }
}

export async function deleteEmployeeAdmin(employeeId: string, fullName: string): Promise<void> {
  ensureAuthUid();
  const batch = writeBatch(db);
  batch.delete(doc(db, 'employees', employeeId));
  batch.delete(doc(db, 'employeeDirectory', employeeId));
  try {
    await batch.commit();
    void logAuditEvent('Remoção de funcionário', 'Funcionários', `Registo removido: ${fullName}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `employees/${employeeId}`);
  }
}

// =====================================================================
// ASSIDUIDADE
// =====================================================================
export async function listMyAttendance(): Promise<AttendanceRecord[]> {
  const uid = ensureAuthUid();
  try {
    const q = query(
      collection(db, 'attendanceRecords'),
      where('employeeUid', '==', uid),
      limit(60)
    );
    const snap = await getDocs(q);
    return sortByDateDesc(snap.docs.map((d) => mapAttendance(d.data(), d.id)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'attendanceRecords');
  }
}

export async function listAllAttendanceAdmin(): Promise<AttendanceRecord[]> {
  ensureAuthUid();
  try {
    const q = query(
      collection(db, 'attendanceRecords'),
      orderBy('createdAt', 'desc'),
      limit(150)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapAttendance(d.data(), d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'attendanceRecords');
  }
}

export async function clockInToday(
  employeeName: string,
  department: DepartmentName,
  notes = ''
): Promise<string> {
  const uid = ensureAuthUid();
  const dateKey = getTodayDateKey();
  const recordId = `ATT_${uid.slice(0, 12)}_${dateKey}`.replace(/[^a-zA-Z0-9_\-]/g, '');
  const now = serverTimestamp();

  const existingRef = doc(db, 'attendanceRecords', recordId);
  try {
    const existingSnap = await getDoc(existingRef);
    if (existingSnap.exists()) {
      throw new Error('Já registou a entrada de hoje.');
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('Já registou')) throw err;
  }

  const timeLabel = getCurrentTimeLabel();
  const nowHour = new Date().getHours();
  const status: AttendanceStatus = nowHour >= 9 ? 'Atraso' : 'Presente';

  try {
    await setDoc(existingRef, {
      recordId,
      employeeUid: uid,
      employeeName: cleanStr(employeeName, 120) || 'Funcionário',
      department,
      dateKey,
      checkInTime: timeLabel,
      checkOutTime: '',
      status,
      notes: cleanStr(notes, 400),
      createdAt: now,
      updatedAt: now,
    });
    void logAuditEvent('Registo de entrada', 'Assiduidade', `${employeeName} · ${dateKey} ${timeLabel}`);
    return recordId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `attendanceRecords/${recordId}`);
  }
}

export async function clockOutRecord(recordId: string, notes?: string): Promise<void> {
  ensureAuthUid();
  const timeLabel = getCurrentTimeLabel();
  try {
    await updateDoc(doc(db, 'attendanceRecords', recordId), {
      checkOutTime: timeLabel,
      status: 'Concluído',
      ...(notes !== undefined ? { notes: cleanStr(notes, 400) } : {}),
      updatedAt: serverTimestamp(),
    });
    void logAuditEvent('Registo de saída', 'Assiduidade', `${recordId} · Saída ${timeLabel}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `attendanceRecords/${recordId}`);
  }
}

// =====================================================================
// FÉRIAS, DISPENSAS & JUSTIFICAÇÕES
// =====================================================================
export async function listMyLeaveRequests(): Promise<LeaveRequestRecord[]> {
  const uid = ensureAuthUid();
  try {
    const q = query(
      collection(db, 'leaveRequests'),
      where('employeeUid', '==', uid),
      limit(60)
    );
    const snap = await getDocs(q);
    return sortByDateDesc(snap.docs.map((d) => mapLeave(d.data(), d.id)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'leaveRequests');
  }
}

export async function listAllLeaveRequestsAdmin(): Promise<LeaveRequestRecord[]> {
  ensureAuthUid();
  try {
    const q = query(
      collection(db, 'leaveRequests'),
      orderBy('createdAt', 'desc'),
      limit(120)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapLeave(d.data(), d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'leaveRequests');
  }
}

export async function submitLeaveRequest(input: {
  employeeName: string;
  department: DepartmentName;
  kind: LeaveKind;
  startDate: string;
  endDate: string;
  reason: string;
}): Promise<string> {
  const uid = ensureAuthUid();
  const reason = cleanStr(input.reason, 1000);
  if (reason.length < 5) throw new Error('Descreva o motivo com pelo menos 5 caracteres.');
  const requestId = makeId('LVE');
  const now = serverTimestamp();

  try {
    await setDoc(doc(db, 'leaveRequests', requestId), {
      requestId,
      employeeUid: uid,
      employeeName: cleanStr(input.employeeName, 120) || 'Funcionário',
      department: input.department,
      kind: input.kind,
      startDate: cleanStr(input.startDate, 20),
      endDate: cleanStr(input.endDate, 20),
      reason,
      status: 'Pendente',
      directorNotes: '',
      createdAt: now,
      updatedAt: now,
    });
    void logAuditEvent('Pedido submetido', 'Férias/Dispensas', `${input.kind} (${input.startDate} a ${input.endDate})`);
    return requestId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `leaveRequests/${requestId}`);
  }
}

export async function reviewLeaveRequestAdmin(
  requestId: string,
  status: LeaveStatus,
  directorNotes: string
): Promise<void> {
  ensureAuthUid();
  try {
    await updateDoc(doc(db, 'leaveRequests', requestId), {
      status,
      directorNotes: cleanStr(directorNotes, 500),
      updatedAt: serverTimestamp(),
    });
    void logAuditEvent('Decisão de ausência', 'Férias/Dispensas', `${requestId} → ${status}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `leaveRequests/${requestId}`);
  }
}

// =====================================================================
// TAREFAS
// =====================================================================
export async function listMyTasks(): Promise<EmployeeTaskRecord[]> {
  const uid = ensureAuthUid();
  try {
    const q = query(
      collection(db, 'employeeTasks'),
      where('assigneeUid', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return sortByDateDesc(snap.docs.map((d) => mapTask(d.data(), d.id)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'employeeTasks');
  }
}

export async function listAllTasksAdmin(): Promise<EmployeeTaskRecord[]> {
  ensureAuthUid();
  try {
    const q = query(
      collection(db, 'employeeTasks'),
      orderBy('createdAt', 'desc'),
      limit(150)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapTask(d.data(), d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'employeeTasks');
  }
}

export async function saveTaskAdmin(
  input: {
    taskId?: string;
    title: string;
    description: string;
    department: DepartmentName;
    assigneeUid: string;
    assigneeName: string;
    priority: TaskPriority;
    status: TaskStatus;
    progress: number;
    dueDate: string;
    attachmentNote: string;
    difficultyNote: string;
    supervisorReview: string;
    rating: number;
  },
  existing?: EmployeeTaskRecord | null
): Promise<string> {
  const uid = ensureAuthUid();
  const title = cleanStr(input.title, 160);
  const assigneeName = cleanStr(input.assigneeName, 120);
  const assigneeUid = cleanStr(input.assigneeUid, 128);
  if (title.length < 3) throw new Error('O título da tarefa deve ter pelo menos 3 caracteres.');
  if (assigneeName.length < 2) throw new Error('Informe o responsável pela tarefa.');
  if (!assigneeUid) throw new Error('Informe o UID ou identificador do funcionário.');

  const taskId = existing?.taskId ?? makeId('TSK');
  const now = serverTimestamp();

  const payload = {
    taskId,
    title,
    description: cleanStr(input.description, 1500),
    department: input.department,
    assigneeUid,
    assigneeName,
    priority: input.priority,
    status: input.status,
    progress: cleanNum(input.progress, 0, 100),
    dueDate: cleanStr(input.dueDate, 20),
    attachmentNote: cleanStr(input.attachmentNote, 500),
    difficultyNote: cleanStr(input.difficultyNote, 800),
    supervisorReview: cleanStr(input.supervisorReview, 800),
    rating: cleanNum(input.rating, 0, 5),
    createdByUid: existing?.createdByUid ?? uid,
    updatedAt: now,
  };

  try {
    if (existing) {
      await updateDoc(doc(db, 'employeeTasks', taskId), payload);
    } else {
      await setDoc(doc(db, 'employeeTasks', taskId), { ...payload, createdAt: now });
    }
    void logAuditEvent(
      existing ? 'Actualização de tarefa' : 'Nova tarefa atribuída',
      'Tarefas',
      `${title} → ${assigneeName}`
    );
    return taskId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `employeeTasks/${taskId}`);
  }
}

export async function updateMyTaskProgress(
  taskId: string,
  updates: {
    status: TaskStatus;
    progress: number;
    attachmentNote: string;
    difficultyNote: string;
  }
): Promise<void> {
  ensureAuthUid();
  try {
    await updateDoc(doc(db, 'employeeTasks', taskId), {
      status: updates.status,
      progress: cleanNum(updates.progress, 0, 100),
      attachmentNote: cleanStr(updates.attachmentNote, 500),
      difficultyNote: cleanStr(updates.difficultyNote, 800),
      updatedAt: serverTimestamp(),
    });
    void logAuditEvent('Progresso de tarefa', 'Tarefas', `${taskId} · ${updates.status} (${updates.progress}%)`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `employeeTasks/${taskId}`);
  }
}

export async function deleteTaskAdmin(taskId: string): Promise<void> {
  ensureAuthUid();
  try {
    await deleteDoc(doc(db, 'employeeTasks', taskId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `employeeTasks/${taskId}`);
  }
}

// =====================================================================
// CLIENTES INTERNOS
// =====================================================================
export async function listMyClients(): Promise<InternalClientRecord[]> {
  const uid = ensureAuthUid();
  try {
    const q = query(
      collection(db, 'internalClients'),
      where('assignedToUid', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return sortByDateDesc(snap.docs.map((d) => mapClient(d.data(), d.id)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'internalClients');
  }
}

export async function listAllClientsAdmin(): Promise<InternalClientRecord[]> {
  ensureAuthUid();
  try {
    const q = query(
      collection(db, 'internalClients'),
      orderBy('createdAt', 'desc'),
      limit(150)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapClient(d.data(), d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'internalClients');
  }
}

export async function saveInternalClient(input: {
  name: string;
  company: string;
  email: string;
  phone: string;
  department: DepartmentName;
  assignedToUid?: string;
  status: InternalClientStatus;
  lastNote: string;
  complaintSummary: string;
  quoteAmount: number;
  quoteStatus: QuoteStatus;
}): Promise<string> {
  const uid = ensureAuthUid();
  const name = cleanStr(input.name, 120);
  if (name.length < 2) throw new Error('O nome do cliente deve ter pelo menos 2 caracteres.');
  const clientId = makeId('CLI');
  const now = serverTimestamp();

  try {
    await setDoc(doc(db, 'internalClients', clientId), {
      clientId,
      name,
      company: cleanStr(input.company, 120),
      email: cleanStr(input.email, 160),
      phone: cleanStr(input.phone, 40),
      department: input.department,
      assignedToUid: cleanStr(input.assignedToUid || uid, 128),
      status: input.status,
      lastNote: cleanStr(input.lastNote, 1000),
      complaintSummary: cleanStr(input.complaintSummary, 800),
      quoteAmount: cleanNum(input.quoteAmount, 0, 100000000),
      quoteStatus: input.quoteStatus,
      createdAt: now,
      updatedAt: now,
    });
    void logAuditEvent('Novo cliente interno', 'Clientes', `${name} (${input.department})`);
    return clientId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `internalClients/${clientId}`);
  }
}

export async function updateInternalClient(
  clientId: string,
  updates: {
    status: InternalClientStatus;
    lastNote: string;
    complaintSummary: string;
    quoteAmount: number;
    quoteStatus: QuoteStatus;
  }
): Promise<void> {
  ensureAuthUid();
  try {
    await updateDoc(doc(db, 'internalClients', clientId), {
      status: updates.status,
      lastNote: cleanStr(updates.lastNote, 1000),
      complaintSummary: cleanStr(updates.complaintSummary, 800),
      quoteAmount: cleanNum(updates.quoteAmount, 0, 100000000),
      quoteStatus: updates.quoteStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `internalClients/${clientId}`);
  }
}

// =====================================================================
// COMUNICAÇÃO INTERNA
// =====================================================================
export async function listMyMessages(): Promise<InternalMessageRecord[]> {
  const uid = ensureAuthUid();
  try {
    const [allSnap, toMeSnap, fromMeSnap] = await Promise.all([
      getDocs(query(collection(db, 'internalMessages'), where('recipientUid', '==', 'all'), limit(50))),
      getDocs(query(collection(db, 'internalMessages'), where('recipientUid', '==', uid), limit(50))),
      getDocs(query(collection(db, 'internalMessages'), where('senderUid', '==', uid), limit(50))),
    ]);

    const merged = new Map<string, InternalMessageRecord>();
    for (const snap of [allSnap, toMeSnap, fromMeSnap]) {
      for (const d of snap.docs) {
        merged.set(d.id, mapMessage(d.data(), d.id));
      }
    }
    return sortByDateDesc(Array.from(merged.values()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'internalMessages');
  }
}

export async function listAllMessagesAdmin(): Promise<InternalMessageRecord[]> {
  ensureAuthUid();
  try {
    const q = query(
      collection(db, 'internalMessages'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapMessage(d.data(), d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'internalMessages');
  }
}

export async function sendInternalMessage(input: {
  kind: MessageKind;
  title: string;
  body: string;
  senderName: string;
  recipientUid: string;
  department: string;
  meetingDate?: string;
  priority: MessagePriority;
}): Promise<string> {
  const uid = ensureAuthUid();
  const title = cleanStr(input.title, 160);
  const body = cleanStr(input.body, 2000);
  if (title.length < 2 || body.length < 2) {
    throw new Error('Preencha o título e o conteúdo da mensagem.');
  }
  const messageId = makeId('MSG');

  try {
    await setDoc(doc(db, 'internalMessages', messageId), {
      messageId,
      kind: input.kind,
      title,
      body,
      senderUid: uid,
      senderName: cleanStr(input.senderName, 120) || 'Equipa HD Computer',
      recipientUid: cleanStr(input.recipientUid || 'all', 128),
      department: cleanStr(input.department, 60),
      meetingDate: cleanStr(input.meetingDate, 40),
      priority: input.priority,
      createdAt: serverTimestamp(),
    });
    void logAuditEvent(`Envio de ${input.kind}`, 'Comunicação', title);
    return messageId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `internalMessages/${messageId}`);
  }
}

// =====================================================================
// FINANÇAS & CONTABILIDADE (Director)
// =====================================================================
export async function listFinanceEntriesAdmin(): Promise<FinanceEntryRecord[]> {
  ensureAuthUid();
  try {
    const q = query(
      collection(db, 'financeEntries'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapFinance(d.data(), d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'financeEntries');
  }
}

export async function saveFinanceEntryAdmin(
  input: {
    kind: FinanceKind;
    category: string;
    department: DepartmentName;
    description: string;
    amount: number;
    paymentStatus: FinancePaymentStatus;
    dueDate: string;
    sensitiveApproved: boolean;
  },
  existing?: FinanceEntryRecord | null
): Promise<string> {
  const uid = ensureAuthUid();
  const category = cleanStr(input.category, 80);
  const description = cleanStr(input.description, 400);
  if (category.length < 2 || description.length < 2) {
    throw new Error('Preencha a categoria e descrição do lançamento financeiro.');
  }
  const entryId = existing?.entryId ?? makeId('FIN');
  const now = serverTimestamp();

  const payload = {
    entryId,
    kind: input.kind,
    category,
    department: input.department,
    description,
    amount: cleanNum(input.amount, 0, 1000000000),
    paymentStatus: input.paymentStatus,
    dueDate: cleanStr(input.dueDate, 20),
    sensitiveApproved: Boolean(input.sensitiveApproved),
    createdByUid: existing?.createdByUid ?? uid,
    updatedAt: now,
  };

  try {
    if (existing) {
      await updateDoc(doc(db, 'financeEntries', entryId), payload);
    } else {
      await setDoc(doc(db, 'financeEntries', entryId), { ...payload, createdAt: now });
    }
    void logAuditEvent(
      existing ? 'Edição financeira' : 'Novo lançamento financeiro',
      'Finanças',
      `${input.kind} · ${category} · ${payload.amount} MT`
    );
    return entryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `financeEntries/${entryId}`);
  }
}

export async function deleteFinanceEntryAdmin(entryId: string): Promise<void> {
  ensureAuthUid();
  try {
    await deleteDoc(doc(db, 'financeEntries', entryId));
    void logAuditEvent('Remoção financeira', 'Finanças', `Lançamento ${entryId} removido.`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `financeEntries/${entryId}`);
  }
}

// =====================================================================
// PROJECTOS EMPRESARIAIS
// =====================================================================
export async function listMyProjects(): Promise<CompanyProjectRecord[]> {
  const uid = ensureAuthUid();
  try {
    const q = query(
      collection(db, 'companyProjects'),
      where('managerUid', '==', uid),
      limit(60)
    );
    const snap = await getDocs(q);
    return sortByDateDesc(snap.docs.map((d) => mapProject(d.data(), d.id)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'companyProjects');
  }
}

export async function listCompanyProjectsAdmin(): Promise<CompanyProjectRecord[]> {
  ensureAuthUid();
  try {
    const q = query(
      collection(db, 'companyProjects'),
      orderBy('createdAt', 'desc'),
      limit(150)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapProject(d.data(), d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'companyProjects');
  }
}

export async function saveCompanyProjectAdmin(
  input: {
    title: string;
    department: DepartmentName;
    managerName: string;
    managerUid: string;
    status: CompanyProjectStatus;
    budget: number;
    costSpent: number;
    progress: number;
    deadline: string;
    technicalReport: string;
    deliveryApproved: boolean;
  },
  existing?: CompanyProjectRecord | null
): Promise<string> {
  ensureAuthUid();
  const title = cleanStr(input.title, 160);
  if (title.length < 2) throw new Error('Informe o título do projecto.');
  const projectId = existing?.projectId ?? makeId('PRJ');
  const now = serverTimestamp();

  const payload = {
    projectId,
    title,
    department: input.department,
    managerName: cleanStr(input.managerName, 120),
    managerUid: cleanStr(input.managerUid, 128),
    status: input.status,
    budget: cleanNum(input.budget, 0, 1000000000),
    costSpent: cleanNum(input.costSpent, 0, 1000000000),
    progress: cleanNum(input.progress, 0, 100),
    deadline: cleanStr(input.deadline, 20),
    technicalReport: cleanStr(input.technicalReport, 1500),
    deliveryApproved: Boolean(input.deliveryApproved),
    updatedAt: now,
  };

  try {
    if (existing) {
      await updateDoc(doc(db, 'companyProjects', projectId), payload);
    } else {
      await setDoc(doc(db, 'companyProjects', projectId), { ...payload, createdAt: now });
    }
    void logAuditEvent(
      existing ? 'Actualização de projecto' : 'Novo projecto',
      'Projectos',
      `${title} (${input.department} · ${input.status})`
    );
    return projectId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `companyProjects/${projectId}`);
  }
}

export async function deleteCompanyProjectAdmin(projectId: string): Promise<void> {
  ensureAuthUid();
  try {
    await deleteDoc(doc(db, 'companyProjects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `companyProjects/${projectId}`);
  }
}

// =====================================================================
// STOCK & COMERCIAL (Director)
// =====================================================================
export async function listCompanyInventoryAdmin(): Promise<CompanyInventoryItemRecord[]> {
  ensureAuthUid();
  try {
    const q = query(collection(db, 'companyInventory'), limit(200));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapInventory(d.data(), d.id))
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'companyInventory');
  }
}

export async function saveCompanyInventoryItemAdmin(
  input: {
    itemId?: string;
    sku: string;
    name: string;
    category: string;
    supplier: string;
    costPrice: number;
    salePrice: number;
    discountPct: number;
    quantity: number;
    minStock: number;
    soldCount: number;
    campaignTag: string;
  },
  existing?: CompanyInventoryItemRecord | null
): Promise<string> {
  ensureAuthUid();
  const sku = cleanStr(input.sku, 40).toUpperCase();
  const name = cleanStr(input.name, 140);
  if (sku.length < 2 || name.length < 2) {
    throw new Error('Preencha o SKU e o nome do produto.');
  }
  const itemId = existing?.itemId ?? makeId('INV');

  try {
    await setDoc(doc(db, 'companyInventory', itemId), {
      itemId,
      sku,
      name,
      category: cleanStr(input.category, 80),
      supplier: cleanStr(input.supplier, 120),
      costPrice: cleanNum(input.costPrice, 0, 100000000),
      salePrice: cleanNum(input.salePrice, 0, 100000000),
      discountPct: cleanNum(input.discountPct, 0, 90),
      quantity: cleanNum(input.quantity, 0, 1000000),
      minStock: cleanNum(input.minStock, 0, 100000),
      soldCount: cleanNum(input.soldCount, 0, 10000000),
      campaignTag: cleanStr(input.campaignTag, 80),
      updatedAt: serverTimestamp(),
    });
    void logAuditEvent(
      existing ? 'Actualização de stock' : 'Novo artigo em stock',
      'Stock & Loja',
      `${sku} · ${name}`
    );
    return itemId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `companyInventory/${itemId}`);
  }
}

export async function deleteCompanyInventoryItemAdmin(itemId: string): Promise<void> {
  ensureAuthUid();
  try {
    await deleteDoc(doc(db, 'companyInventory', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `companyInventory/${itemId}`);
  }
}

export async function listStoreOrdersAdminOnce(): Promise<StoreOrderRecord[]> {
  ensureAuthUid();
  try {
    const q = query(collection(db, 'storeOrders'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        orderCode: String(data.orderCode ?? d.id),
        clientName: String(data.clientName ?? ''),
        phone: String(data.phone ?? ''),
        email: String(data.email ?? ''),
        deliveryAddress: String(data.deliveryAddress ?? ''),
        deliveryMethod: data.deliveryMethod,
        deliveryCost: Number(data.deliveryCost ?? 0),
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentStatus,
        orderStatus: data.orderStatus,
        items: Array.isArray(data.items) ? data.items : [],
        subtotal: Number(data.subtotal ?? 0),
        totalAmount: Number(data.totalAmount ?? 0),
        notes: String(data.notes ?? ''),
        adminNotes: String(data.adminNotes ?? ''),
        history: Array.isArray(data.history) ? data.history : [],
        ownerUid: String(data.ownerUid ?? ''),
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : '',
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : '',
      } as StoreOrderRecord;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'storeOrders');
  }
}

// =====================================================================
// CONFIGURAÇÕES INSTITUCIONAIS & CÓPIA DE SEGURANÇA
// =====================================================================
export async function getCompanySettings(): Promise<CompanySettingRecord | null> {
  ensureAuthUid();
  try {
    const snap = await getDoc(doc(db, 'companySettings', 'general'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      settingId: String(data.settingId ?? 'general'),
      companyName: String(data.companyName ?? 'HD Computer'),
      tagline: String(data.tagline ?? 'Tecnologia ao seu alcance'),
      email: String(data.email ?? ''),
      phone: String(data.phone ?? ''),
      address: String(data.address ?? ''),
      schedule: String(data.schedule ?? ''),
      institutionalNotice: String(data.institutionalNotice ?? ''),
      partnersSummary: String(data.partnersSummary ?? ''),
      accessPolicyNote: String(data.accessPolicyNote ?? ''),
      lastBackupIso: String(data.lastBackupIso ?? ''),
      updatedAt: toDate(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'companySettings/general');
  }
}

export async function saveCompanySettingsAdmin(
  input: Omit<CompanySettingRecord, 'settingId' | 'updatedAt'>
): Promise<void> {
  ensureAuthUid();
  try {
    await setDoc(doc(db, 'companySettings', 'general'), {
      settingId: 'general',
      companyName: cleanStr(input.companyName, 120),
      tagline: cleanStr(input.tagline, 160),
      email: cleanStr(input.email, 160),
      phone: cleanStr(input.phone, 40),
      address: cleanStr(input.address, 200),
      schedule: cleanStr(input.schedule, 120),
      institutionalNotice: cleanStr(input.institutionalNotice, 600),
      partnersSummary: cleanStr(input.partnersSummary, 800),
      accessPolicyNote: cleanStr(input.accessPolicyNote, 600),
      lastBackupIso: cleanStr(input.lastBackupIso, 40),
      updatedAt: serverTimestamp(),
    });
    void logAuditEvent('Actualização institucional', 'Configurações', 'Definições gerais actualizadas.');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'companySettings/general');
  }
}

export function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadCsvFile(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };
  const csv = [
    headers.map(escapeCell).join(';'),
    ...rows.map((r) => r.map(escapeCell).join(';')),
  ].join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
