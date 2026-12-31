import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  CreditCard,
  Gamepad2,
  HardDrive,
  Headphones,
  Keyboard,
  Laptop,
  Lock,
  MessageCircle,
  Minus,
  Monitor,
  Package,
  Plus,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Truck,
  Tv,
  Wrench,
  X,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatMZN,
  IMAGES,
  STORE_CATEGORIES,
  STORE_CATEGORY_DESCRIPTIONS,
  STORE_PRODUCTS,
  type StoreCategory,
  type StoreProduct,
} from '../data/siteData';
import {
  normalizeOrderCode,
  trackStoreOrder,
  type StoreOrderStatusRecord,
} from '../lib/storeOrderService';
import {
  getCombinedStoreProducts,
  getProductCondition,
  loadConditionOverrides,
  STORE_PRODUCTS_UPDATED_EVENT,
  type CustomStoreProduct,
} from '../lib/storeProductService';
import type { PageId } from '../routes';
import { PageHeader } from './PageHeader';
import { SafeImage } from './SafeImage';
import { useLanguage } from '../i18n/LanguageContext';
import { getIntlLocale } from '../i18n/locales';
import { LocalizedStoreFlyer } from './LocalizedFlyers';
import { getLocalizedMultiLang } from '../lib/autoTranslateService';
import { ScrollReveal } from './ScrollReveal';
import { StoreAdminPanel } from './StoreAdminPanel';
import { StoreCheckoutModal } from './StoreCheckoutModal';

type SortOption = 'featured' | 'price-asc' | 'price-desc';
type StoreTab = 'catalogo' | 'rastreio' | 'admin';

interface StorePageProps {
  productQuantities: Record<string, number>;
  initialProductId?: string | null;
  onClearInitialProduct?: () => void;
  onAddProduct: (product: StoreProduct, quantity: number) => void;
  onNavigate: (page: PageId, serviceTitle?: string) => void;
}

const CATEGORY_ICONS: Record<StoreCategory, typeof Laptop> = {
  'Computadores e Notebooks': Laptop,
  'Televisores e Monitores': Tv,
  'Telefones e Smartphones': Smartphone,
  'Peças e Componentes': Cpu,
  'Periféricos e Acessórios': Keyboard,
  'Impressoras e Consumíveis': Printer,
  'Consolas e Jogos': Gamepad2,
  'Cabos, Adaptadores e Armazenamento': HardDrive,
};

