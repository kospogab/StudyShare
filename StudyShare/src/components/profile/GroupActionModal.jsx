function GroupActionModal({
  groupActionModal,
  setGroupActionModal,
  handleLeaveGroup,
  handleDeleteGroup,
}) {
  return (
    <div className="modal-overlay">
      <div className="confirm-modal">
        <h2>{groupActionModal.title}</h2>
        <p>{groupActionModal.text}</p>

        <div className="confirm-actions">
          <button
            type="button"
            className="cancel-delete-btn"
            onClick={() => setGroupActionModal(null)}
          >
            Cancel
          </button>

          <button
            type="button"
            className={
              groupActionModal.type === "delete"
                ? "confirm-delete-btn"
                : "confirm-leave-btn"
            }
            onClick={() => {
              if (groupActionModal.type === "delete") {
                handleDeleteGroup(groupActionModal.groupId);
              }

              if (groupActionModal.type === "leave") {
                handleLeaveGroup(groupActionModal.groupId);
              }

              setGroupActionModal(null);
            }}
          >
            {groupActionModal.type === "delete" ? "Delete" : "Leave"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default GroupActionModal;
