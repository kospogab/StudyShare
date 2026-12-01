import { useEffect, useRef } from "react";
import { FiMessageSquare, FiX } from "react-icons/fi";
import CommentThread from "./CommentThread";
import CommentComposer from "./CommentComposer";
import { isSameAuthor } from "./commentUtils";

// Comments window used both for Community posts and for group posts.
// Group posts have no replies, so they pass allowReplies={false}.
function CommentsModal({
  postTitle,
  comments = [],
  user,
  allowReplies = true,
  canDelete,
  onClose,
  onAddComment,
  onAddReply,
  onDeleteComment,
  onDeleteReply,
  fileHref,
  onDownloadFile,
  onLoginClick,
}) {
  const listRef = useRef(null);
  const previousCount = useRef(comments.length);

  // scroll down to a comment that was just added
  useEffect(() => {
    if (comments.length > previousCount.current && listRef.current) {
      listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }
    previousCount.current = comments.length;
  }, [comments.length]);

  // Esc closes the window
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const total = comments.reduce(
    (sum, comment) => sum + 1 + (comment.replies?.length || 0),
    0,
  );

  return (
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="cm-modal" role="dialog" aria-label="Comments">
        <header className="cm-header">
          <div className="cm-header-text">
            <h2>
              Comments <span className="cm-count">{total}</span>
            </h2>
            <p title={postTitle}>{postTitle}</p>
          </div>

          <button type="button" className="cm-close-btn" onClick={onClose} aria-label="Close">
            <FiX />
          </button>
        </header>

        <div className="cm-list" ref={listRef}>
          {comments.length === 0 ? (
            <div className="cm-empty">
              <FiMessageSquare />
              <h3>No comments yet</h3>
              <p>Start the discussion — ask a question or share a tip.</p>
            </div>
          ) : (
            comments.map((comment, index) => {
              const previous = comments[index - 1];
              const grouped =
                index > 0 &&
                !(previous.replies?.length > 0) &&
                isSameAuthor(previous, comment);

              return (
                <CommentThread
                  key={comment._id}
                  comment={comment}
                  grouped={grouped}
                  user={user}
                  allowReplies={allowReplies}
                  canDelete={canDelete}
                  onDeleteComment={onDeleteComment}
                  onDeleteReply={onDeleteReply}
                  onAddReply={onAddReply}
                  fileHref={fileHref}
                  onDownloadFile={onDownloadFile}
                />
              );
            })
          )}
        </div>

        {user ? (
          <CommentComposer user={user} onSubmit={onAddComment} />
        ) : (
          <div className="cm-login-hint">
            <span>Log in to join the discussion.</span>
            <button type="button" onClick={onLoginClick}>
              Log in
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default CommentsModal;
