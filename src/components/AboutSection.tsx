import {
  ArrowRight,
  Award,
  Cpu,
  Globe,
  Handshake,
  Lightbulb,
  MapPin,
  MonitorCheck,
  ShieldCheck,
  Target,
  Eye,
  Wrench,
  Network,
  ShoppingBag,
  Code2,
  Briefcase,
} from 'lucide-react';
import {
  ABOUT_ACTIVITY_AREAS,
  ABOUT_VALUES,
  IMAGES,
  SITE_CONFIG,
} from '../data/siteData';
import type { PageId } from '../routes';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';

interface AboutSectionProps {
  onNavigate?: (page: PageId) => void;
}

const VALUE_ICONS: Record<string, typeof Award> = {
  profissionalismo: Award,
  inovacao: Lightbulb,
  confianca: Handshake,
  responsabilidade: ShieldCheck,
  excelencia: Target,
};

const AREA_ICONS: Record<string, typeof Briefcase> = {
  '01': Briefcase,
  '02': MonitorCheck,
  '03': Wrench,
  '04': Cpu,
  '05': Globe,
  '06': ShoppingBag,
  '07': Code2,
  '08': Network,
};

export function AboutSection({ onNavigate }: AboutSectionProps) {
  return (
    <section id="sobre" className="flex flex-col gap-[2px] bg-[#030d1f]">
      {/* Intro: Team Image + Institutional Profile */}
      <div className="app-rgb-block w-full bg-white px-2 py-3 sm:px-3 sm:py-4 lg:px-3">
        <div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-12 lg:gap-4">
          {/* Team Image Frame */}
          <ScrollReveal className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0A1628] shadow-xl">
              <div className="aspect-[16/11] w-full">
                <SafeImage
                  src={IMAGES.aboutTeam}
                  alt="Equipa técnica da HD Computer em diagnóstico e reparação electrónica avançada"
                  fallbackTitle="HD Computer — Equipa Técnica"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060E1A]/90 via-[#060E1A]/45 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p className="font-display text-lg font-semibold text-white">
                  {SITE_CONFIG.brandName} – {SITE_CONFIG.tagline}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#E7C980]">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Songo · Distrito de Cahora Bassa · Província de Tete, Moçambique</span>
                </p>
              </div>
            </div>
          </ScrollReveal>

          {/* Editorial Intro Copy */}
          <ScrollReveal delayMs={80} className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#87631B]">
              Sobre Nós
            </p>
            <h2
              className="font-display mt-3 text-[#0A1628] font-bold leading-[1.14] tracking-tight"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.65rem)', textWrap: 'balance' }}
            >
              HD Computer – Tecnologia ao seu alcance
            </h2>

            <div className="mt-6 space-y-4 text-base leading-[1.75] text-slate-600">
              <p>
                A <strong className="font-semibold text-[#0A1628]">HD Computer</strong> é uma
                empresa moçambicana dedicada à prestação de serviços informáticos, comercialização
                de equipamentos tecnológicos e desenvolvimento de soluções digitais.
              </p>
              <p>
                Com foco na qualidade, inovação e satisfação dos clientes, procuramos oferecer
                soluções tecnológicas adequadas às necessidades de empresas, instituições e
                clientes individuais.
              </p>
            </div>

            {/* Highlighted Location Bar */}
            <div className="mt-7 flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0A1628] text-[#E7C980]">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#87631B]">Localização</p>
                <p className="mt-0.5 text-sm font-medium text-[#0A1628]">
                  Estamos localizados em Songo, distrito de Cahora Bassa, província de Tete,
                  Moçambique.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>

      <div className="rgb-divider" aria-hidden="true" />

      {/* Missão & Visão */}
      <div className="app-rgb-block bg-[#F6F8FB]">
        <div className="w-full px-2 py-3 sm:px-3 sm:py-4 lg:px-3">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            <ScrollReveal className="flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-7 sm:p-9">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0A1628] text-[#E7C980]">
                  <Target className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#0A1628]">
                  A Nossa Missão
                </h3>
              </div>
              <p className="mt-5 text-base leading-[1.75] text-slate-600">
                Disponibilizar soluções informáticas de qualidade, acessíveis e inovadoras,
                contribuindo para a transformação digital, produtividade e crescimento dos nossos
                clientes.
              </p>
            </ScrollReveal>

            <ScrollReveal
              delayMs={90}
              className="flex flex-col rounded-2xl bg-[#0A1628] p-7 text-white sm:p-9"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C29A42] text-[#060E1A]">
                  <Eye className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-bold text-white">
                  A Nossa Visão
                </h3>
              </div>
              <p className="mt-5 text-base leading-[1.75] text-slate-200">
                Ser uma referência na prestação de serviços informáticos e comercialização de
                equipamentos tecnológicos em Moçambique, reconhecida pela confiança, qualidade e
                excelência no atendimento.
              </p>
            </ScrollReveal>
          </div>
        </div>
      </div>

      <div className="rgb-divider" aria-hidden="true" />

      {/* Os Nossos Valores */}
      <div className="app-rgb-block w-full bg-white px-2 py-3 sm:px-3 sm:py-4 lg:px-3">
        <ScrollReveal className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#87631B]">
            Princípios que nos guiam
          </p>
          <h3 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#0A1628]">
            Os Nossos Valores
          </h3>
        </ScrollReveal>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {ABOUT_VALUES.map((val, idx) => {
            const IconComponent = VALUE_ICONS[val.id] ?? Award;
            return (
              <ScrollReveal
                key={val.id}
                delayMs={idx * 55}
                className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-6 transition-colors hover:border-[#C29A42]/60"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] text-[#87631B]">
                  <IconComponent className="h-5 w-5" aria-hidden="true" />
                </div>
                <h4 className="mt-4 text-base font-bold text-[#0A1628]">{val.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{val.description}</p>
              </ScrollReveal>
            );
          })}
        </div>
      </div>

      <div className="rgb-divider" aria-hidden="true" />

      {/* As Nossas Áreas de Actuação */}
      <div className="app-rgb-block bg-[#F6F8FB]">
        <div className="w-full px-2 py-3 sm:px-3 sm:py-4 lg:px-3">
          <ScrollReveal className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#87631B]">
                Atuação Integrada
              </p>
              <h3 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#0A1628]">
                As Nossas Áreas de Actuação
              </h3>
            </div>
            <p className="text-sm text-slate-500">8 frentes especializadas ao seu dispor</p>
          </ScrollReveal>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {ABOUT_ACTIVITY_AREAS.map((area, idx) => {
              const IconComponent = AREA_ICONS[area.number] ?? Briefcase;
              const content = (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xs font-semibold text-[#87631B]">
                      {area.number}.
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F6F8FB] text-[#0A1628] transition-colors group-hover:bg-[#0A1628] group-hover:text-[#E7C980]">
                      <IconComponent className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="mt-4 flex-1 text-sm font-semibold leading-snug text-[#0A1628]">
                    {area.title}
                  </p>
                  {onNavigate && (
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#87631B] transition-transform group-hover:translate-x-0.5">
                      Ver área
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  )}
                </>
              );

              return (
                <ScrollReveal key={area.number} delayMs={(idx % 4) * 50} className="h-full">
                  {onNavigate ? (
                    <button
                      type="button"
                      onClick={() => onNavigate(area.pageId)}
                      className="group flex h-full w-full flex-col rounded-xl border border-[#E2E8F0] bg-white p-6 text-left transition-all hover:border-[#C29A42]/70 hover:shadow-md cursor-pointer"
                    >
                      {content}
                    </button>
                  ) : (
                    <div className="group flex h-full flex-col rounded-xl border border-[#E2E8F0] bg-white p-6">
                      {content}
                    </div>
                  )}
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rgb-divider" aria-hidden="true" />

      {/* O Nosso Compromisso */}
      <div className="app-rgb-block bg-white py-3 sm:py-4">
        <div className="w-full px-2 sm:px-3 lg:px-3">
          <ScrollReveal className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#060E1A] via-[#0A1628] to-[#122647] p-8 text-white sm:p-12 lg:p-14">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E7C980]">
                  O Nosso Compromisso
                </p>
                <p className="mt-4 max-w-3xl text-lg leading-[1.7] text-slate-200 sm:text-xl">
                  Na HD Computer, acreditamos que a tecnologia deve estar ao alcance de todos. Por
                  isso, trabalhamos para oferecer soluções eficientes, atendimento personalizado e
                  suporte técnico orientado para resultados.
                </p>
                <p className="font-display mt-6 text-xl font-bold text-[#F5B922] sm:text-2xl">
                  HD Computer – Tecnologia ao seu alcance!
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col lg:items-end">
                {onNavigate && (
                  <>
                    <button
                      type="button"
                      onClick={() => onNavigate('contactos')}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#C29A42] px-6 py-2.5 text-sm font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C] cursor-pointer"
                    >
                      Falar com a equipa
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('loja')}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-white/25 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer"
                    >
                      Explorar a Loja
                    </button>
                  </>
                )}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
