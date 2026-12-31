import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import { buildWhatsAppUrl, SERVICES, SITE_CONFIG } from '../data/siteData';
import { ScrollReveal } from './ScrollReveal';

interface ContactSectionProps {
  preselectedService: string;
}

interface FormValues {
  name: string;
  contact: string;
  organization: string;
  service: string;
  message: string;
}

interface FormErrors {
  name?: string;
  contact?: string;
  message?: string;
}

export function ContactSection({ preselectedService }: ContactSectionProps) {
  const [values, setValues] = useState<FormValues>({
    name: '',
    contact: '',
    organization: 'Empresa / PME',
    service: preselectedService || SERVICES[0].title,
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedData, setSubmittedData] = useState<FormValues | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (preselectedService) {
      setValues((prev) => ({ ...prev, service: preselectedService }));
      setSubmittedData(null);
    }
  }, [preselectedService]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const validate = (data: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};
    if (data.name.trim().length < 2) {
      nextErrors.name = 'Indique o seu nome completo.';
    }
    const contactVal = data.contact.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactVal);
    const isPhone = /^[+\d\s()-]{7,}$/.test(contactVal);
    if (!isEmail && !isPhone) {
      nextErrors.contact = 'Indique um endereço de e-mail ou número de WhatsApp válido.';
    }
    if (data.message.trim().length < 10) {
      nextErrors.message = 'Descreva brevemente o projeto ou serviço pretendido (mínimo 10 caracteres).';
    }
    return nextErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    setSubmittedData({ ...values });
  };

  const resetForm = () => {
    setSubmittedData(null);
    setValues((prev) => ({
      ...prev,
      name: '',
      contact: '',
      message: '',
    }));
    setErrors({});
  };

  const formattedWhatsappSummary = submittedData
    ? `Olá! Sou ${submittedData.name} (${submittedData.organization}).\nServiço: ${submittedData.service}\nContacto: ${submittedData.contact}\nMensagem: ${submittedData.message}`
    : SITE_CONFIG.defaultWhatsappMessage;

  const formattedMailtoHref = submittedData
    ? `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
        `Pedido de Proposta — ${submittedData.service}`
      )}&body=${encodeURIComponent(
        `Nome: ${submittedData.name}\nOrganização: ${submittedData.organization}\nContacto: ${submittedData.contact}\nServiço: ${submittedData.service}\n\n${submittedData.message}`
      )}`
    : `mailto:${SITE_CONFIG.email}`;

  return (
    <section id="contactos" className="bg-white py-4 sm:py-5">
      <div className="w-full px-2 sm:px-3 lg:px-3">
        <ScrollReveal className="max-w-2xl">
          <p className="text-sm font-semibold text-[#87631B]">Contactos</p>
          <h2
            className="font-display mt-3 text-[#0A1628] font-semibold leading-[1.15] tracking-tight"
            style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', textWrap: 'balance' }}
          >
            Fale connosco para consultoria, projetos web, oficina ou importação e exportação
          </h2>
          <p className="mt-4 text-sm leading-[1.7] text-slate-600 sm:text-base">
            Escolha o canal mais conveniente: contacto direto por WhatsApp, envio de e-mail ou
            preenchimento do formulário de pedido de orçamento ou proposta.
          </p>
        </ScrollReveal>

        <ScrollReveal
          delayMs={80}
          className="mt-3 grid grid-cols-1 overflow-hidden rounded-2xl border border-[#E2E8F0] lg:grid-cols-12"
        >
          {/* Left column: Direct contact channels on deep navy */}
          <div className="flex flex-col justify-between bg-[#0A1628] p-7 text-white sm:p-10 lg:col-span-5">
            <div>
              <h3 className="font-display text-2xl font-semibold text-white">
                Atendimento direto
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Resposta rápida para pedidos de consultoria, assistência técnica, orçamento de
                websites, reparação de computadores ou cotações de importação e exportação.
              </p>

              <div className="mt-8 space-y-6 border-t border-white/10 pt-8">
                {/* WhatsApp */}
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#D4B05C]/30 bg-[#D4B05C]/10">
                    <MessageCircle className="h-5 w-5 text-[#E7C980]" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#E7C980]">WhatsApp</p>
                    <a
                      href={buildWhatsAppUrl(SITE_CONFIG.defaultWhatsappMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-block text-base font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#E7C980] hover:decoration-[#E7C980]"
                    >
                      {SITE_CONFIG.whatsappDisplay}
                    </a>
                    <p className="mt-1 text-xs text-slate-400">
                      Canal direto para conversa e envio de detalhes do projeto
                    </p>
                  </div>
                </div>

                {/* Email with copy action */}
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#D4B05C]/30 bg-[#D4B05C]/10">
                    <Mail className="h-5 w-5 text-[#E7C980]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#E7C980]">E-mail</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2.5">
                      <a
                        href={`mailto:${SITE_CONFIG.email}`}
                        className="truncate text-base font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#E7C980] hover:decoration-[#E7C980]"
                      >
                        {SITE_CONFIG.email}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copiar endereço de e-mail"
                        className="inline-flex items-center gap-1 rounded border border-white/15 px-2 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:bg-white/10 cursor-pointer"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="h-3 w-3 text-[#E7C980]" aria-hidden="true" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            Copiar
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Location & Schedule */}
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5">
                    <MapPin className="h-5 w-5 text-slate-300" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-400">Localização</p>
                    <p className="mt-0.5 text-sm font-medium text-white">{SITE_CONFIG.location}</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Atendimento presencial e remoto em todo o país
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5">
                    <Clock className="h-5 w-5 text-slate-300" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-400">Horário de resposta</p>
                    <p className="mt-0.5 text-sm font-medium text-white">{SITE_CONFIG.schedule}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 border-t border-white/10 pt-2">
              <a
                href={buildWhatsAppUrl(SITE_CONFIG.defaultWhatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#C29A42] px-5 py-2.5 text-sm font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Iniciar conversa no WhatsApp
              </a>
            </div>
          </div>

          {/* Right column: Validated lead capture form */}
          <div className="bg-white p-7 sm:p-10 lg:col-span-7">
            {submittedData ? (
              <div className="flex h-full flex-col justify-center py-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0A1628] text-[#E7C980]">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-display mt-5 text-2xl font-semibold text-[#0A1628]">
                  Pedido preparado com sucesso
                </h3>
                <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-slate-600">
                  Obrigado, <strong className="text-[#0A1628]">{submittedData.name}</strong>. O
                  seu pedido referente a{' '}
                  <strong className="text-[#0A1628]">{submittedData.service}</strong> está pronto.
                  Para resposta mais rápida, envie-o diretamente por WhatsApp ou e-mail com os
                  dados já preenchidos:
                </p>

                <dl className="mt-6 space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-5 text-sm">
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="font-medium text-slate-500">Perfil:</dt>
                    <dd className="text-[#0A1628]">{submittedData.organization}</dd>
                  </div>
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="font-medium text-slate-500">Contacto:</dt>
                    <dd className="text-[#0A1628]">{submittedData.contact}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Resumo:</dt>
                    <dd className="mt-1 text-slate-700">{submittedData.message}</dd>
                  </div>
                </dl>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <a
                    href={buildWhatsAppUrl(formattedWhatsappSummary)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#0A1628] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1C3356]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#E7C980]" aria-hidden="true" />
                    Enviar via WhatsApp
                  </a>
                  <a
                    href={formattedMailtoHref}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-semibold text-[#0A1628] transition-colors hover:bg-[#F6F8FB]"
                  >
                    <Mail className="h-4 w-4 text-[#87631B]" aria-hidden="true" />
                    Abrir no E-mail
                  </a>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-sm font-medium text-slate-500 underline underline-offset-4 transition-colors hover:text-[#0A1628] cursor-pointer"
                  >
                    Novo pedido
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#0A1628]">
                    Formulário de pedido de serviço
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Preencha os campos abaixo e receba uma proposta adequada ao seu objetivo.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-[#0A1628]"
                    >
                      Nome completo
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={values.name}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, name: e.target.value }));
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="Ex.: Carlos Mondlane"
                      className={`mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#0A1628] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                        errors.name
                          ? 'border-red-600 focus:ring-red-200'
                          : 'border-[#CBD5E1] focus:border-[#0A1628] focus:ring-[#C29A42]/25'
                      }`}
                    />
                    {errors.name && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-info"
                      className="block text-sm font-medium text-[#0A1628]"
                    >
                      E-mail ou WhatsApp
                    </label>
                    <input
                      id="contact-info"
                      type="text"
                      value={values.contact}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, contact: e.target.value }));
                        if (errors.contact) setErrors((prev) => ({ ...prev, contact: undefined }));
                      }}
                      placeholder="nome@empresa.co.mz ou +258..."
                      className={`mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#0A1628] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                        errors.contact
                          ? 'border-red-600 focus:ring-red-200'
                          : 'border-[#CBD5E1] focus:border-[#0A1628] focus:ring-[#C29A42]/25'
                      }`}
                    />
                    {errors.contact && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {errors.contact}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-org"
                      className="block text-sm font-medium text-[#0A1628]"
                    >
                      Perfil do cliente
                    </label>
                    <select
                      id="contact-org"
                      value={values.organization}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, organization: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-md border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C29A42]/25"
                    >
                      <option value="Instituição Pública">Instituição Pública</option>
                      <option value="Empresa / PME">Empresa / PME</option>
                      <option value="Organização Desportiva">Organização Desportiva</option>
                      <option value="Empreendedor / Particular">Empreendedor / Particular</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-service"
                      className="block text-sm font-medium text-[#0A1628]"
                    >
                      Serviço pretendido
                    </label>
                    <select
                      id="contact-service"
                      value={values.service}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, service: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-md border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0A1628] focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C29A42]/25"
                    >
                      {SERVICES.map((service) => (
                        <option key={service.id} value={service.title}>
                          {service.title}
                        </option>
                      ))}
                      <option value="Apresentação SIGEP">Apresentação SIGEP</option>
                      <option value="Apresentação MOÇAMBOLA">Apresentação MOÇAMBOLA</option>
                      <option value="Outro serviço ou encomenda">Outro serviço ou encomenda</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-[#0A1628]"
                  >
                    Descrição do pedido ou necessidade
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={values.message}
                    onChange={(e) => {
                      setValues((prev) => ({ ...prev, message: e.target.value }));
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Indique se pretende consultoria, website, reparação/montagem de computador ou cotação de importação e exportação..."
                    className={`mt-1.5 w-full resize-none rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#0A1628] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      errors.message
                        ? 'border-red-600 focus:ring-red-200'
                        : 'border-[#CBD5E1] focus:border-[#0A1628] focus:ring-[#C29A42]/25'
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-500">
                    Os dados inseridos são utilizados apenas para preparar a resposta ao seu pedido.
                  </p>
                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#0A1628] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1C3356] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C29A42]"
                  >
                    Solicitar proposta
                    <Send className="h-4 w-4 text-[#E7C980]" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
