import { useState } from "react";
import { API_URL } from "../config";
import { useT } from "../i18n/useLanguage";

function EmailField({ value, onChange, placeholder = "student@example.com" }) {
  const t = useT();
  const [check, setCheck] = useState({ email: "", ok: true, message: "", suggestion: "" });

  const current = check.email === value.trim() ? check : null;

  const runCheck = async () => {
    const email = value.trim();
    if (!email) return;

    try {
      const response = await fetch(`${API_URL}/api/auth/check-email?${new URLSearchParams({ email })}`);
      const data = await response.json();
      setCheck({ email, ok: data.ok, message: data.message || "", suggestion: data.suggestion || "" });
    } catch {
      setCheck({ email: "", ok: true, message: "", suggestion: "" });
    }
  };

  const withSuggestion = (key) => {
    const [before, after = ""] = t(key, { suggestion: "{suggestion}" }).split("{suggestion}");

    return (
      <>
        {before}
        <button type="button" onClick={applySuggestion}>
          {current.suggestion}
        </button>
        {after}
      </>
    );
  };

  const applySuggestion = () => {
    onChange(current.suggestion);
    setCheck({ email: current.suggestion, ok: true, message: "", suggestion: "" });
  };

  return (
    <>
      <input
        type="email"
        placeholder={placeholder}
        value={value}
        className={current && !current.ok ? "input-invalid" : ""}
        aria-invalid={current ? !current.ok : undefined}
        onChange={(event) => onChange(event.target.value)}
        onBlur={runCheck}
      />

      {current && !current.ok && (
        <p className="field-hint field-hint--error">
          {current.suggestion ? (
            withSuggestion("auth.domainMissing")
          ) : (
            current.message
          )}
        </p>
      )}

      {current && current.ok && current.suggestion && (
        <p className="field-hint">
          {withSuggestion("auth.didYouMean")}
        </p>
      )}
    </>
  );
}

export default EmailField;
