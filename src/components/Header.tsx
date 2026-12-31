import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ClipboardCheck,
  Clock,
  Code2,
  Folder,
  Globe,
  Headphones,
  Home,
  Info,
  Laptop,
  Languages,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Monitor,
  Phone,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Ship,
  ShoppingCart,
  UserCog,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  FLAGSHIP_PROJECTS,
  formatMZN,
  IMAGES,
  PORTFOLIO_ITEMS,
  SERVICES,
  SITE_CONFIG,
  STORE_PRODUCTS,
  WEB_PROJECTS,
  type PortfolioItem,
  type ProjectItem,
} from '../data/siteData';
import { CATEGORY_NAV_ITEMS, WEB_PROJECT_SUBPAGES, type PageId } from '../routes';
import { AFRICAN_LANGUAGES, useLanguage } from '../i18n/LanguageContext';
import type { AppLanguageCode } from '../lib/clientAccountService';

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  kind: 'Página' | 'Loja' | 'Serviço' | 'Projeto' | 'Portfólio';
  onSelect: () => void;
}

interface HeaderProps {
  activePage: PageId;
  quoteCount: number;
  onNavigate: (page: PageId, serviceTitle?: string) => void;
  onOpenQuoteDrawer: () => void;
  onOpenProject: (project: ProjectItem) => void;
  onOpenPortfolioItem: (item: PortfolioItem) => void;
  onOpenStoreProduct: (productId: string) => void;
}

const SERVICE_ID_TO_PAGE: Record<string, PageId> = {
  'consultoria-informatica': 'consultoria-ti',
  'prestacao-servicos-ti': 'servicos-informaticos',
  'desenvolvimento-web': 'projetos-web',
  'oficina-reparacao-montagem': 'oficina-reparacao',
  'importacao-exportacao': 'importacao-exportacao',
};

const PROJECT_ID_TO_PAGE: Record<string, PageId> = {
  sigep: 'sigep',
  mocambola: 'mocambola',
  'oficina-tecnica': 'oficina-reparacao',
  'importacao-exportacao': 'importacao-exportacao',
};

// Exact item order matching the supplied header banner (/assets/aistudio/image_b3de920d.png)
const CAPSULE_NAV_ITEMS: { id: PageId; label: string; icon: typeof Home }[] = [
  { id: 'inicio', label: 'Início', icon: Home },
  { id: 'consultoria-ti', label: 'Consultoria TI', icon: Headphones },
  { id: 'servicos-informaticos', label: 'Serviços Informáticos', icon: Laptop },
  { id: 'projetos-web', label: 'Projetos Web', icon: Code2 },
  { id: 'oficina-reparacao', label: 'Oficina & Reparação', icon: Wrench },
  { id: 'montagem-pcs', label: 'Montagem de PCs', icon: Monitor },
  { id: 'importacao-exportacao', label: 'Importação & Exportação', icon: Ship },
  { id: 'loja', label: 'Loja', icon: ShoppingCart },
  { id: 'portfolio', label: 'Portfólio', icon: Folder },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'sobre', label: 'Sobre Nós', icon: Info },
];

const CLOCK_LOCALES: Record<AppLanguageCode, string> = {
  pt: 'pt-PT',
  en: 'en-GB',
  fr: 'fr-FR',
  sw: 'sw-KE',
  ar: 'ar-EG',
};

