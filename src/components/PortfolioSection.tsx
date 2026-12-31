import { useState } from 'react';
import { ArrowUpRight, Network, ShieldCheck } from 'lucide-react';
import {
  PORTFOLIO_ITEMS,
  type PortfolioCategory,
  type PortfolioItem,
} from '../data/siteData';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';

const FILTER_CATEGORIES: PortfolioCategory[] = [
  'Todos',
  'Consultoria & Serviços',
  'Web & Sistemas',
  'Oficina Técnica',
  'Importação & Exportação',
];

interface PortfolioSectionProps {
  onOpenPortfolioItem: (item: PortfolioItem) => void;
}

function ConsultingSchematicPreview() {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#0A1628] p-6 text-white">
      <div className="flex items-center justify-between text-xs text-[#E7C980]">
        <span>Infraestrutura &amp; Suporte TI</span>
        <Network className="h-4 w-4" aria-hidden="true" />
      </div>
      <div className="space-y-2.5 py-4">
        {[
          { label: 'Auditoria e diagnóstico de rede', state: 'Concluído' },
          { label: 'Segmentação Wi-Fi e segurança', state: 'Configurado' },
          { label: 'Política de cópias de segurança', state: 'Automática' },
          { label: 'Assistência técnica preventiva', state: 'Contínua' },
        ].map((step, i) => (
          <div
            key={step.label}
            className="flex items-center justify-between border-b border-white/10 pb-2 text-xs"
          >
            <span className="flex items-center gap-2 text-slate-200">
              <span className="font-mono-num text-[#E7C980]">0{i + 1}</span>
              {step.label}
            </span>
            <span className="text-slate-400">{step.state}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
        <ShieldCheck className="h-3.5 w-3.5 text-[#D4B05C]" aria-hidden="true" />
        <span>Suporte presencial e remoto para empresas</span>
      </div>
    </div>
  );
}

export function PortfolioSection({ onOpenPortfolioItem }: PortfolioSectionProps) {
  const [activeFilter, setActiveFilter] = useState<PortfolioCategory>('Todos');

  const filteredItems =
    activeFilter === 'Todos'
      ? PORTFOLIO_ITEMS
      : PORTFOLIO_ITEMS.filter((item) => item.category === activeFilter);

  return (
    <section id="portfolio" className="bg-white py-4 sm:py-5">
      <div className="w-full px-2 sm:px-3 lg:px-3">
        <ScrollReveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#87631B]">Portfólio e capacidades</p>
            <h2
              className="font-display mt-3 text-[#0A1628] font-semibold leading-[1.15] tracking-tight"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', textWrap: 'balance' }}
            >
              Trabalhos realizados em software, assistência, oficina e comércio internacional
            </h2>
          </div>

          {/* Interactive filter segmented buttons */}
          <div
            role="tablist"
            aria-label="Filtrar portfólio por área"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-1"
          >
            {FILTER_CATEGORIES.map((category) => {
              const isActive = activeFilter === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(category)}
                  className={`rounded-md px-3 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C29A42] ${
                    isActive
                      ? 'bg-[#0A1628] text-white'
                      : 'text-slate-600 hover:text-[#0A1628]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, idx) => (
            <ScrollReveal key={item.id} delayMs={(idx % 3) * 60}>
              <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition-colors hover:border-[#C29A42]/50">
                <button
                  type="button"
                  onClick={() => onOpenPortfolioItem(item)}
                  aria-label={`Visualizar detalhes de ${item.title}`}
                  className="block aspect-[4/3] w-full overflow-hidden bg-[#0A1628] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#C29A42]"
                >
                  {item.image ? (
                    <SafeImage
                      src={item.image}
                      alt={item.imageAlt ?? item.title}
                      fallbackTitle={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                    />
                  ) : (
                    <ConsultingSchematicPreview />
                  )}
                </button>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-[#87631B]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.year}</span>
                  </div>

                  <h3 className="font-display mt-2.5 text-xl font-semibold leading-snug text-[#0A1628]">
                    {item.title}
                  </h3>

                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                    {item.summary}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4">
                    <span className="truncate text-xs text-slate-500">{item.context}</span>
                    <button
                      type="button"
                      onClick={() => onOpenPortfolioItem(item)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1628] transition-colors hover:text-[#87631B] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Ver detalhes
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
