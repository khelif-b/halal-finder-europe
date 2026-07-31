import * as Localization from "expo-localization";
import i18n, { type InitOptions } from "i18next";
import { initReactI18next } from "react-i18next";

import fr from "./locales/fr/translation.json";
import en from "./locales/en/translation.json";
import ar from "./locales/ar/translation.json";

const resources = {
  fr: { translation: fr },
  en: { translation: en },
  ar: { translation: ar },
};

const fallbackLng = "fr";

const deviceLocales = Localization.getLocales();
let deviceLanguage = fallbackLng;

if (deviceLocales && deviceLocales.length > 0) {
  const locale = deviceLocales[0].languageCode || deviceLocales[0].languageTag;
  if (locale) {
    if (locale.startsWith("fr")) deviceLanguage = "fr";
    else if (locale.startsWith("en")) deviceLanguage = "en";
    else if (locale.startsWith("ar")) deviceLanguage = "ar";
  }
}

const options: InitOptions = {
  resources,
  lng: deviceLanguage,
  fallbackLng,
  compatibilityJSON: "v4",
  interpolation: {
    escapeValue: false,
  },
};

i18n.use(initReactI18next).init(options);

export default i18n;
