import { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Code2,
  Cpu,
  Database,
  Globe,
  Handshake,
  Headphones,
  Laptop,
  Monitor,
  Network,
  Package,
  Server,
  ShieldCheck,
  Ship,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Trophy,
  Users,
  Wrench,
  Zap,
} from 'lucide-react';
import { buildWhatsAppUrl, IMAGES, SITE_CONFIG } from '../data/siteData';
import type { PageId } from '../routes';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';
import { LocalizedHomeFlyer } from './LocalizedFlyers';

interface HeroSectionProps {
  onContactClick: () => void;
  onNavigate?: (page: PageId, serviceTitle?: string) => void;
}

interface HighlightCard {
  id: string;
  pageId: PageId;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  icon: typeof Server;
  badgeLabel: string;
}

const HIGHLIGHT_CARDS: HighlightCard[] = [
  {
    id: 'consultoria-ti',
    pageId: 'consultoria-ti',
    title: 'Consultoria TI',
    subtitle: 'Estratégia e soluções digitais',
    image: IMAGES.digitalSolutions,
    imageAlt: 'Servidores de dados e infraestrutura corporativa de consultoria informática',
    icon: Database,
    badgeLabel: 'Estratégia & Cloud',
  },
  {
    id: 'servicos-informaticos',
    pageId: 'servicos-informaticos',
    title: 'Serviços Informáticos',
    subtitle: 'Redes e infraestrutura',
    image: IMAGES.hero,
    imageAlt: 'Instalação de cablagem de redes, infraestruturas e assistência técnica',
    icon: Network,
    badgeLabel: 'Redes & Suporte',
  },
  {
    id: 'projetos-web',
    pageId: 'projetos-web',
    title: 'Projetos Web',
    subtitle: 'Sites e aplicações',
    image: IMAGES.sigep,
    imageAlt: 'Desenvolvimento de sistemas e plataformas web como SIGEP e Moçambola',
    icon: Code2,
    badgeLabel: 'SIGEP · Web',
  },
  {
    id: 'oficina-reparacao',
    pageId: 'oficina-reparacao',
    title: 'Oficina & Reparação',
    subtitle: 'Manutenção profissional',
    image: IMAGES.workshop,
    imageAlt: 'Bancada técnica de reparação e diagnóstico eletrónico de computadores',
    icon: Wrench,
    badgeLabel: 'Laboratório Técnico',
  },
  {
    id: 'montagem-pcs',
    pageId: 'montagem-pcs',
    title: 'Montagem de PCs',
    subtitle: 'Performance sob medida',
    image: IMAGES.storeDesktopPc,
    imageAlt: 'Montagem de computadores desktop personalizados para Gaming, Workstations e Escritórios',
    icon: Monitor,
    badgeLabel: 'Configurador Online',
  },
  {
    id: 'importacao-exportacao',
    pageId: 'importacao-exportacao',
    title: 'Importação & Exportação',
    subtitle: 'Conectando mercados',
    image: IMAGES.importExport,
    imageAlt: 'Navio porta-contentores e logística internacional de equipamentos tecnológicos',
    icon: Ship,
    badgeLabel: 'Comércio Global',
  },
  {
    id: 'loja',
    pageId: 'loja',
    title: 'Loja',
    subtitle: 'Tecnologia ao seu alcance',
    image: IMAGES.storeBanner,
    imageAlt: 'Loja de computadores, monitores, televisores, telefones e peças informáticas',
    icon: ShoppingCart,
    badgeLabel: 'Catálogo & Encomendas',
  },
];

