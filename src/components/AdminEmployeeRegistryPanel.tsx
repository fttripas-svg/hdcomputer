import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  browserSessionPersistence,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  type User,
} from 'firebase/auth';
import {
  AlertCircle,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Cpu,
  DollarSign,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Globe,
  HardDrive,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Megaphone,
  Network,
  Pencil,
  Phone,
  Play,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  Wrench,
} from 'lucide-react';
import {
  CONTRACT_TYPES,
  DEPARTMENTS,
  deleteEmployeeAdmin,
  EMPLOYEE_FUNCTION_PRESETS,
  EMPLOYEE_STATUS_OPTIONS,
  getTodayDateKey,
  listEmployeesAdmin,
  saveEmployeeAdmin,
  type ContractType,
  type DepartmentName,
  type EmployeeFunctionPreset,
  type EmployeeRecord,
  type EmployeeStatus,
} from '../lib/companyManagementService';
import { checkIsAdminUser } from '../lib/consultancyService';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  FIREBASE_AUTH_PROVIDERS_URL,
  forceSignOut,
  getFirebaseAuthErrorMessage,
  signInWithFreshGooglePopup,
} from '../lib/firebase';
import { IMAGES } from '../data/siteData';
import type { PageId } from '../routes';

interface AdminEmployeeRegistryPanelProps {
  initialSection?: 'funcionarios' | 'executar';
  onNavigate: (page: PageId, serviceTitle?: string) => void;
  onOpenConsultancyAdmin?: () => void;
}

const PRESET_ICONS: Record<string, typeof Briefcase> = {
  'imagem-publicidade': Megaphone,
  'vendas-loja': ShoppingCart,
  'tecnico-oficina': Wrench,
  'tecnico-servicos-ti': Network,
  'montagem-pcs': Cpu,
  'consultor-ti': ShieldCheck,
  'projetos-web': Globe,
  'importacao-exportacao': HardDrive,
  'administracao-rh': Users,
  financeiro: DollarSign,
};

function findMatchingPreset(
  functionArea?: string,
  department?: DepartmentName
): EmployeeFunctionPreset | undefined {
  const cleanArea = (functionArea ?? '').trim().toLowerCase();
  if (cleanArea) {
    const byLabel = EMPLOYEE_FUNCTION_PRESETS.find(
      (p) => p.label.toLowerCase() === cleanArea || p.id.toLowerCase() === cleanArea
    );
    if (byLabel) return byLabel;
  }
  if (department) {
    return EMPLOYEE_FUNCTION_PRESETS.find((p) => p.department === department);
  }
  return undefined;
}

