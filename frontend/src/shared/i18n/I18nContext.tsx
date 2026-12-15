import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { viMessages } from '@/shared/i18n/locales/vi';
import { enMessages } from '@/shared/i18n/locales/en';
import { ApiError } from '@/shared/api/http';

export type Locale = 'vi' | 'en';

const DICTIONARIES: Record<Locale, Record<string, string>> = {
  vi: viMessages,
  en: enMessages,
};

let activeLocale: Locale = 'vi';

export function getActiveLocale(): Locale {
  return activeLocale;
}

export function translate(code: string, fallback?: string, locale: Locale = activeLocale): string {
  const dict = DICTIONARIES[locale] ?? viMessages;
  if (dict[code]) return dict[code];
  if (dict[`ERR.${code}`]) return dict[`ERR.${code}`];
  return fallback || code;
}

export function translateApiError(err: unknown, locale: Locale = activeLocale): string {
  if (err instanceof ApiError) {
    const dict = DICTIONARIES[locale] ?? viMessages;
    if (err.messageCode && dict[err.messageCode]) return dict[err.messageCode];
    if (err.code && dict[err.code]) return dict[err.code];
    if (err.code && dict[`ERR.${err.code}`]) return dict[`ERR.${err.code}`];
    if (err.status === 412) return dict['COMMON.PRECONDITION_FAILED'];
    if (err.status === 428) return dict['COMMON.PRECONDITION_REQUIRED'];
    if (err.status === 403) return dict['COMMON.FORBIDDEN'];
    if (err.status === 404) return dict['COMMON.NOT_FOUND'];
    return err.detail || dict['COMMON.UNEXPECTED_ERROR'];
  }
  return DICTIONARIES[locale]['COMMON.UNEXPECTED_ERROR'];
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (code: string, fallback?: string) => string;
  tError: (err: unknown) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('vi');

  const setLocale = useCallback((next: Locale) => {
    activeLocale = next;
    setLocaleState(next);
  }, []);

  const t = useCallback((code: string, fallback?: string) => translate(code, fallback, locale), [locale]);
  const tError = useCallback((err: unknown) => translateApiError(err, locale), [locale]);

  const value = useMemo(() => ({ locale, setLocale, t, tError }), [locale, setLocale, t, tError]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