export function HeroSection({ onContactClick, onNavigate }: HeroSectionProps) {
  const { language } = useLanguage();
  const [activeTrustNotice, setActiveTrustNotice] = useState<string | null>(null);

  const scrollToHighlights = () => {
    const el = document.getElementById('projetos-destaques');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCardClick = (pageId: PageId) => {
    if (onNavigate) {
      onNavigate(pageId);
    } else {
      window.location.hash = pageId;
    }
  };

  return (
    <section id="inicio" className="flex flex-col gap-[2px] bg-[#030d1f] text-white">
      {/* Visual Proposal Hero: Matching /assets/aistudio/image_02502ddd.png */}
      <div className="app-rgb-block relative overflow-hidden bg-gradient-to-br from-[#041126] via-[#071C40] to-[#0A295C] py-3 sm:py-4">
        {/* Subtle decorative circuit traces */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25px 25px, #F5B922 2%, transparent 0%), linear-gradient(to right, #00C8FF 1px, transparent 1px), linear-gradient(to bottom, #00C8FF 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative w-full px-2 sm:px-3 lg:px-3">
          <div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-12 lg:gap-4">
            {/* Left Column: Headlines & Badges */}
            <div className="flex flex-col justify-center lg:col-span-6 xl:col-span-7">
              {/* Clickable Kicker with Line */}
              <button
                type="button"
                onClick={scrollToHighlights}
                className="group inline-flex items-center gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5B922]"
              >
                <span className="text-xs font-bold uppercase tracking-wider text-[#F5B922] transition-colors group-hover:text-white sm:text-sm">
                  Projetos &amp; Destaques
                </span>
                <span
                  aria-hidden="true"
                  className="h-[2px] w-24 bg-gradient-to-r from-[#F5B922] to-transparent transition-all group-hover:w-32"
                />
              </button>

              <h1
                className="font-bahnschrift mt-4 font-bold tracking-wide text-white leading-[1.05] sm:mt-5 uppercase"
                style={{ fontSize: 'clamp(2.3rem, 4.5vw, 4.1rem)', textWrap: 'balance' }}
              >
                Inovação Tecnológica <br />
                <span className="text-white">para um Mundo </span>
                <span className="text-[#F5B922]">Conectado</span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base sm:leading-[1.7]">
                Soluções completas em informática, desde consultoria até a comercialização, com suporte
                técnico especializado.
              </p>

              {/* 3 Interactive Trust Badges matching image_02502ddd.png */}
              <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTrustNotice(
                      'Qualidade Garantida: Todos os serviços de consultoria, montagem e reparação têm garantia técnica e rigor de engenharia.'
                    );
                    setTimeout(() => setActiveTrustNotice(null), 4000);
                  }}
                  className="group flex items-center gap-2 text-xs font-semibold text-white transition-transform hover:scale-105 cursor-pointer"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F3268] text-[#F5B922] transition-colors group-hover:bg-[#F5B922] group-hover:text-[#060E1A]">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <span>Qualidade Garantida</span>
                </button>

                <div className="hidden h-6 w-[1px] bg-white/20 sm:block" aria-hidden="true" />

                <button
                  type="button"
                  onClick={() => {
                    const url = buildWhatsAppUrl(
                      'Olá HD Computer! Gostaria de falar com o Suporte Especializado sobre soluções tecnológicas.'
                    );
                    window.open(url, '_blank');
                  }}
                  className="group flex items-center gap-2 text-xs font-semibold text-white transition-transform hover:scale-105 cursor-pointer"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F3268] text-[#F5B922] transition-colors group-hover:bg-[#F5B922] group-hover:text-[#060E1A]">
                    <Zap className="h-4 w-4" />
                  </div>
                  <span>Suporte Especializado</span>
                </button>

                <div className="hidden h-6 w-[1px] bg-white/20 sm:block" aria-hidden="true" />

                <button
                  type="button"
                  onClick={() => {
                    if (onNavigate) onNavigate('clientes');
                  }}
                  className="group flex items-center gap-2 text-xs font-semibold text-white transition-transform hover:scale-105 cursor-pointer"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F3268] text-[#F5B922] transition-colors group-hover:bg-[#F5B922] group-hover:text-[#060E1A]">
                    <Handshake className="h-4 w-4" />
                  </div>
                  <span>Parceria de Confiança</span>
                </button>
              </div>

              {/* Temporary Trust Alert if clicked */}
              {activeTrustNotice && (
                <div className="mt-3 rounded-lg border border-[#F5B922]/40 bg-[#0F3268]/90 p-3 text-xs text-[#E7C980] animate-fadeIn">
                  {activeTrustNotice}
                </div>
              )}

              {/* Main Gold CTA Button */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={scrollToHighlights}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#F5B922] px-7 py-3 text-sm font-bold text-[#060E1A] shadow-lg transition-all hover:scale-105 hover:bg-[#E5AA15] cursor-pointer"
                >
                  <span>Conheça os Nossos Projetos</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onContactClick}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer"
                >
                  <span>Fale com a Equipa</span>
                </button>
              </div>
            </div>

            {/* Right Column: Visual Anchor from Proposal (image_02502ddd.png) */}
            <div className="lg:col-span-6 xl:col-span-5">
              <div
                onClick={scrollToHighlights}
                className="group relative overflow-hidden rounded-2xl border-2 border-[#F5B922]/50 shadow-2xl transition-all duration-300 hover:border-[#F5B922] hover:shadow-[#F5B922]/20 cursor-pointer"
              >
                {language === 'pt' ? (
                  <>
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#0A224E]">
                      <SafeImage
                        src={IMAGES.homeBanner}
                        alt="Ambiente profissional HD Computer: montagem de computadores, periféricos e soluções de software"
                        fallbackTitle="HD Computer — Inovação Tecnológica"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#041126] via-transparent to-transparent opacity-60" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white">
                      <span className="font-semibold text-[#F5B922]">
                        Soluções Completas de Hardware &amp; Software
                      </span>
                      <span className="rounded bg-black/40 px-2 py-0.5 text-[10px] text-slate-300 backdrop-blur-xs">
                        Clique para explorar
                      </span>
                    </div>
                  </>
                ) : (
                  <LocalizedHomeFlyer
                    language={language}
                    onExplore={scrollToHighlights}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rgb-divider" aria-hidden="true" />

      {/* SECTION: PROJETOS & DESTAQUES (The 7 Interactive Cards from image_02502ddd.png) */}
      <div id="projetos-destaques" className="app-rgb-block bg-[#F8FAFC] py-3 sm:py-4 text-[#0A1628]">
        <div className="w-full px-2 sm:px-3 lg:px-3">
          <div className="text-center">
            <h2 className="font-display text-3xl font-black tracking-tight text-[#0A1628] sm:text-4xl">
              Projetos &amp; Destaques
            </h2>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">
              Explore as nossas 7 áreas de excelência — clique em qualquer cartão para aceder aos detalhes
            </p>
          </div>

          {/* 7 Cards Grid: Highly interactive, responsive across all screens */}
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 lg:gap-2">
            {HIGHLIGHT_CARDS.map((card, idx) => {
              const IconComp = card.icon;
              return (
                <ScrollReveal
                  key={card.id}
                  delayMs={idx * 40}
                  className="flex flex-col h-full"
                >
                  <button
                    type="button"
                    onClick={() => handleCardClick(card.pageId)}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#0F3268] bg-[#071E42] text-left shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:border-[#F5B922] hover:shadow-[0_10px_25px_rgba(245,185,34,0.25)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5B922]"
                  >
                    {/* Top Image with crisp rounded finish */}
                    <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#0A1628]">
                      <SafeImage
                        src={
                          card.id === 'loja' && language !== 'pt'
                            ? IMAGES.storeSmartTv
                            : card.image
                        }
                        alt={card.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#071E42] via-transparent to-transparent opacity-80" />
                    </div>

                    {/* Lower Dark Navy Body matching Image 1 */}
                    <div className="flex flex-1 flex-col items-center justify-between p-3.5 text-center">
                      <div className="flex flex-col items-center">
                        {/* Circular Golden Icon Badge */}
                        <div className="-mt-7 mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#F5B922] text-[#060E1A] shadow-md transition-transform group-hover:scale-110">
                          <IconComp className="h-4 w-4 stroke-[2.2]" />
                        </div>

                        <h3 className="font-display text-xs font-bold leading-snug text-white transition-colors group-hover:text-[#F5B922] sm:text-[13px]">
                          {card.title}
                        </h3>
                        <p className="mt-1 text-[11px] leading-tight text-slate-300 group-hover:text-slate-100">
                          {card.subtitle}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-center gap-1 border-t border-white/10 pt-2 text-[10px] font-bold text-[#F5B922] transition-colors group-hover:text-white">
                        <span>Aceder</span>
                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </button>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rgb-divider" aria-hidden="true" />

      {/* BOTTOM TRUST & ACTION STRIP matching image_02502ddd.png */}
      <div className="app-rgb-block bg-[#071936] py-2 text-white">
        <div className="flex w-full flex-wrap items-center justify-between gap-2 px-2 sm:px-3 lg:px-3">
          <div className="flex flex-wrap items-center gap-6 sm:gap-8">
            <button
              type="button"
              onClick={() => onNavigate?.('clientes')}
              className="flex items-center gap-2.5 text-xs font-semibold transition-opacity hover:opacity-80 cursor-pointer"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F3268] text-[#F5B922]">
                <Users className="h-4 w-4" />
              </div>
              <span>Clientes Satisfeitos</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('portfolio')}
              className="flex items-center gap-2.5 text-xs font-semibold transition-opacity hover:opacity-80 cursor-pointer"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F3268] text-[#F5B922]">
                <Trophy className="h-4 w-4" />
              </div>
              <span>Excelência em Serviços</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('servicos-informaticos')}
              className="flex items-center gap-2.5 text-xs font-semibold transition-opacity hover:opacity-80 cursor-pointer"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F3268] text-[#F5B922]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <span>Tecnologia de Ponta</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const url = buildWhatsAppUrl(
                  'Olá HD Computer! Preciso de assistência e suporte técnico.',
                  SITE_CONFIG.supportPhoneClean
                );
                window.open(url, '_blank');
              }}
              className="flex items-center gap-2.5 text-xs font-semibold transition-opacity hover:opacity-80 cursor-pointer"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F3268] text-[#F5B922]">
                <Headphones className="h-4 w-4" />
              </div>
              <span>Suporte Sempre</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onContactClick}
            className="inline-flex items-center gap-2 rounded-full bg-[#F5B922] px-6 py-2.5 text-xs font-bold text-[#060E1A] shadow-md transition-transform hover:scale-105 hover:bg-[#E5AA15] cursor-pointer"
          >
            <span>Fale Connosco</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
