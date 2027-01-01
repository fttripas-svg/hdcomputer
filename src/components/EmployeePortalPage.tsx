import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  onAuthStateChanged,
  sendEmailVerification,
  type User,
} from 'firebase/auth';
import {
  AlertCircle,
  Bell,
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  FileText,
  LogOut,
  Mail,
  MessageSquare,
  Phone,
  Play,
  Plus,
  RefreshCw,
  Send,
  Shield,
  Star,
  User as UserIcon,
  Users,
} from 'lucide-react';
import {
  clockInToday,
  clockOutRecord,
  DEPARTMENT_CAPABILITIES,
  DEPARTMENTS,
  EMPLOYEE_FUNCTION_PRESETS,
  getCompanySettings,
  getMyEmployeeProfile,
  getTodayDateKey,
  INTERNAL_CLIENT_STATUS_OPTIONS,
  LEAVE_KIND_OPTIONS,
  listEmployeeDirectory,
  listMyAttendance,
  listMyClients,
  listMyLeaveRequests,
  listMyMessages,
  listMyProjects,
  listMyTasks,
  MESSAGE_PRIORITY_OPTIONS,
  QUOTE_STATUS_OPTIONS,
  saveInternalClient,
  sendInternalMessage,
  submitLeaveRequest,
  TASK_STATUS_OPTIONS,
  updateInternalClient,
  updateMyEmployeePhone,
  updateMyTaskProgress,
  type AttendanceRecord,
  type CompanyProjectRecord,
  type CompanySettingRecord,
  type DepartmentName,
  type EmployeeDirectoryEntry,
  type EmployeeRecord,
  type EmployeeTaskRecord,
  type InternalClientRecord,
  type InternalClientStatus,
  type InternalMessageRecord,
  type LeaveKind,
  type LeaveRequestRecord,
  type MessageKind,
  type MessagePriority,
  type QuoteStatus,
  type TaskStatus,
} from '../lib/companyManagementService';
import { checkIsAdminUser } from '../lib/consultancyService';
import { IMAGES } from '../data/siteData';
import { auth, forceSignOut, getFirebaseAuthErrorMessage } from '../lib/firebase';
import { PortalAuthCard } from './PortalAuthCard';
import type { PageId } from '../routes';

type EmployeeTab =
  | 'painel'
  | 'perfil'
  | 'tarefas'
  | 'assiduidade'
  | 'clientes'
  | 'departamento'
  | 'comunicacao';

interface EmployeePortalPageProps {
  onNavigate: (page: PageId) => void;
}

const NAV_TABS: { id: EmployeeTab; label: string; icon: typeof UserIcon }[] = [
  { id: 'painel', label: 'Meu painel', icon: Briefcase },
  { id: 'perfil', label: 'Meu perfil', icon: UserIcon },
  { id: 'tarefas', label: 'Minhas tarefas', icon: ClipboardList },
  { id: 'assiduidade', label: 'Assiduidade', icon: Clock },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'departamento', label: 'Departamento', icon: Building2 },
  { id: 'comunicacao', label: 'Comunicação', icon: MessageSquare },
];

const TASK_STATUS_BADGE: Record<TaskStatus, string> = {
  Pendente: 'bg-amber-100 text-amber-800 border-amber-200',
  'Em curso': 'bg-sky-100 text-sky-800 border-sky-200',
  Submetida: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  Concluída: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'Com dificuldade': 'bg-red-100 text-red-800 border-red-200',
};

const LEAVE_STATUS_BADGE: Record<string, string> = {
  Pendente: 'bg-amber-100 text-amber-800 border-amber-200',
  Aprovado: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Rejeitado: 'bg-red-100 text-red-800 border-red-200',
};

