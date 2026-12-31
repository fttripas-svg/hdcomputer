import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  Copy,
  Cpu,
  DatabaseBackup,
  FileText,
  Handshake,
  HardDrive,
  Headphones,
  History,
  Laptop,
  Layers,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Network,
  Paperclip,
  Printer,
  RefreshCw,
  Search,
  Send,
  Server,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Star,
  Trash2,
  TrendingUp,
  Trophy,
  Upload,
  User,
  UserCheck,
  Users,
  Wifi,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { buildWhatsAppUrl, IMAGES, SITE_CONFIG } from '../data/siteData';
import {
  ENTERPRISE_IT_SERVICES,
  INDIVIDUAL_IT_SERVICES,
  normalizeOrderCode,
  prepareServiceAttachments,
  submitServiceOrder,
  trackServiceOrder,
  type ClientType,
  type ServiceAttachmentItem,
  type ServiceName,
  type ServiceOrderStatusRecord,
} from '../lib/serviceOrderService';
import type { PageId } from '../routes';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';
import { ServiceOrderAdminPanel } from './ServiceOrderAdminPanel';
import { useLanguage } from '../i18n/LanguageContext';
import { getIntlLocale } from '../i18n/locales';

type PlatformTab = 'contratar' | 'acompanhar' | 'admin';

const ENTERPRISE_ICONS: Record<string, typeof TrendingUp> = {
  'emp-consultoria-ti': TrendingUp,
  'emp-redes-infraestruturas': Network,
  'emp-seguranca-informatica': ShieldCheck,
  'emp-cloud-computing': Cloud,
  'emp-servidores-sistemas': Server,
  'emp-desenvolvimento-sistemas': Layers,
  'emp-suporte-tecnico': Headphones,
  'emp-auditoria-informatica': ClipboardCheck,
  'emp-backup-recuperacao': DatabaseBackup,
  'emp-manutencao-informatica': Wrench,
};

const INDIVIDUAL_ICONS: Record<string, typeof Laptop> = {
  'ind-assistencia-tecnica': Laptop,
  'ind-instalacao-software': Cpu,
  'ind-redes-domesticas': Wifi,
  'ind-suporte-dispositivos': Smartphone,
  'ind-backup-recuperacao': DatabaseBackup,
  'ind-actualizacao-sistemas': RefreshCw,
  'ind-solucoes-impressao': Printer,
  'ind-venda-equipamentos': ShoppingBag,
  'ind-remocao-virus': ShieldAlert,
  'ind-formatacao-computadores': HardDrive,
};

const ORDER_PROGRESS_STEPS = [
  'Recebido',
  'Em análise',
  'Orçamento enviado',
  'Aprovado',
  'Em execução',
  'Concluído',
] as const;

interface ItServicesPlatformPageProps {
  onNavigate: (page: PageId, serviceTitle?: string) => void;
}

