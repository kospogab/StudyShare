import { useState } from "react";
import CommentItem from "./CommentItem";
import CommentComposer from "./CommentComposer";
import { isSameAuthor } from "./commentUtils";
import { useT } from "../../i18n/useLanguage";

function CommentThread({
  comment,
  grouped,
  user,
  allowReplies,
  canDelete,
  onDeleteComment,
  onDeleteReply,
  onAddReply,
  fileHref,
  onDownloadFile,
  highlightId,
}) {
  const t = useT();
  const replies = comment.replies || [];
  const [showReplies, setShowReplies] = useState(() => replies.some((reply) => reply._id === highlightId));
  const [replyDraft, setReplyDraft] = useState(null);

  const startReply = (target) => {
    setReplyDraft(`@${target.author?.fullName || t("common.student")} `);
  };

  return (
    <div className="cm-thread">
      <CommentItem
        item={comment}
        grouped={grouped}
        highlighted={comment._id === highlightId}
        canDelete={canDelete(comment)}
        onDelete={() => onDeleteComment(comment._id)}
        onReply={allowReplies && user ? () => startReply(comment) : undefined}
        fileHref={fileHref}
        onDownloadFile={onDownloadFile}
      />

      {allowReplies && (replies.length > 0 || replyDraft !== null) && (
        <div className="cm-replies">
          {replies.length > 0 && (
            <button
              type="button"
              className="cm-replies-toggle"
              onClick={() => setShowReplies((open) => !open)}
            >
              <span className="cm-replies-line" />
              {showReplies
                ? t("comments.hideReplies")
                : t("comments.viewReplies", { count: replies.length })}
            </button>
          )}

          {showReplies &&
            replies.map((reply, index) => (
              <CommentItem
                key={reply._id}
                item={reply}
                small
                highlighted={reply._id === highlightId}
                grouped={index > 0 && isSameAuthor(replies[index - 1], reply)}
                canDelete={canDelete(reply)}
                onDelete={() => onDeleteReply(comment._id, reply._id)}
                onReply={user ? () => startReply(reply) : undefined}
                fileHref={fileHref}
                onDownloadFile={onDownloadFile}
              />
            ))}

          {replyDraft !== null && (
            <CommentComposer
              key={replyDraft}
              user={user}
              compact
              autoFocus
              initialText={replyDraft}
              placeholder={t("comments.writeReply")}
              onCancel={() => setReplyDraft(null)}
              onSubmit={async (reply) => {
                const ok = await onAddReply(comment._id, reply);
                if (ok) setShowReplies(true);
                return ok;
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default CommentThread;
