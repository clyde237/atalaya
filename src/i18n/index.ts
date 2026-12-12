import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { en } from './locales/en';
import { fr } from './locales/fr';

const STORAGE_KEY = 'atalaya-lang';

function getInitialLanguage(): 'en' | 'fr' {
  if (typeof window === 'undefined') return 'en';
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved === 'fr' ? 'fr' : 'en';
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    fr: { translation: fr },
  },
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

i18n.on('languageChanged', (lng) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, lng);
    document.documentElement.lang = lng;
    document.title = i18n.t('meta.title');
  }
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = i18n.language;
  document.title = i18n.t('meta.title');
}

export default i18n;
