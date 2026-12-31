import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { AppLanguageCode } from '../lib/clientAccountService';
import {
  lookupUserTranslation,
  USER_TRANSLATIONS_UPDATED_EVENT,
} from '../lib/autoTranslateService';
import { translateOffline, type OfflineLang } from './locales';

export interface AfricanLanguageOption {
  code: AppLanguageCode;
  nativeLabel: string;
  shortLabel: string;
  region: string;
  dir: 'ltr' | 'rtl';
}

export const AFRICAN_LANGUAGES: AfricanLanguageOption[] = [
  { code: 'pt', nativeLabel: 'Português', shortLabel: 'PT', region: 'Moçambique / África Lusófona', dir: 'ltr' },
  { code: 'en', nativeLabel: 'English', shortLabel: 'EN', region: 'África Anglófona', dir: 'ltr' },
  { code: 'fr', nativeLabel: 'Français', shortLabel: 'FR', region: 'África Francófona', dir: 'ltr' },
  { code: 'sw', nativeLabel: 'Kiswahili', shortLabel: 'SW', region: 'África Oriental', dir: 'ltr' },
  { code: 'ar', nativeLabel: 'العربية', shortLabel: 'AR', region: 'Norte de África', dir: 'rtl' },
];

const STORAGE_LANG_KEY = 'hdc_app_language';
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'SVG', 'PATH', 'TEXTAREA']);
const ATTRS_TO_TRANSLATE = ['placeholder', 'title', 'aria-label'] as const;

