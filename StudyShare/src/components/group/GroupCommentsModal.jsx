import { API_URL } from "../../config";

function GroupCommentsModal({
  user,
  groupCommentsPost,
  setGroupCommentsPost,
  newGroupComment,
  setNewGroupComment,
  isOwner,
  handleAddGroupPostComment,
  handleDeleteGroupPostComment,
  handleDownloadGroupCommentFile,
}) {
  return (
    <div className="modal-overlay">
      <div className="auth-modal group-modal">
        <button
          className="modal-close"
          onClick={() => setGroupCommentsPost(null)}
        >
          ×
        </button>

        <h2>Comments</h2>
        <p>{groupCommentsPost.title}</p>

        <div className="group-comments-list">
          {groupCommentsPost.comments?.length > 0 ? (
            groupCommentsPost.comments.map((comment) => (
              <div className="group-comment-card" key={comment._id}>
                <div className="friend-avatar">
                  {comment.author?.avatar?.filePath ? (
                    <img
                      src={`${API_URL}${comment.author.avatar.filePath}`}
                      alt={comment.author.fullName}
                    />
                  ) : (
                    comment.author?.fullName?.[0] || "S"
                  )}
                </div>

                <div className="group-comment-content">
                  <div className="comment-header-row">
                    <h3>{comment.author?.fullName || "Student"}</h3>

                    {(isOwner ||
                      comment.author?._id === user?.id ||
                      comment.author?.id === user?.id) && (
                      <button
                        type="button"
                        className="delete-comment-btn"
                        onClick={() =>
                          handleDeleteGroupPostComment(comment._id)
                        }
                      >
                        Delete
                      </button>
                    )}
                  </div>

                  <p>{comment.text}</p>

                  {comment.file?.filePath && (
                    <button
                      type="button"
                      className="comment-file download-file-btn"
                      onClick={() =>
                        handleDownloadGroupCommentFile(
                          groupCommentsPost._id,
                          comment._id,
                          comment.file.originalName,
                        )
                      }
                    >
                      {comment.file.originalName}
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="profile-empty-state small">
              No comments yet.
            </div>
          )}
        </div>

        <form onSubmit={handleAddGroupPostComment}>
          <input
            type="text"
            placeholder="Write a comment..."
            value={newGroupComment.text}
            maxLength={300}
            onChange={(event) =>
              setNewGroupComment({
                ...newGroupComment,
                text: event.target.value,
              })
            }
          />

          <p className="form-hint">
            {newGroupComment.text.length}/300 characters
          </p>

          <div className="file-upload-box">
            <label className="file-upload-btn" htmlFor="group-comment-file">
              Choose file
            </label>

            <span className="file-upload-name">
              {newGroupComment.file
                ? newGroupComment.file.name
                : "No file selected"}
            </span>

            <input
              id="group-comment-file"
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip"
              onChange={(event) =>
                setNewGroupComment({
                  ...newGroupComment,
                  file: event.target.files[0],
                })
              }
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default GroupCommentsModal;
