import { FiBookmark, FiMessageSquare, FiHeart } from "react-icons/fi";
import { API_URL } from "../config";
import UserLink from "./UserLink";
import FileTypeIcon from "./FileTypeIcon";
import { useT } from "../i18n/useLanguage";

function PostCard({
  postId,
  author,
  name,
  avatar,
  meta,
  time,
  title,
  text,
  tags,
  onTagClick,
  comments,
  likes,
  hasFile,
  file,
  isSaved,
  onToggleSave,
  likedBy,
  currentUserId,
  onLike,
  onOpenComments,
  isOwner,
  onDelete,
}) {
  const t = useT();
  const isLiked = likedBy?.some((id) => id.toString() === currentUserId);
  return (
    <article className="community-post">
      <UserLink user={author} className="post-avatar">
        {avatar?.filePath ? (
          <img src={`${API_URL}${avatar.filePath}`} alt={name} />
        ) : (
          name?.[0] || "S"
        )}
      </UserLink>

      <div className="post-body">
        <div className="post-top">
          <div>
            <h3><UserLink user={author}>{name}</UserLink></h3>
            <p>{meta}</p>
          </div>

          <div className="post-top-actions">
            <span>{time}</span>

            {isOwner && (
              <button className="delete-post-btn" onClick={onDelete}>
                {t("common.delete")}
              </button>
            )}
          </div>
        </div>

        <h4>{title}</h4>
        <p className="post-description">{text}</p>

        <div className="post-tags">
          {tags.map((tag) => (
            <button
              type="button"
              key={tag}
              title={t("postCard.showTag", { tag })}
              onClick={() => onTagClick?.(tag.toLowerCase())}
            >
              {tag}
            </button>
          ))}
        </div>

        {file?.filePath && (
          <a
            className="post-attachment"
            href={`${API_URL}/api/posts/${postId}/download`}
          >
            <FileTypeIcon name={file.originalName} />
            <span>{file.originalName}</span>
          </a>
        )}

        <div className="post-bottom">
          <div className="post-actions">
            <button
              type="button"
              className="post-action-btn"
              onClick={onOpenComments}
            >
              <FiMessageSquare />
              {comments}
            </button>

            <button
              type="button"
              className={`post-action-btn ${isLiked ? "liked" : ""}`}
              onClick={onLike}
            >
              <FiHeart />
              {likes}
            </button>
          </div>

          <div className="post-right-icons">
            {hasFile && <FileTypeIcon name={file?.originalName} className="post-file-indicator" />}
            <button
              type="button"
              className={`bookmark-btn ${isSaved ? "saved" : ""}`}
              onClick={onToggleSave}
              aria-label={isSaved ? t("postCard.unsave") : t("postCard.save")}
              title={isSaved ? t("postCard.unsave") : t("postCard.save")}
            >
              <FiBookmark />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default PostCard;
