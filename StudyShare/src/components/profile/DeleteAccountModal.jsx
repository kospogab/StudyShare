import { useState } from "react";
import { useT } from "../../i18n/useLanguage";


function DeleteAccountModal({
  setDeleteAccountModalOpen,
  handleDeleteAccount,
}) {
  const t = useT();
  const [typed, setTyped] = useState("");
  const confirmWord = t("profile.confirmWord");
  const confirmed = typed.trim().toLowerCase() === confirmWord;

  const submit = (event) => {
    event.preventDefault();
    if (confirmed) handleDeleteAccount();
  };

  return (
    <div className="modal-overlay">
      <form className="confirm-modal" onSubmit={submit}>
        <h2>{t("profile.deleteTitle")}</h2>
        <p>{t("profile.deleteQuestion")}</p>

        <label className="confirm-type-label" htmlFor="delete-account-confirm">
          {t("profile.typeToConfirm", { word: "{word}" }).split("{word}")[0]}
          <strong>{confirmWord}</strong>
          {t("profile.typeToConfirm", { word: "{word}" }).split("{word}")[1]}
        </label>
        <input
          id="delete-account-confirm"
          className="confirm-type-input"
          type="text"
          autoComplete="off"
          autoFocus
          placeholder={confirmWord}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />

        <div className="confirm-actions">
          <button
            type="button"
            className="cancel-delete-btn"
            onClick={() => setDeleteAccountModalOpen(false)}
          >
            {t("common.cancel")}
          </button>

          <button
            type="submit"
            className="confirm-delete-btn"
            disabled={!confirmed}
          >
            {t("profile.deleteAccount")}
          </button>
        </div>
      </form>
    </div>
  );
}

export default DeleteAccountModal;
