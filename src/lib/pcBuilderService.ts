import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

export interface PcCategoryProfile {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  defaultCpuId: string;
  defaultGpuId: string;
  defaultRamId: string;
  defaultSsdId: string;
  defaultCaseId: string;
  defaultPsuId: string;
}

export const PC_CATEGORIES: PcCategoryProfile[] = [
  {
    id: 'gaming',
    title: 'Computadores para Jogos (Gaming)',
    subtitle: 'Taxa de refrescamento elevada e máxima fluidez gráfica',
    description:
      'Configurações equipadas com GPUs dedicadas potentes, processadores rápidos e excelente fluxo de ar para jogos competitivos e AAA.',
    defaultCpuId: 'cpu_i7_14700k',
    defaultGpuId: 'gpu_rtx_4070',
    defaultRamId: 'ram_32gb_ddr5',
    defaultSsdId: 'ssd_1tb_nvme',
    defaultCaseId: 'case_gamer_rgb',
    defaultPsuId: 'psu_750w_gold',
  },
  {
    id: 'empresas',
    title: 'Computadores para Empresas e Escritórios',
    subtitle: 'Fiabilidade, eficiência e silêncio operacional',
    description:
      'Sistemas económicos e duráveis para contabilidade, gestão, ERPs, faturação e tarefas administrativas diárias.',
    defaultCpuId: 'cpu_i3_13100',
    defaultGpuId: 'gpu_intel_uhd',
    defaultRamId: 'ram_16gb_ddr4',
    defaultSsdId: 'ssd_512gb_nvme',
    defaultCaseId: 'case_milan_office',
    defaultPsuId: 'psu_500w_standard',
  },
  {
    id: 'workstation',
    title: 'Workstations para Arquitectura e Engenharia',
    subtitle: 'Renderização 3D, simulação e modelação complexa',
    description:
      'Estações de trabalho com forte capacidade de processamento multithread, memória RAM generosa e estabilidade para CAD, Revit e Blender.',
    defaultCpuId: 'cpu_i9_14900k',
    defaultGpuId: 'gpu_rtx_4080',
    defaultRamId: 'ram_64gb_ddr5',
    defaultSsdId: 'ssd_2tb_nvme',
    defaultCaseId: 'case_workstation_silent',
    defaultPsuId: 'psu_850w_gold',
  },
  {
    id: 'programacao',
    title: 'Computadores para Programação e Desenvolvimento',
    subtitle: 'Compilação veloz, multitarefa e ambientes Docker',
    description:
      'Otimizados para programadores, com múltiplos núcleos lógicos, muita RAM para máquinas virtuais e SSD de baixíssima latência.',
    defaultCpuId: 'cpu_i7_14700k',
    defaultGpuId: 'gpu_rtx_4060',
    defaultRamId: 'ram_32gb_ddr5',
    defaultSsdId: 'ssd_1tb_nvme',
    defaultCaseId: 'case_gamer_rgb',
    defaultPsuId: 'psu_650w_bronze',
  },
  {
    id: 'video_design',
    title: 'Computadores para Edição de Vídeo e Design Gráfico',
    subtitle: 'Timeline fluida em 4K, Premiere, DaVinci e Photoshop',
    description:
      'Componentes calibrados para exportação rápida de vídeo, manipulação de imagens de alta resolução e camadas pesadas.',
    defaultCpuId: 'cpu_i7_14700k',
    defaultGpuId: 'gpu_rtx_4070',
    defaultRamId: 'ram_64gb_ddr5',
    defaultSsdId: 'ssd_2tb_nvme',
    defaultCaseId: 'case_workstation_silent',
    defaultPsuId: 'psu_750w_gold',
  },
  {
    id: 'estudos_domestico',
    title: 'Computadores para Estudos e Uso Doméstico',
    subtitle: 'Navegação, aulas online, multimédia e documentos',
    description:
      'Equipamentos equilibrados e acessíveis para estudantes, teletrabalho e entretenimento familiar.',
    defaultCpuId: 'cpu_i5_13400',
    defaultGpuId: 'gpu_intel_uhd',
    defaultRamId: 'ram_16gb_ddr4',
    defaultSsdId: 'ssd_512gb_nvme',
    defaultCaseId: 'case_milan_office',
    defaultPsuId: 'psu_500w_standard',
  },
];

export interface PcPartOption {
  id: string;
  name: string;
  category: 'cpu' | 'gpu' | 'ram' | 'ssd' | 'case' | 'psu';
  price: number;
  specs: string;
}

