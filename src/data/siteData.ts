export const IMAGES = {
  hero: '/src/assets/images/hero_executive_workspace_1798396800639.jpg',
  portrait: '/src/assets/images/portrait_founder_studio_1798396800871.jpg',
  sigep: '/src/assets/images/project_sigep_showcase_1798396801510.jpg',
  mocambola: '/src/assets/images/project_mocambola_showcase_1798396800688.jpg',
  digitalSolutions: '/src/assets/images/project_digital_solutions_1798396801901.jpg',
  institutionalPortal: '/src/assets/images/portfolio_portal_institucional_1798396802226.jpg',
  workshop: '/src/assets/images/workshop_computer_repair_1798397289048.jpg',
  importExport: '/src/assets/images/global_import_export_1798397289599.jpg',
  webLojaOnline: '/src/assets/images/web_loja_online_1798398517049.jpg',
  webLojaCheckout: '/src/assets/images/web_loja_checkout_1798398517887.jpg',
  webSistemaEscolar: '/src/assets/images/web_sistema_escolar_1798398518698.jpg',
  webEscolaPortal: '/src/assets/images/web_escola_portal_1798398518954.jpg',
  storeLaptopPro: '/src/assets/images/store_laptop_pro_1798398961104.jpg',
  storeSmartTv: '/src/assets/images/store_smart_tv_1798398961065.jpg',
  storeSmartphone: '/src/assets/images/store_smartphone_1798398961818.jpg',
  storePcParts: '/src/assets/images/store_pc_parts_1798398961775.jpg',
  storeDesktopPc: '/src/assets/images/store_desktop_pc_1798398962123.jpg',
  logo: '/assets/aistudio/Log_tipo_HD_Computer_em_3D_Glossy_7ed96a05.png',
  storeBanner: '/assets/aistudio/image_f8e8ec92.png',
  itServicesBanner: '/assets/aistudio/image_ddd77050.png',
  workshopBanner: '/assets/aistudio/image_34fe6042.png',
  pcBuilderBanner: '/assets/aistudio/image_a1f1fdc3.png',
  aboutTeam: '/assets/aistudio/image_5a14028f.png',
  homeBanner: '/assets/aistudio/image_aa74eeec.png',
  footerBanner: '/assets/aistudio/image_3396d1b1.png',
} as const;

export const SITE_CONFIG = {
  brandName: 'HD Computer',
  tagline: 'Tecnologia ao seu alcance',
  ownerLabel: 'HD Computer · Tecnologia ao seu alcance',
  email: 'hdcomputer@gmail.com',
  secondaryEmail: 'fttripas@gmail.com',
  whatsappNumber: '258827520137',
  whatsappDisplay: '+258 82 752 0137',
  supportPhone: '+258 84 954 7771',
  supportPhoneClean: '258849547771',
  location: 'Tete – Cahora Bassa',
  streetAddress: 'Rua do Hospital Rural de Songo',
  fullLocation: 'Rua do Hospital Rural de Songo, Songo, Cahora Bassa, Tete, Moçambique',
  googleMapsUrl: 'https://maps.google.com/?q=Songo,+Cahora+Bassa,+Tete,+Mozambique',
  schedule: 'Segunda a Sexta · 08h00 – 17h30',
  defaultWhatsappMessage:
    'Olá! Visitei o portal da HD Computer e gostaria de solicitar informações sobre os vossos serviços de consultoria, informática, web, oficina, loja ou importação e exportação.',
} as const;

export function buildWhatsAppUrl(message: string, customNumber?: string): string {
  const encoded = encodeURIComponent(message);
  const number = customNumber || SITE_CONFIG.whatsappNumber;
  return `https://wa.me/${number}?text=${encoded}`;
}

export interface MetricItem {
  value: string;
  label: string;
  detail: string;
}

export const HERO_METRICS: MetricItem[] = [
  {
    value: '5 Áreas',
    label: 'Atuação integrada',
    detail: 'Consultoria, serviços TI, web, oficina e comércio',
  },
  {
    value: 'Software + HW',
    label: 'Solução completa',
    detail: 'Do sistema digital ao equipamento físico',
  },
  {
    value: 'SIGEP · Web',
    label: 'Projetos comprovados',
    detail: 'Plataformas institucionais e desportivas',
  },
  {
    value: 'Global',
    label: 'Importação e exportação',
    detail: 'Equipamentos, peças e logística sob encomenda',
  },
];

export interface AboutPillar {
  number: string;
  title: string;
  description: string;
}

export const ABOUT_PILLARS: AboutPillar[] = [
  {
    number: '01',
    title: 'Consultoria e visão empresarial',
    description:
      'Acompanhamos instituições e empresas na escolha, planeamento e modernização da sua infraestrutura tecnológica e dos seus processos digitais.',
  },
  {
    number: '02',
    title: 'Capacidade técnica e oficina própria',
    description:
      'Unimos engenharia de software, assistência informática e oficina equipada para diagnóstico, reparação e montagem personalizada de computadores.',
  },
  {
    number: '03',
    title: 'Fornecimento e comércio internacional',
    description:
      'Facilitamos a importação e exportação de equipamentos informáticos, componentes e soluções técnicas com rigor documental e prazos acompanhados.',
  },
];

export interface AboutValueItem {
  id: string;
  title: string;
  description: string;
}

export const ABOUT_VALUES: AboutValueItem[] = [
  {
    id: 'profissionalismo',
    title: 'Profissionalismo',
    description: 'Compromisso com a qualidade dos serviços.',
  },
  {
    id: 'inovacao',
    title: 'Inovação',
    description: 'Utilização de tecnologias modernas.',
  },
  {
    id: 'confianca',
    title: 'Confiança',
    description: 'Transparência nas relações com os clientes.',
  },
  {
    id: 'responsabilidade',
    title: 'Responsabilidade',
    description: 'Dedicação e respeito pelos compromissos.',
  },
  {
    id: 'excelencia',
    title: 'Excelência',
    description: 'Procura constante pela satisfação dos clientes.',
  },
];

export interface AboutActivityArea {
  number: string;
  title: string;
  pageId:
    | 'consultoria-ti'
    | 'servicos-informaticos'
    | 'oficina-reparacao'
    | 'montagem-pcs'
    | 'importacao-exportacao'
    | 'loja'
    | 'projetos-web';
}

export const ABOUT_ACTIVITY_AREAS: AboutActivityArea[] = [
  { number: '01', title: 'Consultoria informática.', pageId: 'consultoria-ti' },
  { number: '02', title: 'Prestação de serviços informáticos.', pageId: 'servicos-informaticos' },
  { number: '03', title: 'Oficina de reparação de computadores.', pageId: 'oficina-reparacao' },
  { number: '04', title: 'Montagem de computadores à medida.', pageId: 'montagem-pcs' },
  { number: '05', title: 'Importação e exportação.', pageId: 'importacao-exportacao' },
  {
    number: '06',
    title: 'Comercialização de computadores, televisores, telefones e peças.',
    pageId: 'loja',
  },
  { number: '07', title: 'Desenvolvimento de websites e sistemas.', pageId: 'projetos-web' },
  {
    number: '08',
    title: 'Redes, segurança e infraestruturas informáticas.',
    pageId: 'servicos-informaticos',
  },
];

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  category: string;
  summary: string;
  deliverables: string[];
  idealFor: string;
  featured?: boolean;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'consultoria-informatica',
    number: '01',
    title: 'Consultoria Informática',
    category: 'Estratégia & Arquitetura',
    summary:
      'Diagnóstico tecnológico, planeamento de infraestruturas, segurança de dados, transformação digital e apoio executivo na aquisição de soluções para empresas e instituições.',
    deliverables: [
      'Auditoria de sistemas, redes e processos internos',
      'Plano de modernização tecnológica e segurança',
      'Especificação técnica para compras e concursos',
      'Formação e capacitação de equipas técnicas',
    ],
    idealFor: 'Direções, instituições públicas e empresas em crescimento',
    featured: true,
  },
  {
    id: 'prestacao-servicos-ti',
    number: '02',
    title: 'Prestação de Serviços Informáticos',
    category: 'Suporte & Infraestrutura',
    summary:
      'Assistência técnica contínua ou avulsa, instalação e configuração de redes, servidores, backups, licenciamento e suporte diário a utilizadores presenciais ou remotos.',
    deliverables: [
      'Manutenção preventiva e corretiva de parques TI',
      'Configuração de redes cabladas, Wi-Fi e segurança',
      'Instalação de sistemas operativos e cópias de segurança',
      'Contratos de assistência para escritórios e PMEs',
    ],
    idealFor: 'Empresas, escolas, clínicas e escritórios profissionais',
  },
  {
    id: 'desenvolvimento-web',
    number: '03',
    title: 'Desenvolvimento de Páginas e Projetos Web',
    category: 'Referências SIGEP & MOÇAMBOLA',
    summary:
      'Criação de websites institucionais, portais comerciais, plataformas de gestão e sistemas web sob medida — incluindo soluções como o SIGEP e o MOÇAMBOLA.',
    deliverables: [
      'Websites responsivos e páginas de captação de clientes',
      'Sistemas de gestão institucional e dashboards',
      'Portais desportivos, catálogos e aplicações web',
      'Integração com WhatsApp, e-mail e alojamento',
    ],
    idealFor: 'Empresas, organizações, ligas e projetos de marca',
  },
  {
    id: 'oficina-reparacao-montagem',
    number: '04',
    title: 'Oficina de Reparação e Montagem de Computadores',
    category: 'Hardware & Laboratório',
    summary:
      'Diagnóstico rigoroso e reparação de portáteis e desktops, substituição de componentes, upgrades de desempenho e montagem de computadores personalizados à medida de cada necessidade.',
    deliverables: [
      'Reparação de placas, ecrãs, teclados e fontes',
      'Upgrades de memória RAM, SSD e refrigeração',
      'Montagem de PCs para escritório, edição ou gaming',
      'Limpeza interna, pasta térmica e testes de estabilidade',
    ],
    idealFor: 'Particulares, estudantes, empresas e criadores',
  },
  {
    id: 'importacao-exportacao',
    number: '05',
    title: 'Importação e Exportação',
    category: 'Comércio & Logística',
    summary:
      'Intermediação, aquisição e fornecimento internacional de equipamentos informáticos, peças de reposição, periféricos e mercadorias sob encomenda com acompanhamento completo.',
    deliverables: [
      'Prospeção de fornecedores internacionais fiáveis',
      'Encomendas corporativas de portáteis, servidores e peças',
      'Coordenação documental, despacho e entrega',
      'Fornecimento de stock e soluções de exportação',
    ],
    idealFor: 'Instituições, revendedores, empresas e empreendedores',
  },
];

