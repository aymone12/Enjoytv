import { useState, useEffect, useCallback, useMemo } from 'react';
import { I18nManager } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { TRANSLATIONS, LANGUAGES, type LanguageCode } from '@/constants/translations';

const SETTINGS_KEY = 'enjoytv_settings';

async function getLanguageFromStorage(): Promise<LanguageCode> {
  try {
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    if (data) {
      const settings = JSON.parse(data);
      if (settings.language && settings.language in TRANSLATIONS) {
        return settings.language as LanguageCode;
      }
    }
  } catch {
    console.log('[i18n] Failed to read language from storage');
  }
  return 'en';
}

async function saveLanguageToStorage(code: LanguageCode): Promise<void> {
  try {
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    const settings = data ? JSON.parse(data) : {};
    settings.language = code;
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    console.log('[i18n] Language saved:', code);
  } catch {
    console.log('[i18n] Failed to save language');
  }
}

function getNestedValue(obj: Record<string, unknown>, path: string): string | undefined {
  const keys = path.split('.');
  let current: unknown = obj;
  for (const key of keys) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined;
    }
    current = (current as Record<string, unknown>)[key];
  }
  return typeof current === 'string' ? current : undefined;
}

export const [LanguageProvider, useLanguageContext] = createContextHook(() => {
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    void getLanguageFromStorage().then((code) => {
      setLanguage(code);
      setIsLoaded(true);
      console.log('[i18n] Language loaded from storage:', code);
    });
  }, []);

  const changeLanguage = useCallback(async (code: LanguageCode) => {
    const langInfo = LANGUAGES.find((l) => l.code === code);
    const needsRTL = langInfo?.rtl ?? false;
    const currentRTL = I18nManager.isRTL;

    await saveLanguageToStorage(code);
    setLanguage(code);

    if (needsRTL !== currentRTL) {
      I18nManager.forceRTL(needsRTL);
      I18nManager.allowRTL(needsRTL);
      console.log('[i18n] RTL changed to', needsRTL, '- will apply on next restart');
    }
  }, []);

  const t = useCallback(
    (key: string): string => {
      const strings = TRANSLATIONS[language] as unknown as Record<string, unknown>;
      const value = getNestedValue(strings, key);
      if (value !== undefined) return value;

      const fallback = TRANSLATIONS.en as unknown as Record<string, unknown>;
      const fallbackValue = getNestedValue(fallback, key);
      if (fallbackValue !== undefined) return fallbackValue;

      console.log('[i18n] Missing translation key:', key);
      return key;
    },
    [language]
  );

  const currentLanguage = useMemo(() => {
    return LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
  }, [language]);

  return useMemo(() => ({
    language,
    changeLanguage,
    t,
    currentLanguage,
    isLoaded,
  }), [language, changeLanguage, t, currentLanguage, isLoaded]);
});

export function useTranslation() {
  const ctx = useLanguageContext();
  return ctx;
}