export const PC_BUILDER_CATALOG: Record<string, PcPartOption[]> = {
  cpu: [
    { id: 'cpu_i3_13100', name: 'Intel Core i3-13100 (3.4GHz / 4.5GHz Turbo)', category: 'cpu', price: 11500, specs: '4 Cores, 8 Threads' },
    { id: 'cpu_i5_13400', name: 'Intel Core i5-13400 (Até 4.6GHz)', category: 'cpu', price: 17800, specs: '10 Cores, 16 Threads' },
    { id: 'cpu_i7_14700k', name: 'Intel Core i7-14700K (Até 5.6GHz)', category: 'cpu', price: 34500, specs: '20 Cores, 28 Threads' },
    { id: 'cpu_i9_14900k', name: 'Intel Core i9-14900K (Até 6.0GHz)', category: 'cpu', price: 46000, specs: '24 Cores, 32 Threads' },
  ],
  gpu: [
    { id: 'gpu_intel_uhd', name: 'Gráficos Integrados Intel UHD 730/770', category: 'gpu', price: 0, specs: 'Ideal para escritório e multimédia' },
    { id: 'gpu_rtx_4060', name: 'NVIDIA GeForce RTX 4060 8GB GDDR6', category: 'gpu', price: 32000, specs: 'Gaming 1080p/1440p e edição' },
    { id: 'gpu_rtx_4070', name: 'NVIDIA GeForce RTX 4070 12GB GDDR6X', category: 'gpu', price: 49500, specs: 'Gaming 1440p ultra e render 3D' },
    { id: 'gpu_rtx_4080', name: 'NVIDIA GeForce RTX 4080 Super 16GB', category: 'gpu', price: 89000, specs: 'Workstation topo de gama e 4K' },
  ],
  ram: [
    { id: 'ram_16gb_ddr4', name: '16 GB RAM DDR4 3200MHz (2×8GB Dual Channel)', category: 'ram', price: 5400, specs: 'Escritório e estudos' },
    { id: 'ram_32gb_ddr5', name: '32 GB RAM DDR5 5600MHz (2×16GB)', category: 'ram', price: 12800, specs: 'Gaming e desenvolvimento' },
    { id: 'ram_64gb_ddr5', name: '64 GB RAM DDR5 5600MHz (2×32GB)', category: 'ram', price: 24500, specs: 'Workstation e render 3D' },
  ],
  ssd: [
    { id: 'ssd_512gb_nvme', name: 'SSD 512GB M.2 NVMe PCIe 4.0 (3500 MB/s)', category: 'ssd', price: 4200, specs: 'Arranque e programas rápidos' },
    { id: 'ssd_1tb_nvme', name: 'SSD 1TB M.2 NVMe PCIe 4.0 (5000 MB/s)', category: 'ssd', price: 7800, specs: 'Excelente espaço e velocidade' },
    { id: 'ssd_2tb_nvme', name: 'SSD 2TB M.2 NVMe High-Performance (7000 MB/s)', category: 'ssd', price: 14900, specs: 'Armazenamento massivo' },
  ],
  case: [
    { id: 'case_milan_office', name: 'Caixa ATX Office Silenciosa c/ Fonte / USB 3.0', category: 'case', price: 4500, specs: 'Design profissional discreto' },
    { id: 'case_gamer_rgb', name: 'Caixa Gaming Vidro Temperado RGB + 4 Ventoinhas', category: 'case', price: 7500, specs: 'Excelente fluxo de ar' },
    { id: 'case_workstation_silent', name: 'Caixa Workstation Isolada Acústica (Painel Metálico)', category: 'case', price: 9800, specs: 'Máximo silêncio em carga' },
  ],
  psu: [
    { id: 'psu_500w_standard', name: 'Fonte 500W 80+ Bronze Silenciosa', category: 'psu', price: 4800, specs: 'Estável para sistemas standard' },
    { id: 'psu_650w_bronze', name: 'Fonte 650W 80+ Bronze Semi-Modular', category: 'psu', price: 6500, specs: 'Ideal para gráficas dedicadas' },
    { id: 'psu_750w_gold', name: 'Fonte 750W 80+ Gold Totalmente Modular', category: 'psu', price: 9200, specs: 'Alta eficiência energética' },
    { id: 'psu_850w_gold', name: 'Fonte 850W 80+ Gold PCIe 5.0 (ATX 3.0)', category: 'psu', price: 12500, specs: 'Para workstations e GPUs topo de gama' },
  ],
};

