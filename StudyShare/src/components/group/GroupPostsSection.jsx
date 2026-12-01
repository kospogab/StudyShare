import { FiMessageSquare, FiHeart } from "react-icons/fi";
import { API_URL } from "../../config";
import { plural, countComments, countLikes } from "../../utils/counts";

function GroupPostsSection({
  user,
  groupPosts,
  setGroupPostModalOpen,
  setGroupCommentsPost,
  isOwner,
  canPost = true,
  handleDeleteGroupPost,
  handleLikeGroupPost,
  handleDownloadGroupPostFile,
}) {
  return (
    <div className="group-posts-section">
      <div className="group-members-title-row">
        <h2>Group posts</h2>

        {canPost && (
          <button
            type="button"
            className="add-members-btn"
            onClick={() => setGroupPostModalOpen(true)}
          >
            Create post
          </button>
        )}
      </div>

      {groupPosts.length > 0 ? (
        <div className="group-posts-list">
          {groupPosts.map((post) => {
            const isPostOwner =
              post.author?._id === user?.id || post.author?.id === user?.id;

            const isGroupPostLiked = (post.likedBy || []).some(
              (id) => id.toString() === user?.id,
            );

            return (
              <div className="group-post-card" key={post._id}>
                <div className="group-post-top-row">
                  <div className="group-post-author">
                    <div className="friend-avatar">
                      {post.author?.avatar?.filePath ? (
                        <img
                          src={`${API_URL}${post.author.avatar.filePath}`}
                          alt={post.author.fullName}
                        />
                      ) : (
                        post.author?.fullName?.[0] || "S"
                      )}
                    </div>

                    <div>
                      <h3>{post.author?.fullName || "Student"}</h3>
                      <p>
                        {post.author?.university || "University"} •{" "}
                        {post.author?.fieldOfStudy || "Field of study"}
                      </p>
                    </div>
                  </div>

                  {(isOwner || isPostOwner) && (
                    <button
                      type="button"
                      className="delete-group-post-btn"
                      onClick={() => handleDeleteGroupPost(post._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>

                <h3>{post.title}</h3>
                <p>{post.content}</p>

                {post.file?.filePath && (
                  <button
                    type="button"
                    className="comment-file download-file-btn"
                    onClick={() =>
                      handleDownloadGroupPostFile(
                        post._id,
                        post.file.originalName,
                      )
                    }
                  >
                    {post.file.originalName}
                  </button>
                )}

                <div className="group-post-actions">
                  <button
                    type="button"
                    className="group-post-action-btn"
                    onClick={() => setGroupCommentsPost(post)}
                  >
                    <FiMessageSquare className="group-post-action-icon" />
                    <span>{plural(countComments(post), "comment")}</span>
                  </button>

                  <button
                    type="button"
                    className={
                      isGroupPostLiked
                        ? "group-post-action-btn liked"
                        : "group-post-action-btn"
                    }
                    onClick={() => handleLikeGroupPost(post._id)}
                  >
                    <FiHeart
                      className={
                        isGroupPostLiked
                          ? "group-post-action-icon filled"
                          : "group-post-action-icon"
                      }
                    />
                    <span>{plural(countLikes(post), "like")}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="profile-empty-state">
          No posts in this group yet.
        </div>
      )}
    </div>
  );
}

export default GroupPostsSection;
