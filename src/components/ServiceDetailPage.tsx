import { ArrowRight, Check } from 'lucide-react';
import {
  FLAGSHIP_PROJECTS,
  IMAGES,
  PROCESS_STEPS,
  TRADE_DEMO_LINES,
  WORKSHOP_DEMO_SERVICES,
} from '../data/siteData';
import type { PageId } from '../routes';
import { PageHeader } from './PageHeader';
import { SafeImage } from './SafeImage';

interface ServicePageConfig {
  breadcrumb: string;
  kicker: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  serviceOption: string;
  overviewTitle: string;
  overviewBody: string[];
  deliverables: string[];
  metrics: { value: string; label: string }[];
  extraSection?: 'workshop-table' | 'pc-builds' | 'trade-lines' | 'web-showcase';
}

const PC_BUILD_TIERS = [
  {
    name: 'Escritório & Produtividade',
    subtitle: 'Empresas, contabilidade e administração',
    specs: [
      'Processador eficiente multi-core',
      '16 GB RAM DDR4 / DDR5',
      'SSD NVMe 512 GB arranque rápido',
      'Montagem silenciosa e baixo consumo',
    ],
  },
  {
    name: 'Engenharia & Criação',
    subtitle: 'Design, arquitetura, vídeo e desenvolvimento',
    specs: [
      'Processador de alto desempenho',
      '32 GB RAM e placa gráfica dedicada',
      'SSD NVMe 1 TB + armazenamento auxiliar',
      'Arrefecimento reforçado para carga contínua',
    ],
  },
  {
    name: 'Estação Avançada / Gaming',
    subtitle: 'Máxima fluidez gráfica e expansão futura',
    specs: [
      'Componentes selecionados com airflow otimizado',
      'Fonte certificada de alta fiabilidade',
      'Montagem com gestão limpa de cabos',
      'Testes de estabilidade térmica antes da entrega',
    ],
  },
];

