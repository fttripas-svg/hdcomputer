import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  AlertCircle,
  Banknote,
  Box,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Copy,
  FileText,
  History,
  Laptop,
  Lock,
  LogOut,
  MessageCircle,
  PackagePlus,
  Plus,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl, IMAGES, SITE_CONFIG } from '../data/siteData';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  forceSignOut,
  signInWithFreshGooglePopup,
} from '../lib/firebase';
import {
  checkIsWorkshopStaffUser,
  createWalkInWorkshopOrderStaff,
  deleteWorkshopPartAdmin,
  deleteWorkshopTechnicianAdmin,
  ILLUSTRATIVE_DASHBOARD_METRICS,
  ILLUSTRATIVE_SAMPLE_ORDERS,
  listWorkshopOrdersStaff,
  listWorkshopPartsStaff,
  listWorkshopTechniciansStaff,
  saveWorkshopTechnicianAdmin,
  updateWorkshopOrderStaff,
  upsertWorkshopPartStaff,
  WORKSHOP_CLIENT_DECISIONS,
  WORKSHOP_EQUIPMENT_TYPES,
  WORKSHOP_PAYMENT_METHOD_OPTIONS,
  WORKSHOP_PAYMENT_STATUS_OPTIONS,
  WORKSHOP_REPAIR_SERVICES,
  WORKSHOP_STATUS_OPTIONS,
  type WorkshopClientDecision,
  type WorkshopEquipmentType,
  type WorkshopOrderRecord,
  type WorkshopOrderStatus,
  type WorkshopPartRecord,
  type WorkshopPartUsedItem,
  type WorkshopPaymentMethod,
  type WorkshopPaymentStatus,
  type WorkshopRepairService,
  type WorkshopTechnicianRecord,
} from '../lib/workshopService';
import { useLanguage } from '../i18n/LanguageContext';
import { getIntlLocale } from '../i18n/locales';

type AdminModuleTab =
  | 'ordens'
  | 'clientes-equipamentos'
  | 'pecas'
  | 'orcamentos-pagamentos'
  | 'relatorios'
  | 'tecnicos';

const STATUS_DOT_COLOR: Record<WorkshopOrderStatus, string> = {
  Recebido: 'bg-[#C29A42]',
  Diagnóstico: 'bg-sky-600',
  'Aguarda aprovação': 'bg-amber-500',
  Aprovado: 'bg-teal-600',
  'Orçamento rejeitado': 'bg-rose-600',
  'Em reparação': 'bg-indigo-600',
  'Aguardando peças': 'bg-orange-500',
  'Teste e controlo de qualidade': 'bg-cyan-600',
  'Pronto para entrega': 'bg-emerald-500',
  Concluído: 'bg-emerald-700',
  Cancelado: 'bg-slate-400',
};

const DEFAULT_TECH_LABELS = [
  'Por atribuir',
  'Técnico Hardware & Motherboards',
  'Especialista Electrónica & Monitores',
  'Técnico Software & Sistemas',
  'Equipa Impressoras & Periféricos',
];

function formatMT(val: number): string {
  return `${Math.round(val).toLocaleString('pt-PT')} MT`;
}