export function EmployeePortalPage({ onNavigate }: EmployeePortalPageProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<EmployeeTab>('painel');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [copiedUid, setCopiedUid] = useState(false);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [isAdminUser, setIsAdminUser] = useState(false);

  const [profile, setProfile] = useState<EmployeeRecord | null>(null);
  const [directory, setDirectory] = useState<EmployeeDirectoryEntry[]>([]);
  const [tasks, setTasks] = useState<EmployeeTaskRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequestRecord[]>([]);
  const [clients, setClients] = useState<InternalClientRecord[]>([]);
  const [messages, setMessages] = useState<InternalMessageRecord[]>([]);
  const [projects, setProjects] = useState<CompanyProjectRecord[]>([]);
  const [settings, setSettings] = useState<CompanySettingRecord | null>(null);

  // Profile phone edit
  const [phoneInput, setPhoneInput] = useState('');
  const [savingPhone, setSavingPhone] = useState(false);

  // Attendance note
  const [attendanceNote, setAttendanceNote] = useState('');
  const [clockBusy, setClockBusy] = useState(false);

  // Leave request form
  const [leaveKind, setLeaveKind] = useState<LeaveKind>('Férias');
  const [leaveStart, setLeaveStart] = useState(getTodayDateKey());
  const [leaveEnd, setLeaveEnd] = useState(getTodayDateKey());
  const [leaveReason, setLeaveReason] = useState('');
  const [submittingLeave, setSubmittingLeave] = useState(false);

  // Task edit selection
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [taskStatus, setTaskStatus] = useState<TaskStatus>('Em curso');
  const [taskProgress, setTaskProgress] = useState(0);
  const [taskAttachNote, setTaskAttachNote] = useState('');
  const [taskDifficulty, setTaskDifficulty] = useState('');
  const [savingTask, setSavingTask] = useState(false);

  // Client form
  const [clientName, setClientName] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientStatus, setClientStatus] = useState<InternalClientStatus>('Activo');
  const [clientNote, setClientNote] = useState('');
  const [clientComplaint, setClientComplaint] = useState('');
  const [clientQuoteAmt, setClientQuoteAmt] = useState('0');
  const [clientQuoteStatus, setClientQuoteStatus] = useState<QuoteStatus>('Nenhum');
  const [savingClient, setSavingClient] = useState(false);
  const [editingClientId, setEditingClientId] = useState<string | null>(null);

  // Internal message form
  const [msgKind, setMsgKind] = useState<MessageKind>('mensagem');
  const [msgRecipient, setMsgRecipient] = useState('all');
  const [msgTitle, setMsgTitle] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [msgPriority, setMsgPriority] = useState<MessagePriority>('Normal');
  const [msgMeetingDate, setMsgMeetingDate] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  const flashSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setErrorMsg('');
    window.setTimeout(() => {
      setSuccessMsg((curr) => (curr === msg ? '' : curr));
    }, 4500);
  };

  const loadWorkspace = useCallback(async () => {
    const current = auth.currentUser;
    if (!current || !current.emailVerified) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const adminFlag = await checkIsAdminUser().catch(() => false);
      setIsAdminUser(adminFlag);
      const [emp, dir, myTasks, myAtt, myLeaves, myClients, myMsgs, myProjects, cfg] =
        await Promise.all([
          getMyEmployeeProfile().catch(() => null),
          listEmployeeDirectory(adminFlag).catch(() => []),
          listMyTasks().catch(() => []),
          listMyAttendance().catch(() => []),
          listMyLeaveRequests().catch(() => []),
          listMyClients().catch(() => []),
          listMyMessages().catch(() => []),
          listMyProjects().catch(() => []),
          getCompanySettings().catch(() => null),
        ]);
      setProfile(emp);
      setPhoneInput(emp?.phone ?? '');
      setDirectory(dir);
      setTasks(myTasks);
      setAttendance(myAtt);
      setLeaves(myLeaves);
      setClients(myClients);
      setMessages(myMsgs);
      setProjects(myProjects);
      setSettings(cfg);
      if (myTasks.length > 0) {
        setSelectedTaskId((prev) => prev ?? myTasks[0].taskId);
      }
    } catch {
      setErrorMsg('Não foi possível carregar os dados da sua área operacional.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser && nextUser.emailVerified) {
        void loadWorkspace();
      } else {
        setIsAdminUser(false);
        setProfile(null);
        setTasks([]);
        setAttendance([]);
        setLeaves([]);
        setClients([]);
        setMessages([]);
        setProjects([]);
      }
    });
    return unsub;
  }, [loadWorkspace]);

  const selectedTask = useMemo(
    () => tasks.find((t) => t.taskId === selectedTaskId) ?? null,
    [tasks, selectedTaskId]
  );

  useEffect(() => {
    if (!selectedTask) return;
    setTaskStatus(selectedTask.status);
    setTaskProgress(selectedTask.progress);
    setTaskAttachNote(selectedTask.attachmentNote);
    setTaskDifficulty(selectedTask.difficultyNote);
  }, [selectedTask]);

  const todayAttendance = useMemo(
    () => attendance.find((a) => a.dateKey === getTodayDateKey()) ?? null,
    [attendance]
  );

  const effectiveDepartment: DepartmentName =
    profile?.department ?? 'Administração';
  const effectiveName =
    profile?.fullName || user?.displayName || user?.email || 'Funcionário';

  const departmentInfo = DEPARTMENT_CAPABILITIES[effectiveDepartment];

  const executablePresets = useMemo(() => {
    if (isAdminUser) return EMPLOYEE_FUNCTION_PRESETS;
    if (!profile) return [];
    return EMPLOYEE_FUNCTION_PRESETS.filter((preset) => {
      if (
        (profile.functionArea || '').toLowerCase() === preset.label.toLowerCase() ||
        profile.department === preset.department
      ) {
        return true;
      }
      if (preset.id === 'imagem-publicidade' && profile.canManageMarketing) return true;
      if (preset.id === 'vendas-loja' && profile.canManageStore) return true;
      if (
        (preset.id === 'tecnico-oficina' || preset.id === 'tecnico-servicos-ti') &&
        profile.canManageWorkshop
      ) {
        return true;
      }
      if (preset.id === 'financeiro' && profile.canManageFinance) return true;
      return false;
    });
  }, [isAdminUser, profile]);

  const announcements = useMemo(
    () => messages.filter((m) => m.kind === 'comunicado'),
    [messages]
  );
  const meetings = useMemo(
    () => messages.filter((m) => m.kind === 'reuniao'),
    [messages]
  );
  const pendingTasksCount = useMemo(
    () => tasks.filter((t) => t.status !== 'Concluída').length,
    [tasks]
  );
  const avgProgress = useMemo(() => {
    if (tasks.length === 0) return 0;
    return Math.round(tasks.reduce((sum, t) => sum + t.progress, 0) / tasks.length);
  }, [tasks]);

  const handleCopyUid = async () => {
    if (!user) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setSendingVerify(true);
    try {
      await sendEmailVerification(user);
      flashSuccess(`Link de verificação reenviado para ${user.email}. Confirme e volte a iniciar sessão.`);
    } catch (err) {
      setErrorMsg(getFirebaseAuthErrorMessage(err));
    } finally {
      setSendingVerify(false);
    }
  };

  const handleSavePhone = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSavingPhone(true);
    setErrorMsg('');
    try {
      await updateMyEmployeePhone(profile.employeeId, phoneInput);
      setProfile((prev) => (prev ? { ...prev, phone: phoneInput.trim() } : prev));
      flashSuccess('Contacto telefónico actualizado com sucesso.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao actualizar o contacto.');
    } finally {
      setSavingPhone(false);
    }
  };

  const handleClockIn = async () => {
    setClockBusy(true);
    setErrorMsg('');
    try {
      await clockInToday(effectiveName, effectiveDepartment, attendanceNote);
      setAttendanceNote('');
      await loadWorkspace();
      flashSuccess('Entrada registada com sucesso.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível registar entrada.');
    } finally {
      setClockBusy(false);
    }
  };

  const handleClockOut = async () => {
    if (!todayAttendance) return;
    setClockBusy(true);
    setErrorMsg('');
    try {
      await clockOutRecord(todayAttendance.recordId, attendanceNote || todayAttendance.notes);
      setAttendanceNote('');
      await loadWorkspace();
      flashSuccess('Saída registada com sucesso.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível registar saída.');
    } finally {
      setClockBusy(false);
    }
  };

  const handleSubmitLeave = async (e: FormEvent) => {
    e.preventDefault();
    setSubmittingLeave(true);
    setErrorMsg('');
    try {
      await submitLeaveRequest({
        employeeName: effectiveName,
        department: effectiveDepartment,
        kind: leaveKind,
        startDate: leaveStart,
        endDate: leaveEnd,
        reason: leaveReason,
      });
      setLeaveReason('');
      await loadWorkspace();
      flashSuccess('Solicitação submetida à Direcção.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao submeter solicitação.');
    } finally {
      setSubmittingLeave(false);
    }
  };

  const handleSaveTaskProgress = async (overrideStatus?: TaskStatus, overrideProgress?: number) => {
    if (!selectedTask) return;
    setSavingTask(true);
    setErrorMsg('');
    const nextStatus = overrideStatus ?? taskStatus;
    const nextProgress = overrideProgress ?? taskProgress;
    try {
      await updateMyTaskProgress(selectedTask.taskId, {
        status: nextStatus,
        progress: nextProgress,
        attachmentNote: taskAttachNote,
        difficultyNote: taskDifficulty,
      });
      setTasks((prev) =>
        prev.map((t) =>
          t.taskId === selectedTask.taskId
            ? {
                ...t,
                status: nextStatus,
                progress: nextProgress,
                attachmentNote: taskAttachNote,
                difficultyNote: taskDifficulty,
                updatedAt: new Date(),
              }
            : t
        )
      );
      flashSuccess('Progresso da tarefa guardado.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao guardar progresso da tarefa.');
    } finally {
      setSavingTask(false);
    }
  };

  const handleSaveClient = async (e: FormEvent) => {
    e.preventDefault();
    setSavingClient(true);
    setErrorMsg('');
    try {
      if (editingClientId) {
        await updateInternalClient(editingClientId, {
          status: clientStatus,
          lastNote: clientNote,
          complaintSummary: clientComplaint,
          quoteAmount: profile?.canApproveQuotes ? Number(clientQuoteAmt) || 0 : 0,
          quoteStatus: profile?.canApproveQuotes ? clientQuoteStatus : 'Nenhum',
        });
        flashSuccess('Atendimento do cliente actualizado.');
      } else {
        await saveInternalClient({
          name: clientName,
          company: clientCompany,
          email: clientEmail,
          phone: clientPhone,
          department: effectiveDepartment,
          status: clientStatus,
          lastNote: clientNote,
          complaintSummary: clientComplaint,
          quoteAmount: profile?.canApproveQuotes ? Number(clientQuoteAmt) || 0 : 0,
          quoteStatus: profile?.canApproveQuotes ? clientQuoteStatus : 'Nenhum',
        });
        flashSuccess('Novo cliente registado com sucesso.');
      }
      setEditingClientId(null);
      setClientName('');
      setClientCompany('');
      setClientEmail('');
      setClientPhone('');
      setClientNote('');
      setClientComplaint('');
      setClientQuoteAmt('0');
      setClientQuoteStatus('Nenhum');
      await loadWorkspace();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao guardar cliente.');
    } finally {
      setSavingClient(false);
    }
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    setSendingMsg(true);
    setErrorMsg('');
    try {
      await sendInternalMessage({
        kind: msgKind === 'comunicado' ? 'mensagem' : msgKind,
        title: msgTitle,
        body: msgBody,
        senderName: effectiveName,
        recipientUid: msgRecipient,
        department: effectiveDepartment,
        meetingDate: msgKind === 'reuniao' ? msgMeetingDate : '',
        priority: msgPriority,
      });
      setMsgTitle('');
      setMsgBody('');
      setMsgMeetingDate('');
      await loadWorkspace();
      flashSuccess('Comunicação enviada com sucesso.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao enviar comunicação.');
    } finally {
      setSendingMsg(false);
    }
  };

  if (!authReady) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F4F8FD]">
        <p className="text-sm font-semibold text-[#041838]">A verificar sessão...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <section className="min-h-[75vh] bg-gradient-to-b from-[#F4F8FD] to-white px-4 py-12 sm:px-6">
        <PortalAuthCard
          key={user ? 'signed-in' : 'signed-out'}
          badgeText="Área Operacional · Equipa HD"
          title="Painel do Funcionário"
          subtitle="Aceda às suas tarefas, assiduidade, clientes atribuídos e comunicação interna."
          helperNote="O acesso é restrito ao departamento, cargo e permissões atribuídas pela Direcção da HD Computer. Após o primeiro acesso, poderá copiar o seu código de utilizador (UID) para vinculação ao seu perfil."
          onAuthenticated={() => void loadWorkspace()}
        />
      </section>
    );
  }

  if (!user.emailVerified) {
    return (
      <section className="min-h-[70vh] bg-[#F4F8FD] px-4 py-12">
        <div className="mx-auto max-w-lg rounded-2xl border border-amber-300 bg-white p-6 text-center shadow-lg">
          <Mail className="mx-auto h-10 w-10 text-[#F5B922]" />
          <h2 className="mt-3 text-xl font-black text-[#041838]">
            Confirme o seu e-mail
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            A conta <strong>{user.email}</strong> precisa de estar verificada para aceder ao
            Painel do Funcionário.
          </p>
          {successMsg && (
            <p className="mt-3 rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-700">
              {successMsg}
            </p>
          )}
          {errorMsg && (
            <p className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
              {errorMsg}
            </p>
          )}
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              disabled={sendingVerify}
              onClick={handleResendVerification}
              className="rounded-xl bg-[#041838] px-4 py-2 text-xs font-bold text-white hover:bg-[#0A2F6E] cursor-pointer"
            >
              {sendingVerify ? 'A enviar...' : 'Reenviar verificação'}
            </button>
            <button
              type="button"
              onClick={() => void forceSignOut()}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Terminar sessão
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F8FD]">
      {/* Executive Sub-Header */}
      <div className="bg-gradient-to-r from-[#041838] via-[#07265B] to-[#010C26] text-white">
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
                Painel do Funcionário · Acesso Operacional
              </p>
              <h1 className="mt-0.5 text-2xl font-black tracking-tight">
                Olá, {effectiveName}
              </h1>
              <p className="text-xs text-slate-200/90">
                {profile
                  ? `${profile.functionArea || profile.roleTitle} (${profile.roleTitle}) · Departamento: ${profile.department} · Horário: ${profile.shiftSchedule || 'Por definir'}`
                  : isAdminUser
                    ? `Perfil Administrador Activo (${user.email}) · Acesso completo para executar todas as funções`
                    : `Conta: ${user.email} · Perfil ainda não vinculado pela Direcção`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAdminUser && (
              <button
                type="button"
                onClick={() => onNavigate('painel-admin')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#F5B922]/60 bg-[#F5B922]/20 px-3 py-2 text-xs font-bold text-[#FFD43B] hover:bg-[#F5B922]/30 cursor-pointer"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Registar Funcionários (Admin)</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('painel-director')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#F5B922]/60 bg-white/10 px-3 py-2 text-xs font-bold text-[#FFD43B] hover:bg-white/15 cursor-pointer"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Painel do Director</span>
            </button>
            <button
              type="button"
              onClick={() => void loadWorkspace()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Actualizar</span>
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

        {/* Navigation tabs */}
        <div className="w-full px-2 sm:px-3">
          <div className="flex gap-1 overflow-x-auto pb-2 no-scrollbar">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#F5B922] text-[#041838]'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rgb-divider" aria-hidden="true" />

      <div className="w-full px-2 py-2 sm:px-3">
        {/* Notifications */}
        {errorMsg && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Unlinked UID helper banner (only for non-admin accounts) */}
        {!profile && !loading && !isAdminUser && (
          <div className="mb-6 rounded-2xl border border-[#F5B922]/70 bg-amber-50 p-4 text-[#041838]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-black">Conta ainda não vinculada a um funcionário</h3>
                <p className="mt-0.5 text-xs text-slate-700">
                  Envie o seu UID abaixo ao Director para que ele vincule o seu departamento,
                  cargo, horário e permissões em <strong>Painel do Director → Funcionários</strong>.
                </p>
                <p className="mt-1.5 font-mono text-xs font-bold text-[#041838] break-all">
                  UID: {user.uid}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyUid}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#041838] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0A2F6E] cursor-pointer"
              >
                {copiedUid ? <Check className="h-3.5 w-3.5 text-[#F5B922]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedUid ? 'UID copiado' : 'Copiar UID'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Inactive account notice */}
        {profile && profile.status === 'Inactivo' && (
          <div className="mb-6 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm font-semibold text-red-800">
            O seu perfil encontra-se marcado como <strong>Inactivo</strong> pela Direcção.
            Contacte a Administração da HD Computer caso necessite de reactivação.
          </div>
        )}

        {/* TAB 1: MEU PAINEL */}
        {activeTab === 'painel' && (
          <div className="space-y-6">
            {settings?.institutionalNotice && (
              <div className="flex items-start gap-3 rounded-2xl border border-[#F5B922]/60 bg-white p-4 shadow-xs">
                <Bell className="mt-0.5 h-5 w-5 shrink-0 text-[#F5B922]" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#87631B]">
                    Aviso Institucional
                  </p>
                  <p className="mt-0.5 text-sm text-[#041838]">{settings.institutionalNotice}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <p className="text-xs font-semibold text-slate-500">Tarefas em aberto</p>
                <p className="mt-2 text-3xl font-black text-[#041838] tabular-nums">
                  {pendingTasksCount}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Progresso médio: {avgProgress}%
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <p className="text-xs font-semibold text-slate-500">Assiduidade de hoje</p>
                <p className="mt-2 text-lg font-black text-[#041838]">
                  {todayAttendance
                    ? todayAttendance.checkOutTime
                      ? `${todayAttendance.checkInTime} → ${todayAttendance.checkOutTime}`
                      : `Entrada: ${todayAttendance.checkInTime}`
                    : 'Sem registo'}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">{getTodayDateKey()}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <p className="text-xs font-semibold text-slate-500">Clientes atribuídos</p>
                <p className="mt-2 text-3xl font-black text-[#041838] tabular-nums">
                  {clients.length}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {clients.filter((c) => c.status === 'Reclamação').length} com reclamação
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <p className="text-xs font-semibold text-slate-500">Avaliação de desempenho</p>
                <p className="mt-2 text-3xl font-black text-[#041838] tabular-nums">
                  {profile && profile.performanceScore > 0
                    ? `${profile.performanceScore.toFixed(1)}/5`
                    : '--'}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {profile?.functionArea || profile?.department || (isAdminUser ? 'Administrador Global' : 'Sem departamento vinculado')}
                </p>
              </div>
            </div>

            {executablePresets.length > 0 && (
              <div className="rounded-2xl border border-[#F5B922]/60 bg-white p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#87631B]">
                      {isAdminUser ? 'Perfil Administrador · Execução de Funções' : 'Minhas Funções Operacionais'}
                    </p>
                    <h2 className="text-base font-black text-[#041838]">
                      {isAdminUser
                        ? 'Executar qualquer função de colaborador directamente'
                        : 'Aceder às áreas definidas para a sua função'}
                    </h2>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {executablePresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onNavigate(preset.targetPage as PageId)}
                      className="flex flex-col items-start justify-between rounded-xl border border-slate-200 bg-[#F4F8FD] p-3 text-left transition hover:border-[#041838] hover:bg-white cursor-pointer"
                    >
                      <span className="text-xs font-black text-[#041838]">{preset.label}</span>
                      <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#87631B]">
                        <Play className="h-3 w-3" />
                        {preset.targetLabel}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Quick Attendance & Tasks */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-[#041838]">Resumo de tarefas</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('tarefas')}
                    className="text-xs font-bold text-[#0A2F6E] hover:underline cursor-pointer"
                  >
                    Ver todas
                  </button>
                </div>
                {tasks.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    Ainda não tem tarefas atribuídas.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2.5">
                    {tasks.slice(0, 5).map((task) => (
                      <li
                        key={task.taskId}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#041838]">
                            {task.title}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Prazo: {task.dueDate || 'Por definir'} · {task.progress}%
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-bold ${TASK_STATUS_BADGE[task.status]}`}
                        >
                          {task.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Management announcements */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-[#041838]">Comunicados da Direcção</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('comunicacao')}
                    className="text-xs font-bold text-[#0A2F6E] hover:underline cursor-pointer"
                  >
                    Abrir mural
                  </button>
                </div>
                {announcements.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    Sem comunicados recentes da Direcção.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2.5">
                    {announcements.slice(0, 4).map((msg) => (
                      <li
                        key={msg.messageId}
                        className="rounded-xl border border-[#F5B922]/40 bg-amber-50/40 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-[#041838]">{msg.title}</p>
                          <span className="text-[10px] font-bold uppercase text-[#87631B]">
                            {msg.priority}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-700">{msg.body}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MEU PERFIL */}
        {activeTab === 'perfil' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
              <h2 className="text-lg font-black text-[#041838]">Dados pessoais e profissionais</h2>
              <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Nome completo</p>
                  <p className="mt-0.5 font-bold text-[#041838]">{effectiveName}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-bold uppercase text-slate-400">E-mail</p>
                  <p className="mt-0.5 font-bold text-[#041838]">{profile?.email || user.email}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Função Principal</p>
                  <p className="mt-0.5 font-bold text-[#041838]">
                    {profile?.functionArea || (isAdminUser ? 'Administrador Geral (Todas as funções)' : 'Por definir pela Direcção')}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Cargo</p>
                  <p className="mt-0.5 font-bold text-[#041838]">
                    {profile?.roleTitle || (isAdminUser ? 'Administrador' : 'Por definir pela Direcção')}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Departamento</p>
                  <p className="mt-0.5 font-bold text-[#041838]">
                    {profile?.department || (isAdminUser ? 'Administração' : 'Por vincular')}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-bold uppercase text-slate-400">BI / NUIT</p>
                  <p className="mt-0.5 font-bold text-[#041838]">
                    {profile?.documentNumber || '--'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Data de Admissão</p>
                  <p className="mt-0.5 font-bold text-[#041838]">
                    {profile?.hireDate || '--'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Horário de trabalho</p>
                  <p className="mt-0.5 font-bold text-[#041838]">
                    {profile?.shiftSchedule || 'Seg–Sex · 08:00–17:00'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Tipo de contrato</p>
                  <p className="mt-0.5 font-bold text-[#041838]">
                    {profile?.contractType || '--'}
                    {profile?.contractEndDate ? ` (até ${profile.contractEndDate})` : ''}
                  </p>
                </div>
                {profile?.address && (
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-bold uppercase text-slate-400">Morada</p>
                    <p className="mt-0.5 font-bold text-[#041838]">{profile.address}</p>
                  </div>
                )}
                {profile?.emergencyContact && (
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-bold uppercase text-slate-400">Contacto de Emergência</p>
                    <p className="mt-0.5 font-bold text-[#041838]">{profile.emergencyContact}</p>
                  </div>
                )}
              </div>

              {profile?.responsibilities && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[11px] font-bold uppercase text-slate-500">Responsabilidades</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {profile.responsibilities}
                  </p>
                </div>
              )}

              {profile && (
                <form onSubmit={handleSavePhone} className="mt-5 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-5">
                  <div className="flex-1 min-w-[200px]">
                    <label className="mb-1 block text-xs font-bold text-[#041838]">
                      Actualizar contacto telefónico (campo autorizado)
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        placeholder="+258 84 ..."
                        className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[#0A2F6E] focus:outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={savingPhone}
                    className="rounded-xl bg-[#041838] px-4 py-2 text-xs font-bold text-white hover:bg-[#0A2F6E] disabled:opacity-50 cursor-pointer"
                  >
                    {savingPhone ? 'A guardar...' : 'Guardar contacto'}
                  </button>
                </form>
              )}
            </div>

            <div className="space-y-4">
              {/* Payroll Slip (when authorized) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-[#F5B922]" />
                  <h3 className="text-sm font-black text-[#041838]">Recibos e dados salariais</h3>
                </div>
                {profile?.canViewPayroll ? (
                  <div className="mt-3 space-y-2 text-xs">
                    <div className="flex justify-between rounded-lg bg-slate-50 p-2.5">
                      <span className="text-slate-600">Salário base</span>
                      <span className="font-black text-[#041838] tabular-nums">
                        {profile.baseSalary.toLocaleString('pt-PT')} MT
                      </span>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2.5">
                      <p className="text-slate-500">Benefícios</p>
                      <p className="mt-0.5 font-semibold text-[#041838]">
                        {profile.benefits || 'Sem benefícios adicionais registados'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">
                    A consulta de recibos salariais requer autorização explícita da Direcção.
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="text-sm font-black text-[#041838]">Permissões activas</h3>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
                  <li>Imagem &amp; Publicidade: <strong>{isAdminUser || profile?.canManageMarketing ? 'Autorizado' : 'Restrito'}</strong></li>
                  <li>Vendas &amp; Loja: <strong>{isAdminUser || profile?.canManageStore ? 'Autorizado' : 'Restrito'}</strong></li>
                  <li>Técnico / Oficina &amp; TI: <strong>{isAdminUser || profile?.canManageWorkshop ? 'Autorizado' : 'Restrito'}</strong></li>
                  <li>Recibos salariais: <strong>{isAdminUser || profile?.canViewPayroll ? 'Autorizado' : 'Restrito'}</strong></li>
                  <li>Emitir orçamentos: <strong>{isAdminUser || profile?.canApproveQuotes ? 'Autorizado' : 'Mediante pedido'}</strong></li>
                  <li>Operações financeiras: <strong>{isAdminUser || profile?.canManageFinance ? 'Autorizado' : 'Restrito'}</strong></li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MINHAS TAREFAS */}
        {activeTab === 'tarefas' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
              <h2 className="text-base font-black text-[#041838]">
                Tarefas atribuídas ({tasks.length})
              </h2>
              {tasks.length === 0 ? (
                <p className="mt-4 text-xs text-slate-500">
                  Ainda não existem tarefas atribuídas ao seu utilizador.
                </p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {tasks.map((task) => {
                    const isSelected = task.taskId === selectedTaskId;
                    return (
                      <button
                        key={task.taskId}
                        type="button"
                        onClick={() => setSelectedTaskId(task.taskId)}
                        className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${
                          isSelected
                            ? 'border-[#041838] bg-[#F4F8FD] shadow-xs'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold text-[#041838]">{task.title}</p>
                          <span
                            className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-bold ${TASK_STATUS_BADGE[task.status]}`}
                          >
                            {task.status}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">
                          Prazo: {task.dueDate || 'Por definir'} · Prioridade: {task.priority}
                        </p>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full bg-[#0A3882]"
                            style={{ width: `${task.progress}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
              {!selectedTask ? (
                <p className="text-sm text-slate-500">
                  Seleccione uma tarefa à esquerda para actualizar o progresso ou submeter a entrega.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase text-[#87631B]">
                        {selectedTask.department} · {selectedTask.priority}
                      </p>
                      <h3 className="text-lg font-black text-[#041838]">{selectedTask.title}</h3>
                      <p className="mt-1 text-xs text-slate-600">
                        {selectedTask.description || 'Sem descrição adicional.'}
                      </p>
                    </div>
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-[#041838]">
                      Prazo: {selectedTask.dueDate || 'Por definir'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={savingTask}
                      onClick={() => void handleSaveTaskProgress('Em curso', Math.max(taskProgress, 10))}
                      className="rounded-xl bg-[#041838] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0A2F6E] cursor-pointer"
                    >
                      Aceitar e iniciar
                    </button>
                    <button
                      type="button"
                      disabled={savingTask}
                      onClick={() => void handleSaveTaskProgress('Submetida', 100)}
                      className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      Submeter concluída
                    </button>
                    <button
                      type="button"
                      disabled={savingTask}
                      onClick={() => void handleSaveTaskProgress('Com dificuldade', taskProgress)}
                      className="rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700 cursor-pointer"
                    >
                      Comunicar dificuldade
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#041838]">
                        Estado da tarefa
                      </label>
                      <select
                        value={taskStatus}
                        onChange={(e) => setTaskStatus(e.target.value as TaskStatus)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                      >
                        {TASK_STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#041838]">
                        Progresso: {taskProgress}%
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={taskProgress}
                        onChange={(e) => setTaskProgress(Number(e.target.value))}
                        className="w-full accent-[#041838]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#041838]">
                      Referência de documentos e fotografias anexadas (link ou descrição)
                    </label>
                    <input
                      type="text"
                      value={taskAttachNote}
                      onChange={(e) => setTaskAttachNote(e.target.value)}
                      placeholder="Ex.: Relatório técnico v2, foto da instalação, link Drive..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#041838]">
                      Registo de dificuldades / observações
                    </label>
                    <textarea
                      rows={3}
                      value={taskDifficulty}
                      onChange={(e) => setTaskDifficulty(e.target.value)}
                      placeholder="Descreva impedimentos, peças em falta ou dúvidas técnicas..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={savingTask}
                    onClick={() => void handleSaveTaskProgress()}
                    className="rounded-xl bg-[#F5B922] px-4 py-2 text-xs font-extrabold text-[#041838] hover:brightness-105 cursor-pointer"
                  >
                    {savingTask ? 'A guardar...' : 'Guardar actualização'}
                  </button>

                  {(selectedTask.supervisorReview || selectedTask.rating > 0) && (
                    <div className="rounded-xl border border-[#F5B922]/60 bg-amber-50/50 p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-black text-[#041838]">Avaliação do supervisor</p>
                        {selectedTask.rating > 0 && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#87631B]">
                            <Star className="h-3.5 w-3.5 fill-[#F5B922] text-[#F5B922]" />
                            {selectedTask.rating.toFixed(1)} / 5
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-700">
                        {selectedTask.supervisorReview || 'Sem comentário escrito.'}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: ASSIDUIDADE */}
        {activeTab === 'assiduidade' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h2 className="text-base font-black text-[#041838]">Registo de ponto diário</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Data: <strong>{getTodayDateKey()}</strong>
                </p>
                <textarea
                  rows={2}
                  value={attendanceNote}
                  onChange={(e) => setAttendanceNote(e.target.value)}
                  placeholder="Observação opcional (ex.: trabalho externo, visita a cliente)..."
                  className="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <div className="mt-3 flex gap-2.5">
                  <button
                    type="button"
                    disabled={clockBusy || Boolean(todayAttendance)}
                    onClick={handleClockIn}
                    className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                  >
                    Registar Entrada
                  </button>
                  <button
                    type="button"
                    disabled={clockBusy || !todayAttendance || Boolean(todayAttendance.checkOutTime)}
                    onClick={handleClockOut}
                    className="flex-1 rounded-xl bg-[#041838] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0A2F6E] disabled:opacity-50 cursor-pointer"
                  >
                    Registar Saída
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmitLeave} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                <h2 className="text-base font-black text-[#041838]">
                  Férias, dispensas e justificações
                </h2>
                <select
                  value={leaveKind}
                  onChange={(e) => setLeaveKind(e.target.value as LeaveKind)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                >
                  {LEAVE_KIND_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600">Data início</label>
                    <input
                      type="date"
                      value={leaveStart}
                      onChange={(e) => setLeaveStart(e.target.value)}
                      className="mt-0.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600">Data fim</label>
                    <input
                      type="date"
                      value={leaveEnd}
                      onChange={(e) => setLeaveEnd(e.target.value)}
                      className="mt-0.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <textarea
                  rows={3}
                  required
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="Explique o motivo ou justificação..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={submittingLeave}
                  className="w-full rounded-xl bg-[#F5B922] px-4 py-2 text-xs font-extrabold text-[#041838] hover:brightness-105 cursor-pointer"
                >
                  {submittingLeave ? 'A submeter...' : 'Submeter à Direcção'}
                </button>
              </form>
            </div>

            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h2 className="text-base font-black text-[#041838]">Histórico de assiduidade</h2>
                {attendance.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">Sem registos de assiduidade.</p>
                ) : (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-3 font-bold">Data</th>
                          <th className="py-2 pr-3 font-bold">Entrada</th>
                          <th className="py-2 pr-3 font-bold">Saída</th>
                          <th className="py-2 font-bold">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {attendance.map((rec) => (
                          <tr key={rec.recordId}>
                            <td className="py-2.5 pr-3 font-semibold text-[#041838]">
                              {rec.dateKey}
                            </td>
                            <td className="py-2.5 pr-3 tabular-nums">{rec.checkInTime}</td>
                            <td className="py-2.5 pr-3 tabular-nums">{rec.checkOutTime || '--'}</td>
                            <td className="py-2.5">
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-[#041838]">
                                {rec.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h2 className="text-base font-black text-[#041838]">Meus pedidos de ausência</h2>
                {leaves.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">Nenhum pedido submetido.</p>
                ) : (
                  <ul className="mt-3 space-y-2.5">
                    {leaves.map((lv) => (
                      <li key={lv.requestId} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#041838]">
                            {lv.kind} · {lv.startDate} → {lv.endDate}
                          </span>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${LEAVE_STATUS_BADGE[lv.status] ?? 'bg-slate-100'}`}
                          >
                            {lv.status}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-600">{lv.reason}</p>
                        {lv.directorNotes && (
                          <p className="mt-1 font-semibold text-[#0A2F6E]">
                            Nota da Direcção: {lv.directorNotes}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: CLIENTES */}
        {activeTab === 'clientes' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleSaveClient} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-black text-[#041838]">
                  {editingClientId ? 'Actualizar atendimento' : 'Registar cliente / solicitação'}
                </h2>
                {editingClientId && (
                  <button
                    type="button"
                    onClick={() => setEditingClientId(null)}
                    className="text-xs font-bold text-slate-500 hover:text-[#041838] cursor-pointer"
                  >
                    Cancelar
                  </button>
                )}
              </div>

              {!editingClientId && (
                <>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Nome do cliente *"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={clientCompany}
                    onChange={(e) => setClientCompany(e.target.value)}
                    placeholder="Empresa / Instituição"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="E-mail"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="Telefone"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </>
              )}

              <select
                value={clientStatus}
                onChange={(e) => setClientStatus(e.target.value as InternalClientStatus)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
              >
                {INTERNAL_CLIENT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    Estado: {opt}
                  </option>
                ))}
              </select>

              <textarea
                rows={2}
                value={clientNote}
                onChange={(e) => setClientNote(e.target.value)}
                placeholder="Nota de atendimento / solicitação de serviço..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                value={clientComplaint}
                onChange={(e) => setClientComplaint(e.target.value)}
                placeholder="Reclamação (se aplicável)..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />

              {isAdminUser || profile?.canApproveQuotes ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    min={0}
                    value={clientQuoteAmt}
                    onChange={(e) => setClientQuoteAmt(e.target.value)}
                    placeholder="Orçamento (MT)"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <select
                    value={clientQuoteStatus}
                    onChange={(e) => setClientQuoteStatus(e.target.value as QuoteStatus)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  >
                    {QUOTE_STATUS_OPTIONS.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <p className="rounded-lg bg-slate-50 p-2 text-[11px] text-slate-500">
                  Emissão de orçamentos sujeita a autorização da Direcção.
                </p>
              )}

              <button
                type="submit"
                disabled={savingClient}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#041838] px-4 py-2 text-xs font-bold text-white hover:bg-[#0A2F6E] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{editingClientId ? 'Guardar alterações' : 'Registar cliente'}</span>
              </button>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
              <h2 className="text-base font-black text-[#041838]">
                Clientes atribuídos ({clients.length})
              </h2>
              {clients.length === 0 ? (
                <p className="mt-4 text-xs text-slate-500">Nenhum cliente registado ainda.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {clients.map((cli) => (
                    <div key={cli.clientId} className="rounded-xl border border-slate-200 p-3.5 text-xs">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-[#041838]">
                            {cli.name}
                            {cli.company ? ` · ${cli.company}` : ''}
                          </p>
                          <p className="text-slate-500">
                            {cli.phone || 'Sem telefone'} · {cli.email || 'Sem e-mail'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingClientId(cli.clientId);
                            setClientStatus(cli.status);
                            setClientNote(cli.lastNote);
                            setClientComplaint(cli.complaintSummary);
                            setClientQuoteAmt(String(cli.quoteAmount));
                            setClientQuoteStatus(cli.quoteStatus);
                          }}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-[#041838] hover:bg-slate-200 cursor-pointer"
                        >
                          Actualizar
                        </button>
                      </div>
                      {cli.lastNote && <p className="mt-2 text-slate-700">{cli.lastNote}</p>}
                      {cli.complaintSummary && (
                        <p className="mt-1.5 rounded-lg bg-red-50 p-2 text-red-700">
                          <strong>Reclamação:</strong> {cli.complaintSummary}
                        </p>
                      )}
                      {cli.quoteAmount > 0 && (
                        <p className="mt-1.5 font-semibold text-[#0A2F6E]">
                          Orçamento: {cli.quoteAmount.toLocaleString('pt-PT')} MT ({cli.quoteStatus})
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 6: DEPARTAMENTO */}
        {activeTab === 'departamento' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#F5B922]/60 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#87631B]">
                    Área Funcional do Departamento
                  </p>
                  <h2 className="mt-1 text-2xl font-black text-[#041838]">
                    {effectiveDepartment}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{departmentInfo.summary}</p>
                </div>
                {departmentInfo.linkedPage && (
                  <button
                    type="button"
                    onClick={() => onNavigate(departmentInfo.linkedPage as PageId)}
                    className="rounded-xl bg-[#041838] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0A2F6E] cursor-pointer"
                  >
                    {departmentInfo.linkedLabel}
                  </button>
                )}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {departmentInfo.tools.map((tool) => (
                  <div
                    key={tool}
                    className="rounded-xl border border-slate-200 bg-[#F4F8FD] p-3.5 text-xs font-bold text-[#041838]"
                  >
                    {tool}
                  </div>
                ))}
              </div>
            </div>

            {projects.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="text-base font-black text-[#041838]">
                  Projectos sob minha responsabilidade
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {projects.map((p) => (
                    <div key={p.projectId} className="rounded-xl border border-slate-200 p-4 text-xs">
                      <p className="text-sm font-bold text-[#041838]">{p.title}</p>
                      <p className="mt-1 text-slate-500">
                        Estado: {p.status} · Prazo: {p.deadline || '--'} · Progresso: {p.progress}%
                      </p>
                      {p.technicalReport && (
                        <p className="mt-2 text-slate-700">{p.technicalReport}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-black text-[#041838]">
                Directório de departamentos HD Computer
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                {DEPARTMENTS.map((dept) => {
                  const isMine = dept === effectiveDepartment;
                  return (
                    <div
                      key={dept}
                      className={`rounded-xl border p-3 text-xs ${
                        isMine
                          ? 'border-[#F5B922] bg-amber-50 font-black text-[#041838]'
                          : 'border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      <p>{dept}</p>
                      <p className="mt-0.5 text-[10px] font-normal text-slate-500">
                        {isMine ? 'Seu departamento' : 'Acesso restrito ao cargo'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: COMUNICAÇÃO INTERNA */}
        {activeTab === 'comunicacao' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleSendMessage} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 lg:col-span-4">
              <h2 className="text-base font-black text-[#041838]">
                Nova mensagem / solicitação / reunião
              </h2>
              <select
                value={msgKind}
                onChange={(e) => setMsgKind(e.target.value as MessageKind)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
              >
                <option value="mensagem">Mensagem interna / Chat</option>
                <option value="solicitacao">Solicitação interna</option>
                <option value="reuniao">Agendamento de reunião</option>
              </select>

              <select
                value={msgRecipient}
                onChange={(e) => setMsgRecipient(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="all">Toda a equipa (Chat institucional)</option>
                {directory
                  .filter((d) => d.authUid && d.authUid !== user.uid)
                  .map((d) => (
                    <option key={d.employeeId} value={d.authUid}>
                      {d.fullName} ({d.department})
                    </option>
                  ))}
              </select>

              <input
                type="text"
                required
                value={msgTitle}
                onChange={(e) => setMsgTitle(e.target.value)}
                placeholder="Assunto *"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />

              {msgKind === 'reuniao' && (
                <input
                  type="datetime-local"
                  value={msgMeetingDate}
                  onChange={(e) => setMsgMeetingDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              )}

              <select
                value={msgPriority}
                onChange={(e) => setMsgPriority(e.target.value as MessagePriority)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              >
                {MESSAGE_PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    Prioridade: {p}
                  </option>
                ))}
              </select>

              <textarea
                rows={3}
                required
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                placeholder="Escreva a mensagem..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />

              <button
                type="submit"
                disabled={sendingMsg}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#041838] px-4 py-2 text-xs font-bold text-white hover:bg-[#0A2F6E] cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{sendingMsg ? 'A enviar...' : 'Enviar comunicação'}</span>
              </button>
            </form>

            <div className="space-y-6 lg:col-span-8">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h2 className="text-base font-black text-[#041838]">
                  Mural institucional & mensagens ({messages.length})
                </h2>
                {messages.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">Nenhuma mensagem encontrada.</p>
                ) : (
                  <ul className="mt-3 space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                    {messages.map((msg) => (
                      <li
                        key={msg.messageId}
                        className={`rounded-xl border p-3.5 text-xs ${
                          msg.kind === 'comunicado'
                            ? 'border-[#F5B922] bg-amber-50/50'
                            : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[#041838]">{msg.title}</span>
                          <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 border border-slate-200">
                            {msg.kind} · {msg.priority}
                          </span>
                        </div>
                        <p className="mt-1.5 text-slate-700">{msg.body}</p>
                        <p className="mt-1.5 text-[10px] text-slate-500">
                          De: {msg.senderName}
                          {msg.meetingDate ? ` · Reunião: ${msg.meetingDate.replace('T', ' ')}` : ''}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Calendário de actividades (prazos + reuniões) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#F5B922]" />
                  <h3 className="text-sm font-black text-[#041838]">Calendário de actividades</h3>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {tasks
                    .filter((t) => t.dueDate)
                    .map((t) => (
                      <div key={t.taskId} className="rounded-lg bg-slate-50 p-2.5 text-xs">
                        <span className="font-bold text-[#041838]">{t.dueDate}</span> · Tarefa:{' '}
                        {t.title}
                      </div>
                    ))}
                  {meetings.map((m) => (
                    <div key={m.messageId} className="rounded-lg bg-amber-50 p-2.5 text-xs">
                      <span className="font-bold text-[#87631B]">
                        {m.meetingDate ? m.meetingDate.replace('T', ' ') : 'A agendar'}
                      </span>{' '}
                      · Reunião: {m.title}
                    </div>
                  ))}
                  {tasks.filter((t) => t.dueDate).length === 0 && meetings.length === 0 && (
                    <p className="text-xs text-slate-500">
                      Sem prazos ou reuniões agendadas no momento.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
