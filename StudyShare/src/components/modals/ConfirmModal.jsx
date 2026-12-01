// Reusable "Are you sure?" dialog (delete post, log out, ...)
function ConfirmModal({
  title,
  message,
  confirmLabel,
  confirmClassName = "confirm-delete-btn",
  onCancel,
  onConfirm,
}) {
  return (
    <div className="modal-overlay">
      <div className="confirm-modal">
        <h2>{title}</h2>
        <p>{message}</p>

        <div className="confirm-actions">
          <button type="button" className="cancel-delete-btn" onClick={onCancel}>
            Cancel
          </button>

          <button type="button" className={confirmClassName} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
