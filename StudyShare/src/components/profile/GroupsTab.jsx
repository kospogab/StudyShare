import { useNavigate } from "react-router-dom";
import { API_URL } from "../../config";

function GroupsTab({
  user,
  setToastMessage,
  setGroupActionModal,
  groupInvites,
  openEditGroupModal,
  groups,
  setGroupModalOpen,
  handleAcceptGroupInvite,
  handleDeclineGroupInvite,
  loadFriendsForGroupCreate,
}) {
  const navigate = useNavigate();

  return (
    <div className="profile-tab-content">
      <div className="profile-tab-title-row">
        <div>
          <h2>Groups</h2>
          <p>Create study groups and manage your memberships.</p>
        </div>

        <button
          type="button"
          className="profile-save-btn small"
          onClick={() => {
            loadFriendsForGroupCreate();
            setGroupModalOpen(true);
          }}
        >
          Create group
        </button>
      </div>

      {groupInvites.length > 0 && (
        <div className="group-invitations-section">
          <h3 className="friends-section-title">Group invitations</h3>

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
                  <p>{group.description || "No description"}</p>
                  <span>
                    Invited by {group.owner?.fullName || "Deleted user"}
                  </span>
                </div>

                <div className="group-invite-actions">
                  <button
                    type="button"
                    className="accept-group-invite-btn"
                    onClick={() => handleAcceptGroupInvite(group._id)}
                  >
                    Accept
                  </button>

                  <button
                    type="button"
                    className="decline-group-invite-btn"
                    onClick={() => handleDeclineGroupInvite(group._id)}
                  >
                    Decline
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
                <p>{group.description || "No description"}</p>
                <span>
                  {group.privacy === "public" && "Public"}
                  {group.privacy === "friends" && "Friends only"}
                  {group.privacy === "link" && "Link only"}
                  {" • "}
                  {group.members?.length || 0} members
                </span>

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

                        setToastMessage("Invite link copied!");

                        setTimeout(() => {
                          setToastMessage("");
                        }, 2500);
                      }}
                    >
                      Copy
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
                    Edit
                  </button>

                  <button
                    type="button"
                    className="delete-group-btn"
                    onClick={(event) => {
                      event.stopPropagation();
                      setGroupActionModal({
                        type: "delete",
                        groupId: group._id,
                        title: "Delete group?",
                        text: "Are you sure you want to delete this group? This action cannot be undone.",
                      });
                    }}
                  >
                    Delete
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
                      title: "Leave group?",
                      text: "Are you sure you want to leave this group?",
                    });
                  }}
                >
                  Leave
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="profile-empty-state">
          You are not a member of any group yet.
        </div>
      )}
    </div>
  );
}

export default GroupsTab;