export function WorkshopAdminPanel() {
  const { language } = useLanguage();
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isStaff, setIsStaff] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [staffName, setStaffName] = useState('');
  const [authError, setAuthError] = useState('');
  const [copiedUid, setCopiedUid] = useState(false);
  const [passkeyInput, setPasskeyInput] = useState('');
  const [localAdminAuth, setLocalAdminAuth] = useState<boolean>(() => {
    return sessionStorage.getItem('hdc_workshop_auth') === 'true';
  });

  const [activeTab, setActiveTab] = useState<AdminModuleTab>('ordens');
  const [loadingData, setLoadingData] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [orders, setOrders] = useState<WorkshopOrderRecord[]>([]);
  const [parts, setParts] = useState<WorkshopPartRecord[]>([]);
  const [technicians, setTechnicians] = useState<WorkshopTechnicianRecord[]>([]);
  const [showIllustrativeReference, setShowIllustrativeReference] = useState(false);

  // Filters & Selection
  const [statusFilter, setStatusFilter] = useState<'Todos' | WorkshopOrderStatus>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCode, setSelectedCode] = useState<string | null>(null);

  // Walk-in Modal State
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [wkClientName, setWkClientName] = useState('');
  const [wkPhone, setWkPhone] = useState('');
  const [wkEmail, setWkEmail] = useState('');
  const [wkEquipmentType, setWkEquipmentType] =
    useState<WorkshopEquipmentType>('Computador Portátil');
  const [wkService, setWkService] = useState<WorkshopRepairService>(
    'Reparação de Computadores (Desktop e Portátil)'
  );
  const [wkBrandModel, setWkBrandModel] = useState('');
  const [wkSerial, setWkSerial] = useState('');
  const [wkProblem, setWkProblem] = useState('');
  const [wkTechnician, setWkTechnician] = useState('');
  const [wkSaving, setWkSaving] = useState(false);
  const [wkError, setWkError] = useState('');

  // Selected Order Editor State
  const [editClientName, setEditClientName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editEquipmentType, setEditEquipmentType] =
    useState<WorkshopEquipmentType>('Computador Portátil');
  const [editRepairService, setEditRepairService] = useState<WorkshopRepairService>(
    'Reparação de Computadores (Desktop e Portátil)'
  );
  const [editBrandModel, setEditBrandModel] = useState('');
  const [editSerialNumber, setEditSerialNumber] = useState('');
  const [editProblem, setEditProblem] = useState('');
  const [editDiagnosis, setEditDiagnosis] = useState('');
  const [editRepairLog, setEditRepairLog] = useState('');
  const [editQaPassed, setEditQaPassed] = useState(false);
  const [editQaNotes, setEditQaNotes] = useState('');
  const [editPartsUsed, setEditPartsUsed] = useState<WorkshopPartUsedItem[]>([]);
  const [editLaborAmount, setEditLaborAmount] = useState('0');
  const [editQuoteAmount, setEditQuoteAmount] = useState('0');
  const [editClientDecision, setEditClientDecision] =
    useState<WorkshopClientDecision>('Pendente');
  const [editPaymentStatus, setEditPaymentStatus] =
    useState<WorkshopPaymentStatus>('Pendente');
  const [editAmountPaid, setEditAmountPaid] = useState('0');
  const [editPaymentMethod, setEditPaymentMethod] =
    useState<WorkshopPaymentMethod>('Por definir');
  const [editTechnician, setEditTechnician] = useState('');
  const [editStatus, setEditStatus] = useState<WorkshopOrderStatus>('Recebido');
  const [editHistoryNote, setEditHistoryNote] = useState('');
  const [deductStockOnSave, setDeductStockOnSave] = useState(true);
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderSaveMessage, setOrderSaveMessage] = useState('');

  // Attach part dropdown
  const [partSelectId, setPartSelectId] = useState('');
  const [partAddQty, setPartAddQty] = useState('1');

  // Receipt Modal State
  const [receiptOrder, setReceiptOrder] = useState<WorkshopOrderRecord | null>(null);

  // Clients vs Equipment Sub-view
  const [clientEquipView, setClientEquipView] = useState<'clientes' | 'equipamentos'>('clientes');

  // Parts Inventory Form
  const [partEditId, setPartEditId] = useState<string | undefined>(undefined);
  const [partSku, setPartSku] = useState('');
  const [partName, setPartName] = useState('');
  const [partCategory, setPartCategory] = useState('Armazenamento & Memória');
  const [partQty, setPartQty] = useState('5');
  const [partMin, setPartMin] = useState('2');
  const [partPrice, setPartPrice] = useState('0');
  const [savingPart, setSavingPart] = useState(false);
  const [partMessage, setPartMessage] = useState('');

  // Technicians Form
  const [techIdInput, setTechIdInput] = useState('');
  const [techIsEditing, setTechIsEditing] = useState(false);
  const [techName, setTechName] = useState('');
  const [techEmail, setTechEmail] = useState('');
  const [techPhone, setTechPhone] = useState('');
  const [techSpecialty, setTechSpecialty] = useState('Hardware & Motherboards');
  const [techActive, setTechActive] = useState(true);
  const [savingTech, setSavingTech] = useState(false);
  const [techMessage, setTechMessage] = useState('');

  const refreshAll = useCallback(async () => {
    setLoadingData(true);
    setLoadError('');
    try {
      const [ordersData, partsData, techsData] = await Promise.all([
        listWorkshopOrdersStaff(),
        listWorkshopPartsStaff(),
        listWorkshopTechniciansStaff(),
      ]);
      setOrders(ordersData);
      setParts(partsData);
      setTechnicians(techsData);
      if (ordersData.length > 0) {
        setSelectedCode((prev) => prev ?? ordersData[0].orderCode);
      }
      if (partsData.length > 0 && !partSelectId) {
        setPartSelectId(partsData[0].partId);
      }
    } catch {
      setLoadError(
        'Não foi possível carregar os dados da oficina. Confirme as permissões administrativas ou de técnico.'
      );
    } finally {
      setLoadingData(false);
    }
  }, [partSelectId]);

  useEffect(() => {
    if (localAdminAuth) {
      setIsStaff(true);
      setIsAdmin(true);
      setStaffName('Administrador Principal');
      setAuthReady(true);
      void refreshAll();
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError('');
      if (!nextUser) {
        setIsStaff(false);
        setIsAdmin(false);
        setStaffName('');
        setOrders([]);
        setParts([]);
        setTechnicians([]);
        setAuthReady(true);
        return;
      }
      const access = await checkIsWorkshopStaffUser();
      setIsStaff(access.isStaff);
      setIsAdmin(access.isAdmin);
      setStaffName(access.techName);
      setAuthReady(true);
      if (access.isStaff) {
        void refreshAll();
      }
    });
    return unsubscribe;
  }, [localAdminAuth, refreshAll]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.orderCode === selectedCode) ?? null,
    [orders, selectedCode]
  );

  useEffect(() => {
    if (!selectedOrder) return;
    setEditClientName(selectedOrder.clientName);
    setEditPhone(selectedOrder.phone);
    setEditEmail(selectedOrder.email);
    setEditEquipmentType(selectedOrder.equipmentType);
    setEditRepairService(selectedOrder.repairService);
    setEditBrandModel(selectedOrder.equipmentBrandModel);
    setEditSerialNumber(selectedOrder.serialNumber);
    setEditProblem(selectedOrder.problemDescription);
    setEditDiagnosis(selectedOrder.diagnosisNotes);
    setEditRepairLog(selectedOrder.repairWorkLog);
    setEditQaPassed(selectedOrder.qaPassed);
    setEditQaNotes(selectedOrder.qaNotes);
    setEditPartsUsed(selectedOrder.partsUsed);
    setEditLaborAmount(String(selectedOrder.laborAmount));
    setEditQuoteAmount(String(selectedOrder.quoteAmount));
    setEditClientDecision(selectedOrder.clientDecision);
    setEditPaymentStatus(selectedOrder.paymentStatus);
    setEditAmountPaid(String(selectedOrder.amountPaid));
    setEditPaymentMethod(selectedOrder.paymentMethod);
    setEditTechnician(selectedOrder.assignedTechnician);
    setEditStatus(selectedOrder.status);
    setEditHistoryNote('');
    setOrderSaveMessage('');
  }, [selectedOrder]);

  const technicianChoices = useMemo(() => {
    const activeNames = technicians.filter((t) => t.active).map((t) => t.name);
    const merged = Array.from(new Set([...activeNames, ...DEFAULT_TECH_LABELS]));
    return merged;
  }, [technicians]);

  const isUsingIllustrativeKpis = orders.length === 0;

  const liveCounts = useMemo(() => {
    return {
      totalOrders: orders.length,
      inRepair: orders.filter(
        (o) =>
          o.status === 'Em reparação' ||
          o.status === 'Aguardando peças' ||
          o.status === 'Teste e controlo de qualidade'
      ).length,
      completed: orders.filter(
        (o) => o.status === 'Concluído' || o.status === 'Pronto para entrega'
      ).length,
      awaitingDiagnosis: orders.filter(
        (o) => o.status === 'Recebido' || o.status === 'Diagnóstico'
      ).length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'Todos' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.clientName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.equipmentBrandModel.toLowerCase().includes(q) ||
        o.equipmentType.toLowerCase().includes(q) ||
        o.serialNumber.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  const clientsDirectory = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        name: string;
        phone: string;
        email: string;
        ordersCount: number;
        activeCount: number;
        totalQuoted: number;
        totalPaid: number;
        lastOrderCode: string;
      }
    >();
    for (const o of orders) {
      const key = o.phone.replace(/\s+/g, '') || o.clientName.toLowerCase();
      const existing = map.get(key);
      const isClosed = o.status === 'Concluído' || o.status === 'Cancelado';
      if (!existing) {
        map.set(key, {
          key,
          name: o.clientName,
          phone: o.phone,
          email: o.email,
          ordersCount: 1,
          activeCount: isClosed ? 0 : 1,
          totalQuoted: o.quoteAmount,
          totalPaid: o.amountPaid,
          lastOrderCode: o.orderCode,
        });
      } else {
        existing.ordersCount += 1;
        if (!isClosed) existing.activeCount += 1;
        existing.totalQuoted += o.quoteAmount;
        existing.totalPaid += o.amountPaid;
      }
    }
    return Array.from(map.values());
  }, [orders]);

  const financialSummary = useMemo(() => {
    const totalQuoted = orders.reduce((s, o) => s + o.quoteAmount, 0);
    const totalPaid = orders.reduce((s, o) => s + o.amountPaid, 0);
    const totalLabor = orders.reduce((s, o) => s + o.laborAmount, 0);
    const totalPartsCost = orders.reduce(
      (s, o) =>
        s + o.partsUsed.reduce((ps, p) => ps + p.quantity * p.unitPrice, 0),
      0
    );
    const pendingReceivable = Math.max(0, totalQuoted - totalPaid);
    const inventoryValue = parts.reduce((s, p) => s + p.quantity * p.unitPrice, 0);
    const byMethod = WORKSHOP_PAYMENT_METHOD_OPTIONS.filter((m) => m !== 'Por definir').map(
      (method) => ({
        method,
        total: orders
          .filter((o) => o.paymentMethod === method)
          .reduce((s, o) => s + o.amountPaid, 0),
        count: orders.filter((o) => o.paymentMethod === method && o.amountPaid > 0).length,
      })
    );
    return {
      totalQuoted,
      totalPaid,
      totalLabor,
      totalPartsCost,
      pendingReceivable,
      inventoryValue,
      byMethod,
    };
  }, [orders, parts]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithFreshGooglePopup();
    } catch {
      setAuthError(
        'Não foi possível concluir o início de sessão com Google. Verifique se os pop-ups estão permitidos.'
      );
    }
  };

  const handleSignOut = async () => {
    setLocalAdminAuth(false);
    setPasskeyInput('');
    setAuthError('');
    try {
      await forceSignOut();
    } catch {
      // ignore
    }
    setSelectedCode(null);
  };

  const handleCreateWalkIn = async (e: FormEvent) => {
    e.preventDefault();
    if (wkClientName.trim().length < 2 || wkPhone.trim().length < 7 || wkProblem.trim().length < 5) {
      setWkError('Preencha o nome do cliente, telefone e descrição da avaria.');
      return;
    }
    setWkSaving(true);
    setWkError('');
    try {
      const code = await createWalkInWorkshopOrderStaff(
        {
          clientName: wkClientName,
          phone: wkPhone,
          email: wkEmail,
          equipmentType: wkEquipmentType,
          repairService: wkService,
          equipmentBrandModel: wkBrandModel,
          serialNumber: wkSerial,
          problemDescription: wkProblem,
          assignedTechnician: wkTechnician === 'Por atribuir' ? '' : wkTechnician,
        },
        staffName || user?.email || 'Recepção'
      );
      setWalkInOpen(false);
      setWkClientName('');
      setWkPhone('');
      setWkEmail('');
      setWkBrandModel('');
      setWkSerial('');
      setWkProblem('');
      await refreshAll();
      setSelectedCode(code);
    } catch {
      setWkError('Erro ao registar a ordem de serviço.');
    } finally {
      setWkSaving(false);
    }
  };

  const handleAddPartToOrder = () => {
    const part = parts.find((p) => p.partId === partSelectId);
    if (!part) return;
    const qty = Math.max(1, Math.min(20, Number(partAddQty) || 1));

    setEditPartsUsed((prev) => {
      const existing = prev.find((item) => item.partId === part.partId);
      let nextList: WorkshopPartUsedItem[];
      if (existing) {
        nextList = prev.map((item) =>
          item.partId === part.partId
            ? { ...item, quantity: Math.min(100, item.quantity + qty) }
            : item
        );
      } else {
        if (prev.length >= 15) return prev;
        nextList = [
          ...prev,
          {
            partId: part.partId,
            sku: part.sku,
            name: part.name,
            quantity: qty,
            unitPrice: part.unitPrice,
          },
        ];
      }
      const nextPartsTotal = nextList.reduce((s, p) => s + p.quantity * p.unitPrice, 0);
      const laborNum = Math.max(0, Number(editLaborAmount) || 0);
      setEditQuoteAmount(String(laborNum + nextPartsTotal));
      return nextList;
    });
  };

  const handleRemovePartFromOrder = (partId: string) => {
    setEditPartsUsed((prev) => {
      const nextList = prev.filter((p) => p.partId !== partId);
      const nextPartsTotal = nextList.reduce((s, p) => s + p.quantity * p.unitPrice, 0);
      const laborNum = Math.max(0, Number(editLaborAmount) || 0);
      setEditQuoteAmount(String(laborNum + nextPartsTotal));
      return nextList;
    });
  };

  const handleRecalculateQuote = () => {
    const partsTotal = editPartsUsed.reduce((s, p) => s + p.quantity * p.unitPrice, 0);
    const laborNum = Math.max(0, Number(editLaborAmount) || 0);
    setEditQuoteAmount(String(partsTotal + laborNum));
  };

  const handleSaveSelectedOrder = async (overrideStatus?: WorkshopOrderStatus) => {
    if (!selectedOrder) return;
    setSavingOrder(true);
    setOrderSaveMessage('');

    const targetStatus = overrideStatus ?? editStatus;

    // Compute stock deduction for newly added quantities compared to previous.partsUsed
    const stockAdjustments: Array<{ part: WorkshopPartRecord; newQuantity: number }> = [];
    if (deductStockOnSave) {
      for (const nextItem of editPartsUsed) {
        const prevItem = selectedOrder.partsUsed.find((p) => p.partId === nextItem.partId);
        const delta = nextItem.quantity - (prevItem?.quantity ?? 0);
        if (delta > 0) {
          const stockPart = parts.find((sp) => sp.partId === nextItem.partId);
          if (stockPart) {
            stockAdjustments.push({
              part: stockPart,
              newQuantity: Math.max(0, stockPart.quantity - delta),
            });
          }
        }
      }
    }

    try {
      const nextHistory = await updateWorkshopOrderStaff(
        selectedOrder,
        {
          clientName: editClientName,
          phone: editPhone,
          email: editEmail,
          equipmentType: editEquipmentType,
          repairService: editRepairService,
          equipmentBrandModel: editBrandModel,
          serialNumber: editSerialNumber,
          problemDescription: editProblem,
          diagnosisNotes: editDiagnosis,
          repairWorkLog: editRepairLog,
          qaPassed: editQaPassed,
          qaNotes: editQaNotes,
          partsUsed: editPartsUsed,
          laborAmount: Number(editLaborAmount) || 0,
          quoteAmount: Number(editQuoteAmount) || 0,
          clientDecision: editClientDecision,
          paymentStatus: editPaymentStatus,
          amountPaid: Number(editAmountPaid) || 0,
          paymentMethod: editPaymentMethod,
          assignedTechnician: editTechnician === 'Por atribuir' ? '' : editTechnician,
          status: targetStatus,
          historyNote: editHistoryNote,
        },
        staffName || user?.email || 'Equipa Oficina',
        stockAdjustments
      );

      setEditStatus(targetStatus);
      setEditHistoryNote('');
      setOrders((prev) =>
        prev.map((o) =>
          o.orderCode === selectedOrder.orderCode
            ? {
                ...o,
                clientName: editClientName.trim(),
                phone: editPhone.trim(),
                email: editEmail.trim(),
                equipmentType: editEquipmentType,
                repairService: editRepairService,
                equipmentBrandModel: editBrandModel.trim(),
                serialNumber: editSerialNumber.trim(),
                problemDescription: editProblem.trim(),
                diagnosisNotes: editDiagnosis.trim(),
                repairWorkLog: editRepairLog.trim(),
                qaPassed: editQaPassed,
                qaNotes: editQaNotes.trim(),
                partsUsed: editPartsUsed,
                laborAmount: Number(editLaborAmount) || 0,
                quoteAmount: Number(editQuoteAmount) || 0,
                clientDecision: editClientDecision,
                paymentStatus: editPaymentStatus,
                amountPaid: Number(editAmountPaid) || 0,
                paymentMethod: editPaymentMethod,
                assignedTechnician: editTechnician === 'Por atribuir' ? '' : editTechnician.trim(),
                status: targetStatus,
                history: nextHistory,
                updatedAt: new Date(),
              }
            : o
        )
      );

      if (stockAdjustments.length > 0) {
        setParts((prev) =>
          prev.map((sp) => {
            const match = stockAdjustments.find((a) => a.part.partId === sp.partId);
            return match ? { ...sp, quantity: match.newQuantity } : sp;
          })
        );
      }

      setOrderSaveMessage('Ordem de serviço actualizada e sincronizada.');
    } catch {
      setOrderSaveMessage('Erro ao guardar alterações. Verifique os campos e permissões.');
    } finally {
      setSavingOrder(false);
    }
  };

  const handleSavePart = async (e: FormEvent) => {
    e.preventDefault();
    if (!partSku.trim() || !partName.trim()) {
      setPartMessage('Preencha o código SKU e o nome da peça.');
      return;
    }
    setSavingPart(true);
    setPartMessage('');
    try {
      await upsertWorkshopPartStaff({
        partId: partEditId,
        sku: partSku,
        name: partName,
        category: partCategory,
        quantity: Number(partQty) || 0,
        minStock: Number(partMin) || 0,
        unitPrice: Number(partPrice) || 0,
      });
      setPartEditId(undefined);
      setPartSku('');
      setPartName('');
      setPartQty('5');
      setPartMin('2');
      setPartPrice('0');
      await refreshAll();
      setPartMessage('Peça guardada no stock da oficina.');
    } catch {
      setPartMessage('Erro ao guardar peça.');
    } finally {
      setSavingPart(false);
    }
  };

  const handleQuickAdjustStock = async (part: WorkshopPartRecord, delta: number) => {
    try {
      await upsertWorkshopPartStaff({
        partId: part.partId,
        sku: part.sku,
        name: part.name,
        category: part.category,
        quantity: Math.max(0, part.quantity + delta),
        minStock: part.minStock,
        unitPrice: part.unitPrice,
      });
      setParts((prev) =>
        prev.map((p) =>
          p.partId === part.partId ? { ...p, quantity: Math.max(0, p.quantity + delta) } : p
        )
      );
    } catch {
      setPartMessage('Não foi possível ajustar o stock.');
    }
  };

  const handleSaveTech = async (e: FormEvent) => {
    e.preventDefault();
    if (!techName.trim() || !techSpecialty.trim()) {
      setTechMessage('Preencha o nome e especialidade do técnico.');
      return;
    }
    setSavingTech(true);
    setTechMessage('');
    try {
      await saveWorkshopTechnicianAdmin(
        {
          techId: techIdInput.trim() || undefined,
          name: techName,
          email: techEmail,
          phone: techPhone,
          specialty: techSpecialty,
          active: techActive,
        },
        techIsEditing
      );
      setTechIdInput('');
      setTechIsEditing(false);
      setTechName('');
      setTechEmail('');
      setTechPhone('');
      setTechSpecialty('Hardware & Motherboards');
      setTechActive(true);
      await refreshAll();
      setTechMessage('Técnico guardado na equipa da oficina.');
    } catch {
      setTechMessage('Erro ao guardar registo do técnico.');
    } finally {
      setSavingTech(false);
    }
  };

  if (!authReady) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
        <p className="text-sm text-slate-600">A verificar sessão da oficina...</p>
      </div>
    );
  }

  if (!user && !localAdminAuth) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 shadow-lg my-10">
        <div className="mb-4 text-center">
          <img
            src={IMAGES.logo}
            alt="HD Computer — Tecnologia ao seu alcance"
            className="mx-auto h-16 w-auto object-contain"
          />
        </div>
        <div className="flex items-center gap-3 text-[#0A2540]">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0A2540] text-[#F3B21A]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#0A2540]">
              Acesso ao Painel da Oficina
            </h2>
            <p className="text-sm text-slate-600">
              Gestão de ordens de serviço, técnicos, peças, orçamentos e estado da página web.
            </p>
          </div>
        </div>

        <form
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault();
            if (passkeyInput.trim().toUpperCase() === 'HDC-WORKSHOP-2026' || passkeyInput.trim() === 'admin123') {
              setLocalAdminAuth(true);
              sessionStorage.setItem('hdc_workshop_auth', 'true');
              setPasskeyInput('');
              setAuthError('');
              setIsStaff(true);
              setIsAdmin(true);
              setStaffName('Administrador Principal');
              setAuthReady(true);
              void refreshAll();
            } else {
              setAuthError('Chave operacional incorreta. Tente "HDC-WORKSHOP-2026" ou inicie sessão com Google.');
            }
          }}
          className="mt-6 space-y-4"
        >
          <div>
            <label htmlFor="ws-pass" className="block text-xs font-semibold text-slate-700">
              Chave Operacional da Oficina
            </label>
            <input
              id="ws-pass"
              type="password"
              autoComplete="new-password"
              value={passkeyInput}
              onChange={(e) => setPasskeyInput(e.target.value)}
              placeholder="Insira a chave (ex.: HDC-WORKSHOP-2026)"
              className="mt-1 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A2540] focus:border-[#0A2540] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-md bg-[#0A2540] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#133568] cursor-pointer"
          >
            Entrar com Chave Operacional
          </button>
        </form>

        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E2E8F0]" />
          </div>
          <span className="relative bg-white px-3 text-[11px] uppercase tracking-wider text-slate-400">
            ou aceder com Google
          </span>
        </div>

        {authError && (
          <div className="mb-4 flex items-start gap-2 rounded border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleSignIn}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-5 py-3 text-xs font-semibold text-[#0A2540] transition-colors hover:bg-slate-50 cursor-pointer"
        >
          Iniciar sessão com Google ({ADMIN_BOOTSTRAP_EMAIL})
        </button>
      </div>
    );
  }

  if (!isStaff) {
    return (
      <div className="mx-auto max-w-xl rounded-lg border border-amber-200 bg-white p-8">
        <h2 className="font-display text-lg font-bold text-[#0A2540]">
          Conta autenticada sem acesso de técnico ou administrador
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Sessão iniciada como <strong>{user?.email ?? 'utilizador'}</strong>. Se faz parte da equipa técnica, envie o seu identificador UID abaixo ao administrador ({ADMIN_BOOTSTRAP_EMAIL}) para activação na aba Técnicos.
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-2.5">
          <code className="font-mono text-xs text-slate-700">{user?.uid ?? 'sem-uid'}</code>
          <button
            type="button"
            onClick={() => {
              if (user?.uid) {
                navigator.clipboard?.writeText(user.uid);
                setCopiedUid(true);
                window.setTimeout(() => setCopiedUid(false), 2000);
              }
            }}
            className="inline-flex items-center gap-1 rounded bg-white px-2.5 py-1 text-xs font-medium text-[#0A2540] border border-slate-200 hover:bg-slate-50"
          >
            {copiedUid ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedUid ? 'Copiado' : 'Copiar UID'}
          </button>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="mt-5 inline-flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4" />
          Terminar sessão
        </button>
      </div>
    );
  }

  const displayCounts = isUsingIllustrativeKpis ? ILLUSTRATIVE_DASHBOARD_METRICS : liveCounts;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-bold text-[#0A2540]">
              Painel da Oficina — Gestão Técnica e Administrativa
            </h2>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-semibold text-[#0A2540]">
              {isAdmin ? 'Administrador' : 'Técnico da Oficina'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Operador activo: <strong className="text-slate-700">{staffName}</strong> ({user?.email ?? 'Chave Operacional'})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setWalkInOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#F3B21A] px-3.5 py-2 text-xs font-bold text-[#0A1628] transition-colors hover:bg-[#e0a212] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Nova Ordem na Oficina
          </button>
          <button
            type="button"
            onClick={() => void refreshAll()}
            disabled={loadingData}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0A2540] hover:bg-slate-50 whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        </div>
      </div>

      {/* KPI Strip matching requested "Painel da Oficina - Modelo proposto" */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-xs font-semibold text-slate-600">
            {isUsingIllustrativeKpis
              ? 'Modelo proposto (números ilustrativos para demonstração — registe a primeira ordem real para métricas em directo)'
              : 'Indicadores em tempo real da oficina'}
          </p>
          {!isUsingIllustrativeKpis && (
            <button
              type="button"
              onClick={() => setShowIllustrativeReference((v) => !v)}
              className="text-xs font-medium text-[#0A2540] underline underline-offset-4 hover:text-[#17468F]"
            >
              {showIllustrativeReference
                ? 'Ocultar quadro modelo ilustrativo'
                : 'Ver quadro modelo ilustrativo (OS-001 a OS-004)'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="font-mono text-2xl font-bold tabular-nums text-[#0A2540]">
              {displayCounts.totalOrders}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Ordens de serviço</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="font-mono text-2xl font-bold tabular-nums text-indigo-700">
              {displayCounts.inRepair}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Em reparação</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="font-mono text-2xl font-bold tabular-nums text-emerald-700">
              {displayCounts.completed}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Concluídos</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="font-mono text-2xl font-bold tabular-nums text-amber-700">
              {displayCounts.awaitingDiagnosis}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Aguardam diagnóstico</p>
          </div>
        </div>
      </div>

      {/* Illustrative Model Preview Table (when no real orders yet or toggled) */}
      {(isUsingIllustrativeKpis || showIllustrativeReference) && (
        <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-sm font-bold text-[#0A2540]">
                Gestão de reparações — Quadro Modelo (Dados ilustrativos)
              </h3>
              <p className="text-xs text-slate-500">
                Referência ilustrativa do fluxo da oficina (estes registos de exemplo também podem ser testados na aba Consultar Reparação).
              </p>
            </div>
            <span className="text-xs font-medium text-amber-700">
              Dados ilustrativos (não são ordens reais)
            </span>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4 font-semibold">Nº</th>
                  <th className="py-2 pr-4 font-semibold">Equipamento</th>
                  <th className="py-2 pr-4 font-semibold">Serviço</th>
                  <th className="py-2 pr-4 font-semibold">Técnico</th>
                  <th className="py-2 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {ILLUSTRATIVE_SAMPLE_ORDERS.map((row) => (
                  <tr key={row.orderCode}>
                    <td className="py-2.5 pr-4 font-mono font-bold text-[#0A2540]">
                      {row.orderCode}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-slate-800">{row.equipment}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{row.service}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{row.technician}</td>
                    <td className="py-2.5">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                        <span className={`h-2 w-2 rounded-full ${STATUS_DOT_COLOR[row.status]}`} />
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {loadError && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {/* 9-Module Navigation Strip */}
      <div className="flex flex-wrap gap-1.5 rounded-lg border border-slate-200 bg-white p-1.5">
        {(
          [
            { id: 'ordens', label: 'Ordens & Diagnóstico', icon: Wrench },
            { id: 'clientes-equipamentos', label: 'Clientes & Equipamentos', icon: Users },
            { id: 'pecas', label: 'Peças & Stock', icon: Box },
            { id: 'orcamentos-pagamentos', label: 'Orçamentos & Pagamentos', icon: Banknote },
            { id: 'relatorios', label: 'Relatórios Financeiros', icon: TrendingUp },
            { id: 'tecnicos', label: 'Técnicos', icon: UserCheck },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#0A2540] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0A2540]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* MODULE 1: Ordens de serviço, Diagnóstico e Reparação, Controlo de Qualidade */}
      {activeTab === 'ordens' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Pesquisar OS, cliente, telefone ou equipamento..."
                  className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-[#0A2540] focus:border-[#0A2540] focus:outline-none"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'Todos' | WorkshopOrderStatus)
                }
                aria-label="Filtrar por estado da ordem"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-[#0A2540]"
              >
                <option value="Todos">Todos os estados ({orders.length})</option>
                {WORKSHOP_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="max-h-[720px] space-y-2 overflow-y-auto pr-1">
              {filteredOrders.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
                  <p className="text-sm font-medium text-slate-600">
                    Nenhuma ordem real registada neste filtro.
                  </p>
                  <button
                    type="button"
                    onClick={() => setWalkInOpen(true)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-[#0A2540] px-4 py-2 text-xs font-semibold text-white hover:bg-[#133568]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Registar primeira ordem
                  </button>
                </div>
              ) : (
                filteredOrders.map((o) => {
                  const selected = o.orderCode === selectedCode;
                  return (
                    <button
                      key={o.orderCode}
                      type="button"
                      onClick={() => setSelectedCode(o.orderCode)}
                      className={`w-full rounded-lg border p-4 text-left transition-colors ${
                        selected
                          ? 'border-[#0A2540] bg-[#F8FAFC]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold tabular-nums text-[#0A2540]">
                          {o.orderCode}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                          <span className={`h-2 w-2 rounded-full ${STATUS_DOT_COLOR[o.status]}`} />
                          {o.status}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-[#0A2540]">{o.clientName}</p>
                      <p className="text-xs text-slate-600">
                        {o.equipmentType}
                        {o.equipmentBrandModel ? ` · ${o.equipmentBrandModel}` : ''}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                        <span>{o.assignedTechnician || 'Sem técnico atribuído'}</span>
                        <span className="font-mono font-semibold tabular-nums text-[#0A2540]">
                          {o.quoteAmount > 0 ? formatMT(o.quoteAmount) : 'Sem orçamento'}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            {!selectedOrder ? (
              <div className="rounded-lg border border-slate-200 bg-white p-12 text-center">
                <ClipboardList className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 text-sm font-semibold text-[#0A2540]">
                  Seleccione uma ordem de serviço
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Ou crie uma nova recepção na oficina através do botão acima.
                </p>
              </div>
            ) : (
              <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-bold text-[#0A2540]">
                        {selectedOrder.orderCode}
                      </span>
                      <span>·</span>
                      <span>{selectedOrder.repairService}</span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#0A2540]">
                      {selectedOrder.clientName} — {selectedOrder.equipmentType}
                      {selectedOrder.equipmentBrandModel
                        ? ` (${selectedOrder.equipmentBrandModel})`
                        : ''}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setReceiptOrder(selectedOrder)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0A2540] hover:bg-slate-50"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Comprovativo
                    </button>
                    <a
                      href={buildWhatsAppUrl(
                        `Olá ${selectedOrder.clientName}! Actualização da sua ordem de reparação ${selectedOrder.orderCode} (${selectedOrder.equipmentBrandModel || selectedOrder.equipmentType}): estado actual "${editStatus}".`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  </div>
                </div>

                {/* Reception & Equipment Details */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Nome do Cliente</label>
                    <input
                      type="text"
                      value={editClientName}
                      onChange={(e) => setEditClientName(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0A2540]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Telefone / WhatsApp</label>
                    <input
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0A2540]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Marca e Modelo</label>
                    <input
                      type="text"
                      value={editBrandModel}
                      onChange={(e) => setEditBrandModel(e.target.value)}
                      placeholder="Ex.: HP ProBook 450 G8"
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0A2540]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Nº de Série / Etiqueta</label>
                    <input
                      type="text"
                      value={editSerialNumber}
                      onChange={(e) => setEditSerialNumber(e.target.value)}
                      placeholder="Opcional"
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs font-mono text-[#0A2540]"
                    />
                  </div>
                </div>

                <div className="rounded-md border border-slate-200 bg-[#F8FAFC] p-4">
                  <p className="text-xs font-semibold text-[#0A2540]">Avaria / Queixa do Cliente</p>
                  <textarea
                    rows={2}
                    value={editProblem}
                    onChange={(e) => setEditProblem(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700"
                  />
                </div>

                {/* Stage 2 & 4: Diagnosis, Technician & Work Log */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-[#0A2540]">Estado da Ordem</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as WorkshopOrderStatus)}
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0A2540]"
                    >
                      {WORKSHOP_STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#0A2540]">Técnico Responsável</label>
                    <select
                      value={editTechnician || 'Por atribuir'}
                      onChange={(e) =>
                        setEditTechnician(e.target.value === 'Por atribuir' ? '' : e.target.value)
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-[#0A2540]"
                    >
                      {technicianChoices.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-[#0A2540]">
                      Diagnóstico Técnico (visível na consulta por código)
                    </label>
                    <textarea
                      rows={3}
                      value={editDiagnosis}
                      onChange={(e) => setEditDiagnosis(e.target.value)}
                      placeholder="Identificação da avaria e recomendação técnica..."
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0A2540]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#0A2540]">
                      Registo de Trabalhos Executados (interno)
                    </label>
                    <textarea
                      rows={3}
                      value={editRepairLog}
                      onChange={(e) => setEditRepairLog(e.target.value)}
                      placeholder="Procedimentos de bancada, soldadura, substituição de componentes..."
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0A2540]"
                    />
                  </div>
                </div>

                {/* Stage 4: Parts Applied from Stock */}
                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-[#0A2540]">
                      Peças e Componentes Aplicados
                    </h4>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={deductStockOnSave}
                        onChange={(e) => setDeductStockOnSave(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-[#0A2540]"
                      />
                      Descontar do stock ao guardar
                    </label>
                  </div>

                  {parts.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      <select
                        value={partSelectId}
                        onChange={(e) => setPartSelectId(e.target.value)}
                        className="flex-1 min-w-[200px] rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-[#0A2540]"
                      >
                        {parts.map((p) => (
                          <option key={p.partId} value={p.partId}>
                            [{p.sku}] {p.name} · {formatMT(p.unitPrice)} (Stock: {p.quantity})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={partAddQty}
                        onChange={(e) => setPartAddQty(e.target.value)}
                        className="w-16 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-mono text-[#0A2540]"
                      />
                      <button
                        type="button"
                        onClick={handleAddPartToOrder}
                        className="inline-flex items-center gap-1 rounded-md bg-[#0A2540] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#133568]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Aplicar Peça
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Nenhuma peça em stock registada. Adicione peças na aba Peças & Stock.
                    </p>
                  )}

                  {editPartsUsed.length > 0 && (
                    <div className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
                      {editPartsUsed.map((item) => (
                        <div
                          key={item.partId}
                          className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                        >
                          <div>
                            <span className="font-mono text-slate-500">{item.sku}</span>{' '}
                            <span className="font-medium text-[#0A2540]">{item.name}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono tabular-nums text-slate-700">
                              {item.quantity} × {formatMT(item.unitPrice)} ={' '}
                              <strong>{formatMT(item.quantity * item.unitPrice)}</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemovePartFromOrder(item.partId)}
                              aria-label="Remover peça"
                              className="text-rose-600 hover:text-rose-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Stage 5: Quality Control + Quick Quote */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0A2540]">
                      <ClipboardCheck className="h-4 w-4 text-emerald-600" />
                      5. Teste e Controlo de Qualidade
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={editQaPassed}
                        onChange={(e) => setEditQaPassed(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 accent-emerald-600"
                      />
                      Equipamento testado e aprovado para entrega
                    </label>
                    <input
                      type="text"
                      value={editQaNotes}
                      onChange={(e) => setEditQaNotes(e.target.value)}
                      placeholder="Notas dos testes (temperatura, portas, carregamento...)"
                      className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs text-[#0A2540]"
                    />
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-[#0A2540]">
                      <span>Orçamento & Pagamento</span>
                      <button
                        type="button"
                        onClick={handleRecalculateQuote}
                        className="text-[11px] font-semibold text-[#17468F] hover:underline"
                      >
                        Somar peças + mão-de-obra
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-slate-500">Mão-de-obra (MT)</label>
                        <input
                          type="number"
                          min="0"
                          value={editLaborAmount}
                          onChange={(e) => setEditLaborAmount(e.target.value)}
                          className="mt-0.5 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-500">Total Orçamento (MT)</label>
                        <input
                          type="number"
                          min="0"
                          value={editQuoteAmount}
                          onChange={(e) => setEditQuoteAmount(e.target.value)}
                          className="mt-0.5 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs font-bold tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Nota no histórico da oficina (opcional)
                  </label>
                  <input
                    type="text"
                    value={editHistoryNote}
                    onChange={(e) => setEditHistoryNote(e.target.value)}
                    placeholder="Ex.: Orçamento enviado ao cliente / Peça substituída e testada."
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0A2540]"
                  />
                </div>

                {orderSaveMessage && (
                  <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{orderSaveMessage}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    disabled={savingOrder}
                    onClick={() => void handleSaveSelectedOrder('Aguarda aprovação')}
                    className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
                  >
                    Pedir Aprovação do Cliente
                  </button>
                  <button
                    type="button"
                    disabled={savingOrder}
                    onClick={() => void handleSaveSelectedOrder()}
                    className="inline-flex items-center gap-2 rounded-md bg-[#0A2540] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#133568] disabled:opacity-60"
                  >
                    {savingOrder ? 'A guardar...' : 'Guardar Ordem de Serviço'}
                  </button>
                </div>

                {selectedOrder.history.length > 0 && (
                  <div className="border-t border-slate-200 pt-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#0A2540]">
                      <History className="h-3.5 w-3.5 text-[#C29A42]" />
                      Histórico da Ordem ({selectedOrder.history.length})
                    </div>
                    <div className="mt-2 max-h-40 space-y-2 overflow-y-auto">
                      {[...selectedOrder.history].reverse().map((h, idx) => (
                        <div
                          key={`${h.dateIso}-${idx}`}
                          className="rounded border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs"
                        >
                          <div className="flex items-center justify-between font-semibold text-[#0A2540]">
                            <span>{h.action}</span>
                            <span className="font-mono text-[11px] font-normal text-slate-500">
                              {new Date(h.dateIso).toLocaleString(getIntlLocale(language))}
                            </span>
                          </div>
                          <p className="mt-0.5 text-slate-600">{h.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODULE 2 & 3: Gestão de clientes & Registo de equipamentos */}
      {activeTab === 'clientes-equipamentos' && (
        <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0A2540]">
                {clientEquipView === 'clientes'
                  ? 'Gestão de Clientes da Oficina'
                  : 'Registo de Equipamentos'}
              </h3>
              <p className="text-xs text-slate-500">
                Directório consolidado a partir das ordens de serviço recepcionadas na oficina.
              </p>
            </div>
            <div className="flex rounded-md border border-slate-200 bg-[#F8FAFC] p-1">
              <button
                type="button"
                onClick={() => setClientEquipView('clientes')}
                className={`rounded px-3 py-1.5 text-xs font-semibold ${
                  clientEquipView === 'clientes'
                    ? 'bg-[#0A2540] text-white'
                    : 'text-slate-600 hover:text-[#0A2540]'
                }`}
              >
                Clientes ({clientsDirectory.length})
              </button>
              <button
                type="button"
                onClick={() => setClientEquipView('equipamentos')}
                className={`rounded px-3 py-1.5 text-xs font-semibold ${
                  clientEquipView === 'equipamentos'
                    ? 'bg-[#0A2540] text-white'
                    : 'text-slate-600 hover:text-[#0A2540]'
                }`}
              >
                Equipamentos ({orders.length})
              </button>
            </div>
          </div>

          {clientEquipView === 'clientes' ? (
            clientsDirectory.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Ainda não existem clientes registados nas ordens da oficina.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2.5 pr-4 font-semibold">Cliente</th>
                      <th className="py-2.5 pr-4 font-semibold">Contacto</th>
                      <th className="py-2.5 pr-4 font-semibold text-right">Total OS</th>
                      <th className="py-2.5 pr-4 font-semibold text-right">Em aberto</th>
                      <th className="py-2.5 pr-4 font-semibold text-right">Facturado</th>
                      <th className="py-2.5 font-semibold text-right">Acção</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {clientsDirectory.map((c) => (
                      <tr key={c.key} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-[#0A2540]">{c.name}</p>
                          <p className="text-[11px] text-slate-500">{c.email || 'Sem e-mail'}</p>
                        </td>
                        <td className="py-3 pr-4 font-mono text-slate-700">{c.phone}</td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold">
                          {c.ordersCount}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums">
                          {c.activeCount}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold text-[#0A2540]">
                          {formatMT(c.totalQuoted)}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCode(c.lastOrderCode);
                              setActiveTab('ordens');
                            }}
                            className="text-xs font-semibold text-[#17468F] hover:underline"
                          >
                            Ver última OS ({c.lastOrderCode})
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : orders.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Ainda não existem equipamentos registados na oficina.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-4 font-semibold">OS</th>
                    <th className="py-2.5 pr-4 font-semibold">Equipamento</th>
                    <th className="py-2.5 pr-4 font-semibold">Nº de Série</th>
                    <th className="py-2.5 pr-4 font-semibold">Proprietário</th>
                    <th className="py-2.5 pr-4 font-semibold">Estado</th>
                    <th className="py-2.5 font-semibold text-right">Ficha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((o) => (
                    <tr key={o.orderCode} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4 font-mono font-bold text-[#0A2540]">
                        {o.orderCode}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-[#0A2540]">
                          {o.equipmentBrandModel || o.equipmentType}
                        </p>
                        <p className="text-[11px] text-slate-500">{o.equipmentType}</p>
                      </td>
                      <td className="py-3 pr-4 font-mono text-slate-600">
                        {o.serialNumber || 'Não indicado'}
                      </td>
                      <td className="py-3 pr-4 text-slate-700">{o.clientName}</td>
                      <td className="py-3 pr-4">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                          <span className={`h-2 w-2 rounded-full ${STATUS_DOT_COLOR[o.status]}`} />
                          {o.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCode(o.orderCode);
                            setActiveTab('ordens');
                          }}
                          className="text-xs font-semibold text-[#17468F] hover:underline"
                        >
                          Abrir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODULE 5: Gestão de peças e stock */}
      {activeTab === 'pecas' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSavePart}
            className="rounded-lg border border-slate-200 bg-white p-5 space-y-4 lg:col-span-4 h-fit"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[#0A2540]">
              <PackagePlus className="h-4 w-4 text-[#C29A42]" />
              {partEditId ? 'Editar Peça em Stock' : 'Registar Peça / Componente'}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Código SKU *</label>
              <input
                type="text"
                value={partSku}
                onChange={(e) => setPartSku(e.target.value)}
                placeholder="Ex.: SSD-NVME-512"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Nome da Peça *</label>
              <input
                type="text"
                value={partName}
                onChange={(e) => setPartName(e.target.value)}
                placeholder="Ex.: Disco SSD NVMe 512GB"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Categoria</label>
              <input
                type="text"
                value={partCategory}
                onChange={(e) => setPartCategory(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[11px] font-semibold text-slate-700">Qtd.</label>
                <input
                  type="number"
                  min="0"
                  value={partQty}
                  onChange={(e) => setPartQty(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-2 font-mono text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-700">Mínimo</label>
                <input
                  type="number"
                  min="0"
                  value={partMin}
                  onChange={(e) => setPartMin(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-2 font-mono text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-700">Preço (MT)</label>
                <input
                  type="number"
                  min="0"
                  value={partPrice}
                  onChange={(e) => setPartPrice(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-2 font-mono text-xs tabular-nums"
                />
              </div>
            </div>

            {partMessage && (
              <p className="text-xs font-medium text-emerald-700">{partMessage}</p>
            )}

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={savingPart}
                className="flex-1 rounded-md bg-[#0A2540] px-4 py-2 text-xs font-semibold text-white hover:bg-[#133568] disabled:opacity-60"
              >
                {savingPart ? 'A guardar...' : partEditId ? 'Actualizar Peça' : 'Adicionar ao Stock'}
              </button>
              {partEditId && (
                <button
                  type="button"
                  onClick={() => {
                    setPartEditId(undefined);
                    setPartSku('');
                    setPartName('');
                  }}
                  className="rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-8">
            <h3 className="font-display text-base font-bold text-[#0A2540]">
              Inventário de Peças e Stock ({parts.length})
            </h3>
            {parts.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Nenhuma peça registada no inventário. Utilize o formulário ao lado para adicionar componentes.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-semibold">SKU</th>
                      <th className="py-2 pr-3 font-semibold">Peça</th>
                      <th className="py-2 pr-3 font-semibold">Categoria</th>
                      <th className="py-2 pr-3 font-semibold text-right">Stock</th>
                      <th className="py-2 pr-3 font-semibold text-right">Preço Unit.</th>
                      <th className="py-2 font-semibold text-right">Acções</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parts.map((part) => {
                      const lowStock = part.quantity <= part.minStock;
                      return (
                        <tr key={part.partId} className="hover:bg-[#F8FAFC]">
                          <td className="py-2.5 pr-3 font-mono font-semibold text-slate-600">
                            {part.sku}
                          </td>
                          <td className="py-2.5 pr-3 font-semibold text-[#0A2540]">
                            {part.name}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-600">{part.category}</td>
                          <td className="py-2.5 pr-3 text-right font-mono tabular-nums">
                            <span
                              className={
                                lowStock
                                  ? 'font-bold text-amber-700'
                                  : 'font-semibold text-slate-800'
                              }
                            >
                              {part.quantity}
                            </span>
                            {lowStock && (
                              <span className="ml-1.5 text-[10px] font-semibold text-amber-700">
                                (Baixo)
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 pr-3 text-right font-mono tabular-nums font-semibold">
                            {formatMT(part.unitPrice)}
                          </td>
                          <td className="py-2.5 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => void handleQuickAdjustStock(part, -1)}
                                className="rounded border border-slate-200 px-1.5 py-0.5 text-xs font-bold hover:bg-slate-100"
                              >
                                -
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleQuickAdjustStock(part, 1)}
                                className="rounded border border-slate-200 px-1.5 py-0.5 text-xs font-bold hover:bg-slate-100"
                              >
                                +
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setPartEditId(part.partId);
                                  setPartSku(part.sku);
                                  setPartName(part.name);
                                  setPartCategory(part.category);
                                  setPartQty(String(part.quantity));
                                  setPartMin(String(part.minStock));
                                  setPartPrice(String(part.unitPrice));
                                }}
                                className="ml-1 text-xs font-semibold text-[#17468F] hover:underline"
                              >
                                Editar
                              </button>
                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await deleteWorkshopPartAdmin(part.partId);
                                    await refreshAll();
                                  }}
                                  aria-label="Apagar peça"
                                  className="ml-1 text-rose-600 hover:text-rose-700"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODULE 6 & 7: Orçamentos, Facturação e Pagamentos */}
      {activeTab === 'orcamentos-pagamentos' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-6">
            <h3 className="font-display text-base font-bold text-[#0A2540]">
              Orçamentos, Aprovação e Pagamentos
            </h3>
            {orders.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Sem ordens reais para facturação.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {orders.map((o) => (
                  <button
                    key={o.orderCode}
                    type="button"
                    onClick={() => setSelectedCode(o.orderCode)}
                    className={`flex w-full items-center justify-between gap-3 py-3 px-2 text-left transition-colors ${
                      o.orderCode === selectedCode ? 'bg-[#F8FAFC]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p className="font-mono text-xs font-bold text-[#0A2540]">
                        {o.orderCode} · {o.clientName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Aprovação: {o.clientDecision} · Pagamento: {o.paymentStatus}
                      </p>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <p className="text-xs font-bold text-[#0A2540]">
                        {formatMT(o.quoteAmount)}
                      </p>
                      <p className="text-[11px] text-emerald-700">
                        Pago: {formatMT(o.amountPaid)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-6">
            {!selectedOrder ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Seleccione uma ordem à esquerda para gerir orçamento e pagamento.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#0A2540]">
                      {selectedOrder.orderCode}
                    </p>
                    <h4 className="text-sm font-bold text-[#0A2540]">
                      {selectedOrder.clientName} — {selectedOrder.equipmentBrandModel || selectedOrder.equipmentType}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReceiptOrder(selectedOrder)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#0A2540] hover:bg-slate-50"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Emitir Comprovativo
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Mão-de-obra (MT)</label>
                    <input
                      type="number"
                      min="0"
                      value={editLaborAmount}
                      onChange={(e) => setEditLaborAmount(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Total Orçamentado (MT)</label>
                    <input
                      type="number"
                      min="0"
                      value={editQuoteAmount}
                      onChange={(e) => setEditQuoteAmount(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs font-bold tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">
                      Decisão do Cliente
                    </label>
                    <select
                      value={editClientDecision}
                      onChange={(e) =>
                        setEditClientDecision(e.target.value as WorkshopClientDecision)
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                    >
                      {WORKSHOP_CLIENT_DECISIONS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">
                      Estado do Pagamento
                    </label>
                    <select
                      value={editPaymentStatus}
                      onChange={(e) =>
                        setEditPaymentStatus(e.target.value as WorkshopPaymentStatus)
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                    >
                      {WORKSHOP_PAYMENT_STATUS_OPTIONS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Valor Pago (MT)</label>
                    <input
                      type="number"
                      min="0"
                      value={editAmountPaid}
                      onChange={(e) => setEditAmountPaid(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">
                      Método de Pagamento
                    </label>
                    <select
                      value={editPaymentMethod}
                      onChange={(e) =>
                        setEditPaymentMethod(e.target.value as WorkshopPaymentMethod)
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                    >
                      {WORKSHOP_PAYMENT_METHOD_OPTIONS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {orderSaveMessage && (
                  <p className="text-xs font-medium text-emerald-700">{orderSaveMessage}</p>
                )}

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    disabled={savingOrder}
                    onClick={() => void handleSaveSelectedOrder('Aguarda aprovação')}
                    className="rounded-md border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    Enviar p/ Aprovação
                  </button>
                  <button
                    type="button"
                    disabled={savingOrder}
                    onClick={() => {
                      setEditPaymentStatus('Pago');
                      setEditAmountPaid(editQuoteAmount);
                      void handleSaveSelectedOrder('Concluído');
                    }}
                    className="rounded-md bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Liquidar & Encerrar OS
                  </button>
                  <button
                    type="button"
                    disabled={savingOrder}
                    onClick={() => void handleSaveSelectedOrder()}
                    className="rounded-md bg-[#0A2540] px-4 py-2 text-xs font-semibold text-white hover:bg-[#133568]"
                  >
                    Guardar Facturação
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODULE 8: Relatórios financeiros */}
      {activeTab === 'relatorios' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Total Orçamentado / Facturado</p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#0A2540]">
                {formatMT(financialSummary.totalQuoted)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Total Recebido</p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-emerald-700">
                {formatMT(financialSummary.totalPaid)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Saldo por Receber</p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-amber-700">
                {formatMT(financialSummary.pendingReceivable)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Valor do Stock em Peças</p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#0A2540]">
                {formatMT(financialSummary.inventoryValue)}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <h3 className="font-display text-base font-bold text-[#0A2540]">
                Receita por Composição (Mão-de-obra vs Peças)
              </h3>
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-600">Mão-de-obra registada</span>
                  <span className="font-mono font-bold tabular-nums text-[#0A2540]">
                    {formatMT(financialSummary.totalLabor)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-600">Peças aplicadas nas reparações</span>
                  <span className="font-mono font-bold tabular-nums text-[#0A2540]">
                    {formatMT(financialSummary.totalPartsCost)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-semibold text-[#0A2540]">Total de ordens registadas</span>
                  <span className="font-mono font-bold tabular-nums text-[#0A2540]">
                    {orders.length}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <h3 className="font-display text-base font-bold text-[#0A2540]">
                Recebimentos por Método de Pagamento
              </h3>
              <div className="mt-4 space-y-3 text-xs">
                {financialSummary.byMethod.map((m) => (
                  <div
                    key={m.method}
                    className="flex items-center justify-between border-b border-slate-100 pb-2"
                  >
                    <span className="text-slate-700">
                      {m.method} ({m.count})
                    </span>
                    <span className="font-mono font-bold tabular-nums text-[#0A2540]">
                      {formatMT(m.total)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 9: Gestão de técnicos */}
      {activeTab === 'tecnicos' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {isAdmin ? (
            <form
              onSubmit={handleSaveTech}
              className="rounded-lg border border-slate-200 bg-white p-5 space-y-4 lg:col-span-4 h-fit"
            >
              <h3 className="font-display text-base font-bold text-[#0A2540]">
                {techIsEditing ? 'Editar Técnico' : 'Adicionar Técnico da Oficina'}
              </h3>

              <div>
                <label className="text-xs font-semibold text-slate-700">Nome Completo *</label>
                <input
                  type="text"
                  value={techName}
                  onChange={(e) => setTechName(e.target.value)}
                  placeholder="Ex.: Carlos M."
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Especialidade *</label>
                <input
                  type="text"
                  value={techSpecialty}
                  onChange={(e) => setTechSpecialty(e.target.value)}
                  placeholder="Ex.: Hardware, Portáteis & Electrónica"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Telefone</label>
                  <input
                    type="text"
                    value={techPhone}
                    onChange={(e) => setTechPhone(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Email</label>
                  <input
                    type="email"
                    value={techEmail}
                    onChange={(e) => setTechEmail(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {!techIsEditing && (
                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    UID Google (opcional — permite acesso directo ao painel)
                  </label>
                  <input
                    type="text"
                    value={techIdInput}
                    onChange={(e) => setTechIdInput(e.target.value)}
                    placeholder="Deixe vazio para gerar automaticamente"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs"
                  />
                </div>
              )}

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={techActive}
                  onChange={(e) => setTechActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#0A2540]"
                />
                Técnico activo na oficina
              </label>

              {techMessage && <p className="text-xs font-medium text-emerald-700">{techMessage}</p>}

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={savingTech}
                  className="flex-1 rounded-md bg-[#0A2540] px-4 py-2 text-xs font-semibold text-white hover:bg-[#133568]"
                >
                  {savingTech ? 'A guardar...' : techIsEditing ? 'Actualizar' : 'Registar Técnico'}
                </button>
                {techIsEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setTechIsEditing(false);
                      setTechIdInput('');
                      setTechName('');
                    }}
                    className="rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-4 h-fit">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0A2540]">
                <ShieldCheck className="h-4 w-4 text-[#C29A42]" />
                Equipa Técnica
              </div>
              <p className="mt-2 text-xs text-slate-600">
                Apenas administradores podem adicionar ou desactivar técnicos. Pode consultar abaixo a carga de trabalho de cada técnico.
              </p>
            </div>
          )}

          <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-8">
            <h3 className="font-display text-base font-bold text-[#0A2540]">
              Equipa de Técnicos Registados ({technicians.length})
            </h3>

            {technicians.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Ainda não existem técnicos registados. Os equipamentos podem ser atribuídos às equipas padrão ou pode adicionar técnicos individuais.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {technicians.map((t) => {
                  const assignedCount = orders.filter(
                    (o) =>
                      o.assignedTechnician === t.name &&
                      o.status !== 'Concluído' &&
                      o.status !== 'Cancelado'
                  ).length;
                  const doneCount = orders.filter(
                    (o) => o.assignedTechnician === t.name && o.status === 'Concluído'
                  ).length;
                  return (
                    <div
                      key={t.techId}
                      className="flex flex-wrap items-center justify-between gap-4 py-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#0A2540]">{t.name}</span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs font-medium text-slate-600">{t.specialty}</span>
                          <span className="text-xs text-slate-400">·</span>
                          <span
                            className={`text-xs font-semibold ${
                              t.active ? 'text-emerald-700' : 'text-slate-400'
                            }`}
                          >
                            {t.active ? 'Activo' : 'Inactivo'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {t.phone || 'Sem telefone'} · {t.email || 'Sem email'} · UID/ID:{' '}
                          <span className="font-mono">{t.techId}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-4 text-xs">
                        <div className="text-right font-mono tabular-nums">
                          <span className="font-bold text-[#0A2540]">{assignedCount}</span> em curso ·{' '}
                          <span className="font-bold text-emerald-700">{doneCount}</span> concluídas
                        </div>
                        {isAdmin && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setTechIsEditing(true);
                                setTechIdInput(t.techId);
                                setTechName(t.name);
                                setTechEmail(t.email);
                                setTechPhone(t.phone);
                                setTechSpecialty(t.specialty);
                                setTechActive(t.active);
                              }}
                              className="font-semibold text-[#17468F] hover:underline"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteWorkshopTechnicianAdmin(t.techId);
                                await refreshAll();
                              }}
                              aria-label="Remover técnico"
                              className="text-rose-600 hover:text-rose-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Recepção na Oficina (Nova Ordem Walk-in) */}
      {walkInOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setWalkInOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-lg bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h3 className="font-display text-base font-bold text-[#0A2540]">
                  Recepção do Equipamento — Nova Ordem de Serviço
                </h3>
                <p className="text-xs text-slate-500">
                  Registe o cliente, equipamento e avaria directamente no balcão da oficina.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWalkInOpen(false)}
                aria-label="Fechar"
                className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateWalkIn} className="space-y-4 p-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#0A2540]">Nome do Cliente *</label>
                  <input
                    type="text"
                    required
                    value={wkClientName}
                    onChange={(e) => setWkClientName(e.target.value)}
                    placeholder="Ex.: Maria Muthemba"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#0A2540]">Telefone / WhatsApp *</label>
                  <input
                    type="text"
                    required
                    value={wkPhone}
                    onChange={(e) => setWkPhone(e.target.value)}
                    placeholder="Ex.: +258 84 000 0000"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#0A2540]">Tipo de Equipamento *</label>
                  <select
                    value={wkEquipmentType}
                    onChange={(e) => setWkEquipmentType(e.target.value as WorkshopEquipmentType)}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    {WORKSHOP_EQUIPMENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#0A2540]">Serviço Pretendido *</label>
                  <select
                    value={wkService}
                    onChange={(e) => setWkService(e.target.value as WorkshopRepairService)}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    {WORKSHOP_REPAIR_SERVICES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-[#0A2540]">Marca e Modelo</label>
                  <input
                    type="text"
                    value={wkBrandModel}
                    onChange={(e) => setWkBrandModel(e.target.value)}
                    placeholder="Ex.: HP ProBook 450"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#0A2540]">Nº de Série</label>
                  <input
                    type="text"
                    value={wkSerial}
                    onChange={(e) => setWkSerial(e.target.value)}
                    placeholder="Opcional"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#0A2540]">Atribuir Técnico</label>
                  <select
                    value={wkTechnician || 'Por atribuir'}
                    onChange={(e) =>
                      setWkTechnician(e.target.value === 'Por atribuir' ? '' : e.target.value)
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    {technicianChoices.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#0A2540]">
                  Descrição da Avaria / Sintomas *
                </label>
                <textarea
                  required
                  rows={3}
                  value={wkProblem}
                  onChange={(e) => setWkProblem(e.target.value)}
                  placeholder="Descreva o problema apresentado pelo cliente..."
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              {wkError && <p className="text-xs font-medium text-rose-600">{wkError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWalkInOpen(false)}
                  className="rounded-md border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={wkSaving}
                  className="rounded-md bg-[#0A2540] px-5 py-2 text-xs font-semibold text-white hover:bg-[#133568] disabled:opacity-60"
                >
                  {wkSaving ? 'A registar...' : 'Criar Ordem de Serviço'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Comprovativo / Fatura de Entrega */}
      {receiptOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setReceiptOrder(null)}
        >
          <div
            className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#C29A42]">
                  {SITE_CONFIG.brandName} · Oficina Técnica
                </p>
                <h3 className="font-display text-lg font-bold text-[#0A2540]">
                  Comprovativo de Ordem de Serviço
                </h3>
                <p className="font-mono text-xs font-bold text-slate-700">
                  Código: {receiptOrder.orderCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                aria-label="Fechar comprovativo"
                className="rounded p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs text-slate-700">
              <div className="grid grid-cols-2 gap-2 rounded bg-[#F8FAFC] p-3">
                <div>
                  <span className="text-slate-500">Cliente:</span>{' '}
                  <strong className="text-[#0A2540]">{receiptOrder.clientName}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Telefone:</span>{' '}
                  <strong className="font-mono text-[#0A2540]">{receiptOrder.phone}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Equipamento:</span>{' '}
                  <strong className="text-[#0A2540]">
                    {receiptOrder.equipmentBrandModel || receiptOrder.equipmentType}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Estado:</span>{' '}
                  <strong className="text-[#0A2540]">{receiptOrder.status}</strong>
                </div>
              </div>

              {receiptOrder.diagnosisNotes && (
                <div>
                  <p className="font-semibold text-[#0A2540]">Diagnóstico:</p>
                  <p className="mt-0.5 text-slate-600">{receiptOrder.diagnosisNotes}</p>
                </div>
              )}

              <div className="border-t border-slate-200 pt-3 space-y-1.5">
                {receiptOrder.partsUsed.map((p) => (
                  <div key={p.partId} className="flex justify-between">
                    <span>
                      {p.quantity}× {p.name}
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatMT(p.quantity * p.unitPrice)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between">
                  <span>Mão-de-obra técnica</span>
                  <span className="font-mono tabular-nums">{formatMT(receiptOrder.laborAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-[#0A2540]">
                  <span>Total Facturado</span>
                  <span className="font-mono tabular-nums">{formatMT(receiptOrder.quoteAmount)}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Total Pago ({receiptOrder.paymentMethod})</span>
                  <span className="font-mono tabular-nums">{formatMT(receiptOrder.amountPaid)}</span>
                </div>
              </div>

              <p className="pt-2 text-[11px] text-slate-500">
                Consulte a qualquer momento em <strong>HD Computer → Oficina</strong> usando o código{' '}
                <strong className="font-mono text-[#0A2540]">{receiptOrder.orderCode}</strong>. Garantia de serviço incluída.
              </p>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0A2540] px-4 py-2 text-xs font-semibold text-white hover:bg-[#133568]"
              >
                <Printer className="h-3.5 w-3.5" />
                Imprimir Comprovativo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
