import { useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  DatabaseBackup,
  Handshake,
  HardDrive,
  Laptop,
  Lock,
  MessageCircle,
  Monitor,
  Printer,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  ThumbsUp,
  Wrench,
  XCircle,
} from 'lucide-react';
import { buildWhatsAppUrl, IMAGES, SITE_CONFIG } from '../data/siteData';
import {
  ILLUSTRATIVE_SAMPLE_ORDERS,
  normalizeWorkshopCode,
  respondToWorkshopQuotePublic,
  submitPublicWorkshopRepair,
  trackWorkshopOrder,
  WORKSHOP_EQUIPMENT_TYPES,
  WORKSHOP_FLOW_STEPS,
  WORKSHOP_PUBLIC_SERVICE_CARDS,
  WORKSHOP_REPAIR_SERVICES,
  type WorkshopEquipmentType,
  type WorkshopOrderStatus,
  type WorkshopOrderStatusRecord,
  type WorkshopRepairService,
} from '../lib/workshopService';
import type { PageId } from '../routes';
import { SafeImage } from './SafeImage';
import { WorkshopAdminPanel } from './WorkshopAdminPanel';
import { useLanguage } from '../i18n/LanguageContext';
import { getIntlLocale } from '../i18n/locales';

type WorkshopTab = 'publica' | 'consultar' | 'painel';

const SERVICE_CARD_ICONS: Record<string, typeof Laptop> = {
  'ws-computadores': Laptop,
  'ws-monitores': Monitor,
  'ws-impressoras': Printer,
  'ws-telemoveis': Smartphone,
  'ws-hardware-software': HardDrive,
  'ws-virus': ShieldAlert,
  'ws-dados': DatabaseBackup,
  'ws-preventiva': ShieldCheck,
};

function getFlowStepIndex(status: WorkshopOrderStatus): number {
  switch (status) {
    case 'Recebido':
      return 1;
    case 'Diagnóstico':
      return 2;
    case 'Aguarda aprovação':
    case 'Aprovado':
    case 'Orçamento rejeitado':
      return 3;
    case 'Em reparação':
    case 'Aguardando peças':
      return 4;
    case 'Teste e controlo de qualidade':
    case 'Pronto para entrega':
      return 5;
    case 'Concluído':
      return 6;
    case 'Cancelado':
    default:
      return 1;
  }
}

function formatMT(val: number): string {
  return `${Math.round(val).toLocaleString('pt-PT')} MT`;
}

interface WorkshopPlatformPageProps {
  onNavigate: (page: PageId, serviceTitle?: string) => void;
}