export function StorePage({
  productQuantities,
  initialProductId,
  onClearInitialProduct,
  onAddProduct,
  onNavigate,
}: StorePageProps) {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<StoreTab>('catalogo');
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | StoreCategory>('Todas');
  const [conditionFilter, setConditionFilter] = useState<'todos' | 'Novo' | 'Usado'>('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [stockFilter, setStockFilter] = useState<'todos' | 'em-stock'>('todos');
  const [selectedProduct, setSelectedProduct] = useState<CustomStoreProduct | null>(null);
  const [modalQty, setModalQty] = useState(1);

  // Checkout modal
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState<
    Array<{ id: string; name: string; price: number; quantity: number }>
  >([]);

  // Tracking tab
  const [trackInput, setTrackInput] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<StoreOrderStatusRecord | null>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingNotFound, setTrackingNotFound] = useState(false);

  const [allProducts, setAllProducts] = useState<CustomStoreProduct[]>(() =>
    getCombinedStoreProducts()
  );
  const [conditionOverrides, setConditionOverrides] = useState(() => loadConditionOverrides());

  useEffect(() => {
    const syncProducts = () => {
      setAllProducts(getCombinedStoreProducts());
      setConditionOverrides(loadConditionOverrides());
    };
    window.addEventListener(STORE_PRODUCTS_UPDATED_EVENT, syncProducts);
    window.addEventListener('storage', syncProducts);
    return () => {
      window.removeEventListener(STORE_PRODUCTS_UPDATED_EVENT, syncProducts);
      window.removeEventListener('storage', syncProducts);
    };
  }, []);

  useEffect(() => {
    if (!initialProductId) return;
    const match = allProducts.find((p) => p.id === initialProductId);
    if (match) {
      setSelectedCategory(match.category);
      setSearchTerm('');
      setSelectedProduct(match);
      setModalQty(1);
      setActiveTab('catalogo');
    }
    onClearInitialProduct?.();
  }, [initialProductId, allProducts, onClearInitialProduct]);

  useEffect(() => {
    if (!selectedProduct) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedProduct(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [selectedProduct]);

  const categoryCounts = useMemo(() => {
    const counts: Record<StoreCategory, number> = {
      'Computadores e Notebooks': 0,
      'Televisores e Monitores': 0,
      'Telefones e Smartphones': 0,
      'Peças e Componentes': 0,
      'Periféricos e Acessórios': 0,
      'Impressoras e Consumíveis': 0,
      'Consolas e Jogos': 0,
      'Cabos, Adaptadores e Armazenamento': 0,
    };
    for (const p of allProducts) {
      counts[p.category] += 1;
    }
    return counts;
  }, [allProducts]);

  const conditionCounts = useMemo(() => {
    let novo = 0;
    let usado = 0;
    for (const p of allProducts) {
      if (getProductCondition(p, conditionOverrides) === 'Usado') {
        usado += 1;
      } else {
        novo += 1;
      }
    }
    return { novo, usado, total: allProducts.length };
  }, [allProducts, conditionOverrides]);

  const visibleProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = allProducts.filter((product) => {
      if (selectedCategory !== 'Todas' && product.category !== selectedCategory) return false;
      if (conditionFilter !== 'todos' && getProductCondition(product, conditionOverrides) !== conditionFilter) {
        return false;
      }
      if (stockFilter === 'em-stock' && product.availability !== 'Em stock') return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.shortSummary.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    return filtered;
  }, [allProducts, selectedCategory, conditionFilter, conditionOverrides, searchTerm, sortBy, stockFilter]);

  const openProductModal = (product: StoreProduct) => {
    setSelectedProduct(product);
    setModalQty(1);
  };

  const handleBuyNow = (product: StoreProduct, qty: number) => {
    setCheckoutItems([
      {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: qty,
      },
    ]);
    setSelectedProduct(null);
    setIsCheckoutOpen(true);
  };

  const handleTrackOrder = async (overrideCode?: string) => {
    const code = normalizeOrderCode(overrideCode || trackInput);
    if (!code) return;
    setTrackInput(code);
    setTrackingLoading(true);
    setTrackingNotFound(false);
    try {
      const result = await trackStoreOrder(code);
      if (result) {
        setTrackedOrder(result);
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

  const scrollToCatalog = () => {
    const el = document.getElementById('catalogo-produtos');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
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
              Loja HD Computer
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Modos da loja online"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'catalogo'}
              onClick={() => setActiveTab('catalogo')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'catalogo'
                  ? 'bg-[#0A1628] text-white'
                  : 'text-slate-600 hover:bg-[#F6F8FB] hover:text-[#0A1628]'
              }`}
            >
              Catálogo &amp; Compras
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'rastreio'}
              onClick={() => setActiveTab('rastreio')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'rastreio'
                  ? 'bg-[#0A1628] text-white'
                  : 'text-slate-600 hover:bg-[#F6F8FB] hover:text-[#0A1628]'
              }`}
            >
              Acompanhar Encomenda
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
              Painel de Gestão
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'catalogo' && (
        <>
          <div className="rgb-divider" aria-hidden="true" />
          {/* Visual Proposal Hero Banner matching /assets/aistudio/image_f8e8ec92.png */}
          <section className="relative overflow-hidden bg-[#05142E] text-white">
            <div className="relative w-full px-2 py-3 sm:px-3">
              {/* Proposal Banner Visual Showcase */}
              <div className="relative overflow-hidden rounded-2xl border-2 border-[#C29A42]/40 shadow-2xl bg-[#091D3E]">
                {language === 'pt' ? (
                  <>
                    <SafeImage
                      src={IMAGES.storeBanner}
                      alt="Proposta Visual Loja HD Computer: Computadores, TVs, Telefones e Peças"
                      fallbackTitle="Loja de Computadores, TVs, Telefones e Peças"
                      className="w-full h-auto object-cover max-h-[520px]"
                    />

                    {/* Overlay banner button at bottom right */}
                    <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6">
                      <button
                        type="button"
                        onClick={scrollToCatalog}
                        className="inline-flex items-center gap-2 rounded-full bg-[#F5B922] px-6 py-3 text-sm font-bold text-[#060E1A] shadow-lg transition-transform hover:scale-105 hover:bg-[#E5AA15] cursor-pointer"
                      >
                        <span>Visite a Nossa Loja</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <LocalizedStoreFlyer
                    language={language}
                    onAction={scrollToCatalog}
                  />
                )}
              </div>

              {/* Two Main Condition Categories: NOVO & USADO */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    id: 'Novo' as const,
                    title: 'Produtos Novos',
                    subtitle: 'Artigos selados de fábrica com garantia oficial completa.',
                    count: conditionCounts.novo,
                  },
                  {
                    id: 'Usado' as const,
                    title: 'Produtos Usados',
                    subtitle: 'Semi-novos certificados, higienizados e testados na oficina.',
                    count: conditionCounts.usado,
                  },
                ].map((cond) => {
                  const active = conditionFilter === cond.id;
                  return (
                    <button
                      key={cond.id}
                      type="button"
                      onClick={() => {
                        setConditionFilter(cond.id);
                        setSelectedCategory('Todas');
                        setSearchTerm('');
                        scrollToCatalog();
                      }}
                      className={`flex items-center justify-between gap-3 rounded-xl border-2 p-4 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#F5B922] bg-[#0E2852] shadow-lg'
                          : 'border-[#1E3B6B] bg-[#081B38] hover:border-[#F5B922]/80 hover:bg-[#0C244A]'
                      }`}
                    >
                      <div>
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                            cond.id === 'Novo'
                              ? 'bg-emerald-500 text-[#060E1A]'
                              : 'bg-[#F5B922] text-[#060E1A]'
                          }`}
                        >
                          {cond.id}
                        </span>
                        <h3 className="font-display mt-1.5 text-lg font-bold text-white">
                          {cond.title}
                        </h3>
                        <p className="text-xs text-slate-300">{cond.subtitle}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="font-mono-num block text-2xl font-bold text-[#F5B922]">
                          {cond.count}
                        </span>
                        <span className="text-[10px] text-slate-400">artigos</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 8 Categories Bar from the Visual Proposal */}
              <div className="mt-4">
                <p className="text-center text-xs font-bold uppercase tracking-wider text-[#E7C980] sm:text-left">
                  Categorias em Destaque no Catálogo:
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
                  {STORE_CATEGORIES.map((cat) => {
                    const IconComponent = CATEGORY_ICONS[cat] || Laptop;
                    const isSelected = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat);
                          setSearchTerm('');
                          scrollToCatalog();
                        }}
                        className={`group flex flex-col items-center justify-center rounded-xl border p-3 text-center transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#F5B922] bg-[#0E2852] ring-2 ring-[#F5B922] shadow-md'
                            : 'border-[#1E3B6B] bg-[#081B38] hover:border-[#F5B922]/70 hover:bg-[#0C244A]'
                        }`}
                      >
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
                            isSelected ? 'bg-[#F5B922] text-[#060E1A]' : 'bg-[#122A54] text-[#E7C980] group-hover:text-white'
                          }`}
                        >
                          <IconComponent className="h-5 w-5" />
                        </div>
                        <span className="mt-2 text-[11px] font-semibold leading-tight text-white line-clamp-2">
                          {cat}
                        </span>
                        <span className="mt-1 font-mono-num text-[10px] text-slate-400">
                          {categoryCounts[cat]} {categoryCounts[cat] === 1 ? 'artigo' : 'artigos'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4 Trust Badges from the Proposal */}
              <div className="mt-8 grid grid-cols-2 gap-3 border-t border-[#1C3660] pt-6 sm:grid-cols-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#122B52] text-[#F5B922]">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Garantia de Qualidade</p>
                    <p className="text-[10px] text-slate-400">Artigos certificados</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#122B52] text-[#F5B922]">
                    <Headphones className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Suporte Especializado</p>
                    <p className="text-[10px] text-slate-400">Apoio técnico na oficina</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#122B52] text-[#F5B922]">
                    <CreditCard className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Várias Formas de Pagamento</p>
                    <p className="text-[10px] text-slate-400">M-Pesa, E-Mola, Bancos, POS</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#122B52] text-[#F5B922]">
                    <Truck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Entrega Rápida</p>
                    <p className="text-[10px] text-slate-400">Maputo, Matola e Províncias</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="rgb-divider" aria-hidden="true" />

          {/* Main Products Catalog */}
          <section id="catalogo-produtos" className="bg-white py-3 sm:py-4">
            <div className="w-full px-2 sm:px-3">
              {/* Novo / Usado Prominent Category Switch */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
                <div
                  role="tablist"
                  aria-label="Filtrar por estado: Novo ou Usado"
                  className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F6F8FB] p-1"
                >
                  {[
                    { id: 'todos' as const, label: 'Todos', count: conditionCounts.total },
                    { id: 'Novo' as const, label: 'Novo', count: conditionCounts.novo },
                    { id: 'Usado' as const, label: 'Usado', count: conditionCounts.usado },
                  ].map((tab) => {
                    const active = conditionFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setConditionFilter(tab.id)}
                        className={`inline-flex items-center gap-1.5 rounded-md px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? tab.id === 'Usado'
                              ? 'bg-[#C29A42] text-[#060E1A]'
                              : 'bg-[#0A1628] text-white'
                            : 'text-slate-600 hover:bg-white hover:text-[#0A1628]'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span className="font-mono-num text-[11px] opacity-80">({tab.count})</span>
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs text-slate-500">
                  A mostrar <strong className="text-[#0A1628]">{visibleProducts.length}</strong>{' '}
                  {visibleProducts.length === 1 ? 'artigo' : 'artigos'}
                </span>
              </div>

              {/* Category selector pills & search & sort */}
              <div className="mt-4 flex flex-col gap-5 border-b border-[#E2E8F0] pb-6">
                <div
                  role="tablist"
                  aria-label="Selecionar categoria da loja"
                  className="flex flex-wrap items-center gap-2"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === 'Todas'}
                    onClick={() => {
                      setSelectedCategory('Todas');
                      setSearchTerm('');
                    }}
                    className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      selectedCategory === 'Todas'
                        ? 'border-[#0A1628] bg-[#0A1628] text-white'
                        : 'border-[#CBD5E1] bg-white text-[#0A1628] hover:border-[#0A1628] hover:bg-[#F6F8FB]'
                    }`}
                  >
                    <span>Todas</span>
                    <span
                      className={`font-mono-num text-[11px] tabular-nums ${
                        selectedCategory === 'Todas' ? 'text-[#E7C980]' : 'text-slate-400'
                      }`}
                    >
                      {conditionCounts.total}
                    </span>
                  </button>
                  {STORE_CATEGORIES.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setSelectedCategory(category);
                          setSearchTerm('');
                        }}
                        className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0A1628] bg-[#0A1628] text-white'
                            : 'border-[#CBD5E1] bg-white text-[#0A1628] hover:border-[#0A1628] hover:bg-[#F6F8FB]'
                        }`}
                      >
                        <span>{category}</span>
                        <span
                          className={`font-mono-num text-[11px] tabular-nums ${
                            active ? 'text-[#E7C980]' : 'text-slate-400'
                          }`}
                        >
                          {categoryCounts[category]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder={`Pesquisar em ${selectedCategory}...`}
                      aria-label={`Pesquisar produtos em ${selectedCategory}`}
                      className="h-10 w-full rounded-md border border-[#CBD5E1] bg-white pl-10 pr-4 text-xs text-[#0A1628] placeholder:text-slate-400 transition-colors focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C29A42]/20"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <label htmlFor="filter-stock" className="text-xs font-medium text-slate-600">
                        Disponibilidade:
                      </label>
                      <select
                        id="filter-stock"
                        value={stockFilter}
                        onChange={(e) => setStockFilter(e.target.value as 'todos' | 'em-stock')}
                        className="h-9 rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#0A1628]"
                      >
                        <option value="todos">Todos os artigos</option>
                        <option value="em-stock">Apenas em Stock</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <label htmlFor="store-sort" className="text-xs font-medium text-slate-600">
                        Ordenar:
                      </label>
                      <select
                        id="store-sort"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as SortOption)}
                        className="h-9 rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#0A1628]"
                      >
                        <option value="featured">Em destaque</option>
                        <option value="price-asc">Menor preço</option>
                        <option value="price-desc">Maior preço</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dedicated Active Category Header */}
              <div className="mt-4 flex flex-col gap-1 border-l-2 border-[#C29A42] pl-4">
                <h2 className="font-display text-2xl font-bold text-[#0A1628]">
                  {selectedCategory === 'Todas'
                    ? conditionFilter === 'todos'
                      ? 'Todos os Produtos'
                      : `Produtos — ${conditionFilter}`
                    : `${selectedCategory}${conditionFilter !== 'todos' ? ` (${conditionFilter})` : ''}`}
                </h2>
                <p className="text-xs text-slate-600">
                  {selectedCategory === 'Todas'
                    ? 'Explore todo o catálogo da loja HD Computer dividido entre artigos novos e usados certificados.'
                    : STORE_CATEGORY_DESCRIPTIONS[selectedCategory]}
                </p>
              </div>

              {/* Product Grid */}
              {visibleProducts.length === 0 ? (
                <div className="mt-3 rounded-2xl border border-[#E2E8F0] bg-[#F6F8FB] px-4 py-4 text-center">
                  <p className="font-display text-xl font-semibold text-[#0A1628]">
                    Nenhum produto encontrado em {selectedCategory} para “{searchTerm}”
                  </p>
                  <p className="mt-2 text-xs text-slate-600">
                    Limpe a pesquisa para ver todos os artigos de {selectedCategory} ou mude de categoria acima.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchTerm('');
                        setStockFilter('todos');
                      }}
                      className="rounded-md bg-[#0A1628] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1C3356] cursor-pointer"
                    >
                      Limpar filtros
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('importacao-exportacao')}
                      className="rounded-md border border-[#CBD5E1] bg-white px-5 py-2.5 text-xs font-semibold text-[#0A1628] transition-colors hover:bg-slate-50 cursor-pointer"
                    >
                      Encomendar por importação
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
                  {visibleProducts.map((product, idx) => {
                    const qtyInCart = productQuantities[product.id] ?? 0;
                    return (
                      <ScrollReveal
                        key={product.id}
                        delayMs={(idx % 3) * 60}
                        className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C29A42]/60 hover:shadow-lg"
                      >
                        <button
                          type="button"
                          onClick={() => openProductModal(product)}
                          className="relative aspect-[4/3] w-full overflow-hidden bg-[#F6F8FB] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C29A42]"
                        >
                          <SafeImage
                            src={product.image}
                            alt={product.imageAlt}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                          {(product.aiBadge || product.aiEnhanced) && (
                            <span
                              className="absolute left-2.5 top-2.5 rounded bg-[#0A1628]/90 px-2 py-0.5 text-[10px] font-bold text-[#E7C980] shadow"
                              data-no-translate={product.translations?.badge ? 'true' : undefined}
                            >
                              {product.aiBadge
                                ? getLocalizedMultiLang(product.translations?.badge, language, product.aiBadge)
                                : 'Optimizado por IA'}
                            </span>
                          )}
                          <span
                            className={`absolute right-2.5 top-2.5 rounded px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide shadow ${
                              getProductCondition(product, conditionOverrides) === 'Usado'
                                ? 'bg-[#F5B922] text-[#060E1A]'
                                : 'bg-emerald-600 text-white'
                            }`}
                          >
                            {getProductCondition(product, conditionOverrides)}
                          </span>
                        </button>

                        <div className="flex flex-1 flex-col p-6">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#87631B]">
                              {product.category}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 font-medium ${
                                product.availability === 'Em stock'
                                  ? 'text-emerald-700'
                                  : 'text-slate-600'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  product.availability === 'Em stock'
                                    ? 'bg-emerald-600'
                                    : 'bg-[#C29A42]'
                                }`}
                                aria-hidden="true"
                              />
                              {product.availability}
                            </span>
                          </div>

                          <p className="mt-2 text-xs text-slate-400">
                            {product.brand} · <span className="font-mono-num">{product.sku}</span>
                          </p>

                          <button
                            type="button"
                            onClick={() => openProductModal(product)}
                            className="mt-1.5 text-left cursor-pointer"
                          >
                            <h3
                              className="font-display text-lg font-bold leading-snug text-[#0A1628] transition-colors group-hover:text-[#87631B]"
                              data-no-translate={product.translations?.name ? 'true' : undefined}
                            >
                              {getLocalizedMultiLang(product.translations?.name, language, product.name)}
                            </h3>
                          </button>

                          <p
                            className="mt-2.5 flex-1 text-xs leading-relaxed text-slate-600"
                            data-no-translate={product.translations?.shortSummary ? 'true' : undefined}
                          >
                            {getLocalizedMultiLang(product.translations?.shortSummary, language, product.shortSummary)}
                          </p>

                          <div className="mt-5 border-t border-[#E2E8F0] pt-4">
                            <div className="flex items-baseline justify-between gap-3">
                              <div>
                                <p className="text-[11px] font-medium text-slate-500">
                                  Preço de venda
                                </p>
                                <p className="font-mono-num text-xl font-bold text-[#0A1628] tabular-nums">
                                  {formatMZN(product.price)}
                                </p>
                              </div>
                              <p
                                className="text-[11px] text-slate-500"
                                data-no-translate={product.translations?.warranty ? 'true' : undefined}
                              >
                                {getLocalizedMultiLang(product.translations?.warranty, language, product.warranty)}
                              </p>
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => openProductModal(product)}
                                className="inline-flex min-h-[38px] items-center justify-center rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0A1628] transition-colors hover:border-[#0A1628] hover:bg-[#F6F8FB] cursor-pointer"
                              >
                                Ver detalhes
                              </button>

                              <button
                                type="button"
                                onClick={() => handleBuyNow(product, 1)}
                                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md bg-[#0A1628] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1C3356] cursor-pointer"
                              >
                                <ShoppingBag className="h-3.5 w-3.5 text-[#E7C980]" />
                                <span>Encomendar</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </ScrollReveal>
                    );
                  })}
                </div>
              )}

              {/* PC Configurator & Custom Imports Banner */}
              <ScrollReveal className="mt-3 flex flex-col justify-between gap-3 rounded-2xl bg-[#0A1628] p-3 text-white sm:flex-row sm:items-center sm:p-4">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold text-[#E7C980]">
                    Oficina Especializada &amp; Montagem Personalizada
                  </p>
                  <h2 className="font-display mt-2 text-2xl font-bold text-white">
                    Procura um Computador Personalizado ou Peça Sob Encomenda?
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    Utilize o nosso configurador online para montar desktops Gaming, Workstations de arquitetura, edição ou escritórios com preços instantâneos em Meticais.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => onNavigate('montagem-pcs')}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#C29A42] px-5 py-2.5 text-xs font-bold text-[#060E1A] transition-colors hover:bg-[#D4B05C] cursor-pointer"
                  >
                    Abrir Configurador de PCs
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('importacao-exportacao')}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-white/25 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer"
                  >
                    Importação Internacional
                  </button>
                </div>
              </ScrollReveal>
            </div>
          </section>
        </>
      )}

      {/* Rastreio de Encomenda Tab */}
      {activeTab === 'rastreio' && (
        <>
          <div className="rgb-divider" aria-hidden="true" />
          <section className="bg-white py-3 sm:py-4">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <div className="text-center">
              <span className="rounded bg-[#0A1628] px-3 py-1 text-xs font-semibold text-[#E7C980]">
                Consulta Pública de Encomenda
              </span>
              <h2 className="font-display mt-3 text-3xl font-bold text-[#0A1628]">
                Acompanhe o Estado da Sua Encomenda
              </h2>
              <p className="mt-2 text-xs text-slate-600">
                Insira o código único da encomenda gerado no checkout online (ex.: HDC-LOJA-2026-XXXX) para consultar o andamento em tempo real.
              </p>
            </div>

            {/* Input Form */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="Insira o código (ex.: HDC-LOJA-2026-4A2B)"
                className="h-11 flex-1 rounded-md border border-[#CBD5E1] bg-white px-4 text-xs font-mono-num font-semibold text-[#0A1628] placeholder:font-sans focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C29A42]/20"
              />
              <button
                type="button"
                onClick={() => handleTrackOrder()}
                disabled={trackingLoading}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#0A1628] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1C3356] disabled:opacity-60 cursor-pointer"
              >
                {trackingLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                <span>Consultar</span>
              </button>
            </div>

            {trackingNotFound && (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 text-center">
                Não encontramos nenhuma encomenda com o código “<strong>{trackInput}</strong>”. Verifique o código recebido ou contacte o suporte comercial HD Computer.
              </div>
            )}

            {trackedOrder && (
              <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                  <div>
                    <span className="text-xs text-slate-500">Código da Encomenda</span>
                    <h3 className="font-mono-num text-xl font-bold text-[#0A1628]">
                      {trackedOrder.orderCode}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-3 py-1 text-xs font-bold ${
                        trackedOrder.orderStatus === 'Concluído'
                          ? 'bg-emerald-100 text-emerald-800'
                          : trackedOrder.orderStatus === 'Pendente'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {trackedOrder.orderStatus}
                    </span>
                    <span
                      className={`rounded px-3 py-1 text-xs font-bold ${
                        trackedOrder.paymentStatus === 'Confirmado'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {trackedOrder.paymentStatus === 'Confirmado' ? 'Pago' : 'Aguardando Pagamento'}
                    </span>
                  </div>
                </div>

                {/* Summary details */}
                <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
                  <div>
                    <dt className="text-slate-500">Artigos Encomendados:</dt>
                    <dd className="font-medium text-[#0A1628] mt-0.5">{trackedOrder.itemsSummary}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Valor Total:</dt>
                    <dd className="font-mono-num font-bold text-base text-[#87631B] mt-0.5">
                      {formatMZN(trackedOrder.totalAmount)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Método de Entrega:</dt>
                    <dd className="font-medium text-[#0A1628] mt-0.5">{trackedOrder.deliveryMethod}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Forma de Pagamento:</dt>
                    <dd className="font-medium text-[#0A1628] mt-0.5">{trackedOrder.paymentMethod}</dd>
                  </div>
                </dl>

                {/* Timeline */}
                <div className="mt-8 border-t border-[#E2E8F0] pt-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#87631B]">
                    Histórico de Atualizações
                  </h4>
                  <ul className="mt-4 space-y-3">
                    {trackedOrder.history.map((h, i) => (
                      <li key={i} className="flex items-start gap-3 text-xs">
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[#0A1628]">
                          <Clock className="h-3 w-3" />
                        </div>
                        <div>
                          <p className="font-semibold text-[#0A1628]">{h.action}</p>
                          <p className="text-slate-600">{h.note}</p>
                          <span className="text-[10px] text-slate-400">
                            {new Date(h.dateIso).toLocaleString(getIntlLocale(language))} · {h.author}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </section>
        </>
      )}

      {/* Admin Panel Tab */}
      {activeTab === 'admin' && (
        <>
          <div className="rgb-divider" aria-hidden="true" />
          <section className="bg-white py-3">
          <div className="w-full px-2 sm:px-3">
            <StoreAdminPanel />
          </div>
        </section>
        </>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1A]/75 p-4 backdrop-blur-xs"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E2E8F0] bg-[#0A1628] px-6 py-4 text-white">
              <div className="min-w-0 pr-4">
                <p className="text-xs font-medium text-[#E7C980]">
                  {getProductCondition(selectedProduct, conditionOverrides)} ·{' '}
                  {selectedProduct.category} ·{' '}
                  <span className="font-mono-num">{selectedProduct.sku}</span>
                </p>
                <h3
                  id="product-modal-title"
                  className="font-display truncate text-lg font-semibold sm:text-xl"
                  data-no-translate={selectedProduct.translations?.name ? 'true' : undefined}
                >
                  {getLocalizedMultiLang(selectedProduct.translations?.name, language, selectedProduct.name)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="Fechar detalhes do produto"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/15 text-white transition-colors hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="aspect-[4/3] overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F6F8FB]">
                  <SafeImage
                    src={selectedProduct.image}
                    alt={selectedProduct.imageAlt}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="mt-4 space-y-2.5 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-4 text-xs text-slate-600">
                  <div className="flex items-center gap-2 font-medium text-[#0A1628]">
                    <ShieldCheck className="h-4 w-4 text-[#87631B]" aria-hidden="true" />
                    <span data-no-translate={selectedProduct.translations?.warranty ? 'true' : undefined}>
                      {getLocalizedMultiLang(selectedProduct.translations?.warranty, language, selectedProduct.warranty)}
                    </span>{' '}
                    · {selectedProduct.availability}
                  </div>
                  {selectedProduct.workshopNote && (
                    <div className="flex items-start gap-2 pt-1 border-t border-[#E2E8F0]">
                      <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#87631B]" aria-hidden="true" />
                      <span data-no-translate={selectedProduct.translations?.workshopNote ? 'true' : undefined}>
                        {getLocalizedMultiLang(
                          selectedProduct.translations?.workshopNote,
                          language,
                          selectedProduct.workshopNote
                        )}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col lg:col-span-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {selectedProduct.brand}
                    </p>
                    <p className="font-mono-num mt-0.5 text-2xl font-bold text-[#0A1628] tabular-nums sm:text-3xl">
                      {formatMZN(selectedProduct.price)}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      selectedProduct.availability === 'Em stock'
                        ? 'text-emerald-700'
                        : 'text-[#87631B]'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        selectedProduct.availability === 'Em stock'
                          ? 'bg-emerald-600'
                          : 'bg-[#C29A42]'
                      }`}
                      aria-hidden="true"
                    />
                    {selectedProduct.availability}
                  </span>
                </div>

                <p
                  className="mt-4 text-xs leading-relaxed text-slate-600"
                  data-no-translate={selectedProduct.translations?.description ? 'true' : undefined}
                >
                  {getLocalizedMultiLang(
                    selectedProduct.translations?.description,
                    language,
                    selectedProduct.description
                  )}
                </p>

                <div className="mt-6">
                  <h4 className="text-xs font-semibold text-[#0A1628]">
                    Especificações principais
                  </h4>
                  <dl className="mt-2.5 divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-[#F6F8FB]">
                    {selectedProduct.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="grid grid-cols-1 gap-1 px-4 py-2 sm:grid-cols-12 sm:gap-3"
                      >
                        <dt className="text-xs font-semibold text-slate-500 sm:col-span-4">
                          {spec.label}
                        </dt>
                        <dd className="text-xs font-medium text-[#0A1628] sm:col-span-8">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* Quantity & Actions */}
                <div className="mt-7 flex flex-col gap-3 border-t border-[#E2E8F0] pt-5 sm:flex-row sm:items-center">
                  <div className="flex items-center justify-between rounded-md border border-[#CBD5E1] bg-white px-2 py-1 sm:w-32">
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                      aria-label="Diminuir quantidade"
                      className="inline-flex h-8 w-8 items-center justify-center rounded text-[#0A1628] transition-colors hover:bg-[#F6F8FB] cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="font-mono-num text-xs font-semibold text-[#0A1628] tabular-nums">
                      {modalQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => Math.min(20, q + 1))}
                      aria-label="Aumentar quantidade"
                      className="inline-flex h-8 w-8 items-center justify-center rounded text-[#0A1628] transition-colors hover:bg-[#F6F8FB] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBuyNow(selectedProduct, modalQty)}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md bg-[#0A1628] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1C3356] cursor-pointer"
                  >
                    <ShoppingBag className="h-4 w-4 text-[#E7C980]" aria-hidden="true" />
                    Finalizar Encomenda ·{' '}
                    <span className="font-mono-num tabular-nums">
                      {formatMZN(selectedProduct.price * modalQty)}
                    </span>
                  </button>

                  <a
                    href={buildWhatsAppUrl(
                      `Olá! Tenho interesse em adquirir na Loja HD Computer:\nProduto: ${selectedProduct.name} (${selectedProduct.sku})\nQuantidade: ${modalQty}\nTotal estimado: ${formatMZN(selectedProduct.price * modalQty)}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#20ba59]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      <StoreCheckoutModal
        isOpen={isCheckoutOpen}
        items={checkoutItems}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderSuccess={(orderCode) => {
          setTrackInput(orderCode);
        }}
      />
    </>
  );
}
