import en from "./en";
import ru from "./ru";
import uk from "./uk";
import pl from "./pl";

export const LANGUAGES = [
  { code: "en", short: "EN", name: "English", locale: "en-GB" },
  { code: "pl", short: "PL", name: "Polski", locale: "pl-PL" },
  { code: "uk", short: "UA", name: "Українська", locale: "uk-UA" },
  { code: "ru", short: "RU", name: "Русский", locale: "ru-RU" },
];

const STORAGE_KEY = "studyshare_language";
const dictionaries = { en, ru, uk, pl };

const isSupported = (code) => Boolean(dictionaries[code]);

const detectLanguage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isSupported(saved)) return saved;
  } catch {
    return "en";
  }

  const browserLanguages = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const language of browserLanguages) {
    const code = String(language || "").slice(0, 2).toLowerCase();
    if (isSupported(code)) return code;
  }

  return "en";
};

let currentLanguage = detectLanguage();
document.documentElement.lang = currentLanguage;

export const getLanguage = () => currentLanguage;

export const getLocale = (code = currentLanguage) =>
  LANGUAGES.find((language) => language.code === code)?.locale || "en-GB";

export const applyLanguage = (code) => {
  if (!isSupported(code)) return;

  currentLanguage = code;
  document.documentElement.lang = code;

  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    return;
  }
};

const lookup = (dictionary, key) =>
  key.split(".").reduce((node, part) => (node == null ? undefined : node[part]), dictionary);

const fillParams = (text, params) =>
  text.replace(/\{(\w+)\}/g, (match, name) => (params[name] === undefined ? match : String(params[name])));

export const translate = (key, params = {}, language = currentLanguage) => {
  let value = lookup(dictionaries[language] || en, key);
  if (value === undefined) value = lookup(en, key);
  if (value === undefined) return key;

  if (typeof value === "object") {
    const form = new Intl.PluralRules(getLocale(language)).select(Number(params.count) || 0);
    value = value[form] ?? value.other;
  }

  return fillParams(String(value), params);
};

export const translateServerMessage = (message) => {
  if (typeof message !== "string" || !message) return message;

  const messages = dictionaries[currentLanguage].server || {};
  if (messages[message]) return messages[message];

  const domainSuggest = message.match(/^The domain "(.+)" does not exist\. Did you mean (.+)\?$/);
  if (domainSuggest) return translate("serverExtra.domainSuggest", { domain: domainSuggest[1], suggestion: domainSuggest[2] });

  const domainMissing = message.match(/^The domain "(.+)" does not exist or cannot receive emails$/);
  if (domainMissing) return translate("serverExtra.domainMissing", { domain: domainMissing[1] });

  if (message.startsWith("Server error")) return translate("serverExtra.genericError");

  const numbers = message.match(/\d+/g);
  if (!numbers) return message;

  const template = messages[message.replace(/\d+/g, "{n}")];
  if (!template) return message;

  let index = 0;
  return template.replace(/\{n\}/g, () => numbers[index++] ?? "");
};