export function WorkshopPlatformPage({ onNavigate }: WorkshopPlatformPageProps) {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<WorkshopTab>('publica');
  const formNameRef = useRef<HTMLInputElement>(null);
  const formSectionRef = useRef<HTMLDivElement>(null);

  // Public Hero Repair Form
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [equipmentType, setEquipmentType] =
    useState<WorkshopEquipmentType>('Computador Portátil');
  const [repairService, setRepairService] = useState<WorkshopRepairService>(
    'Reparação de Computadores (Desktop e Portátil)'
  );
  const [equipmentBrandModel, setEquipmentBrandModel] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedCode, setSubmittedCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  // Client OS Code Tracker
  const [trackInput, setTrackInput] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState<WorkshopOrderStatusRecord | null>(null);
  const [trackNotFound, setTrackNotFound] = useState(false);
  const [quoteActionLoading, setQuoteActionLoading] = useState(false);
  const [quoteActionNotice, setQuoteActionNotice] = useState('');

  const focusRepairForm = (
    preselectedService?: WorkshopRepairService,
    preselectedEquipment?: WorkshopEquipmentType
  ) => {
    if (preselectedService) setRepairService(preselectedService);
    if (preselectedEquipment) setEquipmentType(preselectedEquipment);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      formNameRef.current?.focus();
    }, 300);
  };

  const handleHeroSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (clientName.trim().length < 2) {
      setSubmitError('Indique o seu nome completo.');
      return;
    }
    if (phone.trim().length < 7) {
      setSubmitError('Indique um número de telefone ou WhatsApp válido.');
      return;
    }
    if (problemDescription.trim().length < 5) {
      setSubmitError('Descreva brevemente a avaria ou o serviço pretendido.');
      return;
    }

    setSubmitting(true);
    try {
      const code = await submitPublicWorkshopRepair({
        clientName,
        phone,
        email,
        equipmentType,
        repairService,
        equipmentBrandModel,
        problemDescription,
      });
      setSubmittedCode(code);
      setTrackInput(code);
      setClientName('');
      setPhone('');
      setEmail('');
      setEquipmentBrandModel('');
      setProblemDescription('');
    } catch {
      setSubmitError(
        'Não foi possível registar o pedido neste momento. Tente novamente ou contacte por WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const runTrackingLookup = async (rawCode: string) => {
    const clean = normalizeWorkshopCode(rawCode);
    setTrackInput(clean);
    if (clean.length < 6) {
      setTrackNotFound(true);
      setTrackedOrder(null);
      return;
    }
    setTrackLoading(true);
    setTrackNotFound(false);
    setQuoteActionNotice('');
    try {
      const found = await trackWorkshopOrder(clean);
      if (found) {
        setTrackedOrder(found);
      } else {
        setTrackedOrder(null);
        setTrackNotFound(true);
      }
    } catch {
      setTrackedOrder(null);
      setTrackNotFound(true);
    } finally {
      setTrackLoading(false);
    }
  };

  const handleQuoteDecision = async (decision: 'Aprovado' | 'Rejeitado') => {
    if (!trackedOrder || trackedOrder.isIllustrativeDemo) return;
    setQuoteActionLoading(true);
    setQuoteActionNotice('');
    try {
      await respondToWorkshopQuotePublic(trackedOrder.orderCode, decision);
      setTrackedOrder((prev) =>
        prev
          ? {
              ...prev,
              clientDecision: decision,
              status: decision === 'Aprovado' ? 'Aprovado' : 'Orçamento rejeitado',
              updatedAt: new Date(),
            }
          : null
      );
      setQuoteActionNotice(
        decision === 'Aprovado'
          ? 'Orçamento aprovado com sucesso! A equipa técnica irá iniciar a reparação.'
          : 'Orçamento rejeitado. A oficina entrará em contacto para entrega ou alternativa.'
      );
    } catch {
      setQuoteActionNotice('Não foi possível registar a resposta ao orçamento. Tente novamente.');
    } finally {
      setQuoteActionLoading(false);
    }
  };

  return (
    <div className="bg-[#F4F7FB] pb-4">
      {/* Sub-Navigation Bar */}
      <div className="bg-white">
        <div className="flex w-full flex-wrap items-center justify-between gap-2 px-2 py-1.5 sm:px-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <button
              type="button"
              onClick={() => onNavigate('inicio')}
              className="hover:text-[#0A2540]"
            >
              Início
            </button>
            <span>/</span>
            <span className="font-semibold text-[#0A2540]">Oficina</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('publica')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'publica'
                  ? 'bg-[#0A2540] text-white'
                  : 'text-slate-600 hover:text-[#0A2540]'
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              Oficina
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('consultar');
                if (submittedCode && !trackedOrder) {
                  void runTrackingLookup(submittedCode);
                }
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'consultar'
                  ? 'bg-[#0A2540] text-white'
                  : 'text-slate-600 hover:text-[#0A2540]'
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              Consultar Reparação (Código OS)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('painel')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'painel'
                  ? 'bg-[#F3B21A] text-[#0A1628]'
                  : 'text-slate-600 hover:text-[#0A2540]'
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              Painel da Oficina
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: PUBLIC WORKSHOP PAGE */}
      <div className="rgb-divider" aria-hidden="true" />
      {activeTab === 'publica' && (
        <div className="space-y-2 pt-2">
          {/* Hero Split + Right Inline Request Form */}
          <section className="w-full px-2 sm:px-3">
            <div className="grid items-stretch gap-5 lg:grid-cols-12">
              {/* Left 68% Hero Banner */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#061838] via-[#0B2D66] to-[#124694] text-white shadow-sm lg:col-span-8">
                <div className="grid h-full lg:grid-cols-12">
                  <div className="relative z-10 flex flex-col justify-between p-7 sm:p-9 lg:col-span-7">
                    <div>
                      <div className="flex items-start gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#F3B21A]/40 bg-[#0A1F47] text-[#F3B21A]">
                          <Monitor className="h-7 w-7" />
                        </div>
                        <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl text-balance">
                          Oficina de Reparação de{' '}
                          <span className="text-[#F3B21A]">Computadores</span>
                        </h1>
                      </div>

                      <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-200 sm:text-base">
                        Diagnóstico rápido, reparação eficiente e suporte técnico especializado.
                      </p>

                      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="flex items-center gap-2 text-xs text-slate-100">
                          <Clock className="h-4 w-4 shrink-0 text-[#F3B21A]" />
                          <span>Atendimento Rápido</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-100">
                          <ShieldCheck className="h-4 w-4 shrink-0 text-[#F3B21A]" />
                          <span>Serviço Garantido</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-100">
                          <Handshake className="h-4 w-4 shrink-0 text-[#F3B21A]" />
                          <span>Profissionais Qualificados</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-100">
                          <ThumbsUp className="h-4 w-4 shrink-0 text-[#F3B21A]" />
                          <span>Satisfação Comprovada</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => focusRepairForm()}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#F3B21A] px-5 py-3 text-sm font-bold text-[#0A1628] transition-colors hover:bg-[#e1a314]"
                      >
                        Solicitar Reparação
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('consultar')}
                        className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/15"
                      >
                        <Search className="h-3.5 w-3.5 text-[#F3B21A]" />
                        Consultar Código OS
                      </button>
                    </div>
                  </div>

                  {/* Right photo area with gold diagonal sweep arc */}
                  <div className="relative min-h-[240px] lg:col-span-5">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-8 inset-y-0 z-10 hidden w-16 bg-[#F3B21A] lg:block"
                      style={{
                        clipPath: 'polygon(75% 0, 100% 0, 28% 100%, 4% 100%)',
                      }}
                    />
                    <SafeImage
                      src={IMAGES.workshop}
                      alt="Técnico da HD Computer a reparar computador na oficina"
                      className="h-full w-full object-cover"
                      fallbackTitle="Oficina HD Computer"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B2D66]/80 via-[#0B2D66]/20 to-transparent lg:from-[#0B2D66]/45"
                    />
                  </div>
                </div>
              </div>

              {/* Right 32% Solicite a sua Reparação Form */}
              <div
                ref={formSectionRef}
                className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-4"
              >
                <div className="flex items-center gap-2 rounded-t-xl bg-[#0A2540] px-5 py-3.5 text-white">
                  <Wrench className="h-4 w-4 text-[#F3B21A]" />
                  <h2 className="font-display text-base font-bold">
                    Solicite a sua Reparação
                  </h2>
                </div>

                {submittedCode ? (
                  <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-emerald-700">
                        <CheckCircle2 className="h-5 w-5 shrink-0" />
                        <h3 className="text-sm font-bold">Pedido Registado na Oficina!</h3>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600">
                        Guarde o seu código de ordem de serviço para acompanhar o diagnóstico, aprovar o orçamento e consultar o estado em tempo real:
                      </p>

                      <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-3">
                        <div>
                          <span className="text-[11px] font-medium text-slate-500">
                            Código da Ordem de Serviço
                          </span>
                          <p className="font-mono text-lg font-extrabold tabular-nums text-[#0A2540]">
                            {submittedCode}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(submittedCode);
                            setCopiedCode(true);
                            window.setTimeout(() => setCopiedCode(false), 2000);
                          }}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0A2540] hover:bg-slate-50"
                        >
                          {copiedCode ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedCode ? 'Copiado' : 'Copiar'}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('consultar');
                          void runTrackingLookup(submittedCode);
                        }}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0A2540] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#133568]"
                      >
                        <Search className="h-3.5 w-3.5" />
                        Consultar Estado da Ordem
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubmittedCode('')}
                        className="inline-flex w-full items-center justify-center rounded-md border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Enviar Novo Pedido
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleHeroSubmit} className="flex flex-1 flex-col justify-between p-5 space-y-3">
                    <div className="space-y-3">
                      <p className="text-xs text-slate-500">
                        Preencha o formulário e receba assistência.
                      </p>

                      <div>
                        <label className="text-xs font-bold text-[#0A2540]">
                          Nome Completo <span className="text-rose-600">*</span>
                        </label>
                        <input
                          ref={formNameRef}
                          type="text"
                          required
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="Ex.: João Silva"
                          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0A2540] focus:border-[#0A2540] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div>
                          <label className="text-xs font-bold text-[#0A2540]">
                            Telefone / WhatsApp <span className="text-rose-600">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+258 84 000 0000"
                            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0A2540] focus:border-[#0A2540] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-[#0A2540]">
                            Email (opcional)
                          </label>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="nome@exemplo.com"
                            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0A2540] focus:border-[#0A2540] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div>
                          <label className="text-xs font-bold text-[#0A2540]">
                            Tipo de Equipamento <span className="text-rose-600">*</span>
                          </label>
                          <select
                            value={equipmentType}
                            onChange={(e) =>
                              setEquipmentType(e.target.value as WorkshopEquipmentType)
                            }
                            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-[#0A2540]"
                          >
                            {WORKSHOP_EQUIPMENT_TYPES.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-bold text-[#0A2540]">
                            Marca e Modelo
                          </label>
                          <input
                            type="text"
                            value={equipmentBrandModel}
                            onChange={(e) => setEquipmentBrandModel(e.target.value)}
                            placeholder="Ex.: HP ProBook"
                            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0A2540]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#0A2540]">
                          Serviço Pretendido
                        </label>
                        <select
                          value={repairService}
                          onChange={(e) =>
                            setRepairService(e.target.value as WorkshopRepairService)
                          }
                          className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-[#0A2540]"
                        >
                          {WORKSHOP_REPAIR_SERVICES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#0A2540]">
                          Descrição do Problema <span className="text-rose-600">*</span>
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={problemDescription}
                          onChange={(e) => setProblemDescription(e.target.value)}
                          placeholder="Descreva o problema ou avaria..."
                          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0A2540] focus:border-[#0A2540] focus:outline-none"
                        />
                      </div>

                      {submitError && (
                        <div className="flex items-start gap-1.5 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>{submitError}</span>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#F3B21A] px-4 py-2.5 text-sm font-bold text-[#0A1628] transition-colors hover:bg-[#e1a314] disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {submitting ? 'A registar pedido...' : 'Enviar Pedido'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>

          <div className="rgb-divider" aria-hidden="true" />

          {/* Nossos Serviços de Reparação */}
          <section className="w-full px-2 sm:px-3">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0A2540] text-white">
                    <Wrench className="h-5 w-5" />
                  </div>
                  <h2 className="font-display text-lg font-extrabold text-[#0A2540] sm:text-xl">
                    Nossos Serviços de Reparação
                  </h2>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold text-[#0A2540]">
                  <span className="hidden h-px w-16 bg-[#F3B21A] sm:block" />
                  <span>Soluções completas para todos os seus equipamentos</span>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {WORKSHOP_PUBLIC_SERVICE_CARDS.map((card) => {
                  const Icon = SERVICE_CARD_ICONS[card.id] ?? Wrench;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() =>
                        focusRepairForm(card.serviceValue, card.defaultEquipmentType)
                      }
                      className="group flex flex-col items-center justify-between rounded-lg border border-slate-200 bg-[#FAFCFF] p-5 text-center transition-colors hover:border-[#0A2540] hover:bg-white"
                    >
                      <div className="flex flex-col items-center">
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-[#0A2540] border border-slate-200 group-hover:bg-[#0A2540] group-hover:text-[#F3B21A] transition-colors">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="mt-3 text-sm font-bold text-[#0A2540] leading-snug">
                          {card.title}
                        </h3>
                        {card.subtitle && (
                          <p className="text-xs font-medium text-slate-600">{card.subtitle}</p>
                        )}
                        <p className="mt-2 text-xs leading-relaxed text-slate-500">
                          {card.description}
                        </p>
                      </div>
                      <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#17468F] group-hover:text-[#0A2540]">
                        Solicitar serviço <ArrowRight className="h-3 w-3" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <div className="rgb-divider" aria-hidden="true" />

          {/* 6-Step Fluxo de Funcionamento */}
          <section className="w-full px-2 sm:px-3">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-slate-100">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#0A2540]">
                    Fluxo de Funcionamento da Oficina
                  </h2>
                  <p className="text-xs text-slate-500">
                    Do registo na recepção até aos testes de qualidade e entrega com comprovativo.
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#C29A42]">6 Etapas Transparentes</span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {WORKSHOP_FLOW_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="flex items-start gap-3.5 rounded-lg border border-slate-200 bg-[#F8FAFC] p-4"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#0A2540] font-mono text-xs font-bold tabular-nums text-[#F3B21A]">
                      0{item.step}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#0A2540]">{item.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="rgb-divider" aria-hidden="true" />

          {/* Bottom Split: Painel de Acompanhamento + Porquê escolher a HD Computer? */}
          <section className="w-full px-2 sm:px-3">
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Left 68% Painel de Acompanhamento */}
              <div className="rounded-xl bg-[#071D44] p-7 text-white shadow-sm lg:col-span-8">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="max-w-xs space-y-3">
                    <div className="flex items-center gap-2.5">
                      <Monitor className="h-5 w-5 text-[#F3B21A]" />
                      <h2 className="font-display text-lg font-extrabold text-white">
                        Painel de Acompanhamento
                      </h2>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-300">
                      Acompanhe o estado da sua reparação em tempo real usando o código da sua ordem de serviço.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveTab('consultar')}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#F3B21A] px-4 py-2 text-xs font-bold text-[#0A1628] hover:bg-[#e1a314]"
                      >
                        Consultar Reparação
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('painel')}
                        className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
                      >
                        Aceder ao Painel
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* 4 Status Circles */}
                  <div className="grid grid-cols-2 gap-4 sm:flex sm:items-center sm:gap-3">
                    {[
                      {
                        label: 'Pedido Recebido',
                        ring: 'border-emerald-400 bg-emerald-500/20 text-emerald-300',
                        icon: Check,
                      },
                      {
                        label: 'Em Reparação',
                        ring: 'border-sky-400 bg-sky-500/20 text-sky-300',
                        icon: Wrench,
                      },
                      {
                        label: 'Pronto para Entrega',
                        ring: 'border-[#F3B21A] bg-[#F3B21A]/20 text-[#F3B21A]',
                        icon: Clock,
                      },
                      {
                        label: 'Concluído',
                        ring: 'border-emerald-400 bg-emerald-500/20 text-emerald-300',
                        icon: CheckCircle2,
                      },
                    ].map((st, idx) => {
                      const StIcon = st.icon;
                      return (
                        <div key={st.label} className="flex items-center gap-2">
                          <div className="flex flex-col items-center text-center">
                            <div
                              className={`flex h-12 w-12 items-center justify-center rounded-full border-2 ${st.ring}`}
                            >
                              <StIcon className="h-5 w-5" />
                            </div>
                            <span className="mt-2 max-w-[88px] text-[11px] font-semibold leading-tight text-slate-100">
                              {st.label}
                            </span>
                          </div>
                          {idx < 3 && (
                            <ArrowRight className="hidden h-4 w-4 shrink-0 text-amber-300/70 sm:block" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right 32% Porquê escolher a HD Computer? */}
              <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
                <div>
                  <h3 className="font-display text-base font-extrabold text-[#0A2540]">
                    Porquê escolher a HD Computer?
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-xs font-semibold text-[#0A2540]">
                    {[
                      'Serviço rápido e de qualidade',
                      'Técnicos experientes',
                      'Preços competitivos',
                      'Garantia em todos os serviços',
                    ].map((reason) => (
                      <li key={reason} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F3B21A]" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Warranty Badge */}
                <div className="hidden shrink-0 flex-col items-center justify-center rounded-xl border-2 border-[#F3B21A] bg-[#0A2540] px-3 py-4 text-center text-white sm:flex">
                  <Award className="h-7 w-7 text-[#F3B21A]" />
                  <span className="mt-1.5 text-[10px] font-extrabold tracking-wider text-[#F3B21A]">
                    GARANTIA
                  </span>
                  <span className="text-[10px] font-bold text-white">DE SERVIÇO</span>
                </div>
              </div>
            </div>
          </section>

          <div className="rgb-divider" aria-hidden="true" />

          {/* Bottom Signature Banner */}
          <section className="w-full px-2 sm:px-3">
            <div className="rounded-xl bg-[#071D44] px-6 py-4 text-center text-white">
              <p className="font-display text-sm font-bold italic sm:text-base">
                Com a {SITE_CONFIG.brandName},{' '}
                <span className="text-[#F3B21A]">
                  o seu equipamento está sempre em boas mãos!
                </span>
              </p>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: CLIENT REPAIR TRACKING & QUOTE APPROVAL */}
      {activeTab === 'consultar' && (
        <section className="mx-auto max-w-4xl px-4 pt-8 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-[#0A2540]">
                  Consultar Estado da Reparação
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Introduza o código da sua ordem de serviço (ex.: <span className="font-mono font-semibold">OS-2026-XXXX</span>) para acompanhar o diagnóstico, aprovar o orçamento e verificar quando o equipamento está pronto.
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runTrackingLookup(trackInput);
              }}
              className="mt-6 flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value.toUpperCase())}
                placeholder="Ex.: OS-2026-4A9C ou OS-001"
                className="flex-1 rounded-md border border-slate-300 px-4 py-3 font-mono text-sm font-bold uppercase text-[#0A2540] focus:border-[#0A2540] focus:outline-none"
              />
              <button
                type="submit"
                disabled={trackLoading}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0A2540] px-6 py-3 text-sm font-semibold text-white hover:bg-[#133568] disabled:opacity-60"
              >
                <Search className="h-4 w-4" />
                {trackLoading ? 'A consultar...' : 'Consultar Ordem'}
              </button>
            </form>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Exemplos do quadro ilustrativo:</span>
              {ILLUSTRATIVE_SAMPLE_ORDERS.map((sample) => (
                <button
                  key={sample.orderCode}
                  type="button"
                  onClick={() => void runTrackingLookup(sample.orderCode)}
                  className="font-mono font-semibold text-[#17468F] underline underline-offset-2 hover:text-[#0A2540]"
                >
                  {sample.orderCode}
                </button>
              ))}
            </div>

            {trackNotFound && (
              <div className="mt-6 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Nenhuma ordem encontrada com o código indicado. Confirme as letras e os algarismos ou contacte a oficina pelo WhatsApp {SITE_CONFIG.whatsappDisplay}.
                </span>
              </div>
            )}

            {trackedOrder && (
              <div className="mt-8 space-y-6 border-t border-slate-200 pt-6">
                {trackedOrder.isIllustrativeDemo && (
                  <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900">
                    Registo de demonstração ilustrativa (não representa uma ordem real de cliente).
                  </div>
                )}

                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-sm font-extrabold text-[#0A2540]">
                      {trackedOrder.orderCode}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold text-[#0A2540]">
                      {trackedOrder.equipmentBrandModel || trackedOrder.equipmentType} —{' '}
                      {trackedOrder.repairService}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Técnico atribuído:{' '}
                      <strong className="text-slate-700">
                        {trackedOrder.assignedTechnician || 'A aguardar atribuição'}
                      </strong>
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-right">
                    <span className="text-[11px] font-medium text-slate-500">Estado Actual</span>
                    <p className="text-sm font-extrabold text-[#0A2540]">{trackedOrder.status}</p>
                  </div>
                </div>

                {/* 6-Stage Workflow Bar */}
                <div>
                  <p className="mb-3 text-xs font-bold text-[#0A2540]">
                    Progresso no Fluxo da Oficina
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                    {WORKSHOP_FLOW_STEPS.map((st) => {
                      const activeStep = getFlowStepIndex(trackedOrder.status);
                      const completed = st.step < activeStep || trackedOrder.status === 'Concluído';
                      const current = st.step === activeStep && trackedOrder.status !== 'Concluído';
                      return (
                        <div
                          key={st.step}
                          className={`rounded-md border p-3 text-xs ${
                            current
                              ? 'border-[#0A2540] bg-[#0A2540] text-white'
                              : completed
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                              : 'border-slate-200 bg-[#F8FAFC] text-slate-500'
                          }`}
                        >
                          <p className="font-mono text-[11px] font-bold">Etapa 0{st.step}</p>
                          <p className="mt-1 font-semibold leading-tight">{st.title}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Technical Diagnosis & QA */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
                    <p className="text-xs font-bold text-[#0A2540]">Diagnóstico Técnico</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      {trackedOrder.diagnosisNotes ||
                        'O seu equipamento encontra-se em avaliação técnica pela equipa da oficina.'}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
                    <p className="text-xs font-bold text-[#0A2540]">Controlo de Qualidade & Pagamento</p>
                    <div className="mt-1.5 space-y-1 text-xs text-slate-700">
                      <p className="flex items-center gap-1.5">
                        <ClipboardCheck className="h-3.5 w-3.5 text-emerald-600" />
                        <span>
                          Testes de qualidade:{' '}
                          <strong>
                            {trackedOrder.qaPassed ? 'Aprovado' : 'Em verificação / Pendente'}
                          </strong>
                        </span>
                      </p>
                      <p>
                        Pagamento: <strong>{trackedOrder.paymentStatus}</strong> · Pago:{' '}
                        <strong className="font-mono tabular-nums">
                          {formatMT(trackedOrder.amountPaid)}
                        </strong>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quote Breakdown + Stage 3 Client Approval Actions */}
                {trackedOrder.quoteAmount > 0 && (
                  <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-[#0A2540]">
                          Orçamento de Reparação
                        </h3>
                        <p className="text-xs text-slate-500">
                          Decisão do cliente: <strong>{trackedOrder.clientDecision}</strong>
                        </p>
                      </div>
                      <p className="font-mono text-xl font-extrabold tabular-nums text-[#0A2540]">
                        {formatMT(trackedOrder.quoteAmount)}
                      </p>
                    </div>

                    {trackedOrder.partsUsed.length > 0 && (
                      <div className="divide-y divide-slate-100 rounded border border-slate-200 bg-[#F8FAFC] text-xs">
                        {trackedOrder.partsUsed.map((p) => (
                          <div key={p.partId} className="flex justify-between px-3 py-2">
                            <span>
                              {p.quantity}× {p.name}
                            </span>
                            <span className="font-mono tabular-nums font-semibold">
                              {formatMT(p.quantity * p.unitPrice)}
                            </span>
                          </div>
                        ))}
                        <div className="flex justify-between px-3 py-2">
                          <span>Mão-de-obra técnica</span>
                          <span className="font-mono tabular-nums font-semibold">
                            {formatMT(trackedOrder.laborAmount)}
                          </span>
                        </div>
                      </div>
                    )}

                    {trackedOrder.status === 'Aguarda aprovação' &&
                      !trackedOrder.isIllustrativeDemo && (
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <button
                            type="button"
                            disabled={quoteActionLoading}
                            onClick={() => void handleQuoteDecision('Aprovado')}
                            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            Aprovar Orçamento
                          </button>
                          <button
                            type="button"
                            disabled={quoteActionLoading}
                            onClick={() => void handleQuoteDecision('Rejeitado')}
                            className="inline-flex items-center gap-1.5 rounded-md border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                          >
                            <XCircle className="h-4 w-4" />
                            Rejeitar Orçamento
                          </button>
                        </div>
                      )}

                    {quoteActionNotice && (
                      <p className="text-xs font-semibold text-emerald-700">{quoteActionNotice}</p>
                    )}
                  </div>
                )}

                {/* History Timeline */}
                {trackedOrder.history.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-[#0A2540]">Histórico da Reparação</p>
                    <div className="mt-2 space-y-2">
                      {[...trackedOrder.history].reverse().map((h, i) => (
                        <div
                          key={`${h.dateIso}-${i}`}
                          className="rounded border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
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

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-xs text-slate-500">
                  <span>Tem alguma dúvida sobre esta ordem?</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void runTrackingLookup(trackedOrder.orderCode)}
                      className="inline-flex items-center gap-1 rounded border border-slate-200 px-3 py-1.5 font-semibold text-[#0A2540] hover:bg-slate-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Actualizar Estado
                    </button>
                    <a
                      href={buildWhatsAppUrl(
                        `Olá HD Computer! Gostaria de saber mais detalhes sobre a ordem de reparação ${trackedOrder.orderCode}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Falar no WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 3: WORKSHOP MANAGEMENT PANEL (ADMIN & TECHNICIANS) */}
      {activeTab === 'painel' && (
        <section className="w-full px-4 pt-8 sm:px-6 lg:px-8">
          <WorkshopAdminPanel />
        </section>
      )}
    </div>
  );
}
