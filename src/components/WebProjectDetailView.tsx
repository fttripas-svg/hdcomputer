import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  MessageSquare,
  Play,
  Search,
  Target,
} from 'lucide-react';
import {
  MOCAMBOLA_DEMO_FIXTURES,
  MOCAMBOLA_DEMO_STANDINGS,
  SIGEP_DEMO_MODULES,
  WEB_PROJECTS,
  type WebProjectItem,
} from '../data/siteData';
import type { PageId } from '../routes';
import { InDevVisitorPreview } from './InDevVisitorPreview';
import { PageHeader } from './PageHeader';
import { ProjectFeedbackSection } from './ProjectFeedbackSection';
import { SafeImage } from './SafeImage';

interface WebProjectDetailViewProps {
  projectId: WebProjectItem['id'];
  isInQuote: boolean;
  onToggleQuote: (serviceTitle: string) => void;
  onNavigate: (page: PageId, serviceTitle?: string) => void;
}

export function WebProjectDetailView({
  projectId,
  isInQuote,
  onToggleQuote,
  onNavigate,
}: WebProjectDetailViewProps) {
  const project = WEB_PROJECTS.find((p) => p.id === projectId) ?? WEB_PROJECTS[0];

  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [sigepTab, setSigepTab] = useState(SIGEP_DEMO_MODULES[0].id);
  const [sportsTab, setSportsTab] = useState<'tabela' | 'jogos'>('tabela');
  const [clubQuery, setClubQuery] = useState('');

  const activeSigepModule =
    SIGEP_DEMO_MODULES.find((m) => m.id === sigepTab) ?? SIGEP_DEMO_MODULES[0];

  const filteredStandings = MOCAMBOLA_DEMO_STANDINGS.filter((row) =>
    row.club.toLowerCase().includes(clubQuery.trim().toLowerCase())
  );

  const activeGalleryItem = project.gallery[activeGalleryIdx] ?? project.gallery[0];

  const scrollToDemo = () => {
    const targetId =
      project.status === 'em-desenvolvimento' ? 'project-visitor-preview' : 'project-live-demo';
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToFeedback = () => {
    const el = document.getElementById('project-feedback');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div>
      <PageHeader
        breadcrumbLabel={project.title}
        parentBreadcrumb={{
          label: 'Projetos Web',
          onClick: () => onNavigate('projetos-web'),
        }}
        kicker={`Projetos Web · ${project.statusLabel} · ${project.category}`}
        title={project.title}
        description={project.subtitle}
        image={project.coverImage}
        imageAlt={project.coverAlt}
        quoteServiceTitle={project.serviceOption}
        isInQuote={isInQuote}
        onNavigateHome={() => onNavigate('inicio')}
        onRequestProposal={() => onNavigate('contactos', project.serviceOption)}
        onToggleQuote={() => onToggleQuote(project.serviceOption)}
      />

      {/* Action & Status Strip */}
      <section className="bg-[#F6F8FB]">
        <div className="flex w-full flex-col justify-between gap-2 px-2 py-2 sm:flex-row sm:items-center sm:px-3">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <div>
              <span className="text-slate-500">Estado: </span>
              <span
                className={`font-semibold ${
                  project.status === 'em-desenvolvimento' ? 'text-[#87631B]' : 'text-[#0A1628]'
                }`}
              >
                {project.statusLabel}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Progresso: </span>
              <span className="font-mono-num font-semibold text-[#0A1628]">
                {project.progress}%
              </span>
            </div>
            <div>
              <span className="text-slate-500">Área: </span>
              <span className="font-medium text-[#0A1628]">{project.category}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {project.canExperiment && (
              <button
                type="button"
                onClick={scrollToDemo}
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md bg-[#0A1628] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1C3356] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {project.status === 'em-desenvolvimento' ? (
                  <>
                    <Eye className="h-4 w-4 text-[#E7C980]" aria-hidden="true" />
                    Explorar em modo visitante
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 text-[#E7C980]" aria-hidden="true" />
                    Experimentar projecto
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={scrollToFeedback}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md bg-[#C29A42] px-4 py-2 text-xs font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              Feedback
            </button>
            <button
              type="button"
              onClick={() => onNavigate('projetos-web')}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-medium text-[#0A1628] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar aos projectos Web
            </button>
          </div>
        </div>
      </section>

      <div className="rgb-divider" aria-hidden="true" />

      <section className="bg-white py-3 sm:py-4">
        <div className="w-full space-y-4 px-2 sm:px-3">
          {/* 1. Interactive Visitor Mode + Feedback (for Em desenvolvimento) OR Progress Tracker */}
          {project.status === 'em-desenvolvimento' && (
            <>
              <InDevVisitorPreview project={project} onJumpToFeedback={scrollToFeedback} />

              <div className="rgb-divider" aria-hidden="true" />

              <ProjectFeedbackSection projectId={project.id} projectTitle={project.title} />

              <div className="rgb-divider" aria-hidden="true" />

              <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F6F8FB]">
                <div className="flex flex-col justify-between gap-3 border-b border-[#E2E8F0] bg-[#0A1628] px-4 py-3 text-white sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-medium text-[#E7C980]">
                      Projecto em desenvolvimento
                    </p>
                    <h2 className="font-display mt-0.5 text-lg font-semibold text-white sm:text-xl">
                      Progresso das etapas de desenvolvimento
                    </h2>
                  </div>
                  <span className="font-mono-num text-xl font-semibold text-[#E7C980]">
                    {project.progress}%
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 bg-white p-3 sm:grid-cols-2 lg:grid-cols-4 sm:p-4">
                  {project.progressStages.map((stage) => (
                    <div
                      key={stage.label}
                      className="flex flex-col justify-between rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#87631B]">{stage.state}</span>
                          <span className="font-mono-num font-semibold text-[#0A1628]">
                            {stage.percent}%
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs font-medium text-[#0A1628]">{stage.label}</p>
                      </div>
                      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-[#C29A42]"
                          style={{ width: `${stage.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {project.id === 'sigep' && (
            <div
              id="project-live-demo"
              className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F6F8FB]"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] bg-[#0A1628] px-6 py-5 text-white sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-medium text-[#E7C980]">
                    Experimentar projecto · {activeSigepModule.period}
                  </p>
                  <h2 className="font-display mt-1 text-xl font-semibold text-white">
                    Módulo de {activeSigepModule.name} — Execução média:{' '}
                    <span className="tabular-nums text-[#E7C980]">
                      {activeSigepModule.completion}%
                    </span>
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-white/10 p-1">
                  {SIGEP_DEMO_MODULES.map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setSigepTab(mod.id)}
                      className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        sigepTab === mod.id
                          ? 'bg-[#C29A42] text-[#060E1A]'
                          : 'text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {mod.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto bg-white">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F6F8FB] text-xs font-semibold text-slate-600">
                      <th className="px-6 py-3.5">Código</th>
                      <th className="px-6 py-3.5">Atividade / Processo</th>
                      <th className="px-6 py-3.5">Área responsável</th>
                      <th className="px-6 py-3.5">Estado</th>
                      <th className="px-6 py-3.5 text-right">Progresso</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {activeSigepModule.rows.map((row) => (
                      <tr key={row.code} className="hover:bg-[#F6F8FB]/70">
                        <td className="font-mono-num px-6 py-4 text-xs font-medium text-[#87631B]">
                          {row.code}
                        </td>
                        <td className="px-6 py-4 font-medium text-[#0A1628]">{row.item}</td>
                        <td className="px-6 py-4 text-slate-600">{row.owner}</td>
                        <td className="px-6 py-4 text-xs font-medium text-slate-700">
                          {row.status}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-3">
                            <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-[#0A1628]"
                                style={{ width: `${row.progress}%` }}
                              />
                            </div>
                            <span className="font-mono-num w-10 text-xs font-semibold text-[#0A1628]">
                              {row.progress}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="border-t border-[#E2E8F0] px-6 py-3 text-xs text-slate-500">
                Demonstração interativa do sistema SIGEP com dados ilustrativos.
              </p>
            </div>
          )}

          {project.id === 'mocambola' && (
            <div
              id="project-live-demo"
              className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F6F8FB]"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] bg-[#0A1628] px-6 py-5 text-white sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-medium text-[#E7C980]">
                    Experimentar projecto · Época ilustrativa
                  </p>
                  <h2 className="font-display mt-1 text-xl font-semibold text-white">
                    {sportsTab === 'tabela' ? 'Tabela classificativa' : 'Jornadas e resultados'}
                  </h2>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-white/10 p-1">
                  <button
                    type="button"
                    onClick={() => setSportsTab('tabela')}
                    className={`rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      sportsTab === 'tabela'
                        ? 'bg-[#C29A42] text-[#060E1A]'
                        : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    Classificação
                  </button>
                  <button
                    type="button"
                    onClick={() => setSportsTab('jogos')}
                    className={`rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      sportsTab === 'jogos'
                        ? 'bg-[#C29A42] text-[#060E1A]'
                        : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    Jogos e Resultados
                  </button>
                </div>
              </div>

              {sportsTab === 'tabela' ? (
                <div className="bg-white">
                  <div className="flex items-center gap-2 border-b border-[#E2E8F0] px-6 py-3.5">
                    <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <input
                      type="text"
                      value={clubQuery}
                      onChange={(e) => setClubQuery(e.target.value)}
                      placeholder="Pesquisar clube na classificação..."
                      aria-label="Pesquisar clube"
                      className="w-full bg-transparent text-sm text-[#0A1628] placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] bg-[#F6F8FB] text-xs font-semibold text-slate-600">
                          <th className="px-6 py-3.5">Pos</th>
                          <th className="px-6 py-3.5">Clube</th>
                          <th className="px-3 py-3.5 text-center">J</th>
                          <th className="px-3 py-3.5 text-center">V</th>
                          <th className="px-3 py-3.5 text-center">E</th>
                          <th className="px-3 py-3.5 text-center">D</th>
                          <th className="px-3 py-3.5 text-center">DG</th>
                          <th className="px-6 py-3.5 text-right">Pts</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {filteredStandings.map((row) => (
                          <tr key={row.club} className="hover:bg-[#F6F8FB]/70">
                            <td className="font-mono-num px-6 py-3.5 font-semibold text-[#87631B]">
                              {row.pos}
                            </td>
                            <td className="px-6 py-3.5 font-medium text-[#0A1628]">{row.club}</td>
                            <td className="font-mono-num px-3 py-3.5 text-center text-slate-600">
                              {row.played}
                            </td>
                            <td className="font-mono-num px-3 py-3.5 text-center text-slate-600">
                              {row.won}
                            </td>
                            <td className="font-mono-num px-3 py-3.5 text-center text-slate-600">
                              {row.drawn}
                            </td>
                            <td className="font-mono-num px-3 py-3.5 text-center text-slate-600">
                              {row.lost}
                            </td>
                            <td className="font-mono-num px-3 py-3.5 text-center text-slate-600">
                              {row.gf - row.ga > 0 ? `+${row.gf - row.ga}` : row.gf - row.ga}
                            </td>
                            <td className="font-mono-num px-6 py-3.5 text-right font-bold text-[#0A1628]">
                              {row.pts}
                            </td>
                          </tr>
                        ))}
                        {filteredStandings.length === 0 && (
                          <tr>
                            <td
                              colSpan={8}
                              className="px-6 py-6 text-center text-sm text-slate-500"
                            >
                              Nenhum clube encontrado para “{clubQuery}”.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-[#E2E8F0] bg-white">
                  {MOCAMBOLA_DEMO_FIXTURES.map((match) => (
                    <div
                      key={`${match.home}-${match.away}`}
                      className="grid grid-cols-1 items-center gap-2 px-6 py-5 sm:grid-cols-12"
                    >
                      <div className="text-xs text-slate-500 sm:col-span-3">
                        <p className="font-semibold text-[#87631B]">{match.round}</p>
                        <p>{match.date}</p>
                      </div>
                      <div className="flex items-center justify-between gap-3 sm:col-span-6">
                        <span className="flex-1 text-right text-sm font-medium text-[#0A1628]">
                          {match.home}
                        </span>
                        <span className="font-mono-num min-w-[64px] rounded bg-[#0A1628] px-3 py-1.5 text-center text-xs font-semibold text-[#E7C980]">
                          {match.score}
                        </span>
                        <span className="flex-1 text-left text-sm font-medium text-[#0A1628]">
                          {match.away}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 sm:col-span-3 sm:text-right">
                        {match.venue}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              <p className="border-t border-[#E2E8F0] px-6 py-3 text-xs text-slate-500">
                Demonstração interativa da plataforma MOÇAMBOLA.
              </p>
            </div>
          )}

          {/* 2. Description, Objectives, Features & Technologies */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#0A1628]">
                  Descrição do projecto
                </h2>
                <p className="mt-3 text-base leading-[1.75] text-slate-600">
                  {project.description}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-[#A67F2C]" aria-hidden="true" />
                  <h3 className="font-display text-2xl font-semibold text-[#0A1628]">
                    Objectivos do projecto
                  </h3>
                </div>
                <ul className="mt-4 space-y-3 border-t border-[#E2E8F0] pt-4">
                  {project.objectives.map((obj, index) => (
                    <li key={obj} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
                      <span className="font-mono-num mt-0.5 text-xs font-semibold text-[#87631B]">
                        0{index + 1}.
                      </span>
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              {/* Features */}
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-6 sm:p-7">
                <h3 className="font-display text-xl font-semibold text-[#0A1628]">
                  Funcionalidades principais
                </h3>
                <ul className="mt-4 space-y-2.5 border-t border-[#E2E8F0] pt-4">
                  {project.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#A67F2C]"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Technologies */}
              <div className="rounded-xl border border-[#1C3356] bg-[#0A1628] p-6 text-white sm:p-7">
                <div className="flex items-center gap-2">
                  <Code2 className="h-5 w-5 text-[#E7C980]" aria-hidden="true" />
                  <h3 className="font-display text-xl font-semibold text-white">
                    Tecnologias utilizadas
                  </h3>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-white/10 pt-4 text-sm text-slate-200">
                  {project.technologies.map((tech) => (
                    <div key={tech} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C29A42]" />
                      <span>{tech}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Gallery of Different Pages / Screens */}
          <div className="border-t border-[#E2E8F0] pt-3">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold text-[#87631B]">Visualização das páginas</p>
                <h3 className="font-display mt-1 text-2xl font-semibold text-[#0A1628] sm:text-3xl">
                  Galeria de imagens do projecto
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Imagem anterior"
                  onClick={() =>
                    setActiveGalleryIdx((prev) =>
                      prev === 0 ? project.gallery.length - 1 : prev - 1
                    )
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#CBD5E1] text-[#0A1628] transition-colors hover:bg-[#F6F8FB] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-mono-num px-2 text-xs text-slate-600">
                  0{activeGalleryIdx + 1} / 0{project.gallery.length}
                </span>
                <button
                  type="button"
                  aria-label="Próxima imagem"
                  onClick={() =>
                    setActiveGalleryIdx((prev) => (prev + 1) % project.gallery.length)
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#CBD5E1] text-[#0A1628] transition-colors hover:bg-[#F6F8FB] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Active featured gallery viewer */}
            <div className="mt-8 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#0A1628]">
              <div className="aspect-[16/9] w-full max-h-[520px] overflow-hidden">
                <SafeImage
                  src={activeGalleryItem.src}
                  alt={activeGalleryItem.alt}
                  fallbackTitle={activeGalleryItem.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-between gap-2 border-t border-white/10 bg-[#0A1628] px-6 py-4 text-white sm:flex-row sm:items-center">
                <div>
                  <p className="font-display text-lg font-medium text-[#E7C980]">
                    {activeGalleryItem.title}
                  </p>
                  <p className="text-xs text-slate-300">{activeGalleryItem.caption}</p>
                </div>
              </div>
            </div>

            {/* Thumbnail selector strip */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {project.gallery.map((item, idx) => {
                const isSelected = idx === activeGalleryIdx;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setActiveGalleryIdx(idx)}
                    className={`group overflow-hidden rounded-lg border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#C29A42] ring-2 ring-[#C29A42]/30'
                        : 'border-[#E2E8F0] hover:border-[#0A1628]/40'
                    }`}
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#0A1628]">
                      <SafeImage
                        src={item.src}
                        alt={item.alt}
                        fallbackTitle={item.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="bg-white px-4 py-3">
                      <p className="text-xs font-semibold text-[#0A1628]">{item.title}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {project.status !== 'em-desenvolvimento' && (
            <>
              <div className="rgb-divider" aria-hidden="true" />
              <ProjectFeedbackSection projectId={project.id} projectTitle={project.title} />
            </>
          )}

          {/* Bottom CTA */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-4 sm:flex-row sm:items-center sm:p-5">
            <div>
              <h4 className="font-display text-xl font-semibold text-[#0A1628]">
                Interessado numa solução como o {project.title}?
              </h4>
              <p className="mt-1 text-sm text-slate-600">
                Solicite uma apresentação técnica ou proposta adaptada à sua instituição ou empresa.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('contactos', project.serviceOption)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#C29A42] px-6 py-2.5 text-sm font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Solicitar proposta
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
