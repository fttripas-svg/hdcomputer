import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  onAuthStateChanged,
  sendEmailVerification,
  type User,
} from 'firebase/auth';
import {
  AlertCircle,
  BarChart3,
  Building2,
  CheckCircle2,
  DollarSign,
  Download,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  Plus,
  RefreshCw,
  Send,
  Settings,
  Shield,
  ShoppingCart,
  Trash2,
  Users,
  Wrench,
} from 'lucide-react';
import {
  CONTRACT_TYPES,
  deleteCompanyInventoryItemAdmin,
  deleteCompanyProjectAdmin,
  deleteEmployeeAdmin,
  deleteFinanceEntryAdmin,
  deleteTaskAdmin,
  DEPARTMENTS,
  downloadCsvFile,
  downloadJsonFile,
  EMPLOYEE_FUNCTION_PRESETS,
  EMPLOYEE_STATUS_OPTIONS,
  FINANCE_KIND_OPTIONS,
  FINANCE_PAYMENT_STATUS_OPTIONS,
  getCompanySettings,
  getTodayDateKey,
  listAllAttendanceAdmin,
  listAllClientsAdmin,
  listAllLeaveRequestsAdmin,
  listAllMessagesAdmin,
  listAllTasksAdmin,
  listAuditLogsAdmin,
  listCompanyInventoryAdmin,
  listCompanyProjectsAdmin,
  listEmployeesAdmin,
  listFinanceEntriesAdmin,
  listStoreOrdersAdminOnce,
  PROJECT_STATUS_OPTIONS,
  reviewLeaveRequestAdmin,
  saveCompanyInventoryItemAdmin,
  saveCompanyProjectAdmin,
  saveCompanySettingsAdmin,
  saveEmployeeAdmin,
  saveFinanceEntryAdmin,
  saveTaskAdmin,
  sendInternalMessage,
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
  type AttendanceRecord,
  type AuditLogRecord,
  type CompanyInventoryItemRecord,
  type CompanyProjectRecord,
  type CompanyProjectStatus,
  type CompanySettingRecord,
  type ContractType,
  type DepartmentName,
  type EmployeeRecord,
  type EmployeeStatus,
  type EmployeeTaskRecord,
  type FinanceEntryRecord,
  type FinanceKind,
  type FinancePaymentStatus,
  type InternalClientRecord,
  type InternalMessageRecord,
  type LeaveRequestRecord,
  type LeaveStatus,
  type TaskPriority,
  type TaskStatus,
} from '../lib/companyManagementService';
import {
  checkIsAdminUser,
  listConsultancyRequestsAdmin,
  type ConsultancyRequestRecord,
} from '../lib/consultancyService';
import { IMAGES } from '../data/siteData';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  forceSignOut,
  getFirebaseAuthErrorMessage,
} from '../lib/firebase';
import {
  listServiceOrdersAdmin,
  type ServiceOrderRecord,
} from '../lib/serviceOrderService';
import type { StoreOrderRecord } from '../lib/storeOrderService';
import {
  listWorkshopOrdersStaff,
  listWorkshopPartsStaff,
  type WorkshopOrderRecord,
  type WorkshopPartRecord,
} from '../lib/workshopService';
import { PortalAuthCard } from './PortalAuthCard';
import type { PageId } from '../routes';

type DirectorSection =
  | 'resumo'
  | 'funcionarios'
  | 'departamentos'
  | 'relatorios'
  | 'financas'
  | 'stock'
  | 'vendas'
  | 'projectos'
  | 'configuracoes';

interface DirectorPortalPageProps {
  onNavigate: (page: PageId) => void;
}

const MENU_ITEMS: { id: DirectorSection; label: string; icon: typeof Users }[] = [
  { id: 'resumo', label: 'Resumo Executivo', icon: LayoutDashboard },
  { id: 'funcionarios', label: 'Funcionários', icon: Users },
  { id: 'departamentos', label: 'Departamentos', icon: Building2 },
  { id: 'relatorios', label: 'Relatórios', icon: BarChart3 },
  { id: 'financas', label: 'Finanças', icon: DollarSign },
  { id: 'stock', label: 'Stock', icon: Package },
  { id: 'vendas', label: 'Vendas', icon: ShoppingCart },
  { id: 'projectos', label: 'Projectos', icon: FolderKanban },
  { id: 'configuracoes', label: 'Configurações', icon: Settings },
];

const FINANCE_KIND_LABELS: Record<FinanceKind, string> = {
  receita: 'Receita',
  despesa: 'Despesa',
  a_receber: 'Conta a receber',
  a_pagar: 'Conta a pagar',
  salario: 'Salário / Folha',
};

function formatMT(val: number): string {
  return `${Math.round(val).toLocaleString('pt-PT')} MT`;
}

