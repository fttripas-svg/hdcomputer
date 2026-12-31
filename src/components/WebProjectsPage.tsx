import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { WEB_PROJECTS, type WebProjectItem, type WebProjectStatus } from '../data/siteData';
import type { PageId } from '../routes';
import { PageHeader } from './PageHeader';
import { SafeImage } from './SafeImage';

type FilterTab = 'todos' | WebProjectStatus;

interface WebProjectsPageProps {
  isInQuote: boolean;
  onToggleQuote: (serviceTitle: string) => void;
  onNavigate: (page: PageId, serviceTitle?: string) => void;
}

function ProjectCard({
  project,
  onOpen,
}: {
  project: WebProjectItem;
  onOpen: (id: PageId) => void;
}) {
  const isOngoing = project.status === 'em-desenvolvimento';

  return (
    <article
      onClick={() => onOpen(project.id)}
      className="group flex h-full flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C29A42] hover:shadow-lg sm:p-6 cursor-pointer"
    >
      <div>
        <div className="flex items-start gap-4">
          {/* Compact 25%-scale project icon thumbnail */}
          <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#0A1628] sm:h-24 sm:w-36">
            <SafeImage
              src={project.coverImage}
              alt={project.coverAlt}
              fallbackTitle={project.title}
              className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          </div>

          <div className="min-w-0 flex-1">
            {/* Clean unboxed typographic metadata (no pills) */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium">
              <span className={isOngoing ? 'text-[#87631B]' : 'text-[#0A1628]'}>
                {project.statusLabel}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-slate-500">{project.category}</span>
            </div>

            <h3 className="font-display mt-1.5 text-xl font-semibold tracking-tight text-[#0A1628] sm:text-2xl">
              {project.title}
            </h3>

            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {project.shortSummary}
            </p>
          </div>
        </div>

        {isOngoing && (
          <div className="mt-5 border-t border-[#E2E8F0] pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">Progresso atual</span>
              <span className="font-mono-num font-semibold text-[#87631B]">
                {project.progress}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-[#C29A42]"
                style={{ width: `${project.progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4">
        <span className="text-xs text-slate-500">
          {isOngoing
            ? 'Modo visitante + Feedback'
            : project.canExperiment
            ? 'Demonstração interativa disponível'
            : 'Progresso e galeria'}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen(project.id);
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A1628] transition-colors group-hover:text-[#87631B] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isOngoing ? 'Entrar como visitante' : 'Ver projecto'}
          <ArrowRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      </div>
    </article>
  );
}

export function WebProjectsPage({
  isInQuote,
  onToggleQuote,
  onNavigate,
}: WebProjectsPageProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('todos');

  const ongoingProjects = WEB_PROJECTS.filter((p) => p.status === 'em-desenvolvimento');
  const completedProjects = WEB_PROJECTS.filter((p) => p.status === 'concluido');

  const showOngoing = activeTab === 'todos' || activeTab === 'em-desenvolvimento';
  const showCompleted = activeTab === 'todos' || activeTab === 'concluido';

  return (
    <div>
      <PageHeader
        breadcrumbLabel="Projetos Web"
        kicker="HD COMPUTER · TI · WEB — Portfólio"
        title="Os nossos projectos Web"
        description="Conheça as nossas soluções digitais, os projectos em desenvolvimento e os trabalhos concluídos."
        quoteServiceTitle="Desenvolvimento de Páginas e Projetos Web"
        isInQuote={isInQuote}
        onNavigateHome={() => onNavigate('inicio')}
        onRequestProposal={() =>
          onNavigate('contactos', 'Desenvolvimento de Páginas e Projetos Web')
        }
        onToggleQuote={() => onToggleQuote('Desenvolvimento de Páginas e Projetos Web')}
      />

      {/* Filter Bar */}
      <section className="bg-[#F6F8FB]">
        <div className="flex w-full flex-col justify-between gap-2 px-2 py-2 sm:flex-row sm:items-center sm:px-3">
          <div
            role="tablist"
            aria-label="Filtrar projectos Web por estado"
            className="inline-flex w-fit flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1"
          >
            {[
              { id: 'todos' as const, label: 'Todos os projectos', count: WEB_PROJECTS.length },
              {
                id: 'em-desenvolvimento' as const,
                label: 'Em desenvolvimento',
                count: ongoingProjects.length,
              },
              { id: 'concluido' as const, label: 'Concluídos', count: completedProjects.length },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#0A1628] text-white'
                      : 'text-slate-600 hover:bg-[#F6F8FB] hover:text-[#0A1628]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-600">
            Clique em qualquer cartão para abrir os detalhes, objectivos, tecnologias e galeria.
          </p>
        </div>
      </section>

      <div className="rgb-divider" aria-hidden="true" />

      {/* Project Showcase Sections */}
      <section className="bg-white py-3 sm:py-4">
        <div className="w-full space-y-4 px-2 sm:px-3">
          {showOngoing && (
            <div>
              <div className="flex flex-col justify-between gap-2 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold text-[#87631B]">Em curso</p>
                  <h2 className="font-display mt-1 text-2xl font-semibold text-[#0A1628] sm:text-3xl">
                    Projectos em desenvolvimento
                  </h2>
                </div>
                <p className="text-sm text-slate-600">
                  Clique num projecto para entrar em modo visitante, explorar o sistema e deixar feedback.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
                {ongoingProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onOpen={(id) => onNavigate(id)}
                  />
                ))}
              </div>
            </div>
          )}

          {showCompleted && (
            <div>
              <div className="flex flex-col justify-between gap-2 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold text-[#87631B]">Entregues e activos</p>
                  <h2 className="font-display mt-1 text-2xl font-semibold text-[#0A1628] sm:text-3xl">
                    Projectos concluídos
                  </h2>
                </div>
                <p className="text-sm text-slate-600">
                  Visualize os detalhes completos e experimente as plataformas interativas.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
                {completedProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onOpen={(id) => onNavigate(id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Call to action */}
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0A1628] p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-[#E7C980]">Projectos Web sob medida</p>
              <h3 className="font-display mt-2 text-2xl font-semibold text-white">
                Precisa de um website, loja online ou sistema web para a sua organização?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Desenvolvemos plataformas responsivas alinhadas com os seus objectivos e com
                acompanhamento técnico directo.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigate('contactos', 'Desenvolvimento de Páginas e Projetos Web')
              }
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#C29A42] px-6 py-2.5 text-sm font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Solicitar projecto web
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
