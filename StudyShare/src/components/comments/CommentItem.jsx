import { useEffect, useState } from "react";
import Avatar from "../Avatar";
import { formatPostTime } from "../../utils/formatPostTime";
import { renderCommentText } from "../../utils/renderCommentText";
import UserLink from "../UserLink";
import FileTypeIcon from "../FileTypeIcon";
import { useT } from "../../i18n/useLanguage";

function CommentItem({
  item,
  grouped = false,
  small = false,
  highlighted = false,
  canDelete = false,
  onDelete,
  onReply,
  fileHref,
  onDownloadFile,
}) {
  const t = useT();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (!confirmingDelete) return;
    const timer = setTimeout(() => setConfirmingDelete(false), 3000);
    return () => clearTimeout(timer);
  }, [confirmingDelete]);

  const author = item.author;
  const file = item.file?.filePath ? item.file : null;

  return (
    <div
      data-comment-id={item._id}
      className={`cm-item ${grouped ? "cm-item--grouped" : ""} ${small ? "cm-item--small" : ""} ${
        highlighted ? "cm-item--highlight" : ""
      }`}
    >
      <div className="cm-avatar-col">
        {!grouped && (
          <UserLink user={author} className="cm-avatar-link">
            <Avatar user={author} size={small ? 28 : 36} />
          </UserLink>
        )}
      </div>

      <div className="cm-body">
        {!grouped && (
          <div className="cm-meta">
            <UserLink user={author} className="cm-author">{author?.fullName || t("common.deletedUser")}</UserLink>
            <span className="cm-time">{formatPostTime(item.createdAt)}</span>
          </div>
        )}

        <p className="cm-text">{renderCommentText(item.text)}</p>

        {file &&
          (fileHref ? (
            <a className="cm-file" href={fileHref(item)} target="_blank" rel="noreferrer">
              <FileTypeIcon name={file.originalName} />
              <span>{file.originalName}</span>
            </a>
          ) : (
            <button type="button" className="cm-file" onClick={() => onDownloadFile?.(item)}>
              <FileTypeIcon name={file.originalName} />
              <span>{file.originalName}</span>
            </button>
          ))}

        {(onReply || canDelete) && (
          <div className="cm-actions">
            {onReply && (
              <button type="button" className="cm-action" onClick={onReply}>
                {t("comments.reply")}
              </button>
            )}

            {canDelete && (
              <button
                type="button"
                className={`cm-action cm-action--danger ${confirmingDelete ? "is-confirming" : ""}`}
                onClick={() => (confirmingDelete ? onDelete() : setConfirmingDelete(true))}
              >
                {confirmingDelete ? t("comments.confirmDelete") : t("common.delete")}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default CommentItem;
