import { useState, type FormEvent } from 'react';
import {
  browserSessionPersistence,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  type User,
} from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from 'lucide-react';
import {
  auth,
  FIREBASE_AUTH_PROVIDERS_URL,
  getFirebaseAuthErrorMessage,
  signInWithFreshGooglePopup,
} from '../lib/firebase';
import { IMAGES } from '../data/siteData';

interface PortalAuthCardProps {
  title: string;
  subtitle: string;
  badgeText: string;
  emailPlaceholder?: string;
  helperNote?: string;
  onAuthenticated?: (user: User) => void;
}

export function PortalAuthCard({
  title,
  subtitle,
  badgeText,
  emailPlaceholder = 'utilizador@hdcomputer.co.mz',
  helperNote,
  onAuthenticated,
}: PortalAuthCardProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');

  const handleEmailSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');
    setNoticeMsg('');
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMsg('Introduza o seu endereço de e-mail.');
      return;
    }
    if (!password) {
      setErrorMsg('Introduza a sua palavra-passe.');
      return;
    }
    setSigningIn(true);
    try {
      await setPersistence(auth, browserSessionPersistence).catch(() => {});
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      setEmail('');
      setPassword('');
      if (cred.user && onAuthenticated) {
        onAuthenticated(cred.user);
      }
    } catch (err) {
      setErrorMsg(getFirebaseAuthErrorMessage(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setNoticeMsg('');
    setSigningIn(true);
    try {
      const cred = await signInWithFreshGooglePopup();
      setEmail('');
      setPassword('');
      if (cred.user && onAuthenticated) {
        onAuthenticated(cred.user);
      }
    } catch (err) {
      setErrorMsg(getFirebaseAuthErrorMessage(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handlePasswordReset = async () => {
    setErrorMsg('');
    setNoticeMsg('');
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMsg('Introduza primeiro o seu e-mail para receber o link de recuperação.');
      return;
    }
    setResetting(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setNoticeMsg(
        `Enviámos um e-mail de redefinição de palavra-passe para ${cleanEmail}. Verifique também a pasta de spam.`
      );
    } catch (err) {
      setErrorMsg(getFirebaseAuthErrorMessage(err));
    } finally {
      setResetting(false);
    }
  };

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-[#F5B922]/40 bg-white shadow-[0_18px_50px_rgba(4,24,56,0.14)]">
      <div className="bg-gradient-to-br from-[#041838] via-[#07265B] to-[#010C26] px-6 py-7 text-center text-white">
        <div className="mx-auto mb-3 inline-flex items-center justify-center bg-transparent">
          <img
            src={IMAGES.logo}
            alt="HD Computer"
            className="h-16 w-auto object-contain drop-shadow-[0_0_8px_rgba(255,255,255,0.85)]"
          />
        </div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#F5B922]">
          {badgeText}
        </p>
        <h2 className="mt-1 text-xl font-black tracking-tight text-white">{title}</h2>
        <p className="mt-1.5 text-xs text-slate-200/90">{subtitle}</p>
      </div>

      <div className="p-6">
        {errorMsg && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
            {errorMsg.includes('Consola Firebase') && (
              <a
                href={FIREBASE_AUTH_PROVIDERS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#87631B] underline underline-offset-2 hover:text-[#041838]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Activar E-mail/Palavra-passe no Firebase Console
              </a>
            )}
          </div>
        )}

        {noticeMsg && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{noticeMsg}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={signingIn}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-b from-[#0A3882] to-[#041838] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
        >
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#F5B922] text-[11px] font-black text-[#041838]">
            G
          </span>
          <span>{signingIn ? 'A autenticar...' : 'Continuar com Google'}</span>
        </button>

        <details className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <summary className="cursor-pointer select-none text-center text-xs font-semibold text-slate-600 hover:text-[#041838]">
            Ou entrar com e-mail e palavra-passe
          </summary>

          <form onSubmit={handleEmailSignIn} autoComplete="off" className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#041838]">
                E-mail institucional
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={emailPlaceholder}
                  autoComplete="off"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-[#041838] focus:border-[#0A2F6E] focus:outline-none focus:ring-2 focus:ring-[#0A2F6E]/15"
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-bold text-[#041838]">Palavra-passe</label>
                <button
                  type="button"
                  disabled={resetting}
                  onClick={handlePasswordReset}
                  className="text-[11px] font-semibold text-[#0A2F6E] hover:underline disabled:opacity-50 cursor-pointer"
                >
                  {resetting ? 'A enviar...' : 'Esqueci a palavra-passe'}
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-10 text-sm text-[#041838] focus:border-[#0A2F6E] focus:outline-none focus:ring-2 focus:ring-[#0A2F6E]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#041838] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-[#041838] shadow-xs transition hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
            >
              {signingIn ? 'A autenticar...' : 'Entrar com E-mail'}
            </button>
          </form>
        </details>

        {helperNote && (
          <p className="mt-4 rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
            {helperNote}
          </p>
        )}

        {currentUrl && (
          <div className="mt-4 text-center">
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#0A2F6E]"
            >
              <ExternalLink className="h-3 w-3" />
              <span>Abrir este painel num novo separador</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
