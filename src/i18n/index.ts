import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Detect user's language
const getDefaultLanguage = (): string => {
  const stored = localStorage.getItem('language');
  if (stored) return stored;

  const browserLang = navigator.language.split('-')[0];
  return ['en', 'zh'].includes(browserLang) ? browserLang : 'en';
};

i18n
  .use(initReactI18next)
  .init({
    lng: getDefaultLanguage(),
    fallbackLng: 'en',
    supportedLngs: ['en', 'zh'],

    backend: {
      loadPath: '/locales/{{lng}}/translation.json',
    },

    interpolation: {
      escapeValue: false,
    },

    react: {
      useSuspense: true,
    },
  });

// Load translations dynamically
const loadTranslations = async (lng: string) => {
  try {
    const response = await fetch(`/locales/${lng}/translation.json`);
    const translations = await response.json();
    i18n.addResourceBundle(lng, 'translation', translations, true, true);
  } catch (error) {
    console.error(`Failed to load translations for ${lng}:`, error);
  }
};

// Initialize translations
loadTranslations('en');
loadTranslations('zh');

export const changeLanguage = (lng: string) => {
  localStorage.setItem('language', lng);
  i18n.changeLanguage(lng);
};

export const getCurrentLanguage = () => i18n.language;

export default i18n;
