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
const ATTRS_TO_TRANSLATE = ['placeholder', 'title', 'aria-label', 'alt'] as const;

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
  const lastTranslatedTextMap = useRef<WeakMap<Text, string>>(new WeakMap());
  const originalAttrMap = useRef<WeakMap<Element, Partial<Record<string, string>>>>(new WeakMap());
  const lastTranslatedAttrMap = useRef<WeakMap<Element, Partial<Record<string, string>>>>(
    new WeakMap()
  );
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
        const orig = originalTextMap.current.get(textNode);
        const base = orig ?? (textNode.nodeValue ?? '');
        const trimmed = base.trim();
        const userPt = trimmed ? lookupUserTranslation(trimmed, 'pt') : null;
        const nextVal = userPt
          ? `${base.match(/^\s*/)?.[0] ?? ''}${userPt}${base.match(/\s*$/)?.[0] ?? ''}`
          : base;
        if (textNode.nodeValue !== nextVal) {
          textNode.nodeValue = nextVal;
        }
        lastTranslatedTextMap.current.delete(textNode);
      }
      root
        .querySelectorAll('[placeholder],[title],[aria-label],[alt],input[type="submit"],input[type="button"],input[type="reset"]')
        .forEach((el) => {
          const saved = originalAttrMap.current.get(el);
          if (saved) {
            for (const attr of [...ATTRS_TO_TRANSLATE, 'value'] as const) {
              if (saved[attr] !== undefined && el.getAttribute(attr) !== saved[attr]) {
                el.setAttribute(attr, saved[attr]!);
              }
            }
          }
          lastTranslatedAttrMap.current.delete(el);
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
        const currentVal = textNode.nodeValue ?? '';
        const prevTranslated = lastTranslatedTextMap.current.get(textNode);
        let orig = originalTextMap.current.get(textNode);

        // If this is a brand-new node OR React updated the node text underneath us, treat currentVal as the fresh source text
        if (orig === undefined || (prevTranslated !== undefined && currentVal !== prevTranslated)) {
          orig = currentVal;
          originalTextMap.current.set(textNode, orig);
        }

        const trimmed = orig.trim();
        if (shouldSkipText(trimmed)) {
          lastTranslatedTextMap.current.set(textNode, currentVal);
          continue;
        }

        const userTr = lookupUserTranslation(trimmed, targetLang);
        const translated = userTr ?? translateOffline(trimmed, targetLang);
        const leading = orig.match(/^\s*/)?.[0] ?? '';
        const trailing = orig.match(/\s*$/)?.[0] ?? '';
        const nextVal = translated !== trimmed ? `${leading}${translated}${trailing}` : orig;

        lastTranslatedTextMap.current.set(textNode, nextVal);
        if (textNode.nodeValue !== nextVal) {
          textNode.nodeValue = nextVal;
        }
      }

      root
        .querySelectorAll('[placeholder],[title],[aria-label],[alt],input[type="submit"],input[type="button"],input[type="reset"]')
        .forEach((el) => {
          if (el.closest('[data-no-translate="true"]')) return;
          let saved = originalAttrMap.current.get(el);
          if (!saved) {
            saved = {};
            originalAttrMap.current.set(el, saved);
          }
          let prevSaved = lastTranslatedAttrMap.current.get(el);
          if (!prevSaved) {
            prevSaved = {};
            lastTranslatedAttrMap.current.set(el, prevSaved);
          }

          const attrs: readonly string[] =
            el.tagName === 'INPUT' &&
            ['submit', 'button', 'reset'].includes((el as HTMLInputElement).type)
              ? [...ATTRS_TO_TRANSLATE, 'value']
              : ATTRS_TO_TRANSLATE;

          for (const attr of attrs) {
            const currentVal = el.getAttribute(attr);
            if (!currentVal) continue;
            if (
              saved[attr] === undefined ||
              (prevSaved[attr] !== undefined && currentVal !== prevSaved[attr])
            ) {
              saved[attr] = currentVal;
            }
            const orig = saved[attr]!;
            const trimmed = orig.trim();
            if (shouldSkipText(trimmed)) {
              prevSaved[attr] = currentVal;
              continue;
            }
            const userTr = lookupUserTranslation(trimmed, targetLang);
            const translated = userTr ?? translateOffline(trimmed, targetLang);
            prevSaved[attr] = translated;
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
      return lookupUserTranslation(ptText.trim(), language) ?? translateOffline(ptText, language);
    },
    [language]
  );

  useEffect(() => {
    const option = AFRICAN_LANGUAGES.find((l) => l.code === language) ?? AFRICAN_LANGUAGES[0];
    document.documentElement.lang = option.code;
    document.documentElement.dir = option.dir;

    if (language === 'pt') {
      restoreOriginals();
      const onPtUserUpdate = () => {
        if (!applyingRef.current && activeLangRef.current === 'pt') {
          restoreOriginals();
        }
      };
      window.addEventListener(USER_TRANSLATIONS_UPDATED_EVENT, onPtUserUpdate);
      return () => {
        window.removeEventListener(USER_TRANSLATIONS_UPDATED_EVENT, onPtUserUpdate);
      };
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

    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'title', 'aria-label', 'alt', 'value'],
    });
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