const SERVICE_PAGE_CONFIGS: Record<string, ServicePageConfig> = {
  'consultoria-ti': {
    breadcrumb: 'Consultoria TI',
    kicker: 'Estratégia · Arquitetura · Transformação Digital',
    title: 'Consultoria Informática',
    description:
      'Apoiamos instituições públicas e empresas no diagnóstico tecnológico, planeamento de infraestruturas, segurança de dados e modernização de processos internos.',
    image: IMAGES.hero,
    imageAlt: 'Sala executiva de consultoria informática',
    serviceOption: 'Consultoria Informática',
    overviewTitle: 'Decisões tecnológicas com base técnica e visão de negócio',
    overviewBody: [
      'Antes de investir em servidores, software ou renovação de equipamentos, realizamos uma avaliação rigorosa do ambiente atual, identificando riscos, gargalos e oportunidades reais de poupança.',
      'Entregamos pareceres objetivos, planos de ação por fases e acompanhamento técnico junto de fornecedores ou equipas internas.',
    ],
    deliverables: [
      'Auditoria de sistemas, redes e processos internos',
      'Plano de modernização tecnológica e segurança',
      'Especificação técnica para compras e concursos',
      'Orientação para migração e cópias de segurança',
      'Formação e capacitação de equipas técnicas',
      'Acompanhamento consultivo periódico',
    ],
    metrics: [
      { value: 'Diagnóstico', label: 'Levantamento completo do ambiente' },
      { value: 'Plano Claro', label: 'Prioridades e fases definidas' },
      { value: 'Apoio Direto', label: 'Sem intermediações desnecessárias' },
    ],
  },
  'servicos-informaticos': {
    breadcrumb: 'Serviços Informáticos',
    kicker: 'Assistência Técnica · Redes · Infraestrutura',
    title: 'Prestação de Serviços Informáticos',
    description:
      'Suporte técnico presencial e remoto, manutenção preventiva e corretiva, configuração de redes, servidores, backups e gestão do parque informático da sua organização.',
    image: IMAGES.digitalSolutions,
    imageAlt: 'Suporte e serviços informáticos empresariais',
    serviceOption: 'Prestação de Serviços Informáticos',
    overviewTitle: 'Continuidade operacional para escritórios, instituições e PMEs',
    overviewBody: [
      'Reduzimos tempos de paragem com intervenções rápidas, padronização de equipamentos e rotinas preventivas que evitam falhas antes de afetarem a sua equipa.',
      'Disponibilizamos atendimento avulso por intervenção ou acompanhamento regular ajustado ao número de postos de trabalho.',
    ],
    deliverables: [
      'Manutenção preventiva e corretiva de computadores',
      'Configuração de redes cabladas, Wi-Fi e segurança',
      'Instalação de sistemas operativos e software essencial',
      'Implementação de backups locais e em nuvem',
      'Assistência remota e presencial a utilizadores',
      'Contratos de suporte técnico empresarial',
    ],
    metrics: [
      { value: 'Remoto + Local', label: 'Atendimento flexível em Maputo e país' },
      { value: 'Preventivo', label: 'Menos paragens inesperadas' },
      { value: 'Escalável', label: 'De pequenos escritórios a instituições' },
    ],
  },
  'projetos-web': {
    breadcrumb: 'Projetos Web',
    kicker: 'Websites · Portais · Sistemas à Medida',
    title: 'Desenvolvimento de Páginas e Projetos Web',
    description:
      'Criamos websites institucionais, páginas comerciais de captação de clientes e plataformas web completas — incluindo sistemas como o SIGEP e o MOÇAMBOLA.',
    image: IMAGES.institutionalPortal,
    imageAlt: 'Arquitetura moderna representando portais e projetos web',
    serviceOption: 'Desenvolvimento de Páginas e Projetos Web',
    overviewTitle: 'Presença digital profissional pensada para converter e durar',
    overviewBody: [
      'Cada página ou sistema é desenhado de raiz para computadores, tablets e telemóveis, combinando navegação clara, carregamento rápido e integração direta com WhatsApp e e-mail.',
      'Tanto desenvolvemos portais institucionais e landing pages comerciais como plataformas de gestão interna com painéis, relatórios e perfis de acesso.',
    ],
    deliverables: [
      'Websites institucionais e corporativos responsivos',
      'Sistemas web de gestão e planificação (estilo SIGEP)',
      'Plataformas desportivas e portais públicos (estilo MOÇAMBOLA)',
      'Formulários validados, pesquisa e listas de orçamento',
      'Otimização para motores de busca e desempenho móvel',
      'Apoio à publicação, domínio e manutenção evolutiva',
    ],
    metrics: [
      { value: '100%', label: 'Design responsivo e personalizado' },
      { value: 'Multi-página', label: 'Estrutura organizada por área' },
      { value: 'Conversão', label: 'WhatsApp, e-mail e formulários' },
    ],
    extraSection: 'web-showcase',
  },
  'oficina-reparacao': {
    breadcrumb: 'Oficina & Reparação',
    kicker: 'Laboratório Técnico · Portáteis & Desktops',
    title: 'Oficina de Reparação de Computadores',
    description:
      'Diagnóstico preciso, reparação de avarias de hardware e software, substituição de componentes e otimização de desempenho com orçamento prévio transparente.',
    image: IMAGES.workshop,
    imageAlt: 'Oficina equipada de reparação e manutenção de computadores',
    serviceOption: 'Oficina de Reparação e Montagem de Computadores',
    overviewTitle: 'Avaliação rigorosa em bancada antes de qualquer intervenção',
    overviewBody: [
      'A nossa oficina trata computadores pessoais, portáteis empresariais e estações de trabalho com ferramentas adequadas e testes de estabilidade antes da devolução.',
      'Cada cliente recebe um diagnóstico claro do problema encontrado, opções de peças e estimativa de prazo antes da aprovação do serviço.',
    ],
    deliverables: [
      'Diagnóstico técnico completo de avarias',
      'Substituição de ecrãs, teclados, baterias e fontes',
      'Upgrades de SSD NVMe e memória RAM',
      'Limpeza interna e renovação de pasta térmica',
      'Reinstalação e otimização de sistema operativo',
      'Recuperação de desempenho e testes de carga',
    ],
    metrics: [
      { value: '24h – 48h', label: 'Prazo típico de diagnóstico' },
      { value: 'Orçamento', label: 'Aprovado antes da reparação' },
      { value: 'Testado', label: 'Verificação em bancada na entrega' },
    ],
    extraSection: 'workshop-table',
  },
  'montagem-pcs': {
    breadcrumb: 'Montagem de PCs',
    kicker: 'Hardware Personalizado · Performance',
    title: 'Montagem de Computadores à Medida',
    description:
      'Projetamos e montamos computadores personalizados para escritório, design, engenharia, desenvolvimento ou gaming, escolhendo peças equilibradas para o seu orçamento.',
    image: IMAGES.workshop,
    imageAlt: 'Montagem personalizada de computador de trabalho numa bancada limpa',
    serviceOption: 'Oficina de Reparação e Montagem de Computadores',
    overviewTitle: 'Configuração certa para o trabalho real que precisa executar',
    overviewBody: [
      'Em vez de pagar por equipamentos genéricos desequilibrados, definimos cada componente — processador, memória, armazenamento, refrigeração e fonte — conforme a sua utilização diária.',
      'Entregamos a máquina totalmente montada, com cablagem organizada, BIOS e controladores atualizados e pronta a trabalhar.',
    ],
    deliverables: [
      'Seleção personalizada de componentes compatíveis',
      'Montagem profissional com gestão limpa de cabos',
      'Atualização de BIOS e instalação de drivers',
      'Instalação de sistema operativo e testes térmicos',
      'Possibilidade de encomenda de peças via importação',
      'Orientação para upgrades futuros',
    ],
    metrics: [
      { value: 'Sob medida', label: 'Configuração para cada orçamento' },
      { value: '48h – 72h', label: 'Montagem e testes após peças disponíveis' },
      { value: 'Garantia', label: 'Montagem cuidadosa e validada' },
    ],
    extraSection: 'pc-builds',
  },
  'importacao-exportacao': {
    breadcrumb: 'Importação & Exportação',
    kicker: 'Comércio Internacional · Logística & Fornecimento',
    title: 'Importação e Exportação',
    description:
      'Aquisição internacional e fornecimento sob encomenda de equipamentos informáticos, peças de reposição, periféricos e mercadorias diversas com acompanhamento completo.',
    image: IMAGES.importExport,
    imageAlt: 'Terminal portuário internacional representando importação e exportação',
    serviceOption: 'Importação e Exportação',
    overviewTitle: 'Acesso fiável a fornecedores internacionais sem complicações',
    overviewBody: [
      'Apoiamos empresas, instituições e revendedores na procura de equipamentos e mercadorias no exterior, cuidando da validação técnica, cotação consolidada e acompanhamento logístico até à entrega.',
      'Também apoiamos operações de exportação com organização documental e coordenação de embarque.',
    ],
    deliverables: [
      'Prospeção e validação de fornecedores internacionais',
      'Importação de portáteis, servidores, redes e peças',
      'Consolidação de encomendas corporativas sob medida',
      'Acompanhamento documental, despacho e transporte',
      'Soluções de fornecimento e exportação comercial',
      'Comunicação transparente de prazos e custos',
    ],
    metrics: [
      { value: 'B2B & B2C', label: 'Empresas, instituições e particulares' },
      { value: 'Cotação', label: 'Proposta clara antes da confirmação' },
      { value: 'Ponta a ponta', label: 'Acompanhamento até à entrega' },
    ],
    extraSection: 'trade-lines',
  },
};

