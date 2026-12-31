import { ArrowUpRight, PlayCircle } from 'lucide-react';
import { FLAGSHIP_PROJECTS, type ProjectItem } from '../data/siteData';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';

interface ProjectsSectionProps {
  onOpenProject: (project: ProjectItem) => void;
  onRequestSimilar: (serviceTitle: string) => void;
}

export function ProjectsSection({ onOpenProject, onRequestSimilar }: ProjectsSectionProps) {
  return (
    <section id="projetos" className="bg-[#0A1628] py-4 text-white sm:py-5">
      <div className="w-full px-2 sm:px-3 lg:px-3">
        <ScrollReveal className="flex flex-col justify-between gap-2 border-b border-white/10 pb-3 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#E7C980]">Projetos e operações em destaque</p>
            <h2
              className="font-display mt-3 text-white font-semibold leading-[1.15] tracking-tight"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', textWrap: 'balance' }}
            >
              Sistemas web desenvolvidos, oficina técnica própria e logística internacional
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
            Explore cada área e consulte as demonstrações interativas dos nossos sistemas, catálogo
            da oficina e linhas de importação e exportação.
          </p>
        </ScrollReveal>

        <div className="divide-y divide-white/10">
          {FLAGSHIP_PROJECTS.map((project, index) => {
            const isReversed = index % 2 === 1;

            return (
              <ScrollReveal
                key={project.id}
                className="py-3 first:pt-3 last:pb-1 sm:py-4"
              >
                <article className="grid grid-cols-1 items-center gap-3 lg:grid-cols-12 lg:gap-4">
                  {/* Visual frame */}
                  <div
                    className={`lg:col-span-7 ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProject(project)}
                      aria-label={`Abrir demonstração do projeto ${project.title}`}
                      className="group relative block w-full overflow-hidden rounded-xl border border-white/10 bg-[#11223D] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4B05C]"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden">
                        <SafeImage
                          src={project.image}
                          alt={project.imageAlt}
                          fallbackTitle={project.title}
                          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                        />
                      </div>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060E1A]/80 via-transparent to-transparent"
                      />
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 p-5 sm:p-6">
                        <span className="text-xs font-medium text-[#E7C980]">
                          {project.code} · {project.category}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white transition-transform duration-200 group-hover:translate-x-0.5">
                          <PlayCircle className="h-4 w-4 text-[#E7C980]" aria-hidden="true" />
                          Ver demonstração
                        </span>
                      </div>
                    </button>
                  </div>

                  {/* Editorial narrative */}
                  <div
                    className={`lg:col-span-5 ${isReversed ? 'lg:order-1' : 'lg:order-2'}`}
                  >
                    <div className="flex items-center gap-2 text-xs font-medium text-[#E7C980]">
                      <span>{project.category}</span>
                      <span aria-hidden="true" className="text-white/30">·</span>
                      <span className="text-slate-300">{project.year}</span>
                    </div>

                    <h3 className="font-display mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                      {project.title}
                    </h3>
                    <p className="mt-1.5 text-sm font-medium text-slate-300">
                      {project.subtitle}
                    </p>

                    <p className="mt-5 text-sm leading-[1.72] text-slate-300 sm:text-base">
                      {project.summary}
                    </p>

                    {/* Quantitative / structural summary */}
                    <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-b border-white/10 py-5">
                      {project.metrics.map((metric) => (
                        <div key={metric.label}>
                          <dt className="sr-only">{metric.label}</dt>
                          <dd className="text-sm font-semibold text-[#E7C980] tabular-nums sm:text-base">
                            {metric.value}
                          </dd>
                          <p className="mt-0.5 text-xs leading-snug text-slate-400">
                            {metric.label}
                          </p>
                        </div>
                      ))}
                    </dl>

                    <div className="mt-7 flex flex-wrap items-center gap-5">
                      <button
                        type="button"
                        onClick={() => onOpenProject(project)}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#C29A42] px-5 py-2.5 text-sm font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7C980]"
                      >
                        Abrir demonstração
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onRequestSimilar(project.serviceOption)}
                        className="inline-flex min-h-[44px] items-center border-b border-white/30 pb-0.5 text-sm font-medium text-white transition-colors hover:border-[#E7C980] hover:text-[#E7C980] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Solicitar solução similar
                      </button>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
