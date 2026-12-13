import { useNavigate } from "react-router-dom";
import { API_URL } from "../../config";
import { plural } from "../../utils/counts";
import { useT } from "../../i18n/useLanguage";
import FriendsInGroup from "./FriendsInGroup";

function MyGroupsTab({
  user,
  showToast,
  setGroupActionModal,
  groupInvites,
  openEditGroupModal,
  groups,
  handleAcceptGroupInvite,
  handleDeclineGroupInvite,
  onDiscover,
  friends,
}) {
  const t = useT();
  const navigate = useNavigate();

  return (
    <div className="profile-tab-content">
      {groupInvites.length > 0 && (
        <div className="group-invitations-section">
          <h3 className="friends-section-title">{t("groups.invitations")}</h3>

          <div className="groups-list">
            {groupInvites.map((group) => (
              <div className="group-card" key={group._id}>
                <div className="group-avatar">
                  {group.avatar?.filePath ? (
                    <img
                      src={`${API_URL}${group.avatar.filePath}`}
                      alt={group.name}
                    />
                  ) : (
                    group.name?.[0] || "G"
                  )}
                </div>

                <div className="group-info">
                  <h3>{group.name}</h3>
                  <p>{group.description || t("groups.noDescription")}</p>
                  <span>
                    {t("groups.invitedBy", { name: group.owner?.fullName || t("common.deletedUser") })}
                  </span>
                </div>

                <div className="group-invite-actions">
                  <button
                    type="button"
                    className="accept-group-invite-btn"
                    onClick={() => handleAcceptGroupInvite(group._id)}
                  >
                    {t("groups.accept")}
                  </button>

                  <button
                    type="button"
                    className="decline-group-invite-btn"
                    onClick={() => handleDeclineGroupInvite(group._id)}
                  >
                    {t("groups.decline")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {groups.length > 0 ? (
        <div className="groups-list">
          {groups.map((group) => (
            <div
              className="group-card"
              key={group._id}
              onClick={() => navigate(`/groups/${group._id}`)}
            >
              <div className="group-avatar">
                {group.avatar?.filePath ? (
                  <img
                    src={`${API_URL}${group.avatar.filePath}`}
                    alt={group.name}
                  />
                ) : (
                  group.name?.[0] || "G"
                )}
              </div>

              <div className="group-info">
                <h3>{group.name}</h3>
                <p>{group.description || t("groups.noDescription")}</p>
                <span>
                  {group.university && t("groups.privacy.official")}
                  {!group.university && group.privacy === "public" && t("groups.privacy.public")}
                  {group.privacy === "friends" && t("groups.privacy.friends")}
                  {group.privacy === "link" && t("groups.privacy.link")}
                  {" • "}
                  {plural(group.members?.length || 0, "member")}
                </span>

                <FriendsInGroup group={group} friends={friends} />

                {group.privacy === "link" && group.inviteCode && (
                  <div className="group-invite-row">
                    <input
                      type="text"
                      value={`${window.location.origin}/groups/invite/${group.inviteCode}`}
                      readOnly
                    />

                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(
                          `${window.location.origin}/groups/invite/${group.inviteCode}`,
                        );

                        showToast(t("groups.linkCopied"));
                      }}
                    >
                      {t("groups.copy")}
                    </button>
                  </div>
                )}
              </div>

              {group.owner?._id === user?.id ||
              group.owner?.id === user?.id ? (
                <div className="group-owner-actions">
                  <button
                    type="button"
                    className="edit-group-btn"
                    onClick={(event) => {
                      event.stopPropagation();
                      openEditGroupModal(group);
                    }}
                  >
                    {t("common.edit")}
                  </button>

                  <button
                    type="button"
                    className="delete-group-btn"
                    onClick={(event) => {
                      event.stopPropagation();
                      setGroupActionModal({
                        type: "delete",
                        groupId: group._id,
                        title: t("groups.deleteTitle"),
                        text: t("groups.deleteText"),
                      });
                    }}
                  >
                    {t("common.delete")}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="leave-group-btn"
                  onClick={(event) => {
                    event.stopPropagation();
                    setGroupActionModal({
                      type: "leave",
                      groupId: group._id,
                      title: t("groups.leaveTitle"),
                      text: t("groups.leaveText"),
                    });
                  }}
                >
                  {t("groups.leave")}
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="profile-empty-state">
          {t("groups.notMember")}{" "}
          <button type="button" className="groups-empty-link" onClick={onDiscover}>
            {t("groups.discoverGroups")}
          </button>
        </div>
      )}
    </div>
  );
}

export default MyGroupsTab;