export type ProjectDemoType = 'sigep' | 'mocambola' | 'workshop' | 'trade';

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  category: 'Web & Sistemas' | 'Oficina Técnica' | 'Importação & Exportação' | 'Consultoria & Serviços';
  year: string;
  image: string;
  imageAlt: string;
  summary: string;
  challenge: string;
  solution: string;
  highlights: string[];
  metrics: { value: string; label: string }[];
  demoType?: ProjectDemoType;
  serviceOption: string;
  featured: boolean;
}

export const FLAGSHIP_PROJECTS: ProjectItem[] = [
  {
    id: 'sigep',
    code: 'Projeto Web 01',
    title: 'SIGEP',
    subtitle: 'Sistema Integrado de Gestão e Planificação Institucional',
    category: 'Web & Sistemas',
    year: 'Plataforma Ativa',
    image: IMAGES.sigep,
    imageAlt: 'Interface do sistema de gestão institucional SIGEP num portátil moderno sobre pedra escura',
    summary:
      'Plataforma web concebida para centralizar a gestão, planificação, administração, acompanhamento de processos e automatização de relatórios institucionais num único ambiente seguro.',
    challenge:
      'Organizações com múltiplos departamentos enfrentam dispersão de ficheiros, lentidão no acompanhamento de metas e dificuldade em consolidar relatórios executivos fiáveis.',
    solution:
      'O SIGEP unifica planos anuais, indicadores de execução, gestão de tarefas e emissão de relatórios em tempo real, com controlo rigoroso de perfis de utilizador.',
    highlights: [
      'Planificação operacional e monitoria de metas por departamento',
      'Gestão estruturada de processos, prazos e responsáveis',
      'Dashboards executivos com visão consolidada de desempenho',
      'Exportação ágil de relatórios periódicos e sínteses de gestão',
    ],
    metrics: [
      { value: '4 Módulos', label: 'Núcleo integrado de gestão' },
      { value: 'Multiperfil', label: 'Acesso por níveis de permissão' },
      { value: 'Web', label: 'Sem instalação local obrigatória' },
    ],
    demoType: 'sigep',
    serviceOption: 'Desenvolvimento de Páginas e Projetos Web',
    featured: true,
  },
  {
    id: 'mocambola',
    code: 'Projeto Web 02',
    title: 'MOÇAMBOLA',
    subtitle: 'Plataforma Digital de Acompanhamento Desportivo',
    category: 'Web & Sistemas',
    year: 'Plataforma Ativa',
    image: IMAGES.mocambola,
    imageAlt: 'Estádio de futebol iluminado ao entardecer representando a plataforma desportiva MOÇAMBOLA',
    summary:
      'Portal moderno dedicado ao acompanhamento da principal competição nacional de futebol, reunindo jogos, clubes, classificações, resultados e estatísticas com leitura rápida.',
    challenge:
      'Adeptos, jornalistas e clubes necessitavam de uma experiência clara, rápida e mobile-first para consultar jornadas, tabelas classificativas e histórico de resultados sem ruído visual.',
    solution:
      'Arquitetura pensada para consulta instantânea: separadores por jornada, tabela classificativa dinâmica, fichas de clubes e destaques estatísticos.',
    highlights: [
      'Tabela classificativa com pontos, jogos, vitórias e saldo de golos',
      'Calendário de jornadas, resultados e próximas partidas',
      'Arquivo estruturado de clubes e comparativos estatísticos',
      'Navegação rápida adaptada a telemóveis e redes móveis',
    ],
    metrics: [
      { value: '16 Clubes', label: 'Estrutura de época completa' },
      { value: '30 Jornadas', label: 'Cobertura de calendário e resultados' },
      { value: 'Mobile', label: 'Leitura imediata em qualquer ecrã' },
    ],
    demoType: 'mocambola',
    serviceOption: 'Desenvolvimento de Páginas e Projetos Web',
    featured: true,
  },
  {
    id: 'oficina-tecnica',
    code: 'Operação 03',
    title: 'Oficina de Reparação & Montagem',
    subtitle: 'Laboratório Técnico de Computadores, Upgrades e Estações à Medida',
    category: 'Oficina Técnica',
    year: 'Atendimento Ativo',
    image: IMAGES.workshop,
    imageAlt: 'Oficina moderna de reparação e montagem personalizada de computadores em ambiente azul-escuro e dourado',
    summary:
      'Unidade técnica dedicada ao diagnóstico eletrónico e funcional de portáteis e desktops, reparação de avarias, otimização de desempenho e montagem completa de computadores sob encomenda.',
    challenge:
      'Paragens de equipamento comprometem a produtividade das empresas e de utilizadores particulares, exigindo diagnósticos transparentes, peças fiáveis e reparações duradouras.',
    solution:
      'Processo técnico padronizado em bancada antiestática: avaliação detalhada, orçamento prévio claro, execução com componentes originais e bateria de testes antes da entrega.',
    highlights: [
      'Diagnóstico completo de hardware e sistema operativo',
      'Substituição de ecrãs, baterias, teclados, discos e placas',
      'Montagem personalizada de PCs para trabalho, arquitetura ou gaming',
      'Limpeza profunda, renovação térmica e recuperação de velocidade',
    ],
    metrics: [
      { value: 'Orçamento', label: 'Avaliação clara antes da reparação' },
      { value: 'Garantia', label: 'Serviços e peças testados em bancada' },
      { value: 'Sob medida', label: 'Configuração adaptada ao seu uso' },
    ],
    demoType: 'workshop',
    serviceOption: 'Oficina de Reparação e Montagem de Computadores',
    featured: true,
  },
  {
    id: 'importacao-exportacao',
    code: 'Operação 04',
    title: 'Importação & Exportação',
    subtitle: 'Fornecimento Tecnológico e Logística Internacional',
    category: 'Importação & Exportação',
    year: 'Sob Encomenda',
    image: IMAGES.importExport,
    imageAlt: 'Terminal portuário internacional iluminado ao anoitecer representando serviços de importação e exportação',
    summary:
      'Operações de importação e exportação direcionadas ao fornecimento de computadores, servidores, peças de informática, periféricos e mercadorias específicas para clientes empresariais e particulares.',
    challenge:
      'A aquisição direta de equipamentos fora do país envolve riscos de fornecedores, documentação aduaneira complexa e falta de visibilidade sobre os prazos de trânsito.',
    solution:
      'Gestão ponta a ponta do pedido: cotação transparente, verificação técnica junto do fornecedor, acompanhamento do transporte e apoio na entrega final ao cliente.',
    highlights: [
      'Encomenda de portáteis, desktops, impressoras e redes',
      'Importação de peças e componentes para reparação e montagem',
      'Acompanhamento documental e logístico de remessas',
      'Apoio a projetos de exportação e parcerias comerciais',
    ],
    metrics: [
      { value: 'B2B & B2C', label: 'Atendimento a empresas e particulares' },
      { value: 'Sob consulta', label: 'Cotações rápidas e detalhadas' },
      { value: 'Rastreio', label: 'Acompanhamento de cada etapa' },
    ],
    demoType: 'trade',
    serviceOption: 'Importação e Exportação',
    featured: true,
  },
];

