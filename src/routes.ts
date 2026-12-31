export type PageId =
  | 'inicio'
  | 'destaques'
  | 'consultoria-ti'
  | 'painel-admin'
  | 'painel-funcionario'
  | 'painel-director'
  | 'servicos-informaticos'
  | 'projetos-web'
  | 'sigep'
  | 'mocambola'
  | 'loja-online'
  | 'sistema-escolar'
  | 'oficina-reparacao'
  | 'montagem-pcs'
  | 'importacao-exportacao'
  | 'loja'
  | 'portfolio'
  | 'clientes'
  | 'sobre'
  | 'contactos';

export interface NavRouteItem {
  id: PageId;
  label: string;
}

export const CATEGORY_NAV_ITEMS: NavRouteItem[] = [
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
  { id: 'contactos', label: 'Contactos' },
];

export const WEB_PROJECT_SUBPAGES: PageId[] = [
  'sigep',
  'mocambola',
  'loja-online',
  'sistema-escolar',
];

const VALID_PAGE_IDS = new Set<PageId>([
  'inicio',
  'destaques',
  'painel-admin',
  'painel-funcionario',
  'painel-director',
  ...WEB_PROJECT_SUBPAGES,
  ...CATEGORY_NAV_ITEMS.map((item) => item.id),
]);

export function parseHashRoute(hash: string): PageId {
  const cleaned = hash.replace(/^#\/?/, '').split('?')[0].trim() as PageId;
  if (cleaned && VALID_PAGE_IDS.has(cleaned)) {
    return cleaned;
  }
  return 'inicio';
}

export function pageToHash(page: PageId): string {
  return page === 'inicio' ? '#/' : `#/${page}`;
}

export const PAGE_TITLES: Record<PageId, string> = {
  inicio: 'HD Computer',
  destaques: 'Projetos & Destaques | HD Computer',
  'consultoria-ti': 'Consultoria Informática | HD Computer',
  'painel-admin': 'Painel Administrativo — Consultoria TI | HD Computer',
  'painel-funcionario': 'Painel do Funcionário | HD Computer',
  'painel-director': 'Painel do Director | HD Computer',
  'servicos-informaticos': 'Serviços Informáticos | HD Computer',
  'projetos-web': 'Os Nossos Projectos Web | HD Computer',
  sigep: 'SIGEP — Projectos Web | HD Computer',
  mocambola: 'MOÇAMBOLA — Projectos Web | HD Computer',
  'loja-online': 'Projecto Loja Online — Projectos Web | HD Computer',
  'sistema-escolar': 'Sistema Escolar — Projectos Web | HD Computer',
  'oficina-reparacao': 'Oficina & Reparação de Computadores | HD Computer',
  'montagem-pcs': 'Montagem de PCs à Medida | HD Computer',
  'importacao-exportacao': 'Importação & Exportação | HD Computer',
  loja: 'Loja — Computadores, TVs, Telefones e Peças | HD Computer',
  portfolio: 'Portfólio | HD Computer',
  clientes: 'Clientes & Organizações | HD Computer',
  sobre: 'Sobre Nós | HD Computer',
  contactos: 'Contactos & Propostas | HD Computer',
};
