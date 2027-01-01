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
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  History,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Paperclip,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  User as UserIcon,
  UserCheck,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl, IMAGES, SITE_CONFIG } from '../data/siteData';
import { useLanguage } from '../i18n/LanguageContext';
import { getIntlLocale } from '../i18n/locales';
import { autoTranslateInBackground } from '../lib/autoTranslateService';
import { checkIsAdminUser } from '../lib/consultancyService';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  FIREBASE_AUTH_PROVIDERS_URL,
  forceSignOut,
  getFirebaseAuthErrorMessage,
  signInWithFreshGooglePopup,
} from '../lib/firebase';
import {
  listServiceOrdersAdmin,
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  SERVICE_ORDER_STATUS_OPTIONS,
  TECHNICIAN_PRESETS,
  updateServiceOrderAdmin,
  type ClientType,
  type PaymentMethod,
  type PaymentStatus,
  type ServiceAttachmentItem,
  type ServiceOrderRecord,
  type ServiceOrderStatus,
} from '../lib/serviceOrderService';

function decodeDataUrlToBytes(dataUrl: string): { mime: string; bytes: Uint8Array } | null {
  if (!dataUrl.startsWith('data:')) return null;
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx < 0) return null;
  const header = dataUrl.slice(5, commaIdx);
  const rawData = dataUrl.slice(commaIdx + 1);
  const isBase64 = header.includes(';base64');
  const mime = header.split(';')[0] || 'application/octet-stream';
  try {
    if (isBase64) {
      const binary = atob(rawData);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return { mime, bytes };
    }
    const decoded = decodeURIComponent(rawData);
    return { mime, bytes: new TextEncoder().encode(decoded) };
  } catch {
    return null;
  }
}

function isImageAttachment(att: ServiceAttachmentItem): boolean {
  return (
    att.mimeType.startsWith('image/') ||
    /\.(png|jpe?g|webp|gif|bmp|svg)$/i.test(att.name)
  );
}

function isPdfAttachment(att: ServiceAttachmentItem): boolean {
  return att.mimeType.includes('pdf') || /\.pdf$/i.test(att.name);
}

function isTextAttachment(att: ServiceAttachmentItem): boolean {
  return (
    att.mimeType.startsWith('text/') ||
    /\.(txt|csv|log|md|json)$/i.test(att.name)
  );
}

const ORDER_STATUS_DOT: Record<ServiceOrderStatus, string> = {
  Recebido: 'bg-[#C29A42]',
  'Em análise': 'bg-sky-600',
  'Orçamento enviado': 'bg-amber-600',
  Aprovado: 'bg-teal-600',
  'Em execução': 'bg-indigo-600',
  Concluído: 'bg-emerald-600',
  Cancelado: 'bg-slate-400',
};