function LiveTopClock() {
  const { language } = useLanguage();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const locale = CLOCK_LOCALES[language] ?? 'pt-PT';
  const dateStr = now.toLocaleDateString(locale, {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = now.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  return (
    <div
      data-no-translate="true"
      aria-label="Data e hora em tempo real"
      className="inline-flex items-center gap-1.5 rounded-full border border-[#F5B922]/45 bg-white/10 px-2.5 py-0.5 text-[11px] font-bold tracking-tight text-[#FFD43B] shadow-inner backdrop-blur-xs whitespace-nowrap"
    >
      <Clock className="h-3.5 w-3.5 shrink-0 text-[#F5B922]" aria-hidden="true" />
      <span className="capitalize text-white/95">{dateStr}</span>
      <span aria-hidden="true" className="text-[#F5B922]/70">·</span>
      <span className="font-mono-num tabular-nums text-[#FFD43B]">{timeStr}</span>
    </div>
  );
}

function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      data-no-translate="true"
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#F5B922]/60 bg-white/10 px-2 py-0.5 text-[11px] font-bold text-white shadow-inner transition-colors hover:border-[#FFD43B] hover:bg-white/15 ${
        compact ? 'w-full justify-between px-3 py-1.5 text-xs' : ''
      }`}
    >
      <span className="inline-flex items-center gap-1 shrink-0 text-[#FFD43B]">
        <Languages className="h-3.5 w-3.5" aria-hidden="true" />
        {compact && <span className="text-white/90">Idioma</span>}
      </span>
      <select
        data-no-translate="true"
        aria-label="Selecionar idioma"
        value={language}
        onChange={(e) => setLanguage(e.target.value as AppLanguageCode)}
        className={`cursor-pointer bg-transparent font-bold text-white focus:outline-none ${
          compact ? 'flex-1 text-right text-xs' : 'max-w-[112px] text-[11px]'
        }`}
      >
        {AFRICAN_LANGUAGES.map((lang) => (
          <option
            key={lang.code}
            value={lang.code}
            className="bg-[#041838] text-white"
          >
            {compact ? `${lang.nativeLabel} (${lang.shortLabel})` : lang.nativeLabel}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Header({
  activePage,
  quoteCount,
  onNavigate,
  onOpenQuoteDrawer,
  onOpenPortfolioItem,
  onOpenStoreProduct,
}: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo<SearchResult[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const pageMatches: SearchResult[] = CATEGORY_NAV_ITEMS.filter((item) =>
      item.label.toLowerCase().includes(q)
    ).map((item) => ({
      id: `pg-${item.id}`,
      title: item.label,
      subtitle: 'Abrir página dedicada',
      kind: 'Página',
      onSelect: () => {
        onNavigate(item.id);
        setSearchOpen(false);
        setSearchQuery('');
      },
    }));

    const webProjectMatches: SearchResult[] = WEB_PROJECTS.filter(
      (wp) =>
        wp.title.toLowerCase().includes(q) ||
        wp.subtitle.toLowerCase().includes(q) ||
        wp.description.toLowerCase().includes(q) ||
        wp.statusLabel.toLowerCase().includes(q)
    ).map((wp) => ({
      id: `wp-${wp.id}`,
      title: wp.title,
      subtitle: `${wp.statusLabel} · ${wp.subtitle}`,
      kind: 'Projeto',
      onSelect: () => {
        onNavigate(wp.id);
        setSearchOpen(false);
        setSearchQuery('');
      },
    }));

    const projectMatches: SearchResult[] = FLAGSHIP_PROJECTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
    ).map((p) => ({
      id: `prj-${p.id}`,
      title: p.title,
      subtitle: p.subtitle,
      kind: 'Projeto',
      onSelect: () => {
        onNavigate(PROJECT_ID_TO_PAGE[p.id] ?? 'destaques');
        setSearchOpen(false);
        setSearchQuery('');
      },
    }));

    const serviceMatches: SearchResult[] = SERVICES.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    ).map((s) => ({
      id: `srv-${s.id}`,
      title: s.title,
      subtitle: s.category,
      kind: 'Serviço',
      onSelect: () => {
        onNavigate(SERVICE_ID_TO_PAGE[s.id] ?? 'inicio');
        setSearchOpen(false);
        setSearchQuery('');
      },
    }));

    const portfolioMatches: SearchResult[] = PORTFOLIO_ITEMS.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.summary.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
    ).map((i) => ({
      id: `prt-${i.id}`,
      title: i.title,
      subtitle: i.category,
      kind: 'Portfólio',
      onSelect: () => {
        onOpenPortfolioItem(i);
        setSearchOpen(false);
        setSearchQuery('');
      },
    }));

    const storeMatches: SearchResult[] = STORE_PRODUCTS.filter(
      (prod) =>
        prod.name.toLowerCase().includes(q) ||
        prod.category.toLowerCase().includes(q) ||
        prod.brand.toLowerCase().includes(q) ||
        prod.shortSummary.toLowerCase().includes(q)
    ).map((prod) => ({
      id: `prod-${prod.id}`,
      title: prod.name,
      subtitle: `${prod.category} · ${formatMZN(prod.price)}`,
      kind: 'Loja',
      onSelect: () => {
        onOpenStoreProduct(prod.id);
        setSearchOpen(false);
        setSearchQuery('');
      },
    }));

    const seen = new Set<string>();
    return [
      ...pageMatches,
      ...storeMatches,
      ...webProjectMatches,
      ...projectMatches,
      ...serviceMatches,
      ...portfolioMatches,
    ]
      .filter((r) => {
        const key = r.title.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 7);
  }, [searchQuery, onNavigate, onOpenPortfolioItem, onOpenStoreProduct]);

  const navigateAndClose = (page: PageId) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (searchResults.length > 0) {
      searchResults[0].onSelect();
      setMobileMenuOpen(false);
    } else if (searchQuery.trim()) {
      setSearchOpen(true);
    }
  };

  return (
    <header className="relative flex flex-col gap-[2px] overflow-x-clip bg-transparent">
      {/* Tier 1: Deep Navy Top Info & Trust Bar */}
      <div className="rounded-t-[12px] bg-gradient-to-r from-[#041838] via-[#062354] to-[#041838] text-white">
        <div className="grid w-full grid-cols-1 items-center gap-1 px-2 py-1 text-[11px] font-semibold sm:px-3 sm:text-[12px] lg:grid-cols-[1fr_auto_1fr] lg:gap-x-3">
          {/* Left trust badges */}
          <div className="hidden items-center justify-start gap-3 lg:flex xl:gap-4">
            <button
              type="button"
              onClick={() => navigateAndClose('sobre')}
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-white/95 transition-colors hover:text-[#FFD43B] cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-[#F5B922]" aria-hidden="true" />
              <span>Qualidade Garantida</span>
            </button>

            <span className="h-3.5 w-px bg-[#F5B922]/70" aria-hidden="true" />

            <a
              href={buildWhatsAppUrl(
                'Olá! Preciso de suporte técnico especializado da HD Computer.',
                SITE_CONFIG.supportPhoneClean
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-white/95 transition-colors hover:text-[#FFD43B]"
            >
              <Headphones className="h-4 w-4 text-[#F5B922]" aria-hidden="true" />
              <span>Suporte</span>
            </a>

            <span className="hidden h-3.5 w-px bg-[#F5B922]/70 xl:inline-block" aria-hidden="true" />

            <button
              type="button"
              onClick={() => navigateAndClose('loja')}
              className="hidden items-center gap-1.5 whitespace-nowrap text-white/95 transition-colors hover:text-[#FFD43B] cursor-pointer xl:inline-flex"
            >
              <Zap className="h-4 w-4 fill-[#F5B922] text-[#F5B922]" aria-hidden="true" />
              <span>Entrega Rápida</span>
            </button>
          </div>

          {/* Center Real-Time Clock & Date */}
          <div className="flex items-center justify-center">
            <LiveTopClock />
          </div>

          {/* Right direct contacts + 5 African Languages switcher */}
          <div className="flex w-full items-center justify-between gap-2 lg:w-auto lg:justify-end xl:gap-3">
            <a
              href={buildWhatsAppUrl(SITE_CONFIG.defaultWhatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums text-white transition-colors hover:text-[#FFD43B]"
            >
              <Phone className="h-3.5 w-3.5 fill-[#F5B922] text-[#F5B922]" aria-hidden="true" />
              <span>{SITE_CONFIG.whatsappDisplay}</span>
            </a>

            <span className="hidden h-3.5 w-px bg-[#F5B922]/70 sm:inline-block" aria-hidden="true" />

            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="hidden items-center gap-1.5 whitespace-nowrap text-white transition-colors hover:text-[#FFD43B] sm:inline-flex"
            >
              <Mail className="h-3.5 w-3.5 text-[#F5B922]" aria-hidden="true" />
              <span>{SITE_CONFIG.email}</span>
            </a>

            <span className="hidden h-3.5 w-px bg-[#F5B922]/70 xl:inline-block" aria-hidden="true" />

            <a
              href={SITE_CONFIG.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 whitespace-nowrap text-white/95 transition-colors hover:text-[#FFD43B] xl:inline-flex"
            >
              <MapPin className="h-3.5 w-3.5 text-[#F5B922]" aria-hidden="true" />
              <span>Songo, Tete</span>
            </a>

            <span className="hidden h-3.5 w-px bg-[#F5B922]/70 lg:inline-block" aria-hidden="true" />

            <LanguageSwitcher />
          </div>
        </div>
      </div>
      <div className="rgb-divider" aria-hidden="true" />

      {/* Tier 2: Main White/Ice-Blue Rounded Band with Gold Trim */}
      <div className="relative w-full">
        <div className="relative rounded-[12px] bg-gradient-to-r from-white via-[#F9FBFF] to-[#EBF3FF] px-2 py-1.5 shadow-[0_4px_20px_rgba(4,24,56,0.06)] sm:px-3">
          <div className="flex items-center justify-between gap-4 lg:gap-6">
            {/* Logo */}
            <button
              type="button"
              onClick={() => navigateAndClose('inicio')}
              aria-label="HD Computer — Página Inicial"
              className="flex shrink-0 items-center rounded-xl bg-white px-2.5 py-1 shadow-sm ring-1 ring-[#F5B922]/50 transition-all hover:opacity-95 hover:ring-[#F5B922] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B922]"
            >
              <img
                src={IMAGES.logo}
                alt="HD Computer — Tecnologia ao seu alcance"
                loading="eager"
                className="block h-14 w-auto shrink-0 object-contain sm:h-16 lg:h-[72px]"
              />
            </button>

            {/* Pill Search Bar */}
            <div ref={searchBoxRef} className="relative hidden flex-1 max-w-md md:block xl:max-w-lg">
              <form
                onSubmit={handleSearchSubmit}
                className="flex h-11 items-center rounded-full border border-[#CBD5E1] bg-white pl-4 pr-1 shadow-inner transition-colors focus-within:border-[#0A2F6E] focus-within:ring-2 focus-within:ring-[#0A2F6E]/15"
              >
                <Search className="mr-2.5 h-4 w-4 shrink-0 text-[#051C42]" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onFocus={() => {
                    if (searchQuery.trim()) setSearchOpen(true);
                  }}
                  placeholder="Pesquisar produtos e serviços..."
                  aria-label="Pesquisar produtos e serviços"
                  className="h-full w-full bg-transparent text-xs text-[#051C42] placeholder:text-slate-400 focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  className="ml-1 inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#0A3882] to-[#041C47] px-5 text-xs font-bold text-white shadow-sm transition-all hover:from-[#0F49A3] hover:to-[#062661] cursor-pointer"
                >
                  Buscar
                </button>
              </form>

              {searchOpen && searchQuery.trim().length > 0 && (
                <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-[#CBD5E1] bg-white shadow-xl">
                  {searchResults.length > 0 ? (
                    <ul className="divide-y divide-slate-100">
                      {searchResults.map((result) => (
                        <li key={result.id}>
                          <button
                            type="button"
                            onClick={result.onSelect}
                            className="flex w-full items-center justify-between gap-4 px-4 py-2.5 text-left transition-colors hover:bg-[#F4F8FD] cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#051C42]">
                                {result.title}
                              </p>
                              <p className="truncate text-xs text-slate-500">{result.subtitle}</p>
                            </div>
                            <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold text-[#87631B]">
                              {result.kind}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="px-4 py-5 text-center text-sm text-slate-500">
                      Nenhum resultado para “{searchQuery}”.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Utilities & Glossy Gold Contacte-nos CTA */}
            <div className="flex shrink-0 items-center gap-3 sm:gap-4 lg:gap-5">
              <div className="hidden items-center divide-x divide-slate-300 lg:flex">
                <button
                  type="button"
                  onClick={() => navigateAndClose('destaques')}
                  className={`flex flex-col items-center justify-center px-3 text-center transition-colors whitespace-nowrap cursor-pointer xl:px-4 ${
                    activePage === 'destaques'
                      ? 'text-[#87631B]'
                      : 'text-[#051C42] hover:text-[#0C3F8F]'
                  }`}
                >
                  <Globe className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
                  <span className="mt-1 text-[10px] leading-tight text-slate-500">Sobre</span>
                  <span className="text-[11.5px] font-bold leading-tight">Destaques</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigateAndClose('painel-admin')}
                  className={`flex flex-col items-center justify-center px-3 text-center transition-colors whitespace-nowrap cursor-pointer xl:px-4 ${
                    activePage === 'painel-admin'
                      ? 'text-[#87631B]'
                      : 'text-[#051C42] hover:text-[#0C3F8F]'
                  }`}
                >
                  <UserCog className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
                  <span className="mt-1 text-[10px] leading-tight text-slate-500">Equipa HD</span>
                  <span className="text-[11.5px] font-bold leading-tight">Painel Admin</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenQuoteDrawer}
                  aria-label={`Abrir pedido de orçamento (${quoteCount} itens)`}
                  className="relative flex flex-col items-center justify-center px-3 text-center text-[#051C42] transition-colors hover:text-[#0C3F8F] whitespace-nowrap cursor-pointer xl:px-4"
                >
                  <div className="relative">
                    <ClipboardCheck className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
                    {quoteCount > 0 && (
                      <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F5B922] px-1 text-[10px] font-bold text-[#051C42] tabular-nums">
                        {quoteCount}
                      </span>
                    )}
                  </div>
                  <span className="mt-1 text-[10px] leading-tight text-slate-500">
                    {quoteCount > 0 ? `${quoteCount} sel.` : 'Lista'}
                  </span>
                  <span className="text-[11.5px] font-bold leading-tight">Orçamento</span>
                </button>
              </div>

              {/* Mobile quote icon */}
              <button
                type="button"
                onClick={onOpenQuoteDrawer}
                aria-label={`Abrir pedido de orçamento (${quoteCount} itens)`}
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#051C42] lg:hidden cursor-pointer"
              >
                <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                {quoteCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F5B922] px-1 text-[10px] font-bold text-[#051C42] tabular-nums">
                    {quoteCount}
                  </span>
                )}
              </button>

              {/* Glossy Gold Contacte-nos Pill */}
              <button
                type="button"
                onClick={() => navigateAndClose('contactos')}
                className="hidden h-12 shrink-0 items-center gap-2 rounded-full border border-[#FFE484] bg-gradient-to-b from-[#FFD84D] via-[#F5B922] to-[#E59D0A] px-6 text-sm font-extrabold text-[#051C42] shadow-[0_4px_14px_rgba(245,185,34,0.45)] transition-all hover:scale-[1.03] hover:brightness-105 md:inline-flex cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#051C42]"
              >
                <Send className="h-4 w-4 fill-[#051C42] text-[#051C42]" aria-hidden="true" />
                <span className="whitespace-nowrap">Contacte-nos</span>
              </button>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#CBD5E1] bg-white text-[#051C42] transition-colors hover:bg-slate-50 lg:hidden cursor-pointer"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="rgb-divider" aria-hidden="true" />

      {/* Tier 3: Floating Rounded Navy Capsule Navigation Bar with Gold Trim */}
      <nav
        aria-label="Páginas principais"
        className="relative z-40 hidden w-full lg:sticky lg:top-0 lg:block"
      >
        <div className="flex items-stretch overflow-hidden rounded-b-[12px] bg-gradient-to-b from-[#082B66] via-[#041B44] to-[#02122F] shadow-[0_8px_22px_rgba(2,18,47,0.35)]">
          <div className="flex flex-1 items-stretch overflow-x-auto no-scrollbar">
            {CAPSULE_NAV_ITEMS.map((item, idx) => {
              const IconComp = item.icon;
              const isActive =
                activePage === item.id ||
                (item.id === 'projetos-web' && WEB_PROJECT_SUBPAGES.includes(activePage)) ||
                (item.id === 'consultoria-ti' && activePage === 'painel-admin');
              const isFirst = idx === 0;
              return (
                <div key={item.id} className="flex flex-1 items-stretch">
                  <button
                    type="button"
                    onClick={() => navigateAndClose(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`group flex min-h-[58px] w-full flex-col items-center justify-center gap-1 px-2 py-2 text-center transition-all whitespace-nowrap cursor-pointer xl:px-2.5 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#FFD43B] ${
                      isFirst ? 'rounded-l-full pl-3.5 pr-3' : ''
                    } ${
                      isActive
                        ? 'bg-gradient-to-b from-[#FFD84D] via-[#F5B922] to-[#E59D0A] text-[#041838] shadow-inner'
                        : 'text-white hover:bg-white/10 hover:text-[#FFD43B]'
                    }`}
                  >
                    <IconComp
                      className={`h-[18px] w-[18px] shrink-0 transition-transform group-hover:scale-110 ${
                        isActive ? 'text-[#041838] stroke-[2.2]' : 'text-white stroke-[1.9]'
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`text-[10.5px] leading-tight tracking-tight xl:text-[11px] ${
                        isActive ? 'font-extrabold text-[#041838]' : 'font-semibold'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>

                  {/* Thin gold vertical divider between items */}
                  {idx < CAPSULE_NAV_ITEMS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="my-2.5 w-px shrink-0 bg-[#F5B922]/45"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Gold Pill CTA inside the capsule bar: Painel Administrativo */}
          <div className="flex shrink-0 items-center px-2.5">
            <button
              type="button"
              onClick={() => navigateAndClose('painel-admin')}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#FFE484] bg-gradient-to-b from-[#FFD84D] via-[#F5B922] to-[#E59D0A] px-3.5 text-[11px] font-extrabold text-[#041838] shadow-md transition-all hover:scale-[1.03] hover:brightness-105 whitespace-nowrap cursor-pointer xl:px-4 xl:text-[11.5px]"
            >
              <Settings className="h-3.5 w-3.5 text-[#041838] stroke-[2.3]" aria-hidden="true" />
              <span>Painel Administrativo</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Subtle Bottom Gold + Navy Sweeping Wave Accent matching image_b3de920d.png */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative h-4 w-full overflow-hidden bg-transparent"
      >
        <div
          className="absolute inset-0 bg-[#F5B922]"
          style={{ clipPath: 'polygon(52% 100%, 100% 0%, 100% 100%)' }}
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#041838] via-[#072B66] to-[#02122F]"
          style={{ clipPath: 'polygon(56% 100%, 100% 18%, 100% 100%)' }}
        />
      </div>

      {/* Mobile / Tablet Slide-Down Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#F5B922]/50 bg-[#041838] px-4 pb-6 pt-4 text-white lg:hidden">
          <div className="mb-3">
            <LanguageSwitcher compact />
          </div>
          <form onSubmit={handleSearchSubmit} className="mb-4 flex h-10 items-center rounded-full bg-white pl-3 pr-1">
            <Search className="mr-2 h-4 w-4 shrink-0 text-[#051C42]" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar produtos e serviços..."
              aria-label="Pesquisar no telemóvel"
              className="w-full bg-transparent text-sm text-[#051C42] placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="h-8 rounded-full bg-[#041B44] px-3.5 text-xs font-bold text-white cursor-pointer"
            >
              Buscar
            </button>
          </form>

          {searchQuery.trim() && searchResults.length > 0 && (
            <div className="mb-4 divide-y divide-white/10 rounded-xl border border-white/15 bg-white/5">
              {searchResults.map((result) => (
                <button
                  key={result.id}
                  type="button"
                  onClick={() => {
                    result.onSelect();
                    setMobileMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm text-white hover:bg-white/10 cursor-pointer"
                >
                  <span className="truncate font-medium">{result.title}</span>
                  <span className="ml-2 shrink-0 text-xs text-[#F5B922]">{result.kind}</span>
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {CAPSULE_NAV_ITEMS.map((item) => {
              const IconComp = item.icon;
              const isActive =
                activePage === item.id ||
                (item.id === 'projetos-web' && WEB_PROJECT_SUBPAGES.includes(activePage));
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateAndClose(item.id)}
                  className={`flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#F5B922] text-[#041838]'
                      : 'bg-white/5 text-slate-100 hover:bg-white/15 hover:text-[#FFD43B]'
                  }`}
                >
                  <IconComp className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => navigateAndClose('destaques')}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-white/20 px-3 text-xs font-semibold text-white cursor-pointer"
            >
              <Globe className="h-4 w-4 text-[#F5B922]" aria-hidden="true" />
              <span>Destaques</span>
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose('painel-admin')}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#F5B922] px-3 text-xs font-extrabold text-[#041838] cursor-pointer"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              <span>Painel Admin</span>
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose('painel-funcionario')}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#F5B922]/50 bg-white/10 px-3 text-xs font-semibold text-white cursor-pointer"
            >
              <Users className="h-4 w-4 text-[#F5B922]" aria-hidden="true" />
              <span>Funcionário</span>
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose('painel-director')}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#F5B922]/50 bg-white/10 px-3 text-xs font-semibold text-[#FFD43B] cursor-pointer"
            >
              <UserCog className="h-4 w-4 text-[#F5B922]" aria-hidden="true" />
              <span>Director</span>
            </button>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => navigateAndClose('contactos')}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#FFD84D] to-[#E59D0A] px-4 py-2 text-sm font-extrabold text-[#041838] cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Contacte-nos</span>
            </button>
            <a
              href={buildWhatsAppUrl(SITE_CONFIG.defaultWhatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-white/25 px-4 py-2 text-sm font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
