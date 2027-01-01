import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  LogOut,
  ShieldCheck,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { IMAGES } from '../data/siteData';
import { FIREBASE_AUTH_PROVIDERS_URL } from '../lib/firebase';
import {
  registerClientAccount,
  signInClientAccount,
  signInOrRegisterClientWithGoogle,
  signOutClientAccount,
  type AppLanguageCode,
  type ClientAccountProfile,
  type ClientAccountType,
} from '../lib/clientAccountService';
import { AFRICAN_LANGUAGES, useLanguage } from '../i18n/LanguageContext';

interface ClientRegistrationModalProps {
  open: boolean;
  initialMode?: 'register' | 'login';
  currentProfile: ClientAccountProfile | null;
  onClose: () => void;
  onAuthChange: (profile: ClientAccountProfile | null) => void;
}

export function ClientRegistrationModal({
  open,
  initialMode = 'register',
  currentProfile,
  onClose,
  onAuthChange,
}: ClientRegistrationModalProps) {
  const { language, setLanguage } = useLanguage();

  const [mode, setMode] = useState<'register' | 'login'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [city, setCity] = useState('');
  const [accountType, setAccountType] = useState<ClientAccountType>('Particular');
  const [preferredLang, setPreferredLang] = useState<AppLanguageCode>(language);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setPreferredLang(language);
      setError(null);
      setSuccessMsg(null);
    }
  }, [open, initialMode, language]);

  if (!open) return null;

  const clearFields = () => {
    setFullName('');
    setEmail('');
    setPassword('');
    setPhone('');
    setCompany('');
    setCity('');
    setError(null);
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const profile = await registerClientAccount({
        fullName,
        email,
        password,
        phone,
        company,
        city,
        accountType,
        preferredLanguage: preferredLang,
      });
      setLanguage(profile.preferredLanguage);
      onAuthChange(profile);
      clearFields();
      setSuccessMsg('Conta de cliente criada com sucesso!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar a conta.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const profile = await signInClientAccount(email, password);
      if (profile) {
        setLanguage(profile.preferredLanguage);
      }
      onAuthChange(profile);
      clearFields();
      setSuccessMsg('Sessão iniciada com sucesso!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível iniciar sessão.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const profile = await signInOrRegisterClientWithGoogle(preferredLang);
      setLanguage(profile.preferredLanguage);
      onAuthChange(profile);
      clearFields();
      setSuccessMsg('Acesso concluído com Google!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao autenticar com Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await signOutClientAccount();
      onAuthChange(null);
      clearFields();
      setSuccessMsg(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-reg-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1A]/80 p-3 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#C29A42]/50 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-[#0A1628] px-4 py-3 text-white">
          <div className="flex items-center gap-2.5">
            <img
              src={IMAGES.logo}
              alt="HD Computer"
              className="h-10 w-auto object-contain drop-shadow-[0_0_6px_rgba(255,255,255,0.75)]"
            />
            <div>
              <h3 id="client-reg-title" className="font-display text-base font-bold text-[#E7C980]">
                {currentProfile
                  ? 'Área do Cliente'
                  : mode === 'register'
                  ? 'Registo de Cliente'
                  : 'Iniciar Sessão de Cliente'}
              </h3>
              <p className="text-[11px] text-slate-300">HD Computer · Conta Oficial</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              {error.includes('Consola Firebase') && (
                <a
                  href={FIREBASE_AUTH_PROVIDERS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1.5 font-semibold text-[#87631B] underline underline-offset-2 hover:text-[#0A1628]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Activar E-mail/Palavra-passe no Firebase Console
                </a>
              )}
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {currentProfile ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0A1628] text-[#E7C980]">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#0A1628]">
                    {currentProfile.fullName}
                  </p>
                  <p className="truncate text-xs text-slate-600">{currentProfile.email}</p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-2 rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-3 text-xs">
                <div>
                  <dt className="text-slate-500">Tipo de Conta</dt>
                  <dd className="font-semibold text-[#0A1628]">{currentProfile.accountType}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Telefone</dt>
                  <dd className="font-semibold text-[#0A1628]">{currentProfile.phone || '—'}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Empresa / Organização</dt>
                  <dd className="font-semibold text-[#0A1628]">{currentProfile.company || '—'}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Cidade</dt>
                  <dd className="font-semibold text-[#0A1628]">{currentProfile.city || '—'}</dd>
                </div>
              </dl>

              <button
                type="button"
                disabled={loading}
                onClick={() => void handleLogout()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Terminar Sessão
              </button>
            </div>
          ) : (
            <>
              {/* Mode Switch */}
              <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-bold cursor-pointer ${
                    mode === 'register' ? 'bg-[#0A1628] text-[#E7C980]' : 'text-slate-600'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Registar-se
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className={`rounded-md py-2 text-xs font-bold cursor-pointer ${
                    mode === 'login' ? 'bg-[#0A1628] text-[#E7C980]' : 'text-slate-600'
                  }`}
                >
                  Já tenho conta
                </button>
              </div>

              {/* Primary Google quick registration / login */}
              <div className="space-y-2.5 rounded-xl border border-[#C29A42]/30 bg-[#FBF7EE] p-3">
                <div>
                  <label htmlFor="cli-lang-quick" className="block text-[11px] font-semibold text-[#0A1628]">
                    Idioma Preferido (5 línguas de África)
                  </label>
                  <select
                    id="cli-lang-quick"
                    value={preferredLang}
                    onChange={(e) => {
                      const nextLang = e.target.value as AppLanguageCode;
                      setPreferredLang(nextLang);
                      setLanguage(nextLang);
                    }}
                    className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0A1628]"
                  >
                    {AFRICAN_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.nativeLabel} ({lang.region})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleGoogle()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0A1628] px-4 py-2.5 text-xs font-bold text-[#E7C980] hover:bg-[#1C3356] disabled:opacity-60 cursor-pointer"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4 text-[#C29A42]" />}
                  {mode === 'register' ? 'Registar-se com Conta Google' : 'Entrar com Conta Google'}
                </button>
              </div>

              <details className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <summary className="cursor-pointer select-none text-center text-xs font-semibold text-slate-600 hover:text-[#0A1628]">
                  {mode === 'register'
                    ? 'Ou registar-se com e-mail e palavra-passe'
                    : 'Ou entrar com e-mail e palavra-passe'}
                </summary>

                <div className="mt-3">
                  {mode === 'register' ? (
                    <form onSubmit={handleRegister} autoComplete="off" className="space-y-2.5">
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label htmlFor="cli-name" className="block text-[11px] font-semibold text-slate-700">
                            Nome Completo *
                          </label>
                          <input
                            id="cli-name"
                            type="text"
                            required
                            autoComplete="off"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Ex.: Ana Mário"
                            className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="cli-email" className="block text-[11px] font-semibold text-slate-700">
                            E-mail *
                          </label>
                          <input
                            id="cli-email"
                            type="email"
                            required
                            autoComplete="off"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="exemplo@email.com"
                            className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="cli-pass" className="block text-[11px] font-semibold text-slate-700">
                            Palavra-passe *
                          </label>
                          <input
                            id="cli-pass"
                            type="password"
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Mín. 6 caracteres"
                            className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="cli-phone" className="block text-[11px] font-semibold text-slate-700">
                            Telefone / WhatsApp
                          </label>
                          <input
                            id="cli-phone"
                            type="tel"
                            autoComplete="off"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+258 84 000 0000"
                            className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="cli-type" className="block text-[11px] font-semibold text-slate-700">
                            Tipo de Cliente
                          </label>
                          <select
                            id="cli-type"
                            value={accountType}
                            onChange={(e) => setAccountType(e.target.value as ClientAccountType)}
                            className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0A1628]"
                          >
                            <option value="Particular">Particular</option>
                            <option value="Empresa">Empresa</option>
                            <option value="Instituição">Instituição</option>
                          </select>
                        </div>

                        <div>
                          <label htmlFor="cli-company" className="block text-[11px] font-semibold text-slate-700">
                            Empresa (opcional)
                          </label>
                          <input
                            id="cli-company"
                            type="text"
                            autoComplete="off"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            placeholder="Nome da empresa"
                            className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="cli-city" className="block text-[11px] font-semibold text-slate-700">
                            Cidade / Província
                          </label>
                          <input
                            id="cli-city"
                            type="text"
                            autoComplete="off"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="Ex.: Songo, Tete"
                            className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#C29A42] px-4 py-2.5 text-xs font-extrabold text-[#060E1A] hover:bg-[#D4B05C] disabled:opacity-60 cursor-pointer"
                      >
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                        Criar Conta de Cliente
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleLogin} autoComplete="off" className="space-y-3">
                      <div>
                        <label htmlFor="cli-login-email" className="block text-[11px] font-semibold text-slate-700">
                          E-mail
                        </label>
                        <input
                          id="cli-login-email"
                          type="email"
                          required
                          autoComplete="off"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="cli-login-pass" className="block text-[11px] font-semibold text-slate-700">
                          Palavra-passe
                        </label>
                        <input
                          id="cli-login-pass"
                          type="password"
                          required
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="mt-1 h-9 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-bold text-[#0A1628] hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
                      >
                        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                        Iniciar Sessão
                      </button>
                    </form>
                  )}
                </div>
              </details>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
