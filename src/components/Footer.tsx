import { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Handshake,
  Headphones,
  LayoutGrid,
  Mail,
  Map,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl, IMAGES, SITE_CONFIG } from '../data/siteData';
import type { PageId } from '../routes';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

const FOOTER_NAV_LINKS: { id: PageId; label: string }[] = [
  { id: 'inicio', label: 'Início' },
  { id: 'consultoria-ti', label: 'Consultoria TI' },
  { id: 'servicos-informaticos', label: 'Serviços Informáticos' },
  { id: 'projetos-web', label: 'Projetos Web' },
  { id: 'oficina-reparacao', label: 'Oficina & Reparação' },
  { id: 'montagem-pcs', label: 'Montagem de PCs' },
  { id: 'importacao-exportacao', label: 'Importação & Exportação' },
  { id: 'loja', label: 'Loja' },
  { id: 'portfolio', label: 'Portfólio' },
  { id: 'clientes', label: 'Clientes' },
  { id: 'sobre', label: 'Sobre Nós' },
  { id: 'painel-funcionario', label: 'Painel do Funcionário' },
  { id: 'painel-director', label: 'Painel do Director' },
];

const COMMITMENTS = [
  {
    title: 'Qualidade em todos os serviços',
    detail: 'Padrão rigoroso de engenharia, diagnóstico técnico certificado e peças testadas.',
  },
  {
    title: 'Suporte especializado',
    detail: 'Técnicos experientes com atendimento rápido via WhatsApp, remoto ou presencial.',
  },
  {
    title: 'Preços competitivos',
    detail: 'Orçamentos transparentes em Meticais (MZN) sem custos ocultos.',
  },
  {
    title: 'Garantia de satisfação',
    detail: 'Todos os equipamentos e reparações contam com garantia pós-serviço.',
  },
  {
    title: 'Atendimento personalizado',
    detail: 'Soluções desenhadas para as reais necessidades de empresas e particulares.',
  },
];

function MozambiqueFlagIcon() {
  return (
    <svg
      viewBox="0 0 24 16"
      className="h-4 w-6 shrink-0 rounded-[2px] shadow-xs"
      aria-hidden="true"
    >
      <rect width="24" height="16" fill="#007168" />
      <rect y="5" width="24" height="6" fill="#FFFFFF" />
      <rect y="5.7" width="24" height="4.6" fill="#000000" />
      <rect y="11" width="24" height="5" fill="#FCE100" />
      <polygon points="0,0 10.5,8 0,16" fill="#D21034" />
      <polygon
        points="3.6,5.8 4.1,7.3 5.7,7.3 4.4,8.2 4.9,9.7 3.6,8.8 2.3,9.7 2.8,8.2 1.5,7.3 3.1,7.3"
        fill="#FCE100"
      />
    </svg>
  );
}

