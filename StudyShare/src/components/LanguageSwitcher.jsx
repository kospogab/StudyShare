import { useEffect, useRef, useState } from "react";
import { FiCheck, FiGlobe } from "react-icons/fi";
import { LANGUAGES } from "../i18n";
import { useLanguage } from "../i18n/useLanguage";

function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  const current = LANGUAGES.find((item) => item.code === language) || LANGUAGES[0];

  useEffect(() => {
    if (!open) return;

    const closeOnOutside = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("mousedown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div className="language-switcher" ref={wrapperRef}>
      <button
        type="button"
        className="language-switcher-btn"
        onClick={() => setOpen((value) => !value)}
        aria-label={t("languageSwitcher.label")}
        aria-expanded={open}
        title={t("languageSwitcher.label")}
      >
        <FiGlobe />
        <span>{current.short}</span>
      </button>

      {open && (
        <div className="language-menu" role="menu">
          {LANGUAGES.map((item) => (
            <button
              type="button"
              role="menuitemradio"
              aria-checked={item.code === language}
              key={item.code}
              className={item.code === language ? "active" : ""}
              onClick={() => {
                setLanguage(item.code);
                setOpen(false);
              }}
            >
              <span className="language-menu-code">{item.short}</span>
              <span className="language-menu-name">{item.name}</span>
              {item.code === language && <FiCheck className="language-menu-check" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default LanguageSwitcher;