export function ItServicesPlatformPage({ onNavigate }: ItServicesPlatformPageProps) {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<PlatformTab>('contratar');
  const [modalOpen, setModalOpen] = useState(false);

  // Contracting Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [clientType, setClientType] = useState<ClientType>('Empresa');
  const [serviceName, setServiceName] = useState<ServiceName>('Consultoria de TI');
  const [equipmentModel, setEquipmentModel] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [location, setLocation] = useState('');
  const [attachments, setAttachments] = useState<ServiceAttachmentItem[]>([]);
  const [attachingFiles, setAttachingFiles] = useState(false);
  const [preferredDate, setPreferredDate] = useState('');

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<{
    orderCode: string;
    fullName: string;
    phone: string;
    email: string;
    clientType: ClientType;
    serviceName: ServiceName;
    equipmentModel: string;
    location: string;
    preferredDate: string;
    problemDescription: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Tracker State
  const [trackInput, setTrackInput] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState<ServiceOrderStatusRecord | null>(null);
  const [trackingNotFound, setTrackingNotFound] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setModalOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [modalOpen]);

  const openContractingModal = (nextClientType: ClientType, nextServiceName: ServiceName) => {
    setClientType(nextClientType);
    setServiceName(nextServiceName);
    setSubmittedOrder(null);
    setSubmitError('');
    setFormErrors({});
    setModalOpen(true);
  };

  const handleClientTypeChange = (nextType: ClientType) => {
    setClientType(nextType);
    const list = nextType === 'Empresa' ? ENTERPRISE_IT_SERVICES : INDIVIDUAL_IT_SERVICES;
    if (!list.some((item) => item.name === serviceName)) {
      setServiceName(list[0].name);
    }
  };

  const handleAttachmentChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    setAttachingFiles(true);
    try {
      const prepared = await prepareServiceAttachments(files, attachments.length);
      setAttachments((prev) => [...prev, ...prepared].slice(0, 3));
    } finally {
      setAttachingFiles(false);
      event.target.value = '';
    }
  };

  const validateContractForm = () => {
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      errors.fullName = 'Indique o seu nome completo.';
    }
    if (!/^[+\d\s()-]{7,}$/.test(phone.trim())) {
      errors.phone = 'Indique um número de telefone ou WhatsApp válido.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Indique um endereço de e-mail válido.';
    }
    if (location.trim().length < 2) {
      errors.location = 'Indique a localização (bairro, cidade ou escritório).';
    }
    if (problemDescription.trim().length < 10) {
      errors.problemDescription =
        'Descreva o problema ou necessidade (mínimo 10 caracteres).';
    }
    return errors;
  };

  const handleSubmitContract = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError('');
    const errors = validateContractForm();
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const orderCode = await submitServiceOrder({
        fullName,
        phone,
        email,
        clientType,
        serviceName,
        equipmentModel,
        problemDescription,
        location,
        attachments,
        preferredDate,
      });
      setSubmittedOrder({
        orderCode,
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        clientType,
        serviceName,
        equipmentModel: equipmentModel.trim(),
        location: location.trim(),
        preferredDate,
        problemDescription: problemDescription.trim(),
      });
      setTrackInput(orderCode);
    } catch {
      setSubmitError(
        'Não foi possível registar a solicitação na base de dados neste momento. Tente novamente ou envie por WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackOrder = async (codeOverride?: string) => {
    const clean = normalizeOrderCode(codeOverride ?? trackInput);
    if (!clean) return;
    setTrackInput(clean);
    setTrackingLoading(true);
    setTrackingNotFound(false);
    try {
      const record = await trackServiceOrder(clean);
      if (record) {
        setTrackedOrder(record);
      } else {
        setTrackedOrder(null);
        setTrackingNotFound(true);
      }
    } catch {
      setTrackedOrder(null);
      setTrackingNotFound(true);
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      setCopiedCode(false);
    }
  };

  return (
    <div>
      {/* Top Sub-Navigation Bar */}
      <div className="bg-[#F6F8FB]">
        <div className="flex w-full flex-wrap items-center justify-between gap-2 px-2 py-1.5 sm:px-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => onNavigate('inicio')}
              className="hover:text-[#0A1628] cursor-pointer"
            >
              Início
            </button>
            <span aria-hidden="true">›</span>
            <span className="font-semibold text-[#0A1628]">
              Prestação de Serviços Informáticos
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Modos da plataforma de serviços"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'contratar'}
              onClick={() => setActiveTab('contratar')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'contratar'
                  ? 'bg-[#0A1628] text-white'
                  : 'text-slate-600 hover:bg-[#F6F8FB] hover:text-[#0A1628]'
              }`}
            >
              Contratar Serviço
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'acompanhar'}
              onClick={() => setActiveTab('acompanhar')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'acompanhar'
                  ? 'bg-[#0A1628] text-white'
                  : 'text-slate-600 hover:bg-[#F6F8FB] hover:text-[#0A1628]'
              }`}
            >
              Acompanhar Pedido
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'admin'}
              onClick={() => setActiveTab('admin')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-[#C29A42] text-[#060E1A]'
                  : 'text-slate-600 hover:bg-[#F6F8FB] hover:text-[#0A1628]'
              }`}
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              Gestão de Pedidos
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'contratar' && (
        <>
          <div className="rgb-divider" aria-hidden="true" />
          {/* Hero Section faithfully matching the Navy & Gold Mockup */}
          <section className="relative overflow-hidden bg-gradient-to-br from-[#05142E] via-[#0B2249] to-[#0D2B5B] text-white">
            {/* Right-side Seamless Technician Photo + Sweeping Gold Curve */}
            <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] lg:block">
              <SafeImage
                src={IMAGES.workshop}
                alt="Especialista em serviços informáticos HD Computer"
                fallbackTitle="Serviços Informáticos HD Computer"
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#071936] via-[#071936]/35 to-transparent" />
              <svg
                viewBox="0 0 120 420"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute inset-y-0 -left-1 h-full w-24"
              >
                <path
                  d="M 88 0 Q 24 210 12 420 L 0 420 L 0 0 Z"
                  fill="#071A38"
                />
                <path
                  d="M 90 0 Q 26 210 14 420"
                  fill="none"
                  stroke="#F5B922"
                  strokeWidth="8"
                />
              </svg>
            </div>

            <div className="relative w-full px-2 py-3 sm:px-3">
              <div className="max-w-2xl">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-[#F5B922] sm:text-base">
                    Prestação de Serviços Informáticos
                  </span>
                  <span
                    className="h-[2px] w-24 bg-gradient-to-r from-[#F5B922] to-transparent"
                    aria-hidden="true"
                  />
                </div>

                <h1 className="font-display mt-3 text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl">
                  Soluções tecnológicas
                  <span className="mt-1 block text-[#F5B922]">
                    para empresas e indivíduos
                  </span>
                </h1>

                <p className="mt-3.5 max-w-xl text-base leading-relaxed text-slate-200">
                  Oferecemos serviços informáticos de alta qualidade, com suporte
                  profissional, rápido e personalizado.
                </p>

                {/* 4 Hero Pillars with vertical gold separators */}
                <div className="mt-7 grid grid-cols-2 gap-y-4 sm:grid-cols-4">
                  <div className="flex items-center gap-2.5 pr-3 sm:border-r sm:border-[#F5B922]/45">
                    <ShieldCheck
                      className="h-6 w-6 shrink-0 text-[#F5B922]"
                      aria-hidden="true"
                    />
                    <div className="leading-tight">
                      <p className="text-xs font-bold text-white">Segurança</p>
                      <p className="text-[11px] text-slate-300">e Confiabilidade</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 sm:border-r sm:border-[#F5B922]/45 sm:px-3">
                    <Zap
                      className="h-6 w-6 shrink-0 text-[#F5B922]"
                      aria-hidden="true"
                    />
                    <div className="leading-tight">
                      <p className="text-xs font-bold text-white">Agilidade</p>
                      <p className="text-[11px] text-slate-300">no Atendimento</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 pr-3 sm:border-r sm:border-[#F5B922]/45 sm:px-3">
                    <Headphones
                      className="h-6 w-6 shrink-0 text-[#F5B922]"
                      aria-hidden="true"
                    />
                    <div className="leading-tight">
                      <p className="text-xs font-bold text-white">Suporte</p>
                      <p className="text-[11px] text-slate-300">Especializado</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 sm:pl-3">
                    <Star
                      className="h-6 w-6 shrink-0 text-[#F5B922]"
                      aria-hidden="true"
                    />
                    <div className="leading-tight">
                      <p className="text-xs font-bold text-white">Qualidade</p>
                      <p className="text-[11px] text-slate-300">Garantida</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="rgb-divider" aria-hidden="true" />

          {/* Dual Side-by-Side Catalog: Serviços para Empresas & Serviços para Indivíduos */}
          <section className="relative overflow-hidden bg-[#F4F6FA] py-3 sm:py-4">
            <div className="w-full px-2 sm:px-3">
              <div className="grid grid-cols-1 gap-7 xl:grid-cols-2">
                {/* 1. Serviços para Empresas (Navy Header Container) */}
                <ScrollReveal>
                  <div className="overflow-hidden rounded-2xl border border-[#CBD5E1] bg-[#EDF1F7] shadow-md">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#071936] via-[#0E2E61] to-[#1A4B96] px-5 py-3.5 text-white">
                      <div className="flex items-center gap-2.5">
                        <Building2
                          className="h-5 w-5 text-white"
                          aria-hidden="true"
                        />
                        <h2 className="font-display text-lg font-bold sm:text-xl">
                          Serviços para Empresas
                        </h2>
                      </div>
                      <p className="text-xs font-medium text-slate-100">
                        Impulsione o seu negócio com tecnologia
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 p-4 sm:grid-cols-2 sm:p-5">
                      {ENTERPRISE_IT_SERVICES.map((service) => {
                        const Icon = ENTERPRISE_ICONS[service.id] ?? ShieldCheck;
                        return (
                          <article
                            key={service.id}
                            className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 text-center shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#0A1D3B]/45 hover:shadow-md"
                          >
                            <div className="flex flex-col items-center">
                              <Icon
                                className="h-7 w-7 text-[#0A1D3B]"
                                aria-hidden="true"
                              />
                              <h3 className="font-display mt-2 text-sm font-bold leading-snug text-[#0A1628]">
                                {service.name}
                              </h3>
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                {service.description}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                openContractingModal('Empresa', service.name)
                              }
                              className="mt-3.5 inline-flex min-h-[34px] w-full items-center justify-between rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0A1628] transition-colors hover:border-[#0A1628] hover:bg-[#0A1628] hover:text-white cursor-pointer"
                            >
                              <span>Solicitar Serviço</span>
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F5B922] text-[#060E1A]">
                                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                              </span>
                            </button>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                </ScrollReveal>

                {/* 2. Serviços para Indivíduos (Gold Header Container) */}
                <ScrollReveal delayMs={80}>
                  <div className="overflow-hidden rounded-2xl border border-[#CBD5E1] bg-[#EDF1F7] shadow-md">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#E5A414] via-[#F4BE34] to-[#F9DB7A] px-5 py-3.5 text-[#060E1A]">
                      <div className="flex items-center gap-2.5">
                        <User className="h-5 w-5 text-[#060E1A]" aria-hidden="true" />
                        <h2 className="font-display text-lg font-bold sm:text-xl">
                          Serviços para Indivíduos
                        </h2>
                      </div>
                      <p className="text-xs font-semibold text-[#060E1A]">
                        Tecnologia ao seu alcance
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 p-4 sm:grid-cols-2 sm:p-5">
                      {INDIVIDUAL_IT_SERVICES.map((service) => {
                        const Icon = INDIVIDUAL_ICONS[service.id] ?? Laptop;
                        return (
                          <article
                            key={service.id}
                            className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 text-center shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#E5A414] hover:shadow-md"
                          >
                            <div className="flex flex-col items-center">
                              <Icon
                                className="h-7 w-7 text-[#0A1D3B]"
                                aria-hidden="true"
                              />
                              <h3 className="font-display mt-2 text-sm font-bold leading-snug text-[#0A1628]">
                                {service.name}
                              </h3>
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                {service.description}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                openContractingModal('Individual', service.name)
                              }
                              className="mt-3.5 inline-flex min-h-[34px] w-full items-center justify-between rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0A1628] transition-colors hover:border-[#C29A42] hover:bg-[#F5B922] hover:text-[#060E1A] cursor-pointer"
                            >
                              <span>Solicitar Serviço</span>
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F5B922] text-[#060E1A]">
                                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                              </span>
                            </button>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                </ScrollReveal>
              </div>

              {/* Navy Value Strip matching the Mockup */}
              <div className="mt-8 rounded-2xl bg-gradient-to-r from-[#061630] via-[#091F44] to-[#0D2B5B] px-6 py-5 text-white shadow-lg sm:px-8">
                <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                  <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-3 lg:flex-1">
                    <div className="flex items-center gap-3 sm:border-r sm:border-[#F5B922]/35 sm:pr-4">
                      <Users
                        className="h-7 w-7 shrink-0 text-[#F5B922]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-bold text-white">
                          Experiência Comprovada
                        </p>
                        <p className="text-xs text-slate-300">
                          Anos de experiência no mercado
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 sm:border-r sm:border-[#F5B922]/35 sm:pr-4">
                      <Trophy
                        className="h-7 w-7 shrink-0 text-[#F5B922]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-bold text-white">
                          Resultados Visíveis
                        </p>
                        <p className="text-xs text-slate-300">
                          Soluções que geram valor
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Handshake
                        className="h-7 w-7 shrink-0 text-[#F5B922]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-bold text-white">
                          Parceria de Longo Prazo
                        </p>
                        <p className="text-xs text-slate-300">
                          Estamos ao seu lado sempre
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openContractingModal('Empresa', 'Consultoria de TI')}
                    className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-lg bg-[#F5B922] px-6 py-3 text-sm font-bold text-[#060E1A] shadow-sm transition-colors hover:bg-[#F8C84A] cursor-pointer"
                  >
                    Solicite Agora o Seu Serviço
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Signature Footer Line */}
              <div className="mt-8 flex items-center justify-center gap-4 text-center">
                <span
                  className="hidden h-[2px] w-28 bg-[#F5B922] sm:block"
                  aria-hidden="true"
                />
                <p className="font-display text-lg font-bold italic text-[#0A1628] sm:text-2xl">
                  Com a {SITE_CONFIG.brandName}, a tecnologia trabalha a seu favor!
                </p>
                <span
                  className="hidden h-[2px] w-28 bg-[#F5B922] sm:block"
                  aria-hidden="true"
                />
              </div>
            </div>
          </section>
        </>
      )}

      {/* TAB 2: ACOMPANHAR PEDIDO */}
      {activeTab === 'acompanhar' && (
        <>
          <div className="rgb-divider" aria-hidden="true" />
          <section className="bg-[#F6F8FB] py-3 sm:py-4">
          <div className="mx-auto max-w-4xl px-5 sm:px-8">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 shadow-sm sm:p-9">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#87631B]">
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Acompanhamento em Tempo Real · HD Computer</span>
              </div>
              <h2 className="font-display mt-2 text-3xl font-semibold text-[#0A1628]">
                Acompanhar estado do serviço e orçamento
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Introduza o código único do seu pedido (ex.:{' '}
                <span className="font-mono-num font-semibold">HDS-2026-XXXX</span>) para
                consultar o estado actual, técnico atribuído, orçamento, pagamento e histórico.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleTrackOrder();
                }}
                className="mt-6 flex flex-col gap-3 sm:flex-row"
              >
                <input
                  type="text"
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value)}
                  placeholder="Ex.: HDS-2026-7K2M"
                  aria-label="Código do pedido de serviço"
                  className="font-mono-num h-11 flex-1 rounded-md border border-[#CBD5E1] bg-white px-4 text-sm font-medium uppercase text-[#0A1628] placeholder:normal-case placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={trackingLoading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#0A1628] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1C3356] cursor-pointer disabled:opacity-60"
                >
                  <Search className="h-4 w-4 text-[#E7C980]" aria-hidden="true" />
                  {trackingLoading ? 'A consultar...' : 'Consultar estado'}
                </button>
              </form>

              {trackingNotFound && (
                <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  Não encontrámos nenhuma solicitação com o código{' '}
                  <strong className="font-mono-num">{trackInput}</strong>. Verifique se o
                  código está correcto.
                </div>
              )}

              {trackedOrder && (
                <div className="mt-8 space-y-6 border-t border-[#E2E8F0] pt-7">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-mono-num text-xs font-semibold text-[#87631B]">
                        {trackedOrder.orderCode} · {trackedOrder.clientType}
                      </p>
                      <h3 className="font-display mt-1 text-2xl font-semibold text-[#0A1628]">
                        {trackedOrder.serviceName}
                      </h3>
                    </div>

                    <div className="rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] px-4 py-2 text-right">
                      <p className="text-[11px] font-medium text-slate-500">Estado actual</p>
                      <p className="text-sm font-bold text-[#0A1628]">
                        {trackedOrder.status}
                      </p>
                    </div>
                  </div>

                  {/* Progress Steps */}
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                    {ORDER_PROGRESS_STEPS.map((step, index) => {
                      const currentIdx = ORDER_PROGRESS_STEPS.indexOf(
                        trackedOrder.status as (typeof ORDER_PROGRESS_STEPS)[number]
                      );
                      const reached =
                        trackedOrder.status !== 'Cancelado' && currentIdx >= index;
                      return (
                        <div
                          key={step}
                          className={`rounded-lg border p-2.5 text-center text-xs ${
                            reached
                              ? 'border-[#0A1628] bg-[#0A1628] text-white'
                              : 'border-[#E2E8F0] bg-[#F6F8FB] text-slate-500'
                          }`}
                        >
                          <span className="font-mono-num block text-[10px] opacity-75">
                            0{index + 1}
                          </span>
                          <span className="mt-0.5 block font-semibold">{step}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Technician, Quote & Payment summary */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-4">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <UserCheck className="h-3.5 w-3.5 text-[#87631B]" />
                        Técnico responsável
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#0A1628]">
                        {trackedOrder.assignedTechnician || 'A aguardar atribuição'}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-4">
                      <p className="text-xs font-medium text-slate-500">Orçamento</p>
                      <p className="font-mono-num mt-1 text-sm font-bold text-[#0A1628] tabular-nums">
                        {trackedOrder.quoteAmount > 0
                          ? `${trackedOrder.quoteAmount.toLocaleString('pt-PT')} ${trackedOrder.quoteCurrency}`
                          : 'Em elaboração'}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-4">
                      <p className="text-xs font-medium text-slate-500">Pagamento</p>
                      <p className="mt-1 text-sm font-semibold text-[#0A1628]">
                        {trackedOrder.paymentStatus}
                        {trackedOrder.amountPaid > 0
                          ? ` (${trackedOrder.amountPaid.toLocaleString('pt-PT')} ${trackedOrder.quoteCurrency})`
                          : ''}
                      </p>
                    </div>
                  </div>

                  {trackedOrder.adminNotes && (
                    <div className="rounded-xl border border-[#C29A42]/40 bg-[#FBF7EE] p-5">
                      <p className="text-xs font-semibold text-[#87631B]">
                        Parecer / Notas da Equipa Técnica
                      </p>
                      <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[#0A1628]">
                        {trackedOrder.adminNotes}
                      </p>
                    </div>
                  )}

                  {trackedOrder.history.length > 0 && (
                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-5">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0A1628]">
                        <History className="h-3.5 w-3.5 text-[#87631B]" />
                        Histórico de atendimento
                      </p>
                      <ol className="mt-3 space-y-2.5 border-l-2 border-[#C29A42]/50 pl-4">
                        {[...trackedOrder.history].reverse().map((ev, idx) => (
                          <li key={`${ev.dateIso}-${idx}`} className="text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-semibold text-[#0A1628]">
                                {ev.action}
                              </span>
                              <span className="font-mono-num text-[11px] text-slate-500">
                                {new Date(ev.dateIso).toLocaleString(getIntlLocale(language))}
                              </span>
                            </div>
                            {ev.note && (
                              <p className="mt-0.5 text-slate-600">{ev.note}</p>
                            )}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
        </>
      )}

      {/* TAB 3: PAINEL ADMINISTRATIVO */}
      {activeTab === 'admin' && (
        <>
          <div className="rgb-divider" aria-hidden="true" />
          <section className="bg-[#F6F8FB] py-3 sm:py-4">
          <div className="w-full px-2 sm:px-3">
            <ServiceOrderAdminPanel />
          </div>
        </section>
        </>
      )}

      {/* INTERACTIVE CONTRACTING MODAL (Opens on "Solicitar Serviço") */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1A]/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-contract-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#CBD5E1] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/10 bg-[#0A1628] px-6 py-4 text-white">
              <div>
                <p className="text-xs font-semibold text-[#E7C980]">
                  Contratação de Serviço · {clientType}
                </p>
                <h3
                  id="service-contract-modal-title"
                  className="font-display text-xl font-bold text-white sm:text-2xl"
                >
                  {serviceName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fechar janela de solicitação"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              {submittedOrder ? (
                <div className="space-y-6">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-base font-bold text-emerald-950">
                          Solicitação de serviço registada com sucesso!
                        </p>
                        <p className="mt-1 text-sm text-emerald-800">
                          A nossa equipa técnica recebeu o pedido para{' '}
                          <strong>{submittedOrder.serviceName}</strong> (
                          {submittedOrder.clientType}) e irá analisar os dados e anexos
                          enviados.
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-white px-4 py-3">
                      <div>
                        <p className="text-[11px] font-medium text-slate-500">
                          Código único do serviço
                        </p>
                        <p className="font-mono-num text-xl font-bold text-[#0A1628]">
                          {submittedOrder.orderCode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopyCode(submittedOrder.orderCode)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#F6F8FB] px-3 py-1.5 text-xs font-semibold text-[#0A1628] hover:bg-slate-200 cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        {copiedCode ? 'Copiado!' : 'Copiar código'}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const code = submittedOrder.orderCode;
                        setModalOpen(false);
                        setActiveTab('acompanhar');
                        void handleTrackOrder(code);
                      }}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#0A1628] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1C3356] cursor-pointer"
                    >
                      <Search className="h-4 w-4 text-[#E7C980]" aria-hidden="true" />
                      Acompanhar pedido e orçamento
                    </button>

                    <a
                      href={buildWhatsAppUrl(
                        `Olá ${SITE_CONFIG.brandName}! Acabei de solicitar um serviço (${submittedOrder.orderCode}):\nCliente: ${submittedOrder.fullName} (${submittedOrder.clientType})\nServiço: ${submittedOrder.serviceName}\nEquipamento: ${submittedOrder.equipmentModel || 'N/A'}\nLocalização: ${submittedOrder.location}\nData preferencial: ${submittedOrder.preferredDate || 'A combinar'}\nProblema: ${submittedOrder.problemDescription}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#C29A42] px-5 py-2 text-sm font-semibold text-[#060E1A] hover:bg-[#D4B05C]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Confirmar via WhatsApp
                    </a>

                    <a
                      href={`mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
                        `[${submittedOrder.orderCode}] Solicitação: ${submittedOrder.serviceName}`
                      )}&body=${encodeURIComponent(
                        `Código: ${submittedOrder.orderCode}\nNome: ${submittedOrder.fullName}\nTelefone/WhatsApp: ${submittedOrder.phone}\nTipo de cliente: ${submittedOrder.clientType}\nServiço: ${submittedOrder.serviceName}\nEquipamento: ${submittedOrder.equipmentModel || 'N/A'}\nLocalização: ${submittedOrder.location}\nData preferencial: ${submittedOrder.preferredDate || 'A combinar'}\n\nDescrição do problema:\n${submittedOrder.problemDescription}`
                      )}`}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#CBD5E1] px-4 py-2 text-sm font-semibold text-[#0A1628] hover:bg-[#F6F8FB]"
                    >
                      <Mail className="h-4 w-4 text-[#87631B]" aria-hidden="true" />
                      Enviar por E-mail
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitContract} noValidate className="space-y-5">
                  {/* Tipo de cliente selector */}
                  <div>
                    <span className="block text-xs font-semibold text-[#0A1628]">
                      Tipo de cliente *
                    </span>
                    <div className="mt-1.5 grid grid-cols-2 gap-3">
                      {(['Empresa', 'Individual'] as const).map((typeOpt) => (
                        <button
                          key={typeOpt}
                          type="button"
                          onClick={() => handleClientTypeChange(typeOpt)}
                          className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                            clientType === typeOpt
                              ? 'border-[#0A1628] bg-[#0A1628] text-white'
                              : 'border-[#CBD5E1] bg-[#F6F8FB] text-[#0A1628] hover:bg-slate-200'
                          }`}
                        >
                          {typeOpt === 'Empresa' ? (
                            <Building2 className="h-4 w-4 text-[#E7C980]" />
                          ) : (
                            <User className="h-4 w-4 text-[#E7C980]" />
                          )}
                          {typeOpt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Nome completo + Telefone e WhatsApp */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="srv-fullname"
                        className="block text-xs font-semibold text-[#0A1628]"
                      >
                        Nome completo *
                      </label>
                      <input
                        id="srv-fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ex.: António Nhantumbo"
                        className="mt-1 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                      />
                      {formErrors.fullName && (
                        <p className="mt-1 text-xs text-red-600">{formErrors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="srv-phone"
                        className="block text-xs font-semibold text-[#0A1628]"
                      >
                        Telefone e WhatsApp *
                      </label>
                      <input
                        id="srv-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+258 84 000 0000"
                        className="font-mono-num mt-1 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                      />
                      {formErrors.phone && (
                        <p className="mt-1 text-xs text-red-600">{formErrors.phone}</p>
                      )}
                    </div>
                  </div>

                  {/* Email + Serviço pretendido */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="srv-email"
                        className="block text-xs font-semibold text-[#0A1628]"
                      >
                        Email *
                      </label>
                      <input
                        id="srv-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nome@dominio.mz"
                        className="mt-1 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                      />
                      {formErrors.email && (
                        <p className="mt-1 text-xs text-red-600">{formErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="srv-service"
                        className="block text-xs font-semibold text-[#0A1628]"
                      >
                        Serviço pretendido *
                      </label>
                      <select
                        id="srv-service"
                        value={serviceName}
                        onChange={(e) => setServiceName(e.target.value as ServiceName)}
                        className="mt-1 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm font-medium text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                      >
                        <optgroup label="Serviços para Empresas">
                          {ENTERPRISE_IT_SERVICES.map((item) => (
                            <option key={item.id} value={item.name}>
                              {item.name}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Serviços para Indivíduos">
                          {INDIVIDUAL_IT_SERVICES.map((item) => (
                            <option key={item.id} value={item.name}>
                              {item.name}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>
                  </div>

                  {/* Marca e modelo do equipamento + Localização */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="srv-equipment"
                        className="block text-xs font-semibold text-[#0A1628]"
                      >
                        Marca e modelo do equipamento (quando aplicável)
                      </label>
                      <input
                        id="srv-equipment"
                        type="text"
                        value={equipmentModel}
                        onChange={(e) => setEquipmentModel(e.target.value)}
                        placeholder="Ex.: HP ProBook 450 G9 / Impressora Epson L3250"
                        className="mt-1 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="srv-location"
                        className="flex items-center gap-1 text-xs font-semibold text-[#0A1628]"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[#87631B]" />
                        Localização *
                      </label>
                      <input
                        id="srv-location"
                        type="text"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Ex.: Maputo — Polana / Escritório Central"
                        className="mt-1 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                      />
                      {formErrors.location && (
                        <p className="mt-1 text-xs text-red-600">{formErrors.location}</p>
                      )}
                    </div>
                  </div>

                  {/* Descrição do problema */}
                  <div>
                    <label
                      htmlFor="srv-problem"
                      className="block text-xs font-semibold text-[#0A1628]"
                    >
                      Descrição do problema ou necessidade *
                    </label>
                    <textarea
                      id="srv-problem"
                      rows={3}
                      required
                      value={problemDescription}
                      onChange={(e) => setProblemDescription(e.target.value)}
                      placeholder="Descreva os sintomas, quantidade de equipamentos, urgência ou objectivos do serviço..."
                      className="mt-1 w-full resize-none rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                    />
                    {formErrors.problemDescription && (
                      <p className="mt-1 text-xs text-red-600">
                        {formErrors.problemDescription}
                      </p>
                    )}
                  </div>

                  {/* Data preferencial + Anexos */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="srv-date"
                        className="flex items-center gap-1 text-xs font-semibold text-[#0A1628]"
                      >
                        <Calendar className="h-3.5 w-3.5 text-[#87631B]" />
                        Data preferencial para atendimento
                      </label>
                      <input
                        id="srv-date"
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="font-mono-num mt-1 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="srv-attachments"
                        className="flex items-center gap-1 text-xs font-semibold text-[#0A1628]"
                      >
                        <Paperclip className="h-3.5 w-3.5 text-[#87631B]" />
                        Anexar fotografias ou documentos (até 3)
                      </label>
                      <label
                        htmlFor="srv-attachments"
                        className="mt-1 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-[#CBD5E1] bg-[#F6F8FB] px-3 text-xs font-semibold text-[#0A1628] transition-colors hover:border-[#0A1628] hover:bg-slate-100"
                      >
                        <Upload className="h-3.5 w-3.5 text-[#87631B]" />
                        {attachingFiles
                          ? 'A preparar ficheiros...'
                          : attachments.length >= 3
                            ? 'Limite de 3 anexos atingido'
                            : 'Seleccionar fotos ou PDF/DOC'}
                      </label>
                      <input
                        id="srv-attachments"
                        type="file"
                        multiple
                        disabled={attachments.length >= 3 || attachingFiles}
                        accept="image/*,.pdf,.doc,.docx,.txt,.csv"
                        onChange={(e) => void handleAttachmentChange(e)}
                        className="sr-only"
                      />
                    </div>
                  </div>

                  {attachments.length > 0 && (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {attachments.map((att, idx) => (
                        <div
                          key={`${att.name}-${idx}`}
                          className="relative flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-2.5"
                        >
                          {att.previewDataUrl && att.mimeType.startsWith('image/') ? (
                            <img
                              src={att.previewDataUrl}
                              alt={att.name}
                              className="h-10 w-10 shrink-0 rounded object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-white text-[#87631B]">
                              <FileText className="h-5 w-5" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-[#0A1628]">
                              {att.name}
                            </p>
                            <p className="text-[10px] text-slate-500">{att.sizeLabel}</p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Remover ${att.name}`}
                            onClick={() =>
                              setAttachments((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {submitError && (
                    <p className="flex items-center gap-1.5 text-xs font-medium text-red-700">
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {submitError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="inline-flex min-h-[42px] items-center rounded-md border border-[#CBD5E1] px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-[#F6F8FB] cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#C29A42] px-6 py-2 text-sm font-bold text-[#060E1A] transition-colors hover:bg-[#D4B05C] cursor-pointer disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      {submitting ? 'A registar pedido...' : 'Enviar Solicitação de Serviço'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
