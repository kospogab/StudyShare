function CreateGroupPostModal({
  setGroupPostModalOpen,
  newGroupPost,
  setNewGroupPost,
  handleCreateGroupPost,
}) {
  return (
    <div className="modal-overlay">
      <div className="auth-modal group-modal">
        <button
          className="modal-close"
          onClick={() => setGroupPostModalOpen(false)}
        >
          ×
        </button>

        <h2>Create group post</h2>
        <p>Share materials or questions with this group.</p>

        <form onSubmit={handleCreateGroupPost}>
          <label>Post title</label>
          <input
            type="text"
            value={newGroupPost.title}
            maxLength={340}
            onChange={(event) =>
              setNewGroupPost({
                ...newGroupPost,
                title: event.target.value,
              })
            }
          />

          <p className="form-hint">
            {newGroupPost.title.length}/340 characters
          </p>

          <label>Content</label>
          <textarea
            value={newGroupPost.content}
            maxLength={340}
            onChange={(event) =>
              setNewGroupPost({
                ...newGroupPost,
                content: event.target.value,
              })
            }
          />

          <p className="form-hint">
            {newGroupPost.content.length}/340 characters
          </p>

          <label>Attachment</label>

          <div className="file-upload-box">
            <label className="file-upload-btn" htmlFor="group-post-file">
              Choose file
            </label>

            <span className="file-upload-name">
              {newGroupPost.file
                ? newGroupPost.file.name
                : "No file selected"}
            </span>

            <input
              id="group-post-file"
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip"
              onChange={(event) =>
                setNewGroupPost({
                  ...newGroupPost,
                  file: event.target.files[0],
                })
              }
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            Publish post
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateGroupPostModal;