export type PortfolioCategory =
  | 'Todos'
  | 'Consultoria & Serviços'
  | 'Web & Sistemas'
  | 'Oficina Técnica'
  | 'Importação & Exportação';

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, 'Todos'>;
  year: string;
  context: string;
  summary: string;
  deliverables: string[];
  image?: string;
  imageAlt?: string;
  visualType?: 'consulting' | 'analytics';
  linkedProjectId?: string;
  serviceOption: string;
}

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'port-sigep',
    title: 'Painel Executivo e Planificação SIGEP',
    category: 'Web & Sistemas',
    year: '2025 – 2026',
    context: 'Sistema Web · Gestão Institucional',
    summary:
      'Consolidação de planos de atividades, acompanhamento de metas e relatórios periódicos com hierarquia clara de acesso e leitura imediata.',
    deliverables: ['Dashboard de execução', 'Módulo de planificação', 'Exportação de relatórios'],
    image: IMAGES.sigep,
    imageAlt: 'Painel executivo do sistema SIGEP',
    linkedProjectId: 'sigep',
    serviceOption: 'Desenvolvimento de Páginas e Projetos Web',
  },
  {
    id: 'port-mocambola',
    title: 'Central de Jogos e Classificação MOÇAMBOLA',
    category: 'Web & Sistemas',
    year: '2025 – 2026',
    context: 'Portal Desportivo · Mobile-First',
    summary:
      'Experiência limpa de acompanhamento desportivo com resultados por jornada, tabela classificativa ordenada e fichas resumidas dos clubes.',
    deliverables: ['Tabela classificativa', 'Resultados por jornada', 'Estatísticas de época'],
    image: IMAGES.mocambola,
    imageAlt: 'Vista noturna do estádio representando a central desportiva MOÇAMBOLA',
    linkedProjectId: 'mocambola',
    serviceOption: 'Desenvolvimento de Páginas e Projetos Web',
  },
  {
    id: 'port-oficina',
    title: 'Montagem de Estações e Reparação Avançada',
    category: 'Oficina Técnica',
    year: '2026',
    context: 'Oficina Informática · Hardware',
    summary:
      'Montagem personalizada de computadores de alto desempenho, upgrades de SSD NVMe e RAM, e recuperação de portáteis empresariais.',
    deliverables: ['Diagnóstico de bancada', 'Montagem personalizada', 'Testes de desempenho'],
    image: IMAGES.workshop,
    imageAlt: 'Bancada de reparação e montagem de computadores',
    linkedProjectId: 'oficina-tecnica',
    serviceOption: 'Oficina de Reparação e Montagem de Computadores',
  },
  {
    id: 'port-import-export',
    title: 'Fornecimento e Logística de Equipamentos TI',
    category: 'Importação & Exportação',
    year: '2026',
    context: 'Comércio Internacional · Sob Encomenda',
    summary:
      'Aquisição internacional e entrega programada de lotes de computadores, componentes, equipamentos de rede e mercadorias diversas.',
    deliverables: ['Cotação internacional', 'Coordenação de embarque', 'Entrega acompanhada'],
    image: IMAGES.importExport,
    imageAlt: 'Terminal marítimo representando operações de importação e exportação',
    linkedProjectId: 'importacao-exportacao',
    serviceOption: 'Importação e Exportação',
  },
  {
    id: 'port-portal-inst',
    title: 'Páginas Institucionais e Portais Corporativos',
    category: 'Web & Sistemas',
    year: '2026',
    context: 'Presença Digital · Comunicação',
    summary:
      'Websites modernos desenhados para apresentar serviços, projetos e canais de atendimento ao público, empresas e instituições.',
    deliverables: ['Arquitetura web', 'Design responsivo', 'Formulários e WhatsApp'],
    image: IMAGES.institutionalPortal,
    imageAlt: 'Edifício institucional moderno em vidro azul-escuro com reflexos dourados',
    serviceOption: 'Desenvolvimento de Páginas e Projetos Web',
  },
  {
    id: 'port-consultoria',
    title: 'Consultoria, Redes e Suporte Empresarial',
    category: 'Consultoria & Serviços',
    year: '2025 – 2026',
    context: 'Serviços TI · Infraestrutura',
    summary:
      'Reestruturação de redes de escritório, política de backups, auditoria de equipamentos e contratos mensais de assistência informática.',
    deliverables: ['Diagnóstico de parque TI', 'Redes e segurança', 'Acompanhamento mensal'],
    visualType: 'consulting',
    serviceOption: 'Consultoria Informática',
  },
];

export interface ClientSector {
  number: string;
  title: string;
  description: string;
  examples: string;
}

export const CLIENT_SECTORS: ClientSector[] = [
  {
    number: '01',
    title: 'Instituições Públicas',
    description:
      'Consultoria informática, sistemas de planificação e gestão (SIGEP), manutenção de equipamentos e fornecimento sob medida.',
    examples: 'Direções · Serviços · Departamentos',
  },
  {
    number: '02',
    title: 'Empresas e PMEs',
    description:
      'Suporte técnico contínuo, desenvolvimento de páginas web, redes corporativas e importação de equipamentos informáticos.',
    examples: 'Escritórios · Comércio · Indústria',
  },
  {
    number: '03',
    title: 'Entidades Desportivas e Sociais',
    description:
      'Plataformas digitais de acompanhamento de competições (MOÇAMBOLA), websites institucionais e apoio técnico em eventos.',
    examples: 'Ligas · Clubes · Associações',
  },
  {
    number: '04',
    title: 'Particulares e Empreendedores',
    description:
      'Reparação e montagem de computadores na nossa oficina, páginas web profissionais e encomendas internacionais de tecnologia.',
    examples: 'Estudantes · Profissionais · Negócios',
  },
];

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: '01',
    title: 'Contacto e Diagnóstico',
    description:
      'Analisamos a sua necessidade — seja consultoria, projeto web, reparação na oficina ou pedido de importação/exportação.',
  },
  {
    step: '02',
    title: 'Proposta Transparente',
    description:
      'Apresentamos o plano técnico, os prazos estimados, especificações e orçamento detalhado antes de iniciar qualquer trabalho.',
  },
  {
    step: '03',
    title: 'Execução e Testes',
    description:
      'Desenvolvimento do sistema, intervenção em bancada ou coordenação logística com atualizações claras em cada fase.',
  },
  {
    step: '04',
    title: 'Entrega e Acompanhamento',
    description:
      'Validação conjunta com o cliente, entrega documentada e suporte técnico contínuo para garantir tranquilidade.',
  },
];

// Dados demonstrativos para o modal interativo do SIGEP
export const SIGEP_DEMO_MODULES = [
  {
    id: 'planificacao',
    name: 'Planificação',
    period: 'Plano Anual 2026',
    completion: 82,
    rows: [
      { code: 'PL-01', item: 'Modernização dos registos internos', owner: 'Dir. Administrativa', status: 'Em execução', progress: 88 },
      { code: 'PL-02', item: 'Digitalização de planos trimestrais', owner: 'Unid. Planificação', status: 'Concluído', progress: 100 },
      { code: 'PL-03', item: 'Consolidação de indicadores distritais', owner: 'Gab. Estudos', status: 'Em revisão', progress: 74 },
      { code: 'PL-04', item: 'Formação das equipas técnicas', owner: 'Recursos Humanos', status: 'Em execução', progress: 65 },
    ],
  },
  {
    id: 'processos',
    name: 'Processos',
    period: 'Fluxo Operacional',
    completion: 91,
    rows: [
      { code: 'PR-104', item: 'Aprovação de plano orçamental Q1', owner: 'Secretaria Geral', status: 'Aprovado', progress: 100 },
      { code: 'PR-108', item: 'Relatório de execução técnica mensal', owner: 'Coord. Operações', status: 'Validado', progress: 100 },
      { code: 'PR-112', item: 'Parecer sobre aquisição de equipamento', owner: 'Logística', status: 'Pendente', progress: 55 },
      { code: 'PR-115', item: 'Atualização de base de colaboradores', owner: 'Recursos Humanos', status: 'Em curso', progress: 80 },
    ],
  },
  {
    id: 'relatorios',
    name: 'Relatórios',
    period: 'Sínteses Executivas',
    completion: 95,
    rows: [
      { code: 'RL-2026-01', item: 'Balanço de atividades — 1.º Trimestre', owner: 'Direção Geral', status: 'Emitido', progress: 100 },
      { code: 'RL-2026-02', item: 'Mapa comparativo de cumprimento de metas', owner: 'Planificação', status: 'Emitido', progress: 100 },
      { code: 'RL-2026-03', item: 'Quadro resumo de pendências por área', owner: 'Secretaria', status: 'Agendado', progress: 85 },
    ],
  },
];

