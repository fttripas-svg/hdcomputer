import { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Cpu,
  Eye,
  GraduationCap,
  HardDrive,
  Laptop,
  MessageSquare,
  Minus,
  Monitor,
  Package,
  Plus,
  Router,
  Search,
  ShoppingCart,
  Smartphone,
  Trash2,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react';
import type { WebProjectItem } from '../data/siteData';

interface InDevVisitorPreviewProps {
  project: WebProjectItem;
  onJumpToFeedback: () => void;
}

/* ==================== LOJA ONLINE DEMO DATA ==================== */

interface DemoStoreProduct {
  id: string;
  name: string;
  category: 'Computadores' | 'Acessórios' | 'Redes' | 'Mobilidade';
  priceMt: number;
  stock: number;
  badge?: string;
  icon: 'laptop' | 'monitor' | 'cpu' | 'router' | 'harddrive' | 'smartphone';
  specs: string;
}

const DEMO_STORE_PRODUCTS: DemoStoreProduct[] = [
  {
    id: 'p1',
    name: 'Portátil Lenovo ThinkPad E14 Gen 5',
    category: 'Computadores',
    priceMt: 68500,
    stock: 9,
    badge: 'Mais vendido',
    icon: 'laptop',
    specs: 'Core i5 · 16GB RAM · 512GB NVMe · 14" FHD',
  },
  {
    id: 'p2',
    name: 'Monitor Dell 24" IPS Profissional',
    category: 'Computadores',
    priceMt: 16900,
    stock: 14,
    icon: 'monitor',
    specs: '1920x1080 · 75Hz · HDMI / DisplayPort',
  },
  {
    id: 'p3',
    name: 'SSD Kingston NV2 1TB M.2 NVMe',
    category: 'Acessórios',
    priceMt: 5950,
    stock: 22,
    badge: 'Promoção',
    icon: 'harddrive',
    specs: 'PCIe 4.0 · Leitura até 3500MB/s',
  },
  {
    id: 'p4',
    name: 'Router TP-Link Archer AX53 Wi-Fi 6',
    category: 'Redes',
    priceMt: 6400,
    stock: 7,
    icon: 'router',
    specs: 'Dual Band AX3000 · 4 Antenas · Gigabit',
  },
  {
    id: 'p5',
    name: 'Kit Teclado + Rato Sem Fios Logitech MK270',
    category: 'Acessórios',
    priceMt: 2850,
    stock: 18,
    icon: 'cpu',
    specs: 'USB 2.4GHz · Autonomia até 36 meses',
  },
  {
    id: 'p6',
    name: 'UPS APC Back-UPS 700VA',
    category: 'Mobilidade',
    priceMt: 7200,
    stock: 5,
    badge: 'Stock limitado',
    icon: 'smartphone',
    specs: 'Protecção contra picos · 4 Tomadas',
  },
];

const DEMO_STORE_ORDERS = [
  {
    code: 'LOJ-2026-1042',
    customer: 'Cliente Demo A.',
    items: 'Portátil ThinkPad E14 + SSD 1TB',
    totalMt: 74450,
    payment: 'M-Pesa',
    status: 'Em entrega' as const,
    step: 2,
  },
  {
    code: 'LOJ-2026-1041',
    customer: 'Empresa Demo Lda',
    items: '2× Monitor Dell 24" IPS',
    totalMt: 33800,
    payment: 'Transferência',
    status: 'Em preparação' as const,
    step: 1,
  },
  {
    code: 'LOJ-2026-1039',
    customer: 'Cliente Demo M.',
    items: 'Router Wi-Fi 6 Archer AX53',
    totalMt: 6400,
    payment: 'e-Mola',
    status: 'Entregue' as const,
    step: 3,
  },
];

function formatMt(value: number): string {
  return `${value.toLocaleString('pt-MZ')} MT`;
}

function ProductIcon({ type }: { type: DemoStoreProduct['icon'] }) {
  const cls = 'h-7 w-7 text-[#E7C980]';
  switch (type) {
    case 'laptop':
      return <Laptop className={cls} aria-hidden="true" />;
    case 'monitor':
      return <Monitor className={cls} aria-hidden="true" />;
    case 'harddrive':
      return <HardDrive className={cls} aria-hidden="true" />;
    case 'router':
      return <Router className={cls} aria-hidden="true" />;
    case 'smartphone':
      return <Smartphone className={cls} aria-hidden="true" />;
    default:
      return <Cpu className={cls} aria-hidden="true" />;
  }
}

/* ==================== SISTEMA ESCOLAR DEMO DATA ==================== */

interface DemoStudent {
  id: string;
  code: string;
  name: string;
  gradeClass: '10.ª A' | '11.ª B' | '12.ª A';
  status: 'Activo' | 'Transferido';
  t1: number;
  t2: number;
  exam: number;
  tuition: 'Regularizada' | 'Em aberto';
}

const DEMO_STUDENTS: DemoStudent[] = [
  { id: 's1', code: 'AL-2026-001', name: 'Amina Mussá', gradeClass: '10.ª A', status: 'Activo', t1: 15.5, t2: 16.0, exam: 15.0, tuition: 'Regularizada' },
  { id: 's2', code: 'AL-2026-002', name: 'Bruno Cossa', gradeClass: '10.ª A', status: 'Activo', t1: 12.0, t2: 13.5, exam: 11.5, tuition: 'Regularizada' },
  { id: 's3', code: 'AL-2026-003', name: 'Celso Macamo', gradeClass: '11.ª B', status: 'Activo', t1: 9.5, t2: 11.0, exam: 10.5, tuition: 'Em aberto' },
  { id: 's4', code: 'AL-2026-004', name: 'Dália Nhantumbo', gradeClass: '11.ª B', status: 'Activo', t1: 17.0, t2: 16.5, exam: 17.5, tuition: 'Regularizada' },
  { id: 's5', code: 'AL-2026-005', name: 'Emanuel Sitoe', gradeClass: '12.ª A', status: 'Activo', t1: 13.0, t2: 12.5, exam: 14.0, tuition: 'Regularizada' },
  { id: 's6', code: 'AL-2026-006', name: 'Fátima Mondlane', gradeClass: '12.ª A', status: 'Activo', t1: 14.5, t2: 15.0, exam: 14.0, tuition: 'Em aberto' },
];

const DEMO_SCHEDULE = [
  { time: '07:30 – 08:15', mon: 'Matemática (10.ª A)', tue: 'Física (11.ª B)', wed: 'Português (12.ª A)', thu: 'TIC (10.ª A)' },
  { time: '08:25 – 09:10', mon: 'Português (10.ª A)', tue: 'Química (11.ª B)', wed: 'Matemática (12.ª A)', thu: 'Inglês (11.ª B)' },
  { time: '09:30 – 10:15', mon: 'TIC (12.ª A)', tue: 'Matemática (10.ª A)', wed: 'Biologia (11.ª B)', thu: 'Física (12.ª A)' },
  { time: '10:25 – 11:10', mon: 'História (11.ª B)', tue: 'Inglês (10.ª A)', wed: 'TIC (11.ª B)', thu: 'Matemática (12.ª A)' },
];

/* ==================== LOJA ONLINE PREVIEW ==================== */

function LojaOnlineVisitorApp() {
  type StoreTab = 'catalogo' | 'carrinho' | 'pedidos' | 'admin';
  const [tab, setTab] = useState<StoreTab>('catalogo');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'Todas' | DemoStoreProduct['category']>('Todas');
  const [cart, setCart] = useState<Record<string, number>>({ p3: 1 });
  const [deliveryMethod, setDeliveryMethod] = useState<'maputo' | 'loja'>('maputo');
  const [paymentMethod, setPaymentMethod] = useState<'M-Pesa' | 'e-Mola' | 'Transferência'>('M-Pesa');
  const [simulatedOrderCode, setSimulatedOrderCode] = useState<string | null>(null);
  const [selectedOrderCode, setSelectedOrderCode] = useState(DEMO_STORE_ORDERS[0].code);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DEMO_STORE_PRODUCTS.filter((p) => {
      const matchCat = category === 'Todas' || p.category === category;
      const matchQ =
        !q || p.name.toLowerCase().includes(q) || p.specs.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [search, category]);

  const cartEntries = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const product = DEMO_STORE_PRODUCTS.find((p) => p.id === id);
        return product ? { product, qty } : null;
      })
      .filter((x): x is { product: DemoStoreProduct; qty: number } => Boolean(x));
  }, [cart]);

  const cartCount = cartEntries.reduce((acc, item) => acc + item.qty, 0);
  const subtotal = cartEntries.reduce((acc, item) => acc + item.product.priceMt * item.qty, 0);
  const shipping = cartEntries.length > 0 && deliveryMethod === 'maputo' ? 350 : 0;
  const grandTotal = subtotal + shipping;

  const addToCart = (product: DemoStoreProduct) => {
    setSimulatedOrderCode(null);
    setCart((prev) => ({ ...prev, [product.id]: (prev[product.id] ?? 0) + 1 }));
    setAddedToast(`"${product.name}" adicionado ao carrinho demo.`);
    window.setTimeout(() => setAddedToast(null), 2200);
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[id] ?? 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: Math.min(next, 20) };
    });
  };

  const handleSimulatedCheckout = () => {
    const code = `DEMO-${Math.floor(1000 + Math.random() * 9000)}`;
    setSimulatedOrderCode(code);
  };

  const trackedOrder =
    DEMO_STORE_ORDERS.find((o) => o.code === selectedOrderCode) ?? DEMO_STORE_ORDERS[0];

  const orderSteps = ['Confirmado', 'Em preparação', 'Em entrega', 'Entregue'];

  return (
    <div className="bg-white">
      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F6F8FB] px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: 'catalogo' as const, label: 'Montra & Catálogo', icon: Package },
            { id: 'carrinho' as const, label: `Carrinho (${cartCount})`, icon: ShoppingCart },
            { id: 'pedidos' as const, label: 'Estado do Pedido', icon: Truck },
            { id: 'admin' as const, label: 'Painel Admin (Preview)', icon: BarChart3 },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0A1628] text-[#E7C980]'
                    : 'text-slate-600 hover:bg-white hover:text-[#0A1628]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>

        {addedToast && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {addedToast}
          </span>
        )}
      </div>

      {/* TAB: CATALOGO */}
      {tab === 'catalogo' && (
        <div className="p-3 sm:p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Pesquisar portátil, monitor, router..."
                className="w-full rounded-md border border-[#CBD5E1] bg-white py-1.5 pl-9 pr-3 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#C29A42] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {(['Todas', 'Computadores', 'Acessórios', 'Redes', 'Mobilidade'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      category === cat
                        ? 'border-[#0A1628] bg-[#0A1628] text-white'
                        : 'border-[#E2E8F0] bg-[#F6F8FB] text-slate-600 hover:border-[#C29A42]'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-lg border border-[#E2E8F0] bg-white p-3 transition-colors hover:border-[#C29A42]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#0A1628]">
                      <ProductIcon type={product.icon} />
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-medium text-slate-500">{product.category}</p>
                      {product.badge && (
                        <span className="inline-block text-[11px] font-semibold text-[#87631B]">
                          {product.badge}
                        </span>
                      )}
                    </div>
                  </div>

                  <h4 className="mt-2.5 text-sm font-semibold text-[#0A1628]">{product.name}</h4>
                  <p className="mt-0.5 text-xs text-slate-500">{product.specs}</p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#E2E8F0] pt-2.5">
                  <div>
                    <p className="font-mono-num text-sm font-bold text-[#0A1628]">
                      {formatMt(product.priceMt)}
                    </p>
                    <p className="text-[11px] text-slate-500">Stock: {product.stock} un.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(product)}
                    className="inline-flex items-center gap-1 rounded-md bg-[#C29A42] px-3 py-1.5 text-xs font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Adicionar
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-500">
              Nenhum produto encontrado para “{search}”.
            </p>
          )}
        </div>
      )}

      {/* TAB: CARRINHO */}
      {tab === 'carrinho' && (
        <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-2">
            {cartEntries.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F6F8FB] p-6 text-center">
                <ShoppingCart className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium text-[#0A1628]">
                  O seu carrinho de demonstração está vazio.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('catalogo')}
                  className="mt-3 rounded-md bg-[#0A1628] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  Voltar ao catálogo
                </button>
              </div>
            ) : (
              cartEntries.map(({ product, qty }) => (
                <div
                  key={product.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#0A1628]">
                      <ProductIcon type={product.icon} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0A1628]">
                        {product.name}
                      </p>
                      <p className="font-mono-num text-xs text-slate-600">
                        {formatMt(product.priceMt)} cada
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-white">
                      <button
                        type="button"
                        onClick={() => updateQty(product.id, -1)}
                        aria-label="Reduzir quantidade"
                        className="p-1.5 text-slate-600 hover:text-[#0A1628] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-mono-num w-8 text-center text-xs font-semibold text-[#0A1628]">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(product.id, 1)}
                        aria-label="Aumentar quantidade"
                        className="p-1.5 text-slate-600 hover:text-[#0A1628] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="font-mono-num w-24 text-right text-xs font-bold text-[#0A1628]">
                      {formatMt(product.priceMt * qty)}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(product.id, -qty)}
                      aria-label="Remover item"
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="lg:col-span-4 rounded-lg border border-[#E2E8F0] bg-[#0A1628] p-3 text-white">
            <h4 className="font-display text-base font-semibold text-[#E7C980]">
              Resumo do Pedido (Simulação)
            </h4>

            <div className="mt-3 space-y-2 text-xs">
              <div>
                <p className="text-slate-300 mb-1">Entrega</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('maputo')}
                    className={`rounded border px-2 py-1.5 font-medium cursor-pointer ${
                      deliveryMethod === 'maputo'
                        ? 'border-[#C29A42] bg-[#C29A42]/20 text-[#E7C980]'
                        : 'border-white/15 text-slate-300'
                    }`}
                  >
                    Maputo (+350 MT)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('loja')}
                    className={`rounded border px-2 py-1.5 font-medium cursor-pointer ${
                      deliveryMethod === 'loja'
                        ? 'border-[#C29A42] bg-[#C29A42]/20 text-[#E7C980]'
                        : 'border-white/15 text-slate-300'
                    }`}
                  >
                    Levantar (Grátis)
                  </button>
                </div>
              </div>

              <div>
                <p className="text-slate-300 mb-1">Pagamento simulado</p>
                <div className="grid grid-cols-3 gap-1">
                  {(['M-Pesa', 'e-Mola', 'Transferência'] as const).map((pm) => (
                    <button
                      key={pm}
                      type="button"
                      onClick={() => setPaymentMethod(pm)}
                      className={`rounded border px-1.5 py-1.5 text-[11px] font-medium cursor-pointer ${
                        paymentMethod === pm
                          ? 'border-[#C29A42] bg-[#C29A42] text-[#060E1A]'
                          : 'border-white/15 text-slate-300'
                      }`}
                    >
                      {pm}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/10 pt-2 space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Subtotal</span>
                  <span className="font-mono-num">{formatMt(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Entrega</span>
                  <span className="font-mono-num">{formatMt(shipping)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-white pt-1 border-t border-white/10">
                  <span>Total</span>
                  <span className="font-mono-num text-[#E7C980]">{formatMt(grandTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={cartEntries.length === 0}
                onClick={handleSimulatedCheckout}
                className="mt-2 w-full rounded-md bg-[#C29A42] py-2 text-xs font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C] disabled:opacity-40 cursor-pointer"
              >
                Simular Finalização ({paymentMethod})
              </button>

              {simulatedOrderCode && (
                <div className="rounded-md border border-emerald-400/40 bg-emerald-500/15 p-2.5 text-emerald-100">
                  <p className="font-semibold">Pedido simulado criado: {simulatedOrderCode}</p>
                  <p className="mt-0.5 text-[11px] text-emerald-200/90">
                    Nenhuma cobrança ou gravação real foi efectuada. Esta é apenas uma demonstração
                    do fluxo de compra.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: ESTADO DO PEDIDO */}
      {tab === 'pedidos' && (
        <div className="p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {DEMO_STORE_ORDERS.map((order) => (
              <button
                key={order.code}
                type="button"
                onClick={() => setSelectedOrderCode(order.code)}
                className={`rounded-md border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  selectedOrderCode === order.code
                    ? 'border-[#0A1628] bg-[#0A1628] text-[#E7C980]'
                    : 'border-[#E2E8F0] bg-[#F6F8FB] text-slate-700 hover:border-[#C29A42]'
                }`}
              >
                {order.code} · {order.status}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2.5">
              <div>
                <p className="font-mono-num text-xs font-semibold text-[#87631B]">
                  {trackedOrder.code}
                </p>
                <h4 className="text-sm font-semibold text-[#0A1628]">{trackedOrder.items}</h4>
              </div>
              <div className="text-right text-xs">
                <p className="font-mono-num font-bold text-[#0A1628]">
                  {formatMt(trackedOrder.totalMt)}
                </p>
                <p className="text-slate-500">{trackedOrder.payment}</p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {orderSteps.map((stepLabel, idx) => {
                const done = idx <= trackedOrder.step;
                return (
                  <div
                    key={stepLabel}
                    className={`rounded-md border p-2.5 text-xs ${
                      done
                        ? 'border-[#C29A42] bg-white text-[#0A1628]'
                        : 'border-[#E2E8F0] bg-slate-50 text-slate-400'
                    }`}
                  >
                    <p className="font-mono-num font-semibold text-[11px]">0{idx + 1}</p>
                    <p className="mt-0.5 font-semibold">{stepLabel}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB: ADMIN PREVIEW */}
      {tab === 'admin' && (
        <div className="p-3 sm:p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: 'Encomendas Hoje', value: '14', icon: ShoppingCart },
              { label: 'Receita Estimada', value: '184.600 MT', icon: TrendingUp },
              { label: 'Stock Baixo', value: '3 itens', icon: Package },
              { label: 'Taxa Conversão', value: '4,8%', icon: BarChart3 },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-3"
                >
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-medium">{kpi.label}</span>
                    <Icon className="h-4 w-4 text-[#A67F2C]" aria-hidden="true" />
                  </div>
                  <p className="font-mono-num mt-1 text-base font-bold text-[#0A1628]">
                    {kpi.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="overflow-x-auto rounded-lg border border-[#E2E8F0]">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F6F8FB] text-slate-600">
                  <th className="px-3 py-2 font-semibold">Código</th>
                  <th className="px-3 py-2 font-semibold">Cliente</th>
                  <th className="px-3 py-2 font-semibold">Produtos</th>
                  <th className="px-3 py-2 font-semibold">Pagamento</th>
                  <th className="px-3 py-2 font-semibold">Estado</th>
                  <th className="px-3 py-2 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {DEMO_STORE_ORDERS.map((o) => (
                  <tr key={o.code} className="hover:bg-[#F6F8FB]/70">
                    <td className="font-mono-num px-3 py-2 font-semibold text-[#87631B]">
                      {o.code}
                    </td>
                    <td className="px-3 py-2 text-[#0A1628]">{o.customer}</td>
                    <td className="px-3 py-2 text-slate-600">{o.items}</td>
                    <td className="px-3 py-2 text-slate-600">{o.payment}</td>
                    <td className="px-3 py-2 font-medium text-[#0A1628]">{o.status}</td>
                    <td className="font-mono-num px-3 py-2 text-right font-semibold text-[#0A1628]">
                      {formatMt(o.totalMt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== SISTEMA ESCOLAR PREVIEW ==================== */

function SistemaEscolarVisitorApp() {
  type SchoolTab = 'secretaria' | 'alunos' | 'pautas' | 'assiduidade';
  const [tab, setTab] = useState<SchoolTab>('secretaria');
  const [studentQuery, setStudentQuery] = useState('');
  const [classFilter, setClassFilter] = useState<'Todas' | '10.ª A' | '11.ª B' | '12.ª A'>('Todas');
  const [attendance, setAttendance] = useState<Record<string, 'Presente' | 'Atraso' | 'Falta'>>({
    s1: 'Presente',
    s2: 'Presente',
    s3: 'Atraso',
    s4: 'Presente',
    s5: 'Presente',
    s6: 'Falta',
  });

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    return DEMO_STUDENTS.filter((st) => {
      const matchClass = classFilter === 'Todas' || st.gradeClass === classFilter;
      const matchQ =
        !q || st.name.toLowerCase().includes(q) || st.code.toLowerCase().includes(q);
      return matchClass && matchQ;
    });
  }, [studentQuery, classFilter]);

  const presentCount = Object.values(attendance).filter((v) => v === 'Presente').length;
  const lateCount = Object.values(attendance).filter((v) => v === 'Atraso').length;
  const absentCount = Object.values(attendance).filter((v) => v === 'Falta').length;

  return (
    <div className="bg-white">
      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-[#E2E8F0] bg-[#F6F8FB] px-3 py-2">
        {[
          { id: 'secretaria' as const, label: 'Painel Secretaria', icon: Calendar },
          { id: 'alunos' as const, label: 'Alunos & Turmas', icon: Users },
          { id: 'pautas' as const, label: 'Pautas & Notas', icon: BookOpen },
          { id: 'assiduidade' as const, label: 'Assiduidade & Portal', icon: ClipboardCheck },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#0A1628] text-[#E7C980]'
                  : 'text-slate-600 hover:bg-white hover:text-[#0A1628]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB: SECRETARIA */}
      {tab === 'secretaria' && (
        <div className="p-3 sm:p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: 'Alunos Inscritos', value: '642', icon: GraduationCap },
              { label: 'Docentes Activos', value: '38', icon: Users },
              { label: 'Turmas', value: '24', icon: BookOpen },
              { label: 'Presença Média', value: '94,2%', icon: Clock },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-3"
                >
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-medium">{kpi.label}</span>
                    <Icon className="h-4 w-4 text-[#A67F2C]" aria-hidden="true" />
                  </div>
                  <p className="font-mono-num mt-1 text-base font-bold text-[#0A1628]">
                    {kpi.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="overflow-x-auto rounded-lg border border-[#E2E8F0]">
            <table className="w-full min-w-[560px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#0A1628] text-[#E7C980]">
                  <th className="px-3 py-2 font-semibold">Horário</th>
                  <th className="px-3 py-2 font-semibold">Segunda</th>
                  <th className="px-3 py-2 font-semibold">Terça</th>
                  <th className="px-3 py-2 font-semibold">Quarta</th>
                  <th className="px-3 py-2 font-semibold">Quinta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {DEMO_SCHEDULE.map((row) => (
                  <tr key={row.time} className="hover:bg-[#F6F8FB]">
                    <td className="font-mono-num px-3 py-2 font-semibold text-[#0A1628]">
                      {row.time}
                    </td>
                    <td className="px-3 py-2 text-slate-700">{row.mon}</td>
                    <td className="px-3 py-2 text-slate-700">{row.tue}</td>
                    <td className="px-3 py-2 text-slate-700">{row.wed}</td>
                    <td className="px-3 py-2 text-slate-700">{row.thu}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: ALUNOS */}
      {tab === 'alunos' && (
        <div className="p-3 sm:p-4 space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
                placeholder="Pesquisar aluno ou código..."
                className="w-full rounded-md border border-[#CBD5E1] bg-white py-1.5 pl-9 pr-3 text-sm text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {(['Todas', '10.ª A', '11.ª B', '12.ª A'] as const).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setClassFilter(cls)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    classFilter === cls
                      ? 'border-[#0A1628] bg-[#0A1628] text-white'
                      : 'border-[#E2E8F0] bg-[#F6F8FB] text-slate-600'
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[#E2E8F0]">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F6F8FB] text-slate-600">
                  <th className="px-3 py-2 font-semibold">Código</th>
                  <th className="px-3 py-2 font-semibold">Nome do Aluno</th>
                  <th className="px-3 py-2 font-semibold">Turma</th>
                  <th className="px-3 py-2 font-semibold">Matrícula</th>
                  <th className="px-3 py-2 font-semibold">Propinas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredStudents.map((st) => (
                  <tr key={st.id} className="hover:bg-[#F6F8FB]/70">
                    <td className="font-mono-num px-3 py-2 font-semibold text-[#87631B]">
                      {st.code}
                    </td>
                    <td className="px-3 py-2 font-medium text-[#0A1628]">{st.name}</td>
                    <td className="px-3 py-2 text-slate-600">{st.gradeClass}</td>
                    <td className="px-3 py-2 text-emerald-700 font-medium">{st.status}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`font-medium ${
                          st.tuition === 'Regularizada' ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {st.tuition}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: PAUTAS */}
      {tab === 'pautas' && (
        <div className="p-3 sm:p-4 space-y-2">
          <div className="overflow-x-auto rounded-lg border border-[#E2E8F0]">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F6F8FB] text-slate-600">
                  <th className="px-3 py-2 font-semibold">Aluno</th>
                  <th className="px-3 py-2 font-semibold">Turma</th>
                  <th className="px-3 py-2 text-center font-semibold">Teste 1</th>
                  <th className="px-3 py-2 text-center font-semibold">Teste 2</th>
                  <th className="px-3 py-2 text-center font-semibold">Exame</th>
                  <th className="px-3 py-2 text-center font-semibold">Média</th>
                  <th className="px-3 py-2 text-right font-semibold">Situação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {DEMO_STUDENTS.map((st) => {
                  const avg = (st.t1 + st.t2 + st.exam) / 3;
                  const status =
                    avg >= 14 ? 'Dispensado' : avg >= 10 ? 'Admitido / Aprovado' : 'Em recuperação';
                  return (
                    <tr key={st.id} className="hover:bg-[#F6F8FB]/70">
                      <td className="px-3 py-2 font-medium text-[#0A1628]">{st.name}</td>
                      <td className="px-3 py-2 text-slate-600">{st.gradeClass}</td>
                      <td className="font-mono-num px-3 py-2 text-center text-slate-700">
                        {st.t1.toFixed(1)}
                      </td>
                      <td className="font-mono-num px-3 py-2 text-center text-slate-700">
                        {st.t2.toFixed(1)}
                      </td>
                      <td className="font-mono-num px-3 py-2 text-center text-slate-700">
                        {st.exam.toFixed(1)}
                      </td>
                      <td className="font-mono-num px-3 py-2 text-center font-bold text-[#0A1628]">
                        {avg.toFixed(1)}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <span
                          className={`font-semibold ${
                            avg >= 14
                              ? 'text-emerald-700'
                              : avg >= 10
                              ? 'text-[#87631B]'
                              : 'text-rose-700'
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: ASSIDUIDADE */}
      {tab === 'assiduidade' && (
        <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#0A1628]">
                Marque a chamada (simulação interactiva):
              </span>
              <div className="flex items-center gap-3 font-mono-num">
                <span className="text-emerald-700 font-semibold">Presentes: {presentCount}</span>
                <span className="text-amber-700 font-semibold">Atrasos: {lateCount}</span>
                <span className="text-rose-700 font-semibold">Faltas: {absentCount}</span>
              </div>
            </div>

            <div className="divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0]">
              {DEMO_STUDENTS.map((st) => {
                const state = attendance[st.id] ?? 'Presente';
                return (
                  <div
                    key={st.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#0A1628]">{st.name}</p>
                      <p className="text-[11px] text-slate-500">{st.gradeClass}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {(['Presente', 'Atraso', 'Falta'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAttendance((prev) => ({ ...prev, [st.id]: opt }))}
                          className={`rounded border px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                            state === opt
                              ? opt === 'Presente'
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : opt === 'Atraso'
                                ? 'border-amber-500 bg-amber-500 text-white'
                                : 'border-rose-600 bg-rose-600 text-white'
                              : 'border-[#E2E8F0] bg-[#F6F8FB] text-slate-600'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 rounded-lg border border-[#1C3356] bg-[#0A1628] p-3 text-white">
            <p className="text-[11px] font-semibold text-[#E7C980]">
              Portal do Encarregado (Pré-visualização)
            </p>
            <h4 className="font-display mt-1 text-base font-semibold">Resumo Semanal</h4>
            <ul className="mt-2.5 space-y-2 border-t border-white/10 pt-2.5 text-xs text-slate-200">
              <li className="flex justify-between">
                <span>Próxima avaliação</span>
                <span className="font-semibold text-[#E7C980]">Matemática · Sexta</span>
              </li>
              <li className="flex justify-between">
                <span>Aviso da Direcção</span>
                <span className="text-slate-300">Reunião 14h</span>
              </li>
              <li className="flex justify-between">
                <span>Propinas do mês</span>
                <span className="font-semibold text-emerald-300">Regularizadas</span>
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== MAIN WRAPPER ==================== */

export function InDevVisitorPreview({ project, onJumpToFeedback }: InDevVisitorPreviewProps) {
  return (
    <div
      id="project-visitor-preview"
      className="app-rgb-block overflow-hidden rounded-xl border border-[#C29A42]/60 bg-[#0A1628]"
    >
      {/* Simulated Browser / Visitor Mode Banner */}
      <div className="flex flex-col gap-2 bg-[#0A1628] px-3 py-2.5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded bg-[#C29A42] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-[#060E1A]">
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Modo Visitante
          </span>
          <span className="font-mono-num text-[11px] text-slate-300">
            preview.hdcomputer.co.mz/{project.id}
          </span>
          <span className="text-[11px] text-[#E7C980]">
            · Sistema em desenvolvimento ({project.progress}%)
          </span>
        </div>

        <button
          type="button"
          onClick={onJumpToFeedback}
          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#E7C980]/60 bg-[#E7C980]/10 px-3 py-1.5 text-xs font-semibold text-[#E7C980] transition-colors hover:bg-[#C29A42] hover:text-[#060E1A] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          Deixar feedback
        </button>
      </div>

      {/* Helpful Read-only Notice */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-y border-[#E2E8F0] bg-amber-50 px-3 py-1.5 text-[11px] text-amber-900 sm:px-4">
        <span>
          Está a explorar uma <strong>pré-visualização interactiva</strong> com dados ilustrativos
          para apreciar as funcionalidades em construção. Nenhuma acção altera dados reais.
        </span>
      </div>

      {/* Live Interactive Preview Frame */}
      {project.id === 'loja-online' ? <LojaOnlineVisitorApp /> : <SistemaEscolarVisitorApp />}
    </div>
  );
}
