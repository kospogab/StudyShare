import { useState } from "react";

const CONFIRM_WORD = "delete";

function DeleteAccountModal({
  setDeleteAccountModalOpen,
  handleDeleteAccount,
}) {
  const [typed, setTyped] = useState("");
  const confirmed = typed.trim().toLowerCase() === CONFIRM_WORD;

  const submit = (event) => {
    event.preventDefault();
    if (confirmed) handleDeleteAccount();
  };

  return (
    <div className="modal-overlay">
      <form className="confirm-modal" onSubmit={submit}>
        <h2>Delete account?</h2>
        <p>
          Are you sure you want to delete your account? This action cannot
          be undone.
        </p>

        <label className="confirm-type-label" htmlFor="delete-account-confirm">
          Type <strong>{CONFIRM_WORD}</strong> to confirm
        </label>
        <input
          id="delete-account-confirm"
          className="confirm-type-input"
          type="text"
          autoComplete="off"
          autoFocus
          placeholder={CONFIRM_WORD}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />

        <div className="confirm-actions">
          <button
            type="button"
            className="cancel-delete-btn"
            onClick={() => setDeleteAccountModalOpen(false)}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="confirm-delete-btn"
            disabled={!confirmed}
          >
            Delete account
          </button>
        </div>
      </form>
    </div>
  );
}

export default DeleteAccountModal;