// Dados demonstrativos para o modal interativo do MOÇAMBOLA
export const MOCAMBOLA_DEMO_STANDINGS = [
  { pos: 1, club: 'Ferroviário de Maputo', played: 12, won: 8, drawn: 3, lost: 1, gf: 21, ga: 7, pts: 27 },
  { pos: 2, club: 'Black Bulls', played: 12, won: 8, drawn: 2, lost: 2, gf: 24, ga: 10, pts: 26 },
  { pos: 3, club: 'Costa do Sol', played: 12, won: 7, drawn: 2, lost: 3, gf: 18, ga: 11, pts: 23 },
  { pos: 4, club: 'UD Songo', played: 12, won: 6, drawn: 4, lost: 2, gf: 16, ga: 9, pts: 22 },
  { pos: 5, club: 'Ferroviário da Beira', played: 12, won: 5, drawn: 3, lost: 4, gf: 13, ga: 12, pts: 18 },
  { pos: 6, club: 'Ferroviário de Nampula', played: 12, won: 4, drawn: 3, lost: 5, gf: 11, ga: 14, pts: 15 },
];

export const MOCAMBOLA_DEMO_FIXTURES = [
  { round: 'Jornada 12', date: 'Dom · 15h00', home: 'Ferroviário de Maputo', score: '2 – 1', away: 'UD Songo', venue: 'Estádio da Machava' },
  { round: 'Jornada 12', date: 'Dom · 15h00', home: 'Black Bulls', score: '3 – 0', away: 'Ferroviário de Nampula', venue: 'Campo da Tchumene' },
  { round: 'Jornada 12', date: 'Sáb · 15h00', home: 'Costa do Sol', score: '1 – 1', away: 'Ferroviário da Beira', venue: 'Estádio do Costa do Sol' },
  { round: 'Jornada 13', date: 'Próximo Sáb', home: 'UD Songo', score: 'vs', away: 'Black Bulls', venue: 'Estádio 27 de Novembro' },
];

// Catálogo interativo de serviços da Oficina Técnica
export const WORKSHOP_DEMO_SERVICES = [
  { code: 'OF-01', service: 'Diagnóstico técnico completo', device: 'Portátil / Desktop', estimate: '24h – 48h', note: 'Relatório de avaria e orçamento prévio' },
  { code: 'OF-02', service: 'Upgrade SSD NVMe + Memória RAM', device: 'Portátil / Desktop', estimate: 'No próprio dia', note: 'Clonagem ou instalação limpa incluída' },
  { code: 'OF-03', service: 'Montagem de PC à medida', device: 'Workstation / Gaming', estimate: '48h – 72h', note: 'Arrumação de cabos e testes de carga' },
  { code: 'OF-04', service: 'Substituição de ecrã, teclado ou bateria', device: 'Portátil', estimate: 'Sob disponibilidade', note: 'Componentes testados e com garantia' },
  { code: 'OF-05', service: 'Limpeza interna e renovação térmica', device: 'Portátil / Desktop', estimate: 'No próprio dia', note: 'Redução de ruído e sobreaquecimento' },
];

// Etapas e linhas de produto de Importação e Exportação
export const TRADE_DEMO_LINES = [
  { area: 'Equipamentos TI', items: 'Portáteis corporativos, desktops, servidores, monitores e impressoras', mode: 'Importação sob encomenda' },
  { area: 'Peças e Componentes', items: 'Discos SSD, memórias RAM, placas-mãe, ecrãs, baterias e carregadores', mode: 'Stock e reposição' },
  { area: 'Redes e Energia', items: 'Routers, switches, pontos de acesso Wi-Fi, bastidores e UPS', mode: 'Fornecimento B2B' },
  { area: 'Comércio Geral e Exportação', items: 'Apoio à procura de fornecedores, documentação e embarque de mercadorias', mode: 'Importação / Exportação' },
];

export type WebProjectStatus = 'em-desenvolvimento' | 'concluido';

export interface WebProjectGalleryImage {
  src: string;
  alt: string;
  title: string;
  caption: string;
}

export interface WebProjectProgressStage {
  label: string;
  percent: number;
  state: 'Concluído' | 'Em curso' | 'Planeado';
}

export interface WebProjectItem {
  id: 'sigep' | 'mocambola' | 'loja-online' | 'sistema-escolar';
  title: string;
  subtitle: string;
  shortSummary: string;
  status: WebProjectStatus;
  statusLabel: 'Concluído' | 'Em desenvolvimento';
  category: string;
  year: string;
  progress: number;
  progressStages: WebProjectProgressStage[];
  coverImage: string;
  coverAlt: string;
  description: string;
  objectives: string[];
  features: string[];
  technologies: string[];
  canExperiment: boolean;
  gallery: WebProjectGalleryImage[];
  serviceOption: string;
}

