import type { AppLanguageCode } from '../../lib/clientAccountService';
import { AR_DICT } from './ar';
import { getDataTranslations } from './data';
import { EN_DICT } from './en';
import { FR_DICT } from './fr';
import { SW_DICT } from './sw';

export type OfflineLang = Exclude<AppLanguageCode, 'pt'>;

const MERGED_DICTS: Record<OfflineLang, Record<string, string>> = {
  en: { ...EN_DICT, ...getDataTranslations('en') },
  fr: { ...FR_DICT, ...getDataTranslations('fr') },
  sw: { ...SW_DICT, ...getDataTranslations('sw') },
  ar: { ...AR_DICT, ...getDataTranslations('ar') },
};

// Dynamic offline pattern rules for templated counters, labels, and badges
const PATTERN_RULES: Record<
  OfflineLang,
  Array<[RegExp, (...args: string[]) => string]>
> = {
  en: [
    [/^Passo\s+(\d+)$/i, (_, n) => `Step ${n}`],
    [/^(\d+)\s+sel\.$/i, (_, n) => `${n} sel.`],
    [/^(\d+)\s+artigos?$/i, (_, n) => `${n} ${n === '1' ? 'item' : 'items'}`],
    [/^(\d+)\s+itens?$/i, (_, n) => `${n} ${n === '1' ? 'item' : 'items'}`],
    [/^(\d+)\s+produtos?$/i, (_, n) => `${n} ${n === '1' ? 'product' : 'products'}`],
    [/^(\d+)\s+avaliações?$/i, (_, n) => `${n} ${n === '1' ? 'review' : 'reviews'}`],
    [/^(\d+)\s+mês(es)?$/i, (_, n) => `${n} ${n === '1' ? 'month' : 'months'}`],
    [/^(\d+)\s+anos?$/i, (_, n) => `${n} ${n === '1' ? 'year' : 'years'}`],
    [/^Bem-vindo,\s*(.+)$/i, (_, name) => `Welcome, ${name}`],
    [/^Abrir pedido de orçamento \((\d+) itens\)$/i, (_, n) => `Open quote request (${n} items)`],
    [/^Abrir demonstração do projeto (.+)$/i, (_, name) => `Open demo for project ${name}`],
    [/^Nenhum resultado para “(.+)”\.$/i, (_, q) => `No results for “${q}”.`],
    [/^Conta (.+) activa$/i, (_, t) => `Active ${t} account`],
    [/^(\d+)\s+Áreas$/i, (_, n) => `${n} Areas`],
  ],
  fr: [
    [/^Passo\s+(\d+)$/i, (_, n) => `Étape ${n}`],
    [/^(\d+)\s+sel\.$/i, (_, n) => `${n} sél.`],
    [/^(\d+)\s+artigos?$/i, (_, n) => `${n} ${n === '1' ? 'article' : 'articles'}`],
    [/^(\d+)\s+itens?$/i, (_, n) => `${n} ${n === '1' ? 'élément' : 'éléments'}`],
    [/^(\d+)\s+produtos?$/i, (_, n) => `${n} ${n === '1' ? 'produit' : 'produits'}`],
    [/^(\d+)\s+avaliações?$/i, (_, n) => `${n} avis`],
    [/^(\d+)\s+mês(es)?$/i, (_, n) => `${n} mois`],
    [/^(\d+)\s+anos?$/i, (_, n) => `${n} ${n === '1' ? 'an' : 'ans'}`],
    [/^Bem-vindo,\s*(.+)$/i, (_, name) => `Bienvenue, ${name}`],
    [/^Abrir pedido de orçamento \((\d+) itens\)$/i, (_, n) => `Ouvrir le devis (${n} éléments)`],
    [/^Abrir demonstração do projeto (.+)$/i, (_, name) => `Ouvrir la démo du projet ${name}`],
    [/^Nenhum resultado para “(.+)”\.$/i, (_, q) => `Aucun résultat pour « ${q} ».`],
    [/^Conta (.+) activa$/i, (_, t) => `Compte ${t} actif`],
    [/^(\d+)\s+Áreas$/i, (_, n) => `${n} Domaines`],
  ],
  sw: [
    [/^Passo\s+(\d+)$/i, (_, n) => `Hatua ${n}`],
    [/^(\d+)\s+sel\.$/i, (_, n) => `${n} chag.`],
    [/^(\d+)\s+artigos?$/i, (_, n) => `Bidhaa ${n}`],
    [/^(\d+)\s+itens?$/i, (_, n) => `Vipengee ${n}`],
    [/^(\d+)\s+produtos?$/i, (_, n) => `Bidhaa ${n}`],
    [/^(\d+)\s+avaliações?$/i, (_, n) => `Tathmini ${n}`],
    [/^(\d+)\s+mês(es)?$/i, (_, n) => `Miezi ${n}`],
    [/^(\d+)\s+anos?$/i, (_, n) => `Miaka ${n}`],
    [/^Bem-vindo,\s*(.+)$/i, (_, name) => `Karibu, ${name}`],
    [/^Abrir pedido de orçamento \((\d+) itens\)$/i, (_, n) => `Fungua ombi la nukuu (${n} vipengee)`],
    [/^Abrir demonstração do projeto (.+)$/i, (_, name) => `Fungua onyesho la mradi ${name}`],
    [/^Nenhum resultado para “(.+)”\.$/i, (_, q) => `Hakuna matokeo ya “${q}”.`],
    [/^Conta (.+) activa$/i, (_, t) => `Akaunti ya ${t} ipo hai`],
    [/^(\d+)\s+Áreas$/i, (_, n) => `Maeneo ${n}`],
  ],
  ar: [
    [/^Passo\s+(\d+)$/i, (_, n) => `الخطوة ${n}`],
    [/^(\d+)\s+sel\.$/i, (_, n) => `${n} مختار`],
    [/^(\d+)\s+artigos?$/i, (_, n) => `${n} منتجات`],
    [/^(\d+)\s+itens?$/i, (_, n) => `${n} عناصر`],
    [/^(\d+)\s+produtos?$/i, (_, n) => `${n} منتجات`],
    [/^(\d+)\s+avaliações?$/i, (_, n) => `${n} تقييمات`],
    [/^(\d+)\s+mês(es)?$/i, (_, n) => `${n} أشهر`],
    [/^(\d+)\s+anos?$/i, (_, n) => `${n} سنوات`],
    [/^Bem-vindo,\s*(.+)$/i, (_, name) => `مرحباً، ${name}`],
    [/^Abrir pedido de orçamento \((\d+) itens\)$/i, (_, n) => `فتح طلب عرض السعر (${n} عناصر)`],
    [/^Abrir demonstração do projeto (.+)$/i, (_, name) => `فتح عرض مشروع ${name}`],
    [/^Nenhum resultado para “(.+)”\.$/i, (_, q) => `لا توجد نتائج لـ «${q}».`],
    [/^Conta (.+) activa$/i, (_, t) => `حساب ${t} نشط`],
    [/^(\d+)\s+Áreas$/i, (_, n) => `${n} مجالات`],
  ],
};

