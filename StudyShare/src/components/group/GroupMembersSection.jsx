import { API_URL } from "../../config";

function GroupMembersSection({
  group,
  setAddMembersModalOpen,
  setGroupPageActionModal,
  isOwner,
  ownerId,
  loadFriendsForGroup,
}) {
  return (
    <div className="group-members-section">
      <div className="group-members-title-row">
        <h2>Members</h2>

        {isOwner && (
          <button
            type="button"
            className="add-members-btn"
            onClick={() => {
              setAddMembersModalOpen(true);
              loadFriendsForGroup();
            }}
          >
            Invite members
          </button>
        )}
      </div>

      <div className="group-members-list">
        {group.members?.map((member) => {
          const memberId = (member._id || member.id || "").toString();
          const isMemberOwner = memberId === ownerId;

          return (
            <div className="group-member-card" key={memberId}>
              <div className="friend-avatar">
                {member?.avatar?.filePath ? (
                  <img
                    src={`${API_URL}${member.avatar.filePath}`}
                    alt={member?.fullName || "Deleted user"}
                  />
                ) : (
                  member?.fullName?.[0] || "D"
                )}
              </div>

              <div>
                <h3>{member?.fullName || "Deleted user"}</h3>
                <p>
                  {member?.university || "University"} •{" "}
                  {member?.fieldOfStudy || "Field of study"}
                </p>
              </div>

              {isMemberOwner && <span className="owner-badge">Owner</span>}

              {isOwner && !isMemberOwner && (
                <button
                  type="button"
                  className="remove-member-btn"
                  onClick={() =>
                    setGroupPageActionModal({
                      type: "removeMember",
                      memberId,
                      title: "Remove member?",
                      text: "Are you sure you want to remove this member from the group?",
                    })
                  }
                >
                  Remove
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
