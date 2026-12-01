import { API_URL } from "../../config";

function CreateGroupModal({
  friends,
  setGroupModalOpen,
  newGroup,
  setNewGroup,
  handleCreateGroup,
}) {
  return (
    <div className="modal-overlay">
      <div className="auth-modal group-modal">
        <button
          className="modal-close"
          onClick={() => setGroupModalOpen(false)}
        >
          ×
        </button>

        <h2>Create group</h2>
        <p>Create a group for studying together with your friends.</p>

        <form onSubmit={handleCreateGroup}>
          <label>Group name</label>
          <input
            type="text"
            placeholder="Example: Computer Science 2nd year"
            value={newGroup.name}
            maxLength={80}
            onChange={(event) =>
              setNewGroup({ ...newGroup, name: event.target.value })
            }
          />

          <label>Description</label>
          <textarea
            placeholder="What is this group about?"
            value={newGroup.description}
            maxLength={300}
            onChange={(event) =>
              setNewGroup({ ...newGroup, description: event.target.value })
            }
          />

          <label>Privacy</label>

          <div className="privacy-options">
            {[
              { value: "public", label: "Public" },
              { value: "friends", label: "Friends only" },
              { value: "link", label: "Link only" },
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
              <label>Invite link</label>

              <p>
                The real invitation link will appear after creating the
                group.
              </p>
            </div>
          )}

          <label>Avatar</label>
          <div className="file-upload-box">
            <label className="file-upload-btn" htmlFor="group-avatar">
              Choose avatar
            </label>

            <span className="file-upload-name">
              {newGroup.avatar ? newGroup.avatar.name : "No file selected"}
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

          <label>Add friends</label>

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
              Add friends first to invite them to a group.
            </div>
          )}

          <button type="submit" className="auth-submit-btn">
            Create group
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateGroupModal;