interface ServiceDetailPageProps {
  pageId: PageId;
  isInQuote: boolean;
  onToggleQuote: (serviceTitle: string) => void;
  onNavigate: (page: PageId, serviceTitle?: string) => void;
}

export function ServiceDetailPage({
  pageId,
  isInQuote,
  onToggleQuote,
  onNavigate,
}: ServiceDetailPageProps) {
  const config = SERVICE_PAGE_CONFIGS[pageId];
  if (!config) return null;

  return (
    <div>
      <PageHeader
        breadcrumbLabel={config.breadcrumb}
        kicker={config.kicker}
        title={config.title}
        description={config.description}
        image={config.image}
        imageAlt={config.imageAlt}
        quoteServiceTitle={config.serviceOption}
        isInQuote={isInQuote}
        onNavigateHome={() => onNavigate('inicio')}
        onRequestProposal={() => onNavigate('contactos', config.serviceOption)}
        onToggleQuote={() => onToggleQuote(config.serviceOption)}
      />

      {/* Metrics bar */}
      <section className="bg-[#F6F8FB]">
        <div className="grid w-full grid-cols-1 divide-y divide-[#E2E8F0] px-2 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-3">
          {config.metrics.map((metric) => (
            <div key={metric.label} className="py-7 sm:px-8 sm:first:pl-0 sm:last:pr-0">
              <p className="font-display text-2xl font-semibold text-[#0A1628] tabular-nums">
                {metric.value}
              </p>
              <p className="mt-1 text-sm text-slate-600">{metric.label}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="rgb-divider" aria-hidden="true" />

      {/* Main overview + deliverables */}
      <section className="bg-white py-3 sm:py-4">
        <div className="w-full px-2 sm:px-3">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h2 className="font-display text-2xl font-semibold text-[#0A1628] sm:text-3xl">
                {config.overviewTitle}
              </h2>
              {config.overviewBody.map((paragraph) => (
                <p key={paragraph} className="text-base leading-[1.75] text-slate-600">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-7 lg:col-span-5">
              <h3 className="font-display text-xl font-semibold text-[#0A1628]">
                O que está incluído
              </h3>
              <ul className="mt-5 space-y-3 border-t border-[#E2E8F0] pt-5">
                {config.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#A67F2C]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Tailored extra block per page */}
          {config.extraSection === 'workshop-table' && (
            <div className="mt-3 overflow-hidden rounded-xl border border-[#E2E8F0]">
              <div className="bg-[#0A1628] px-6 py-4 text-white">
                <h3 className="font-display text-xl font-semibold">
                  Tabela indicativa de intervenções em oficina
                </h3>
              </div>
              <div className="overflow-x-auto bg-white">
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F6F8FB] text-xs font-semibold text-slate-600">
                      <th className="px-6 py-3.5">Código</th>
                      <th className="px-6 py-3.5">Serviço</th>
                      <th className="px-6 py-3.5">Equipamento</th>
                      <th className="px-6 py-3.5">Prazo típico</th>
                      <th className="px-6 py-3.5">Notas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {WORKSHOP_DEMO_SERVICES.map((row) => (
                      <tr key={row.code} className="hover:bg-[#F6F8FB]/70">
                        <td className="font-mono-num px-6 py-4 text-xs font-medium text-[#87631B]">
                          {row.code}
                        </td>
                        <td className="px-6 py-4 font-medium text-[#0A1628]">{row.service}</td>
                        <td className="px-6 py-4 text-slate-600">{row.device}</td>
                        <td className="px-6 py-4 text-xs font-semibold text-[#0A1628] whitespace-nowrap">
                          {row.estimate}
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-500">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {config.extraSection === 'pc-builds' && (
            <div className="mt-3">
              <h3 className="font-display text-2xl font-semibold text-[#0A1628] sm:text-3xl">
                Perfis de montagem disponíveis
              </h3>
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {PC_BUILD_TIERS.map((tier) => (
                  <div
                    key={tier.name}
                    className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-7"
                  >
                    <div>
                      <h4 className="font-display text-xl font-semibold text-[#0A1628]">
                        {tier.name}
                      </h4>
                      <p className="mt-1 text-xs font-medium text-[#87631B]">{tier.subtitle}</p>
                      <ul className="mt-5 space-y-2.5 border-t border-[#E2E8F0] pt-5">
                        {tier.specs.map((spec) => (
                          <li key={spec} className="flex items-start gap-2 text-sm text-slate-700">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#A67F2C]" aria-hidden="true" />
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('contactos', config.serviceOption)}
                      className="mt-7 inline-flex items-center justify-center gap-2 rounded-md bg-[#0A1628] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1C3356] cursor-pointer"
                    >
                      Pedir cotação
                      <ArrowRight className="h-4 w-4 text-[#E7C980]" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {config.extraSection === 'trade-lines' && (
            <div className="mt-3">
              <h3 className="font-display text-2xl font-semibold text-[#0A1628] sm:text-3xl">
                Principais linhas de importação e exportação
              </h3>
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {TRADE_DEMO_LINES.map((line) => (
                  <div
                    key={line.area}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-7"
                  >
                    <p className="text-xs font-semibold text-[#87631B]">{line.mode}</p>
                    <h4 className="font-display mt-2 text-xl font-semibold text-[#0A1628]">
                      {line.area}
                    </h4>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{line.items}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {config.extraSection === 'web-showcase' && (
            <div className="mt-3">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#87631B]">
                    Projetos Web Integrados
                  </p>
                  <h3 className="font-display mt-1.5 text-2xl font-semibold text-[#0A1628] sm:text-3xl">
                    SIGEP e MOÇAMBOLA
                  </h3>
                </div>
                <p className="max-w-md text-sm text-slate-600">
                  Selecione um dos projetos abaixo para explorar a demonstração interativa e os
                  detalhes técnicos completos.
                </p>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
                {FLAGSHIP_PROJECTS.filter((p) => p.id === 'sigep' || p.id === 'mocambola').map(
                  (project) => (
                    <article
                      key={project.id}
                      className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#1C3356] bg-[#0A1628] text-white"
                    >
                      <div>
                        <div className="aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-[#11223D]">
                          <SafeImage
                            src={project.image}
                            alt={project.imageAlt}
                            fallbackTitle={project.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="p-7">
                          <p className="text-xs font-medium text-[#E7C980]">
                            {project.code} · {project.year}
                          </p>
                          <h4 className="font-display mt-2 text-2xl font-semibold text-white">
                            {project.title}
                          </h4>
                          <p className="mt-1 text-xs font-medium text-slate-300">
                            {project.subtitle}
                          </p>
                          <p className="mt-3 text-sm leading-relaxed text-slate-300">
                            {project.summary}
                          </p>
                          <ul className="mt-5 space-y-2 border-t border-white/10 pt-4">
                            {project.highlights.slice(0, 3).map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2 text-xs text-slate-200"
                              >
                                <Check
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E7C980]"
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="border-t border-white/10 px-7 py-5">
                        <button
                          type="button"
                          onClick={() => onNavigate(project.id === 'sigep' ? 'sigep' : 'mocambola')}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#C29A42] px-5 py-2.5 text-sm font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C] cursor-pointer sm:w-fit"
                        >
                          Explorar {project.title}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  )
                )}
              </div>
            </div>
          )}

          {/* Process row */}
          <div className="mt-4 border-t border-[#E2E8F0] pt-3">
            <h3 className="font-display text-2xl font-semibold text-[#0A1628]">
              Como funciona o atendimento
            </h3>
            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STEPS.map((step) => (
                <div key={step.step} className="border-t-2 border-[#0A1628]/15 pt-5">
                  <span className="font-mono-num text-sm font-medium text-[#87631B]">
                    Passo {step.step}
                  </span>
                  <h4 className="mt-2 text-base font-semibold text-[#0A1628]">{step.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
