import { ArrowRight, Check, ChevronRight, Plus } from 'lucide-react';
import { SafeImage } from './SafeImage';

interface PageHeaderProps {
  breadcrumbLabel: string;
  parentBreadcrumb?: { label: string; onClick: () => void };
  kicker: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  quoteServiceTitle?: string;
  isInQuote?: boolean;
  onNavigateHome: () => void;
  onRequestProposal?: () => void;
  onToggleQuote?: () => void;
}

export function PageHeader({
  breadcrumbLabel,
  parentBreadcrumb,
  kicker,
  title,
  description,
  image,
  imageAlt,
  quoteServiceTitle,
  isInQuote = false,
  onNavigateHome,
  onRequestProposal,
  onToggleQuote,
}: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden bg-[#081221] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />
      <div className="relative w-full px-2 py-3 sm:px-3 sm:py-4 lg:px-3">
        {/* Breadcrumb */}
        <nav aria-label="Caminho de navegação" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <button
            type="button"
            onClick={onNavigateHome}
            className="transition-colors hover:text-[#E7C980] cursor-pointer"
          >
            Início
          </button>
          {parentBreadcrumb && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <button
                type="button"
                onClick={parentBreadcrumb.onClick}
                className="transition-colors hover:text-[#E7C980] cursor-pointer"
              >
                {parentBreadcrumb.label}
              </button>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          <span className="font-medium text-white">{breadcrumbLabel}</span>
        </nav>

        <div className={`grid grid-cols-1 items-center gap-3 ${image ? 'lg:grid-cols-12 lg:gap-4' : ''}`}>
          <div className={image ? 'lg:col-span-7' : 'max-w-3xl'}>
            <p className="text-xs font-semibold tracking-wide text-[#E7C980]">{kicker}</p>
            <h1
              className="font-display mt-3 font-semibold leading-[1.12] tracking-tight text-white"
              style={{
                fontSize: 'clamp(2rem, 3.6vw, 3.25rem)',
                textWrap: 'balance',
              }}
            >
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-[1.7] text-slate-300">{description}</p>

            {(onRequestProposal || (quoteServiceTitle && onToggleQuote)) && (
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {onRequestProposal && (
                  <button
                    type="button"
                    onClick={onRequestProposal}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#C29A42] px-6 py-2.5 text-sm font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Solicitar proposta
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}

                {quoteServiceTitle && onToggleQuote && (
                  <button
                    type="button"
                    onClick={onToggleQuote}
                    className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-md border px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isInQuote
                        ? 'border-[#D4B05C] bg-[#D4B05C]/15 text-[#E7C980]'
                        : 'border-white/25 text-white hover:bg-white/10'
                    }`}
                  >
                    {isInQuote ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Adicionado ao orçamento
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Adicionar ao orçamento
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>

          {image && (
            <div className="lg:col-span-5">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/15 bg-[#11223D]">
                <SafeImage
                  src={image}
                  alt={imageAlt ?? title}
                  fallbackTitle={breadcrumbLabel}
                  loading="eager"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
