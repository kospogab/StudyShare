function DeleteAccountModal({
  setDeleteAccountModalOpen,
  handleDeleteAccount,
}) {
  return (
    <div className="modal-overlay">
      <div className="confirm-modal">
        <h2>Delete account?</h2>
        <p>
          Are you sure you want to delete your account? This action cannot
          be undone.
        </p>

        <div className="confirm-actions">
          <button
            type="button"
            className="cancel-delete-btn"
            onClick={() => setDeleteAccountModalOpen(false)}
          >
            Cancel
          </button>

          <button
            type="button"
            className="confirm-delete-btn"
            onClick={handleDeleteAccount}
          >
            Delete account
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteAccountModal;
