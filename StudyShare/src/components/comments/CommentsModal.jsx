import { useEffect, useRef } from "react";
import { FiMessageSquare, FiX } from "react-icons/fi";
import CommentThread from "./CommentThread";
import CommentComposer from "./CommentComposer";
import { isSameAuthor } from "./commentUtils";
import { useT } from "../../i18n/useLanguage";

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
  highlightId,
}) {
  const t = useT();
  const listRef = useRef(null);
  const previousCount = useRef(comments.length);

  useEffect(() => {
    if (!highlightId || !listRef.current) return;
    const target = listRef.current.querySelector(`[data-comment-id="${highlightId}"]`);
    target?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [highlightId]);

  useEffect(() => {
    if (comments.length > previousCount.current && listRef.current) {
      listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }
    previousCount.current = comments.length;
  }, [comments.length]);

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
      <div
        className="cm-modal"
        role="dialog"
        aria-label={t("comments.title")}
        onClickCapture={(event) => {
          if (event.target.closest?.("a.user-link")) onClose();
        }}
      >
        <header className="cm-header">
          <div className="cm-header-text">
            <h2>
              {t("comments.title")} <span className="cm-count">{total}</span>
            </h2>
            <p title={postTitle}>{postTitle}</p>
          </div>

          <button type="button" className="cm-close-btn" onClick={onClose} aria-label={t("comments.close")}>
            <FiX />
          </button>
        </header>

        <div className="cm-list" ref={listRef}>
          {comments.length === 0 ? (
            <div className="cm-empty">
              <FiMessageSquare />
              <h3>{t("comments.emptyTitle")}</h3>
              <p>{t("comments.emptyText")}</p>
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
                  highlightId={highlightId}
                />
              );
            })
          )}
        </div>

        {user ? (
          <CommentComposer user={user} onSubmit={onAddComment} />
        ) : (
          <div className="cm-login-hint">
            <span>{t("comments.loginHint")}</span>
            <button type="button" onClick={onLoginClick}>
              {t("common.logIn")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default CommentsModal;
