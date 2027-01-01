import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Cloud,
  Cpu,
  Headphones,
  Layers,
  Lightbulb,
  Lock,
  Mail,
  MessageCircle,
  Network,
  Play,
  Search,
  Send,
  Server,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl, IMAGES, SITE_CONFIG } from '../data/siteData';
import {
  CONSULTING_TYPES,
  normalizeTicketCode,
  submitConsultancyRequest,
  trackConsultancyTicket,
  type ConsultancyStatusRecord,
  type ConsultingType,
  type ConsultingUrgency,
} from '../lib/consultancyService';
import type { PageId } from '../routes';
import { AdminEmployeeRegistryPanel } from './AdminEmployeeRegistryPanel';
import { ConsultancyAdminPanel } from './ConsultancyAdminPanel';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';
import { getIntlLocale } from '../i18n/locales';

type ConsultancyTab = 'solicitar' | 'acompanhar' | 'admin';

interface ConsultancyServiceCard {
  number: string;
  title: ConsultingType;
  summary: string;
  promptPlaceholder: string;
  responsePromise: string;
  examples: string[];
  icon: typeof Lightbulb;
}

const CONSULTING_SERVICE_CARDS: ConsultancyServiceCard[] = [
  {
    number: '01',
    title: 'Consultoria estratégica de TI',
    summary:
      'Alinhamento tecnológico, planeamento de investimentos, arquitectura empresarial e roteiro de crescimento digital.',
    promptPlaceholder:
      'Ex.: Queremos planear a modernização tecnológica da empresa para os próximos 12 meses e definir prioridades de investimento...',
    responsePromise:
      'A nossa equipa analisa o seu cenário e responde com um parecer estratégico, prioridades e plano de acção.',
    examples: [
      'Plano director de tecnologia e orçamento anual de TI',
      'Avaliação de ferramentas e redução de custos operacionais',
      'Apoio técnico em decisões executivas ou concursos',
    ],
    icon: TrendingUp,
  },
  {
    number: '02',
    title: 'Consultoria em redes e infraestruturas',
    summary:
      'Projecto, reestruturação e optimização de redes cabladas, Wi-Fi corporativo, switching, routing e continuidade de ligação.',
    promptPlaceholder:
      'Ex.: Temos lentidão na rede do escritório com 25 postos de trabalho e precisamos melhorar a cobertura Wi-Fi e cabeamento...',
    responsePromise:
      'Respondemos com levantamento técnico recomendado, topologia de rede e proposta de equipamentos.',
    examples: [
      'Projecto de rede estruturada e bastidores para escritórios',
      'Segmentação VLAN, VPN entre filiais e Wi-Fi de alta densidade',
      'Diagnóstico de falhas de ligação e redundância de internet',
    ],
    icon: Network,
  },
  {
    number: '03',
    title: 'Segurança informática e cibersegurança',
    summary:
      'Protecção de dados, políticas de acesso, firewalls, prevenção contra ameaças, backups seguros e planos de recuperação.',
    promptPlaceholder:
      'Ex.: Precisamos proteger os dados financeiros da empresa contra acessos indevidos e implementar backups automáticos seguros...',
    responsePromise:
      'Avaliamos os riscos actuais e respondemos com medidas de protecção, firewall, acessos e estratégia de cópias de segurança.',
    examples: [
      'Implementação de firewall e acesso remoto seguro (VPN)',
      'Política de backups 3-2-1 contra ransomware e falhas',
      'Controlo de permissões, antivírus corporativo e boas práticas',
    ],
    icon: ShieldCheck,
  },
  {
    number: '04',
    title: 'Cloud Computing',
    summary:
      'Migração gradual para a nuvem, Microsoft 365, servidores virtuais, armazenamento remoto e redução de custos operacionais.',
    promptPlaceholder:
      'Ex.: Pretendemos migrar o e-mail corporativo e ficheiros partilhados para a nuvem para acesso seguro fora do escritório...',
    responsePromise:
      'Respondemos com o modelo cloud mais adequado ao seu volume de dados, equipa e orçamento mensal.',
    examples: [
      'Configuração de Microsoft 365 ou Google Workspace empresarial',
      'Servidores virtuais na cloud e armazenamento colaborativo',
      'Migração faseada sem paragem das equipas',
    ],
    icon: Cloud,
  },
  {
    number: '05',
    title: 'Instalação e configuração de servidores',
    summary:
      'Implementação de servidores locais ou híbridos, Active Directory, virtualização, partilha segura e monitorização.',
    promptPlaceholder:
      'Ex.: Necessitamos instalar um servidor central para autenticação de utilizadores, pastas partilhadas e software de gestão...',
    responsePromise:
      'Respondemos com especificação do servidor, configuração recomendada, cronograma de instalação e suporte.',
    examples: [
      'Servidores Windows Server / Linux e Active Directory',
      'Virtualização de múltiplos serviços num único servidor físico',
      'Armazenamento NAS, permissões por departamento e monitorização',
    ],
    icon: Server,
  },
  {
    number: '06',
    title: 'Desenvolvimento de sistemas e aplicações',
    summary:
      'Especificação e criação de portais institucionais, sistemas internos à medida, dashboards e integrações empresariais.',
    promptPlaceholder:
      'Ex.: Queremos desenvolver um portal web interno para controlar processos, pedidos de clientes e emitir relatórios...',
    responsePromise:
      'Respondemos com arquitectura proposta, fases de entrega, prazos estimados e orçamento detalhado.',
    examples: [
      'Plataformas web de gestão institucional e painéis de controlo',
      'Portais públicos, sistemas escolares e comércio electrónico',
      'Automatização de fluxos entre departamentos',
    ],
    icon: Layers,
  },
  {
    number: '07',
    title: 'Consultoria em hardware e software',
    summary:
      'Apoio imparcial na selecção de computadores, estações de trabalho, licenciamento e aquisição para concursos e equipas.',
    promptPlaceholder:
      'Ex.: Vamos adquirir 15 portáteis e licenças de escritório e queremos recomendação técnica do melhor equipamento pelo orçamento...',
    responsePromise:
      'Respondemos com especificações técnicas ideais, comparativo de modelos e cotação de fornecimento HD Computer.',
    examples: [
      'Selecção de portáteis, desktops à medida e monitores por função',
      'Dimensionamento de servidores, UPS e impressoras empresariais',
      'Regularização e optimização de licenças de software',
    ],
    icon: Cpu,
  },
  {
    number: '08',
    title: 'Auditoria informática',
    summary:
      'Levantamento completo de parques TI, inventário técnico, identificação de vulnerabilidades, gargalos e relatório executivo.',
    promptPlaceholder:
      'Ex.: Queremos um diagnóstico independente do estado actual dos nossos computadores, rede, licenças e riscos de segurança...',
    responsePromise:
      'Agendamos a inspecção e respondemos com metodologia de auditoria, lista de verificações e prazos do relatório.',
    examples: [
      'Inventário completo de hardware, rede e software instalado',
      'Identificação de pontos críticos de falha ou lentidão',
      'Relatório técnico executivo com plano de correcções prioritárias',
    ],
    icon: ClipboardCheck,
  },
  {
    number: '09',
    title: 'Transformação digital',
    summary:
      'Digitalização de fluxos em papel, automação de processos administrativos e adopção de ferramentas colaborativas modernas.',
    promptPlaceholder:
      'Ex.: Ainda fazemos registos, aprovações e arquivo em papel e queremos passar esses processos para um formato digital simples...',
    responsePromise:
      'Respondemos com mapa de digitalização por etapas, ferramentas recomendadas e acompanhamento da equipa.',
    examples: [
      'Substituição de formulários e arquivos físicos por fluxos digitais',
      'Integração de comunicação interna, aprovações e atendimento online',
      'Capacitação prática dos colaboradores na transição digital',
    ],
    icon: Lightbulb,
  },
  {
    number: '10',
    title: 'Assistência e suporte técnico',
    summary:
      'Acompanhamento técnico contínuo ou por chamada, manutenção preventiva, suporte a utilizadores e resolução rápida de incidentes.',
    promptPlaceholder:
      'Ex.: Precisamos de assistência técnica contínua para os computadores e impressoras do nosso escritório ou suporte para uma avaria...',
    responsePromise:
      'Respondemos com plano de atendimento presencial/remoto, tempos de resposta ou agendamento imediato.',
    examples: [
      'Contratos mensais de manutenção preventiva e suporte técnico',
      'Atendimento remoto imediato ou visita técnica no local',
      'Manutenção de computadores e resolução de avarias críticas',
    ],
    icon: Headphones,
  },
];