function shouldSkipText(raw: string): boolean {
  const s = raw.trim();
  if (s.length < 2) return true;
  if (/^[\d\s.,:/+\-–—·•|()\[\]%$€£MT]+$/i.test(s)) return true;
  if (s.includes('@') && !s.includes(' ')) return true;
  if (/^https?:\/\//i.test(s)) return true;
  if (s === 'HD Computer' || s === 'SIGEP' || s === 'MOÇAMBOLA') return true;
  if (
    s === 'Português' ||
    s === 'English' ||
    s === 'Français' ||
    s === 'Kiswahili' ||
    s === 'العربية'
  ) {
    return true;
  }
  return false;
}

interface LanguageContextValue {
  language: AppLanguageCode;
  setLanguage: (lang: AppLanguageCode) => void;
  t: (ptText: string) => string;
  currentOption: AfricanLanguageOption;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'pt',
  setLanguage: () => undefined,
  t: (ptText) => ptText,
  currentOption: AFRICAN_LANGUAGES[0],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguageCode>(() => {
    if (typeof window === 'undefined') return 'pt';
    const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'pt' || saved === 'en' || saved === 'fr' || saved === 'sw' || saved === 'ar') {
      return saved;
    }
    return 'pt';
  });

  const originalTextMap = useRef<WeakMap<Text, string>>(new WeakMap());
  const originalAttrMap = useRef<WeakMap<Element, Partial<Record<string, string>>>>(new WeakMap());
  const applyingRef = useRef(false);
  const activeLangRef = useRef<AppLanguageCode>(language);

  useEffect(() => {
    activeLangRef.current = language;
  }, [language]);

  const restoreOriginals = useCallback(() => {
    const root = document.getElementById('root');
    if (!root) return;
    applyingRef.current = true;
    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const textNode = node as Text;
        const orig = originalTextMap.current.get(textNode);
        if (orig !== undefined && textNode.nodeValue !== orig) {
          textNode.nodeValue = orig;
        }
      }
      root.querySelectorAll('[placeholder],[title],[aria-label]').forEach((el) => {
        const saved = originalAttrMap.current.get(el);
        if (!saved) return;
        for (const attr of ATTRS_TO_TRANSLATE) {
          if (saved[attr] !== undefined && el.getAttribute(attr) !== saved[attr]) {
            el.setAttribute(attr, saved[attr]!);
          }
        }
      });
    } finally {
      applyingRef.current = false;
    }
  }, []);

  const applyOfflineTranslations = useCallback((targetLang: OfflineLang) => {
    const root = document.getElementById('root');
    if (!root) return;
    applyingRef.current = true;
    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(n) {
          const parent = n.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          if (SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
          if (parent.closest('[data-no-translate="true"]')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });

      let node: Node | null;
      while ((node = walker.nextNode())) {
        const textNode = node as Text;
        let orig = originalTextMap.current.get(textNode);
        if (orig === undefined) {
          orig = textNode.nodeValue ?? '';
          originalTextMap.current.set(textNode, orig);
        }
        const trimmed = orig.trim();
        if (shouldSkipText(trimmed)) continue;

        const userTr = lookupUserTranslation(trimmed, targetLang);
        const translated = userTr ?? translateOffline(trimmed, targetLang);
        const leading = orig.match(/^\s*/)?.[0] ?? '';
        const trailing = orig.match(/\s*$/)?.[0] ?? '';
        const nextVal = translated !== trimmed ? `${leading}${translated}${trailing}` : orig;

        if (textNode.nodeValue !== nextVal) {
          textNode.nodeValue = nextVal;
        }
      }

      root.querySelectorAll('input,textarea,button,a,[title],[aria-label]').forEach((el) => {
        if (el.closest('[data-no-translate="true"]')) return;
        let saved = originalAttrMap.current.get(el);
        if (!saved) {
          saved = {};
          originalAttrMap.current.set(el, saved);
        }
        for (const attr of ATTRS_TO_TRANSLATE) {
          const currentVal = el.getAttribute(attr);
          if (!currentVal) continue;
          if (saved[attr] === undefined) {
            saved[attr] = currentVal;
          }
          const orig = saved[attr]!;
          const trimmed = orig.trim();
          if (shouldSkipText(trimmed)) continue;
          const userTr = lookupUserTranslation(trimmed, targetLang);
          const translated = userTr ?? translateOffline(trimmed, targetLang);
          if (el.getAttribute(attr) !== translated) {
            el.setAttribute(attr, translated);
          }
        }
      });
    } finally {
      applyingRef.current = false;
    }
  }, []);

  const setLanguage = useCallback((nextLang: AppLanguageCode) => {
    setLanguageState(nextLang);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_LANG_KEY, nextLang);
    }
  }, []);

  const t = useCallback(
    (ptText: string) => {
      if (language === 'pt') return ptText;
      return translateOffline(ptText, language);
    },
    [language]
  );

  useEffect(() => {
    const option = AFRICAN_LANGUAGES.find((l) => l.code === language) ?? AFRICAN_LANGUAGES[0];
    document.documentElement.lang = option.code;
    document.documentElement.dir = option.dir;

    if (language === 'pt') {
      restoreOriginals();
      return;
    }

    // Immediate synchronous offline translation from source dictionaries
    applyOfflineTranslations(language);

    const root = document.getElementById('root');
    if (!root) return;

    const observer = new MutationObserver(() => {
      if (applyingRef.current || activeLangRef.current === 'pt') return;
      applyOfflineTranslations(activeLangRef.current);
    });

    const onUserTranslationsUpdated = () => {
      if (applyingRef.current || activeLangRef.current === 'pt') return;
      applyOfflineTranslations(activeLangRef.current);
    };

    observer.observe(root, { childList: true, subtree: true });
    window.addEventListener(USER_TRANSLATIONS_UPDATED_EVENT, onUserTranslationsUpdated);

    return () => {
      observer.disconnect();
      window.removeEventListener(USER_TRANSLATIONS_UPDATED_EVENT, onUserTranslationsUpdated);
    };
  }, [language, applyOfflineTranslations, restoreOriginals]);

  const currentOption = useMemo(
    () => AFRICAN_LANGUAGES.find((l) => l.code === language) ?? AFRICAN_LANGUAGES[0],
    [language]
  );

  const value = useMemo(
    () => ({ language, setLanguage, t, currentOption }),
    [language, setLanguage, t, currentOption]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
