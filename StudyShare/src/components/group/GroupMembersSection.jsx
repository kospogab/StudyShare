import { API_URL } from "../../config";
import { formatStudyMeta } from "../../utils/studyLevels";
import UserLink from "../UserLink";
import { useT } from "../../i18n/useLanguage";

function GroupMembersSection({
  group,
  setAddMembersModalOpen,
  setGroupPageActionModal,
  isOwner,
  ownerId,
  loadFriendsForGroup,
  friendIds,
}) {
  const t = useT();
  return (
    <div className="group-members-section">
      <div className="group-members-title-row">
        <h2>{t("groupPage.members")}</h2>

        {isOwner && (
          <button
            type="button"
            className="add-members-btn"
            onClick={() => {
              setAddMembersModalOpen(true);
              loadFriendsForGroup();
            }}
          >
            {t("groupPage.inviteMembers")}
          </button>
        )}
      </div>

      <div className="group-members-list">
        {group.members?.map((member) => {
          const memberId = (member._id || member.id || "").toString();
          const isMemberOwner = memberId === ownerId;

          return (
            <div className="group-member-card" key={memberId}>
              <UserLink user={member} className="friend-avatar">
                {member?.avatar?.filePath ? (
                  <img
                    src={`${API_URL}${member.avatar.filePath}`}
                    alt={member?.fullName || t("common.deletedUser")}
                  />
                ) : (
                  member?.fullName?.[0] || "D"
                )}
              </UserLink>

              <div>
                <h3><UserLink user={member}>{member?.fullName || t("common.deletedUser")}</UserLink></h3>
                <p>
                  {member?.university || t("common.university")} •{" "}
                  {formatStudyMeta(member)}
                </p>
              </div>

              {(friendIds?.has(memberId) || isMemberOwner) && (
                <div className="member-badges">
                  {friendIds?.has(memberId) && <span className="friend-badge">{t("groupPage.friendBadge")}</span>}
                  {isMemberOwner && <span className="owner-badge">{t("groupPage.owner")}</span>}
                </div>
              )}

              {isOwner && !isMemberOwner && (
                <button
                  type="button"
                  className="remove-member-btn"
                  onClick={() =>
                    setGroupPageActionModal({
                      type: "removeMember",
                      memberId,
                      title: t("groupPage.removeTitle"),
                      text: t("groupPage.removeText"),
                    })
                  }
                >
                  {t("groupPage.remove")}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default GroupMembersSection;
