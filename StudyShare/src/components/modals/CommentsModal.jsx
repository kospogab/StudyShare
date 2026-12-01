import { FiFileText } from "react-icons/fi";
import { API_URL } from "../../config";
import { renderCommentText } from "../../utils/renderCommentText";

function CommentsModal({
  user,
  handleAddComment,
  handleAddReply,
  commentsModalPost,
  setCommentsModalPost,
  newComment,
  setNewComment,
  replyForms,
  setReplyForms,
  openReplies,
  toggleReplies,
  handleDeleteComment,
  handleDeleteReply,
}) {
  return (
    <div className="modal-overlay">
      <div className="comments-modal">
        <button
          className="modal-close"
          onClick={() => setCommentsModalPost(null)}
        >
          ×
        </button>

        <div className="comments-modal-header">
          <h2>Comments</h2>
          <p>{commentsModalPost.title}</p>
        </div>

        <div className="comments-scroll-area">
          {commentsModalPost.comments?.length > 0 ? (
            commentsModalPost.comments.map((comment) => (
              <div className="comment-card" key={comment._id}>
                <div className="comment-main">
                  <div className="comment-avatar">
                    {comment.author?.fullName?.[0] || "S"}
                  </div>

                  <div className="comment-content">
                    <div className="comment-header-row">
                      <h3>{comment.author?.fullName || "Student"}</h3>

                      {(comment.author?._id === user?.id ||
                        comment.author?.id === user?.id) && (
                        <button
                          type="button"
                          className="delete-comment-btn"
                          onClick={() => handleDeleteComment(comment._id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>

                    <p>{renderCommentText(comment.text)}</p>

                    {comment.file?.filePath && (
                      <a
                        className="comment-file"
                        href={`${API_URL}/uploads/${comment.file.fileName}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <FiFileText />
                        {comment.file.originalName}
                      </a>
                    )}

                    <button
                      type="button"
                      className="reply-toggle-btn"
                      onClick={() =>
                        setReplyForms({
                          ...replyForms,
                          [comment._id]: {
                            open: true,
                            text: `@${comment.author?.fullName || "Student"} `,
                            file: replyForms[comment._id]?.file || null,
                          },
                        })
                      }
                    >
                      Reply
                    </button>
                  </div>
                </div>

                {comment.replies?.length > 0 && (
                  <button
                    type="button"
                    className="view-replies-btn"
                    onClick={() => toggleReplies(comment._id)}
                  >
                    {openReplies[comment._id]
                      ? "Hide replies"
                      : `View ${comment.replies.length} ${
                          comment.replies.length === 1 ? "reply" : "replies"
                        }`}
                  </button>
                )}

                {openReplies[comment._id] &&
                  comment.replies?.length > 0 && (
                    <div className="replies-list youtube-replies-list">
                      {comment.replies.map((reply) => (
                        <div
                          className="reply-card youtube-reply-card"
                          key={reply._id}
                        >
                          <div className="comment-avatar small">
                            {reply.author?.fullName?.[0] || "S"}
                          </div>

                          <div className="comment-content">
                            <div className="comment-header-row">
                              <h3>{reply.author?.fullName || "Student"}</h3>

                              {(reply.author?._id === user?.id ||
                                reply.author?.id === user?.id) && (
                                <button
                                  type="button"
                                  className="delete-comment-btn"
                                  onClick={() =>
                                    handleDeleteReply(
                                      comment._id,
                                      reply._id,
                                    )
                                  }
                                >
                                  Delete
                                </button>
                              )}
                            </div>

                            <p>{renderCommentText(reply.text)}</p>

                            {reply.file?.filePath && (
                              <a
                                className="comment-file"
                                href={`${API_URL}/uploads/${reply.file.fileName}`}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <FiFileText />
                                {reply.file.originalName}
                              </a>
                            )}

                            <button
                              type="button"
                              className="reply-toggle-btn"
                              onClick={() =>
                                setReplyForms({
                                  ...replyForms,
                                  [comment._id]: {
                                    open: true,
                                    text: `@${reply.author?.fullName || "Student"} `,
                                    file: null,
                                  },
                                })
                              }
                            >
                              Reply
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                {replyForms[comment._id]?.open && (
                  <form
                    className="reply-form-box"
                    onSubmit={(event) => handleAddReply(event, comment._id)}
                  >
                    <input
                      type="text"
                      placeholder="Write a reply..."
                      value={replyForms[comment._id]?.text || ""}
                      maxLength={300}
                      onChange={(event) =>
                        setReplyForms({
                          ...replyForms,
                          [comment._id]: {
                            ...replyForms[comment._id],
                            text: event.target.value,
                          },
                        })
                      }
                    />

                    <p className="form-hint">
                      {(replyForms[comment._id]?.text || "").length}/300
                      characters
                    </p>

                    <label className="comment-file-upload small-upload">
                      <span>Choose file</span>
                      <strong>
                        {replyForms[comment._id]?.file
                          ? replyForms[comment._id].file.name
                          : "No file selected"}
                      </strong>

                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip"
                        onChange={(event) =>
                          setReplyForms({
                            ...replyForms,
                            [comment._id]: {
                              ...replyForms[comment._id],
                              file: event.target.files[0],
                            },
                          })
                        }
                      />
                    </label>

                    <button type="submit">Send reply</button>
                  </form>
                )}
              </div>
            ))
          ) : (
            <div className="no-comments-state">
              <h3>No comments yet</h3>
              <p>Be the first to reply to this post.</p>
            </div>
          )}
        </div>

        <form className="new-comment-form" onSubmit={handleAddComment}>
          <input
            type="text"
            placeholder="Write a comment..."
            value={newComment.text}
            maxLength={300}
            onChange={(event) =>
              setNewComment({ ...newComment, text: event.target.value })
            }
          />

          <p className="form-hint">
            {newComment.text.length}/300 characters
          </p>

          <label className="comment-file-upload">
            <span>Choose file</span>
            <strong>
              {newComment.file ? newComment.file.name : "No file selected"}
            </strong>

            <input
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip"
              onChange={(event) =>
                setNewComment({
                  ...newComment,
                  file: event.target.files[0],
                })
              }
            />
          </label>

          <button type="submit">Send</button>
        </form>
      </div>
    </div>
  );
}

export default CommentsModal;
