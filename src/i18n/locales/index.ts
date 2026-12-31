import type { AppLanguageCode } from '../../lib/clientAccountService';
import { AR_DICT } from './ar';
import { getDataTranslations } from './data';
import { EN_DICT } from './en';
import { FR_DICT } from './fr';
import { getFullBundleTranslations } from './fullBundle';
import { SW_DICT } from './sw';

export type OfflineLang = Exclude<AppLanguageCode, 'pt'>;

export const INTL_LOCALES: Record<AppLanguageCode, string> = {
  pt: 'pt-PT',
  en: 'en-GB',
  fr: 'fr-FR',
  sw: 'sw-KE',
  ar: 'ar-EG',
};

export function getIntlLocale(lang: AppLanguageCode): string {
  return INTL_LOCALES[lang] ?? 'pt-PT';
}

const MERGED_DICTS: Record<OfflineLang, Record<string, string>> = {
  en: { ...getFullBundleTranslations('en'), ...getDataTranslations('en'), ...EN_DICT },
  fr: { ...getFullBundleTranslations('fr'), ...getDataTranslations('fr'), ...FR_DICT },
  sw: { ...getFullBundleTranslations('sw'), ...getDataTranslations('sw'), ...SW_DICT },
  ar: { ...getFullBundleTranslations('ar'), ...getDataTranslations('ar'), ...AR_DICT },
};

