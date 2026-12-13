import { useT } from "../../i18n/useLanguage";
function EditGroupModal({
  setEditGroupModalOpen,
  setEditingGroup,
  editGroupData,
  setEditGroupData,
  handleUpdateGroup,
}) {
  const t = useT();
  return (
    <div className="modal-overlay">
      <div className="auth-modal group-modal">
        <button
          className="modal-close"
          onClick={() => {
            setEditGroupModalOpen(false);
            setEditingGroup(null);
          }}
        >
          ×
        </button>

        <h2>{t("groupForm.editTitle")}</h2>
        <p>{t("groupForm.editSubtitle")}</p>

        <form onSubmit={handleUpdateGroup}>
          <label>{t("groupForm.name")}</label>
          <input
            type="text"
            value={editGroupData.name}
            maxLength={80}
            onChange={(event) =>
              setEditGroupData({
                ...editGroupData,
                name: event.target.value,
              })
            }
          />

          <label>{t("groupForm.description")}</label>
          <textarea
            value={editGroupData.description}
            maxLength={300}
            onChange={(event) =>
              setEditGroupData({
                ...editGroupData,
                description: event.target.value,
              })
            }
          />

          <label>{t("groupForm.privacy")}</label>

          <div className="privacy-options">
            {[
              { value: "public", label: t("groups.privacy.public") },
              { value: "friends", label: t("groups.privacy.friends") },
              { value: "link", label: t("groups.privacy.link") },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                className={
                  editGroupData.privacy === option.value
                    ? "privacy-option active"
                    : "privacy-option"
                }
                onClick={() =>
                  setEditGroupData({
                    ...editGroupData,
                    privacy: option.value,
                  })
                }
              >
                {option.label}
              </button>
            ))}
          </div>

          <label>{t("groupForm.avatar")}</label>

          <div className="file-upload-box">
            <label className="file-upload-btn" htmlFor="edit-group-avatar">
              {t("groupForm.chooseAvatar")}
            </label>

            <span className="file-upload-name">
              {editGroupData.avatar
                ? editGroupData.avatar.name
                : t("groupForm.noFile")}
            </span>

            <input
              id="edit-group-avatar"
              type="file"
              accept=".jpg,.jpeg,.png"
              onChange={(event) =>
                setEditGroupData({
                  ...editGroupData,
                  avatar: event.target.files[0],
                })
              }
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            {t("common.saveChanges")}
          </button>
        </form>
      </div>
    </div>
  );
}

export default EditGroupModal;
