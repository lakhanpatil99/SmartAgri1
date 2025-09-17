import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation files
import enTranslations from '@/locales/en.json';
import hiTranslations from '@/locales/hi.json';
import mrTranslations from '@/locales/mr.json';
import rajTranslations from '@/locales/raj.json';

const resources = {
  en: {
    translation: enTranslations,
  },
  hi: {
    translation: hiTranslations,
  },
  mr: {
    translation: mrTranslations,
  },
  raj: {
    translation: rajTranslations,
  },
  rj: {
    translation: rajTranslations,
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en', // Default language
    fallbackLng: 'en',
    supportedLngs: ['en', 'hi', 'mr', 'raj', 'rj'],
    interpolation: {
      escapeValue: false, // React already does escaping
    },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },
    react: {
      useSuspense: false, // Disable suspense for SSR compatibility
    },
  });

export default i18n;
