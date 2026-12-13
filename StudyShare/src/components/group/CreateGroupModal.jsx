import { API_URL } from "../../config";
import { useT } from "../../i18n/useLanguage";

function CreateGroupModal({
  friends,
  setGroupModalOpen,
  newGroup,
  setNewGroup,
  handleCreateGroup,
}) {
  const t = useT();
  return (
    <div className="modal-overlay">
      <div className="auth-modal group-modal">
        <button
          className="modal-close"
          onClick={() => setGroupModalOpen(false)}
        >
          ×
        </button>

        <h2>{t("groupForm.createTitle")}</h2>
        <p>{t("groupForm.createSubtitle")}</p>

        <form onSubmit={handleCreateGroup}>
          <label>{t("groupForm.name")}</label>
          <input
            type="text"
            placeholder={t("groupForm.namePlaceholder")}
            value={newGroup.name}
            maxLength={80}
            onChange={(event) =>
              setNewGroup({ ...newGroup, name: event.target.value })
            }
          />

          <label>{t("groupForm.description")}</label>
          <textarea
            placeholder={t("groupForm.descriptionPlaceholder")}
            value={newGroup.description}
            maxLength={300}
            onChange={(event) =>
              setNewGroup({ ...newGroup, description: event.target.value })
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
                  newGroup.privacy === option.value
                    ? "privacy-option active"
                    : "privacy-option"
                }
                onClick={() =>
                  setNewGroup({
                    ...newGroup,
                    privacy: option.value,
                  })
                }
              >
                {option.label}
              </button>
            ))}
          </div>

          {newGroup.privacy === "link" && (
            <div className="invite-link-box">
              <label>{t("groupForm.inviteLink")}</label>

              <p>{t("groupForm.inviteLinkHint")}</p>
            </div>
          )}

          <label>{t("groupForm.avatar")}</label>
          <div className="file-upload-box">
            <label className="file-upload-btn" htmlFor="group-avatar">
              {t("groupForm.chooseAvatar")}
            </label>

            <span className="file-upload-name">
              {newGroup.avatar ? newGroup.avatar.name : t("groupForm.noFile")}
            </span>

            <input
              id="group-avatar"
              type="file"
              accept=".jpg,.jpeg,.png"
              onChange={(event) =>
                setNewGroup({
                  ...newGroup,
                  avatar: event.target.files[0],
                })
              }
            />
          </div>

          <label>{t("groupForm.addFriends")}</label>

          {friends.length > 0 ? (
            <div className="group-friends-select">
              {friends.map((friend) => {
                const friendId = friend._id || friend.id;
                const selected =
                  newGroup.selectedFriends.includes(friendId);

                return (
                  <button
                    type="button"
                    key={friendId}
                    className={selected ? "selected" : ""}
                    onClick={() =>
                      setNewGroup((prevGroup) => ({
                        ...prevGroup,
                        selectedFriends: selected
                          ? prevGroup.selectedFriends.filter(
                              (id) => id !== friendId,
                            )
                          : [...prevGroup.selectedFriends, friendId],
                      }))
                    }
                  >
                    {friend.avatar?.filePath ? (
                      <img
                        src={`${API_URL}${friend.avatar.filePath}`}
                        alt={friend.fullName}
                      />
                    ) : (
                      <span>{friend.fullName?.[0] || "S"}</span>
                    )}

                    {friend.fullName}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="profile-empty-state small">
              {t("groupForm.noFriends")}
            </div>
          )}

          <button type="submit" className="auth-submit-btn">
            {t("groupForm.createTitle")}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateGroupModal;
