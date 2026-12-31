import { useState, useMemo, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  HardDrive,
  Layers,
   Monitor,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sliders,
  Wrench,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl, IMAGES, SITE_CONFIG } from '../data/siteData';
import {
  PC_BUILDER_CATALOG,
  PC_CATEGORIES,
  submitPcBuildOrder,
  trackPcBuildOrder,
  type PcBuildOrderStatusRecord,
  type PcCategoryProfile,
  type PcPartOption,
} from '../lib/pcBuilderService';
import type { PageId } from '../routes';
import { SafeImage } from './SafeImage';

function formatMT(val: number): string {
  return `${Math.round(val).toLocaleString('pt-PT')} MT`;
}

interface PcBuilderPageProps {
  onNavigate: (page: PageId, serviceTitle?: string) => void;
}

export function PcBuilderPage({ onNavigate }: PcBuilderPageProps) {
  const [selectedProfileId, setSelectedProfileId] = useState<string>('gaming');
  const activeProfile = useMemo(
    () => PC_CATEGORIES.find((p) => p.id === selectedProfileId) ?? PC_CATEGORIES[0],
    [selectedProfileId]
  );

  // Configurator selections
  const [selectedCpu, setSelectedCpu] = useState<PcPartOption>(
    () => PC_BUILDER_CATALOG.cpu.find((c) => c.id === activeProfile.defaultCpuId) ?? PC_BUILDER_CATALOG.cpu[0]
  );
  const [selectedGpu, setSelectedGpu] = useState<PcPartOption>(
    () => PC_BUILDER_CATALOG.gpu.find((g) => g.id === activeProfile.defaultGpuId) ?? PC_BUILDER_CATALOG.gpu[0]
  );
  const [selectedRam, setSelectedRam] = useState<PcPartOption>(
    () => PC_BUILDER_CATALOG.ram.find((r) => r.id === activeProfile.defaultRamId) ?? PC_BUILDER_CATALOG.ram[0]
  );
  const [selectedSsd, setSelectedSsd] = useState<PcPartOption>(
    () => PC_BUILDER_CATALOG.ssd.find((s) => s.id === activeProfile.defaultSsdId) ?? PC_BUILDER_CATALOG.ssd[0]
  );
  const [selectedCase, setSelectedCase] = useState<PcPartOption>(
    () => PC_BUILDER_CATALOG.case.find((c) => c.id === activeProfile.defaultCaseId) ?? PC_BUILDER_CATALOG.case[0]
  );
  const [selectedPsu, setSelectedPsu] = useState<PcPartOption>(
    () => PC_BUILDER_CATALOG.psu.find((p) => p.id === activeProfile.defaultPsuId) ?? PC_BUILDER_CATALOG.psu[0]
  );

  const assemblyFee = 2500; // 2,500 MT mounting & stress testing fee

  const computedTotal = useMemo(() => {
    return (
      selectedCpu.price +
      selectedGpu.price +
      selectedRam.price +
      selectedSsd.price +
      selectedCase.price +
      selectedPsu.price +
      assemblyFee
    );
  }, [selectedCpu, selectedGpu, selectedRam, selectedSsd, selectedCase, selectedPsu, assemblyFee]);

  // Handle Profile Switch
  const handleSelectProfile = (profile: PcCategoryProfile) => {
    setSelectedProfileId(profile.id);
    const cpu = PC_BUILDER_CATALOG.cpu.find((c) => c.id === profile.defaultCpuId) ?? PC_BUILDER_CATALOG.cpu[0];
    const gpu = PC_BUILDER_CATALOG.gpu.find((g) => g.id === profile.defaultGpuId) ?? PC_BUILDER_CATALOG.gpu[0];
    const ram = PC_BUILDER_CATALOG.ram.find((r) => r.id === profile.defaultRamId) ?? PC_BUILDER_CATALOG.ram[0];
    const ssd = PC_BUILDER_CATALOG.ssd.find((s) => s.id === profile.defaultSsdId) ?? PC_BUILDER_CATALOG.ssd[0];
    const cas = PC_BUILDER_CATALOG.case.find((c) => c.id === profile.defaultCaseId) ?? PC_BUILDER_CATALOG.case[0];
    const psu = PC_BUILDER_CATALOG.psu.find((p) => p.id === profile.defaultPsuId) ?? PC_BUILDER_CATALOG.psu[0];
    setSelectedCpu(cpu);
    setSelectedGpu(gpu);
    setSelectedRam(ram);
    setSelectedSsd(ssd);
    setSelectedCase(cas);
    setSelectedPsu(psu);
  };

  // Submission Form State
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedBuildCode, setSubmittedBuildCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  // Tracker State
  const [trackInput, setTrackInput] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackedRecord, setTrackedRecord] = useState<PcBuildOrderStatusRecord | null>(null);
  const [trackNotFound, setTrackNotFound] = useState(false);

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (clientName.trim().length < 2 || phone.trim().length < 7) {
      setSubmitError('Indique o seu nome e contacto telefónico.');
      return;
    }

    setSubmitting(true);
    try {
      const code = await submitPcBuildOrder({
        clientName,
        phone,
        email,
        categoryProfileId: activeProfile.title,
        cpu: selectedCpu,
        gpu: selectedGpu,
        ram: selectedRam,
        ssd: selectedSsd,
        caseOption: selectedCase,
        psu: selectedPsu,
        assemblyFee,
        totalPrice: computedTotal,
        notes,
      });
      setSubmittedBuildCode(code);
      setClientName('');
      setPhone('');
      setEmail('');
      setNotes('');
    } catch {
      setSubmitError('Não foi possível submeter o pedido de montagem. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const runTracking = async (codeRaw: string) => {
    const clean = codeRaw.trim().toUpperCase();
    setTrackInput(clean);
    if (clean.length < 6) {
      setTrackNotFound(true);
      setTrackedRecord(null);
      return;
    }
    setTrackLoading(true);
    setTrackNotFound(false);
    try {
      const rec = await trackPcBuildOrder(clean);
      if (rec) {
        setTrackedRecord(rec);
      } else {
        setTrackedRecord(null);
        setTrackNotFound(true);
      }
    } catch {
      setTrackedRecord(null);
      setTrackNotFound(true);
    } finally {
      setTrackLoading(false);
    }
  };

  return (
    <div className="bg-[#F4F7FB] pb-4">
      {/* Sub-Navigation Header */}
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
            <button
              type="button"
              onClick={() => onNavigate('servicos-informaticos')}
              className="hover:text-[#0A2540]"
            >
              Serviços
            </button>
            <span>/</span>
            <span className="font-semibold text-[#0A2540]">Montagem & Configurador de PCs</span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('contactos', 'Montagem de Computadores à Medida')}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0A2540] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#133568]"
          >
            Falar com Especialista
          </button>
        </div>
      </div>

      <div className="rgb-divider" aria-hidden="true" />

      <div className="w-full px-2 pt-2 sm:px-3 space-y-3">
        {/* HERO SECTION WITH LOGO / BRANDING */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#061838] via-[#0B2D66] to-[#124694] text-white shadow-sm">
          <div className="grid lg:grid-cols-12">
            <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-7 space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 rounded-md bg-[#F3B21A]/20 px-3 py-1 text-xs font-extrabold tracking-wider text-[#F3B21A] border border-[#F3B21A]/30">
                  <Cpu className="h-4 w-4" /> CONFIGURADOR DE PCS À MEDIDA
                </div>
                <h1 className="font-display mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl text-balance text-white">
                  Monte o seu computador ideal para{' '}
                  <span className="text-[#F3B21A]">{activeProfile.title}</span>
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                  Escolha os componentes compatíveis em tempo real, veja a estimativa de preço em Meticais e submeta o seu pedido de montagem profissional à {SITE_CONFIG.brandName}.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 text-xs text-slate-100">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#F3B21A] shrink-0" />
                  <span>Peças Originais</span>
                </div>
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-[#F3B21A] shrink-0" />
                  <span>Montagem Limpa</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#F3B21A] shrink-0" />
                  <span>Testes de Estabilidade</span>
                </div>
              </div>
            </div>

            <div className="relative min-h-[240px] lg:col-span-5">
              <SafeImage
                src={IMAGES.workshop}
                alt="Montagem profissional de computadores na HD Computer"
                className="h-full w-full object-cover"
                fallbackTitle="Montagem de PCs HD Computer"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B2D66]/80 via-[#0B2D66]/30 to-transparent lg:from-[#0B2D66]/60" />
            </div>
          </div>
        </div>

        {/* 6 COMPUTER CATEGORIES SELECTOR TABS */}
        <div className="space-y-3">
          <h2 className="font-display text-lg font-bold text-[#0A2540]">
            1. Seleccione a Finalidade / Categoria de Computador
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PC_CATEGORIES.map((profile) => {
              const active = profile.id === selectedProfileId;
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => handleSelectProfile(profile)}
                  className={`flex flex-col items-start rounded-xl border p-5 text-left transition-all ${
                    active
                      ? 'border-[#0A2540] bg-[#0A2540] text-white shadow-md'
                      : 'border-slate-200 bg-white text-[#0A2540] hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`text-xs font-bold uppercase tracking-wider ${
                        active ? 'text-[#F3B21A]' : 'text-[#87631B]'
                      }`}
                    >
                      Perfil Especializado
                    </span>
                    {active && <Check className="h-4 w-4 text-[#F3B21A]" />}
                  </div>
                  <h3 className="mt-2 text-sm font-extrabold leading-snug">{profile.title}</h3>
                  <p
                    className={`mt-1 text-xs leading-relaxed ${
                      active ? 'text-slate-200' : 'text-slate-600'
                    }`}
                  >
                    {profile.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* INTERACTIVE PC BUILDER CONFIGURATOR */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Component Selectors */}
          <div className="space-y-6 lg:col-span-8">
            <div className="flex items-center justify-between rounded-xl bg-white p-5 border border-slate-200 shadow-sm">
              <div>
                <h2 className="font-display text-base font-bold text-[#0A2540]">
                  2. Configurador Interativo — {activeProfile.title}
                </h2>
                <p className="text-xs text-slate-500">
                  Pode alterar qualquer componente abaixo para personalizar a sua máquina.
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Compatibilidade Verificada
              </span>
            </div>

            {/* Component Groups */}
            <div className="space-y-4">
              {/* CPU */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-[#0A2540]" />
                    <h3 className="text-sm font-bold text-[#0A2540]">Processador (CPU)</h3>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#0A2540] tabular-nums">
                    {formatMT(selectedCpu.price)}
                  </span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {PC_BUILDER_CATALOG.cpu.map((item) => {
                    const sel = item.id === selectedCpu.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedCpu(item)}
                        className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                          sel
                            ? 'border-[#0A2540] bg-[#F8FAFC] ring-1 ring-[#0A2540]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="text-xs font-bold text-[#0A2540]">{item.name}</span>
                          {sel && <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />}
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">{item.specs}</p>
                        <span className="mt-2 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                          {formatMT(item.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* GPU */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Monitor className="h-4 w-4 text-[#0A2540]" />
                    <h3 className="text-sm font-bold text-[#0A2540]">Placa Gráfica (GPU)</h3>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#0A2540] tabular-nums">
                    {formatMT(selectedGpu.price)}
                  </span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {PC_BUILDER_CATALOG.gpu.map((item) => {
                    const sel = item.id === selectedGpu.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedGpu(item)}
                        className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                          sel
                            ? 'border-[#0A2540] bg-[#F8FAFC] ring-1 ring-[#0A2540]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="text-xs font-bold text-[#0A2540]">{item.name}</span>
                          {sel && <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />}
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">{item.specs}</p>
                        <span className="mt-2 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                          {formatMT(item.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* RAM */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[#0A2540]" />
                    <h3 className="text-sm font-bold text-[#0A2540]">Memória RAM</h3>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#0A2540] tabular-nums">
                    {formatMT(selectedRam.price)}
                  </span>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {PC_BUILDER_CATALOG.ram.map((item) => {
                    const sel = item.id === selectedRam.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedRam(item)}
                        className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                          sel
                            ? 'border-[#0A2540] bg-[#F8FAFC] ring-1 ring-[#0A2540]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <span className="text-xs font-bold text-[#0A2540]">{item.name}</span>
                        <p className="mt-0.5 text-[11px] text-slate-500">{item.specs}</p>
                        <span className="mt-2 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                          {formatMT(item.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SSD */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HardDrive className="h-4 w-4 text-[#0A2540]" />
                    <h3 className="text-sm font-bold text-[#0A2540]">Armazenamento (SSD NVMe)</h3>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#0A2540] tabular-nums">
                    {formatMT(selectedSsd.price)}
                  </span>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {PC_BUILDER_CATALOG.ssd.map((item) => {
                    const sel = item.id === selectedSsd.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedSsd(item)}
                        className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                          sel
                            ? 'border-[#0A2540] bg-[#F8FAFC] ring-1 ring-[#0A2540]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <span className="text-xs font-bold text-[#0A2540]">{item.name}</span>
                        <p className="mt-0.5 text-[11px] text-slate-500">{item.specs}</p>
                        <span className="mt-2 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                          {formatMT(item.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Case & PSU */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#0A2540]">Caixa (Case)</h3>
                    <span className="font-mono text-xs font-bold tabular-nums">
                      {formatMT(selectedCase.price)}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {PC_BUILDER_CATALOG.case.map((item) => {
                      const sel = item.id === selectedCase.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedCase(item)}
                          className={`flex w-full items-center justify-between rounded-lg border p-2.5 text-left text-xs ${
                            sel ? 'border-[#0A2540] bg-[#F8FAFC] font-bold' : 'border-slate-200 bg-white'
                          }`}
                        >
                          <span className="truncate pr-2">{item.name}</span>
                          <span className="font-mono tabular-nums shrink-0">{formatMT(item.price)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#0A2540]">Fonte de Alimentação</h3>
                    <span className="font-mono text-xs font-bold tabular-nums">
                      {formatMT(selectedPsu.price)}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {PC_BUILDER_CATALOG.psu.map((item) => {
                      const sel = item.id === selectedPsu.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedPsu(item)}
                          className={`flex w-full items-center justify-between rounded-lg border p-2.5 text-left text-xs ${
                            sel ? 'border-[#0A2540] bg-[#F8FAFC] font-bold' : 'border-slate-200 bg-white'
                          }`}
                        >
                          <span className="truncate pr-2">{item.name}</span>
                          <span className="font-mono tabular-nums shrink-0">{formatMT(item.price)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Summary & Submission Card */}
          <div className="lg:col-span-4">
            <div className="sticky top-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#87631B]">
                    Resumo da Configuração
                  </span>
                  <h3 className="font-display text-lg font-extrabold text-[#0A2540]">
                    Orçamento Estimado
                  </h3>
                </div>
                <span className="rounded bg-amber-50 px-2.5 py-1 font-mono text-xs font-bold text-amber-800 border border-amber-200">
                  {activeProfile.title.split(' ')[0]}
                </span>
              </div>

              {submittedBuildCode ? (
                <div className="space-y-4 rounded-lg border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    <h4 className="text-sm font-bold">Pedido de Montagem Submetido!</h4>
                  </div>
                  <p className="text-xs leading-relaxed">
                    O seu pedido foi registado com sucesso. Guarde o código de acompanhamento abaixo para consultar o estado na oficina:
                  </p>
                  <div className="flex items-center justify-between rounded bg-white px-3 py-2.5 border border-emerald-200">
                    <span className="font-mono text-base font-extrabold text-[#0A2540]">
                      {submittedBuildCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(submittedBuildCode);
                        setCopiedCode(true);
                        window.setTimeout(() => setCopiedCode(false), 2000);
                      }}
                      className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-[#0A2540]"
                    >
                      {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedCode ? 'Copiado' : 'Copiar'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubmittedBuildCode('')}
                    className="inline-flex w-full items-center justify-center rounded-md bg-[#0A2540] px-4 py-2 text-xs font-semibold text-white hover:bg-[#133568]"
                  >
                    Criar Nova Configuração
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="space-y-2.5 text-xs text-slate-700 border-b border-slate-200 pb-4">
                    <div className="flex justify-between">
                      <span className="truncate pr-2">CPU: {selectedCpu.name}</span>
                      <span className="font-mono tabular-nums shrink-0">{formatMT(selectedCpu.price)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="truncate pr-2">GPU: {selectedGpu.name}</span>
                      <span className="font-mono tabular-nums shrink-0">{formatMT(selectedGpu.price)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="truncate pr-2">RAM: {selectedRam.name}</span>
                      <span className="font-mono tabular-nums shrink-0">{formatMT(selectedRam.price)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="truncate pr-2">SSD: {selectedSsd.name}</span>
                      <span className="font-mono tabular-nums shrink-0">{formatMT(selectedSsd.price)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="truncate pr-2">Caixa: {selectedCase.name}</span>
                      <span className="font-mono tabular-nums shrink-0">{formatMT(selectedCase.price)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="truncate pr-2">Fonte: {selectedPsu.name}</span>
                      <span className="font-mono tabular-nums shrink-0">{formatMT(selectedPsu.price)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Taxa de montagem e testes</span>
                      <span className="font-mono tabular-nums shrink-0">{formatMT(assemblyFee)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm font-extrabold text-[#0A2540]">Total Estimado</span>
                    <span className="font-mono text-xl font-extrabold tabular-nums text-[#0A2540]">
                      {formatMT(computedTotal)}
                    </span>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-200">
                    <div>
                      <label className="text-xs font-bold text-[#0A2540]">Nome Completo *</label>
                      <input
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="Ex.: Carlos M."
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0A2540]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#0A2540]">Telefone / WhatsApp *</label>
                      <input
                        type="text"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+258 84 000 0000"
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0A2540]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#0A2540]">Notas ou Requisitos</label>
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Pretende sistema operativo instalado ou outras especificações?"
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0A2540]"
                      />
                    </div>

                    {submitError && (
                      <p className="text-xs font-medium text-rose-600">{submitError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0A2540] px-4 py-3 text-xs font-bold text-white hover:bg-[#133568] disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {submitting ? 'A submeter...' : 'Submeter Pedido de Montagem'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