export interface PcBuildPayload {
  clientName: string;
  phone: string;
  email: string;
  categoryProfileId: string;
  cpu: PcPartOption;
  gpu: PcPartOption;
  ram: PcPartOption;
  ssd: PcPartOption;
  caseOption: PcPartOption;
  psu: PcPartOption;
  assemblyFee: number;
  totalPrice: number;
  notes: string;
}

export interface PcBuildOrderStatusRecord {
  buildCode: string;
  categoryProfileId: string;
  cpuName: string;
  gpuName: string;
  ramName: string;
  ssdName: string;
  caseName: string;
  psuName: string;
  totalPrice: number;
  status: string;
  assignedTechnician: string;
  history: Array<{ action: string; author: string; note: string; dateIso: string }>;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  return null;
}

export function generatePcBuildCode(): string {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = new Uint8Array(4);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 4; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  for (let i = 0; i < 4; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `PCB-${year}-${suffix}`;
}

export async function submitPcBuildOrder(payload: PcBuildPayload): Promise<string> {
  const buildCode = generatePcBuildCode();
  const now = serverTimestamp();
  const ownerUid = auth.currentUser?.uid ?? '';

  const initialHistory = [
    {
      action: 'Configuração de PC submetida',
      author: 'Configurador HD Computer',
      note: `Perfil: ${payload.categoryProfileId} · Total: ${Math.round(payload.totalPrice).toLocaleString('pt-PT')} MT`,
      dateIso: new Date().toISOString(),
    },
  ];

  const batch = writeBatch(db);
  const orderRef = doc(db, 'pcBuildOrders', buildCode);
  const statusRef = doc(db, 'pcBuildOrderStatus', buildCode);

  const dataRecord = {
    buildCode,
    clientName: payload.clientName.trim().slice(0, 120),
    phone: payload.phone.trim().slice(0, 40),
    email: payload.email.trim().slice(0, 160),
    categoryProfileId: payload.categoryProfileId,
    cpuName: payload.cpu.name,
    gpuName: payload.gpu.name,
    ramName: payload.ram.name,
    ssdName: payload.ssd.name,
    caseName: payload.caseOption.name,
    psuName: payload.psu.name,
    cpuPrice: payload.cpu.price,
    gpuPrice: payload.gpu.price,
    ramPrice: payload.ram.price,
    ssdPrice: payload.ssd.price,
    casePrice: payload.caseOption.price,
    psuPrice: payload.psu.price,
    assemblyFee: payload.assemblyFee,
    totalPrice: payload.totalPrice,
    notes: payload.notes.trim().slice(0, 1000),
    status: 'Recebido',
    assignedTechnician: '',
    history: initialHistory,
    ownerUid,
    createdAt: now,
    updatedAt: now,
  };

  const statusRecord = {
    buildCode,
    categoryProfileId: payload.categoryProfileId,
    cpuName: payload.cpu.name,
    gpuName: payload.gpu.name,
    ramName: payload.ram.name,
    ssdName: payload.ssd.name,
    caseName: payload.caseOption.name,
    psuName: payload.psu.name,
    totalPrice: payload.totalPrice,
    status: 'Recebido',
    assignedTechnician: '',
    history: initialHistory,
    createdAt: now,
    updatedAt: now,
  };

  batch.set(orderRef, dataRecord);
  batch.set(statusRef, statusRecord);

  try {
    await batch.commit();
    return buildCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `pcBuildOrders/${buildCode}`);
  }
}

export async function trackPcBuildOrder(rawCode: string): Promise<PcBuildOrderStatusRecord | null> {
  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9\-]/g, '');
  if (code.length < 6) return null;
  const path = `pcBuildOrderStatus/${code}`;
  try {
    const snap = await getDoc(doc(db, 'pcBuildOrderStatus', code));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      buildCode: String(data.buildCode),
      categoryProfileId: String(data.categoryProfileId ?? 'custom'),
      cpuName: String(data.cpuName ?? ''),
      gpuName: String(data.gpuName ?? ''),
      ramName: String(data.ramName ?? ''),
      ssdName: String(data.ssdName ?? ''),
      caseName: String(data.caseName ?? ''),
      psuName: String(data.psuName ?? ''),
      totalPrice: Number(data.totalPrice ?? 0),
      status: String(data.status ?? 'Recebido'),
      assignedTechnician: String(data.assignedTechnician ?? ''),
      history: Array.isArray(data.history) ? data.history : [],
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}