export function ServiceOrderAdminPanel() {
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
  const [orders, setOrders] = useState<ServiceOrderRecord[]>([]);

  const [statusFilter, setStatusFilter] = useState<'Todos' | ServiceOrderStatus>('Todos');
  const [clientFilter, setClientFilter] = useState<'Todos' | ClientType>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCode, setSelectedCode] = useState<string | null>(null);

  // Management fields
  const [editStatus, setEditStatus] = useState<ServiceOrderStatus>('Recebido');
  const [editTechnician, setEditTechnician] = useState('');
  const [editQuoteAmount, setEditQuoteAmount] = useState('0');
  const [editQuoteCurrency, setEditQuoteCurrency] = useState<'MT' | 'USD'>('MT');
  const [editPaymentStatus, setEditPaymentStatus] = useState<PaymentStatus>('Pendente');
  const [editAmountPaid, setEditAmountPaid] = useState('0');
  const [editPaymentMethod, setEditPaymentMethod] = useState<PaymentMethod>('Por definir');
  const [editAdminNotes, setEditAdminNotes] = useState('');
  const [editHistoryNote, setEditHistoryNote] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  // Document viewer & reply modal state
  const [openedDocument, setOpenedDocument] = useState<{
    att: ServiceAttachmentItem;
    index: number;
  } | null>(null);
  const [docBlobUrl, setDocBlobUrl] = useState('');
  const [docTextPreview, setDocTextPreview] = useState('');
  const [docReplyText, setDocReplyText] = useState('');
  const [savingDocReply, setSavingDocReply] = useState(false);
  const [docReplyNotice, setDocReplyNotice] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const refreshOrders = useCallback(async () => {
    setLoadingList(true);
    setLoadError('');
    try {
      const items = await listServiceOrdersAdmin();
      setOrders(items);
      if (items.length > 0) {
        setSelectedCode((prev) => prev ?? items[0].orderCode);
      }
    } catch {
      setLoadError(
        'Não foi possível carregar as solicitações de serviço. Confirme as permissões administrativas da sua conta.'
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
        setOrders([]);
        setAuthReady(true);
        return;
      }
      try {
        const adminOk = await checkIsAdminUser();
        setIsAdmin(adminOk);
        if (adminOk) {
          void refreshOrders();
        }
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [refreshOrders]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.orderCode === selectedCode) ?? null,
    [orders, selectedCode]
  );

  useEffect(() => {
    if (!selectedOrder) return;
    setEditStatus(selectedOrder.status);
    setEditTechnician(selectedOrder.assignedTechnician);
    setEditQuoteAmount(String(selectedOrder.quoteAmount));
    setEditQuoteCurrency(selectedOrder.quoteCurrency);
    setEditPaymentStatus(selectedOrder.paymentStatus);
    setEditAmountPaid(String(selectedOrder.amountPaid));
    setEditPaymentMethod(selectedOrder.paymentMethod);
    setEditAdminNotes(selectedOrder.adminNotes);
    setEditHistoryNote('');
    setSaveMessage('');
    setOpenedDocument(null);
    setDocReplyText('');
    setDocReplyNotice(null);
  }, [selectedOrder]);

  useEffect(() => {
    if (!openedDocument?.att.previewDataUrl) {
      setDocBlobUrl('');
      setDocTextPreview('');
      return;
    }

    const decoded = decodeDataUrlToBytes(openedDocument.att.previewDataUrl);
    if (!decoded) {
      setDocBlobUrl('');
      setDocTextPreview('');
      return;
    }

    if (isTextAttachment(openedDocument.att)) {
      try {
        setDocTextPreview(new TextDecoder('utf-8').decode(decoded.bytes));
      } catch {
        setDocTextPreview('');
      }
    } else {
      setDocTextPreview('');
    }

    const blob = new Blob([decoded.bytes.buffer as ArrayBuffer], {
      type: openedDocument.att.mimeType || decoded.mime,
    });
    const nextUrl = URL.createObjectURL(blob);
    setDocBlobUrl(nextUrl);

    return () => {
      URL.revokeObjectURL(nextUrl);
    };
  }, [openedDocument]);

  useEffect(() => {
    if (!openedDocument) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenedDocument(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openedDocument]);

  const openAttachmentModal = (att: ServiceAttachmentItem, index: number) => {
    setOpenedDocument({ att, index });
    setDocReplyText('');
    setDocReplyNotice(null);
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
        if (adminOk) {
          void refreshOrders();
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
          void refreshOrders();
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

  const handleSaveManagement = async () => {
    if (!selectedOrder) return;
    setSavingUpdate(true);
    setSaveMessage('');

    const parsedQuote = parseFloat(editQuoteAmount) || 0;
    const parsedPaid = parseFloat(editAmountPaid) || 0;
    const authorLabel = user?.displayName || user?.email || 'Equipa HD Computer';

    try {
      const nextHistory = await updateServiceOrderAdmin(
        selectedOrder,
        {
          status: editStatus,
          assignedTechnician: editTechnician,
          quoteAmount: parsedQuote,
          quoteCurrency: editQuoteCurrency,
          paymentStatus: editPaymentStatus,
          amountPaid: parsedPaid,
          paymentMethod: editPaymentMethod,
          adminNotes: editAdminNotes,
          historyNote: editHistoryNote,
        },
        authorLabel
      );

      setOrders((prev) =>
        prev.map((item) =>
          item.orderCode === selectedOrder.orderCode
            ? {
                ...item,
                status: editStatus,
                assignedTechnician: editTechnician.trim(),
                quoteAmount: parsedQuote,
                quoteCurrency: editQuoteCurrency,
                paymentStatus: editPaymentStatus,
                amountPaid: parsedPaid,
                paymentMethod: editPaymentMethod,
                adminNotes: editAdminNotes.trim(),
                history: nextHistory,
                updatedAt: new Date(),
              }
            : item
        )
      );
      setEditHistoryNote('');
      setSaveMessage('Atendimento, orçamento, técnico e pagamento guardados com sucesso.');
    } catch {
      setSaveMessage('Erro ao guardar actualização. Verifique a sua sessão administrativa.');
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleSendDocumentReply = async () => {
    if (!selectedOrder || !openedDocument) return;
    const cleanReply = docReplyText.trim();
    if (!cleanReply) {
      setDocReplyNotice({
        ok: false,
        text: 'Escreva uma resposta para o cliente antes de guardar.',
      });
      return;
    }

    setSavingDocReply(true);
    setDocReplyNotice(null);

    const parsedQuote = parseFloat(editQuoteAmount) || 0;
    const parsedPaid = parseFloat(editAmountPaid) || 0;
    const authorLabel = user?.displayName || user?.email || 'Equipa HD Computer';
    const docEntryLine = `[Documento "${openedDocument.att.name}"]: ${cleanReply}`;
    const existingNotes = editAdminNotes.trim();
    const combinedNotes = existingNotes ? `${existingNotes}\n\n${docEntryLine}` : docEntryLine;
    const nextAdminNotes =
      combinedNotes.length > 2000
        ? combinedNotes.slice(combinedNotes.length - 2000)
        : combinedNotes;

    try {
      const nextHistory = await updateServiceOrderAdmin(
        selectedOrder,
        {
          status: editStatus,
          assignedTechnician: editTechnician,
          quoteAmount: parsedQuote,
          quoteCurrency: editQuoteCurrency,
          paymentStatus: editPaymentStatus,
          amountPaid: parsedPaid,
          paymentMethod: editPaymentMethod,
          adminNotes: nextAdminNotes,
          historyNote: `Resposta ao documento (${openedDocument.att.name}): ${cleanReply}`,
        },
        authorLabel
      );

      autoTranslateInBackground({ docReply: cleanReply, docEntryLine });

      setEditAdminNotes(nextAdminNotes);
      setOrders((prev) =>
        prev.map((item) =>
          item.orderCode === selectedOrder.orderCode
            ? {
                ...item,
                status: editStatus,
                assignedTechnician: editTechnician.trim(),
                quoteAmount: parsedQuote,
                quoteCurrency: editQuoteCurrency,
                paymentStatus: editPaymentStatus,
                amountPaid: parsedPaid,
                paymentMethod: editPaymentMethod,
                adminNotes: nextAdminNotes,
                history: nextHistory,
                updatedAt: new Date(),
              }
            : item
        )
      );
      setDocReplyText('');
      setDocReplyNotice({
        ok: true,
        text: `Resposta ao documento "${openedDocument.att.name}" guardada e visível para o cliente.`,
      });
    } catch {
      setDocReplyNotice({
        ok: false,
        text: 'Erro ao guardar resposta ao documento. Verifique a sua sessão administrativa.',
      });
    } finally {
      setSavingDocReply(false);
    }
  };

  const stats = useMemo(() => {
    const totalRevenueMt = orders
      .filter((o) => o.quoteCurrency === 'MT')
      .reduce((acc, o) => acc + (o.amountPaid || 0), 0);
    return {
      total: orders.length,
      pending: orders.filter(
        (o) =>
          o.status === 'Recebido' ||
          o.status === 'Em análise' ||
          o.status === 'Orçamento enviado'
      ).length,
      active: orders.filter((o) => o.status === 'Aprovado' || o.status === 'Em execução')
        .length,
      revenueMt: totalRevenueMt,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((item) => {
      if (statusFilter !== 'Todos' && item.status !== statusFilter) return false;
      if (clientFilter !== 'Todos' && item.clientType !== clientFilter) return false;
      if (!q) return true;
      return (
        item.orderCode.toLowerCase().includes(q) ||
        item.fullName.toLowerCase().includes(q) ||
        item.serviceName.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.equipmentModel.toLowerCase().includes(q) ||
        item.assignedTechnician.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, clientFilter, searchQuery]);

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
            Gestão de Serviços Informáticos · HD Computer
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
            Inicie sessão com a sua conta Google administrativa para gerir as solicitações de
            serviços informáticos.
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
                htmlFor="service-admin-email"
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
                  id="service-admin-email"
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
                  htmlFor="service-admin-password"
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
                  id="service-admin-password"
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
              A conta autenticada (<strong>{user.email}</strong>) não possui permissões
              administrativas para gerir solicitações de serviço.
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
            Painel Operacional · {user.email}
          </p>
          <h3 className="font-display mt-1 text-2xl font-semibold">
            Gestão de Pedidos de Serviços Informáticos
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void refreshOrders()}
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
          <p className="text-xs font-medium text-slate-500">Pedidos recebidos</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-[#0A1628] tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Análise / Orçamento</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-[#87631B] tabular-nums">
            {stats.pending}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Aprovados / Em execução</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-indigo-700 tabular-nums">
            {stats.active}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Pagamentos registados (MT)</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
            {stats.revenueMt.toLocaleString('pt-PT')} MT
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
          <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Pesquisar código, cliente, técnico, localização..."
                aria-label="Pesquisar pedidos de serviço"
                className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white pl-9 pr-3 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['Todos', 'Empresa', 'Individual'] as const).map((ct) => (
                <button
                  key={ct}
                  type="button"
                  onClick={() => setClientFilter(ct)}
                  className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    clientFilter === ct
                      ? 'bg-[#C29A42] text-[#060E1A]'
                      : 'bg-[#F6F8FB] text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {ct === 'Todos' ? 'Todos clientes' : ct}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-[#E2E8F0] pt-2.5">
              {(['Todos', ...SERVICE_ORDER_STATUS_OPTIONS] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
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

          <div className="max-h-[680px] space-y-2.5 overflow-y-auto pr-1">
            {filteredOrders.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-slate-500">
                <ClipboardList className="mx-auto mb-2 h-6 w-6 text-slate-400" />
                Nenhum pedido encontrado com os filtros actuais.
              </div>
            ) : (
              filteredOrders.map((item) => {
                const active = item.orderCode === selectedCode;
                return (
                  <button
                    key={item.orderCode}
                    type="button"
                    onClick={() => setSelectedCode(item.orderCode)}
                    className={`w-full rounded-xl border p-4 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#0A1628] bg-[#F6F8FB] shadow-sm'
                        : 'border-[#E2E8F0] bg-white hover:border-[#C29A42]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono-num font-semibold text-[#87631B]">
                        {item.orderCode}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#0A1628]">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${ORDER_STATUS_DOT[item.status]}`}
                          aria-hidden="true"
                        />
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[#0A1628]">
                      {item.fullName}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-600">
                      {item.clientType} · {item.serviceName}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="truncate">
                        {item.assignedTechnician
                          ? `Téc.: ${item.assignedTechnician}`
                          : 'Técnico por atribuir'}
                      </span>
                      <span className="font-mono-num shrink-0 font-semibold text-[#0A1628] tabular-nums">
                        {item.quoteAmount > 0
                          ? `${item.quoteAmount.toLocaleString('pt-PT')} ${item.quoteCurrency}`
                          : item.paymentStatus}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Detailed Inspector & Operations */}
        <div className="lg:col-span-7">
          {selectedOrder ? (
            <div className="space-y-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-7">
              {/* Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-xs font-semibold text-[#87631B]">
                      {selectedOrder.orderCode}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1628]">
                      {selectedOrder.clientType === 'Empresa' ? (
                        <Building2 className="h-3.5 w-3.5 text-[#87631B]" />
                      ) : (
                        <UserIcon className="h-3.5 w-3.5 text-[#87631B]" />
                      )}
                      {selectedOrder.clientType}
                    </span>
                  </div>
                  <h4 className="font-display mt-1 text-2xl font-semibold text-[#0A1628]">
                    {selectedOrder.fullName}
                  </h4>
                  <p className="text-sm font-medium text-slate-600">
                    {selectedOrder.serviceName}
                  </p>
                </div>

                <div className="text-right text-xs text-slate-500">
                  {selectedOrder.preferredDate && (
                    <p className="inline-flex items-center gap-1 font-medium text-[#0A1628]">
                      <Clock className="h-3.5 w-3.5 text-[#87631B]" />
                      Data pref.:{' '}
                      <span className="font-mono-num">{selectedOrder.preferredDate}</span>
                    </p>
                  )}
                  <p className="mt-1 flex items-center justify-end gap-1 text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-[#87631B]" />
                    {selectedOrder.location}
                  </p>
                </div>
              </div>

              {/* Client Data + Problem + Attachments */}
              <dl className="grid grid-cols-1 gap-4 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium text-slate-500">Telefone / WhatsApp</dt>
                  <dd className="font-mono-num mt-0.5 font-medium text-[#0A1628]">
                    {selectedOrder.phone}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">E-mail</dt>
                  <dd className="mt-0.5 break-all font-medium text-[#0A1628]">
                    {selectedOrder.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Equipamento (Marca / Modelo)</dt>
                  <dd className="mt-0.5 font-medium text-[#0A1628]">
                    {selectedOrder.equipmentModel || 'Não aplicável / Não especificado'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Localização</dt>
                  <dd className="mt-0.5 font-medium text-[#0A1628]">
                    {selectedOrder.location}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-slate-500">Descrição do problema</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {selectedOrder.problemDescription}
                  </dd>
                </div>

                {selectedOrder.attachments.length > 0 && (
                  <div className="border-t border-[#E2E8F0] pt-3 sm:col-span-2">
                    <dt className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0A1628]">
                      <span className="inline-flex items-center gap-1.5">
                        <Paperclip className="h-3.5 w-3.5 text-[#87631B]" />
                        Fotografias e documentos anexados ({selectedOrder.attachments.length})
                      </span>
                      <span className="text-[11px] font-normal text-slate-500">
                        Clique num ficheiro para abrir e responder
                      </span>
                    </dt>
                    <dd className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {selectedOrder.attachments.map((att, idx) => (
                        <button
                          key={`${att.name}-${idx}`}
                          type="button"
                          onClick={() => openAttachmentModal(att, idx)}
                          className="group overflow-hidden rounded-lg border border-[#E2E8F0] bg-white p-2 text-left transition-all hover:border-[#C29A42] hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C29A42]"
                        >
                          {att.previewDataUrl && isImageAttachment(att) ? (
                            <img
                              src={att.previewDataUrl}
                              alt={att.name}
                              data-no-lightbox="true"
                              className="h-24 w-full rounded object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                            />
                          ) : (
                            <div className="flex h-24 w-full flex-col items-center justify-center gap-1 rounded bg-[#F6F8FB] text-[#0A1628] transition-colors group-hover:bg-[#FBF7EE]">
                              <FileText className="h-7 w-7 text-[#87631B]" />
                              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                {isPdfAttachment(att) ? 'PDF' : 'Documento'}
                              </span>
                            </div>
                          )}
                          <p className="mt-1.5 truncate text-[11px] font-semibold text-[#0A1628]">
                            {att.name}
                          </p>
                          <div className="mt-0.5 flex items-center justify-between gap-2 text-[10px]">
                            <span className="text-slate-500">{att.sizeLabel}</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-[#87631B] group-hover:text-[#0A1628]">
                              <Eye className="h-3 w-3" aria-hidden="true" />
                              Abrir e responder
                            </span>
                          </div>
                        </button>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>

              {/* Operations Form: Technician, Status, Quote, Payment */}
              <div className="space-y-5 rounded-xl border border-[#E2E8F0] bg-white p-5">
                <h5 className="font-display text-lg font-semibold text-[#0A1628]">
                  Gestão Técnica, Orçamento e Pagamento
                </h5>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="admin-order-status"
                      className="block text-xs font-semibold text-[#0A1628]"
                    >
                      Estado do serviço
                    </label>
                    <select
                      id="admin-order-status"
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as ServiceOrderStatus)}
                      className="mt-1.5 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm font-medium text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                    >
                      {SERVICE_ORDER_STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-order-tech"
                      className="flex items-center gap-1 text-xs font-semibold text-[#0A1628]"
                    >
                      <UserCheck className="h-3.5 w-3.5 text-[#87631B]" />
                      Atribuir técnico / equipa
                    </label>
                    <input
                      id="admin-order-tech"
                      type="text"
                      list="hd-technicians-list"
                      value={editTechnician}
                      onChange={(e) => setEditTechnician(e.target.value)}
                      placeholder="Ex.: Carlos M. — Técnico Redes"
                      className="mt-1.5 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                    />
                    <datalist id="hd-technicians-list">
                      {TECHNICIAN_PRESETS.map((tech) => (
                        <option key={tech} value={tech} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-quote-amount"
                      className="flex items-center gap-1 text-xs font-semibold text-[#0A1628]"
                    >
                      <Banknote className="h-3.5 w-3.5 text-[#87631B]" />
                      Orçamento registado
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        id="admin-quote-amount"
                        type="number"
                        min={0}
                        step="any"
                        value={editQuoteAmount}
                        onChange={(e) => setEditQuoteAmount(e.target.value)}
                        className="font-mono-num h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] tabular-nums focus:border-[#0A1628] focus:outline-none"
                      />
                      <select
                        aria-label="Moeda do orçamento"
                        value={editQuoteCurrency}
                        onChange={(e) =>
                          setEditQuoteCurrency(e.target.value as 'MT' | 'USD')
                        }
                        className="h-10 rounded-md border border-[#CBD5E1] bg-white px-2.5 text-sm font-semibold text-[#0A1628]"
                      >
                        <option value="MT">MT</option>
                        <option value="USD">USD</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-payment-status"
                      className="block text-xs font-semibold text-[#0A1628]"
                    >
                      Estado do pagamento
                    </label>
                    <select
                      id="admin-payment-status"
                      value={editPaymentStatus}
                      onChange={(e) => setEditPaymentStatus(e.target.value as PaymentStatus)}
                      className="mt-1.5 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm font-medium text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                    >
                      {PAYMENT_STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-amount-paid"
                      className="block text-xs font-semibold text-[#0A1628]"
                    >
                      Valor pago ({editQuoteCurrency})
                    </label>
                    <input
                      id="admin-amount-paid"
                      type="number"
                      min={0}
                      step="any"
                      value={editAmountPaid}
                      onChange={(e) => setEditAmountPaid(e.target.value)}
                      className="font-mono-num mt-1.5 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] tabular-nums focus:border-[#0A1628] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-payment-method"
                      className="block text-xs font-semibold text-[#0A1628]"
                    >
                      Método de pagamento
                    </label>
                    <select
                      id="admin-payment-method"
                      value={editPaymentMethod}
                      onChange={(e) => setEditPaymentMethod(e.target.value as PaymentMethod)}
                      className="mt-1.5 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                    >
                      {PAYMENT_METHOD_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-order-notes"
                    className="block text-xs font-semibold text-[#0A1628]"
                  >
                    Parecer técnico / Detalhes do orçamento (visível no acompanhamento)
                  </label>
                  <textarea
                    id="admin-order-notes"
                    rows={3}
                    value={editAdminNotes}
                    onChange={(e) => setEditAdminNotes(e.target.value)}
                    placeholder="Diagnóstico técnico, peças incluídas, prazo de execução ou condições do orçamento..."
                    className="mt-1.5 w-full resize-none rounded-md border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-history-note"
                    className="block text-xs font-semibold text-[#0A1628]"
                  >
                    Nota para o histórico desta intervenção (opcional)
                  </label>
                  <input
                    id="admin-history-note"
                    type="text"
                    value={editHistoryNote}
                    onChange={(e) => setEditHistoryNote(e.target.value)}
                    placeholder="Ex.: Visita agendada para as 10h00 ou factura #104 liquidada."
                    className="mt-1.5 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none"
                  />
                </div>

                {saveMessage && (
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {saveMessage}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    disabled={savingUpdate}
                    onClick={() => void handleSaveManagement()}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#0A1628] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1C3356] cursor-pointer disabled:opacity-60"
                  >
                    <Check className="h-4 w-4 text-[#E7C980]" aria-hidden="true" />
                    {savingUpdate ? 'A guardar...' : 'Guardar actualização'}
                  </button>

                  <a
                    href={`mailto:${selectedOrder.email}?subject=${encodeURIComponent(
                      `Serviço ${selectedOrder.orderCode} (${selectedOrder.serviceName}) — ${SITE_CONFIG.brandName}`
                    )}&body=${encodeURIComponent(
                      `Caro(a) ${selectedOrder.fullName},\n\nInformamos sobre o seu pedido de serviço (${selectedOrder.serviceName}) com código ${selectedOrder.orderCode}:\n- Estado actual: ${editStatus}\n- Técnico responsável: ${editTechnician || 'Em atribuição'}\n- Orçamento: ${editQuoteAmount} ${editQuoteCurrency}\n- Pagamento: ${editPaymentStatus}\n\nNotas técnicas:\n${editAdminNotes || 'Em acompanhamento pela equipa HD Computer.'}\n\nCom os melhores cumprimentos,\n${SITE_CONFIG.brandName}`
                    )}`}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-semibold text-[#0A1628] transition-colors hover:bg-[#F6F8FB]"
                  >
                    <Mail className="h-4 w-4 text-[#87631B]" aria-hidden="true" />
                    Enviar por E-mail
                  </a>

                  <a
                    href={buildWhatsAppUrl(
                      `Olá ${selectedOrder.fullName}! Actualização do serviço ${selectedOrder.orderCode} na ${SITE_CONFIG.brandName} (${selectedOrder.serviceName}): Estado "${editStatus}" · Técnico: ${editTechnician || 'Em atribuição'} · Orçamento: ${editQuoteAmount} ${editQuoteCurrency} · Pagamento: ${editPaymentStatus}. ${editAdminNotes}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#C29A42] px-4 py-2 text-sm font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    WhatsApp Cliente
                  </a>
                </div>
              </div>

              {/* Chronological Service History */}
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-5">
                <h5 className="flex items-center gap-2 font-display text-base font-semibold text-[#0A1628]">
                  <History className="h-4 w-4 text-[#87631B]" aria-hidden="true" />
                  Histórico de atendimento ({selectedOrder.history.length})
                </h5>
                <ol className="mt-4 space-y-3 border-l-2 border-[#C29A42]/50 pl-4">
                  {[...selectedOrder.history].reverse().map((ev, index) => (
                    <li key={`${ev.dateIso}-${index}`} className="text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#0A1628]">{ev.action}</span>
                        <span className="font-mono-num text-[11px] text-slate-500">
                          {new Date(ev.dateIso).toLocaleString(getIntlLocale(language))}
                        </span>
                      </div>
                      {ev.note && (
                        <p className="mt-0.5 leading-relaxed text-slate-600">{ev.note}</p>
                      )}
                      <p className="mt-0.5 text-[11px] font-medium text-[#87631B]">
                        Por: {ev.author}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[380px] items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-slate-500">
              Seleccione um pedido à esquerda para consultar dados do cliente, atribuir técnico,
              registar orçamento, gerir pagamentos e acompanhar o histórico.
            </div>
          )}
        </div>
      </div>

      {/* Document Viewer & Client Reply Modal */}
      {selectedOrder && openedDocument && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-doc-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1A]/80 p-3 backdrop-blur-xs sm:p-5"
          onClick={() => setOpenedDocument(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#C29A42]/50 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 bg-[#0A1628] px-5 py-3.5 text-white">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E7C980]">
                  Documento do Pedido {selectedOrder.orderCode} · {selectedOrder.fullName}
                </p>
                <h4
                  id="service-doc-modal-title"
                  className="truncate text-sm font-bold text-white sm:text-base"
                >
                  {openedDocument.att.name}
                </h4>
                <p className="text-[11px] text-slate-300">
                  {openedDocument.att.mimeType || 'Ficheiro'} · {openedDocument.att.sizeLabel}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {openedDocument.att.previewDataUrl && (
                  <a
                    href={docBlobUrl || openedDocument.att.previewDataUrl}
                    download={openedDocument.att.name}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#C29A42] px-3 py-1.5 text-xs font-bold text-[#060E1A] transition-colors hover:bg-[#D4B05C]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Descarregar
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setOpenedDocument(null)}
                  aria-label="Fechar janela do documento"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable Body: Preview + Reply */}
            <div className="overflow-y-auto p-5 space-y-5">
              {/* Document Preview Area */}
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-3">
                {openedDocument.att.previewDataUrl ? (
                  isImageAttachment(openedDocument.att) ? (
                    <div className="flex justify-center">
                      <img
                        src={docBlobUrl || openedDocument.att.previewDataUrl}
                        alt={openedDocument.att.name}
                        data-no-lightbox="true"
                        className="max-h-[46vh] w-auto rounded-lg object-contain shadow-xs"
                      />
                    </div>
                  ) : isPdfAttachment(openedDocument.att) ? (
                    <div className="space-y-2">
                      <iframe
                        src={docBlobUrl || openedDocument.att.previewDataUrl}
                        title={openedDocument.att.name}
                        className="h-[46vh] w-full rounded-lg border border-[#E2E8F0] bg-white"
                      />
                      <p className="text-center text-[11px] text-slate-500">
                        Se o PDF não carregar na pré-visualização, utilize o botão Descarregar acima.
                      </p>
                    </div>
                  ) : isTextAttachment(openedDocument.att) && docTextPreview ? (
                    <pre className="max-h-[44vh] overflow-auto whitespace-pre-wrap rounded-lg border border-[#E2E8F0] bg-white p-4 font-mono text-xs leading-relaxed text-[#0A1628]">
                      {docTextPreview}
                    </pre>
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
                      <FileText className="h-12 w-12 text-[#87631B]" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-semibold text-[#0A1628]">
                          {openedDocument.att.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                          Este formato não possui pré-visualização directa no navegador. Descarregue o documento para o abrir no seu dispositivo e responda abaixo ao cliente.
                        </p>
                      </div>
                      <a
                        href={docBlobUrl || openedDocument.att.previewDataUrl}
                        download={openedDocument.att.name}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#0A1628] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1C3356]"
                      >
                        <Download className="h-3.5 w-3.5 text-[#E7C980]" aria-hidden="true" />
                        Descarregar ficheiro ({openedDocument.att.sizeLabel})
                      </a>
                    </div>
                  )
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
                    <FileText className="h-10 w-10 text-slate-400" aria-hidden="true" />
                    <p className="text-sm font-semibold text-[#0A1628]">
                      {openedDocument.att.name} ({openedDocument.att.sizeLabel})
                    </p>
                    <p className="max-w-md text-xs text-slate-600">
                      Este anexo foi enviado sem cópia de visualização directa (ficheiro superior a 175 KB ou registo anterior). Pode responder ao cliente no campo abaixo.
                    </p>
                  </div>
                )}
              </div>

              {/* Previous replies / notes on this order if relevant */}
              {selectedOrder.history.some((h) =>
                h.note.includes(openedDocument.att.name)
              ) && (
                <div className="rounded-xl border border-[#C29A42]/40 bg-[#FBF7EE] p-3.5">
                  <p className="text-xs font-semibold text-[#87631B]">
                    Respostas anteriores sobre este documento
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#0A1628]">
                    {selectedOrder.history
                      .filter((h) => h.note.includes(openedDocument.att.name))
                      .slice(-3)
                      .map((h, i) => (
                        <li key={`${h.dateIso}-${i}`} className="leading-relaxed">
                          <span className="font-mono-num text-[10px] text-slate-500">
                            {new Date(h.dateIso).toLocaleString(getIntlLocale(language))} —{' '}
                          </span>
                          {h.note}
                        </li>
                      ))}
                  </ul>
                </div>
              )}

              {/* Dedicated Reply Field */}
              <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
                <label
                  htmlFor="admin-document-reply"
                  className="block text-xs font-semibold text-[#0A1628]"
                >
                  Responder ao cliente sobre este documento ({selectedOrder.fullName})
                </label>
                <textarea
                  id="admin-document-reply"
                  rows={3}
                  maxLength={1000}
                  value={docReplyText}
                  onChange={(e) => setDocReplyText(e.target.value)}
                  placeholder={`Escreva a análise ou resposta referente ao documento "${openedDocument.att.name}"...`}
                  className="w-full resize-none rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none"
                />

                {docReplyNotice && (
                  <p
                    className={`flex items-center gap-1.5 text-xs font-semibold ${
                      docReplyNotice.ok ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {docReplyNotice.ok ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    {docReplyNotice.text}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={savingDocReply}
                    onClick={() => void handleSendDocumentReply()}
                    className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#0A1628] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1C3356] cursor-pointer disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5 text-[#E7C980]" aria-hidden="true" />
                    {savingDocReply ? 'A guardar resposta...' : 'Guardar e Enviar Resposta'}
                  </button>

                  <a
                    href={buildWhatsAppUrl(
                      `Olá ${selectedOrder.fullName}! Sobre o documento "${openedDocument.att.name}" do pedido ${selectedOrder.orderCode} (${SITE_CONFIG.brandName}): ${docReplyText.trim() || editAdminNotes || 'Documento analisado pela equipa técnica.'}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#C29A42] px-3.5 py-2 text-xs font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    WhatsApp Cliente
                  </a>

                  <a
                    href={`mailto:${selectedOrder.email}?subject=${encodeURIComponent(
                      `Resposta ao documento (${openedDocument.att.name}) — Pedido ${selectedOrder.orderCode}`
                    )}&body=${encodeURIComponent(
                      `Caro(a) ${selectedOrder.fullName},\n\nRelativamente ao documento "${openedDocument.att.name}" enviado no pedido ${selectedOrder.orderCode} (${selectedOrder.serviceName}):\n\n${docReplyText.trim() || editAdminNotes || 'O seu documento foi recebido e analisado pela equipa técnica.'}\n\nCom os melhores cumprimentos,\n${SITE_CONFIG.brandName}`
                    )}`}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0A1628] transition-colors hover:bg-[#F6F8FB]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#87631B]" aria-hidden="true" />
                    E-mail Cliente
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