export const WEB_PROJECTS: WebProjectItem[] = [
  {
    id: 'loja-online',
    title: 'Projecto Loja Online',
    subtitle: 'Plataforma de comércio electrónico',
    shortSummary: 'Plataforma de comércio electrónico.',
    status: 'em-desenvolvimento',
    statusLabel: 'Em desenvolvimento',
    category: 'Comércio Electrónico',
    year: '2026',
    progress: 72,
    progressStages: [
      { label: 'Arquitectura e catálogo de produtos', percent: 100, state: 'Concluído' },
      { label: 'Carrinho de compras e checkout responsivo', percent: 85, state: 'Em curso' },
      { label: 'Integração de pagamentos móveis e e-mail', percent: 60, state: 'Em curso' },
      { label: 'Painel administrativo de encomendas e stock', percent: 45, state: 'Em curso' },
    ],
    coverImage: IMAGES.webLojaOnline,
    coverAlt: 'Interface do Projecto Loja Online exibida num computador portátil moderno',
    description:
      'Plataforma web completa de comércio electrónico concebida para empresas e lojas moçambicanas venderem produtos online com catálogo organizado, carrinho dinâmico, controlo de stock e pedidos rápidos por telemóvel ou computador.',
    objectives: [
      'Permitir a exposição organizada de produtos por categorias, preços e disponibilidade em tempo real.',
      'Simplificar o processo de compra em poucos passos, com foco em clientes que acedem por telemóvel.',
      'Centralizar a gestão de encomendas, notificações automáticas e atualização de inventário para a equipa comercial.',
    ],
    features: [
      'Catálogo pesquisável com filtros por categoria e preço',
      'Carrinho de compras persistente e cálculo automático de totais',
      'Finalização de pedido integrada com pagamentos locais e WhatsApp',
      'Painel de gestão de produtos, clientes e estado das entregas',
    ],
    technologies: [
      'React & TypeScript',
      'Tailwind CSS',
      'Node.js & Express',
      'Base de Dados SQL',
      'API de Pagamentos',
      'Design Responsivo',
    ],
    canExperiment: true,
    gallery: [
      {
        src: IMAGES.webLojaOnline,
        alt: 'Página inicial e montra de produtos do Projecto Loja Online',
        title: 'Montra e Catálogo Principal',
        caption: 'Apresentação editorial dos produtos em destaque com navegação por categorias.',
      },
      {
        src: IMAGES.webLojaCheckout,
        alt: 'Ecrã de carrinho de compras e versão tablet do Projecto Loja Online',
        title: 'Carrinho e Experiência Multi-Dispositivo',
        caption: 'Resumo da encomenda e adaptação fiel entre tablet e computador.',
      },
      {
        src: IMAGES.digitalSolutions,
        alt: 'Protótipo responsivo da versão móvel da loja online',
        title: 'Fluxo de Navegação Móvel',
        caption: 'Estrutura pensada para consulta ágil e compra em ecrãs pequenos.',
      },
    ],
    serviceOption: 'Desenvolvimento de Páginas e Projetos Web',
  },
  {
    id: 'sistema-escolar',
    title: 'Sistema Escolar',
    subtitle: 'Gestão académica online',
    shortSummary: 'Gestão académica online.',
    status: 'em-desenvolvimento',
    statusLabel: 'Em desenvolvimento',
    category: 'Educação & Gestão Académica',
    year: '2026',
    progress: 64,
    progressStages: [
      { label: 'Registo de alunos, turmas e matrículas', percent: 100, state: 'Concluído' },
      { label: 'Lançamento de notas e pautas digitais', percent: 75, state: 'Em curso' },
      { label: 'Controlo de assiduidade e horários', percent: 55, state: 'Em curso' },
      { label: 'Portal para encarregados de educação e propinas', percent: 30, state: 'Planeado' },
    ],
    coverImage: IMAGES.webSistemaEscolar,
    coverAlt: 'Painel de gestão académica do Sistema Escolar num portátil',
    description:
      'Plataforma web de gestão académica online orientada para escolas, institutos e centros de formação, reunindo matrículas, horários, pautas de notas, assiduidade e comunicação entre secretaria, docentes e encarregados.',
    objectives: [
      'Digitalizar o registo académico e eliminar o extravio de pautas e fichas físicas de estudantes.',
      'Facilitar o acompanhamento diário de presenças, avaliações e desempenho por turma.',
      'Disponibilizar aos encarregados de educação acesso seguro às notas, horários e avisos escolares.',
    ],
    features: [
      'Gestão completa de matrículas, turmas, disciplinas e docentes',
      'Lançamento de avaliações com cálculo automático de médias e pautas',
      'Controlo diário de presenças e emissão de mapas de assiduidade',
      'Portal do estudante e do encarregado com histórico escolar',
    ],
    technologies: [
      'React & TypeScript',
      'Tailwind CSS',
      'Node.js API REST',
      'PostgreSQL',
      'Controlo de Perfis (RBAC)',
      'Exportação PDF',
    ],
    canExperiment: true,
    gallery: [
      {
        src: IMAGES.webSistemaEscolar,
        alt: 'Dashboard académico com horários e estatísticas do Sistema Escolar',
        title: 'Painel da Secretaria e Horários',
        caption: 'Visão semanal de turmas, assiduidade e distribuição de aproveitamento.',
      },
      {
        src: IMAGES.webEscolaPortal,
        alt: 'Portal do estudante com notas e biblioteca digital no Sistema Escolar',
        title: 'Portal de Notas e Biblioteca Digital',
        caption: 'Consulta de classificações por disciplina, média global e materiais de apoio.',
      },
      {
        src: IMAGES.institutionalPortal,
        alt: 'Módulo institucional de administração escolar',
        title: 'Gestão Administrativa Multiusuário',
        caption: 'Ambiente separado por níveis de acesso para direção, professores e alunos.',
      },
    ],
    serviceOption: 'Desenvolvimento de Páginas e Projetos Web',
  },
  {
    id: 'sigep',
    title: 'SIGEP',
    subtitle: 'Sistema Integrado de Gestão e Planificação Institucional',
    shortSummary: 'Plataforma de gestão, planificação, processos e relatórios institucionais.',
    status: 'concluido',
    statusLabel: 'Concluído',
    category: 'Gestão Institucional',
    year: 'Concluído · Em operação',
    progress: 100,
    progressStages: [
      { label: 'Módulo de Planificação Anual', percent: 100, state: 'Concluído' },
      { label: 'Fluxo de Processos e Despachos', percent: 100, state: 'Concluído' },
      { label: 'Painéis Executivos e Relatórios', percent: 100, state: 'Concluído' },
      { label: 'Perfis de Acesso e Auditoria', percent: 100, state: 'Concluído' },
    ],
    coverImage: IMAGES.sigep,
    coverAlt: 'Interface do sistema de gestão institucional SIGEP num portátil moderno',
    description:
      'Plataforma web concluída para centralizar a planificação estratégica, administração interna, tramitação de processos e geração automática de relatórios institucionais num único ambiente seguro.',
    objectives: [
      'Substituir documentos dispersos por um repositório único de planos de atividades e metas.',
      'Garantir rastreabilidade completa sobre cada processo, responsável e prazo institucional.',
      'Fornecer à direção indicadores consolidados para tomada de decisão em tempo real.',
    ],
    features: [
      'Planificação operacional e monitoria de metas por departamento',
      'Gestão estruturada de processos, prazos e aprovações',
      'Dashboards executivos com taxas de execução por área',
      'Exportação ágil de relatórios periódicos e sínteses de gestão',
    ],
    technologies: [
      'React & TypeScript',
      'Tailwind CSS',
      'Node.js & Express',
      'PostgreSQL',
      'Autenticação Segura',
      'Relatórios Tabulares',
    ],
    canExperiment: true,
    gallery: [
      {
        src: IMAGES.sigep,
        alt: 'Painel executivo do sistema SIGEP com gráficos e tabelas financeiras',
        title: 'Painel Executivo de Desempenho',
        caption: 'Indicadores consolidados, gráficos comparativos e mapas financeiros.',
      },
      {
        src: IMAGES.institutionalPortal,
        alt: 'Arquitetura institucional apoiada pelo SIGEP',
        title: 'Estrutura Multi-Departamento',
        caption: 'Coordenação unificada entre direções, secretarias e unidades técnicas.',
      },
      {
        src: IMAGES.digitalSolutions,
        alt: 'Interface responsiva de consulta em tablet e computador',
        title: 'Acesso em Qualquer Dispositivo',
        caption: 'Consulta segura de relatórios a partir do escritório ou em deslocação.',
      },
    ],
    serviceOption: 'Apresentação SIGEP',
  },
  {
    id: 'mocambola',
    title: 'MOÇAMBOLA',
    subtitle: 'Plataforma Digital de Acompanhamento Desportivo',
    shortSummary: 'Acompanhamento de jogos, clubes, classificações, resultados e estatísticas.',
    status: 'concluido',
    statusLabel: 'Concluído',
    category: 'Plataforma Desportiva',
    year: 'Concluído · Em operação',
    progress: 100,
    progressStages: [
      { label: 'Tabela Classificativa Dinâmica', percent: 100, state: 'Concluído' },
      { label: 'Calendário de Jornadas e Resultados', percent: 100, state: 'Concluído' },
      { label: 'Pesquisa e Fichas de Clubes', percent: 100, state: 'Concluído' },
      { label: 'Otimização Mobile-First', percent: 100, state: 'Concluído' },
    ],
    coverImage: IMAGES.mocambola,
    coverAlt: 'Estádio de futebol iluminado representando a plataforma desportiva MOÇAMBOLA',
    description:
      'Portal desportivo concluído para acompanhamento completo da principal competição nacional de futebol, reunindo jornadas, classificações atualizadas, resultados, recintos e estatísticas num formato rápido e acessível.',
    objectives: [
      'Disponibilizar a adeptos, clubes e imprensa uma fonte clara e rápida para resultados e classificações.',
      'Garantir carregamento leve e leitura legível em telemóveis e redes de dados móveis.',
      'Organizar o histórico das épocas, jornadas e desempenho comparativo entre equipas.',
    ],
    features: [
      'Tabela classificativa com pontos, jogos, vitórias e saldo de golos',
      'Pesquisa instantânea por clube na tabela da competição',
      'Calendário de jornadas, marcadores finais e estádios',
      'Interface adaptada para consulta rápida em qualquer ecrã',
    ],
    technologies: [
      'React & TypeScript',
      'Tailwind CSS',
      'API de Dados Desportivos',
      'Filtro em Tempo Real',
      'Design Mobile-First',
      'Tipografia Tabular',
    ],
    canExperiment: true,
    gallery: [
      {
        src: IMAGES.mocambola,
        alt: 'Estádio iluminado em destaque na plataforma MOÇAMBOLA',
        title: 'Cobertura de Jornadas e Recintos',
        caption: 'Informação organizada por jornada, horário e estádio de cada partida.',
      },
      {
        src: IMAGES.digitalSolutions,
        alt: 'Visualização multi-ecrã em tablet e portátil da plataforma MOÇAMBOLA',
        title: 'Consulta Mobile e Desktop',
        caption: 'Tabelas com alinhamento tabular perfeito para pontos e diferença de golos.',
      },
      {
        src: IMAGES.hero,
        alt: 'Centro editorial de acompanhamento estatístico',
        title: 'Painel de Estatísticas e Arquivo',
        caption: 'Base organizada para acompanhar a evolução dos clubes ao longo da época.',
      },
    ],
    serviceOption: 'Apresentação MOÇAMBOLA',
  },
];

export type StoreCategory =
  | 'Computadores e Notebooks'
  | 'Televisores e Monitores'
  | 'Telefones e Smartphones'
  | 'Peças e Componentes'
  | 'Periféricos e Acessórios'
  | 'Impressoras e Consumíveis'
  | 'Consolas e Jogos'
  | 'Cabos, Adaptadores e Armazenamento';

export type StoreProductCondition = 'Novo' | 'Usado';

export interface StoreProductSpec {
  label: string;
  value: string;
}

export interface StoreProduct {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: StoreCategory;
  condition?: StoreProductCondition;
  price: number;
  availability: 'Em stock' | 'Sob encomenda';
  warranty: string;
  image: string;
  imageAlt: string;
  shortSummary: string;
  description: string;
  specs: StoreProductSpec[];
  workshopNote?: string;
}

export function formatMZN(amount: number): string {
  return `${new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 0 }).format(amount)} MT`;
}

export const STORE_CATEGORIES: StoreCategory[] = [
  'Computadores e Notebooks',
  'Televisores e Monitores',
  'Telefones e Smartphones',
  'Peças e Componentes',
  'Periféricos e Acessórios',
  'Impressoras e Consumíveis',
  'Consolas e Jogos',
  'Cabos, Adaptadores e Armazenamento',
];

