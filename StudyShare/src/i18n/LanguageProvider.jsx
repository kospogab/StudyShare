import { useCallback, useMemo, useState } from "react";
import { applyLanguage, getLanguage, translate } from "./index";
import { LanguageContext } from "./LanguageContext";

function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(getLanguage);

  const setLanguage = useCallback((code) => {
    applyLanguage(code);
    setLanguageState(getLanguage());
  }, []);

  const t = useCallback((key, params) => translate(key, params, language), [language]);

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export default LanguageProvider;
