import { useT } from "../../i18n/useLanguage";
function GroupPageActionModal({
  groupPageActionModal,
  setGroupPageActionModal,
  handleRemoveGroupMember,
}) {
  const t = useT();
  return (
    <div className="modal-overlay">
      <div className="confirm-modal">
        <h2>{groupPageActionModal.title}</h2>
        <p>{groupPageActionModal.text}</p>

        <div className="confirm-actions">
          <button
            type="button"
            className="cancel-delete-btn"
            onClick={() => setGroupPageActionModal(null)}
          >
            {t("common.cancel")}
          </button>

          <button
            type="button"
            className="confirm-delete-btn"
            onClick={() => {
              if (groupPageActionModal.type === "removeMember") {
                handleRemoveGroupMember(groupPageActionModal.memberId);
              }

              setGroupPageActionModal(null);
            }}
          >
            {t("groupPage.remove")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default GroupPageActionModal;