/**
 * Pure offline translation lookup — zero network requests, zero AI latency.
 * Falls back cleanly to segment/punctuation-aware matching or original Portuguese text.
 */
export function translateOffline(raw: string, lang: OfflineLang): string {
  const dict = MERGED_DICTS[lang];
  const trimmed = raw.trim();
  if (!trimmed) return raw;

  // 1. Exact lookup
  const exact = dict[trimmed];
  if (exact) return exact;

  // 2. Normalized whitespace lookup
  const norm = trimmed.replace(/\s+/g, ' ');
  if (dict[norm]) return dict[norm];

  // 3. Pattern rules for counters / templated UI text
  const rules = PATTERN_RULES[lang];
  for (const [regex, replacer] of rules) {
    if (regex.test(norm)) {
      return norm.replace(regex, replacer);
    }
  }

  // 4. Multi-part "A · B" segment translation (e.g., "SIGEP · Web", "Novo · Em stock")
  if (norm.includes(' · ')) {
    const parts = norm.split(' · ');
    const translatedParts = parts.map((p) => {
      const t = p.trim();
      return dict[t] ?? translateSimpleSuffix(t, dict, lang) ?? t;
    });
    if (translatedParts.some((tp, i) => tp !== parts[i].trim())) {
      return translatedParts.join(' · ');
    }
  }

  // 5. Trailing punctuation stripping (:, *, !)
  const suffixTranslated = translateSimpleSuffix(norm, dict, lang);
  if (suffixTranslated) return suffixTranslated;

  return raw;
}

function translateSimpleSuffix(
  text: string,
  dict: Record<string, string>,
  lang: OfflineLang
): string | null {
  const match = text.match(/^(.+?)(\s*[:*!?.]+)$/);
  if (!match) return null;
  const [, base, suffix] = match;
  const baseTr = dict[base.trim()];
  if (baseTr) {
    return `${baseTr}${suffix}`;
  }
  const rules = PATTERN_RULES[lang];
  for (const [regex, replacer] of rules) {
    if (regex.test(base.trim())) {
      return `${base.trim().replace(regex, replacer)}${suffix}`;
    }
  }
  return null;
}
