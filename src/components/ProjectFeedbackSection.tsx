import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  CheckCircle2,
  Loader2,
  MessageSquare,
  Send,
  Star,
  Trash2,
} from 'lucide-react';
import { ADMIN_BOOTSTRAP_EMAIL, auth } from '../lib/firebase';
import {
  deleteProjectFeedback,
  FEEDBACK_CATEGORIES,
  listProjectFeedbacks,
  submitProjectFeedback,
  type FeedbackCategory,
  type FeedbackProjectId,
  type ProjectFeedbackRecord,
} from '../lib/projectFeedbackService';
import { getLocalizedMultiLang } from '../lib/autoTranslateService';
import { useLanguage } from '../i18n/LanguageContext';
import { getIntlLocale } from '../i18n/locales';
import type { AppLanguageCode } from '../lib/clientAccountService';

interface ProjectFeedbackSectionProps {
  projectId: FeedbackProjectId;
  projectTitle: string;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Precisa melhorar',
  2: 'Fraco',
  3: 'Razoável',
  4: 'Bom',
  5: 'Excelente',
};

function formatDate(ms: number, lang: AppLanguageCode): string {
  try {
    return new Date(ms).toLocaleDateString(getIntlLocale(lang), {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export function ProjectFeedbackSection({
  projectId,
  projectTitle,
}: ProjectFeedbackSectionProps) {
  const { language } = useLanguage();
  const [feedbacks, setFeedbacks] = useState<ProjectFeedbackRecord[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<'Todas' | FeedbackCategory>('Todas');

  const [visitorName, setVisitorName] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [category, setCategory] = useState<FeedbackCategory>('Sugestão');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const [isAdminUser, setIsAdminUser] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      const email = user?.email?.toLowerCase() ?? '';
      setIsAdminUser(Boolean(user && user.emailVerified && email === ADMIN_BOOTSTRAP_EMAIL));
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingList(true);
    setLoadError(null);
    listProjectFeedbacks(projectId)
      .then((items) => {
        if (active) setFeedbacks(items);
      })
      .catch(() => {
        if (active) {
          setLoadError('Não foi possível carregar os comentários neste momento.');
        }
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });
    return () => {
      active = false;
    };
  }, [projectId]);

  const averageRating = useMemo(() => {
    if (feedbacks.length === 0) return 0;
    const sum = feedbacks.reduce((acc, f) => acc + f.rating, 0);
    return sum / feedbacks.length;
  }, [feedbacks]);

  const visibleFeedbacks = useMemo(() => {
    if (filterCategory === 'Todas') return feedbacks;
    return feedbacks.filter((f) => f.category === filterCategory);
  }, [feedbacks, filterCategory]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    if (visitorName.trim().length < 2) {
      setSubmitError('Por favor indique o seu nome (mínimo 2 caracteres).');
      return;
    }
    if (message.trim().length < 5) {
      setSubmitError('Escreva um comentário com pelo menos 5 caracteres.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitProjectFeedback({
        projectId,
        visitorName,
        rating,
        category,
        message,
      });
      setFeedbacks((prev) => [created, ...prev]);
      setVisitorName('');
      setMessage('');
      setRating(5);
      setCategory('Sugestão');
      setSubmitSuccess(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error && err.message && !err.message.startsWith('{')
          ? err.message
          : 'Não foi possível enviar o seu feedback. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (feedbackId: string) => {
    setDeletingId(feedbackId);
    try {
      await deleteProjectFeedback(feedbackId);
      setFeedbacks((prev) => prev.filter((f) => f.feedbackId !== feedbackId));
      setConfirmDeleteId(null);
    } catch {
      setLoadError('Não foi possível remover o comentário.');
    } finally {
      setDeletingId(null);
    }
  };

  const displayRating = hoverRating ?? rating;

  return (
    <div
      id="project-feedback"
      className="app-rgb-block overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-2 bg-[#0A1628] px-3 py-3 text-white sm:flex-row sm:items-center sm:px-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E7C980]">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            Avaliação e sugestões de visitantes
          </p>
          <h3 className="font-display mt-0.5 text-lg font-semibold text-white sm:text-xl">
            Feedback sobre o {projectTitle}
          </h3>
        </div>

        <div className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-1.5">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-4 w-4 ${
                  feedbacks.length > 0 && star <= Math.round(averageRating)
                    ? 'fill-[#E7C980] text-[#E7C980]'
                    : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>
          <span className="font-mono-num text-xs font-semibold text-white">
            {feedbacks.length > 0 ? `${averageRating.toFixed(1)} / 5` : 'Sem avaliações'} (
            {feedbacks.length})
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-3 lg:col-span-5"
        >
          <div>
            <p className="text-xs font-semibold text-[#0A1628]">Classificação geral</p>
            <div className="mt-1.5 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(null)}
                  onClick={() => setRating(star)}
                  aria-label={`Avaliar com ${star} estrelas`}
                  className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= displayRating
                        ? 'fill-[#C29A42] text-[#C29A42]'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-medium text-[#87631B]">
                {RATING_LABELS[displayRating]}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="feedback-visitor-name"
              className="block text-xs font-semibold text-[#0A1628]"
            >
              O seu nome
            </label>
            <input
              id="feedback-visitor-name"
              type="text"
              maxLength={80}
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              placeholder="Ex.: Carlos M."
              className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-[#0A1628]">Tipo de feedback</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {FEEDBACK_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    category === cat
                      ? 'border-[#0A1628] bg-[#0A1628] text-[#E7C980]'
                      : 'border-[#CBD5E1] bg-white text-slate-600 hover:border-[#C29A42]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="feedback-message"
                className="text-xs font-semibold text-[#0A1628]"
              >
                Comentário / sugestão
              </label>
              <span className="font-mono-num text-[11px] text-slate-500">
                {message.length}/1000
              </span>
            </div>
            <textarea
              id="feedback-message"
              rows={3}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Partilhe o que gostou, ideias de melhoria ou funcionalidades que gostaria de ver..."
              className="mt-1 w-full resize-y rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm text-[#0A1628] focus:border-[#C29A42] focus:outline-none"
            />
          </div>

          {submitError && (
            <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {submitError}
            </p>
          )}

          {submitSuccess && (
            <p className="flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              Obrigado! O seu feedback foi registado com sucesso.
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#C29A42] px-4 py-2 text-xs font-semibold text-[#060E1A] transition-colors hover:bg-[#D4B05C] disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                A enviar...
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Enviar feedback
              </>
            )}
          </button>
        </form>

        {/* Submitted feedback list */}
        <div className="space-y-2.5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-semibold text-[#0A1628]">
              Comentários recentes ({visibleFeedbacks.length})
            </h4>
            <div className="flex flex-wrap gap-1">
              {(['Todas', ...FEEDBACK_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={`rounded border px-2 py-0.5 text-[11px] font-medium cursor-pointer ${
                    filterCategory === cat
                      ? 'border-[#0A1628] bg-[#0A1628] text-white'
                      : 'border-[#E2E8F0] bg-[#F6F8FB] text-slate-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loadError && (
            <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {loadError}
            </p>
          )}

          {loadingList ? (
            <div className="flex items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] py-8 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[#C29A42]" aria-hidden="true" />
              A carregar feedback dos visitantes...
            </div>
          ) : visibleFeedbacks.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F6F8FB] py-8 text-center">
              <MessageSquare className="mx-auto h-7 w-7 text-slate-400" aria-hidden="true" />
              <p className="mt-2 text-xs font-medium text-[#0A1628]">
                Ainda não há feedback nesta categoria.
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Seja o primeiro visitante a partilhar a sua opinião sobre este projecto.
              </p>
            </div>
          ) : (
            <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {visibleFeedbacks.map((item) => (
                <article
                  key={item.feedbackId}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#0A1628]">
                          {item.visitorName}
                        </span>
                        <span className="text-[11px] font-semibold text-[#87631B]">
                          · {item.category}
                        </span>
                        <span className="text-[11px] text-slate-500" data-no-translate="true">
                          {formatDate(item.createdAtMs, language)}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-3.5 w-3.5 ${
                              star <= item.rating
                                ? 'fill-[#C29A42] text-[#C29A42]'
                                : 'text-slate-300'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </div>

                    {isAdminUser && (
                      <div className="flex items-center gap-1">
                        {confirmDeleteId === item.feedbackId ? (
                          <>
                            <button
                              type="button"
                              disabled={deletingId === item.feedbackId}
                              onClick={() => handleDelete(item.feedbackId)}
                              className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white cursor-pointer"
                            >
                              {deletingId === item.feedbackId ? 'A remover...' : 'Confirmar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded border border-[#CBD5E1] bg-white px-2 py-0.5 text-[11px] text-slate-600 cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.feedbackId)}
                            aria-label="Remover feedback"
                            className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <p
                    data-no-translate="true"
                    className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-700"
                  >
                    {getLocalizedMultiLang(item.translations, language, item.message)}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