export const STORE_CATEGORY_DESCRIPTIONS: Record<StoreCategory, string> = {
  'Computadores e Notebooks':
    'Portáteis executivos, corporativos e desktops workstation ou gaming montados e verificados na oficina.',
  'Televisores e Monitores':
    'Televisores Smart TV 4K UHD, QLED e monitores profissionais para escritório e gaming.',
  'Telefones e Smartphones':
    'Smartphones 5G desbloqueados com garantia e soluções para utilizadores individuais ou frotas empresariais.',
  'Peças e Componentes':
    'Processadores, placas gráficas, memórias RAM e motherboards originais com opção de instalação na oficina.',
  'Periféricos e Acessórios':
    'Teclados mecânicos, ratos ergonómicos, auscultadores com microfone e webcams HD.',
  'Impressoras e Consumíveis':
    'Impressoras multifuncionais laser e jato de tinta, tinteiros e toners originais.',
  'Consolas e Jogos':
    'Consolas de última geração, comandos sem fios e jogos em destaque.',
  'Cabos, Adaptadores e Armazenamento':
    'Discos externos portáteis, pens USB, hubs USB-C, cabos HDMI e adaptadores de rede.',
};

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'ft-probook-15',
    sku: 'HDC-PC-001',
    name: 'Portátil Executivo ProBook 15 G10',
    brand: 'HP / HD Computer',
    category: 'Computadores e Notebooks',
    price: 68500,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storeLaptopPro,
    imageAlt: 'Portátil executivo prateado em alumínio sobre fundo neutro',
    shortSummary: 'Intel Core i7 · 16 GB RAM · SSD NVMe 512 GB · Ecrã 15.6" Full HD IPS.',
    description:
      'Portátil concebido para trabalho empresarial, engenharia e utilização diária exigente. Chassis metálico robusto, teclado retroiluminado resistente a salpicos e autonomia para todo o dia de expediente.',
    specs: [
      { label: 'Processador', value: 'Intel Core i7 (13.ª Geração)' },
      { label: 'Memória RAM', value: '16 GB DDR4 (expansível até 32 GB)' },
      { label: 'Armazenamento', value: '512 GB SSD PCIe NVMe' },
      { label: 'Ecrã & Conectividade', value: '15.6" FHD IPS · Wi-Fi 6 · USB-C · HDMI' },
    ],
    workshopNote: 'Entregue com preparação técnica e verificação na oficina antes da entrega.',
  },
  {
    id: 'ft-workstation-ryzen',
    sku: 'HDC-PC-002',
    name: 'Desktop Workstation & Gaming HD-One',
    brand: 'HD Computer Build',
    category: 'Computadores e Notebooks',
    price: 94000,
    availability: 'Em stock',
    warranty: '12 meses na montagem',
    image: IMAGES.storeDesktopPc,
    imageAlt: 'Torre de computador desktop personalizada com iluminação subtil em vidro temperado',
    shortSummary: 'AMD Ryzen 7 · 32 GB DDR5 · 1 TB NVMe · Gráfica RTX 4060 8 GB.',
    description:
      'Computador de secretária montado à medida na nossa oficina para arquitetura, edição de vídeo, análise de dados e jogos exigentes. Arrumação profissional de cabos, fluxo térmico otimizado e teste de estabilidade.',
    specs: [
      { label: 'Processador', value: 'AMD Ryzen 7 7700X (8 Núcleos / 16 Threads)' },
      { label: 'Memória & Disco', value: '32 GB DDR5 5600 MHz · 1 TB SSD NVMe Gen4' },
      { label: 'Placa Gráfica', value: 'NVIDIA GeForce RTX 4060 8 GB GDDR6' },
      { label: 'Alimentação & Caixa', value: 'Fonte 650W 80+ Bronze · Vidro Temperado' },
    ],
    workshopNote: 'Possibilidade de personalizar RAM, disco ou monitor adicional na hora.',
  },
  {
    id: 'ft-latitude-14',
    sku: 'HDC-PC-003',
    name: 'Portátil Corporativo Latitude 14',
    brand: 'Dell / HD Computer',
    category: 'Computadores e Notebooks',
    price: 54900,
    availability: 'Sob encomenda',
    warranty: '12 meses de garantia',
    image: IMAGES.storeLaptopPro,
    imageAlt: 'Portátil compacto de 14 polegadas para produtividade empresarial',
    shortSummary: 'Intel Core i5 · 16 GB RAM · SSD 512 GB · Leve para deslocações.',
    description:
      'Equilíbrio ideal entre portabilidade e desempenho para equipas comerciais, gestores e estudantes universitários. Disponível por encomenda individual ou lotes empresariais via importação direta.',
    specs: [
      { label: 'Processador', value: 'Intel Core i5-1335U' },
      { label: 'Memória RAM', value: '16 GB DDR4 Dual Channel' },
      { label: 'Armazenamento', value: '512 GB SSD NVMe M.2' },
      { label: 'Peso & Ecrã', value: '14.0" Full HD Antirreflexo · 1.38 kg' },
    ],
    workshopNote: 'Condições especiais para aquisições em lote institucional.',
  },
  {
    id: 'ft-smarttv-55',
    sku: 'HDC-TV-001',
    name: 'Smart TV 55" 4K UHD HDR',
    brand: 'LG / Samsung Select',
    category: 'Televisores e Monitores',
    price: 36500,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storeSmartTv,
    imageAlt: 'Televisor Smart TV 4K UHD ultrafino sem molduras visíveis',
    shortSummary: 'Resolução 4K Ultra HD · HDR10 · Wi-Fi Dual Band · 3x HDMI.',
    description:
      'Televisor moderno com moldura ultrafina, imagem nítida em 4K Ultra HD e sistema inteligente pronto para streaming, apresentações corporativas em salas de reunião e entretenimento doméstico.',
    specs: [
      { label: 'Dimensão & Painel', value: '55 Polegadas (139 cm) · LED 4K UHD' },
      { label: 'Resolução & Imagem', value: '3840 × 2160 px · HDR10 / HLG' },
      { label: 'Ligações', value: '3× HDMI · 2× USB · Ethernet LAN · Wi-Fi · Bluetooth' },
      { label: 'Áudio', value: '20W Estéreo · Saída Ótica e HDMI eARC' },
    ],
  },
  {
    id: 'ft-monitor-27-ips',
    sku: 'HDC-MON-001',
    name: 'Monitor Profissional 27" 2K QHD 100Hz',
    brand: 'Dell / ASUS Pro',
    category: 'Televisores e Monitores',
    price: 21500,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storeSmartTv,
    imageAlt: 'Monitor de escritório de 27 polegadas com moldura fina e suporte ajustável',
    shortSummary: 'Resolução 2K QHD (2560×1440) · IPS · Altura Ajustável.',
    description:
      'Monitor de alta precisão de cores para programação, design, arquitetura e escritórios que exigem espaço de trabalho alargado e conforto visual prolongado.',
    specs: [
      { label: 'Ecrã & Resolução', value: '27" IPS QHD (2560 × 1440)' },
      { label: 'Taxa de Atualização', value: '100 Hz · Tempo de resposta 4ms' },
      { label: 'Ergonomia', value: 'Ajuste de altura, rotação e inclinação' },
      { label: 'Entradas', value: 'HDMI 2.0 · DisplayPort 1.4 · Hub USB' },
    ],
  },
  {
    id: 'ft-phone-s24',
    sku: 'HDC-TEL-001',
    name: 'Smartphone Galaxy S-Series 256 GB',
    brand: 'Samsung',
    category: 'Telefones e Smartphones',
    price: 46500,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storeSmartphone,
    imageAlt: 'Smartphone topo de gama em titânio escuro com módulo triplo de câmaras',
    shortSummary: 'Ecrã AMOLED 120 Hz · 256 GB · Câmara 50 MP OIS · Dual SIM 5G.',
    description:
      'Telemóvel de gama alta com construção em alumínio reforçado, ecrã brilhante para leitura ao ar livre, câmara estabilizada e desempenho rápido para gestão profissional em movimento.',
    specs: [
      { label: 'Ecrã', value: '6.2" Dynamic AMOLED 2X · 120 Hz' },
      { label: 'Memória & Espaço', value: '8 GB RAM · 256 GB Internos UFS 4.0' },
      { label: 'Câmaras', value: 'Tripla 50 MP + 12 MP + 10 MP (3× Zoom Ótico)' },
      { label: 'Rede & Bateria', value: '5G · Dual SIM + eSIM · Carga rápida USB-C' },
    ],
  },
  {
    id: 'ft-phone-a55',
    sku: 'HDC-TEL-002',
    name: 'Smartphone Business A55 5G 128 GB',
    brand: 'Samsung',
    category: 'Telefones e Smartphones',
    price: 24800,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storeSmartphone,
    imageAlt: 'Smartphone empresarial elegante com acabamento escuro e ecrã amplo',
    shortSummary: '8 GB RAM · 128 GB · Bateria 5000 mAh · Resistência IP67.',
    description:
      'Excelente relação custo-benefício para uso pessoal e frotas empresariais. Bateria de longa duração, proteção contra água e poeiras IP67 e atualizações de segurança garantidas.',
    specs: [
      { label: 'Ecrã', value: '6.6" Super AMOLED FHD+ · 120 Hz' },
      { label: 'Memória & Espaço', value: '8 GB RAM · 128 GB (expansível microSD)' },
      { label: 'Autonomia', value: '5000 mAh · Carregamento rápido 25W' },
      { label: 'Proteção', value: 'Certificação IP67 · Dual SIM 5G' },
    ],
  },
  {
    id: 'ft-kit-ssd-ram',
    sku: 'HDC-PEC-001',
    name: 'Kit Upgrade SSD NVMe 1 TB + 16 GB RAM',
    brand: 'Crucial / Kingston',
    category: 'Peças e Componentes',
    price: 11500,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storePcParts,
    imageAlt: 'Componentes internos de computador incluindo SSD NVMe, RAM e placa gráfica',
    shortSummary: 'Disco SSD M.2 NVMe 1 TB (5000 MB/s) + Módulo 16 GB DDR4/DDR5.',
    description:
      'O pacote mais eficaz para dar nova vida a portáteis e desktops lentos. Inclui avaliação de compatibilidade pela nossa oficina e opção de instalação e migração do sistema no próprio dia.',
    specs: [
      { label: 'Armazenamento', value: '1 TB SSD M.2 2280 PCIe 4.0 NVMe' },
      { label: 'Memória RAM', value: '16 GB DDR4-3200 ou DDR5-4800 (consoante modelo)' },
      { label: 'Compatibilidade', value: 'Portáteis SO-DIMM e Desktops UDIMM' },
      { label: 'Serviço Oficina', value: 'Instalação e clonagem opcional no mesmo dia' },
    ],
    workshopNote: 'Instalação técnica disponível na oficina HD Computer.',
  },
  {
    id: 'ft-kit-gpu-psu',
    sku: 'HDC-PEC-002',
    name: 'Kit Placa Gráfica RTX 4060 + Fonte 750W Gold',
    brand: 'ASUS / Corsair',
    category: 'Peças e Componentes',
    price: 34900,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storePcParts,
    imageAlt: 'Placa gráfica de dupla ventoinha, memória RAM, SSD e motherboard sobre bancada neutra',
    shortSummary: 'GeForce RTX 4060 8 GB GDDR6 + Fonte Modular 750W 80+ Gold.',
    description:
      'Conjunto de atualização para estações gráficas e computadores de jogos, garantindo potência gráfica de última geração com alimentação elétrica estável, silenciosa e protegida.',
    specs: [
      { label: 'Placa Gráfica', value: 'NVIDIA RTX 4060 Dual Fan · 8 GB GDDR6' },
      { label: 'Fonte de Alimentação', value: '750W Full Modular · Certificação 80+ Gold' },
      { label: 'Saídas de Vídeo', value: '3× DisplayPort 1.4a · 1× HDMI 2.1a' },
      { label: 'Aplicação', value: 'Renderização 3D, AutoCAD, Vídeo 4K e Gaming' },
    ],
    workshopNote: 'Montagem, limpeza térmica e testes de carga disponíveis na oficina.',
  },
  {
    id: 'ft-periph-combo',
    sku: 'HDC-PER-001',
    name: 'Kit Teclado Mecânico RGB + Rato Ergonómico Pro',
    brand: 'Logitech / Razer',
    category: 'Periféricos e Acessórios',
    price: 6500,
    availability: 'Em stock',
    warranty: '6 meses de garantia',
    image: IMAGES.storePcParts,
    imageAlt: 'Teclado mecânico iluminado com rato ergonómico profissional',
    shortSummary: 'Teclado switches mecânicos · Rato ótico 16000 DPI com fios/wireless.',
    description:
      'Conjunto robusto para escritórios exigentes e longas horas de programação ou escrita. Teclas táteis silenciosas e rato com sensor de alta precisão.',
    specs: [
      { label: 'Teclado', value: 'Mecânico PT-PT · Retroiluminação LED' },
      { label: 'Rato', value: 'Ótico ergonómico · Até 16000 DPI ajustáveis' },
      { label: 'Conexão', value: 'USB com fios blindados e receptor sem fios 2.4GHz' },
    ],
  },
  {
    id: 'ft-printer-laser',
    sku: 'HDC-PRN-001',
    name: 'Impressora Multifuncional Laser Monocromática',
    brand: 'HP / Brother Pro',
    category: 'Impressoras e Consumíveis',
    price: 18900,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storePcParts,
    imageAlt: 'Impressora laser multifuncional compacta para escritórios',
    shortSummary: 'Imprime, copia e digitaliza · Wi-Fi · 30 ppm.',
    description:
      'Impressora fiável de alta velocidade para emissão de faturas, contratos e documentos em escritórios, consultórios e secretarias.',
    specs: [
      { label: 'Funções', value: 'Impressão, Cópia e Digitalização' },
      { label: 'Velocidade', value: 'Até 30 páginas por minuto' },
      { label: 'Conectividade', value: 'USB 2.0 · Ethernet · Wi-Fi Direct' },
      { label: 'Consumível', value: 'Toner de alto rendimento incluído' },
    ],
  },
  {
    id: 'ft-console-ps5',
    sku: 'HDC-CON-001',
    name: 'Consola de Jogos de Última Geração (DualSense)',
    brand: 'Sony PlayStation',
    category: 'Consolas e Jogos',
    price: 49500,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storeSmartTv,
    imageAlt: 'Consola de jogos moderna com comando sem fios',
    shortSummary: 'SSD ultrarrápido · Jogos 4K 120fps · Comando DualSense incluído.',
    description:
      'A experiência máxima de entretenimento e jogos com tempos de carregamento instantâneos, feedback háptico avançado e gráficos imersivos.',
    specs: [
      { label: 'Armazenamento', value: 'SSD customizado de alta velocidade' },
      { label: 'Desempenho', value: 'Até 120 fps com saída 120Hz em 4K' },
      { label: 'Incluído na Caixa', value: 'Consola · Comando DualSense · Cabo HDMI e Alimentação' },
    ],
  },
  {
    id: 'ft-external-hdd-2tb',
    sku: 'HDC-CAB-001',
    name: 'Disco Externo Portátil 2 TB USB 3.2',
    brand: 'WD / Seagate',
    category: 'Cabos, Adaptadores e Armazenamento',
    price: 6200,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storePcParts,
    imageAlt: 'Disco rígido externo portátil compacto para backups',
    shortSummary: 'Capacidade de 2 Terabytes · Plug and Play · Compatível PC e Mac.',
    description:
      'Solução prática e segura para cópias de segurança diárias de fotografias, documentos e bases de dados corporativas.',
    specs: [
      { label: 'Capacidade', value: '2 TB (2000 Gigabytes)' },
      { label: 'Interface', value: 'USB 3.2 Gen 1 (compatível com USB 2.0)' },
      { label: 'Portabilidade', value: 'Compacto e resistente a impactos leves' },
    ],
  },
  {
    id: 'ft-headset-rgb',
    sku: 'HDC-PER-002',
    name: 'Auscultadores Gamer 7.1 Surround com Microfone',
    brand: 'HyperX / Corsair',
    category: 'Periféricos e Acessórios',
    price: 4600,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storePcParts,
    imageAlt: 'Auscultadores headset over-ear com iluminação LED subtil e almofadas em pele',
    shortSummary: 'Som envolvente 7.1 · Microfone com cancelamento de ruído · Conexão USB e Jack 3.5mm.',
    description:
      'Excelente conforto térmico e acústico para teletrabalho, reuniões corporativas e sessões intensas de jogos. Almofadas em espuma viscoelástica e haste em aço reforçado.',
    specs: [
      { label: 'Áudio', value: 'Drivers de 53mm · Som Surround Virtual 7.1' },
      { label: 'Microfone', value: 'Destacável com filtro anti-pop e supressão de ruído' },
      { label: 'Compatibilidade', value: 'PC, Mac, PlayStation e Dispositivos Móveis' },
    ],
  },
  {
    id: 'ft-printer-ecotank',
    sku: 'HDC-PRN-002',
    name: 'Impressora Multifunções a Cores EcoTank Wi-Fi',
    brand: 'Epson / Canon',
    category: 'Impressoras e Consumíveis',
    price: 23800,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storePcParts,
    imageAlt: 'Impressora tanque de tinta contínuo de alta capacidade',
    shortSummary: 'Sistema de tanques recarregáveis · Até 4500 páginas a preto incluídas · Wi-Fi Direct.',
    description:
      'Solução ultra económica para pequenos escritórios e famílias com alto volume de impressão. Custo por página reduzido até 90% em comparação com tinteiros tradicionais.',
    specs: [
      { label: 'Rendimento', value: 'Até 4.500 páginas preto / 7.500 páginas cores com garrafas incluídas' },
      { label: 'Conetividade', value: 'Wi-Fi, Wi-Fi Direct e USB 2.0 de alta velocidade' },
      { label: 'Funções', value: 'Impressão sem margens, digitalização plana e fotocópia autónoma' },
    ],
  },
  {
    id: 'ft-controller-dualsense',
    sku: 'HDC-CON-002',
    name: 'Comando Sem Fios Wireless DualSense Midnight',
    brand: 'Sony PlayStation',
    category: 'Consolas e Jogos',
    price: 5800,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storeSmartTv,
    imageAlt: 'Comando de jogos sem fios ergonómico em acabamento preto mate',
    shortSummary: 'Gatilhos adaptativos dinâmicos · Feedback háptico · Microfone integrado.',
    description:
      'Controlo intuitivo e ergonómico com resposta ao toque imersiva e autonomia prolongada. Compatível com consola e computadores PC via Bluetooth ou cabo USB-C.',
    specs: [
      { label: 'Tecnologia', value: 'Sensores de movimento de 6 eixos e feedback tátil' },
      { label: 'Conetividade', value: 'Bluetooth 5.1 e USB-C com bateria recarregável' },
      { label: 'Compatibilidade', value: 'PlayStation 5, Windows 11 e macOS' },
    ],
  },
  {
    id: 'ft-hub-usbc-dock',
    sku: 'HDC-CAB-002',
    name: 'Hub Adaptador USB-C 8-em-1 4K HDMI + RJ45',
    brand: 'Baseus / Anker Select',
    category: 'Cabos, Adaptadores e Armazenamento',
    price: 3600,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storePcParts,
    imageAlt: 'Hub adaptador USB-C em alumínio cinzento sideral com múltiplas portas',
    shortSummary: 'HDMI 4K 60Hz · Ethernet Gigabit 1000Mbps · 3x USB 3.0 · Carregamento PD 100W.',
    description:
      'Expansão essencial para portáteis modernos com portas USB-C limitadas. Ligue monitores externos, rede cabeada estável, discos externos e cartões SD em simultâneo.',
    specs: [
      { label: 'Vídeo & Rede', value: 'HDMI 4K UHD (3840x2160) @ 60Hz · Rede LAN RJ45 1Gbps' },
      { label: 'Energia', value: 'Power Delivery Pass-Through até 100W' },
      { label: 'Portas de Dados', value: '3× USB 3.0 (5Gbps) + Leitor SD/MicroSD UHS-I' },
    ],
  },
  {
    id: 'ft-smarttv-65-qled',
    sku: 'HDC-TV-002',
    name: 'Smart TV 65" QLED 4K Cinema Vision HDR10+',
    brand: 'Samsung / TCL QLED',
    category: 'Televisores e Monitores',
    price: 52900,
    availability: 'Sob encomenda',
    warranty: '24 meses de garantia',
    image: IMAGES.storeSmartTv,
    imageAlt: 'Televisor QLED de 65 polegadas com imagem vívida em sala corporativa',
    shortSummary: 'Painel Quantum Dot 4K · 120Hz Nativo · Dolby Atmos · Design sem moldura.',
    description:
      'Qualidade cinematográfica com 100% de volume de cor através da tecnologia Quantum Dot. Ideal para salas de conferência executivas, receções e entretenimento premium.',
    specs: [
      { label: 'Ecrã & Painel', value: '65" (165 cm) Quantum Dot LED 4K UHD (3840×2160)' },
      { label: 'Frequência', value: '120 Hz Motion Xcelerator Pro · HDMI 2.1 eARC' },
      { label: 'Áudio', value: 'Sistema de som 40W 2.2 canais com Dolby Atmos integrado' },
    ],
  },
  {
    id: 'ft-phone-iphone-15',
    sku: 'HDC-TEL-003',
    name: 'Smartphone Pro 256 GB Titânio 5G',
    brand: 'Apple',
    category: 'Telefones e Smartphones',
    price: 78500,
    availability: 'Em stock',
    warranty: '12 meses de garantia',
    image: IMAGES.storeSmartphone,
    imageAlt: 'Smartphone topo de gama em titânio aeroespacial com acabamento premium',
    shortSummary: 'Processador A17 Pro · Ecrã Super Retina XDR 120Hz · Câmara 48 MP · USB-C 3.0.',
    description:
      'Chassis em titânio leve e resistente, botão de ação programável, câmara profissional com lentes múltiplas e desempenho sem precedentes para aplicações profissionais e multimédia.',
    specs: [
      { label: 'Processador', value: 'Chip A17 Pro com GPU de 6 núcleos e Ray Tracing' },
      { label: 'Ecrã', value: '6.1" OLED Super Retina XDR ProMotion até 120 Hz' },
      { label: 'Capacidade', value: '256 GB NVMe · Porta USB-C de alta velocidade' },
    ],
  },
  {
    id: 'ft-used-thinkpad-t14',
    sku: 'HDC-USD-001',
    name: 'Lenovo ThinkPad T14 Gen 2 (Semi-novo Certificado)',
    brand: 'Lenovo',
    category: 'Computadores e Notebooks',
    condition: 'Usado',
    price: 34500,
    availability: 'Em stock',
    warranty: '6 meses de garantia oficina',
    image: IMAGES.storeLaptopPro,
    imageAlt: 'Portátil Lenovo ThinkPad semi-novo revisto pela oficina HD Computer',
    shortSummary: 'Core i5 11.ª Ger. · 16 GB RAM · SSD 512 GB · Bateria testada >85%.',
    description:
      'Equipamento empresarial usado em excelente estado estético e funcional. Higienizado, pasta térmica renovada e submetido a testes completos na oficina HD Computer.',
    specs: [
      { label: 'Estado', value: 'Usado · Grau A (Excelente conservação)' },
      { label: 'Processador', value: 'Intel Core i5-1135G7' },
      { label: 'Memória & Disco', value: '16 GB RAM · 512 GB SSD NVMe' },
    ],
    workshopNote: 'Inclui carregador original e diagnóstico completo assinado.',
  },
  {
    id: 'ft-used-monitor-dell-24',
    sku: 'HDC-USD-002',
    name: 'Monitor Dell P2419H 24" Full HD IPS (Usado)',
    brand: 'Dell',
    category: 'Televisores e Monitores',
    condition: 'Usado',
    price: 8900,
    availability: 'Em stock',
    warranty: '3 meses de garantia oficina',
    image: IMAGES.storeSmartTv,
    imageAlt: 'Monitor profissional Dell de 24 polegadas em ótimo estado',
    shortSummary: '24" IPS FHD · Base ajustável em altura · HDMI / DisplayPort.',
    description:
      'Monitor profissional usado sem pixels mortos e com cores calibradas. Excelente relação qualidade-preço para escritórios, caixas e postos de estudo.',
    specs: [
      { label: 'Estado', value: 'Usado · Testado sem marcas no painel' },
      { label: 'Resolução', value: '1920 × 1080 Full HD IPS · 60Hz' },
      { label: 'Ligações', value: 'HDMI, DisplayPort, VGA e Hub USB' },
    ],
    workshopNote: 'Cabo de alimentação e cabo HDMI incluídos.',
  },
  {
    id: 'ft-used-iphone-13',
    sku: 'HDC-USD-003',
    name: 'iPhone 13 128 GB Desbloqueado (Usado)',
    brand: 'Apple',
    category: 'Telefones e Smartphones',
    condition: 'Usado',
    price: 36500,
    availability: 'Em stock',
    warranty: '3 meses de garantia oficina',
    image: IMAGES.storeSmartphone,
    imageAlt: 'Smartphone Apple iPhone 13 semi-novo verificado',
    shortSummary: '128 GB · Ecrã OLED 6.1" · Bateria 89% · Face ID funcional.',
    description:
      'Telemóvel usado verificado peça por peça pela equipa técnica da HD Computer. Ecrã original impecável, desbloqueado para todas as redes de Moçambique.',
    specs: [
      { label: 'Estado', value: 'Usado · Grau A (Bateria 89%)' },
      { label: 'Armazenamento', value: '128 GB · Dual SIM / eSIM' },
      { label: 'Ecrã', value: '6.1" Super Retina XDR OLED' },
    ],
    workshopNote: 'Acompanha cabo USB-C para Lightning testado.',
  },
  {
    id: 'ft-used-desktop-office',
    sku: 'HDC-USD-004',
    name: 'Desktop HP ProDesk 400 G6 (Usado · Escritório)',
    brand: 'HP',
    category: 'Computadores e Notebooks',
    condition: 'Usado',
    price: 21900,
    availability: 'Em stock',
    warranty: '6 meses de garantia oficina',
    image: IMAGES.storeDesktopPc,
    imageAlt: 'Computador de secretária compacto HP revisto na oficina',
    shortSummary: 'Core i5 10.ª Ger. · 8 GB RAM · SSD 256 GB · Pronto a trabalhar.',
    description:
      'Torre compacta e silenciosa para secretarias, contabilidade e atendimento ao público. Sistema limpo, rápido e validado na bancada técnica.',
    specs: [
      { label: 'Estado', value: 'Usado · Revisão térmica concluída' },
      { label: 'Processador', value: 'Intel Core i5-10500' },
      { label: 'Memória & Disco', value: '8 GB DDR4 · 256 GB SSD' },
    ],
    workshopNote: 'Possibilidade de expansão para 16 GB RAM na hora.',
  },
];



