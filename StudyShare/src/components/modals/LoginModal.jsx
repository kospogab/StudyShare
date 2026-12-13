import EmailField from "../EmailField";
import { useT } from "../../i18n/useLanguage";

function LoginModal({
  setActiveModal,
  authErrorMessage,
  loginData,
  setLoginData,
  handleLogin,
}) {
  const t = useT();
  return (
    <div className="modal-overlay">
      <div className="auth-modal">
        <button
          className="modal-close"
          onClick={() => setActiveModal(null)}
        >
          ×
        </button>

        <h2>{t("auth.loginTitle")}</h2>
        <p>{t("auth.loginSubtitle")}</p>

        {authErrorMessage && (
          <div className="auth-error-message">
            <span className="auth-error-icon">!</span>
            <span>{authErrorMessage}</span>
          </div>
        )}

        <form onSubmit={handleLogin}>
          <label>{t("auth.email")}</label>
          <EmailField
            value={loginData.email}
            onChange={(email) => setLoginData({ ...loginData, email })}
          />

          <label>{t("auth.password")}</label>
          <input
            type="password"
            placeholder={t("auth.passwordPlaceholder")}
            value={loginData.password}
            onChange={(event) =>
              setLoginData({ ...loginData, password: event.target.value })
            }
          />

          <button type="submit" className="auth-submit-btn">
            {t("common.logIn")}
          </button>
        </form>

        <p className="auth-switch">
          {t("auth.noAccount")}{" "}
          <button onClick={() => setActiveModal("register")}>
            {t("common.signUp")}
          </button>
        </p>
      </div>
    </div>
  );
}

export default LoginModal;
