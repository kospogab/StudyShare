function EditGroupModal({
  setEditGroupModalOpen,
  setEditingGroup,
  editGroupData,
  setEditGroupData,
  handleUpdateGroup,
}) {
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

        <h2>Edit group</h2>
        <p>Update your group information.</p>

        <form onSubmit={handleUpdateGroup}>
          <label>Group name</label>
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

          <label>Description</label>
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

          <label>Avatar</label>

          <div className="file-upload-box">
            <label className="file-upload-btn" htmlFor="edit-group-avatar">
              Choose avatar
            </label>

            <span className="file-upload-name">
              {editGroupData.avatar
                ? editGroupData.avatar.name
                : "No file selected"}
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
            Save changes
          </button>
        </form>
      </div>
    </div>
  );
}

export default EditGroupModal;