export function Footer({ onNavigate }: FooterProps) {
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [commitmentModalOpen, setCommitmentModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [activeTrustNotice, setActiveTrustNotice] = useState<string | null>(null);

  const showToast = (message: string) => {
    setActiveTrustNotice(message);
    window.setTimeout(() => {
      setActiveTrustNotice((curr) => (curr === message ? null : curr));
    }, 4500);
  };

  return (
    <>
      <footer className="relative overflow-hidden bg-[#010C26] text-white">
        {/* Background: High-tech Deep Navy + Royal Blue Glow + Circuit Pattern matching image_3396d1b1.png */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 48% 55% at 14% 25%, rgba(0, 114, 255, 0.36), transparent 72%), radial-gradient(ellipse 40% 50% at 88% 18%, rgba(0, 114, 255, 0.28), transparent 70%), linear-gradient(180deg, #031B4B 0%, #021233 38%, #010C24 100%)',
          }}
        />
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="hd-circuit-grid" width="120" height="120" patternUnits="userSpaceOnUse">
              <path
                d="M0 30 H34 L48 44 H84 M20 120 V86 L34 72 V48 M120 74 H92 L78 60 V20 M60 0 V18 L72 30"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="1.2"
              />
              <circle cx="84" cy="44" r="2.5" fill="#38BDF8" />
              <circle cx="34" cy="48" r="2.5" fill="#38BDF8" />
              <circle cx="78" cy="20" r="2.5" fill="#38BDF8" />
              <circle cx="72" cy="30" r="2.5" fill="#38BDF8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hd-circuit-grid)" />
        </svg>

        {/* Top White-to-Gold Curved Wave matching image_3396d1b1.png */}
        <div className="relative z-10 w-full leading-none">
          <svg
            viewBox="0 0 1440 58"
            preserveAspectRatio="none"
            className="block h-8 w-full sm:h-11 lg:h-14"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="hd-footer-gold-arc" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F5B922" />
                <stop offset="32%" stopColor="#FFE169" />
                <stop offset="68%" stopColor="#F5B922" />
                <stop offset="100%" stopColor="#FFD23F" />
              </linearGradient>
            </defs>
            {/* White top cap merging cleanly with page body */}
            <path d="M0,0 L1440,0 L1440,18 Q760,54 0,14 Z" fill="#FFFFFF" />
            {/* Crisp sweeping gold ribbon underneath */}
            <path
              d="M0,12 Q740,56 1440,14 L1440,29 Q740,66 0,22 Z"
              fill="url(#hd-footer-gold-arc)"
            />
          </svg>
        </div>

        {/* Interactive Toast */}
        {activeTrustNotice && (
          <div className="fixed bottom-6 right-6 z-50 flex max-w-md items-center gap-3 rounded-xl border border-[#F5B922] bg-[#041B49] px-4 py-3 text-xs font-medium text-white shadow-2xl">
            <Sparkles className="h-4 w-4 shrink-0 text-[#F5B922]" aria-hidden="true" />
            <span>{activeTrustNotice}</span>
            <button
              type="button"
              onClick={() => setActiveTrustNotice(null)}
              aria-label="Fechar aviso"
              className="ml-auto text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Main 4-Column Footer Body */}
        <div className="relative z-10 w-full px-2 pt-2 pb-3 sm:px-3 lg:px-3 lg:pt-3 lg:pb-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-[1.28fr_auto_1fr_auto_1fr_auto_1.15fr] lg:items-stretch lg:gap-0">
            {/* Column 1: 3D HD Computer Lockup + Summary + Social Icons + "Conectados com você!" */}
            <div className="flex flex-col justify-between lg:pr-8">
              <div>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('inicio');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-label="HD Computer — Voltar ao início"
                  className="group block text-left transition-transform hover:scale-[1.02] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5B922]"
                >
                  <div className="inline-flex items-center justify-center rounded-2xl bg-white px-4 py-2.5 shadow-[0_8px_28px_rgba(56,189,248,0.28)] ring-2 ring-[#F5B922]/75 transition-shadow group-hover:ring-[#FFD43B]">
                    <img
                      src={IMAGES.logo}
                      alt="HD Computer — Tecnologia ao seu alcance"
                      className="h-24 w-auto object-contain sm:h-28"
                    />
                  </div>
                </button>

                <p className="mt-5 max-w-sm text-[13px] leading-relaxed text-slate-200/95">
                  <strong className="font-bold text-white">HD Computer</strong> – Tecnologia ao seu
                  alcance. Consultoria e prestação de serviços informáticos, projetos web, loja de
                  equipamentos, oficina de computadores e importação e exportação.
                </p>
              </div>

              {/* Social Circle Buttons + Vertical Line + "Conectados com você!" */}
              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook HD Computer"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-[#3B93FF] to-[#1458C2] text-white shadow-lg ring-1 ring-white/25 transition-transform hover:scale-110"
                >
                  <span className="font-sans text-lg font-black leading-none">f</span>
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube HD Computer"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-[#FF3B3B] to-[#C40000] text-white shadow-lg ring-1 ring-white/25 transition-transform hover:scale-110"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </a>
                <a
                  href={buildWhatsAppUrl(SITE_CONFIG.defaultWhatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp HD Computer"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-[#4EE887] to-[#189E4A] text-white shadow-lg ring-1 ring-white/25 transition-transform hover:scale-110"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn HD Computer"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-[#2B92E8] to-[#084D91] text-white shadow-lg ring-1 ring-white/25 transition-transform hover:scale-110"
                >
                  <span className="font-sans text-sm font-black leading-none">in</span>
                </a>

                <span className="mx-1.5 h-9 w-px bg-white/40" aria-hidden="true" />

                <button
                  type="button"
                  onClick={() =>
                    showToast(
                      'Estamos sempre conectados com você através do WhatsApp, Facebook, YouTube e LinkedIn!'
                    )
                  }
                  className="group flex flex-col items-start text-left cursor-pointer transition-transform hover:scale-105"
                >
                  <span className="font-sans text-[15px] font-extrabold italic leading-tight text-white group-hover:text-[#FFD43B]">
                    Conectados
                    <br />
                    com você!
                  </span>
                  <span className="mt-0.5 h-[3px] w-20 rounded-full bg-gradient-to-r from-[#F5B922] via-[#FFD43B] to-transparent" />
                </button>
              </div>
            </div>

            {/* Vertical Gold Divider 1 */}
            <div
              aria-hidden="true"
              className="hidden w-px bg-gradient-to-b from-transparent via-[#F5B922]/85 to-[#F5B922]/35 lg:block"
            />

            {/* Column 2: Navegação */}
            <div className="lg:px-7">
              <button
                type="button"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  showToast('Navegação rápida: escolha qualquer secção da HD Computer.');
                }}
                title="Clique para voltar ao topo"
                className="group flex h-11 w-full max-w-[235px] items-center gap-3 rounded-full border border-[#F5B922]/80 bg-gradient-to-r from-[#041E4E] to-[#031336] p-0.5 pr-4 text-left shadow-md transition-all hover:scale-[1.02] hover:border-[#FFD43B] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5B922]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#FFD84D] to-[#F5B922] text-white shadow-sm">
                  <LayoutGrid className="h-5 w-5 fill-white text-white" aria-hidden="true" />
                </span>
                <span className="text-[18px] font-extrabold italic tracking-tight text-white group-hover:text-[#FFD43B]">
                  Navegação
                </span>
              </button>

              <ul className="mt-4 divide-y divide-white/10">
                {FOOTER_NAV_LINKS.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(link.id)}
                      className="group flex w-full items-center gap-2 py-1.5 text-left text-[13.5px] font-semibold text-white/95 transition-colors hover:text-[#FFD43B] cursor-pointer"
                    >
                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-[#F5B922] stroke-[3] transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                      <span>{link.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Vertical Gold Divider 2 */}
            <div
              aria-hidden="true"
              className="hidden w-px bg-gradient-to-b from-transparent via-[#F5B922]/85 to-[#F5B922]/35 lg:block"
            />

            {/* Column 3: Contactos & Localização */}
            <div className="flex flex-col justify-between gap-6 lg:px-7">
              <div>
                <button
                  type="button"
                  onClick={() => setContactModalOpen(true)}
                  title="Clique para abrir todos os contactos diretos"
                  className="group flex h-11 w-full max-w-[235px] items-center gap-3 rounded-full border border-[#F5B922]/80 bg-gradient-to-r from-[#041E4E] to-[#031336] p-0.5 pr-4 text-left shadow-md transition-all hover:scale-[1.02] hover:border-[#FFD43B] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5B922]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#FFD84D] to-[#F5B922] text-white shadow-sm">
                    <Phone className="h-5 w-5 fill-white text-white" aria-hidden="true" />
                  </span>
                  <span className="text-[18px] font-extrabold italic tracking-tight text-white group-hover:text-[#FFD43B]">
                    Contactos
                  </span>
                </button>

                <div className="mt-5 space-y-4 text-[13px]">
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="group flex items-start gap-3 transition-colors hover:text-[#FFD43B]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#FFD84D] to-[#F5B922] text-[#041838] shadow-sm">
                      <Mail className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-white">Email:</p>
                      <p className="break-all font-medium text-slate-200 group-hover:text-[#FFD43B]">
                        {SITE_CONFIG.email}
                      </p>
                    </div>
                  </a>

                  <a
                    href={buildWhatsAppUrl(SITE_CONFIG.defaultWhatsappMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-3 transition-colors hover:text-[#FFD43B]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#FFD84D] to-[#F5B922] text-[#041838] shadow-sm">
                      <Phone className="h-4.5 w-4.5 fill-[#041838]" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold text-white">Telefone / WhatsApp:</p>
                      <p className="font-bold tabular-nums text-white group-hover:text-[#FFD43B]">
                        {SITE_CONFIG.whatsappDisplay}
                      </p>
                    </div>
                  </a>

                  <a
                    href={buildWhatsAppUrl(
                      'Olá! Preciso de Suporte Técnico da HD Computer.',
                      SITE_CONFIG.supportPhoneClean
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-3 transition-colors hover:text-[#FFD43B]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#FFD84D] to-[#F5B922] text-[#041838] shadow-sm">
                      <Headphones className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold text-white">Suporte Técnico:</p>
                      <p className="font-bold tabular-nums text-white group-hover:text-[#FFD43B]">
                        {SITE_CONFIG.supportPhone}
                      </p>
                    </div>
                  </a>
                </div>
              </div>

              {/* Localização */}
              <div>
                <button
                  type="button"
                  onClick={() => setLocationModalOpen(true)}
                  title="Clique para ver endereço e indicações"
                  className="group flex h-11 w-full max-w-[235px] items-center gap-3 rounded-full border border-[#F5B922]/80 bg-gradient-to-r from-[#041E4E] to-[#031336] p-0.5 pr-4 text-left shadow-md transition-all hover:scale-[1.02] hover:border-[#FFD43B] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5B922]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#FFD84D] to-[#F5B922] text-white shadow-sm">
                    <MapPin className="h-5 w-5 fill-white text-[#F5B922]" aria-hidden="true" />
                  </span>
                  <span className="text-[18px] font-extrabold italic tracking-tight text-white group-hover:text-[#FFD43B]">
                    Localização
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setLocationModalOpen(true)}
                  className="mt-4 flex items-start gap-2.5 text-left transition-opacity hover:opacity-85 cursor-pointer"
                >
                  <MapPin className="mt-0.5 h-6 w-6 shrink-0 fill-white text-[#041838]" aria-hidden="true" />
                  <div>
                    <p className="text-[13.5px] font-bold text-white">{SITE_CONFIG.location}</p>
                    <p className="text-[12px] text-slate-200">{SITE_CONFIG.streetAddress}</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setLocationModalOpen(true)}
                  className="mt-4 inline-flex h-11 w-full max-w-[235px] items-center justify-center gap-2 rounded-full border border-[#FFE484] bg-gradient-to-b from-[#FFD84D] via-[#F5B922] to-[#E59D0A] px-5 text-sm font-extrabold text-[#041838] shadow-[0_6px_18px_rgba(245,185,34,0.35)] transition-all hover:scale-[1.03] hover:brightness-105 cursor-pointer"
                >
                  <Map className="h-4.5 w-4.5 text-[#041838] stroke-[2.2]" aria-hidden="true" />
                  <span>Como Chegar</span>
                  <ChevronRight className="h-4.5 w-4.5 text-[#041838] stroke-[3]" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Vertical Gold Divider 3 */}
            <div
              aria-hidden="true"
              className="hidden w-px bg-gradient-to-b from-transparent via-[#F5B922]/85 to-[#F5B922]/35 lg:block"
            />

            {/* Column 4: O Nosso Compromisso + Skewed 3D Gold Badge */}
            <div className="flex flex-col justify-between gap-6 lg:pl-7">
              <div>
                <button
                  type="button"
                  onClick={() => setCommitmentModalOpen(true)}
                  title="Clique para abrir a carta de compromisso"
                  className="group flex h-11 w-full items-center gap-3 rounded-full border border-[#F5B922]/80 bg-gradient-to-r from-[#041E4E] to-[#031336] p-0.5 pr-4 text-left shadow-md transition-all hover:scale-[1.02] hover:border-[#FFD43B] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5B922]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#FFD84D] to-[#F5B922] text-[#041838] shadow-sm">
                    <Handshake className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="whitespace-nowrap text-[16px] font-extrabold italic tracking-tight text-white group-hover:text-[#FFD43B] xl:text-[18px]">
                    O Nosso Compromisso
                  </span>
                </button>

                <ul className="mt-5 space-y-3.5">
                  {COMMITMENTS.map((item) => (
                    <li key={item.title}>
                      <button
                        type="button"
                        onClick={() => showToast(`${item.title}: ${item.detail}`)}
                        className="group flex items-center gap-3 text-left text-[13.5px] font-bold text-white transition-colors hover:text-[#FFD43B] cursor-pointer"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#FFD84D] to-[#F5B922] text-[#041838] shadow-sm transition-transform group-hover:scale-110">
                          <Check className="h-4 w-4 stroke-[3.2]" aria-hidden="true" />
                        </span>
                        <span className="leading-snug">{item.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Angled 3D Gold Parallelogram Banner matching image_3396d1b1.png */}
              <div className="pt-2 lg:pr-1">
                <button
                  type="button"
                  onClick={() => onNavigate('sobre')}
                  className="group relative block w-full -skew-x-12 rounded-xl border-2 border-[#FFE484] bg-gradient-to-br from-[#FFD84D] via-[#F5B922] to-[#E09906] px-6 py-4 text-center shadow-[0_10px_25px_rgba(245,185,34,0.38)] transition-all hover:scale-[1.03] hover:brightness-105 cursor-pointer"
                >
                  <div className="skew-x-12">
                    <p className="font-sans text-2xl font-black italic leading-none tracking-tight text-[#041E4E] sm:text-[26px]">
                      HD Computer
                    </p>
                    <p className="mt-1 text-xs font-extrabold italic text-[#041E4E] sm:text-[13px]">
                      Tecnologia ao seu alcance!
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width RGB Divider Line */}
        <div aria-hidden="true" className="rgb-divider" />

        {/* Bottom Copyright & Trust Bar matching image_3396d1b1.png */}
        <div className="relative z-10 bg-[#010A1E]">
          <div className="flex w-full flex-col items-center justify-between gap-2 px-2 py-2 text-[13px] font-semibold text-white sm:px-3 lg:flex-row lg:px-3">
            <p className="text-center lg:text-left">
              © 2026 HD Computer. Todos os direitos reservados.
            </p>

            <span className="hidden h-5 w-px bg-white/40 lg:inline-block" aria-hidden="true" />

            <button
              type="button"
              onClick={() =>
                showToast(
                  'Empresa Confiável: Registada formalmente com atendimento transparente e comprovativo de serviço.'
                )
              }
              className="inline-flex items-center gap-2 transition-colors hover:text-[#FFD43B] cursor-pointer"
            >
              <ShieldCheck className="h-5 w-5 fill-[#F5B922] text-[#010A1E]" aria-hidden="true" />
              <span>Empresa Confiável</span>
            </button>

            <span className="hidden h-5 w-px bg-white/40 lg:inline-block" aria-hidden="true" />

            <button
              type="button"
              onClick={() =>
                showToast(
                  'Qualidade Garantida: Todos os equipamentos e reparações contam com garantia técnica.'
                )
              }
              className="inline-flex items-center gap-2 transition-colors hover:text-[#FFD43B] cursor-pointer"
            >
              <Star className="h-5 w-5 fill-[#F5B922] text-[#F5B922]" aria-hidden="true" />
              <span>Qualidade Garantida</span>
            </button>

            <span className="hidden h-5 w-px bg-white/40 lg:inline-block" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              className="inline-flex items-center gap-2 transition-colors hover:text-[#FFD43B] cursor-pointer"
            >
              <MozambiqueFlagIcon />
              <span>Songo, Tete – Moçambique</span>
            </button>
          </div>
        </div>
      </footer>

      {/* MODAL 1: LOCALIZAÇÃO & COMO CHEGAR */}
      {locationModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => setLocationModalOpen(false)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl border-2 border-[#F5B922] bg-[#041B49] p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLocationModalOpen(false)}
              aria-label="Fechar"
              className="absolute right-4 top-4 rounded-lg bg-white/10 p-1.5 text-slate-300 hover:bg-white/20 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5B922] text-[#041838]">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">Localização HD Computer</h3>
                <p className="text-xs text-[#F5B922]">Songo, Distrito de Cahora Bassa, Tete</p>
              </div>
            </div>

            <div className="mt-5 space-y-3 rounded-xl border border-white/10 bg-black/30 p-4 text-xs sm:text-sm">
              <div>
                <span className="font-bold text-[#F5B922]">Endereço Físico:</span>
                <p className="text-slate-200">{SITE_CONFIG.fullLocation}</p>
              </div>
              <div>
                <span className="font-bold text-[#F5B922]">Ponto de Referência:</span>
                <p className="text-slate-200">
                  Próximo ao Hospital Rural de Songo, na via principal de acesso com estacionamento.
                </p>
              </div>
              <div>
                <span className="font-bold text-[#F5B922]">Horário de Funcionamento:</span>
                <p className="text-slate-200">{SITE_CONFIG.schedule}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={SITE_CONFIG.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#F5B922] px-4 py-2.5 text-xs font-bold text-[#041838] shadow-md hover:bg-[#FFD43B]"
              >
                <Navigation className="h-4 w-4" />
                <span>Traçar Rota no Google Maps</span>
              </a>

              <a
                href={buildWhatsAppUrl(
                  'Olá! Gostaria de obter indicações para visitar a HD Computer em Songo.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: O NOSSO COMPROMISSO */}
      {commitmentModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => setCommitmentModalOpen(false)}
        >
          <div
            className="relative w-full max-w-xl rounded-2xl border-2 border-[#F5B922] bg-[#041B49] p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setCommitmentModalOpen(false)}
              aria-label="Fechar"
              className="absolute right-4 top-4 rounded-lg bg-white/10 p-1.5 text-slate-300 hover:bg-white/20 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5B922] text-[#041838]">
                <Handshake className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">Carta de Compromisso HD Computer</h3>
                <p className="text-xs text-[#F5B922]">Os 5 pilares fundamentais da nossa atuação</p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {COMMITMENTS.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-lg border border-white/10 bg-black/30 p-3"
                >
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F5B922] text-[#041838]">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white sm:text-sm">{item.title}</h4>
                    <p className="mt-0.5 text-xs text-slate-300">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setCommitmentModalOpen(false);
                  onNavigate('sobre');
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#F5B922] px-5 py-2.5 text-xs font-bold text-[#041838] shadow-md hover:bg-[#FFD43B] cursor-pointer"
              >
                <span>Conhecer Mais Sobre a HD Computer</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: CONTACTOS DIRETOS */}
      {contactModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => setContactModalOpen(false)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl border-2 border-[#F5B922] bg-[#041B49] p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setContactModalOpen(false)}
              aria-label="Fechar"
              className="absolute right-4 top-4 rounded-lg bg-white/10 p-1.5 text-slate-300 hover:bg-white/20 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5B922] text-[#041838]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">Contactos Oficiais HD Computer</h3>
                <p className="text-xs text-[#F5B922]">Fale diretamente connosco</p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <a
                href={buildWhatsAppUrl(SITE_CONFIG.defaultWhatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 p-4 transition-colors hover:border-[#25D366] hover:bg-white/5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Atendimento Geral &amp; Loja</p>
                    <p className="text-sm font-bold text-white tabular-nums">
                      {SITE_CONFIG.whatsappDisplay}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-400" />
              </a>

              <a
                href={buildWhatsAppUrl(
                  'Olá! Preciso de assistência técnica e diagnóstico.',
                  SITE_CONFIG.supportPhoneClean
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 p-4 transition-colors hover:border-[#F5B922] hover:bg-white/5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5B922] text-[#041838]">
                    <Headphones className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Suporte Técnico &amp; Oficina</p>
                    <p className="text-sm font-bold text-white tabular-nums">
                      {SITE_CONFIG.supportPhone}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-400" />
              </a>

              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 p-4 transition-colors hover:border-[#38BDF8] hover:bg-white/5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0284C7] text-white">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">E-mail Corporativo</p>
                    <p className="text-sm font-bold text-white">{SITE_CONFIG.email}</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-400" />
              </a>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setContactModalOpen(false);
                  onNavigate('contactos');
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#F5B922] px-5 py-2.5 text-xs font-bold text-[#041838] shadow-md hover:bg-[#FFD43B] cursor-pointer"
              >
                <span>Abrir Formulário de Mensagem Completo</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
