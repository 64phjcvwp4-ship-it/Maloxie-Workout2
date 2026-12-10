import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  type LanguageOption,
  type SupportedLanguage,
  type TranslationSchema,
} from '../i18n/translations';

const LANGUAGE_STORAGE_KEY = 'maloxie_language_v1';

interface LanguageContextValue {
  language: SupportedLanguage;
  currentOption: LanguageOption;
  languages: LanguageOption[];
  t: TranslationSchema;
  setLanguage: (lang: SupportedLanguage) => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function isSupportedLanguage(val: unknown): val is SupportedLanguage {
  return (
    val === 'en' ||
    val === 'fr' ||
    val === 'es' ||
    val === 'pt' ||
    val === 'ja' ||
    val === 'id'
  );
}

function loadSavedLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isSupportedLanguage(stored)) return stored;
  } catch {
    // Ignore storage read errors
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>(() => loadSavedLanguage());

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [language]);

  const setLanguage = useCallback((next: SupportedLanguage) => {
    setLanguageState(next);
  }, []);

  const value = useMemo<LanguageContextValue>(() => {
    const currentOption =
      SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0];
    return {
      language,
      currentOption,
      languages: SUPPORTED_LANGUAGES,
      t: TRANSLATIONS[language] ?? TRANSLATIONS.en,
      setLanguage,
    };
  }, [language, setLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