export function AdminEmployeeRegistryPanel({
  initialSection = 'funcionarios',
  onNavigate,
  onOpenConsultancyAdmin,
}: AdminEmployeeRegistryPanelProps) {
  const formTopRef = useRef<HTMLFormElement>(null);

  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [sendingVerification, setSendingVerification] = useState(false);
  const [verificationNotice, setVerificationNotice] = useState('');

  // Data state
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [activeSubView, setActiveSubView] = useState<'funcionarios' | 'executar'>(initialSection);

  useEffect(() => {
    setActiveSubView(initialSection);
  }, [initialSection]);

  // Form state
  const [editingEmp, setEditingEmp] = useState<EmployeeRecord | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [documentNumber, setDocumentNumber] = useState('');
  const [hireDate, setHireDate] = useState(getTodayDateKey());
  const [address, setAddress] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [authUid, setAuthUid] = useState('');

  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    EMPLOYEE_FUNCTION_PRESETS[0].id
  );
  const [customFunctionArea, setCustomFunctionArea] = useState('');
  const [roleTitle, setRoleTitle] = useState(EMPLOYEE_FUNCTION_PRESETS[0].defaultRoleTitle);
  const [department, setDepartment] = useState<DepartmentName>(
    EMPLOYEE_FUNCTION_PRESETS[0].department
  );
  const [shiftSchedule, setShiftSchedule] = useState('Seg–Sex · 08:00–17:00');
  const [status, setStatus] = useState<EmployeeStatus>('Activo');
  const [contractType, setContractType] = useState<ContractType>('Efectivo');
  const [contractEndDate, setContractEndDate] = useState('');
  const [baseSalary, setBaseSalary] = useState('0');
  const [benefits, setBenefits] = useState('');
  const [responsibilities, setResponsibilities] = useState(
    EMPLOYEE_FUNCTION_PRESETS[0].defaultResponsibilities
  );

  // Operational permissions
  const [canManageMarketing, setCanManageMarketing] = useState(
    EMPLOYEE_FUNCTION_PRESETS[0].defaults.canManageMarketing
  );
  const [canManageStore, setCanManageStore] = useState(
    EMPLOYEE_FUNCTION_PRESETS[0].defaults.canManageStore
  );
  const [canManageWorkshop, setCanManageWorkshop] = useState(
    EMPLOYEE_FUNCTION_PRESETS[0].defaults.canManageWorkshop
  );
  const [canApproveQuotes, setCanApproveQuotes] = useState(
    EMPLOYEE_FUNCTION_PRESETS[0].defaults.canApproveQuotes
  );
  const [canManageFinance, setCanManageFinance] = useState(
    EMPLOYEE_FUNCTION_PRESETS[0].defaults.canManageFinance
  );
  const [canViewPayroll, setCanViewPayroll] = useState(true);

  const [performanceScore, setPerformanceScore] = useState('0');
  const [performanceNotes, setPerformanceNotes] = useState('');
  const [promotionHistory, setPromotionHistory] = useState('');

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');
  const [saveError, setSaveError] = useState('');

  // Directory list filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFunction, setFilterFunction] = useState<string>('Todos');
  const [filterStatus, setFilterStatus] = useState<'Todos' | EmployeeStatus>('Todos');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const refreshEmployees = useCallback(async () => {
    setLoadingList(true);
    setLoadError('');
    try {
      const list = await listEmployeesAdmin();
      setEmployees(list);
    } catch {
      setLoadError(
        'Não foi possível carregar a lista de funcionários. Confirme as permissões administrativas.'
      );
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError('');
      if (!nextUser) {
        setIsAdmin(false);
        setEmployees([]);
        setAuthReady(true);
        return;
      }
      try {
        const adminOk = await checkIsAdminUser();
        setIsAdmin(adminOk);
        if (adminOk) {
          void refreshEmployees();
        }
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [refreshEmployees]);

  const applyPresetDefaults = (presetId: string) => {
    setSelectedPresetId(presetId);
    if (presetId === '__custom__') return;
    const preset = EMPLOYEE_FUNCTION_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setDepartment(preset.department);
    setRoleTitle(preset.defaultRoleTitle);
    setResponsibilities(preset.defaultResponsibilities);
    setCanManageMarketing(preset.defaults.canManageMarketing);
    setCanManageStore(preset.defaults.canManageStore);
    setCanManageWorkshop(preset.defaults.canManageWorkshop);
    setCanApproveQuotes(preset.defaults.canApproveQuotes);
    setCanManageFinance(preset.defaults.canManageFinance);
  };

  const resetForm = () => {
    const first = EMPLOYEE_FUNCTION_PRESETS[0];
    setEditingEmp(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setDocumentNumber('');
    setHireDate(getTodayDateKey());
    setAddress('');
    setEmergencyContact('');
    setAuthUid('');
    setSelectedPresetId(first.id);
    setCustomFunctionArea('');
    setRoleTitle(first.defaultRoleTitle);
    setDepartment(first.department);
    setShiftSchedule('Seg–Sex · 08:00–17:00');
    setStatus('Activo');
    setContractType('Efectivo');
    setContractEndDate('');
    setBaseSalary('0');
    setBenefits('');
    setResponsibilities(first.defaultResponsibilities);
    setCanManageMarketing(first.defaults.canManageMarketing);
    setCanManageStore(first.defaults.canManageStore);
    setCanManageWorkshop(first.defaults.canManageWorkshop);
    setCanApproveQuotes(first.defaults.canApproveQuotes);
    setCanManageFinance(first.defaults.canManageFinance);
    setCanViewPayroll(true);
    setPerformanceScore('0');
    setPerformanceNotes('');
    setPromotionHistory('');
    setSaveError('');
  };

  const handleEditEmployee = (emp: EmployeeRecord) => {
    setEditingEmp(emp);
    setFullName(emp.fullName);
    setEmail(emp.email);
    setPhone(emp.phone);
    setDocumentNumber(emp.documentNumber);
    setHireDate(emp.hireDate);
    setAddress(emp.address);
    setEmergencyContact(emp.emergencyContact);
    setAuthUid(emp.authUid);

    const exactPreset = EMPLOYEE_FUNCTION_PRESETS.find(
      (p) => p.label.toLowerCase() === (emp.functionArea || '').trim().toLowerCase()
    );
    if (exactPreset) {
      setSelectedPresetId(exactPreset.id);
      setCustomFunctionArea('');
    } else {
      setSelectedPresetId('__custom__');
      setCustomFunctionArea(emp.functionArea || emp.roleTitle);
    }

    setRoleTitle(emp.roleTitle);
    setDepartment(emp.department);
    setShiftSchedule(emp.shiftSchedule);
    setStatus(emp.status);
    setContractType(emp.contractType);
    setContractEndDate(emp.contractEndDate);
    setBaseSalary(String(emp.baseSalary));
    setBenefits(emp.benefits);
    setResponsibilities(emp.responsibilities);
    setCanManageMarketing(emp.canManageMarketing);
    setCanManageStore(emp.canManageStore);
    setCanManageWorkshop(emp.canManageWorkshop);
    setCanApproveQuotes(emp.canApproveQuotes);
    setCanManageFinance(emp.canManageFinance);
    setCanViewPayroll(emp.canViewPayroll);
    setPerformanceScore(String(emp.performanceScore));
    setPerformanceNotes(emp.performanceNotes);
    setPromotionHistory(emp.promotionHistory);
    setSaveError('');
    setSaveSuccess('');
    setActiveSubView('funcionarios');
    formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const resolvedFunctionArea = useMemo(() => {
    if (selectedPresetId === '__custom__') {
      return customFunctionArea.trim() || roleTitle.trim();
    }
    return (
      EMPLOYEE_FUNCTION_PRESETS.find((p) => p.id === selectedPresetId)?.label ??
      roleTitle.trim()
    );
  }, [selectedPresetId, customFunctionArea, roleTitle]);

  const activePresetInfo = useMemo(
    () => EMPLOYEE_FUNCTION_PRESETS.find((p) => p.id === selectedPresetId) ?? null,
    [selectedPresetId]
  );

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError('');
    setSaveSuccess('');

    if (fullName.trim().length < 2) {
      setSaveError('Introduza o nome completo do colaborador.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSaveError('Introduza um endereço de e-mail válido.');
      return;
    }
    if (roleTitle.trim().length < 2) {
      setSaveError('Defina o cargo / função específica do colaborador.');
      return;
    }

    setSaving(true);
    try {
      await saveEmployeeAdmin(
        {
          authUid,
          fullName,
          email,
          phone,
          documentNumber,
          hireDate,
          address,
          emergencyContact,
          functionArea: resolvedFunctionArea,
          roleTitle,
          department,
          shiftSchedule,
          baseSalary: Number(baseSalary) || 0,
          benefits,
          contractType,
          contractEndDate,
          status,
          responsibilities,
          canViewPayroll,
          canApproveQuotes,
          canManageFinance,
          canManageStore,
          canManageWorkshop,
          canManageMarketing,
          performanceScore: Number(performanceScore) || 0,
          performanceNotes,
          promotionHistory,
        },
        editingEmp
      );
      const actionMsg = editingEmp
        ? `Dados do colaborador "${fullName.trim()}" actualizados com sucesso.`
        : `Colaborador "${fullName.trim()}" registado na função "${resolvedFunctionArea}".`;
      resetForm();
      await refreshEmployees();
      setSaveSuccess(actionMsg);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Erro ao guardar registo do colaborador.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (emp: EmployeeRecord) => {
    setDeletingId(emp.employeeId);
    setSaveError('');
    try {
      await deleteEmployeeAdmin(emp.employeeId, emp.fullName);
      setConfirmDeleteId(null);
      if (editingEmp?.employeeId === emp.employeeId) {
        resetForm();
      }
      await refreshEmployees();
      setSaveSuccess(`Colaborador "${emp.fullName}" removido do directório.`);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Erro ao remover colaborador.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleExecuteFunction = (preset: EmployeeFunctionPreset) => {
    if (preset.id === 'consultor-ti' && onOpenConsultancyAdmin) {
      onOpenConsultancyAdmin();
      return;
    }
    onNavigate(preset.targetPage as PageId);
  };

  // Auth handlers
  const handleSignIn = async () => {
    setAuthError('');
    setAuthNotice('');
    setSigningIn(true);
    try {
      const credential = await signInWithFreshGooglePopup();
      if (credential.user) {
        setUser(credential.user);
        setLoginEmail('');
        setLoginPassword('');
        const adminOk = await checkIsAdminUser();
        setIsAdmin(adminOk);
        setAuthReady(true);
        if (adminOk) void refreshEmployees();
      }
    } catch (error) {
      setAuthError(getFirebaseAuthErrorMessage(error));
    } finally {
      setSigningIn(false);
    }
  };

  const handleEmailSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    const emailClean = loginEmail.trim();
    if (!emailClean) {
      setAuthError('Introduza o seu endereço de e-mail.');
      return;
    }
    if (!loginPassword) {
      setAuthError('Introduza a sua palavra-passe.');
      return;
    }
    setSigningIn(true);
    try {
      await setPersistence(auth, browserSessionPersistence).catch(() => {});
      const credential = await signInWithEmailAndPassword(auth, emailClean, loginPassword);
      if (credential.user) {
        setUser(credential.user);
        setLoginEmail('');
        setLoginPassword('');
        const adminOk = await checkIsAdminUser();
        setIsAdmin(adminOk);
        setAuthReady(true);
        if (adminOk) void refreshEmployees();
      }
    } catch (error) {
      setAuthError(getFirebaseAuthErrorMessage(error));
    } finally {
      setSigningIn(false);
    }
  };

  const handlePasswordReset = async () => {
    setAuthError('');
    setAuthNotice('');
    const emailClean = loginEmail.trim();
    if (!emailClean) {
      setAuthError('Introduza primeiro o seu e-mail para receber o link de recuperação.');
      return;
    }
    setResettingPassword(true);
    try {
      await sendPasswordResetEmail(auth, emailClean);
      setAuthNotice(
        `Enviámos um e-mail de redefinição de palavra-passe para ${emailClean}. Verifique também a pasta de spam.`
      );
    } catch (error) {
      setAuthError(getFirebaseAuthErrorMessage(error));
    } finally {
      setResettingPassword(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setSendingVerification(true);
    setVerificationNotice('');
    try {
      await sendEmailVerification(user);
      setVerificationNotice(
        `Link de verificação enviado para ${user.email}. Depois de confirmar, termine sessão e volte a entrar.`
      );
    } catch (error) {
      setVerificationNotice(getFirebaseAuthErrorMessage(error));
    } finally {
      setSendingVerification(false);
    }
  };

  const handleSignOut = async () => {
    await forceSignOut();
    setLoginEmail('');
    setLoginPassword('');
    setShowPassword(false);
    setVerificationNotice('');
    setAuthError('');
    setAuthNotice('');
  };

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employees.filter((emp) => {
      if (filterStatus !== 'Todos' && emp.status !== filterStatus) return false;
      if (filterFunction !== 'Todos') {
        const matchesFunc =
          (emp.functionArea || '').toLowerCase() === filterFunction.toLowerCase() ||
          emp.department === filterFunction;
        if (!matchesFunc) return false;
      }
      if (!q) return true;
      return (
        emp.fullName.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        emp.phone.toLowerCase().includes(q) ||
        emp.documentNumber.toLowerCase().includes(q) ||
        emp.functionArea.toLowerCase().includes(q) ||
        emp.roleTitle.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q)
      );
    });
  }, [employees, searchQuery, filterFunction, filterStatus]);

  const stats = useMemo(() => {
    const active = employees.filter((e) => e.status === 'Activo').length;
    const linked = employees.filter((e) => Boolean(e.authUid.trim())).length;
    const payrollTotal = employees
      .filter((e) => e.status === 'Activo')
      .reduce((sum, e) => sum + e.baseSalary, 0);
    return {
      total: employees.length,
      active,
      linked,
      payrollTotal,
    };
  }, [employees]);

  if (!authReady) {
    return (
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-slate-600">
        A verificar sessão administrativa...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-7 shadow-sm sm:p-9">
        <div className="text-center">
          <img
            src={IMAGES.logo}
            alt="HD Computer — Tecnologia ao seu alcance"
            className="mx-auto h-16 w-auto object-contain sm:h-20"
          />
          <div className="mx-auto mt-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#0A1628] text-[#F5B922]">
            <UserPlus className="h-4 w-4" aria-hidden="true" />
          </div>
          <h3 className="font-display mt-3 text-xl font-bold text-[#0A1628] sm:text-2xl">
            Registo de Funcionários · Admin
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
            Inicie sessão com a conta Google administrativa para registar colaboradores,
            definir funções e executar todas as áreas operacionais.
          </p>
        </div>

        {authError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-left text-xs text-red-800">
            <p className="flex items-start gap-2 font-medium">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{authError}</span>
            </p>
            {authError.includes('Consola Firebase') && (
              <a
                href={FIREBASE_AUTH_PROVIDERS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#87631B] underline underline-offset-2 hover:text-[#0A1628]"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Activar E-mail/Palavra-passe no Firebase Console
              </a>
            )}
          </div>
        )}

        {authNotice && (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-left text-xs font-medium text-emerald-800">
            <p className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{authNotice}</span>
            </p>
          </div>
        )}

        <div className="mt-5">
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleSignIn()}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#0A1628] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#1C3356] cursor-pointer disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4 text-[#F5B922]" aria-hidden="true" />
            {signingIn ? 'A autenticar...' : 'Continuar com Google'}
          </button>
        </div>

        <details className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
          <summary className="cursor-pointer select-none text-center text-xs font-semibold text-slate-600 hover:text-[#0A1628]">
            Ou entrar com e-mail e palavra-passe
          </summary>
          <form onSubmit={(e) => void handleEmailSignIn(e)} autoComplete="off" className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="emp-reg-admin-email"
                className="mb-1.5 block text-xs font-bold text-[#0A1628]"
              >
                E-mail
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="emp-reg-admin-email"
                  type="email"
                  autoComplete="off"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder={ADMIN_BOOTSTRAP_EMAIL}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2.5 pl-10 pr-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="emp-reg-admin-password"
                  className="block text-xs font-bold text-[#0A1628]"
                >
                  Palavra-passe
                </label>
                <button
                  type="button"
                  disabled={resettingPassword}
                  onClick={() => void handlePasswordReset()}
                  className="text-xs font-semibold text-[#1C3356] underline-offset-2 hover:underline cursor-pointer"
                >
                  {resettingPassword ? 'A enviar...' : 'Esqueci a palavra-passe'}
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="emp-reg-admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Introduza a sua palavra-passe"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2.5 pl-10 pr-10 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-[#0A1628] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-5 py-2 text-sm font-semibold text-[#0A1628] hover:bg-[#F6F8FB] cursor-pointer disabled:opacity-60"
            >
              <Mail className="h-4 w-4 text-[#87631B]" />
              {signingIn ? 'A iniciar sessão...' : 'Iniciar sessão com E-mail'}
            </button>
          </form>
        </details>
      </div>
    );
  }

  if (!isAdmin) {
    const needsVerification =
      user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase() &&
      !user.emailVerified;
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h3 className="font-display mt-4 text-xl font-semibold text-[#0A1628]">
          {needsVerification
            ? 'Confirme o seu e-mail administrativo'
            : 'Acesso restrito à Administração'}
        </h3>
        <p className="mt-2 text-sm text-slate-600">
          {needsVerification
            ? `Iniciou sessão como ${user.email}, mas o e-mail ainda não está verificado no Firebase.`
            : `A conta autenticada (${user.email}) não possui privilégios de administração.`}
        </p>
        {verificationNotice && (
          <p className="mt-3 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-medium text-sky-900">
            {verificationNotice}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {needsVerification && (
            <button
              type="button"
              disabled={sendingVerification}
              onClick={() => void handleResendVerification()}
              className="inline-flex items-center gap-2 rounded-md bg-[#0A1628] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1C3356] cursor-pointer"
            >
              <Mail className="h-4 w-4 text-[#F5B922]" />
              {sendingVerification ? 'A enviar...' : 'Reenviar verificação'}
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex items-center gap-2 rounded-md border border-[#CBD5E1] px-4 py-2 text-sm font-semibold text-[#0A1628] hover:bg-[#F6F8FB] cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Terminar sessão
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Admin Top Header & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C29A42]/40 bg-[#0A1628] p-5 text-white shadow-sm">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C29A42] text-[#060E1A]">
            <UserCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#E7C980]">
              Perfil Administrador Activo · {user.email}
            </p>
            <h2 className="font-display mt-0.5 text-lg font-semibold sm:text-xl">
              Gestão de Funcionários &amp; Execução Total de Funções
            </h2>
            <p className="mt-0.5 text-xs text-slate-300">
              Registe colaboradores com ficha completa, defina a função operacional e execute qualquer módulo directamente como administrador.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSubView('funcionarios')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              activeSubView === 'funcionarios'
                ? 'bg-[#F5B922] text-[#060E1A]'
                : 'border border-white/20 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Registar Funcionário
          </button>
          <button
            type="button"
            onClick={() => setActiveSubView('executar')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              activeSubView === 'executar'
                ? 'bg-[#F5B922] text-[#060E1A]'
                : 'border border-white/20 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Play className="h-3.5 w-3.5" />
            Executar Todas as Funções
          </button>
          <button
            type="button"
            onClick={() => void refreshEmployees()}
            disabled={loadingList}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/40 bg-red-950/50 px-3 py-2 text-xs font-semibold text-red-100 hover:bg-red-900/60 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        </div>
      </div>

      {/* KPI Summary Bar */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total de Colaboradores</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-[#0A1628]">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Em Actividade</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-emerald-700">{stats.active}</p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Com Acesso Vinculado</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-[#87631B]">{stats.linked}</p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Folha Mensal Activa</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-[#0A1628]">
            {Math.round(stats.payrollTotal).toLocaleString('pt-PT')} MT
          </p>
        </div>
      </div>

      {/* Execute All Functions Workspace (Admin Profile) */}
      {activeSubView === 'executar' && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#87631B]">
                Execução Unificada · Perfil do Administrador
              </p>
              <h3 className="font-display mt-1 text-xl font-bold text-[#0A1628]">
                Executar qualquer função da empresa sem restrições
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Com o perfil de administrador activo ({user.email}), tem acesso completo para operar todas as funções atribuídas aos colaboradores: imagem e publicidade, vendas e loja, assistência técnica e oficina, consultoria, projectos web, importação/exportação, RH e finanças.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSubView('funcionarios')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1628] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1C3356] cursor-pointer"
            >
              <UserPlus className="h-3.5 w-3.5 text-[#F5B922]" />
              Voltar ao Registo de Funcionários
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {EMPLOYEE_FUNCTION_PRESETS.map((preset) => {
              const Icon = PRESET_ICONS[preset.id] ?? Briefcase;
              const staffInRole = employees.filter(
                (e) =>
                  e.status === 'Activo' &&
                  ((e.functionArea || '').toLowerCase() === preset.label.toLowerCase() ||
                    e.department === preset.department)
              ).length;

              return (
                <div
                  key={preset.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition hover:border-[#C29A42] hover:bg-white hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0A1628] text-[#F5B922]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600 border border-slate-200">
                        {preset.department} · {staffInRole} activo(s)
                      </span>
                    </div>

                    <h4 className="mt-3 text-sm font-bold text-[#0A1628]">{preset.label}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{preset.summary}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3">
                    <button
                      type="button"
                      onClick={() => handleExecuteFunction(preset)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0A1628] px-3 py-2 text-xs font-bold text-white hover:bg-[#1C3356] cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 text-[#F5B922]" />
                      {preset.targetLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetForm();
                        applyPresetDefaults(preset.id);
                        setActiveSubView('funcionarios');
                      }}
                      title="Registar novo colaborador nesta função"
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs font-semibold text-[#0A1628] hover:bg-slate-100 cursor-pointer"
                    >
                      <UserPlus className="h-3.5 w-3.5 text-[#87631B]" />
                      Registar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Registration Form + Registered Staff Directory */}
      {activeSubView === 'funcionarios' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* LEFT: Complete Collaborator Registration Form */}
          <form
            ref={formTopRef}
            onSubmit={handleSave}
            className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-5 xl:col-span-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#87631B]">
                  {editingEmp ? 'Actualização de Ficha' : 'Novo Registo de Colaborador'}
                </p>
                <h3 className="font-display text-lg font-bold text-[#0A1628]">
                  {editingEmp ? `Editar: ${editingEmp.fullName}` : 'Registar Funcionário'}
                </h3>
              </div>
              {editingEmp && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs font-semibold text-[#0A1628] hover:bg-slate-50 cursor-pointer"
                >
                  + Novo Registo
                </button>
              )}
            </div>

            {saveError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{saveError}</span>
              </div>
            )}
            {saveSuccess && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{saveSuccess}</span>
              </div>
            )}

            {/* Block 1: Identificação & Contactos */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0A1628]">
                1. Identificação &amp; Contactos
              </p>
              <div>
                <label className="block text-xs font-semibold text-[#0A1628]">
                  Nome Completo *
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex.: Carlos Alberto Matusse"
                  className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    E-mail *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="colaborador@hdcomputer.mz"
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    Telefone / WhatsApp
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+258 84 000 0000"
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    BI / Passaporte / NUIT
                  </label>
                  <input
                    value={documentNumber}
                    onChange={(e) => setDocumentNumber(e.target.value)}
                    placeholder="Ex.: 110100123456A"
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    Data de Admissão
                  </label>
                  <input
                    type="date"
                    value={hireDate}
                    onChange={(e) => setHireDate(e.target.value)}
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    Morada / Residência
                  </label>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Bairro, Avenida, Cidade"
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    Contacto de Emergência
                  </label>
                  <input
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    placeholder="Nome + Telefone"
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0A1628]">
                  Firebase Auth UID (opcional — para acesso ao Painel do Funcionário)
                </label>
                <input
                  value={authUid}
                  onChange={(e) => setAuthUid(e.target.value)}
                  placeholder="Cole aqui o UID do utilizador autenticado"
                  className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 font-mono text-xs text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                />
              </div>
            </div>

            {/* Block 2: Definição de Função */}
            <div className="space-y-3 rounded-xl border border-[#C29A42]/40 bg-amber-50/30 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#87631B]">
                2. Definição da Função Operacional
              </p>

              <div>
                <label className="block text-xs font-semibold text-[#0A1628]">
                  Função Principal na Empresa *
                </label>
                <select
                  value={selectedPresetId}
                  onChange={(e) => applyPresetDefaults(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-sm font-semibold text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                >
                  {EMPLOYEE_FUNCTION_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.label}
                    </option>
                  ))}
                  <option value="__custom__">Outra função personalizada...</option>
                </select>
                {activePresetInfo && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#C29A42]/30 bg-white px-3 py-2 text-[11px] text-slate-600">
                    <span>{activePresetInfo.summary}</span>
                    <button
                      type="button"
                      onClick={() => handleExecuteFunction(activePresetInfo)}
                      className="inline-flex shrink-0 items-center gap-1 font-bold text-[#87631B] hover:text-[#0A1628] cursor-pointer"
                    >
                      <Play className="h-3 w-3" />
                      Testar / Executar como Admin
                    </button>
                  </div>
                )}
              </div>

              {selectedPresetId === '__custom__' && (
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    Nome da Função Personalizada *
                  </label>
                  <input
                    required
                    value={customFunctionArea}
                    onChange={(e) => setCustomFunctionArea(e.target.value)}
                    placeholder="Ex.: Fotografia & Publicidade Digital"
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    Cargo / Título Específico *
                  </label>
                  <input
                    required
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    placeholder="Ex.: Técnico Sénior"
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    Departamento *
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as DepartmentName)}
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    Horário / Turno
                  </label>
                  <input
                    value={shiftSchedule}
                    onChange={(e) => setShiftSchedule(e.target.value)}
                    placeholder="Seg–Sex · 08:00–17:00"
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    Estado
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as EmployeeStatus)}
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  >
                    {EMPLOYEE_STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Block 3: Contrato, Remuneração & Permissões */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0A1628]">
                3. Contrato, Remuneração &amp; Permissões do Módulo
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    Tipo de Contrato
                  </label>
                  <select
                    value={contractType}
                    onChange={(e) => setContractType(e.target.value as ContractType)}
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2 text-xs text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  >
                    {CONTRACT_TYPES.map((ct) => (
                      <option key={ct} value={ct}>
                        {ct}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    Termo do Contrato
                  </label>
                  <input
                    type="date"
                    value={contractEndDate}
                    onChange={(e) => setContractEndDate(e.target.value)}
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2 text-xs text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    Salário Base (MT)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={baseSalary}
                    onChange={(e) => setBaseSalary(e.target.value)}
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0A1628]">
                  Benefícios e Subsídios
                </label>
                <input
                  value={benefits}
                  onChange={(e) => setBenefits(e.target.value)}
                  placeholder="Ex.: Subsídio de transporte, alimentação, seguro..."
                  className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0A1628]">
                  Responsabilidades &amp; Tarefas Atribuídas
                </label>
                <textarea
                  rows={2}
                  value={responsibilities}
                  onChange={(e) => setResponsibilities(e.target.value)}
                  placeholder="Descreva as responsabilidades diárias e metas desta função..."
                  className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                />
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-[#0A1628]">
                  Competências e Acesso Funcional (também executáveis pelo Admin)
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs text-[#0A1628]">
                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canManageMarketing}
                      onChange={(e) => setCanManageMarketing(e.target.checked)}
                    />
                    <span>Imagem &amp; Publicidade</span>
                  </label>
                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canManageStore}
                      onChange={(e) => setCanManageStore(e.target.checked)}
                    />
                    <span>Vendas, Loja &amp; Stock</span>
                  </label>
                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canManageWorkshop}
                      onChange={(e) => setCanManageWorkshop(e.target.checked)}
                    />
                    <span>Técnico / Oficina &amp; TI</span>
                  </label>
                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canApproveQuotes}
                      onChange={(e) => setCanApproveQuotes(e.target.checked)}
                    />
                    <span>Emitir Orçamentos</span>
                  </label>
                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canManageFinance}
                      onChange={(e) => setCanManageFinance(e.target.checked)}
                    />
                    <span>Operações Financeiras</span>
                  </label>
                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canViewPayroll}
                      onChange={(e) => setCanViewPayroll(e.target.checked)}
                    />
                    <span>Consultar Recibos</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    Avaliação (0–5)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    step={0.1}
                    value={performanceScore}
                    onChange={(e) => setPerformanceScore(e.target.value)}
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628]">
                    Histórico / Promoções
                  </label>
                  <input
                    value={promotionHistory}
                    onChange={(e) => setPromotionHistory(e.target.value)}
                    placeholder="Ex.: Promovido em 2025..."
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0A1628]">
                  Notas de Desempenho
                </label>
                <textarea
                  rows={2}
                  value={performanceNotes}
                  onChange={(e) => setPerformanceNotes(e.target.value)}
                  placeholder="Observações da avaliação ou objectivos..."
                  className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#C29A42] px-5 py-2.5 text-sm font-bold text-[#060E1A] transition hover:bg-[#D4B05C] cursor-pointer disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {saving
                ? 'A guardar registo...'
                : editingEmp
                  ? 'Guardar Alterações do Colaborador'
                  : 'Registar Funcionário'}
            </button>
          </form>

          {/* RIGHT: Staff Directory & Quick Function Launcher */}
          <div className="space-y-4 xl:col-span-7">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0A1628]">
                    Equipa Registada ({filteredEmployees.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Clique em <strong>Executar Função</strong> em qualquer colaborador para operar essa área com o perfil do administrador.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSubView('executar')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1628] px-3 py-2 text-xs font-bold text-white hover:bg-[#1C3356] cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 text-[#F5B922]" />
                  Todas as Funções (Admin)
                </button>
              </div>

              {/* Filters */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                <div className="relative sm:col-span-6">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Pesquisar nome, função, BI/NUIT, e-mail..."
                    className="h-9 w-full rounded-md border border-[#CBD5E1] pl-9 pr-3 text-xs text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-4">
                  <select
                    value={filterFunction}
                    onChange={(e) => setFilterFunction(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  >
                    <option value="Todos">Todas as funções</option>
                    {EMPLOYEE_FUNCTION_PRESETS.map((p) => (
                      <option key={p.id} value={p.label}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <select
                    value={filterStatus}
                    onChange={(e) =>
                      setFilterStatus(e.target.value as 'Todos' | EmployeeStatus)
                    }
                    className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  >
                    <option value="Todos">Todos</option>
                    <option value="Activo">Activos</option>
                    <option value="Inactivo">Inactivos</option>
                  </select>
                </div>
              </div>

              {loadError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
                  {loadError}
                </div>
              )}

              <div className="mt-4 space-y-3">
                {loadingList ? (
                  <p className="py-8 text-center text-xs text-slate-500">
                    A carregar colaboradores...
                  </p>
                ) : filteredEmployees.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] p-8 text-center">
                    <Users className="mx-auto h-8 w-8 text-slate-400" />
                    <p className="mt-2 text-sm font-semibold text-[#0A1628]">
                      Nenhum colaborador encontrado
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Utilize o formulário ao lado para registar o primeiro funcionário e definir a sua função.
                    </p>
                  </div>
                ) : (
                  filteredEmployees.map((emp) => {
                    const matchedPreset = findMatchingPreset(emp.functionArea, emp.department);
                    const permissions: string[] = [];
                    if (emp.canManageMarketing) permissions.push('Imagem & Publicidade');
                    if (emp.canManageStore) permissions.push('Vendas & Loja');
                    if (emp.canManageWorkshop) permissions.push('Técnico / Oficina');
                    if (emp.canApproveQuotes) permissions.push('Orçamentos');
                    if (emp.canManageFinance) permissions.push('Financeiro');
                    if (emp.canViewPayroll) permissions.push('Recibos');

                    return (
                      <div
                        key={emp.employeeId}
                        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition hover:border-[#C29A42]/70 hover:bg-white"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-bold text-[#0A1628]">{emp.fullName}</h4>
                              <span
                                className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                  emp.status === 'Activo'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {emp.status}
                              </span>
                              <span className="rounded-md bg-[#0A1628] px-2 py-0.5 text-[10px] font-bold text-[#F5B922]">
                                {emp.functionArea || emp.roleTitle}
                              </span>
                            </div>

                            <p className="mt-1 text-xs font-medium text-slate-700">
                              <Briefcase className="mr-1 inline h-3.5 w-3.5 text-[#87631B]" />
                              {emp.roleTitle} ·{' '}
                              <Building2 className="mx-1 inline h-3.5 w-3.5 text-slate-400" />
                              {emp.department} · {emp.contractType}
                            </p>

                            <div className="mt-2 grid grid-cols-1 gap-1.5 text-[11px] text-slate-600 sm:grid-cols-2">
                              <span>
                                <Mail className="mr-1 inline h-3 w-3 text-slate-400" />
                                {emp.email}
                              </span>
                              {emp.phone && (
                                <span>
                                  <Phone className="mr-1 inline h-3 w-3 text-slate-400" />
                                  {emp.phone}
                                </span>
                              )}
                              {emp.documentNumber && (
                                <span>
                                  <FileText className="mr-1 inline h-3 w-3 text-slate-400" />
                                  BI/NUIT: {emp.documentNumber}
                                </span>
                              )}
                              {emp.hireDate && (
                                <span>
                                  <Calendar className="mr-1 inline h-3 w-3 text-slate-400" />
                                  Admissão: {emp.hireDate}
                                </span>
                              )}
                              {emp.address && (
                                <span className="sm:col-span-2">
                                  <MapPin className="mr-1 inline h-3 w-3 text-slate-400" />
                                  {emp.address}
                                  {emp.emergencyContact ? ` · Emergência: ${emp.emergencyContact}` : ''}
                                </span>
                              )}
                            </div>

                            <p className="mt-1.5 text-[11px] text-slate-600">
                              Salário: <strong className="text-[#0A1628]">{Math.round(emp.baseSalary).toLocaleString('pt-PT')} MT</strong> · Turno: {emp.shiftSchedule || '--'} · UID:{' '}
                              <span className="font-mono">
                                {emp.authUid ? `${emp.authUid.slice(0, 10)}...` : 'Não vinculado'}
                              </span>
                            </p>

                            {permissions.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {permissions.map((perm) => (
                                  <span
                                    key={perm}
                                    className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700"
                                  >
                                    {perm}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {matchedPreset && (
                              <button
                                type="button"
                                onClick={() => handleExecuteFunction(matchedPreset)}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#0A1628] px-2.5 py-1.5 text-[11px] font-bold text-[#F5B922] hover:bg-[#1C3356] cursor-pointer"
                              >
                                <Play className="h-3 w-3" />
                                Executar Função
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleEditEmployee(emp)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0A1628] hover:bg-slate-100 cursor-pointer"
                            >
                              <Pencil className="h-3 w-3" />
                              Editar
                            </button>
                            {confirmDeleteId === emp.employeeId ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={deletingId === emp.employeeId}
                                  onClick={() => void handleDelete(emp)}
                                  className="rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-red-700 cursor-pointer disabled:opacity-60"
                                >
                                  Confirmar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                  Cancelar
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(emp.employeeId)}
                                aria-label={`Remover ${emp.fullName}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-red-700 hover:bg-red-100 cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                                Remover
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
