import { API_URL } from "../../config";
import { useT } from "../../i18n/useLanguage";

function AddMembersModal({
  group,
  setAddMembersModalOpen,
  groupFriends,
  selectedGroupMembers,
  setSelectedGroupMembers,
  handleAddGroupMembers,
}) {
  const t = useT();
  return (
    <div className="modal-overlay">
      <div className="auth-modal group-modal">
        <button
          className="modal-close"
          onClick={() => {
            setAddMembersModalOpen(false);
            setSelectedGroupMembers([]);
          }}
        >
          ×
        </button>

        <h2>{t("groupPage.addMembersTitle")}</h2>
        <p>{t("groupPage.addMembersSubtitle")}</p>

        <form onSubmit={handleAddGroupMembers}>
          {groupFriends.length > 0 ? (
            <div className="group-friends-select">
              {groupFriends
                .filter((friend) => {
                  const friendId = (
                    friend._id ||
                    friend.id ||
                    ""
                  ).toString();

                  return !group.members?.some(
                    (member) =>
                      (member._id || member.id || "").toString() ===
                      friendId,
                  );
                })
                .map((friend) => {
                  const friendId = (
                    friend._id ||
                    friend.id ||
                    ""
                  ).toString();
                  const selected = selectedGroupMembers.includes(friendId);

                  return (
                    <button
                      type="button"
                      key={friendId}
                      className={selected ? "selected" : ""}
                      onClick={() =>
                        setSelectedGroupMembers((prevSelected) =>
                          selected
                            ? prevSelected.filter((id) => id !== friendId)
                            : [...prevSelected, friendId],
                        )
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
              {t("groupPage.noFriendsToAdd")}
            </div>
          )}

          <button type="submit" className="auth-submit-btn">
            {t("groupPage.inviteSelected")}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddMembersModal;
