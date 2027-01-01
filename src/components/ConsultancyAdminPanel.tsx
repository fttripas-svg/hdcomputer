import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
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
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  checkIsAdminUser,
  CONSULTING_STATUS_OPTIONS,
  listConsultancyRequestsAdmin,
  updateConsultancyRequestAdmin,
  type ConsultancyRequestRecord,
  type ConsultingStatus,
} from '../lib/consultancyService';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  FIREBASE_AUTH_PROVIDERS_URL,
  forceSignOut,
  getFirebaseAuthErrorMessage,
  signInWithFreshGooglePopup,
} from '../lib/firebase';
import { buildWhatsAppUrl, IMAGES, SITE_CONFIG } from '../data/siteData';
import { useLanguage } from '../i18n/LanguageContext';
import { getIntlLocale } from '../i18n/locales';

const STATUS_DOT_COLOR: Record<ConsultingStatus, string> = {
  Recebido: 'bg-[#C29A42]',
  'Em análise': 'bg-sky-600',
  'Em curso': 'bg-indigo-600',
  Concluído: 'bg-emerald-600',
  Arquivado: 'bg-slate-400',
};

export function ConsultancyAdminPanel() {
  const { language } = useLanguage();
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
  const [loadingList, setLoadingList] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [requests, setRequests] = useState<ConsultancyRequestRecord[]>([]);

  const [statusFilter, setStatusFilter] = useState<'Todos' | ConsultingStatus>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<ConsultingStatus>('Recebido');
  const [editResponse, setEditResponse] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const refreshRequests = useCallback(async () => {
    setLoadingList(true);
    setLoadError('');
    try {
      const items = await listConsultancyRequestsAdmin();
      setRequests(items);
      if (items.length > 0) {
        setSelectedCode((prev) => prev ?? items[0].ticketCode);
      }
    } catch {
      setLoadError(
        'Não foi possível carregar os pedidos. Confirme as permissões administrativas da sua conta.'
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
        setRequests([]);
        setAuthReady(true);
        return;
      }
      try {
        const adminOk = await checkIsAdminUser();
        setIsAdmin(adminOk);
        if (adminOk) {
          void refreshRequests();
        }
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [refreshRequests]);

  const selectedRequest = useMemo(
    () => requests.find((r) => r.ticketCode === selectedCode) ?? null,
    [requests, selectedCode]
  );

  useEffect(() => {
    if (!selectedRequest) return;
    setEditStatus(selectedRequest.status);
    setEditResponse(selectedRequest.adminResponse);
    setSaveMessage('');
  }, [selectedRequest]);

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
        if (adminOk) {
          void refreshRequests();
        }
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
        if (adminOk) {
          void refreshRequests();
        }
      }
    } catch (error) {
      setAuthError(getFirebaseAuthErrorMessage(error));
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await forceSignOut();
    setLoginEmail('');
    setLoginPassword('');
    setShowPassword(false);
    setSelectedCode(null);
    setVerificationNotice('');
    setAuthError('');
    setAuthNotice('');
  };

  const handleSaveUpdate = async () => {
    if (!selectedRequest) return;
    setSavingUpdate(true);
    setSaveMessage('');
    try {
      await updateConsultancyRequestAdmin(
        selectedRequest.ticketCode,
        editStatus,
        editResponse
      );
      setRequests((prev) =>
        prev.map((item) =>
          item.ticketCode === selectedRequest.ticketCode
            ? {
                ...item,
                status: editStatus,
                adminResponse: editResponse.trim(),
                updatedAt: new Date(),
              }
            : item
        )
      );
      setSaveMessage('Estado e resposta guardados na base de dados.');
    } catch {
      setSaveMessage('Erro ao guardar actualização. Verifique a sua sessão administrativa.');
    } finally {
      setSavingUpdate(false);
    }
  };

  const stats = useMemo(() => {
    return {
      total: requests.length,
      pending: requests.filter((r) => r.status === 'Recebido' || r.status === 'Em análise')
        .length,
      inProgress: requests.filter((r) => r.status === 'Em curso').length,
      completed: requests.filter((r) => r.status === 'Concluído').length,
    };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((item) => {
      if (statusFilter !== 'Todos' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.ticketCode.toLowerCase().includes(q) ||
        item.clientName.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.consultingType.toLowerCase().includes(q)
      );
    });
  }, [requests, statusFilter, searchQuery]);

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
            <Lock className="h-4 w-4" aria-hidden="true" />
          </div>
          <h3 className="font-display mt-3 text-xl font-bold text-[#0A1628] sm:text-2xl">
            Painel Administrativo · HD Computer
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
            Inicie sessão com a sua conta Google administrativa para gerir os pedidos de
            consultoria informática.
          </p>
        </div>

        {authError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-left text-xs text-red-800">
            <p className="flex items-start gap-2 font-medium">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{authError}</span>
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {authError.includes('Consola Firebase') && (
                <a
                  href={FIREBASE_AUTH_PROVIDERS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#87631B] underline underline-offset-2 hover:text-[#0A1628]"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Activar E-mail/Palavra-passe no Firebase Console
                </a>
              )}
              {typeof window !== 'undefined' && (
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0A1628] underline underline-offset-2 hover:text-[#1C3356]"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Abrir painel num novo separador
                </a>
              )}
            </div>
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
                htmlFor="consultancy-admin-email"
                className="mb-1.5 block text-xs font-bold text-[#0A1628]"
              >
                E-mail
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="consultancy-admin-email"
                  type="email"
                  autoComplete="off"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder={ADMIN_BOOTSTRAP_EMAIL}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2.5 pl-10 pr-3 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#F5B922]/40"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="consultancy-admin-password"
                  className="block text-xs font-bold text-[#0A1628]"
                >
                  Palavra-passe
                </label>
                <button
                  type="button"
                  disabled={resettingPassword}
                  onClick={() => void handlePasswordReset()}
                  className="text-xs font-semibold text-[#1C3356] underline-offset-2 hover:underline cursor-pointer disabled:opacity-60"
                >
                  {resettingPassword ? 'A enviar...' : 'Esqueci a palavra-passe'}
                </button>
              </div>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="consultancy-admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Introduza a sua palavra-passe"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2.5 pl-10 pr-10 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#F5B922]/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-[#0A1628] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-5 py-2 text-sm font-semibold text-[#0A1628] transition-colors hover:bg-[#F6F8FB] cursor-pointer disabled:opacity-60"
            >
              <Mail className="h-4 w-4 text-[#87631B]" aria-hidden="true" />
              {signingIn ? 'A iniciar sessão...' : 'Iniciar sessão com E-mail'}
            </button>
          </form>
        </details>

        <p className="mt-4 text-center text-xs text-slate-400">
          Acesso reservado à conta administrativa ({ADMIN_BOOTSTRAP_EMAIL}).
        </p>
        {typeof window !== 'undefined' && window.self !== window.top && !authError && (
          <p className="mt-1.5 text-center text-xs text-slate-500">
            Se preferir,{' '}
            <a
              href={window.location.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0A1628] underline underline-offset-2 hover:text-[#1C3356]"
            >
              abra o painel num novo separador
            </a>
            .
          </p>
        )}
      </div>
    );
  }

  if (!isAdmin) {
    const needsVerification =
      user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase() &&
      !user.emailVerified;
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="font-display mt-4 text-xl font-semibold text-[#0A1628]">
          {needsVerification
            ? 'Confirme o seu e-mail administrativo'
            : 'Acesso restrito à equipa administrativa'}
        </h3>
        <p className="mt-2 text-sm text-slate-600">
          {needsVerification ? (
            <>
              Iniciou sessão como <strong>{user.email}</strong>, mas o endereço de e-mail
              ainda não foi verificado no Firebase. Confirme o link enviado para a sua caixa
              de entrada e volte a entrar.
            </>
          ) : (
            <>
              A conta autenticada (<strong>{user.email}</strong>) não possui permissões de
              administração nesta aplicação.
            </>
          )}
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
              className="inline-flex items-center gap-2 rounded-md bg-[#0A1628] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1C3356] cursor-pointer disabled:opacity-60"
            >
              <Mail className="h-4 w-4 text-[#F5B922]" aria-hidden="true" />
              {sendingVerification ? 'A enviar...' : 'Reenviar e-mail de verificação'}
            </button>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-md border border-[#CBD5E1] px-4 py-2 text-sm font-semibold text-[#0A1628] hover:bg-[#F6F8FB] cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Terminar sessão e trocar de conta
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top admin bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-[#0A1628] p-6 text-white sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold text-[#E7C980]">
            Gestão de Consultoria · {user.email}
          </p>
          <h3 className="font-display mt-1 text-2xl font-semibold">
            Painel de Solicitações
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void refreshRequests()}
            disabled={loadingList}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total de pedidos</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-[#0A1628] tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Recebidos / Em análise</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-[#87631B] tabular-nums">
            {stats.pending}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Em curso</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-indigo-700 tabular-nums">
            {stats.inProgress}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Concluídos</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
            {stats.completed}
          </p>
        </div>
      </div>

      {loadError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {loadError}
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left List */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Pesquisar código, cliente, empresa..."
                aria-label="Pesquisar pedidos"
                className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white pl-9 pr-3 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['Todos', ...CONSULTING_STATUS_OPTIONS] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#0A1628] text-white'
                      : 'bg-[#F6F8FB] text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
            {filteredRequests.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-slate-500">
                <ClipboardList className="mx-auto mb-2 h-6 w-6 text-slate-400" />
                Nenhum pedido encontrado com os filtros actuais.
              </div>
            ) : (
              filteredRequests.map((item) => {
                const active = item.ticketCode === selectedCode;
                return (
                  <button
                    key={item.ticketCode}
                    type="button"
                    onClick={() => setSelectedCode(item.ticketCode)}
                    className={`w-full rounded-xl border p-4 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#0A1628] bg-[#F6F8FB] shadow-sm'
                        : 'border-[#E2E8F0] bg-white hover:border-[#C29A42]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono-num font-semibold text-[#87631B]">
                        {item.ticketCode}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#0A1628]">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT_COLOR[item.status]}`}
                          aria-hidden="true"
                        />
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[#0A1628]">
                      {item.clientName}
                      {item.company ? ` · ${item.company}` : ''}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-600">
                      {item.consultingType}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Prioridade: {item.urgency}</span>
                      <span>
                        {item.createdAt
                          ? item.createdAt.toLocaleDateString(getIntlLocale(language))
                          : 'Agora'}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Inspector / Management Form */}
        <div className="lg:col-span-7">
          {selectedRequest ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
                <div>
                  <p className="font-mono-num text-xs font-semibold text-[#87631B]">
                    {selectedRequest.ticketCode}
                  </p>
                  <h4 className="font-display mt-1 text-2xl font-semibold text-[#0A1628]">
                    {selectedRequest.clientName}
                  </h4>
                  <p className="text-sm text-slate-600">
                    {selectedRequest.company || 'Cliente Particular'}
                  </p>
                </div>

                <div className="text-right text-xs text-slate-500">
                  <p className="inline-flex items-center gap-1 font-medium text-[#0A1628]">
                    <Clock className="h-3.5 w-3.5 text-[#87631B]" />
                    Prioridade: {selectedRequest.urgency}
                  </p>
                  {selectedRequest.preferredDate && (
                    <p className="mt-1">
                      Data pref.:{' '}
                      <span className="font-mono-num">{selectedRequest.preferredDate}</span>
                    </p>
                  )}
                </div>
              </div>

              <dl className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium text-slate-500">E-mail</dt>
                  <dd className="mt-0.5 font-medium text-[#0A1628] break-all">
                    {selectedRequest.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Telefone / WhatsApp</dt>
                  <dd className="font-mono-num mt-0.5 font-medium text-[#0A1628]">
                    {selectedRequest.phone}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-slate-500">Área de consultoria</dt>
                  <dd className="mt-0.5 font-semibold text-[#0A1628]">
                    {selectedRequest.consultingType}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-slate-500">Descrição do pedido</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {selectedRequest.notes}
                  </dd>
                </div>
              </dl>

              {/* Status + Response Editor */}
              <div className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="admin-status-select"
                    className="block text-xs font-semibold text-[#0A1628]"
                  >
                    Estado do pedido
                  </label>
                  <select
                    id="admin-status-select"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as ConsultingStatus)}
                    className="mt-1.5 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm font-medium text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                  >
                    {CONSULTING_STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-response-textarea"
                    className="block text-xs font-semibold text-[#0A1628]"
                  >
                    Resposta / Parecer técnico visível ao cliente no acompanhamento
                  </label>
                  <textarea
                    id="admin-response-textarea"
                    rows={4}
                    value={editResponse}
                    onChange={(e) => setEditResponse(e.target.value)}
                    placeholder="Registe a análise inicial, data agendada ou notas de progresso..."
                    className="mt-1.5 w-full resize-none rounded-md border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none"
                  />
                </div>

                {saveMessage && (
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {saveMessage}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={savingUpdate}
                    onClick={() => void handleSaveUpdate()}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#0A1628] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1C3356] cursor-pointer disabled:opacity-60"
                  >
                    <Check className="h-4 w-4 text-[#E7C980]" aria-hidden="true" />
                    {savingUpdate ? 'A guardar...' : 'Guardar actualização'}
                  </button>

                  <a
                    href={`mailto:${selectedRequest.email}?subject=${encodeURIComponent(
                      `Actualização do Pedido ${selectedRequest.ticketCode} — ${SITE_CONFIG.brandName}`
                    )}&body=${encodeURIComponent(
                      `Caro(a) ${selectedRequest.clientName},\n\nO seu pedido de consultoria (${selectedRequest.consultingType}) com o código ${selectedRequest.ticketCode} encontra-se no estado: ${editStatus}.\n\nParecer da equipa ${SITE_CONFIG.brandName}:\n${editResponse || 'O seu pedido encontra-se em acompanhamento pela nossa equipa.'}\n\nCom os melhores cumprimentos,\nEquipa ${SITE_CONFIG.brandName}`
                    )}`}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-semibold text-[#0A1628] transition-colors hover:bg-[#F6F8FB]"
                  >
                    <Mail className="h-4 w-4 text-[#87631B]" aria-hidden="true" />
                    Responder por E-mail
                  </a>

                  <a
                    href={buildWhatsAppUrl(
                      `Olá ${selectedRequest.clientName}! Actualização do pedido ${selectedRequest.ticketCode} na ${SITE_CONFIG.brandName} (${selectedRequest.consultingType}): Estado actual "${editStatus}". ${editResponse}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#C29A42] px-4 py-2 text-sm font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[340px] items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-slate-500">
              Seleccione um pedido na lista à esquerda para ver detalhes e actualizar o estado.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