export function DirectorPortalPage({ onNavigate }: DirectorPortalPageProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeSection, setActiveSection] = useState<DirectorSection>('resumo');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [sendingVerify, setSendingVerify] = useState(false);

  // Core data collections
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequestRecord[]>([]);
  const [tasks, setTasks] = useState<EmployeeTaskRecord[]>([]);
  const [internalClients, setInternalClients] = useState<InternalClientRecord[]>([]);
  const [messages, setMessages] = useState<InternalMessageRecord[]>([]);
  const [finance, setFinance] = useState<FinanceEntryRecord[]>([]);
  const [projects, setProjects] = useState<CompanyProjectRecord[]>([]);
  const [inventory, setInventory] = useState<CompanyInventoryItemRecord[]>([]);
  const [settings, setSettings] = useState<CompanySettingRecord | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  // Existing HD Computer modules (read-only executive overview)
  const [storeOrders, setStoreOrders] = useState<StoreOrderRecord[]>([]);
  const [workshopOrders, setWorkshopOrders] = useState<WorkshopOrderRecord[]>([]);
  const [workshopParts, setWorkshopParts] = useState<WorkshopPartRecord[]>([]);
  const [consultancyReqs, setConsultancyReqs] = useState<ConsultancyRequestRecord[]>([]);
  const [serviceOrders, setServiceOrders] = useState<ServiceOrderRecord[]>([]);

  // Sub-tabs inside Funcionários & Projectos
  const [hrSubTab, setHrSubTab] = useState<'cadastro' | 'assiduidade' | 'ausencias' | 'tarefas'>('cadastro');
  const [projSubTab, setProjSubTab] = useState<'internos' | 'oficina' | 'consultoria' | 'servicos'>('internos');

  // Employee form state
  const [editingEmp, setEditingEmp] = useState<EmployeeRecord | null>(null);
  const [empAuthUid, setEmpAuthUid] = useState('');
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empDocNum, setEmpDocNum] = useState('');
  const [empHireDate, setEmpHireDate] = useState(getTodayDateKey());
  const [empAddress, setEmpAddress] = useState('');
  const [empEmergency, setEmpEmergency] = useState('');
  const [empFuncArea, setEmpFuncArea] = useState(EMPLOYEE_FUNCTION_PRESETS[0].label);
  const [empRole, setEmpRole] = useState('');
  const [empDept, setEmpDept] = useState<DepartmentName>('Consultoria TI');
  const [empSchedule, setEmpSchedule] = useState('Seg–Sex · 08:00–17:00');
  const [empSalary, setEmpSalary] = useState('0');
  const [empBenefits, setEmpBenefits] = useState('');
  const [empContract, setEmpContract] = useState<ContractType>('Efectivo');
  const [empContractEnd, setEmpContractEnd] = useState('');
  const [empStatus, setEmpStatus] = useState<EmployeeStatus>('Activo');
  const [empResp, setEmpResp] = useState('');
  const [empPayrollPerm, setEmpPayrollPerm] = useState(true);
  const [empQuotePerm, setEmpQuotePerm] = useState(false);
  const [empFinPerm, setEmpFinPerm] = useState(false);
  const [empStorePerm, setEmpStorePerm] = useState(false);
  const [empWorkshopPerm, setEmpWorkshopPerm] = useState(false);
  const [empMktPerm, setEmpMktPerm] = useState(false);
  const [empScore, setEmpScore] = useState('0');
  const [empPerfNotes, setEmpPerfNotes] = useState('');
  const [empPromoHistory, setEmpPromoHistory] = useState('');

  // Task assignment form state
  const [editingTask, setEditingTask] = useState<EmployeeTaskRecord | null>(null);
  const [tskTitle, setTskTitle] = useState('');
  const [tskDesc, setTskDesc] = useState('');
  const [tskDept, setTskDept] = useState<DepartmentName>('Consultoria TI');
  const [tskAssigneeUid, setTskAssigneeUid] = useState('');
  const [tskAssigneeName, setTskAssigneeName] = useState('');
  const [tskPriority, setTskPriority] = useState<TaskPriority>('Normal');
  const [tskStatus, setTskStatus] = useState<TaskStatus>('Pendente');
  const [tskDue, setTskDue] = useState('');
  const [tskReview, setTskReview] = useState('');
  const [tskRating, setTskRating] = useState('0');

  // Finance form state
  const [editingFin, setEditingFin] = useState<FinanceEntryRecord | null>(null);
  const [finKind, setFinKind] = useState<FinanceKind>('receita');
  const [finCategory, setFinCategory] = useState('');
  const [finDept, setFinDept] = useState<DepartmentName>('Loja');
  const [finDesc, setFinDesc] = useState('');
  const [finAmount, setFinAmount] = useState('0');
  const [finStatus, setFinStatus] = useState<FinancePaymentStatus>('Pago');
  const [finDue, setFinDue] = useState('');
  const [finApproved, setFinApproved] = useState(true);

  // Inventory form state
  const [editingInv, setEditingInv] = useState<CompanyInventoryItemRecord | null>(null);
  const [invSku, setInvSku] = useState('');
  const [invName, setInvName] = useState('');
  const [invCategory, setInvCategory] = useState('');
  const [invSupplier, setInvSupplier] = useState('');
  const [invCost, setInvCost] = useState('0');
  const [invSale, setInvSale] = useState('0');
  const [invDiscount, setInvDiscount] = useState('0');
  const [invQty, setInvQty] = useState('0');
  const [invMin, setInvMin] = useState('2');
  const [invSold, setInvSold] = useState('0');
  const [invCampaign, setInvCampaign] = useState('');

  // Project form state
  const [editingProj, setEditingProj] = useState<CompanyProjectRecord | null>(null);
  const [prjTitle, setPrjTitle] = useState('');
  const [prjDept, setPrjDept] = useState<DepartmentName>('Projetos Web');
  const [prjManagerName, setPrjManagerName] = useState('');
  const [prjManagerUid, setPrjManagerUid] = useState('');
  const [prjStatus, setPrjStatus] = useState<CompanyProjectStatus>('Planeamento');
  const [prjBudget, setPrjBudget] = useState('0');
  const [prjCost, setPrjCost] = useState('0');
  const [prjProgress, setPrjProgress] = useState('0');
  const [prjDeadline, setPrjDeadline] = useState('');
  const [prjReport, setPrjReport] = useState('');
  const [prjApproved, setPrjApproved] = useState(false);

  // Settings form state
  const [cfgName, setCfgName] = useState('HD Computer');
  const [cfgTagline, setCfgTagline] = useState('Tecnologia ao seu alcance');
  const [cfgEmail, setCfgEmail] = useState('hdcomputer@gmail.com');
  const [cfgPhone, setCfgPhone] = useState('+258 82 752 0137');
  const [cfgAddress, setCfgAddress] = useState('Rua do Hospital Rural de Songo, Cahora Bassa, Tete');
  const [cfgSchedule, setCfgSchedule] = useState('Seg–Sex · 08:00–17:30');
  const [cfgNotice, setCfgNotice] = useState('');
  const [cfgPartners, setCfgPartners] = useState('');
  const [cfgPolicy, setCfgPolicy] = useState('');

  // Director announcement state
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annPriority, setAnnPriority] = useState<'Normal' | 'Alta' | 'Urgente'>('Normal');

  const flashSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setErrorMsg('');
    window.setTimeout(() => {
      setSuccessMsg((curr) => (curr === msg ? '' : curr));
    }, 4500);
  };

  const loadExecutiveData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [
        emps,
        att,
        lvs,
        tsks,
        clis,
        msgs,
        fins,
        prjs,
        invs,
        cfg,
        logs,
        sOrders,
        wOrders,
        wParts,
        cReqs,
        srvOrders,
      ] = await Promise.all([
        listEmployeesAdmin().catch(() => []),
        listAllAttendanceAdmin().catch(() => []),
        listAllLeaveRequestsAdmin().catch(() => []),
        listAllTasksAdmin().catch(() => []),
        listAllClientsAdmin().catch(() => []),
        listAllMessagesAdmin().catch(() => []),
        listFinanceEntriesAdmin().catch(() => []),
        listCompanyProjectsAdmin().catch(() => []),
        listCompanyInventoryAdmin().catch(() => []),
        getCompanySettings().catch(() => null),
        listAuditLogsAdmin().catch(() => []),
        listStoreOrdersAdminOnce().catch(() => []),
        listWorkshopOrdersStaff().catch(() => []),
        listWorkshopPartsStaff().catch(() => []),
        listConsultancyRequestsAdmin().catch(() => []),
        listServiceOrdersAdmin().catch(() => []),
      ]);

      setEmployees(emps);
      setAttendance(att);
      setLeaves(lvs);
      setTasks(tsks);
      setInternalClients(clis);
      setMessages(msgs);
      setFinance(fins);
      setProjects(prjs);
      setInventory(invs);
      setSettings(cfg);
      if (cfg) {
        setCfgName(cfg.companyName);
        setCfgTagline(cfg.tagline);
        setCfgEmail(cfg.email);
        setCfgPhone(cfg.phone);
        setCfgAddress(cfg.address);
        setCfgSchedule(cfg.schedule);
        setCfgNotice(cfg.institutionalNotice);
        setCfgPartners(cfg.partnersSummary);
        setCfgPolicy(cfg.accessPolicyNote);
      }
      setAuditLogs(logs);
      setStoreOrders(sOrders);
      setWorkshopOrders(wOrders);
      setWorkshopParts(wParts);
      setConsultancyReqs(cReqs);
      setServiceOrders(srvOrders);
    } catch {
      setErrorMsg('Não foi possível carregar os indicadores executivos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }
      const adminOk = await checkIsAdminUser().catch(() => false);
      setIsAdmin(adminOk);
      setAuthReady(true);
      if (adminOk) {
        void loadExecutiveData();
      }
    });
    return unsub;
  }, [loadExecutiveData]);

  // Executive KPIs (strictly real Firestore data; '--' when empty)
  const financeMetrics = useMemo(() => {
    let revenues = 0;
    let expenses = 0;
    let receivables = 0;
    let payables = 0;
    let salaries = 0;
    for (const entry of finance) {
      if (entry.kind === 'receita') revenues += entry.amount;
      if (entry.kind === 'despesa') expenses += entry.amount;
      if (entry.kind === 'a_receber') receivables += entry.amount;
      if (entry.kind === 'a_pagar') payables += entry.amount;
      if (entry.kind === 'salario') salaries += entry.amount;
    }
    const storeConfirmedRev = storeOrders
      .filter((o) => o.paymentStatus === 'Confirmado')
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const totalRevenue = revenues + storeConfirmedRev;
    const totalOutflow = expenses + salaries;
    return {
      revenues,
      storeConfirmedRev,
      totalRevenue,
      expenses,
      salaries,
      receivables,
      payables,
      profit: totalRevenue - totalOutflow,
    };
  }, [finance, storeOrders]);

  const activeProjectsCount = useMemo(
    () =>
      projects.filter(
        (p) => p.status !== 'Concluído' && p.status !== 'Suspenso'
      ).length,
    [projects]
  );

  const pendingOrdersCount = useMemo(() => {
    const pStore = storeOrders.filter((o) => o.orderStatus === 'Pendente').length;
    const pWorkshop = workshopOrders.filter(
      (o) => o.status === 'Recebido' || o.status === 'Diagnóstico' || o.status === 'Aguarda aprovação'
    ).length;
    const pConsult = consultancyReqs.filter((c) => c.status === 'Recebido').length;
    const pService = serviceOrders.filter((s) => s.status === 'Recebido').length;
    const pLeaves = leaves.filter((l) => l.status === 'Pendente').length;
    return pStore + pWorkshop + pConsult + pService + pLeaves;
  }, [storeOrders, workshopOrders, consultancyReqs, serviceOrders, leaves]);

  const departmentStats = useMemo(() => {
    return DEPARTMENTS.map((dept) => {
      const staffCount = employees.filter((e) => e.department === dept && e.status === 'Activo').length;
      const projCount = projects.filter((p) => p.department === dept).length;
      const taskCount = tasks.filter((t) => t.department === dept && t.status !== 'Concluída').length;
      const rev = finance
        .filter((f) => f.department === dept && f.kind === 'receita')
        .reduce((s, f) => s + f.amount, 0);
      const cost = finance
        .filter((f) => f.department === dept && (f.kind === 'despesa' || f.kind === 'salario'))
        .reduce((s, f) => s + f.amount, 0);
      return { dept, staffCount, projCount, taskCount, rev, cost, net: rev - cost };
    });
  }, [employees, projects, tasks, finance]);

  const maxDeptValue = useMemo(
    () => Math.max(1, ...departmentStats.map((d) => Math.max(d.rev, d.cost))),
    [departmentStats]
  );

  // Handlers
  const resetEmployeeForm = () => {
    setEditingEmp(null);
    setEmpAuthUid('');
    setEmpName('');
    setEmpEmail('');
    setEmpPhone('');
    setEmpDocNum('');
    setEmpHireDate(getTodayDateKey());
    setEmpAddress('');
    setEmpEmergency('');
    setEmpFuncArea(EMPLOYEE_FUNCTION_PRESETS[0].label);
    setEmpRole('');
    setEmpDept('Consultoria TI');
    setEmpSchedule('Seg–Sex · 08:00–17:00');
    setEmpSalary('0');
    setEmpBenefits('');
    setEmpContract('Efectivo');
    setEmpContractEnd('');
    setEmpStatus('Activo');
    setEmpResp('');
    setEmpPayrollPerm(true);
    setEmpQuotePerm(false);
    setEmpFinPerm(false);
    setEmpStorePerm(false);
    setEmpWorkshopPerm(false);
    setEmpMktPerm(false);
    setEmpScore('0');
    setEmpPerfNotes('');
    setEmpPromoHistory('');
  };

  const handleSaveEmployee = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await saveEmployeeAdmin(
        {
          authUid: empAuthUid,
          fullName: empName,
          email: empEmail,
          phone: empPhone,
          documentNumber: empDocNum,
          hireDate: empHireDate,
          address: empAddress,
          emergencyContact: empEmergency,
          functionArea: empFuncArea,
          roleTitle: empRole,
          department: empDept,
          shiftSchedule: empSchedule,
          baseSalary: Number(empSalary) || 0,
          benefits: empBenefits,
          contractType: empContract,
          contractEndDate: empContractEnd,
          status: empStatus,
          responsibilities: empResp,
          canViewPayroll: empPayrollPerm,
          canApproveQuotes: empQuotePerm,
          canManageFinance: empFinPerm,
          canManageStore: empStorePerm,
          canManageWorkshop: empWorkshopPerm,
          canManageMarketing: empMktPerm,
          performanceScore: Number(empScore) || 0,
          performanceNotes: empPerfNotes,
          promotionHistory: empPromoHistory,
        },
        editingEmp
      );
      resetEmployeeForm();
      await loadExecutiveData();
      flashSuccess(editingEmp ? 'Dados do funcionário actualizados.' : 'Funcionário cadastrado com sucesso.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao guardar funcionário.');
    }
  };

  const handleReviewLeave = async (req: LeaveRequestRecord, decision: LeaveStatus) => {
    const note = decision === 'Aprovado' ? 'Aprovado pela Direcção.' : 'Rejeitado pela Direcção.';
    try {
      await reviewLeaveRequestAdmin(req.requestId, decision, note);
      await loadExecutiveData();
      flashSuccess(`Pedido ${decision.toLowerCase()} com sucesso.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao actualizar pedido.');
    }
  };

  const handleSaveTask = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await saveTaskAdmin(
        {
          title: tskTitle,
          description: tskDesc,
          department: tskDept,
          assigneeUid: tskAssigneeUid,
          assigneeName: tskAssigneeName,
          priority: tskPriority,
          status: tskStatus,
          progress: editingTask?.progress ?? 0,
          dueDate: tskDue,
          attachmentNote: editingTask?.attachmentNote ?? '',
          difficultyNote: editingTask?.difficultyNote ?? '',
          supervisorReview: tskReview,
          rating: Number(tskRating) || 0,
        },
        editingTask
      );
      setEditingTask(null);
      setTskTitle('');
      setTskDesc('');
      setTskReview('');
      setTskRating('0');
      await loadExecutiveData();
      flashSuccess(editingTask ? 'Tarefa actualizada e avaliada.' : 'Tarefa atribuída ao funcionário.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao guardar tarefa.');
    }
  };

  const handleSaveFinance = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await saveFinanceEntryAdmin(
        {
          kind: finKind,
          category: finCategory,
          department: finDept,
          description: finDesc,
          amount: Number(finAmount) || 0,
          paymentStatus: finStatus,
          dueDate: finDue,
          sensitiveApproved: finApproved,
        },
        editingFin
      );
      setEditingFin(null);
      setFinCategory('');
      setFinDesc('');
      setFinAmount('0');
      setFinDue('');
      await loadExecutiveData();
      flashSuccess('Lançamento financeiro guardado.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao guardar lançamento.');
    }
  };

  const handleSaveInventory = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await saveCompanyInventoryItemAdmin(
        {
          sku: invSku,
          name: invName,
          category: invCategory,
          supplier: invSupplier,
          costPrice: Number(invCost) || 0,
          salePrice: Number(invSale) || 0,
          discountPct: Number(invDiscount) || 0,
          quantity: Number(invQty) || 0,
          minStock: Number(invMin) || 0,
          soldCount: Number(invSold) || 0,
          campaignTag: invCampaign,
        },
        editingInv
      );
      setEditingInv(null);
      setInvSku('');
      setInvName('');
      setInvCategory('');
      setInvSupplier('');
      setInvCost('0');
      setInvSale('0');
      setInvDiscount('0');
      setInvQty('0');
      setInvSold('0');
      setInvCampaign('');
      await loadExecutiveData();
      flashSuccess('Artigo de stock actualizado.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao guardar artigo.');
    }
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await saveCompanyProjectAdmin(
        {
          title: prjTitle,
          department: prjDept,
          managerName: prjManagerName,
          managerUid: prjManagerUid,
          status: prjStatus,
          budget: Number(prjBudget) || 0,
          costSpent: Number(prjCost) || 0,
          progress: Number(prjProgress) || 0,
          deadline: prjDeadline,
          technicalReport: prjReport,
          deliveryApproved: prjApproved,
        },
        editingProj
      );
      setEditingProj(null);
      setPrjTitle('');
      setPrjManagerName('');
      setPrjManagerUid('');
      setPrjBudget('0');
      setPrjCost('0');
      setPrjProgress('0');
      setPrjDeadline('');
      setPrjReport('');
      setPrjApproved(false);
      await loadExecutiveData();
      flashSuccess('Projecto empresarial guardado.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao guardar projecto.');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await saveCompanySettingsAdmin({
        companyName: cfgName,
        tagline: cfgTagline,
        email: cfgEmail,
        phone: cfgPhone,
        address: cfgAddress,
        schedule: cfgSchedule,
        institutionalNotice: cfgNotice,
        partnersSummary: cfgPartners,
        accessPolicyNote: cfgPolicy,
        lastBackupIso: settings?.lastBackupIso ?? '',
      });
      await loadExecutiveData();
      flashSuccess('Configurações institucionais guardadas.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao guardar configurações.');
    }
  };

  const handleSendAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await sendInternalMessage({
        kind: 'comunicado',
        title: annTitle,
        body: annBody,
        senderName: 'Direcção Geral — HD Computer',
        recipientUid: 'all',
        department: 'Administração',
        priority: annPriority,
      });
      setAnnTitle('');
      setAnnBody('');
      await loadExecutiveData();
      flashSuccess('Comunicado oficial publicado para toda a empresa.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao publicar comunicado.');
    }
  };

  const handleExportBackup = async () => {
    const iso = new Date().toISOString();
    downloadJsonFile(`hd-computer-backup-${iso.slice(0, 10)}.json`, {
      exportedAt: iso,
      employees,
      attendance,
      leaves,
      tasks,
      internalClients,
      finance,
      projects,
      inventory,
      settings,
      auditLogs,
    });
    try {
      await saveCompanySettingsAdmin({
        companyName: cfgName,
        tagline: cfgTagline,
        email: cfgEmail,
        phone: cfgPhone,
        address: cfgAddress,
        schedule: cfgSchedule,
        institutionalNotice: cfgNotice,
        partnersSummary: cfgPartners,
        accessPolicyNote: cfgPolicy,
        lastBackupIso: iso,
      });
      await loadExecutiveData();
    } catch {
      // non-blocking
    }
    flashSuccess('Cópia de segurança JSON descarregada com sucesso.');
  };

  if (!authReady) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#010C26] text-white">
        <p className="text-sm font-semibold">A verificar credenciais executivas...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <section className="min-h-[78vh] bg-gradient-to-b from-[#041838] via-[#062354] to-[#010C26] px-2 py-4 sm:px-3">
        <PortalAuthCard
          key={user ? 'signed-in' : 'signed-out'}
          badgeText="Acesso Executivo · Direcção Geral"
          title="Painel do Director"
          subtitle="Gestão global de funcionários, finanças, stock, vendas, projectos e segurança da HD Computer."
          emailPlaceholder={ADMIN_BOOTSTRAP_EMAIL}
          helperNote={`Inicie sessão com a conta executiva autorizada (${ADMIN_BOOTSTRAP_EMAIL}) usando Google ou e-mail e palavra-passe.`}
        />
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="min-h-[70vh] bg-[#041838] px-2 py-4 text-white">
        <div className="mx-auto max-w-lg rounded-2xl border border-[#F5B922]/60 bg-[#07265B] p-6 text-center shadow-2xl">
          <Shield className="mx-auto h-10 w-10 text-[#F5B922]" />
          <h2 className="mt-3 text-xl font-black">Acesso reservado ao Director</h2>
          <p className="mt-2 text-sm text-slate-200">
            A sessão actual (<strong>{user.email}</strong>) não possui privilégios de Direcção
            {!user.emailVerified ? ' ou o e-mail ainda não foi verificado.' : '.'}
          </p>
          {successMsg && (
            <p className="mt-3 rounded-lg bg-emerald-900/60 p-2 text-xs text-emerald-200">
              {successMsg}
            </p>
          )}
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {!user.emailVerified && (
              <button
                type="button"
                disabled={sendingVerify}
                onClick={async () => {
                  setSendingVerify(true);
                  try {
                    await sendEmailVerification(user);
                    flashSuccess('Link de verificação enviado.');
                  } catch (err) {
                    setErrorMsg(getFirebaseAuthErrorMessage(err));
                  } finally {
                    setSendingVerify(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Reenviar verificação</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('painel-funcionario')}
              className="rounded-xl border border-white/30 px-4 py-2 text-xs font-bold text-white hover:bg-white/10 cursor-pointer"
            >
              Ir para Painel do Funcionário
            </button>
            <button
              type="button"
              onClick={() => void forceSignOut()}
              className="rounded-xl bg-[#F5B922] px-4 py-2 text-xs font-extrabold text-[#041838] cursor-pointer"
            >
              Trocar de conta
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="min-h-screen bg-[#07152E] text-white">
      {/* Executive Top Header */}
      <div className="bg-gradient-to-r from-[#010C26] via-[#041838] to-[#07265B]">
        <div className="flex w-full flex-wrap items-center justify-between gap-2 px-2 py-2 sm:px-3">
          <div className="flex items-center gap-3">
            <div className="flex shrink-0 items-center justify-center bg-transparent">
              <img
                src={IMAGES.logo}
                alt="HD Computer — Tecnologia ao seu alcance"
                className="h-14 w-auto object-contain drop-shadow-[0_0_8px_rgba(255,255,255,0.85)] sm:h-16"
              />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#F5B922]">
                Dashboard Executivo · Director Geral
              </p>
              <h1 className="mt-0.5 text-2xl font-black tracking-tight">
                HD Computer — Gestão Empresarial
              </h1>
              <p className="text-xs text-slate-300">
                Sessão executiva: {user.email}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('painel-funcionario')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 cursor-pointer"
            >
              <Users className="h-3.5 w-3.5" />
              <span>Vista Funcionário</span>
            </button>
            <button
              type="button"
              onClick={() => void loadExecutiveData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Sincronizar</span>
            </button>
            <button
              type="button"
              onClick={() => void forceSignOut()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5B922] px-3 py-2 text-xs font-extrabold text-[#041838] hover:brightness-105 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>

        {/* Executive Menu */}
        <div className="w-full px-2 sm:px-3">
          <div className="flex gap-1 overflow-x-auto pb-2.5 no-scrollbar">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#F5B922] text-[#041838]'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rgb-divider" aria-hidden="true" />

      <div className="w-full px-2 py-2 sm:px-3">
        {errorMsg && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-400/60 bg-red-950/60 px-4 py-3 text-xs text-red-100">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-400/60 bg-emerald-950/60 px-4 py-3 text-xs text-emerald-100">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Executive KPI Cards (always live from Firestore, '--' if empty) */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#F5B922]/30 bg-[#0B1F44] p-5">
            <p className="text-xs font-semibold text-slate-300">Total de funcionários</p>
            <p className="mt-2 text-3xl font-black text-white tabular-nums">
              {employees.length > 0 ? employees.length : '--'}
            </p>
            <p className="mt-1 text-[11px] text-[#F5B922]">
              {employees.filter((e) => e.status === 'Activo').length} activos
            </p>
          </div>
          <div className="rounded-2xl border border-[#F5B922]/30 bg-[#0B1F44] p-5">
            <p className="text-xs font-semibold text-slate-300">Projectos activos</p>
            <p className="mt-2 text-3xl font-black text-white tabular-nums">
              {projects.length > 0 ? activeProjectsCount : '--'}
            </p>
            <p className="mt-1 text-[11px] text-slate-300">
              {projects.length} total registados
            </p>
          </div>
          <div className="rounded-2xl border border-[#F5B922]/30 bg-[#0B1F44] p-5">
            <p className="text-xs font-semibold text-slate-300">Receitas</p>
            <p className="mt-2 text-2xl font-black text-[#F5B922] tabular-nums">
              {finance.length > 0 || storeOrders.length > 0
                ? formatMT(financeMetrics.totalRevenue)
                : '-- MT'}
            </p>
            <p className="mt-1 text-[11px] text-slate-300">
              Resultado líquido: {finance.length > 0 ? formatMT(financeMetrics.profit) : '-- MT'}
            </p>
          </div>
          <div className="rounded-2xl border border-[#F5B922]/30 bg-[#0B1F44] p-5">
            <p className="text-xs font-semibold text-slate-300">Pedidos pendentes</p>
            <p className="mt-2 text-3xl font-black text-white tabular-nums">
              {pendingOrdersCount > 0 ? pendingOrdersCount : '--'}
            </p>
            <p className="mt-1 text-[11px] text-slate-300">
              Loja, Oficina, Consultoria e Férias
            </p>
          </div>
        </div>

        {/* 1. RESUMO EXECUTIVO */}
        {activeSection === 'resumo' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 lg:col-span-7">
              <h2 className="text-base font-black text-white">Rentabilidade por departamento</h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Receitas (dourado) vs Despesas e salários (azul claro) registados no Firestore.
              </p>
              <div className="mt-4 space-y-3">
                {departmentStats.map((d) => (
                  <div key={d.dept} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-100">{d.dept}</span>
                      <span className="tabular-nums text-slate-300">
                        {d.rev > 0 || d.cost > 0 ? formatMT(d.net) : '-- MT'}
                      </span>
                    </div>
                    <div className="flex h-2 gap-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full bg-[#F5B922]"
                        style={{ width: `${(d.rev / maxDeptValue) * 100}%` }}
                      />
                      <div
                        className="h-full bg-sky-400"
                        style={{ width: `${(d.cost / maxDeptValue) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <form onSubmit={handleSendAnnouncement} className="rounded-2xl border border-[#F5B922]/40 bg-[#0B1F44] p-5 space-y-3">
                <h2 className="text-base font-black text-[#F5B922]">
                  Publicar comunicado oficial
                </h2>
                <input
                  type="text"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="Título do comunicado *"
                  className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white placeholder:text-slate-400"
                />
                <select
                  value={annPriority}
                  onChange={(e) => setAnnPriority(e.target.value as 'Normal' | 'Alta' | 'Urgente')}
                  className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white"
                >
                  <option value="Normal">Prioridade: Normal</option>
                  <option value="Alta">Prioridade: Alta</option>
                  <option value="Urgente">Prioridade: Urgente</option>
                </select>
                <textarea
                  rows={3}
                  required
                  value={annBody}
                  onChange={(e) => setAnnBody(e.target.value)}
                  placeholder="Mensagem visível a todos os funcionários..."
                  className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#F5B922] px-4 py-2 text-xs font-extrabold text-[#041838] cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Enviar comunicado</span>
                </button>
              </form>

              <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5">
                <h3 className="text-sm font-black text-white">Pedidos de férias/dispensas pendentes</h3>
                {leaves.filter((l) => l.status === 'Pendente').length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">Sem pedidos pendentes.</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {leaves
                      .filter((l) => l.status === 'Pendente')
                      .slice(0, 4)
                      .map((req) => (
                        <li key={req.requestId} className="rounded-xl bg-[#041838] p-3 text-xs">
                          <p className="font-bold text-white">
                            {req.employeeName} — {req.kind}
                          </p>
                          <p className="text-slate-300">
                            {req.startDate} → {req.endDate}
                          </p>
                          <div className="mt-2 flex gap-2">
                            <button
                              type="button"
                              onClick={() => void handleReviewLeave(req, 'Aprovado')}
                              className="rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white cursor-pointer"
                            >
                              Aprovar
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleReviewLeave(req, 'Rejeitado')}
                              className="rounded-lg bg-red-600 px-2.5 py-1 font-bold text-white cursor-pointer"
                            >
                              Rejeitar
                            </button>
                          </div>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. FUNCIONÁRIOS */}
        {activeSection === 'funcionarios' && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {([
                ['cadastro', 'Cadastro & Contratos'],
                ['assiduidade', 'Assiduidade'],
                ['ausencias', `Férias & Dispensas (${leaves.filter((l) => l.status === 'Pendente').length})`],
                ['tarefas', 'Tarefas & Avaliações'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setHrSubTab(id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold cursor-pointer ${
                    hrSubTab === id
                      ? 'bg-[#F5B922] text-[#041838]'
                      : 'bg-[#0B1F44] text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {hrSubTab === 'cadastro' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form onSubmit={handleSaveEmployee} className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 space-y-3 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-black text-[#F5B922]">
                      {editingEmp ? 'Editar funcionário' : 'Cadastrar funcionário'}
                    </h2>
                    {editingEmp && (
                      <button
                        type="button"
                        onClick={resetEmployeeForm}
                        className="text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                      >
                        Novo
                      </button>
                    )}
                  </div>
                  <input required value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="Nome completo *" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  <div className="grid grid-cols-2 gap-2">
                    <input required type="email" value={empEmail} onChange={(e) => setEmpEmail(e.target.value)} placeholder="E-mail *" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                    <input value={empPhone} onChange={(e) => setEmpPhone(e.target.value)} placeholder="Telefone" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={empDocNum} onChange={(e) => setEmpDocNum(e.target.value)} placeholder="BI / NUIT" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                    <input type="date" value={empHireDate} onChange={(e) => setEmpHireDate(e.target.value)} title="Data de admissão" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={empAddress} onChange={(e) => setEmpAddress(e.target.value)} placeholder="Morada / Residência" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                    <input value={empEmergency} onChange={(e) => setEmpEmergency(e.target.value)} placeholder="Contacto de emergência" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  </div>
                  <input value={empAuthUid} onChange={(e) => setEmpAuthUid(e.target.value)} placeholder="Firebase Auth UID (para vincular login)" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs font-mono text-white" />
                  <select
                    value={EMPLOYEE_FUNCTION_PRESETS.some((p) => p.label === empFuncArea) ? empFuncArea : ''}
                    onChange={(e) => {
                      const label = e.target.value;
                      if (!label) return;
                      setEmpFuncArea(label);
                      const preset = EMPLOYEE_FUNCTION_PRESETS.find((p) => p.label === label);
                      if (preset) {
                        setEmpDept(preset.department);
                        if (!editingEmp || !empRole.trim()) setEmpRole(preset.defaultRoleTitle);
                        if (!editingEmp || !empResp.trim()) setEmpResp(preset.defaultResponsibilities);
                        setEmpMktPerm(preset.defaults.canManageMarketing);
                        setEmpStorePerm(preset.defaults.canManageStore);
                        setEmpWorkshopPerm(preset.defaults.canManageWorkshop);
                        setEmpQuotePerm(preset.defaults.canApproveQuotes);
                        setEmpFinPerm(preset.defaults.canManageFinance);
                      }
                    }}
                    className="w-full rounded-xl border border-[#F5B922]/40 bg-[#041838] px-3 py-2 text-xs font-semibold text-[#F5B922]"
                  >
                    <option value="">Definir função principal (preset)...</option>
                    {EMPLOYEE_FUNCTION_PRESETS.map((p) => (
                      <option key={p.id} value={p.label}>
                        Função: {p.label}
                      </option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input required value={empRole} onChange={(e) => setEmpRole(e.target.value)} placeholder="Cargo específico *" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                    <select value={empDept} onChange={(e) => setEmpDept(e.target.value as DepartmentName)} className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white">
                      {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={empSchedule} onChange={(e) => setEmpSchedule(e.target.value)} placeholder="Horário" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                    <select value={empStatus} onChange={(e) => setEmpStatus(e.target.value as EmployeeStatus)} className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white">
                      {EMPLOYEE_STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input type="number" min={0} value={empSalary} onChange={(e) => setEmpSalary(e.target.value)} placeholder="Salário MT" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                    <select value={empContract} onChange={(e) => setEmpContract(e.target.value as ContractType)} className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white">
                      {CONTRACT_TYPES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <input type="date" value={empContractEnd} onChange={(e) => setEmpContractEnd(e.target.value)} className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  </div>
                  <input value={empBenefits} onChange={(e) => setEmpBenefits(e.target.value)} placeholder="Benefícios (subsídios, seguro...)" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  <textarea rows={2} value={empResp} onChange={(e) => setEmpResp(e.target.value)} placeholder="Responsabilidades" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-3">
                    <label className="flex items-center gap-1.5">
                      <input type="checkbox" checked={empMktPerm} onChange={(e) => setEmpMktPerm(e.target.checked)} />
                      <span>Publicidade</span>
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input type="checkbox" checked={empStorePerm} onChange={(e) => setEmpStorePerm(e.target.checked)} />
                      <span>Vendas / Loja</span>
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input type="checkbox" checked={empWorkshopPerm} onChange={(e) => setEmpWorkshopPerm(e.target.checked)} />
                      <span>Técnico / Oficina</span>
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input type="checkbox" checked={empPayrollPerm} onChange={(e) => setEmpPayrollPerm(e.target.checked)} />
                      <span>Ver recibos</span>
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input type="checkbox" checked={empQuotePerm} onChange={(e) => setEmpQuotePerm(e.target.checked)} />
                      <span>Orçamentos</span>
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input type="checkbox" checked={empFinPerm} onChange={(e) => setEmpFinPerm(e.target.checked)} />
                      <span>Financeiro</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" min={0} max={5} step={0.1} value={empScore} onChange={(e) => setEmpScore(e.target.value)} placeholder="Avaliação (0-5)" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                    <input value={empPromoHistory} onChange={(e) => setEmpPromoHistory(e.target.value)} placeholder="Promoções / histórico" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  </div>
                  <textarea rows={2} value={empPerfNotes} onChange={(e) => setEmpPerfNotes(e.target.value)} placeholder="Notas de desempenho" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  <button type="submit" className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#F5B922] px-4 py-2 text-xs font-extrabold text-[#041838] cursor-pointer">
                    <Plus className="h-3.5 w-3.5" />
                    <span>{editingEmp ? 'Guardar alterações' : 'Cadastrar funcionário'}</span>
                  </button>
                </form>

                <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 lg:col-span-7">
                  <h2 className="text-base font-black text-white">Equipa registada ({employees.length})</h2>
                  {employees.length === 0 ? (
                    <p className="mt-4 text-xs text-slate-400">Nenhum funcionário cadastrado ainda.</p>
                  ) : (
                    <div className="mt-4 space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                      {employees.map((emp) => (
                        <div key={emp.employeeId} className="rounded-xl border border-white/10 bg-[#041838] p-3.5 text-xs">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-white">
                                {emp.fullName}
                                {emp.functionArea && (
                                  <span className="ml-2 rounded bg-[#F5B922]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#F5B922]">
                                    {emp.functionArea}
                                  </span>
                                )}
                              </p>
                              <p className="text-slate-300">
                                {emp.roleTitle} · {emp.department} · {emp.contractType}
                              </p>
                              <p className="mt-0.5 text-slate-400">
                                {emp.email}
                                {emp.documentNumber ? ` · BI/NUIT: ${emp.documentNumber}` : ''} · Salário: {formatMT(emp.baseSalary)} · Nota: {emp.performanceScore}/5
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${emp.status === 'Activo' ? 'bg-emerald-900 text-emerald-200' : 'bg-red-900 text-red-200'}`}>
                                {emp.status}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingEmp(emp);
                                  setEmpAuthUid(emp.authUid);
                                  setEmpName(emp.fullName);
                                  setEmpEmail(emp.email);
                                  setEmpPhone(emp.phone);
                                  setEmpDocNum(emp.documentNumber);
                                  setEmpHireDate(emp.hireDate);
                                  setEmpAddress(emp.address);
                                  setEmpEmergency(emp.emergencyContact);
                                  setEmpFuncArea(emp.functionArea || emp.roleTitle);
                                  setEmpRole(emp.roleTitle);
                                  setEmpDept(emp.department);
                                  setEmpSchedule(emp.shiftSchedule);
                                  setEmpSalary(String(emp.baseSalary));
                                  setEmpBenefits(emp.benefits);
                                  setEmpContract(emp.contractType);
                                  setEmpContractEnd(emp.contractEndDate);
                                  setEmpStatus(emp.status);
                                  setEmpResp(emp.responsibilities);
                                  setEmpPayrollPerm(emp.canViewPayroll);
                                  setEmpQuotePerm(emp.canApproveQuotes);
                                  setEmpFinPerm(emp.canManageFinance);
                                  setEmpStorePerm(emp.canManageStore);
                                  setEmpWorkshopPerm(emp.canManageWorkshop);
                                  setEmpMktPerm(emp.canManageMarketing);
                                  setEmpScore(String(emp.performanceScore));
                                  setEmpPerfNotes(emp.performanceNotes);
                                  setEmpPromoHistory(emp.promotionHistory);
                                }}
                                className="rounded-lg bg-white/10 px-2 py-1 font-bold text-white hover:bg-white/20 cursor-pointer"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteEmployeeAdmin(emp.employeeId, emp.fullName);
                                  await loadExecutiveData();
                                }}
                                aria-label="Remover funcionário"
                                className="rounded-lg bg-red-900/60 p-1 text-red-200 hover:bg-red-800 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {hrSubTab === 'assiduidade' && (
              <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 overflow-x-auto">
                <h2 className="text-base font-black text-white">Controlo de assiduidade ({attendance.length})</h2>
                <table className="mt-4 w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/15 text-slate-300">
                      <th className="py-2 pr-3">Funcionário</th>
                      <th className="py-2 pr-3">Departamento</th>
                      <th className="py-2 pr-3">Data</th>
                      <th className="py-2 pr-3">Entrada</th>
                      <th className="py-2 pr-3">Saída</th>
                      <th className="py-2">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {attendance.map((rec) => (
                      <tr key={rec.recordId}>
                        <td className="py-2.5 pr-3 font-bold text-white">{rec.employeeName}</td>
                        <td className="py-2.5 pr-3 text-slate-300">{rec.department}</td>
                        <td className="py-2.5 pr-3 tabular-nums">{rec.dateKey}</td>
                        <td className="py-2.5 pr-3 tabular-nums">{rec.checkInTime}</td>
                        <td className="py-2.5 pr-3 tabular-nums">{rec.checkOutTime || '--'}</td>
                        <td className="py-2.5">{rec.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {hrSubTab === 'ausencias' && (
              <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5">
                <h2 className="text-base font-black text-white">Pedidos de férias, dispensas e justificações</h2>
                <div className="mt-4 space-y-2.5">
                  {leaves.length === 0 ? (
                    <p className="text-xs text-slate-400">Nenhum pedido registado.</p>
                  ) : (
                    leaves.map((lv) => (
                      <div key={lv.requestId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#041838] p-3.5 text-xs">
                        <div>
                          <p className="font-bold text-white">{lv.employeeName} ({lv.department}) — {lv.kind}</p>
                          <p className="text-slate-300">{lv.startDate} → {lv.endDate} · {lv.reason}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-white/10 px-2 py-0.5 font-bold">{lv.status}</span>
                          {lv.status === 'Pendente' && (
                            <>
                              <button type="button" onClick={() => void handleReviewLeave(lv, 'Aprovado')} className="rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white cursor-pointer">Aprovar</button>
                              <button type="button" onClick={() => void handleReviewLeave(lv, 'Rejeitado')} className="rounded-lg bg-red-600 px-2.5 py-1 font-bold text-white cursor-pointer">Rejeitar</button>
                            </>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {hrSubTab === 'tarefas' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form onSubmit={handleSaveTask} className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 space-y-3 lg:col-span-5">
                  <h2 className="text-base font-black text-[#F5B922]">
                    {editingTask ? 'Avaliar / editar tarefa' : 'Atribuir nova tarefa'}
                  </h2>
                  <input required value={tskTitle} onChange={(e) => setTskTitle(e.target.value)} placeholder="Título da tarefa *" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  <textarea rows={2} value={tskDesc} onChange={(e) => setTskDesc(e.target.value)} placeholder="Descrição / instruções" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  <select
                    value={tskAssigneeUid}
                    onChange={(e) => {
                      const uid = e.target.value;
                      setTskAssigneeUid(uid);
                      const found = employees.find((emp) => emp.authUid === uid);
                      if (found) {
                        setTskAssigneeName(found.fullName);
                        setTskDept(found.department);
                      }
                    }}
                    className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white"
                  >
                    <option value="">Seleccionar funcionário vinculado...</option>
                    {employees
                      .filter((e) => e.authUid)
                      .map((e) => (
                        <option key={e.employeeId} value={e.authUid}>
                          {e.fullName} ({e.department})
                        </option>
                      ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={tskAssigneeName} onChange={(e) => setTskAssigneeName(e.target.value)} placeholder="Nome do responsável *" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                    <input value={tskAssigneeUid} onChange={(e) => setTskAssigneeUid(e.target.value)} placeholder="Auth UID *" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs font-mono text-white" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <select value={tskPriority} onChange={(e) => setTskPriority(e.target.value as TaskPriority)} className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white">
                      {TASK_PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                    <select value={tskStatus} onChange={(e) => setTskStatus(e.target.value as TaskStatus)} className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white">
                      {TASK_STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <input type="date" value={tskDue} onChange={(e) => setTskDue(e.target.value)} className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  </div>
                  <textarea rows={2} value={tskReview} onChange={(e) => setTskReview(e.target.value)} placeholder="Avaliação do supervisor" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  <input type="number" min={0} max={5} step={0.5} value={tskRating} onChange={(e) => setTskRating(e.target.value)} placeholder="Classificação (0-5)" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  <button type="submit" className="w-full rounded-xl bg-[#F5B922] px-4 py-2 text-xs font-extrabold text-[#041838] cursor-pointer">
                    {editingTask ? 'Guardar avaliação' : 'Atribuir tarefa'}
                  </button>
                </form>

                <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 lg:col-span-7 space-y-2.5">
                  <h2 className="text-base font-black text-white">Tarefas da empresa ({tasks.length})</h2>
                  {tasks.map((t) => (
                    <div key={t.taskId} className="flex flex-wrap items-start justify-between gap-2 rounded-xl bg-[#041838] p-3.5 text-xs">
                      <div>
                        <p className="font-bold text-white">{t.title}</p>
                        <p className="text-slate-300">
                          {t.assigneeName} ({t.department}) · {t.status} · {t.progress}% · Prazo: {t.dueDate || '--'}
                        </p>
                        {t.difficultyNote && (
                          <p className="mt-1 text-red-300">Dificuldade: {t.difficultyNote}</p>
                        )}
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTask(t);
                            setTskTitle(t.title);
                            setTskDesc(t.description);
                            setTskDept(t.department);
                            setTskAssigneeUid(t.assigneeUid);
                            setTskAssigneeName(t.assigneeName);
                            setTskPriority(t.priority);
                            setTskStatus(t.status);
                            setTskDue(t.dueDate);
                            setTskReview(t.supervisorReview);
                            setTskRating(String(t.rating));
                          }}
                          className="rounded-lg bg-white/10 px-2 py-1 font-bold text-white cursor-pointer"
                        >
                          Avaliar
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteTaskAdmin(t.taskId);
                            await loadExecutiveData();
                          }}
                          className="rounded-lg bg-red-900/60 p-1 text-red-200 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. DEPARTAMENTOS */}
        {activeSection === 'departamentos' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {departmentStats.map((d) => (
              <div key={d.dept} className="rounded-2xl border border-white/10 bg-[#0B1F44] p-4">
                <h3 className="text-sm font-black text-[#F5B922]">{d.dept}</h3>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-200">
                  <li>Funcionários activos: <strong>{d.staffCount}</strong></li>
                  <li>Projectos: <strong>{d.projCount}</strong></li>
                  <li>Tarefas abertas: <strong>{d.taskCount}</strong></li>
                  <li>Receitas: <strong>{formatMT(d.rev)}</strong></li>
                  <li>Custos: <strong>{formatMT(d.cost)}</strong></li>
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* 4. FINANÇAS */}
        {activeSection === 'financas' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <div className="rounded-xl bg-[#0B1F44] p-4 border border-white/10">
                <p className="text-[11px] text-slate-400">Receitas totais</p>
                <p className="mt-1 text-lg font-black text-emerald-400 tabular-nums">{formatMT(financeMetrics.totalRevenue)}</p>
              </div>
              <div className="rounded-xl bg-[#0B1F44] p-4 border border-white/10">
                <p className="text-[11px] text-slate-400">Despesas + Salários</p>
                <p className="mt-1 text-lg font-black text-red-400 tabular-nums">{formatMT(financeMetrics.expenses + financeMetrics.salaries)}</p>
              </div>
              <div className="rounded-xl bg-[#0B1F44] p-4 border border-white/10">
                <p className="text-[11px] text-slate-400">Lucro / Prejuízo</p>
                <p className="mt-1 text-lg font-black text-[#F5B922] tabular-nums">{formatMT(financeMetrics.profit)}</p>
              </div>
              <div className="rounded-xl bg-[#0B1F44] p-4 border border-white/10">
                <p className="text-[11px] text-slate-400">A receber</p>
                <p className="mt-1 text-lg font-black text-sky-400 tabular-nums">{formatMT(financeMetrics.receivables)}</p>
              </div>
              <div className="rounded-xl bg-[#0B1F44] p-4 border border-white/10">
                <p className="text-[11px] text-slate-400">A pagar</p>
                <p className="mt-1 text-lg font-black text-amber-400 tabular-nums">{formatMT(financeMetrics.payables)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form onSubmit={handleSaveFinance} className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 space-y-3 lg:col-span-4">
                <h2 className="text-base font-black text-[#F5B922]">
                  {editingFin ? 'Editar lançamento' : 'Novo lançamento financeiro'}
                </h2>
                <select value={finKind} onChange={(e) => setFinKind(e.target.value as FinanceKind)} className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white">
                  {FINANCE_KIND_OPTIONS.map((k) => <option key={k} value={k}>{FINANCE_KIND_LABELS[k]}</option>)}
                </select>
                <input required value={finCategory} onChange={(e) => setFinCategory(e.target.value)} placeholder="Categoria (ex.: Venda, Renda, Salário) *" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                <select value={finDept} onChange={(e) => setFinDept(e.target.value as DepartmentName)} className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white">
                  {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <input required value={finDesc} onChange={(e) => setFinDesc(e.target.value)} placeholder="Descrição *" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" min={0} value={finAmount} onChange={(e) => setFinAmount(e.target.value)} placeholder="Valor MT" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  <select value={finStatus} onChange={(e) => setFinStatus(e.target.value as FinancePaymentStatus)} className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white">
                    {FINANCE_PAYMENT_STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <input type="date" value={finDue} onChange={(e) => setFinDue(e.target.value)} className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                <label className="flex items-center gap-2 text-xs text-slate-200">
                  <input type="checkbox" checked={finApproved} onChange={(e) => setFinApproved(e.target.checked)} />
                  <span>Operação financeira sensível aprovada pelo Director</span>
                </label>
                <button type="submit" className="w-full rounded-xl bg-[#F5B922] px-4 py-2 text-xs font-extrabold text-[#041838] cursor-pointer">
                  Guardar lançamento
                </button>
              </form>

              <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 lg:col-span-8 overflow-x-auto">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-white">Livro de caixa e lançamentos ({finance.length})</h2>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsvFile(
                        'hd-computer-financas.csv',
                        ['Tipo', 'Categoria', 'Departamento', 'Descrição', 'Valor MT', 'Estado', 'Vencimento'],
                        finance.map((f) => [
                          FINANCE_KIND_LABELS[f.kind],
                          f.category,
                          f.department,
                          f.description,
                          f.amount,
                          f.paymentStatus,
                          f.dueDate,
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>CSV</span>
                  </button>
                </div>
                <table className="mt-4 w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/15 text-slate-300">
                      <th className="py-2 pr-3">Tipo</th>
                      <th className="py-2 pr-3">Descrição</th>
                      <th className="py-2 pr-3">Depto.</th>
                      <th className="py-2 pr-3">Valor</th>
                      <th className="py-2 pr-3">Estado</th>
                      <th className="py-2">Acção</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {finance.map((f) => (
                      <tr key={f.entryId}>
                        <td className="py-2.5 pr-3 font-bold text-[#F5B922]">{FINANCE_KIND_LABELS[f.kind]}</td>
                        <td className="py-2.5 pr-3">{f.description}</td>
                        <td className="py-2.5 pr-3 text-slate-300">{f.department}</td>
                        <td className="py-2.5 pr-3 tabular-nums font-bold">{formatMT(f.amount)}</td>
                        <td className="py-2.5 pr-3">{f.paymentStatus}</td>
                        <td className="py-2.5 flex gap-1.5">
                          <button type="button" onClick={async () => { await deleteFinanceEntryAdmin(f.entryId); await loadExecutiveData(); }} className="rounded bg-red-900/60 p-1 text-red-200 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 5. STOCK */}
        {activeSection === 'stock' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleSaveInventory} className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 space-y-3 lg:col-span-4">
              <h2 className="text-base font-black text-[#F5B922]">
                {editingInv ? 'Editar artigo' : 'Adicionar produto / stock'}
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <input required value={invSku} onChange={(e) => setInvSku(e.target.value)} placeholder="SKU *" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                <input value={invCategory} onChange={(e) => setInvCategory(e.target.value)} placeholder="Categoria" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
              </div>
              <input required value={invName} onChange={(e) => setInvName(e.target.value)} placeholder="Nome do produto *" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
              <input value={invSupplier} onChange={(e) => setInvSupplier(e.target.value)} placeholder="Fornecedor" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
              <div className="grid grid-cols-3 gap-2">
                <input type="number" min={0} value={invCost} onChange={(e) => setInvCost(e.target.value)} placeholder="Custo MT" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                <input type="number" min={0} value={invSale} onChange={(e) => setInvSale(e.target.value)} placeholder="Venda MT" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                <input type="number" min={0} max={90} value={invDiscount} onChange={(e) => setInvDiscount(e.target.value)} placeholder="Desc. %" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" min={0} value={invQty} onChange={(e) => setInvQty(e.target.value)} placeholder="Qtd." className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                <input type="number" min={0} value={invMin} onChange={(e) => setInvMin(e.target.value)} placeholder="Mín." className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                <input type="number" min={0} value={invSold} onChange={(e) => setInvSold(e.target.value)} placeholder="Vendidos" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
              </div>
              <input value={invCampaign} onChange={(e) => setInvCampaign(e.target.value)} placeholder="Campanha comercial (opcional)" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
              <button type="submit" className="w-full rounded-xl bg-[#F5B922] px-4 py-2 text-xs font-extrabold text-[#041838] cursor-pointer">
                Guardar artigo
              </button>
            </form>

            <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 lg:col-span-8 overflow-x-auto">
              <h2 className="text-base font-black text-white">Catálogo & margens ({inventory.length})</h2>
              <table className="mt-4 w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/15 text-slate-300">
                    <th className="py-2 pr-3">SKU</th>
                    <th className="py-2 pr-3">Produto</th>
                    <th className="py-2 pr-3">Stock</th>
                    <th className="py-2 pr-3">Custo</th>
                    <th className="py-2 pr-3">Venda</th>
                    <th className="py-2 pr-3">Margem</th>
                    <th className="py-2">Acção</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {inventory.map((item) => {
                    const effectiveSale = item.salePrice * (1 - item.discountPct / 100);
                    const margin = effectiveSale - item.costPrice;
                    return (
                      <tr key={item.itemId}>
                        <td className="py-2.5 pr-3 font-mono text-[#F5B922]">{item.sku}</td>
                        <td className="py-2.5 pr-3 font-bold text-white">{item.name}</td>
                        <td className={`py-2.5 pr-3 tabular-nums ${item.quantity <= item.minStock ? 'text-red-400 font-bold' : ''}`}>
                          {item.quantity}
                        </td>
                        <td className="py-2.5 pr-3 tabular-nums">{formatMT(item.costPrice)}</td>
                        <td className="py-2.5 pr-3 tabular-nums">{formatMT(effectiveSale)}</td>
                        <td className="py-2.5 pr-3 tabular-nums text-emerald-400">{formatMT(margin)}</td>
                        <td className="py-2.5 flex gap-1.5">
                          <button type="button" onClick={() => {
                            setEditingInv(item);
                            setInvSku(item.sku);
                            setInvName(item.name);
                            setInvCategory(item.category);
                            setInvSupplier(item.supplier);
                            setInvCost(String(item.costPrice));
                            setInvSale(String(item.salePrice));
                            setInvDiscount(String(item.discountPct));
                            setInvQty(String(item.quantity));
                            setInvMin(String(item.minStock));
                            setInvSold(String(item.soldCount));
                            setInvCampaign(item.campaignTag);
                          }} className="rounded bg-white/10 px-2 py-1 font-bold text-white cursor-pointer">Editar</button>
                          <button type="button" onClick={async () => { await deleteCompanyInventoryItemAdmin(item.itemId); await loadExecutiveData(); }} className="rounded bg-red-900/60 p-1 text-red-200 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {workshopParts.length > 0 && (
                <p className="mt-4 text-xs text-slate-400">
                  Peças da oficina monitorizadas em paralelo: <strong>{workshopParts.length}</strong> referências.
                </p>
              )}
            </div>
          </div>
        )}

        {/* 6. VENDAS */}
        {activeSection === 'vendas' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 overflow-x-auto">
              <h2 className="text-base font-black text-white">Encomendas da loja online ({storeOrders.length})</h2>
              {storeOrders.length === 0 ? (
                <p className="mt-3 text-xs text-slate-400">Ainda não existem encomendas registadas na loja online.</p>
              ) : (
                <table className="mt-4 w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/15 text-slate-300">
                      <th className="py-2 pr-3">Código</th>
                      <th className="py-2 pr-3">Cliente</th>
                      <th className="py-2 pr-3">Pagamento</th>
                      <th className="py-2 pr-3">Estado</th>
                      <th className="py-2">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {storeOrders.map((ord) => (
                      <tr key={ord.orderCode}>
                        <td className="py-2.5 pr-3 font-mono text-[#F5B922]">{ord.orderCode}</td>
                        <td className="py-2.5 pr-3 font-bold text-white">{ord.clientName}</td>
                        <td className="py-2.5 pr-3">{ord.paymentStatus}</td>
                        <td className="py-2.5 pr-3">{ord.orderStatus}</td>
                        <td className="py-2.5 tabular-nums font-bold">{formatMT(ord.totalAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5">
              <h3 className="text-sm font-black text-white">Clientes comerciais acompanhados pela equipa ({internalClients.length})</h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {internalClients.slice(0, 9).map((c) => (
                  <div key={c.clientId} className="rounded-xl bg-[#041838] p-3 text-xs">
                    <p className="font-bold text-white">{c.name}</p>
                    <p className="text-slate-400">{c.department} · {c.status}</p>
                    {c.quoteAmount > 0 && <p className="mt-1 text-[#F5B922]">Orçamento: {formatMT(c.quoteAmount)}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 7. PROJECTOS & OFICINA */}
        {activeSection === 'projectos' && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {([
                ['internos', `Projectos (${projects.length})`],
                ['oficina', `Oficina (${workshopOrders.length})`],
                ['consultoria', `Consultoria TI (${consultancyReqs.length})`],
                ['servicos', `Serviços Informáticos (${serviceOrders.length})`],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setProjSubTab(id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold cursor-pointer ${
                    projSubTab === id
                      ? 'bg-[#F5B922] text-[#041838]'
                      : 'bg-[#0B1F44] text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {projSubTab === 'internos' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form onSubmit={handleSaveProject} className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 space-y-3 lg:col-span-4">
                  <h2 className="text-base font-black text-[#F5B922]">
                    {editingProj ? 'Editar projecto' : 'Novo projecto'}
                  </h2>
                  <input required value={prjTitle} onChange={(e) => setPrjTitle(e.target.value)} placeholder="Título do projecto *" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  <select value={prjDept} onChange={(e) => setPrjDept(e.target.value as DepartmentName)} className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white">
                    {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={prjManagerName} onChange={(e) => setPrjManagerName(e.target.value)} placeholder="Responsável" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                    <input value={prjManagerUid} onChange={(e) => setPrjManagerUid(e.target.value)} placeholder="Auth UID" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs font-mono text-white" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select value={prjStatus} onChange={(e) => setPrjStatus(e.target.value as CompanyProjectStatus)} className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white">
                      {PROJECT_STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <input type="date" value={prjDeadline} onChange={(e) => setPrjDeadline(e.target.value)} className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input type="number" min={0} value={prjBudget} onChange={(e) => setPrjBudget(e.target.value)} placeholder="Orçam. MT" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                    <input type="number" min={0} value={prjCost} onChange={(e) => setPrjCost(e.target.value)} placeholder="Custo MT" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                    <input type="number" min={0} max={100} value={prjProgress} onChange={(e) => setPrjProgress(e.target.value)} placeholder="%" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  </div>
                  <textarea rows={2} value={prjReport} onChange={(e) => setPrjReport(e.target.value)} placeholder="Relatório técnico" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                  <label className="flex items-center gap-2 text-xs">
                    <input type="checkbox" checked={prjApproved} onChange={(e) => setPrjApproved(e.target.checked)} />
                    <span>Entrega aprovada pela Direcção</span>
                  </label>
                  <button type="submit" className="w-full rounded-xl bg-[#F5B922] px-4 py-2 text-xs font-extrabold text-[#041838] cursor-pointer">
                    Guardar projecto
                  </button>
                </form>

                <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 lg:col-span-8 space-y-3">
                  {projects.map((p) => (
                    <div key={p.projectId} className="rounded-xl bg-[#041838] p-4 text-xs">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-white">{p.title}</p>
                          <p className="text-slate-300">
                            {p.department} · {p.status} · {p.progress}% · Prazo: {p.deadline || '--'}
                          </p>
                          <p className="mt-1 text-slate-400">
                            Orçamento: {formatMT(p.budget)} · Custo: {formatMT(p.costSpent)} {p.deliveryApproved ? '· Entrega aprovada' : ''}
                          </p>
                        </div>
                        <div className="flex gap-1.5">
                          <button type="button" onClick={() => {
                            setEditingProj(p);
                            setPrjTitle(p.title);
                            setPrjDept(p.department);
                            setPrjManagerName(p.managerName);
                            setPrjManagerUid(p.managerUid);
                            setPrjStatus(p.status);
                            setPrjBudget(String(p.budget));
                            setPrjCost(String(p.costSpent));
                            setPrjProgress(String(p.progress));
                            setPrjDeadline(p.deadline);
                            setPrjReport(p.technicalReport);
                            setPrjApproved(p.deliveryApproved);
                          }} className="rounded bg-white/10 px-2 py-1 font-bold text-white cursor-pointer">Editar</button>
                          <button type="button" onClick={async () => { await deleteCompanyProjectAdmin(p.projectId); await loadExecutiveData(); }} className="rounded bg-red-900/60 p-1 text-red-200 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {projSubTab === 'oficina' && (
              <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 overflow-x-auto">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-white flex items-center gap-2"><Wrench className="h-4 w-4 text-[#F5B922]" /> Ordens de reparação</h2>
                  <button type="button" onClick={() => onNavigate('oficina-reparacao')} className="text-xs font-bold text-[#F5B922] hover:underline cursor-pointer">Abrir gestão completa da oficina</button>
                </div>
                <table className="mt-4 w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/15 text-slate-300">
                      <th className="py-2 pr-3">Código</th>
                      <th className="py-2 pr-3">Cliente</th>
                      <th className="py-2 pr-3">Equipamento</th>
                      <th className="py-2 pr-3">Técnico</th>
                      <th className="py-2 pr-3">Estado</th>
                      <th className="py-2">Orçamento</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {workshopOrders.map((o) => (
                      <tr key={o.orderCode}>
                        <td className="py-2.5 pr-3 font-mono text-[#F5B922]">{o.orderCode}</td>
                        <td className="py-2.5 pr-3 font-bold text-white">{o.clientName}</td>
                        <td className="py-2.5 pr-3">{o.equipmentBrandModel || o.equipmentType}</td>
                        <td className="py-2.5 pr-3">{o.assignedTechnician || '--'}</td>
                        <td className="py-2.5 pr-3">{o.status}</td>
                        <td className="py-2.5 tabular-nums">{formatMT(o.quoteAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {projSubTab === 'consultoria' && (
              <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 overflow-x-auto">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-white">Pedidos de Consultoria TI</h2>
                  <button type="button" onClick={() => onNavigate('painel-admin')} className="text-xs font-bold text-[#F5B922] hover:underline cursor-pointer">Abrir painel de consultoria</button>
                </div>
                <div className="mt-4 space-y-2">
                  {consultancyReqs.map((r) => (
                    <div key={r.ticketCode} className="rounded-xl bg-[#041838] p-3 text-xs flex justify-between gap-2">
                      <div>
                        <p className="font-bold text-white">{r.clientName} — {r.consultingType}</p>
                        <p className="text-slate-400">{r.ticketCode} · {r.urgency} · {r.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {projSubTab === 'servicos' && (
              <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 overflow-x-auto">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-white">Contratação de Serviços Informáticos</h2>
                  <button type="button" onClick={() => onNavigate('servicos-informaticos')} className="text-xs font-bold text-[#F5B922] hover:underline cursor-pointer">Abrir módulo de serviços</button>
                </div>
                <div className="mt-4 space-y-2">
                  {serviceOrders.map((s) => (
                    <div key={s.orderCode} className="rounded-xl bg-[#041838] p-3 text-xs flex justify-between gap-2">
                      <div>
                        <p className="font-bold text-white">{s.fullName} — {s.serviceName}</p>
                        <p className="text-slate-400">{s.orderCode} · {s.status} · {formatMT(s.quoteAmount)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 8. RELATÓRIOS */}
        {activeSection === 'relatorios' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5">
              <h3 className="text-sm font-black text-[#F5B922]">Relatório de Funcionários</h3>
              <p className="mt-1 text-xs text-slate-300">{employees.length} registos de RH, contratos e salários.</p>
              <button
                type="button"
                onClick={() =>
                  downloadCsvFile(
                    'hd-computer-funcionarios.csv',
                    ['Nome', 'Email', 'Cargo', 'Departamento', 'Contrato', 'Salário MT', 'Estado', 'Avaliação'],
                    employees.map((e) => [e.fullName, e.email, e.roleTitle, e.department, e.contractType, e.baseSalary, e.status, e.performanceScore])
                  )
                }
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#F5B922] px-3.5 py-2 text-xs font-extrabold text-[#041838] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Exportar CSV
              </button>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5">
              <h3 className="text-sm font-black text-[#F5B922]">Relatório Financeiro</h3>
              <p className="mt-1 text-xs text-slate-300">{finance.length} lançamentos de receitas, despesas e salários.</p>
              <button
                type="button"
                onClick={() =>
                  downloadCsvFile(
                    'hd-computer-financeiro.csv',
                    ['Tipo', 'Categoria', 'Departamento', 'Descrição', 'Valor MT', 'Estado'],
                    finance.map((f) => [FINANCE_KIND_LABELS[f.kind], f.category, f.department, f.description, f.amount, f.paymentStatus])
                  )
                }
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#F5B922] px-3.5 py-2 text-xs font-extrabold text-[#041838] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Exportar CSV
              </button>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5">
              <h3 className="text-sm font-black text-[#F5B922]">Relatório de Stock</h3>
              <p className="mt-1 text-xs text-slate-300">{inventory.length} artigos, fornecedores e margens.</p>
              <button
                type="button"
                onClick={() =>
                  downloadCsvFile(
                    'hd-computer-stock.csv',
                    ['SKU', 'Produto', 'Fornecedor', 'Qtd', 'Custo MT', 'Venda MT', 'Vendidos'],
                    inventory.map((i) => [i.sku, i.name, i.supplier, i.quantity, i.costPrice, i.salePrice, i.soldCount])
                  )
                }
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#F5B922] px-3.5 py-2 text-xs font-extrabold text-[#041838] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Exportar CSV
              </button>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5">
              <h3 className="text-sm font-black text-[#F5B922]">Cópia de Segurança Global</h3>
              <p className="mt-1 text-xs text-slate-300">Backup JSON completo da gestão empresarial.</p>
              <button
                type="button"
                onClick={() => void handleExportBackup()}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-[#041838] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Descarregar JSON
              </button>
            </div>
          </div>
        )}

        {/* 9. CONFIGURAÇÕES & SEGURANÇA */}
        {activeSection === 'configuracoes' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleSaveSettings} className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 space-y-3 lg:col-span-6">
              <h2 className="text-base font-black text-[#F5B922]">Gestão institucional & acessos</h2>
              <div className="grid grid-cols-2 gap-2">
                <input value={cfgName} onChange={(e) => setCfgName(e.target.value)} placeholder="Nome da empresa" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                <input value={cfgTagline} onChange={(e) => setCfgTagline(e.target.value)} placeholder="Lema" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input value={cfgEmail} onChange={(e) => setCfgEmail(e.target.value)} placeholder="E-mail oficial" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
                <input value={cfgPhone} onChange={(e) => setCfgPhone(e.target.value)} placeholder="Telefone oficial" className="rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
              </div>
              <input value={cfgAddress} onChange={(e) => setCfgAddress(e.target.value)} placeholder="Endereço" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
              <input value={cfgSchedule} onChange={(e) => setCfgSchedule(e.target.value)} placeholder="Horário" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
              <textarea rows={2} value={cfgNotice} onChange={(e) => setCfgNotice(e.target.value)} placeholder="Aviso institucional (exibido no painel dos funcionários)" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
              <textarea rows={2} value={cfgPartners} onChange={(e) => setCfgPartners(e.target.value)} placeholder="Fornecedores e parceiros institucionais" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
              <textarea rows={2} value={cfgPolicy} onChange={(e) => setCfgPolicy(e.target.value)} placeholder="Política de acesso e perfis de segurança" className="w-full rounded-xl border border-white/15 bg-[#041838] px-3 py-2 text-xs text-white" />
              <button type="submit" className="w-full rounded-xl bg-[#F5B922] px-4 py-2 text-xs font-extrabold text-[#041838] cursor-pointer">
                Guardar configurações
              </button>
            </form>

            <div className="space-y-4 lg:col-span-6">
              <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-white">Histórico de operações (Auditoria)</h2>
                  <button
                    type="button"
                    onClick={() => void handleExportBackup()}
                    className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-bold text-[#F5B922] cursor-pointer"
                  >
                    Backup JSON
                  </button>
                </div>
                {settings?.lastBackupIso && (
                  <p className="mt-1 text-[11px] text-slate-400">
                    Último backup: {settings.lastBackupIso.replace('T', ' ').slice(0, 19)}
                  </p>
                )}
                <ul className="mt-3 max-h-[340px] space-y-2 overflow-y-auto pr-1 text-xs">
                  {auditLogs.length === 0 ? (
                    <li className="text-slate-400">Sem registos de auditoria ainda.</li>
                  ) : (
                    auditLogs.map((log) => (
                      <li key={log.logId} className="rounded-lg bg-[#041838] p-2.5">
                        <p className="font-bold text-white">
                          {log.module} · {log.action}
                        </p>
                        <p className="text-slate-300">{log.details}</p>
                        <p className="text-[10px] text-slate-500">{log.actorEmail}</p>
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0B1F44] p-5 text-xs">
                <h3 className="text-sm font-black text-white">Mensagens internas recentes ({messages.length})</h3>
                <ul className="mt-2 max-h-[160px] space-y-1.5 overflow-y-auto">
                  {messages.slice(0, 10).map((m) => (
                    <li key={m.messageId} className="rounded-lg bg-[#041838] p-2">
                      <strong className="text-[#F5B922]">{m.kind}:</strong> {m.title} — {m.senderName}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
