import { useEffect, useState } from 'react';
import { ArrowRight, Check, Search, X } from 'lucide-react';
import {
  MOCAMBOLA_DEMO_FIXTURES,
  MOCAMBOLA_DEMO_STANDINGS,
  SIGEP_DEMO_MODULES,
  TRADE_DEMO_LINES,
  WORKSHOP_DEMO_SERVICES,
  type ProjectDemoType,
} from '../data/siteData';
import { SafeImage } from './SafeImage';

export interface ModalContent {
  title: string;
  subtitle: string;
  category: string;
  year: string;
  summary: string;
  challenge?: string;
  solution?: string;
  highlights: string[];
  image?: string;
  imageAlt?: string;
  demoType?: ProjectDemoType;
  serviceOption: string;
}

interface ProjectModalProps {
  content: ModalContent | null;
  onClose: () => void;
  onRequestService: (serviceOption: string) => void;
}

export function ProjectModal({ content, onClose, onRequestService }: ProjectModalProps) {
  const [sigepTab, setSigepTab] = useState(SIGEP_DEMO_MODULES[0].id);
  const [sportsTab, setSportsTab] = useState<'tabela' | 'jogos'>('tabela');
  const [clubQuery, setClubQuery] = useState('');

  useEffect(() => {
    if (!content) return;
    setSigepTab(SIGEP_DEMO_MODULES[0].id);
    setSportsTab('tabela');
    setClubQuery('');

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [content, onClose]);

  if (!content) return null;

  const activeSigepModule =
    SIGEP_DEMO_MODULES.find((m) => m.id === sigepTab) ?? SIGEP_DEMO_MODULES[0];

  const filteredStandings = MOCAMBOLA_DEMO_STANDINGS.filter((row) =>
    row.club.toLowerCase().includes(clubQuery.trim().toLowerCase())
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1A]/80 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar inside modal */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#E2E8F0] bg-white/95 px-6 py-5 backdrop-blur-sm sm:px-8">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#87631B]">
              <span>{content.category}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-500">{content.year}</span>
            </div>
            <h3
              id="project-modal-title"
              className="font-display mt-1 text-2xl font-semibold text-[#0A1628] sm:text-3xl"
            >
              {content.title}
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">{content.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] text-slate-600 transition-colors hover:bg-[#F6F8FB] hover:text-[#0A1628] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C29A42]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-8 p-6 sm:p-8">
          {/* Interactive demo panels for SIGEP and MOÇAMBOLA */}
          {content.demoType === 'sigep' && (
            <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F6F8FB]">
              <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] bg-[#0A1628] px-5 py-4 text-white sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-medium text-[#E7C980]">
                    Demonstração interativa · SIGEP
                  </p>
                  <p className="text-sm font-semibold text-white">
                    {activeSigepModule.period} — Taxa média de execução:{' '}
                    <span className="tabular-nums text-[#E7C980]">
                      {activeSigepModule.completion}%
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-white/10 p-1">
                  {SIGEP_DEMO_MODULES.map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setSigepTab(mod.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F6F8FB] text-xs font-semibold text-slate-600">
                      <th className="px-5 py-3">Código</th>
                      <th className="px-5 py-3">Atividade / Processo</th>
                      <th className="px-5 py-3">Área responsável</th>
                      <th className="px-5 py-3">Estado</th>
                      <th className="px-5 py-3 text-right">Progresso</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {activeSigepModule.rows.map((row) => (
                      <tr key={row.code} className="transition-colors hover:bg-[#F6F8FB]/70">
                        <td className="font-mono-num px-5 py-3.5 text-xs font-medium text-[#87631B]">
                          {row.code}
                        </td>
                        <td className="px-5 py-3.5 font-medium text-[#0A1628]">{row.item}</td>
                        <td className="px-5 py-3.5 text-slate-600">{row.owner}</td>
                        <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                          {row.status}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-2.5">
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-[#0A1628]"
                                style={{ width: `${row.progress}%` }}
                              />
                            </div>
                            <span className="font-mono-num w-9 text-xs text-slate-700">
                              {row.progress}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="border-t border-[#E2E8F0] px-5 py-2.5 text-xs text-slate-500">
                Dados ilustrativos para demonstração da estrutura de gestão e acompanhamento.
              </p>
            </div>
          )}

          {content.demoType === 'mocambola' && (
            <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F6F8FB]">
              <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] bg-[#0A1628] px-5 py-4 text-white sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-medium text-[#E7C980]">
                    Demonstração interativa · MOÇAMBOLA
                  </p>
                  <p className="text-sm font-semibold text-white">
                    Época ilustrativa · Consulte a tabela e os jogos da jornada
                  </p>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-white/10 p-1">
                  <button
                    type="button"
                    onClick={() => setSportsTab('tabela')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                  <div className="flex items-center gap-2 border-b border-[#E2E8F0] px-5 py-3">
                    <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <input
                      type="text"
                      value={clubQuery}
                      onChange={(e) => setClubQuery(e.target.value)}
                      placeholder="Filtrar clube..."
                      aria-label="Filtrar clube na classificação"
                      className="w-full bg-transparent text-sm text-[#0A1628] placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[500px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] bg-[#F6F8FB] text-xs font-semibold text-slate-600">
                          <th className="px-5 py-3">Pos</th>
                          <th className="px-5 py-3">Clube</th>
                          <th className="px-3 py-3 text-center">J</th>
                          <th className="px-3 py-3 text-center">V</th>
                          <th className="px-3 py-3 text-center">E</th>
                          <th className="px-3 py-3 text-center">D</th>
                          <th className="px-3 py-3 text-center">DG</th>
                          <th className="px-5 py-3 text-right">Pts</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {filteredStandings.map((row) => (
                          <tr key={row.club} className="hover:bg-[#F6F8FB]/70">
                            <td className="font-mono-num px-5 py-3 font-medium text-[#87631B]">
                              {row.pos}
                            </td>
                            <td className="px-5 py-3 font-medium text-[#0A1628]">{row.club}</td>
                            <td className="font-mono-num px-3 py-3 text-center text-slate-600">
                              {row.played}
                            </td>
                            <td className="font-mono-num px-3 py-3 text-center text-slate-600">
                              {row.won}
                            </td>
                            <td className="font-mono-num px-3 py-3 text-center text-slate-600">
                              {row.drawn}
                            </td>
                            <td className="font-mono-num px-3 py-3 text-center text-slate-600">
                              {row.lost}
                            </td>
                            <td className="font-mono-num px-3 py-3 text-center text-slate-600">
                              {row.gf - row.ga > 0 ? `+${row.gf - row.ga}` : row.gf - row.ga}
                            </td>
                            <td className="font-mono-num px-5 py-3 text-right font-semibold text-[#0A1628]">
                              {row.pts}
                            </td>
                          </tr>
                        ))}
                        {filteredStandings.length === 0 && (
                          <tr>
                            <td colSpan={8} className="px-5 py-6 text-center text-sm text-slate-500">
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
                      className="grid grid-cols-1 items-center gap-2 px-5 py-4 sm:grid-cols-12"
                    >
                      <div className="text-xs text-slate-500 sm:col-span-3">
                        <p className="font-medium text-[#87631B]">{match.round}</p>
                        <p>{match.date}</p>
                      </div>
                      <div className="flex items-center justify-between gap-3 sm:col-span-6">
                        <span className="flex-1 text-right text-sm font-medium text-[#0A1628]">
                          {match.home}
                        </span>
                        <span className="font-mono-num min-w-[60px] rounded bg-[#0A1628] px-2.5 py-1 text-center text-xs font-semibold text-[#E7C980]">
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
              <p className="border-t border-[#E2E8F0] px-5 py-2.5 text-xs text-slate-500">
                Classificação e jogos ilustrativos para demonstrar a interface desportiva.
              </p>
            </div>
          )}

          {content.demoType === 'workshop' && (
            <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F6F8FB]">
              <div className="border-b border-[#E2E8F0] bg-[#0A1628] px-5 py-4 text-white">
                <p className="text-xs font-medium text-[#E7C980]">
                  Oficina Técnica · Serviços de bancada
                </p>
                <p className="text-sm font-semibold text-white">
                  Diagnóstico transparente, reparação certificada e montagem de computadores à medida
                </p>
              </div>
              <div className="overflow-x-auto bg-white">
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F6F8FB] text-xs font-semibold text-slate-600">
                      <th className="px-5 py-3">Código</th>
                      <th className="px-5 py-3">Intervenção</th>
                      <th className="px-5 py-3">Equipamento</th>
                      <th className="px-5 py-3">Prazo típico</th>
                      <th className="px-5 py-3">Notas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {WORKSHOP_DEMO_SERVICES.map((row) => (
                      <tr key={row.code} className="hover:bg-[#F6F8FB]/70">
                        <td className="font-mono-num px-5 py-3.5 text-xs font-medium text-[#87631B]">
                          {row.code}
                        </td>
                        <td className="px-5 py-3.5 font-medium text-[#0A1628]">{row.service}</td>
                        <td className="px-5 py-3.5 text-slate-600">{row.device}</td>
                        <td className="px-5 py-3.5 text-xs font-medium text-[#0A1628] whitespace-nowrap">
                          {row.estimate}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-500">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="border-t border-[#E2E8F0] px-5 py-2.5 text-xs text-slate-500">
                Prazos indicativos sujeitos a avaliação técnica e disponibilidade de peças.
              </p>
            </div>
          )}

          {content.demoType === 'trade' && (
            <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F6F8FB]">
              <div className="border-b border-[#E2E8F0] bg-[#0A1628] px-5 py-4 text-white">
                <p className="text-xs font-medium text-[#E7C980]">
                  Importação &amp; Exportação · Linhas de fornecimento
                </p>
                <p className="text-sm font-semibold text-white">
                  Encomendas sob medida com acompanhamento documental e logístico
                </p>
              </div>
              <div className="grid grid-cols-1 divide-y divide-[#E2E8F0] bg-white sm:grid-cols-2 sm:divide-y-0">
                {TRADE_DEMO_LINES.map((line, index) => (
                  <div
                    key={line.area}
                    className={`p-5 ${index >= 2 ? 'sm:border-t sm:border-[#E2E8F0]' : ''} ${
                      index % 2 === 1 ? 'sm:border-l sm:border-[#E2E8F0]' : ''
                    }`}
                  >
                    <p className="text-xs font-medium text-[#87631B]">{line.mode}</p>
                    <h5 className="font-display mt-1 text-lg font-semibold text-[#0A1628]">
                      {line.area}
                    </h5>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{line.items}</p>
                  </div>
                ))}
              </div>
              <p className="border-t border-[#E2E8F0] px-5 py-2.5 text-xs text-slate-500">
                Cotações preparadas de acordo com quantidade, especificações técnicas e destino.
              </p>
            </div>
          )}

          {/* Static preview image for other items */}
          {!content.demoType && content.image && (
            <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#0A1628]">
              <div className="aspect-[16/9] w-full">
                <SafeImage
                  src={content.image}
                  alt={content.imageAlt ?? content.title}
                  fallbackTitle={content.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          {/* Narrative summary */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="space-y-4 md:col-span-7">
              <h4 className="text-sm font-semibold text-[#0A1628]">Visão geral</h4>
              <p className="text-sm leading-[1.7] text-slate-600 sm:text-base">
                {content.summary}
              </p>

              {content.challenge && (
                <div>
                  <h4 className="text-sm font-semibold text-[#0A1628]">Desafio atendido</h4>
                  <p className="mt-1.5 text-sm leading-[1.7] text-slate-600">
                    {content.challenge}
                  </p>
                </div>
              )}

              {content.solution && (
                <div>
                  <h4 className="text-sm font-semibold text-[#0A1628]">Abordagem aplicada</h4>
                  <p className="mt-1.5 text-sm leading-[1.7] text-slate-600">
                    {content.solution}
                  </p>
                </div>
              )}
            </div>

            <div className="md:col-span-5">
              <h4 className="text-sm font-semibold text-[#0A1628]">Principais funcionalidades</h4>
              <ul className="mt-3 space-y-2.5 border-t border-[#E2E8F0] pt-4">
                {content.highlights.map((item) => (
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
          </div>

          {/* Modal Footer CTA */}
          <div className="flex flex-col items-start justify-between gap-4 border-t border-[#E2E8F0] pt-6 sm:flex-row sm:items-center">
            <p className="text-sm text-slate-600">
              Pretende desenvolver um projeto semelhante para a sua organização?
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestService(content.serviceOption);
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#0A1628] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1C3356] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Solicitar projeto similar
              <ArrowRight className="h-4 w-4 text-[#E7C980]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
