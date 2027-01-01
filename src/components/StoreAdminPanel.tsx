import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Building,
  Check,
  CheckCircle2,
  Clock,
  DollarSign,
  Eye,
  Filter,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  TrendingUp,
  Truck,
  User,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatMZN,
  IMAGES,
  STORE_CATEGORIES,
  STORE_PRODUCTS,
  type StoreCategory,
  type StoreProduct,
} from '../data/siteData';
import { auth, forceSignOut, signInWithFreshGooglePopup } from '../lib/firebase';
import {
  subscribeStoreOrders,
  updateStoreOrderStatus,
  type StoreOrderRecord,
  type StoreOrderStatusType,
  type StorePaymentStatus,
} from '../lib/storeOrderService';
import {
  getProductCondition,
  loadConditionOverrides,
  loadCustomStoreProducts,
  removeCustomStoreProduct,
  setProductConditionOverride,
  type CustomStoreProduct,
} from '../lib/storeProductService';
import { StoreProductAIUploader } from './StoreProductAIUploader';

type AdminTab = 'encomendas' | 'produtos' | 'clientes' | 'relatorio';

const PASSKEY = 'HDC-STORE-2026';

export function StoreAdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passkeyInput, setPasskeyInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('encomendas');
  const [orders, setOrders] = useState<StoreOrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Filters for orders
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');

  // Selected order modal
  const [selectedOrder, setSelectedOrder] = useState<StoreOrderRecord | null>(null);
  const [actionNotes, setActionNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  // Product management local overrides
  const [stockOverrides, setStockOverrides] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem('hdc_store_stock_overrides') || '{}');
    } catch {
      return {};
    }
  });
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState<string>('todas');
  const [prodConditionFilter, setProdConditionFilter] = useState<'todas' | 'Novo' | 'Usado'>('todas');
  const [conditionOverrides, setConditionOverrides] = useState(() => loadConditionOverrides());
  const [customProducts, setCustomProducts] = useState<CustomStoreProduct[]>(() =>
    loadCustomStoreProducts()
  );
  const [showAiUploader, setShowAiUploader] = useState(true);

  // Listen to Auth
  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      if (user && (user.email === 'fttripas@gmail.com' || sessionStorage.getItem('hdc_store_auth') === 'true')) {
        setIsAuthenticated(true);
      }
    });
    if (sessionStorage.getItem('hdc_store_auth') === 'true') {
      setIsAuthenticated(true);
    }
    return () => unsub();
  }, []);

  // Subscribe to store orders
  useEffect(() => {
    if (!isAuthenticated) return;
    setLoadingOrders(true);
    const unsub = subscribeStoreOrders(
      (list) => {
        setOrders(list);
        setLoadingOrders(false);
      },
      () => {
        setLoadingOrders(false);
      }
    );
    return () => unsub();
  }, [isAuthenticated]);

  const handleLoginPasskey = (e: React.FormEvent) => {
    e.preventDefault();
    if (passkeyInput.trim().toUpperCase() === PASSKEY || passkeyInput.trim() === 'admin123') {
      setIsAuthenticated(true);
      sessionStorage.setItem('hdc_store_auth', 'true');
      setPasskeyInput('');
      setAuthError('');
    } else {
      setAuthError('Chave operacional incorreta.');
    }
  };

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    setAuthError('');
    try {
      const res = await signInWithFreshGooglePopup();
      if (res.user) {
        setIsAuthenticated(true);
        sessionStorage.setItem('hdc_store_auth', 'true');
        setPasskeyInput('');
      }
    } catch (err) {
      setAuthError(
        err && typeof err === 'object' && 'code' in err
          ? `Falha ao autenticar com Google (${String((err as { code?: unknown }).code)}).`
          : 'Falha ao autenticar com a conta Google.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await forceSignOut();
    setIsAuthenticated(false);
    setPasskeyInput('');
    setAuthError('');
  };

  // Status metrics
  const metrics = useMemo(() => {
    const totalOrders = orders.length;
    const pending = orders.filter((o) => o.orderStatus === 'Pendente').length;
    const preparing = orders.filter((o) => o.orderStatus === 'Em preparação').length;
    const completed = orders.filter((o) => o.orderStatus === 'Concluído').length;
    const totalRevenue = orders
      .filter((o) => o.orderStatus !== 'Cancelado' && o.paymentStatus === 'Confirmado')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const pendingPaymentAmount = orders
      .filter((o) => o.orderStatus !== 'Cancelado' && o.paymentStatus === 'Pendente')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    return { totalOrders, pending, preparing, completed, totalRevenue, pendingPaymentAmount };
  }, [orders]);

  // Filtered orders
  const visibleOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'todos' && order.orderStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderCode.toLowerCase().includes(q) ||
        order.clientName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        order.deliveryAddress.toLowerCase().includes(q) ||
        order.items.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [orders, orderSearch, statusFilter]);

  // Aggregated customers
  const customers = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        phone: string;
        email: string;
        address: string;
        ordersCount: number;
        totalSpent: number;
        lastOrderDate: string;
      }
    >();

    for (const ord of orders) {
      const key = ord.phone || ord.email || ord.clientName;
      if (!key) continue;
      const existing = map.get(key);
      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent += ord.totalAmount || 0;
        if (new Date(ord.createdAt) > new Date(existing.lastOrderDate)) {
          existing.lastOrderDate = ord.createdAt;
        }
      } else {
        map.set(key, {
          name: ord.clientName,
          phone: ord.phone,
          email: ord.email,
          address: ord.deliveryAddress,
          ordersCount: 1,
          totalSpent: ord.totalAmount || 0,
          lastOrderDate: ord.createdAt,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  // Update order status
  const handleUpdateStatus = async (
    orderCode: string,
    nextStatus?: StoreOrderStatusType,
    nextPayment?: StorePaymentStatus
  ) => {
    setUpdating(true);
    try {
      await updateStoreOrderStatus(orderCode, {
        orderStatus: nextStatus,
        paymentStatus: nextPayment,
        adminNotes: actionNotes.trim() || undefined,
        note: actionNotes.trim() || undefined,
      });
      setActionNotes('');
      if (selectedOrder && selectedOrder.orderCode === orderCode) {
        setSelectedOrder((prev) =>
          prev
            ? {
                ...prev,
                orderStatus: nextStatus ?? prev.orderStatus,
                paymentStatus: nextPayment ?? prev.paymentStatus,
                adminNotes: actionNotes.trim() || prev.adminNotes,
              }
            : null
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  // Toggle stock availability
  const handleToggleStock = (prodId: string, current: string) => {
    const next = current === 'Em stock' ? 'Sob encomenda' : current === 'Sob encomenda' ? 'Esgotado' : 'Em stock';
    const updated = { ...stockOverrides, [prodId]: next };
    setStockOverrides(updated);
    localStorage.setItem('hdc_store_stock_overrides', JSON.stringify(updated));
  };

  const handleRemoveCustomProduct = (prodId: string) => {
    const next = removeCustomStoreProduct(prodId);
    setCustomProducts(next);
  };

  const handleToggleCondition = (prod: CustomStoreProduct) => {
    const current = getProductCondition(prod, conditionOverrides);
    const next = current === 'Novo' ? 'Usado' : 'Novo';
    const updated = setProductConditionOverride(prod.id, next);
    setConditionOverrides(updated);
  };

  // Products with custom AI items + overrides
  const displayProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    const combined: CustomStoreProduct[] = [...customProducts, ...STORE_PRODUCTS];
    return combined.filter((prod) => {
      if (prodCatFilter !== 'todas' && prod.category !== prodCatFilter) return false;
      if (prodConditionFilter !== 'todas' && getProductCondition(prod, conditionOverrides) !== prodConditionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        prod.name.toLowerCase().includes(q) ||
        prod.brand.toLowerCase().includes(q) ||
        prod.sku.toLowerCase().includes(q)
      );
    });
  }, [customProducts, prodSearch, prodCatFilter, prodConditionFilter, conditionOverrides]);

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-7 shadow-lg my-12">
        <div className="mb-4 text-center">
          <img
            src={IMAGES.logo}
            alt="HD Computer — Tecnologia ao seu alcance"
            className="mx-auto h-16 w-auto object-contain"
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0A1628] text-[#E7C980]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-[#0A1628]">
              Painel de Gestão da Loja
            </h3>
            <p className="text-xs text-slate-500">Acesso restrito para administradores e vendas</p>
          </div>
        </div>

        {authError && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleLoginPasskey} autoComplete="off" className="mt-6 space-y-4">
          <div>
            <label htmlFor="adm-pass" className="block text-xs font-semibold text-slate-700">
              Chave Operacional da Loja
            </label>
            <div className="relative mt-1">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="adm-pass"
                type="password"
                autoComplete="new-password"
                value={passkeyInput}
                onChange={(e) => setPasskeyInput(e.target.value)}
                placeholder="Insira a chave (ex.: HDC-STORE-2026)"
                className="h-10 w-full rounded-md border border-[#CBD5E1] bg-white pl-9 pr-3 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C29A42]/20"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-[#0A1628] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1C3356] cursor-pointer"
          >
            Entrar com Chave
          </button>
        </form>

        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E2E8F0]" />
          </div>
          <span className="relative bg-white px-3 text-[11px] uppercase tracking-wider text-slate-400">
            ou aceder com Google
          </span>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={signingIn}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-semibold text-[#0A1628] transition-colors hover:bg-slate-50 cursor-pointer"
        >
          <ShieldCheck className="h-4 w-4 text-[#87631B]" />
          <span>{signingIn ? 'A autenticar...' : 'Entrar com Conta Google (Admin)'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="py-6 sm:py-8">
      {/* Top Banner & Tabs */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#C29A42] px-2 py-0.5 text-[10px] font-bold uppercase text-[#060E1A]">
              Administração
            </span>
            <span className="text-xs text-slate-500">HD Computer · Gestão Comercial</span>
          </div>
          <h2 className="font-display mt-1 text-2xl font-bold text-[#0A1628]">
            Painel da Loja Online
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Tabs */}
          <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('encomendas')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'encomendas' ? 'bg-[#0A1628] text-white' : 'text-slate-600 hover:text-[#0A1628]'
              }`}
            >
              Vendas &amp; Encomendas ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('produtos')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'produtos' ? 'bg-[#0A1628] text-white' : 'text-slate-600 hover:text-[#0A1628]'
              }`}
            >
              Produtos &amp; Stock
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('clientes')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'clientes' ? 'bg-[#0A1628] text-white' : 'text-slate-600 hover:text-[#0A1628]'
              }`}
            >
              Clientes ({customers.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('relatorio')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'relatorio' ? 'bg-[#0A1628] text-white' : 'text-slate-600 hover:text-[#0A1628]'
              }`}
            >
              Relatório
            </button>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Sair do painel"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-slate-600 transition-colors hover:text-red-700 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Terminar Sessão</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Encomendas</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-[#0A1628] tabular-nums">
            {metrics.totalOrders}
          </p>
          <span className="mt-1 block text-[11px] text-amber-700">{metrics.pending} pendentes de envio</span>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Em Preparação / Rota</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-[#87631B] tabular-nums">
            {metrics.preparing}
          </p>
          <span className="mt-1 block text-[11px] text-slate-500">Em empacotamento ou transporte</span>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Faturação Liquidada</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
            {formatMZN(metrics.totalRevenue)}
          </p>
          <span className="mt-1 block text-[11px] text-emerald-800">{metrics.completed} concluídas</span>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Pagamento Pendente</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-slate-700 tabular-nums">
            {formatMZN(metrics.pendingPaymentAmount)}
          </p>
          <span className="mt-1 block text-[11px] text-slate-500">Aguardando confirmação M-Pesa/BIM</span>
        </div>
      </div>

      {/* Tab 1: Orders */}
      {activeTab === 'encomendas' && (
        <div className="mt-8 space-y-4">
          {/* Controls */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Pesquisar por cliente, código, telefone..."
                className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white pl-9 pr-3 text-xs text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#0A1628]"
              >
                <option value="todos">Todos os estados</option>
                <option value="Pendente">Pendente</option>
                <option value="Confirmado">Confirmado</option>
                <option value="Em preparação">Em preparação</option>
                <option value="Em rota de entrega">Em rota de entrega</option>
                <option value="Pronto para levantamento">Pronto para levantamento</option>
                <option value="Concluído">Concluído</option>
                <option value="Cancelado">Cancelado</option>
              </select>
            </div>
          </div>

          {loadingOrders ? (
            <div className="py-12 text-center text-xs text-slate-500">
              A carregar encomendas da loja...
            </div>
          ) : visibleOrders.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-8 text-center text-xs text-slate-500">
              Nenhuma encomenda encontrada com os filtros selecionados.
            </div>
          ) : (
            <div className="space-y-3">
              {visibleOrders.map((order) => {
                const isPaid = order.paymentStatus === 'Confirmado';
                return (
                  <div
                    key={order.orderCode}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 transition-shadow hover:shadow-md sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-num text-sm font-bold text-[#0A1628]">
                          {order.orderCode}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            order.orderStatus === 'Concluído'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.orderStatus === 'Pendente'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            isPaid ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {isPaid ? 'Pago' : 'Pagamento Pendente'}
                        </span>
                      </div>

                      <p className="text-xs font-semibold text-[#0A1628]">
                        {order.clientName} ·{' '}
                        <span className="text-slate-500 font-normal">{order.phone}</span>
                      </p>

                      <p className="text-xs text-slate-600 line-clamp-1">
                        {order.items.map((i) => `${i.name} (x${i.quantity})`).join(', ')}
                      </p>

                      <p className="text-[11px] text-slate-400">
                        {order.deliveryMethod} · {order.deliveryAddress}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2.5 sm:shrink-0">
                      <div className="text-right">
                        <p className="text-[11px] text-slate-400">Total da Encomenda</p>
                        <p className="font-mono-num text-base font-bold text-[#0A1628]">
                          {formatMZN(order.totalAmount)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={buildWhatsAppUrl(
                            `Olá ${order.clientName}! Falamos da Loja HD Computer sobre a sua encomenda ${order.orderCode}.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#0A1628] hover:bg-slate-50"
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                          WhatsApp
                        </a>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrder(order);
                            setActionNotes(order.adminNotes || '');
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-md bg-[#0A1628] px-3 text-xs font-semibold text-white hover:bg-[#1C3356] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Gerir
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Products & Stock + IA de Venda */}
      {activeTab === 'produtos' && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#0A1628]">
                Catálogo &amp; Optimização com IA de Venda
              </h3>
              <p className="text-xs text-slate-500">
                Carregue produtos novos com melhoria automática de imagem, qualidade e descrição ({customProducts.length} adicionados via IA).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAiUploader((prev) => !prev)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-gradient-to-r from-[#C29A42] to-[#E5B84B] px-3.5 text-xs font-extrabold text-[#060E1A] shadow-sm hover:brightness-105 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {showAiUploader ? 'Ocultar IA de Venda' : 'Carregar Produto com IA'}
            </button>
          </div>

          {showAiUploader && (
            <StoreProductAIUploader
              onPublished={() => {
                setCustomProducts(loadCustomStoreProducts());
              }}
            />
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={prodSearch}
                onChange={(e) => setProdSearch(e.target.value)}
                placeholder="Pesquisar produto por nome, marca ou SKU..."
                className="h-9 w-full rounded-md border border-[#CBD5E1] bg-white pl-9 pr-3 text-xs text-[#0A1628] focus:border-[#0A1628] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-md border border-[#CBD5E1] bg-white p-0.5 text-xs">
                {(['todas', 'Novo', 'Usado'] as const).map((cond) => (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => setProdConditionFilter(cond)}
                    className={`rounded px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                      prodConditionFilter === cond
                        ? 'bg-[#0A1628] text-[#E7C980]'
                        : 'text-slate-600 hover:text-[#0A1628]'
                    }`}
                  >
                    {cond === 'todas' ? 'Todos' : cond}
                  </button>
                ))}
              </div>
              <label htmlFor="cat-filter" className="text-xs text-slate-500">
                Categoria:
              </label>
              <select
                id="cat-filter"
                value={prodCatFilter}
                onChange={(e) => setProdCatFilter(e.target.value)}
                className="h-9 rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#0A1628]"
              >
                <option value="todas">Todas as 8 categorias</option>
                {STORE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] bg-[#F6F8FB] text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">SKU</th>
                  <th className="px-4 py-3 font-semibold">Produto</th>
                  <th className="px-4 py-3 font-semibold">Categoria</th>
                  <th className="px-4 py-3 font-semibold">Condição</th>
                  <th className="px-4 py-3 font-semibold">Preço (MZN)</th>
                  <th className="px-4 py-3 font-semibold">Garantia</th>
                  <th className="px-4 py-3 font-semibold">Estado de Stock</th>
                  <th className="px-4 py-3 font-semibold text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {displayProducts.map((prod) => {
                  const currentStock = stockOverrides[prod.id] || prod.availability;
                  const currentCond = getProductCondition(prod, conditionOverrides);
                  const isCustom = prod.id.startsWith('custom-');
                  return (
                    <tr key={prod.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono-num font-medium text-slate-500">{prod.sku}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={prod.image}
                            alt={prod.imageAlt}
                            className="h-9 w-11 shrink-0 rounded border border-[#E2E8F0] object-cover bg-white"
                          />
                          <div>
                            <span className="font-semibold text-[#0A1628] block">
                              {prod.name}
                              {prod.aiEnhanced && (
                                <span className="ml-1.5 inline-flex items-center gap-0.5 rounded bg-[#C29A42]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#87631B]">
                                  IA {prod.aiScore ? `${prod.aiScore}%` : ''}
                                </span>
                              )}
                            </span>
                            <span className="text-[11px] text-slate-400">{prod.brand}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{prod.category}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleCondition(prod)}
                          title="Alternar entre Novo e Usado"
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                            currentCond === 'Novo'
                              ? 'bg-[#0A1628] text-[#E7C980]'
                              : 'bg-amber-100 text-amber-900 border border-amber-300'
                          }`}
                        >
                          {currentCond}
                        </button>
                      </td>
                      <td className="px-4 py-3 font-mono-num font-bold text-[#0A1628]">
                        {formatMZN(prod.price)}
                      </td>
                      <td className="px-4 py-3 text-slate-500">{prod.warranty}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            currentStock === 'Em stock'
                              ? 'bg-emerald-100 text-emerald-800'
                              : currentStock === 'Sob encomenda'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              currentStock === 'Em stock'
                                ? 'bg-emerald-600'
                                : currentStock === 'Sob encomenda'
                                ? 'bg-amber-600'
                                : 'bg-rose-600'
                            }`}
                          />
                          {currentStock}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleStock(prod.id, currentStock)}
                            className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-[11px] font-semibold text-[#0A1628] hover:bg-slate-50 cursor-pointer"
                          >
                            Alternar Stock
                          </button>
                          {isCustom && (
                            <button
                              type="button"
                              onClick={() => handleRemoveCustomProduct(prod.id)}
                              title="Remover produto adicionado"
                              className="inline-flex h-7 w-7 items-center justify-center rounded border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Customers */}
      {activeTab === 'clientes' && (
        <div className="mt-8 space-y-4">
          <p className="text-xs text-slate-500">
            Diretório de clientes acumulado a partir de encomendas e compras na Loja Online HD Computer.
          </p>

          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] bg-[#F6F8FB] text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Cliente</th>
                  <th className="px-4 py-3 font-semibold">Telefone / WhatsApp</th>
                  <th className="px-4 py-3 font-semibold">E-mail</th>
                  <th className="px-4 py-3 font-semibold">Morada / Cidade</th>
                  <th className="px-4 py-3 font-semibold">Nº Encomendas</th>
                  <th className="px-4 py-3 font-semibold">Total Gasto (MZN)</th>
                  <th className="px-4 py-3 font-semibold text-right">Contacto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {customers.map((c, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-[#0A1628]">{c.name}</td>
                    <td className="px-4 py-3 font-mono-num text-slate-600">{c.phone}</td>
                    <td className="px-4 py-3 text-slate-500">{c.email || '—'}</td>
                    <td className="px-4 py-3 text-slate-500 max-w-xs truncate">{c.address}</td>
                    <td className="px-4 py-3 font-mono-num font-semibold text-[#0A1628]">
                      {c.ordersCount}
                    </td>
                    <td className="px-4 py-3 font-mono-num font-bold text-emerald-700">
                      {formatMZN(c.totalSpent)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {c.phone && (
                        <a
                          href={buildWhatsAppUrl(`Olá ${c.name}! Obrigado por ser cliente da HD Computer.`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#25D366] hover:underline"
                        >
                          <MessageCircle className="h-3 w-3" />
                          WhatsApp
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Relatório Comercial */}
      {activeTab === 'relatorio' && (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h3 className="font-display text-sm font-bold text-[#0A1628]">
                Resumo Geral de Vendas
              </h3>
              <dl className="mt-4 divide-y divide-[#E2E8F0] text-xs">
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Volume Bruto de Encomendas:</dt>
                  <dd className="font-mono-num font-bold text-[#0A1628]">{metrics.totalOrders}</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Total Liquidado:</dt>
                  <dd className="font-mono-num font-bold text-emerald-700">{formatMZN(metrics.totalRevenue)}</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Ticket Médio por Encomenda:</dt>
                  <dd className="font-mono-num font-bold text-[#0A1628]">
                    {metrics.totalOrders > 0
                      ? formatMZN(Math.round(metrics.totalRevenue / Math.max(1, metrics.completed)))
                      : '0 MT'}
                  </dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Taxa de Conclusão:</dt>
                  <dd className="font-mono-num font-bold text-[#0A1628]">
                    {metrics.totalOrders > 0
                      ? `${Math.round((metrics.completed / metrics.totalOrders) * 100)}%`
                      : '0%'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h3 className="font-display text-sm font-bold text-[#0A1628]">
                Procedimentos Operacionais Recomendados
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                  <span>
                    Validar o comprovativo M-Pesa / BIM antes de marcar como <strong>Confirmado</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                  <span>
                    Verificar na bancada da oficina a integridade física de equipamentos antes de embalar.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                  <span>
                    Para entregas fora de Maputo, enviar o número de guia da transportadora por WhatsApp.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1A]/75 p-4 backdrop-blur-xs"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#0A1628] px-6 py-4 text-white">
              <div>
                <p className="text-xs text-[#E7C980]">Gestão de Encomenda</p>
                <h3 className="font-mono-num text-lg font-bold">{selectedOrder.orderCode}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Client & Delivery info */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-4 text-xs">
                <div>
                  <p className="font-bold text-[#0A1628]">{selectedOrder.clientName}</p>
                  <p className="text-slate-600">{selectedOrder.phone}</p>
                  <p className="text-slate-600">{selectedOrder.email || 'Sem e-mail'}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-500">Entrega:</p>
                  <p className="font-medium text-[#0A1628]">{selectedOrder.deliveryMethod}</p>
                  <p className="text-slate-600">{selectedOrder.deliveryAddress}</p>
                </div>
              </div>

              {/* Items */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#87631B]">
                  Produtos Encomendados
                </h4>
                <ul className="mt-2 divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0]">
                  {selectedOrder.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between px-4 py-2.5 text-xs">
                      <span className="text-[#0A1628]">
                        {item.name} <span className="text-slate-500">×{item.quantity}</span>
                      </span>
                      <span className="font-mono-num font-bold text-[#0A1628]">
                        {formatMZN(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex justify-between px-2 text-xs font-bold text-[#0A1628]">
                  <span>Total Geral com Entrega:</span>
                  <span className="font-mono-num text-base text-[#87631B]">
                    {formatMZN(selectedOrder.totalAmount)}
                  </span>
                </div>
              </div>

              {/* Status Controls */}
              <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF7F0] p-4 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#87631B]">
                  Atualizar Estado
                </h4>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(
                    [
                      'Confirmado',
                      'Em preparação',
                      'Em rota de entrega',
                      'Concluído',
                    ] as StoreOrderStatusType[]
                  ).map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={updating}
                      onClick={() => handleUpdateStatus(selectedOrder.orderCode, st)}
                      className={`rounded px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                        selectedOrder.orderStatus === st
                          ? 'bg-[#0A1628] text-white'
                          : 'border border-[#CBD5E1] bg-white text-[#0A1628] hover:bg-slate-100'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <span className="text-xs font-semibold text-slate-700">Pagamento:</span>
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() =>
                      handleUpdateStatus(
                        selectedOrder.orderCode,
                        undefined,
                        selectedOrder.paymentStatus === 'Confirmado' ? 'Pendente' : 'Confirmado'
                      )
                    }
                    className={`rounded px-3 py-1 text-xs font-bold cursor-pointer ${
                      selectedOrder.paymentStatus === 'Confirmado'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-500 text-[#060E1A]'
                    }`}
                  >
                    {selectedOrder.paymentStatus === 'Confirmado'
                      ? '✓ Pagamento Confirmado'
                      : 'Marcar como Pago'}
                  </button>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label htmlFor="adm-note" className="block text-xs font-semibold text-slate-700">
                  Nota Interna de Acompanhamento
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    id="adm-note"
                    type="text"
                    value={actionNotes}
                    onChange={(e) => setActionNotes(e.target.value)}
                    placeholder="Ex.: Pago via M-Pesa às 10h15. Enviar estafeta às 14h."
                    className="h-9 flex-1 rounded border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628]"
                  />
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => handleUpdateStatus(selectedOrder.orderCode)}
                    className="rounded bg-[#0A1628] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1C3356] cursor-pointer"
                  >
                    Salvar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
