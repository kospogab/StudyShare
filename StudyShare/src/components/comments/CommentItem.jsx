import { useEffect, useState } from "react";
import { FiPaperclip } from "react-icons/fi";
import Avatar from "../Avatar";
import { formatPostTime } from "../../utils/formatPostTime";
import { renderCommentText } from "../../utils/renderCommentText";

// One comment or reply. "grouped" = same author as the message right above,
// then the avatar and the name are hidden so the messages read as one block.
function CommentItem({
  item,
  grouped = false,
  small = false,
  canDelete = false,
  onDelete,
  onReply,
  fileHref,
  onDownloadFile,
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // "Delete" asks for a second click; the question disappears after 3 seconds
  useEffect(() => {
    if (!confirmingDelete) return;
    const timer = setTimeout(() => setConfirmingDelete(false), 3000);
    return () => clearTimeout(timer);
  }, [confirmingDelete]);

  const author = item.author;
  const file = item.file?.filePath ? item.file : null;

  return (
    <div
      className={`cm-item ${grouped ? "cm-item--grouped" : ""} ${small ? "cm-item--small" : ""}`}
    >
      <div className="cm-avatar-col">
        {!grouped && <Avatar user={author} size={small ? 28 : 36} />}
      </div>

      <div className="cm-body">
        {!grouped && (
          <div className="cm-meta">
            <span className="cm-author">{author?.fullName || "Deleted user"}</span>
            <span className="cm-time">{formatPostTime(item.createdAt)}</span>
          </div>
        )}

        <p className="cm-text">{renderCommentText(item.text)}</p>

        {file &&
          (fileHref ? (
            <a className="cm-file" href={fileHref(item)} target="_blank" rel="noreferrer">
              <FiPaperclip />
              <span>{file.originalName}</span>
            </a>
          ) : (
            <button type="button" className="cm-file" onClick={() => onDownloadFile?.(item)}>
              <FiPaperclip />
              <span>{file.originalName}</span>
            </button>
          ))}

        {(onReply || canDelete) && (
          <div className="cm-actions">
            {onReply && (
              <button type="button" className="cm-action" onClick={onReply}>
                Reply
              </button>
            )}

            {canDelete && (
              <button
                type="button"
                className={`cm-action cm-action--danger ${confirmingDelete ? "is-confirming" : ""}`}
                onClick={() => (confirmingDelete ? onDelete() : setConfirmingDelete(true))}
              >
                {confirmingDelete ? "Click again to delete" : "Delete"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default CommentItem;