// Dynamic offline pattern rules for templated counters, labels, placeholders, and badges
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
    [/^(\d+)\s+Áreas$/i, (_, n) => `${n} Areas`],
    [/^Bem-vindo,\s*(.+)$/i, (_, name) => `Welcome, ${name}`],
    [/^Abrir pedido de orçamento \((\d+) itens\)$/i, (_, n) => `Open quote request (${n} items)`],
    [/^Abrir demonstração do projeto (.+)$/i, (_, name) => `Open demo for project ${name}`],
    [/^Visualizar detalhes de (.+)$/i, (_, name) => `View details for ${name}`],
    [/^Avaliar com (\d+) estrelas?$/i, (_, n) => `Rate ${n} ${n === '1' ? 'star' : 'stars'}`],
    [/^Diminuir quantidade de (.+)$/i, (_, name) => `Decrease quantity of ${name}`],
    [/^Aumentar quantidade de (.+)$/i, (_, name) => `Increase quantity of ${name}`],
    [/^Nenhum resultado para [“"](.+)[”"]\.$/i, (_, q) => `No results for “${q}”.`],
    [/^Conta (.+) activa$/i, (_, t) => `Active ${t} account`],
    [/^Férias & Dispensas \((\d+)\)$/i, (_, n) => `Leave & Time Off (${n})`],
    [/^Serviços Informáticos \((\d+)\)$/i, (_, n) => `IT Services (${n})`],
    [/^Pesquisar em (.+?)\.\.\.$/i, (_, cat) => `Search in ${translateOffline(cat, 'en')}...`],
    [/^Pesquisar produtos em (.+)$/i, (_, cat) => `Search products in ${translateOffline(cat, 'en')}`],
    [/^Departamento:\s*(.+)$/i, (_, d) => `Department: ${translateOffline(d, 'en')}`],
    [/^Horário:\s*(.+)$/i, (_, h) => `Schedule: ${translateOffline(h, 'en')}`],
    [/^Téc\.:\s*(.+)$/i, (_, name) => `Tech: ${name}`],
    [/^Técnico:\s*(.+)$/i, (_, name) => `Technician: ${name}`],
    [/^Orçamento:\s*(.+)$/i, (_, val) => `Quote: ${val}`],
    [/^Pagamento:\s*(.+)$/i, (_, val) => `Payment: ${translateOffline(val, 'en')}`],
    [/^Aprovação:\s*(.+)$/i, (_, val) => `Approval: ${translateOffline(val, 'en')}`],
    [/^Saída\s+(.+)$/i, (_, time) => `Clock out ${time}`],
    [/^Data preferencial:\s*(.+)$/i, (_, d) => `Preferred date: ${d}`],
    [/^Reunião:\s*(.+)$/i, (_, d) => `Meeting: ${d}`],
    [/^Última actualização:\s*(.+)$/i, (_, d) => `Last updated: ${d}`],
    [/^Estado ilustrativo:\s*(.+)$/i, (_, s) => `Sample status: ${translateOffline(s, 'en')}`],
    [/^Conta:\s*(.+)$/i, (_, acc) => `Account: ${acc}`],
    [/^Enviámos um e-mail de redefinição de palavra-passe para (.+?)\. Verifique também a pasta de spam\.$/i, (_, em) => `We sent a password reset email to ${em}. Please check your spam folder as well.`],
    [/^Link de verificação enviado para (.+?)\. Depois de confirmar, termine sessão e volte a entrar\.$/i, (_, em) => `Verification link sent to ${em}. Once confirmed, sign out and sign back in.`],
    [/^Link de verificação reenviado para (.+?)\. Confirme e volte a iniciar sessão\.$/i, (_, em) => `Verification link resent to ${em}. Please confirm and sign back in.`],
    [/^Erro ao comunicar com a IA de vendas \(HTTP (\d+)\)\.$/i, (_, code) => `Error communicating with Sales AI (HTTP ${code}).`],
    [/^\(até (.+)\)$/i, (_, d) => `(until ${d})`],
    [/^"(.+)" publicado na loja por (.+) com tradução automática para as 5 línguas africanas!$/i, (_, p, price) => `"${p}" published in the store for ${price} with automatic translation into all 5 African languages!`],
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
    [/^(\d+)\s+Áreas$/i, (_, n) => `${n} Domaines`],
    [/^Bem-vindo,\s*(.+)$/i, (_, name) => `Bienvenue, ${name}`],
    [/^Abrir pedido de orçamento \((\d+) itens\)$/i, (_, n) => `Ouvrir le devis (${n} éléments)`],
    [/^Abrir demonstração do projeto (.+)$/i, (_, name) => `Ouvrir la démo du projet ${name}`],
    [/^Visualizar detalhes de (.+)$/i, (_, name) => `Voir les détails de ${name}`],
    [/^Avaliar com (\d+) estrelas?$/i, (_, n) => `Noter ${n} ${n === '1' ? 'étoile' : 'étoiles'}`],
    [/^Diminuir quantidade de (.+)$/i, (_, name) => `Diminuer la quantité de ${name}`],
    [/^Aumentar quantidade de (.+)$/i, (_, name) => `Augmenter la quantité de ${name}`],
    [/^Nenhum resultado para [“"](.+)[”"]\.$/i, (_, q) => `Aucun résultat pour « ${q} ».`],
    [/^Conta (.+) activa$/i, (_, t) => `Compte ${t} actif`],
    [/^Férias & Dispensas \((\d+)\)$/i, (_, n) => `Congés & Absences (${n})`],
    [/^Serviços Informáticos \((\d+)\)$/i, (_, n) => `Services Informatiques (${n})`],
    [/^Pesquisar em (.+?)\.\.\.$/i, (_, cat) => `Rechercher dans ${translateOffline(cat, 'fr')}...`],
    [/^Pesquisar produtos em (.+)$/i, (_, cat) => `Rechercher des produits dans ${translateOffline(cat, 'fr')}`],
    [/^Departamento:\s*(.+)$/i, (_, d) => `Département : ${translateOffline(d, 'fr')}`],
    [/^Horário:\s*(.+)$/i, (_, h) => `Horaire : ${translateOffline(h, 'fr')}`],
    [/^Téc\.:\s*(.+)$/i, (_, name) => `Tech : ${name}`],
    [/^Técnico:\s*(.+)$/i, (_, name) => `Technicien : ${name}`],
    [/^Orçamento:\s*(.+)$/i, (_, val) => `Devis : ${val}`],
    [/^Pagamento:\s*(.+)$/i, (_, val) => `Paiement : ${translateOffline(val, 'fr')}`],
    [/^Aprovação:\s*(.+)$/i, (_, val) => `Approbation : ${translateOffline(val, 'fr')}`],
    [/^Saída\s+(.+)$/i, (_, time) => `Sortie ${time}`],
    [/^Data preferencial:\s*(.+)$/i, (_, d) => `Date souhaitée : ${d}`],
    [/^Reunião:\s*(.+)$/i, (_, d) => `Réunion : ${d}`],
    [/^Última actualização:\s*(.+)$/i, (_, d) => `Dernière mise à jour : ${d}`],
    [/^Estado ilustrativo:\s*(.+)$/i, (_, s) => `Statut exemple : ${translateOffline(s, 'fr')}`],
    [/^Conta:\s*(.+)$/i, (_, acc) => `Compte : ${acc}`],
    [/^Enviámos um e-mail de redefinição de palavra-passe para (.+?)\. Verifique também a pasta de spam\.$/i, (_, em) => `Nous avons envoyé un e-mail de réinitialisation à ${em}. Vérifiez aussi le dossier spam.`],
    [/^Link de verificação enviado para (.+?)\. Depois de confirmar, termine sessão e volte a entrar\.$/i, (_, em) => `Lien de vérification envoyé à ${em}. Après confirmation, déconnectez-vous puis reconnectez-vous.`],
    [/^Link de verificação reenviado para (.+?)\. Confirme e volte a iniciar sessão\.$/i, (_, em) => `Lien de vérification renvoyé à ${em}. Veuillez confirmer et vous reconnecter.`],
    [/^Erro ao comunicar com a IA de vendas \(HTTP (\d+)\)\.$/i, (_, code) => `Erreur de communication avec l’IA commerciale (HTTP ${code}).`],
    [/^\(até (.+)\)$/i, (_, d) => `(jusqu’au ${d})`],
    [/^"(.+)" publicado na loja por (.+) com tradução automática para as 5 línguas africanas!$/i, (_, p, price) => `« ${p} » publié dans la boutique pour ${price} avec traduction automatique vers les 5 langues africaines !`],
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
    [/^(\d+)\s+Áreas$/i, (_, n) => `Maeneo ${n}`],
    [/^Bem-vindo,\s*(.+)$/i, (_, name) => `Karibu, ${name}`],
    [/^Abrir pedido de orçamento \((\d+) itens\)$/i, (_, n) => `Fungua ombi la nukuu (${n} vipengee)`],
    [/^Abrir demonstração do projeto (.+)$/i, (_, name) => `Fungua onyesho la mradi ${name}`],
    [/^Visualizar detalhes de (.+)$/i, (_, name) => `Tazama maelezo ya ${name}`],
    [/^Avaliar com (\d+) estrelas?$/i, (_, n) => `Kadiria nyota ${n}`],
    [/^Diminuir quantidade de (.+)$/i, (_, name) => `Punguza idadi ya ${name}`],
    [/^Aumentar quantidade de (.+)$/i, (_, name) => `Ongeza idadi ya ${name}`],
    [/^Nenhum resultado para [“"](.+)[”"]\.$/i, (_, q) => `Hakuna matokeo ya “${q}”.`],
    [/^Conta (.+) activa$/i, (_, t) => `Akaunti ya ${t} ipo hai`],
    [/^Férias & Dispensas \((\d+)\)$/i, (_, n) => `Likizo na Ruhusa (${n})`],
    [/^Serviços Informáticos \((\d+)\)$/i, (_, n) => `Huduma za TEHAMA (${n})`],
    [/^Pesquisar em (.+?)\.\.\.$/i, (_, cat) => `Tafuta katika ${translateOffline(cat, 'sw')}...`],
    [/^Pesquisar produtos em (.+)$/i, (_, cat) => `Tafuta bidhaa katika ${translateOffline(cat, 'sw')}`],
    [/^Departamento:\s*(.+)$/i, (_, d) => `Idara: ${translateOffline(d, 'sw')}`],
    [/^Horário:\s*(.+)$/i, (_, h) => `Ratiba: ${translateOffline(h, 'sw')}`],
    [/^Téc\.:\s*(.+)$/i, (_, name) => `Fundi: ${name}`],
    [/^Técnico:\s*(.+)$/i, (_, name) => `Fundi: ${name}`],
    [/^Orçamento:\s*(.+)$/i, (_, val) => `Nukuu: ${val}`],
    [/^Pagamento:\s*(.+)$/i, (_, val) => `Malipo: ${translateOffline(val, 'sw')}`],
    [/^Aprovação:\s*(.+)$/i, (_, val) => `Idhini: ${translateOffline(val, 'sw')}`],
    [/^Saída\s+(.+)$/i, (_, time) => `Toka ${time}`],
    [/^Data preferencial:\s*(.+)$/i, (_, d) => `Tarehe inayopendekezwa: ${d}`],
    [/^Reunião:\s*(.+)$/i, (_, d) => `Mkutano: ${d}`],
    [/^Última actualização:\s*(.+)$/i, (_, d) => `Sasisho la mwisho: ${d}`],
    [/^Estado ilustrativo:\s*(.+)$/i, (_, s) => `Hali ya mfano: ${translateOffline(s, 'sw')}`],
    [/^Conta:\s*(.+)$/i, (_, acc) => `Akaunti: ${acc}`],
    [/^Enviámos um e-mail de redefinição de palavra-passe para (.+?)\. Verifique também a pasta de spam\.$/i, (_, em) => `Tumetuma barua pepe ya kuweka upya nenosiri kwa ${em}. Angalia pia folda ya spam.`],
    [/^Link de verificação enviado para (.+?)\. Depois de confirmar, termine sessão e volte a entrar\.$/i, (_, em) => `Kiungo cha uthibitisho kimetumwa kwa ${em}. Baada ya kuthibitisha, toka na uingie tena.`],
    [/^Link de verificação reenviado para (.+?)\. Confirme e volte a iniciar sessão\.$/i, (_, em) => `Kiungo cha uthibitisho kimetumwa tena kwa ${em}. Tafadhali thibitisha na uingie tena.`],
    [/^Erro ao comunicar com a IA de vendas \(HTTP (\d+)\)\.$/i, (_, code) => `Hitilafu ya kuwasiliana na AI ya mauzo (HTTP ${code}).`],
    [/^\(até (.+)\)$/i, (_, d) => `(hadi ${d})`],
    [/^"(.+)" publicado na loja por (.+) com tradução automática para as 5 línguas africanas!$/i, (_, p, price) => `"${p}" imechapishwa dukani kwa ${price} ikiwa na tafsiri otomatiki kwa lugha zote 5 za Kiafrika!`],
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
    [/^(\d+)\s+Áreas$/i, (_, n) => `${n} مجالات`],
    [/^Bem-vindo,\s*(.+)$/i, (_, name) => `مرحباً، ${name}`],
    [/^Abrir pedido de orçamento \((\d+) itens\)$/i, (_, n) => `فتح طلب عرض السعر (${n} عناصر)`],
    [/^Abrir demonstração do projeto (.+)$/i, (_, name) => `فتح عرض مشروع ${name}`],
    [/^Visualizar detalhes de (.+)$/i, (_, name) => `عرض تفاصيل ${name}`],
    [/^Avaliar com (\d+) estrelas?$/i, (_, n) => `تقييم بـ ${n} نجوم`],
    [/^Diminuir quantidade de (.+)$/i, (_, name) => `تقليل كمية ${name}`],
    [/^Aumentar quantidade de (.+)$/i, (_, name) => `زيادة كمية ${name}`],
    [/^Nenhum resultado para [“"](.+)[”"]\.$/i, (_, q) => `لا توجد نتائج لـ «${q}».`],
    [/^Conta (.+) activa$/i, (_, t) => `حساب ${t} نشط`],
    [/^Férias & Dispensas \((\d+)\)$/i, (_, n) => `الإجازات والأذونات (${n})`],
    [/^Serviços Informáticos \((\d+)\)$/i, (_, n) => `الخدمات التقنية (${n})`],
    [/^Pesquisar em (.+?)\.\.\.$/i, (_, cat) => `ابحث في ${translateOffline(cat, 'ar')}...`],
    [/^Pesquisar produtos em (.+)$/i, (_, cat) => `ابحث عن منتجات في ${translateOffline(cat, 'ar')}`],
    [/^Departamento:\s*(.+)$/i, (_, d) => `القسم: ${translateOffline(d, 'ar')}`],
    [/^Horário:\s*(.+)$/i, (_, h) => `الدوام: ${translateOffline(h, 'ar')}`],
    [/^Téc\.:\s*(.+)$/i, (_, name) => `الفني: ${name}`],
    [/^Técnico:\s*(.+)$/i, (_, name) => `الفني: ${name}`],
    [/^Orçamento:\s*(.+)$/i, (_, val) => `عرض السعر: ${val}`],
    [/^Pagamento:\s*(.+)$/i, (_, val) => `الدفع: ${translateOffline(val, 'ar')}`],
    [/^Aprovação:\s*(.+)$/i, (_, val) => `الموافقة: ${translateOffline(val, 'ar')}`],
    [/^Saída\s+(.+)$/i, (_, time) => `خروج ${time}`],
    [/^Data preferencial:\s*(.+)$/i, (_, d) => `التاريخ المفضل: ${d}`],
    [/^Reunião:\s*(.+)$/i, (_, d) => `الاجتماع: ${d}`],
    [/^Última actualização:\s*(.+)$/i, (_, d) => `آخر تحديث: ${d}`],
    [/^Estado ilustrativo:\s*(.+)$/i, (_, s) => `حالة توضيحية: ${translateOffline(s, 'ar')}`],
    [/^Conta:\s*(.+)$/i, (_, acc) => `الحساب: ${acc}`],
    [/^Enviámos um e-mail de redefinição de palavra-passe para (.+?)\. Verifique também a pasta de spam\.$/i, (_, em) => `أرسلنا رسالة إعادة تعيين كلمة المرور إلى ${em}. يرجى التحقق من مجلد الرسائل غير المرغوب فيها أيضاً.`],
    [/^Link de verificação enviado para (.+?)\. Depois de confirmar, termine sessão e volte a entrar\.$/i, (_, em) => `تم إرسال رابط التحقق إلى ${em}. بعد التأكيد، سجل الخروج ثم أعد الدخول.`],
    [/^Link de verificação reenviado para (.+?)\. Confirme e volte a iniciar sessão\.$/i, (_, em) => `تمت إعادة إرسال رابط التحقق إلى ${em}. يرجى التأكيد وإعادة تسجيل الدخول.`],
    [/^Erro ao comunicar com a IA de vendas \(HTTP (\d+)\)\.$/i, (_, code) => `خطأ في الاتصال بذكاء المبيعات الاصطناعي (HTTP ${code}).`],
    [/^\(até (.+)\)$/i, (_, d) => `(حتى ${d})`],
    [/^"(.+)" publicado na loja por (.+) com tradução automática para as 5 línguas africanas!$/i, (_, p, price) => `تم نشر "${p}" في المتجر بسعر ${price} مع ترجمة تلقائية إلى اللغات الأفريقية الخمس!`],
  ],
};

