import type { AppLanguageCode } from './clientAccountService';

export interface MultiLangText {
  pt: string;
  en: string;
  fr: string;
  sw: string;
  ar: string;
}

export const USER_TRANSLATIONS_UPDATED_EVENT = 'hdc-user-translations-updated';
const STORAGE_KEY = 'hdc_user_i18n_v1';

const ALL_LANGS: AppLanguageCode[] = ['pt', 'en', 'fr', 'sw', 'ar'];

type LookupTable = Record<string, MultiLangText>;

let memoryTable: LookupTable | null = null;

function loadTable(): LookupTable {
  if (memoryTable) return memoryTable;
  if (typeof window === 'undefined') {
    memoryTable = {};
    return memoryTable;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        memoryTable = parsed as LookupTable;
        return memoryTable;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  memoryTable = {};
  return memoryTable;
}

function saveTable(table: LookupTable): void {
  memoryTable = table;
  if (typeof window === 'undefined') return;
  try {
    // Keep cache compact (max ~800 unique user entries)
    const keys = Object.keys(table);
    const trimmed: LookupTable =
      keys.length > 800
        ? Object.fromEntries(keys.slice(keys.length - 800).map((k) => [k, table[k]]))
        : table;
    memoryTable = trimmed;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    window.dispatchEvent(new CustomEvent(USER_TRANSLATIONS_UPDATED_EVENT));
  } catch {
    // Ignore quota errors
  }
}

function normalizeMultiLang(
  raw: Partial<Record<AppLanguageCode, unknown>> | undefined,
  fallback: string
): MultiLangText {
  return {
    pt: typeof raw?.pt === 'string' && raw.pt.trim() ? raw.pt.trim() : fallback,
    en: typeof raw?.en === 'string' && raw.en.trim() ? raw.en.trim() : fallback,
    fr: typeof raw?.fr === 'string' && raw.fr.trim() ? raw.fr.trim() : fallback,
    sw: typeof raw?.sw === 'string' && raw.sw.trim() ? raw.sw.trim() : fallback,
    ar: typeof raw?.ar === 'string' && raw.ar.trim() ? raw.ar.trim() : fallback,
  };
}

/**
 * Registers pre-translated 5-language entries (e.g., from Firestore documents or freshly saved forms)
 * so switching language instantaneously displays them across the entire system.
 */
export function registerMultiLangEntries(
  entries: Array<MultiLangText | undefined>,
  extraSourceKeys?: string[]
): void {
  const table = { ...loadTable() };
  let changed = false;
  entries.forEach((entry, idx) => {
    if (!entry) return;
    const rawKey = extraSourceKeys?.[idx]?.trim();
    const keys = [...ALL_LANGS.map((l) => entry[l]?.trim()), rawKey];
    for (const key of keys) {
      if (!key || key.length < 2) continue;
      if (!table[key]) {
        table[key] = entry;
        changed = true;
      }
    }
  });
  if (changed) {
    saveTable(table);
  }
}

/**
 * Looks up a user-entered string in the locally cached 5-language registry.
 */
export function lookupUserTranslation(text: string, targetLang: AppLanguageCode): string | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const table = loadTable();
  const entry = table[trimmed] ?? table[trimmed.replace(/\s+/g, ' ')];
  if (!entry) return null;
  const translated = entry[targetLang];
  return translated && translated.trim() ? translated : null;
}

/**
 * Returns the localized text for a specific user-entered record field.
 */
export function getLocalizedMultiLang(
  entry: Partial<MultiLangText> | undefined,
  lang: AppLanguageCode,
  fallback: string
): string {
  const val = entry?.[lang];
  if (typeof val === 'string' && val.trim()) return val.trim();
  return fallback;
}

/**
 * Automatically translates user-entered text fields into ALL 5 African languages
 * (pt, en, fr, sw, ar) in a single server call, persists them locally, and never
 * throws/blocks saving if offline or temporarily rate-limited.
 */
export async function autoTranslateFields<K extends string>(
  fields: Record<K, string>
): Promise<Record<K, MultiLangText>> {
  const entries = Object.entries(fields) as Array<[K, string]>;
  const table = loadTable();
  const nonEmpty: Record<string, string> = {};
  const fallbackResult = {} as Record<K, MultiLangText>;

  for (const [key, value] of entries) {
    const clean = String(value ?? '').trim();
    const existing = clean ? (table[clean] ?? table[clean.replace(/\s+/g, ' ')]) : undefined;
    if (existing) {
      fallbackResult[key] = existing;
    } else {
      fallbackResult[key] = normalizeMultiLang(undefined, clean);
      if (clean.length >= 2) {
        nonEmpty[key] = clean.slice(0, 1200);
      }
    }
  }

  if (Object.keys(nonEmpty).length === 0) {
    return fallbackResult;
  }

  try {
    const res = await fetch('/api/i18n/translate-entry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: nonEmpty }),
    });
    if (!res.ok) {
      return fallbackResult;
    }
    const data = (await res.json()) as {
      translations?: Record<string, Partial<Record<AppLanguageCode, string>>>;
    };
    if (!data.translations || typeof data.translations !== 'object') {
      return fallbackResult;
    }

    const toRegister: MultiLangText[] = [];
    const extraKeys: string[] = [];
    for (const [key, value] of entries) {
      if (!(key in nonEmpty)) continue;
      const clean = String(value ?? '').trim();
      const tr = data.translations[key];
      const normalized = normalizeMultiLang(tr, clean);
      fallbackResult[key] = normalized;
      if (clean.length >= 2) {
        toRegister.push(normalized);
        extraKeys.push(clean);
      }
    }
    registerMultiLangEntries(toRegister, extraKeys);
    return fallbackResult;
  } catch {
    return fallbackResult;
  }
}

/**
 * Convenience helper to auto-translate user-entered strings in the background
 * (e.g., on form submission, tracking load, or note save) without blocking the UI.
 */
export function autoTranslateInBackground(fields: Record<string, string>): void {
  void autoTranslateFields(fields);
}
