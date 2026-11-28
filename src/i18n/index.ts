import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { config } from '@/constants/config';
import en from './locales/en.json';
import pt from './locales/pt.json';
import es from './locales/es.json';
import fr from './locales/fr.json';

const deviceLanguage = getLocales()[0]?.languageCode ?? config.defaultLanguage;
const supported = config.supportedLanguages as readonly string[];
const initialLanguage = supported.includes(deviceLanguage)
  ? deviceLanguage
  : config.defaultLanguage;

void i18n.use(initReactI18next).init({
  resources: {
    pt: { translation: pt },
    en: { translation: en },
    es: { translation: es },
    fr: { translation: fr },
  },
  lng: initialLanguage,
  fallbackLng: config.defaultLanguage,
  interpolation: { escapeValue: false },
  returnNull: false,
});

export default i18n;
