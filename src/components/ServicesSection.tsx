import { ArrowRight, Check, Plus } from 'lucide-react';
import { SERVICES } from '../data/siteData';
import { ScrollReveal } from './ScrollReveal';

interface ServicesSectionProps {
  quoteItems: string[];
  onToggleQuoteItem: (serviceTitle: string) => void;
  onSelectService: (serviceTitle: string) => void;
}

export function ServicesSection({
  quoteItems,
  onToggleQuoteItem,
  onSelectService,
}: ServicesSectionProps) {
  const [consultingService, supportService, webService, workshopService, tradeService] = SERVICES;

  const isSelected = (title: string) => quoteItems.includes(title);

  return (
    <section id="servicos" className="bg-[#F6F8FB] py-4 sm:py-5">
      <div className="w-full px-2 sm:px-3 lg:px-3">
        <ScrollReveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#87631B]">Áreas de atuação e serviços</p>
            <h2
              className="font-display mt-3 text-[#0A1628] font-semibold leading-[1.15] tracking-tight"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', textWrap: 'balance' }}
            >
              Cinco áreas integradas para responder a todas as exigências tecnológicas e comerciais
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
            Adicione um ou mais serviços à sua lista de orçamento ou solicite uma proposta direta
            para a sua empresa ou instituição.
          </p>
        </ScrollReveal>

        {/* Top row: 2 featured pillars */}
        <div className="mt-3 grid grid-cols-1 gap-2.5 lg:grid-cols-12">
          {/* 01. Consultoria Informática — Deep navy featured card */}
          <ScrollReveal className="lg:col-span-7">
            <article className="flex h-full flex-col justify-between rounded-xl border border-[#1C3356] bg-[#0A1628] p-7 text-white sm:p-9">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-[#E7C980]">
                  <span className="font-mono-num">{consultingService.number}.</span>
                  <span aria-hidden="true" className="text-white/30">·</span>
                  <span>{consultingService.category}</span>
                </div>

                <h3 className="font-display mt-4 text-2xl font-semibold leading-snug text-white sm:text-[28px]">
                  {consultingService.title}
                </h3>

                <p className="mt-4 max-w-xl text-sm leading-[1.7] text-slate-300 sm:text-base">
                  {consultingService.summary}
                </p>

                <ul className="mt-7 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-2">
                  {consultingService.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#D4B05C]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                <p className="text-xs text-slate-400">
                  Indicado para: <span className="text-slate-200">{consultingService.idealFor}</span>
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleQuoteItem(consultingService.title)}
                    className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected(consultingService.title)
                        ? 'border-[#D4B05C] bg-[#D4B05C]/15 text-[#E7C980]'
                        : 'border-white/25 text-white hover:bg-white/10'
                    }`}
                  >
                    {isSelected(consultingService.title) ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Na lista
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Adicionar
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectService(consultingService.title)}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#C29A42] px-5 py-2 text-sm font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7C980]"
                  >
                    Pedir proposta
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          </ScrollReveal>

          {/* 02. Prestação de Serviços Informáticos */}
          <ScrollReveal delayMs={80} className="lg:col-span-5">
            <article className="flex h-full flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-7 sm:p-8">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-[#87631B]">
                  <span className="font-mono-num">{supportService.number}.</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>{supportService.category}</span>
                </div>

                <h3 className="font-display mt-4 text-2xl font-semibold leading-snug text-[#0A1628]">
                  {supportService.title}
                </h3>

                <p className="mt-4 text-sm leading-[1.7] text-slate-600">
                  {supportService.summary}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-5">
                  {supportService.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#A67F2C]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
                <button
                  type="button"
                  onClick={() => onToggleQuoteItem(supportService.title)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected(supportService.title)
                      ? 'border-[#C29A42] bg-[#C29A42]/10 text-[#87631B]'
                      : 'border-[#CBD5E1] text-slate-700 hover:bg-[#F6F8FB]'
                  }`}
                >
                  {isSelected(supportService.title) ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Na lista
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Adicionar
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectService(supportService.title)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A1628] transition-colors hover:text-[#87631B] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Solicitar
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          </ScrollReveal>

          {/* Bottom row: 03 Web, 04 Oficina, 05 Importação & Exportação */}
          {[webService, workshopService, tradeService].map((service, index) => (
            <ScrollReveal key={service.id} delayMs={index * 70} className="lg:col-span-4">
              <article className="flex h-full flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-7">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-[#87631B]">
                    <span className="font-mono-num">{service.number}.</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>{service.category}</span>
                  </div>

                  <h3 className="font-display mt-4 text-xl font-semibold leading-snug text-[#0A1628]">
                    {service.title}
                  </h3>

                  <p className="mt-3 text-sm leading-[1.7] text-slate-600">{service.summary}</p>

                  <ul className="mt-5 space-y-2.5 border-t border-[#E2E8F0] pt-5">
                    {service.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#A67F2C]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
                  <button
                    type="button"
                    onClick={() => onToggleQuoteItem(service.title)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected(service.title)
                        ? 'border-[#C29A42] bg-[#C29A42]/10 text-[#87631B]'
                        : 'border-[#CBD5E1] text-slate-700 hover:bg-[#F6F8FB]'
                    }`}
                  >
                    {isSelected(service.title) ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Na lista
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Adicionar
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectService(service.title)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A1628] transition-colors hover:text-[#87631B] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Solicitar
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