function lookupDictOrRule(text: string, dict: Record<string, string>, lang: OfflineLang): string | null {
  const exact = dict[text];
  if (exact) return exact;

  const rules = PATTERN_RULES[lang];
  for (const [regex, replacer] of rules) {
    if (regex.test(text)) {
      return text.replace(regex, replacer);
    }
  }
  return null;
}

/**
 * Pure offline translation lookup — zero network requests, zero AI latency.
 * Handles exact keys, whitespace normalization, templated rules, multi-segment separators, and punctuation.
 */
export function translateOffline(raw: string, lang: OfflineLang): string {
  const dict = MERGED_DICTS[lang];
  const trimmed = raw.trim();
  if (!trimmed) return raw;

  // 1. Exact or pattern match
  const direct = lookupDictOrRule(trimmed, dict, lang);
  if (direct) return direct;

  // 2. Normalized whitespace match
  const norm = trimmed.replace(/\s+/g, ' ');
  if (norm !== trimmed) {
    const normHit = lookupDictOrRule(norm, dict, lang);
    if (normHit) return normHit;
  }

  // 3. Multi-part segment translation (" · ", " — ", " | ", " / ")
  for (const sep of [' · ', ' — ', ' | ', ' / '] as const) {
    if (norm.includes(sep)) {
      const parts = norm.split(sep);
      const translatedParts = parts.map((p) => {
        const clean = p.trim();
        return lookupDictOrRule(clean, dict, lang) ?? translateSimpleSuffix(clean, dict, lang) ?? clean;
      });
      if (translatedParts.some((tp, i) => tp !== parts[i].trim())) {
        return translatedParts.join(sep);
      }
    }
  }

  // 4. Parenthesized wrapper "(texto)" -> "(translated)"
  if (norm.startsWith('(') && norm.endsWith(')') && norm.length > 2) {
    const inner = norm.slice(1, -1).trim();
    const innerTr = lookupDictOrRule(inner, dict, lang);
    if (innerTr) return `(${innerTr})`;
  }

  // 5. Trailing punctuation stripping (:, *, !, ?, ., ...)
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
  const cleanBase = base.trim();
  const baseTr = lookupDictOrRule(cleanBase, dict, lang);
  if (baseTr) {
    return `${baseTr}${suffix}`;
  }
  return null;
}