const STATUS_TIMELINE = ['Recebido', 'Em análise', 'Em curso', 'Concluído'] as const;

interface ConsultancyPageProps {
  initialTab?: ConsultancyTab;
  onNavigate: (page: PageId, serviceTitle?: string) => void;
}

export function ConsultancyPage({
  initialTab = 'solicitar',
  onNavigate,
}: ConsultancyPageProps) {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<ConsultancyTab>(initialTab);
  const [adminSection, setAdminSection] = useState<'consultoria' | 'funcionarios' | 'executar'>(
    'funcionarios'
  );
  const [activeCategoryModal, setActiveCategoryModal] =
    useState<ConsultancyServiceCard | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!activeCategoryModal) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveCategoryModal(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [activeCategoryModal]);

  // Submission Form State
  const [clientName, setClientName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [consultingType, setConsultingType] = useState<ConsultingType>(CONSULTING_TYPES[0]);
  const [urgency, setUrgency] = useState<ConsultingUrgency>('Normal');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [acceptedContact, setAcceptedContact] = useState(true);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<{
    ticketCode: string;
    clientName: string;
    email: string;
    phone: string;
    consultingType: ConsultingType;
    urgency: ConsultingUrgency;
    preferredDate: string;
    notes: string;
  } | null>(null);
  const [copiedTicket, setCopiedTicket] = useState(false);

  // Tracker State
  const [trackInput, setTrackInput] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackedResult, setTrackedResult] = useState<ConsultancyStatusRecord | null>(null);
  const [trackingNotFound, setTrackingNotFound] = useState(false);

  const handleSelectServiceFromGrid = (service: ConsultancyServiceCard) => {
    setConsultingType(service.title);
    setSubmittedTicket(null);
    setSubmitError('');
    setFormErrors({});
    setActiveCategoryModal(service);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (clientName.trim().length < 2) {
      errors.clientName = 'Indique o seu nome completo.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Indique um endereço de e-mail válido.';
    }
    if (!/^[+\d\s()-]{7,}$/.test(phone.trim())) {
      errors.phone = 'Indique um número de telefone válido.';
    }
    if (notes.trim().length < 10) {
      errors.notes = 'Descreva brevemente a necessidade (mínimo 10 caracteres).';
    }
    if (!acceptedContact) {
      errors.acceptedContact =
        'Confirme que aceita ser contactado pela equipa HD Computer.';
    }
    return errors;
  };

  const handleSubmitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError('');
    const errors = validateForm();
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const ticketCode = await submitConsultancyRequest({
        clientName,
        company,
        email,
        phone,
        consultingType,
        urgency,
        preferredDate,
        notes,
        acceptedContact,
      });
      setSubmittedTicket({
        ticketCode,
        clientName: clientName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        consultingType,
        urgency,
        preferredDate,
        notes: notes.trim(),
      });
      setTrackInput(ticketCode);
    } catch {
      setSubmitError(
        'Não foi possível registar o pedido na base de dados neste momento. Tente novamente ou contacte por WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackTicket = async (codeOverride?: string) => {
    const raw = codeOverride ?? trackInput;
    const clean = normalizeTicketCode(raw);
    if (!clean) return;
    setTrackInput(clean);
    setTrackingLoading(true);
    setTrackingNotFound(false);
    try {
      const record = await trackConsultancyTicket(clean);
      if (record) {
        setTrackedResult(record);
      } else {
        setTrackedResult(null);
        setTrackingNotFound(true);
      }
    } catch {
      setTrackedResult(null);
      setTrackingNotFound(true);
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleCopyTicketCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedTicket(true);
      setTimeout(() => setCopiedTicket(false), 2200);
    } catch {
      setCopiedTicket(false);
    }
  };

  return (
    <div>
      {/* Top Sub-Navigation Bar for Consulting Portal */}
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
            <span className="font-semibold text-[#0A1628]">Consultoria Informática</span>
          </div>

          <div
            role="tablist"
            aria-label="Modos do sistema de consultoria"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'solicitar'}
              onClick={() => setActiveTab('solicitar')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'solicitar'
                  ? 'bg-[#0A1628] text-white'
                  : 'text-slate-600 hover:bg-[#F6F8FB] hover:text-[#0A1628]'
              }`}
            >
              Solicitar Consultoria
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
              Painel Administrativo
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'solicitar' && (
        <>
          <div className="rgb-divider" aria-hidden="true" />
          {/* Hero + Embedded Request Card (Navy & Gold Identity) */}
          <section className="relative overflow-hidden bg-[#081221] text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25"
            >
              <SafeImage
                src={IMAGES.hero}
                alt="Consultoria informática em ambiente executivo"
                fallbackTitle="HD Computer"
                loading="eager"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#060E1A] via-[#081221]/90 to-[#081221]/75" />
            </div>

            {/* Subtle golden curved accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 top-0 h-full w-72 bg-gradient-to-b from-[#C29A42]/20 via-[#C29A42]/10 to-transparent blur-2xl"
            />

            <div className="relative w-full px-2 py-3 sm:px-3 sm:py-4">
              <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-12 lg:gap-4">
                {/* Left Proposition */}
                <div className="lg:col-span-6 lg:pt-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold tracking-wide text-[#E7C980]">
                      Consultoria Informática · {SITE_CONFIG.brandName}
                    </span>
                    <span className="h-px w-16 bg-[#C29A42]/70" aria-hidden="true" />
                  </div>

                  <h1
                    className="font-display mt-5 font-semibold leading-[1.08] tracking-tight text-white"
                    style={{ fontSize: 'clamp(2.2rem, 4vw, 3.6rem)', textWrap: 'balance' }}
                  >
                    Soluções de TI{' '}
                    <span className="text-[#E7C980]">para o seu negócio</span>
                  </h1>

                  <p className="mt-5 max-w-xl text-base leading-[1.7] text-slate-200">
                    Ajudamos a sua empresa a tirar o máximo proveito da tecnologia, com
                    consultoria especializada, soluções inovadoras e suporte contínuo.
                  </p>

                  {/* 4 Gold Highlight Icons (from reference) */}
                  <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                      { icon: Lightbulb, label: 'Estratégia Tecnológica' },
                      { icon: Wrench, label: 'Implementação de Soluções' },
                      { icon: Headphones, label: 'Suporte Especializado' },
                      { icon: TrendingUp, label: 'Inovação Contínua' },
                    ].map((feat) => {
                      const IconComp = feat.icon;
                      return (
                        <div key={feat.label} className="flex items-start gap-2.5">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#C29A42]/40 bg-[#0A1628]/80 text-[#E7C980]">
                            <IconComp className="h-4 w-4" aria-hidden="true" />
                          </div>
                          <span className="text-xs font-medium leading-snug text-slate-100">
                            {feat.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Quick link to tracker & admin */}
                  <div className="mt-9 flex flex-wrap items-center gap-4 border-t border-white/10 pt-6 text-xs text-slate-300">
                    <span>Já submeteu uma solicitação?</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('acompanhar')}
                      className="inline-flex items-center gap-1 font-semibold text-[#E7C980] underline underline-offset-4 hover:text-white cursor-pointer"
                    >
                      Acompanhar estado pelo código
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Right Card: Submission Form */}
                <div
                  ref={formRef}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-6 text-[#0A1628] shadow-2xl sm:p-7 lg:col-span-6"
                >
                  {submittedTicket ? (
                    <div className="space-y-5 py-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-emerald-700">
                            Pedido registado na base de dados
                          </p>
                          <h2 className="font-display text-xl font-semibold text-[#0A1628]">
                            Solicitação recebida com sucesso
                          </h2>
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#C29A42]/50 bg-[#F6F8FB] p-4">
                        <p className="text-xs font-medium text-slate-500">
                          Número único do seu pedido
                        </p>
                        <div className="mt-1 flex items-center justify-between gap-3">
                          <span className="font-mono-num text-xl font-bold text-[#0A1628]">
                            {submittedTicket.ticketCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleCopyTicketCode(submittedTicket.ticketCode)}
                            className="rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0A1628] hover:bg-slate-50 cursor-pointer"
                          >
                            {copiedTicket ? 'Copiado' : 'Copiar código'}
                          </button>
                        </div>
                        <p className="mt-2 text-xs text-slate-600">
                          Área: <strong>{submittedTicket.consultingType}</strong> · Prioridade:{' '}
                          <strong>{submittedTicket.urgency}</strong>
                        </p>
                      </div>

                      <p className="text-xs leading-relaxed text-slate-600">
                        Guarde este código para acompanhar o estado em tempo real. Pode também
                        enviar a cópia de confirmação por e-mail ou notificar de imediato a
                        equipa administrativa da {SITE_CONFIG.brandName}:
                      </p>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('acompanhar');
                            void handleTrackTicket(submittedTicket.ticketCode);
                          }}
                          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#0A1628] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1C3356] cursor-pointer"
                        >
                          <Search className="h-3.5 w-3.5 text-[#E7C980]" />
                          Acompanhar este pedido
                        </button>

                        <a
                          href={buildWhatsAppUrl(
                            `Olá equipa ${SITE_CONFIG.brandName}! Submeti o pedido de consultoria ${submittedTicket.ticketCode}.\nCliente: ${submittedTicket.clientName}\nÁrea: ${submittedTicket.consultingType}\nPrioridade: ${submittedTicket.urgency}\nDescrição: ${submittedTicket.notes}`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#C29A42] px-4 py-2 text-xs font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Notificar equipa (WhatsApp)
                        </a>

                        <a
                          href={`mailto:${submittedTicket.email}?cc=${encodeURIComponent(
                            SITE_CONFIG.email
                          )}&subject=${encodeURIComponent(
                            `Confirmação de Pedido ${submittedTicket.ticketCode} — ${SITE_CONFIG.brandName}`
                          )}&body=${encodeURIComponent(
                            `Caro(a) ${submittedTicket.clientName},\n\nConfirmamos a recepção do seu pedido de consultoria informática na ${SITE_CONFIG.brandName}.\n\nCódigo de acompanhamento: ${submittedTicket.ticketCode}\nServiço: ${submittedTicket.consultingType}\nPrioridade: ${submittedTicket.urgency}\nData preferencial: ${submittedTicket.preferredDate || 'A combinar'}\n\nResumo:\n${submittedTicket.notes}\n\nEquipa ${SITE_CONFIG.brandName}`
                          )}`}
                          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0A1628] hover:bg-[#F6F8FB] sm:col-span-2"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#87631B]" />
                          Enviar confirmação por E-mail (Cliente &amp; Equipa)
                        </a>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedTicket(null);
                          setNotes('');
                          setPreferredDate('');
                        }}
                        className="text-xs font-medium text-slate-500 underline underline-offset-4 hover:text-[#0A1628] cursor-pointer"
                      >
                        Submeter outro pedido de consultoria
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitOrder} noValidate className="space-y-4">
                      <div className="border-b border-[#E2E8F0] pb-3.5">
                        <div className="flex items-center gap-2">
                          <Send className="h-4 w-4 text-[#C29A42]" aria-hidden="true" />
                          <h2 className="font-display text-xl font-semibold text-[#0A1628]">
                            Submeta o seu pedido de consultoria
                          </h2>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          Preencha os dados abaixo para solicitar os nossos serviços.
                        </p>
                      </div>

                      {/* Dados do cliente */}
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="consult-name"
                            className="block text-xs font-semibold text-[#0A1628]"
                          >
                            Nome Completo *
                          </label>
                          <input
                            id="consult-name"
                            type="text"
                            value={clientName}
                            onChange={(e) => {
                              setClientName(e.target.value);
                              if (formErrors.clientName) {
                                setFormErrors((p) => ({ ...p, clientName: '' }));
                              }
                            }}
                            placeholder="Ex.: João Silva"
                            className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none"
                          />
                          {formErrors.clientName && (
                            <p className="mt-1 text-[11px] font-medium text-red-700">
                              {formErrors.clientName}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="consult-company"
                            className="block text-xs font-semibold text-[#0A1628]"
                          >
                            Empresa / Organização
                          </label>
                          <input
                            id="consult-company"
                            type="text"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            placeholder="Ex.: Empresa Lda."
                            className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="consult-email"
                            className="block text-xs font-semibold text-[#0A1628]"
                          >
                            Email *
                          </label>
                          <input
                            id="consult-email"
                            type="email"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (formErrors.email) setFormErrors((p) => ({ ...p, email: '' }));
                            }}
                            placeholder="exemplo@dominio.mz"
                            className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none"
                          />
                          {formErrors.email && (
                            <p className="mt-1 text-[11px] font-medium text-red-700">
                              {formErrors.email}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="consult-phone"
                            className="block text-xs font-semibold text-[#0A1628]"
                          >
                            Telefone / WhatsApp *
                          </label>
                          <input
                            id="consult-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              if (formErrors.phone) setFormErrors((p) => ({ ...p, phone: '' }));
                            }}
                            placeholder="+258 84 000 0000"
                            className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none"
                          />
                          {formErrors.phone && (
                            <p className="mt-1 text-[11px] font-medium text-red-700">
                              {formErrors.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Detalhes da consultoria */}
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-12">
                        <div className="sm:col-span-6">
                          <label
                            htmlFor="consult-type"
                            className="block text-xs font-semibold text-[#0A1628]"
                          >
                            Tipo de Consultoria *
                          </label>
                          <select
                            id="consult-type"
                            value={consultingType}
                            onChange={(e) =>
                              setConsultingType(e.target.value as ConsultingType)
                            }
                            className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                          >
                            {CONSULTING_TYPES.map((typeOption) => (
                              <option key={typeOption} value={typeOption}>
                                {typeOption}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-3">
                          <label
                            htmlFor="consult-urgency"
                            className="block text-xs font-semibold text-[#0A1628]"
                          >
                            Prioridade
                          </label>
                          <select
                            id="consult-urgency"
                            value={urgency}
                            onChange={(e) =>
                              setUrgency(e.target.value as ConsultingUrgency)
                            }
                            className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                          >
                            <option value="Normal">Normal</option>
                            <option value="Alta">Alta</option>
                            <option value="Urgente">Urgente</option>
                          </select>
                        </div>

                        <div className="sm:col-span-3">
                          <label
                            htmlFor="consult-date"
                            className="block text-xs font-semibold text-[#0A1628]"
                          >
                            Data preferencial
                          </label>
                          <input
                            id="consult-date"
                            type="date"
                            value={preferredDate}
                            onChange={(e) => setPreferredDate(e.target.value)}
                            className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2 text-xs text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="consult-notes"
                          className="block text-xs font-semibold text-[#0A1628]"
                        >
                          Informações adicionais / Descrição do pedido *
                        </label>
                        <textarea
                          id="consult-notes"
                          rows={3}
                          value={notes}
                          onChange={(e) => {
                            setNotes(e.target.value);
                            if (formErrors.notes) setFormErrors((p) => ({ ...p, notes: '' }));
                          }}
                          placeholder="Descreva em detalhe a necessidade técnica, número de utilizadores ou objectivo..."
                          className="mt-1 w-full resize-none rounded-md border border-[#CBD5E1] px-3 py-2 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none"
                        />
                        {formErrors.notes && (
                          <p className="mt-1 text-[11px] font-medium text-red-700">
                            {formErrors.notes}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={acceptedContact}
                            onChange={(e) => {
                              setAcceptedContact(e.target.checked);
                              if (formErrors.acceptedContact) {
                                setFormErrors((p) => ({ ...p, acceptedContact: '' }));
                              }
                            }}
                            className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#0A1628] focus:ring-[#C29A42]"
                          />
                          <span>
                            Aceito ser contactado pela equipa{' '}
                            <strong className="text-[#0A1628]">
                              {SITE_CONFIG.brandName}
                            </strong>{' '}
                            para análise e resposta ao meu pedido.
                          </span>
                        </label>
                        {formErrors.acceptedContact && (
                          <p className="mt-1 text-[11px] font-medium text-red-700">
                            {formErrors.acceptedContact}
                          </p>
                        )}
                      </div>

                      {submitError && (
                        <p className="flex items-center gap-1.5 text-xs font-medium text-red-700">
                          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          {submitError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#C29A42] px-5 py-2.5 text-sm font-bold text-[#060E1A] transition-colors hover:bg-[#D4B05C] cursor-pointer disabled:opacity-60"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        {submitting ? 'A registar pedido...' : 'Enviar Pedido'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>

          <div className="rgb-divider" aria-hidden="true" />

          {/* All 10 Consulting Services Section */}
          <section className="bg-[#F6F8FB] py-3 sm:py-4">
            <div className="w-full px-2 sm:px-3">
              <ScrollReveal className="mx-auto max-w-3xl text-center">
                <div className="flex items-center justify-center gap-4">
                  <span className="h-px w-10 bg-[#C29A42]" aria-hidden="true" />
                  <span className="text-xs font-semibold tracking-wide text-[#87631B]">
                    10 Áreas Especializadas
                  </span>
                  <span className="h-px w-10 bg-[#C29A42]" aria-hidden="true" />
                </div>
                <h2 className="font-display mt-3 text-3xl font-semibold text-[#0A1628] sm:text-4xl">
                  Os Nossos Serviços de{' '}
                  <span className="text-[#87631B]">Consultoria TI</span>
                </h2>
                <p className="mt-3 text-sm text-slate-600 sm:text-base">
                  Clique em qualquer categoria abaixo para dizer o que precisa e receber a resposta
                  da nossa equipa técnica.
                </p>
              </ScrollReveal>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {CONSULTING_SERVICE_CARDS.map((service, idx) => {
                  const IconComp = service.icon;
                  return (
                    <ScrollReveal key={service.number} delayMs={(idx % 3) * 50}>
                      <button
                        type="button"
                        onClick={() => handleSelectServiceFromGrid(service)}
                        className="group flex h-full w-full flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-6 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C29A42] hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C29A42]"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0A1628] text-[#E7C980]">
                              <IconComp className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <span className="font-mono-num text-xs font-semibold text-slate-400">
                              {service.number}
                            </span>
                          </div>

                          <h3 className="font-display mt-5 text-lg font-semibold text-[#0A1628] transition-colors group-hover:text-[#87631B]">
                            {service.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            {service.summary}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#87631B] transition-colors group-hover:text-[#0A1628]">
                            Dizer o que precisa e receber resposta
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                          </span>
                        </div>
                      </button>
                    </ScrollReveal>
                  );
                })}
              </div>

              {/* Navy Guarantees Strip (matching uploaded mockup bottom bar) */}
              <ScrollReveal className="mt-3 flex flex-col justify-between gap-3 rounded-2xl bg-[#0A1628] px-3 py-3 text-white lg:flex-row lg:items-center lg:px-4">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                  {[
                    {
                      icon: CheckCircle2,
                      title: 'Soluções Personalizadas',
                      sub: 'Adaptadas às suas necessidades',
                    },
                    {
                      icon: Users,
                      title: 'Equipa Especializada',
                      sub: 'Profissionais experientes',
                    },
                    {
                      icon: Clock,
                      title: 'Suporte Contínuo',
                      sub: 'Sempre ao seu lado',
                    },
                    {
                      icon: Award,
                      title: 'Qualidade Garantida',
                      sub: 'Resultados que fazem a diferença',
                    },
                  ].map((item) => {
                    const IconComp = item.icon;
                    return (
                      <div key={item.title} className="flex items-start gap-3">
                        <IconComp
                          className="mt-0.5 h-6 w-6 shrink-0 text-[#E7C980]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm font-semibold text-white">{item.title}</p>
                          <p className="text-xs text-slate-300">{item.sub}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <a
                  href={buildWhatsAppUrl(SITE_CONFIG.defaultWhatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-md bg-[#C29A42] px-6 py-2.5 text-sm font-bold text-[#060E1A] transition-colors hover:bg-[#D4B05C]"
                >
                  Fale Connosco
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </ScrollReveal>

              {/* Closing Statement */}
              <div className="mt-3 text-center">
                <div className="flex items-center justify-center gap-4">
                  <span className="h-px w-14 bg-[#C29A42]" aria-hidden="true" />
                  <h2 className="font-display text-2xl font-semibold text-[#0A1628] sm:text-3xl">
                    Transforme a sua ideia em realidade
                  </h2>
                  <span className="h-px w-14 bg-[#C29A42]" aria-hidden="true" />
                </div>
                <p className="mt-2.5 text-sm text-slate-600 sm:text-base">
                  Com a nossa consultoria, a tecnologia trabalha a favor do seu negócio.
                </p>
              </div>
            </div>
          </section>
        </>
      )}

      {activeTab === 'acompanhar' && (
        <>
          <div className="rgb-divider" aria-hidden="true" />
          <section className="bg-white py-3 sm:py-4">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <div className="text-center">
              <p className="text-xs font-semibold text-[#87631B]">
                Estado em Tempo Real · {SITE_CONFIG.brandName}
              </p>
              <h1 className="font-display mt-2 text-3xl font-semibold text-[#0A1628]">
                Acompanhar Pedido de Consultoria
              </h1>
              <p className="mt-2.5 text-sm text-slate-600">
                Introduza o número único gerado aquando da submissão (ex.:{' '}
                <span className="font-mono-num font-semibold text-[#0A1628]">
                  HDC-2026-XXXX
                </span>
                ) para consultar o estado e o parecer da nossa equipa.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleTrackTicket();
              }}
              className="mt-8 flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F6F8FB] p-5 sm:flex-row"
            >
              <input
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="Ex.: HDC-2026-4A9C"
                aria-label="Código único do pedido"
                className="font-mono-num h-11 flex-1 rounded-md border border-[#CBD5E1] bg-white px-4 text-sm uppercase text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none"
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
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5 text-center text-sm text-amber-900">
                Não encontrámos nenhum pedido com o código{' '}
                <strong className="font-mono-num">{trackInput}</strong>. Verifique se
                introduziu o código completo correctamente.
              </div>
            )}

            {trackedResult && (
              <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
                  <div>
                    <p className="font-mono-num text-xs font-semibold text-[#87631B]">
                      {trackedResult.ticketCode}
                    </p>
                    <h2 className="font-display mt-1 text-2xl font-semibold text-[#0A1628]">
                      {trackedResult.consultingType}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Prioridade: {trackedResult.urgency}
                      {trackedResult.preferredDate
                        ? ` · Data preferencial: ${trackedResult.preferredDate}`
                        : ''}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A1628]">
                    <span className="h-2 w-2 rounded-full bg-[#C29A42]" aria-hidden="true" />
                    Estado: {trackedResult.status}
                  </span>
                </div>

                {/* Progress Steps */}
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {STATUS_TIMELINE.map((step, index) => {
                    const currentIdx = STATUS_TIMELINE.indexOf(
                      trackedResult.status as (typeof STATUS_TIMELINE)[number]
                    );
                    const reached =
                      trackedResult.status === 'Arquivado' ||
                      (currentIdx >= 0 && index <= currentIdx);
                    return (
                      <div
                        key={step}
                        className={`rounded-lg border p-3 text-center ${
                          reached
                            ? 'border-[#C29A42] bg-[#C29A42]/10'
                            : 'border-[#E2E8F0] bg-[#F6F8FB]'
                        }`}
                      >
                        <p className="font-mono-num text-[11px] font-semibold text-slate-500">
                          0{index + 1}
                        </p>
                        <p
                          className={`mt-1 text-xs font-semibold ${
                            reached ? 'text-[#0A1628]' : 'text-slate-400'
                          }`}
                        >
                          {step}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-5">
                  <p className="text-xs font-semibold text-[#0A1628]">
                    Parecer / Notas da Equipa {SITE_CONFIG.brandName}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {trackedResult.adminResponse ||
                      'O seu pedido foi recebido e encontra-se na fila de análise técnica. Em breve a nossa equipa actualizará este registo.'}
                  </p>
                  {trackedResult.updatedAt && (
                    <p className="mt-3 text-[11px] text-slate-400">
                      Última actualização: {trackedResult.updatedAt.toLocaleString(getIntlLocale(language))}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
        </>
      )}

      {activeTab === 'admin' && (
        <>
          <div className="rgb-divider" aria-hidden="true" />
          <section className="bg-[#F6F8FB] py-3 sm:py-4">
          <div className="w-full px-2 sm:px-3 space-y-3">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <button
                type="button"
                onClick={() => onNavigate('painel-funcionario')}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#0A2F6E]/20 bg-white p-5 text-left shadow-sm transition hover:border-[#F5B922] hover:shadow-md cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#041838] text-[#F5B922]">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#87631B]">
                      Acesso Operacional
                    </p>
                    <h3 className="text-base font-black text-[#041838]">Painel do Funcionário</h3>
                    <p className="text-xs text-slate-600">
                      Tarefas, assiduidade, férias, clientes, departamento e comunicação interna.
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-[#041838]" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('painel-director')}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#F5B922]/60 bg-gradient-to-r from-[#041838] to-[#07265B] p-5 text-left text-white shadow-md transition hover:brightness-110 cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5B922] text-[#041838]">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#F5B922]">
                      Acesso Executivo
                    </p>
                    <h3 className="text-base font-black text-white">Painel do Director</h3>
                    <p className="text-xs text-slate-200/90">
                      Gestão global de RH, finanças, stock, vendas, projectos, relatórios e segurança.
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-[#F5B922]" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-3 shadow-xs">
              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Opções do Administrador">
                <button
                  type="button"
                  role="tab"
                  aria-selected={adminSection === 'funcionarios'}
                  onClick={() => setAdminSection('funcionarios')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                    adminSection === 'funcionarios'
                      ? 'bg-[#0A1628] text-[#F5B922] shadow-sm'
                      : 'text-slate-600 hover:bg-[#F6F8FB] hover:text-[#0A1628]'
                  }`}
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  Registar Funcionário
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={adminSection === 'executar'}
                  onClick={() => setAdminSection('executar')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                    adminSection === 'executar'
                      ? 'bg-[#0A1628] text-[#F5B922] shadow-sm'
                      : 'text-slate-600 hover:bg-[#F6F8FB] hover:text-[#0A1628]'
                  }`}
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Executar Funções (Perfil Admin)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={adminSection === 'consultoria'}
                  onClick={() => setAdminSection('consultoria')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                    adminSection === 'consultoria'
                      ? 'bg-[#0A1628] text-[#F5B922] shadow-sm'
                      : 'text-slate-600 hover:bg-[#F6F8FB] hover:text-[#0A1628]'
                  }`}
                >
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                  Pedidos de Consultoria TI
                </button>
              </div>
              <span className="px-2 text-xs font-medium text-slate-500">
                Área Administrativa · Acesso total do administrador
              </span>
            </div>

            {adminSection === 'consultoria' ? (
              <ConsultancyAdminPanel />
            ) : (
              <AdminEmployeeRegistryPanel
                initialSection={adminSection}
                onNavigate={onNavigate}
                onOpenConsultancyAdmin={() => setAdminSection('consultoria')}
              />
            )}
          </div>
        </section>
        </>
      )}

      {/* Interactive Category Request & Response Dialog */}
      {activeCategoryModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="category-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1A]/75 p-4 backdrop-blur-xs"
          onClick={() => setActiveCategoryModal(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E2E8F0] bg-[#0A1628] px-6 py-4 text-white">
              <div className="min-w-0 pr-4">
                <p className="text-xs font-semibold text-[#E7C980]">
                  Categoria {activeCategoryModal.number} · {SITE_CONFIG.brandName}
                </p>
                <h3
                  id="category-modal-title"
                  className="font-display truncate text-lg font-semibold sm:text-xl"
                >
                  {activeCategoryModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveCategoryModal(null)}
                aria-label="Fechar janela da categoria"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/15 text-white transition-colors hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12">
              {/* Left Info Column: What we respond & examples */}
              <div className="space-y-6 lg:col-span-5">
                <div>
                  <p className="text-xs font-semibold text-[#87631B]">
                    Atendimento Personalizado
                  </p>
                  <h4 className="font-display mt-1 text-xl font-semibold text-[#0A1628]">
                    O cliente diz o que precisa e nós respondemos
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {activeCategoryModal.summary}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-4">
                  <p className="text-xs font-semibold text-[#0A1628]">
                    Como respondemos ao seu pedido:
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {activeCategoryModal.responsePromise}
                  </p>
                  <ol className="mt-3 space-y-2 border-t border-[#E2E8F0] pt-3 text-xs text-slate-700">
                    <li>
                      <span className="font-mono-num font-semibold text-[#87631B]">1.</span>{' '}
                      Descreva ao lado o que pretende nesta área.
                    </li>
                    <li>
                      <span className="font-mono-num font-semibold text-[#87631B]">2.</span>{' '}
                      Receba na hora o número único do seu pedido.
                    </li>
                    <li>
                      <span className="font-mono-num font-semibold text-[#87631B]">3.</span>{' '}
                      A equipa {SITE_CONFIG.brandName} analisa e publica a resposta para acompanhar ou via e-mail/WhatsApp.
                    </li>
                  </ol>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#0A1628]">
                    Exemplos do que pode pedir:
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {activeCategoryModal.examples.map((ex) => (
                      <li
                        key={ex}
                        className="flex items-start gap-2 text-xs leading-relaxed text-slate-600"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A67F2C]"
                          aria-hidden="true"
                        />
                        <span>{ex}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Right Column: Interactive Form / Confirmation */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 lg:col-span-7">
                {submittedTicket ? (
                  <div className="space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                        <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-emerald-700">
                          Pedido registado na base de dados
                        </p>
                        <h4 className="font-display text-xl font-semibold text-[#0A1628]">
                          Recebemos o seu pedido!
                        </h4>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#C29A42]/50 bg-[#F6F8FB] p-4">
                      <p className="text-xs font-medium text-slate-500">
                        Código de acompanhamento da resposta
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-3">
                        <span className="font-mono-num text-xl font-bold text-[#0A1628]">
                          {submittedTicket.ticketCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyTicketCode(submittedTicket.ticketCode)}
                          className="rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0A1628] hover:bg-slate-50 cursor-pointer"
                        >
                          {copiedTicket ? 'Copiado' : 'Copiar'}
                        </button>
                      </div>
                      <p className="mt-2 text-xs text-slate-600">
                        Categoria: <strong>{submittedTicket.consultingType}</strong>
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => {
                          const code = submittedTicket.ticketCode;
                          setActiveCategoryModal(null);
                          setActiveTab('acompanhar');
                          void handleTrackTicket(code);
                        }}
                        className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#0A1628] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1C3356] cursor-pointer"
                      >
                        <Search className="h-3.5 w-3.5 text-[#E7C980]" />
                        Acompanhar resposta
                      </button>

                      <a
                        href={buildWhatsAppUrl(
                          `Olá equipa ${SITE_CONFIG.brandName}! Submeti o pedido ${submittedTicket.ticketCode} em ${submittedTicket.consultingType}.\nCliente: ${submittedTicket.clientName}\nO que preciso: ${submittedTicket.notes}`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#C29A42] px-4 py-2 text-xs font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Avisar no WhatsApp
                      </a>

                      <a
                        href={`mailto:${submittedTicket.email}?cc=${encodeURIComponent(
                          SITE_CONFIG.email
                        )}&subject=${encodeURIComponent(
                          `Pedido ${submittedTicket.ticketCode} — ${submittedTicket.consultingType} | ${SITE_CONFIG.brandName}`
                        )}&body=${encodeURIComponent(
                          `Caro(a) ${submittedTicket.clientName},\n\nConfirmamos a recepção do seu pedido em ${submittedTicket.consultingType}.\nCódigo: ${submittedTicket.ticketCode}\n\nNecessidade descrita:\n${submittedTicket.notes}\n\nA equipa ${SITE_CONFIG.brandName} responderá com brevidade.`
                        )}`}
                        className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0A1628] hover:bg-[#F6F8FB] sm:col-span-2"
                      >
                        <Mail className="h-3.5 w-3.5 text-[#87631B]" />
                        Enviar cópia por E-mail
                      </a>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitOrder} noValidate className="space-y-4">
                    <div>
                      <h4 className="font-display text-lg font-semibold text-[#0A1628]">
                        Diga-nos o que quer nesta categoria
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Categoria seleccionada:{' '}
                        <strong className="text-[#87631B]">
                          {activeCategoryModal.title}
                        </strong>
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="modal-consult-notes"
                        className="block text-xs font-semibold text-[#0A1628]"
                      >
                        O que pretende? (Descreva para podermos responder) *
                      </label>
                      <textarea
                        id="modal-consult-notes"
                        rows={4}
                        value={notes}
                        onChange={(e) => {
                          setNotes(e.target.value);
                          if (formErrors.notes) setFormErrors((p) => ({ ...p, notes: '' }));
                        }}
                        placeholder={activeCategoryModal.promptPlaceholder}
                        className="mt-1 w-full resize-none rounded-md border border-[#CBD5E1] px-3 py-2 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#0A1628] focus:outline-none"
                      />
                      {formErrors.notes && (
                        <p className="mt-1 text-[11px] font-medium text-red-700">
                          {formErrors.notes}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="modal-consult-name"
                          className="block text-xs font-semibold text-[#0A1628]"
                        >
                          Nome Completo *
                        </label>
                        <input
                          id="modal-consult-name"
                          type="text"
                          value={clientName}
                          onChange={(e) => {
                            setClientName(e.target.value);
                            if (formErrors.clientName) {
                              setFormErrors((p) => ({ ...p, clientName: '' }));
                            }
                          }}
                          placeholder="Ex.: João Silva"
                          className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                        />
                        {formErrors.clientName && (
                          <p className="mt-1 text-[11px] font-medium text-red-700">
                            {formErrors.clientName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="modal-consult-company"
                          className="block text-xs font-semibold text-[#0A1628]"
                        >
                          Empresa / Organização
                        </label>
                        <input
                          id="modal-consult-company"
                          type="text"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          placeholder="Ex.: Empresa Lda."
                          className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="modal-consult-email"
                          className="block text-xs font-semibold text-[#0A1628]"
                        >
                          Email *
                        </label>
                        <input
                          id="modal-consult-email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (formErrors.email) setFormErrors((p) => ({ ...p, email: '' }));
                          }}
                          placeholder="exemplo@dominio.mz"
                          className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                        />
                        {formErrors.email && (
                          <p className="mt-1 text-[11px] font-medium text-red-700">
                            {formErrors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="modal-consult-phone"
                          className="block text-xs font-semibold text-[#0A1628]"
                        >
                          Telefone / WhatsApp *
                        </label>
                        <input
                          id="modal-consult-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (formErrors.phone) setFormErrors((p) => ({ ...p, phone: '' }));
                          }}
                          placeholder="+258 84 000 0000"
                          className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                        />
                        {formErrors.phone && (
                          <p className="mt-1 text-[11px] font-medium text-red-700">
                            {formErrors.phone}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="modal-consult-urgency"
                          className="block text-xs font-semibold text-[#0A1628]"
                        >
                          Urgência
                        </label>
                        <select
                          id="modal-consult-urgency"
                          value={urgency}
                          onChange={(e) =>
                            setUrgency(e.target.value as ConsultingUrgency)
                          }
                          className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                        >
                          <option value="Normal">Normal</option>
                          <option value="Alta">Alta</option>
                          <option value="Urgente">Urgente</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="modal-consult-date"
                          className="block text-xs font-semibold text-[#0A1628]"
                        >
                          Data preferencial
                        </label>
                        <input
                          id="modal-consult-date"
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2 text-xs text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
                        />
                      </div>
                    </div>

                    <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={acceptedContact}
                        onChange={(e) => {
                          setAcceptedContact(e.target.checked);
                          if (formErrors.acceptedContact) {
                            setFormErrors((p) => ({ ...p, acceptedContact: '' }));
                          }
                        }}
                        className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#0A1628] focus:ring-[#C29A42]"
                      />
                      <span>
                        Aceito ser contactado pela equipa {SITE_CONFIG.brandName}.
                      </span>
                    </label>
                    {formErrors.acceptedContact && (
                      <p className="text-[11px] font-medium text-red-700">
                        {formErrors.acceptedContact}
                      </p>
                    )}

                    {submitError && (
                      <p className="flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {submitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#C29A42] px-5 py-2.5 text-sm font-bold text-[#060E1A] transition-colors hover:bg-[#D4B05C] cursor-pointer disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      {submitting ? 'A registar pedido...' : 'Enviar pedido para resposta'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
