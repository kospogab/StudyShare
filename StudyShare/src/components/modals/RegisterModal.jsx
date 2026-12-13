import EmailField from "../EmailField";
import { useT } from "../../i18n/useLanguage";

function RegisterModal({
  setActiveModal,
  setAuthErrorMessage,
  registerData,
  setRegisterData,
  handleRegister,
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

        <h2>{t("auth.registerTitle")}</h2>
        <p>{t("auth.registerSubtitle")}</p>

        <form onSubmit={handleRegister}>
          <label>{t("auth.fullName")}</label>
          <input
            type="text"
            placeholder={t("auth.fullNamePlaceholder")}
            value={registerData.fullName}
            onChange={(event) =>
              setRegisterData({
                ...registerData,
                fullName: event.target.value,
              })
            }
          />

          <label>{t("auth.email")}</label>
          <EmailField
            value={registerData.email}
            onChange={(email) => {
              setAuthErrorMessage("");

              setRegisterData({
                ...registerData,
                email,
              });
            }}
          />

          <label>{t("auth.password")}</label>
          <input
            type="password"
            placeholder={t("auth.createPassword")}
            value={registerData.password}
            onChange={(event) => {
              setAuthErrorMessage("");

              setRegisterData({
                ...registerData,
                password: event.target.value,
              });
            }}
          />

          <button type="submit" className="auth-submit-btn">
            {t("auth.createAccount")}
          </button>
        </form>

        <p className="auth-switch">
          {t("auth.haveAccount")}{" "}
          <button
            onClick={() => {
              setAuthErrorMessage("");
              setActiveModal("login");
            }}
          >
            {t("common.logIn")}
          </button>
        </p>
      </div>
    </div>
  );
}

export default RegisterModal;
