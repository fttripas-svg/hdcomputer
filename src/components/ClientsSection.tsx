import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { Building2, Compass, Trophy, Briefcase, UserCheck, UserPlus } from 'lucide-react';
import { CLIENT_SECTORS, PROCESS_STEPS } from '../data/siteData';
import { auth } from '../lib/firebase';
import {
  getClientAccountProfile,
  type ClientAccountProfile,
} from '../lib/clientAccountService';
import { ClientRegistrationModal } from './ClientRegistrationModal';
import { ScrollReveal } from './ScrollReveal';

const SECTOR_ICONS = [Building2, Briefcase, Trophy, Compass];

export function ClientsSection() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'register' | 'login'>('register');
  const [clientProfile, setClientProfile] = useState<ClientAccountProfile | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setClientProfile(null);
        return;
      }
      getClientAccountProfile(user.uid)
        .then((profile) => {
          if (profile) setClientProfile(profile);
        })
        .catch(() => {
          // Non-fatal if auth user is staff/admin without client account doc
        });
    });
    return () => unsub();
  }, []);

  return (
    <section id="clientes" className="bg-[#F6F8FB] py-4 sm:py-5">
      <div className="w-full px-2 sm:px-3 lg:px-3">
        {/* Prominent Client Registration Call-to-Action Bar */}
        <ScrollReveal className="mb-4 flex flex-col justify-between gap-3 rounded-xl border-2 border-[#C29A42]/60 bg-gradient-to-r from-[#041838] via-[#0A1628] to-[#041838] p-4 text-white sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold text-[#E7C980]">Portal do Cliente · HD Computer</p>
            <h3 className="font-display mt-0.5 text-lg font-bold text-white sm:text-xl">
              {clientProfile
                ? `Bem-vindo, ${clientProfile.fullName}`
                : 'Ainda não tem conta de cliente na HD Computer?'}
            </h3>
            <p className="mt-0.5 text-xs text-slate-300">
              {clientProfile
                ? `Conta ${clientProfile.accountType} activa · ${clientProfile.email}`
                : 'Registe-se para aceder ao acompanhamento personalizado de encomendas, orçamentos e suporte.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {clientProfile ? (
              <button
                type="button"
                onClick={() => {
                  setModalMode('register');
                  setModalOpen(true);
                }}
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md bg-[#C29A42] px-4 py-2 text-xs font-extrabold text-[#060E1A] transition-colors hover:bg-[#D4B05C] whitespace-nowrap cursor-pointer"
              >
                <UserCheck className="h-4 w-4" aria-hidden="true" />
                Minha Conta
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setModalMode('register');
                    setModalOpen(true);
                  }}
                  className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md bg-gradient-to-b from-[#FFD84D] via-[#F5B922] to-[#E59D0A] px-5 py-2 text-xs font-extrabold text-[#041838] shadow-md transition-transform hover:scale-[1.02] whitespace-nowrap cursor-pointer"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  Registar-se
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModalMode('login');
                    setModalOpen(true);
                  }}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-md border border-[#E7C980]/60 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap cursor-pointer"
                >
                  Iniciar Sessão
                </button>
              </>
            )}
          </div>
        </ScrollReveal>

        {/* Clients & Sectors */}
        <ScrollReveal className="max-w-2xl">
          <p className="text-sm font-semibold text-[#87631B]">Clientes e organizações</p>
          <h2
            className="font-display mt-3 text-[#0A1628] font-semibold leading-[1.15] tracking-tight"
            style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', textWrap: 'balance' }}
          >
            Preparados para atender instituições públicas, empresas e particulares
          </h2>
          <p className="mt-4 text-sm leading-[1.7] text-slate-600 sm:text-base">
            O nosso modelo de atuação adapta-se a cada perfil — desde reparação individual na
            oficina até contratos empresariais, projetos web e importação de equipamentos.
          </p>
        </ScrollReveal>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {CLIENT_SECTORS.map((sector, index) => {
            const Icon = SECTOR_ICONS[index] ?? Building2;
            return (
              <ScrollReveal key={sector.number} delayMs={index * 60}>
                <div className="flex h-full flex-col rounded-xl border border-[#E2E8F0] bg-white p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xs font-medium text-[#87631B]">
                      {sector.number}.
                    </span>
                    <Icon className="h-5 w-5 text-[#0A1628]/70" aria-hidden="true" />
                  </div>
                  <h3 className="font-display mt-5 text-xl font-semibold text-[#0A1628]">
                    {sector.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                    {sector.description}
                  </p>
                  <p className="mt-5 border-t border-[#E2E8F0] pt-4 text-xs text-slate-500">
                    {sector.examples}
                  </p>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Work Methodology */}
        <ScrollReveal className="mt-4 border-t border-[#E2E8F0] pt-3">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-sm font-semibold text-[#87631B]">Como trabalhamos</p>
              <h3 className="font-display mt-2 text-2xl font-semibold text-[#0A1628] sm:text-3xl">
                Um processo claro do primeiro contacto à entrega
              </h3>
            </div>
            <p className="max-w-md text-sm text-slate-600">
              Comunicação direta, prazos combinados e validação visual antes da publicação final.
            </p>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-4">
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
        </ScrollReveal>
      </div>

      <ClientRegistrationModal
        open={modalOpen}
        initialMode={modalMode}
        currentProfile={clientProfile}
        onClose={() => setModalOpen(false)}
        onAuthChange={(profile) => setClientProfile(profile)}
      />
    </section>
  );
}
