function ConfirmModal({
  title,
  message,
  confirmLabel,
  confirmClassName = "confirm-delete-btn",
  secondaryLabel,
  onSecondary,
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

          {secondaryLabel && (
            <button type="button" className="cancel-delete-btn" onClick={onSecondary}>
              {secondaryLabel}
            </button>
          )}

          <button type="button" className={confirmClassName} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
