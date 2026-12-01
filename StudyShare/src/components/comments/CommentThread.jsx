import { useState } from "react";
import CommentItem from "./CommentItem";
import CommentComposer from "./CommentComposer";
import { isSameAuthor } from "./commentUtils";

// A top-level comment with its replies and the reply input.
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
}) {
  const replies = comment.replies || [];
  const [showReplies, setShowReplies] = useState(false);
  // text the reply field starts with ("@Name "), null = reply field closed
  const [replyDraft, setReplyDraft] = useState(null);

  const startReply = (target) => {
    setReplyDraft(`@${target.author?.fullName || "Student"} `);
  };

  return (
    <div className="cm-thread">
      <CommentItem
        item={comment}
        grouped={grouped}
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
                ? "Hide replies"
                : `View ${replies.length} ${replies.length === 1 ? "reply" : "replies"}`}
            </button>
          )}

          {showReplies &&
            replies.map((reply, index) => (
              <CommentItem
                key={reply._id}
                item={reply}
                small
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
              placeholder="Write a reply..."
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
