import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiSearch, FiEdit3, FiHelpCircle, FiClipboard, FiFileText, FiBookmark, FiX } from "react-icons/fi";
import { PiStudentBold } from "react-icons/pi";
import { FaDatabase } from "react-icons/fa";
import { formatPostTime } from "../utils/formatPostTime";
import PostCard from "../components/PostCard";
import CommunitySidebar from "../components/community/CommunitySidebar";
import { plural, countComments, countLikes } from "../utils/counts";

const FILTERS = [
  { id: "all", label: "All posts", icon: <FaDatabase /> },
  { id: "question", label: "Questions", icon: <FiHelpCircle /> },
  { id: "exam", label: "Exam tips", icon: <FiClipboard /> },
  { id: "notes", label: "Notes", icon: <FiFileText /> },
  { id: "saved", label: "Saved", icon: <FiBookmark /> },
  { id: "my", label: "My posts", icon: <PiStudentBold /> },
];
const FILTER_IDS = FILTERS.map((filter) => filter.id);

function CommunityPage({
  posts,
  user,
  onCreatePost,
  onToggleSavePost,
  onLikePost,
  onOpenComments,
  onAskDeletePost,
  onRequireLogin,
  showToast,
  currentTime,
}) {
  // links like /community?filter=notes or /community?search=Politechnika open the page already filtered
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get("search") || "");
  const [activeFilters, setActiveFilters] = useState(() => {
    const fromUrl = searchParams.get("filter");
    return FILTER_IDS.includes(fromUrl) ? [fromUrl] : ["all"];
  });

  const toggleFilter = (filter) => {
    if (filter === "all") {
      setActiveFilters(["all"]);
      return;
    }

    if ((filter === "saved" || filter === "my") && !user) {
      onRequireLogin();
      return;
    }

    setActiveFilters((prevFilters) => {
      const withoutAll = prevFilters.filter((item) => item !== "all");

      if (withoutAll.includes(filter)) {
        const updatedFilters = withoutAll.filter((item) => item !== filter);
        return updatedFilters.length > 0 ? updatedFilters : ["all"];
      }

      return [...withoutAll, filter];
    });
  };

  const savedPostIds = (user?.savedPosts || []).map((id) => id.toString());
  const userId = user?.id || user?._id;

  const filteredPosts = posts.filter((post) => {
    const query = searchQuery.toLowerCase().trim();

    const postText = `
      ${post.title || ""}
      ${post.content || ""}
      ${post.author?.fullName || ""}
      ${post.author?.university || ""}
      ${post.author?.fieldOfStudy || ""}
      ${(post.tags || []).join(" ")}
    `.toLowerCase();

    const matchesSearch = query === "" || postText.includes(query);

    const isMyPost = Boolean(userId) && post.author?._id === userId;

    const selectedFilters = activeFilters.filter((filter) => filter !== "all");

    const categoryFilters = selectedFilters.filter((filter) =>
      ["question", "exam", "notes"].includes(filter),
    );

    const specialFilters = selectedFilters.filter((filter) =>
      ["saved", "my"].includes(filter),
    );

    const matchesCategory =
      categoryFilters.length === 0 || categoryFilters.includes(post.category);

    const matchesSpecial =
      specialFilters.length === 0 ||
      specialFilters.every((filter) => {
        if (filter === "saved") {
          return savedPostIds.includes(post._id);
        }

        if (filter === "my") {
          return isMyPost;
        }

        return true;
      });

    const matchesFilter =
      activeFilters.includes("all") || (matchesCategory && matchesSpecial);

    return matchesSearch && matchesFilter;
  });

  const isFiltered = searchQuery.trim() !== "" || !activeFilters.includes("all");

  return (
    <section className="community-page">
      <div className="community-left">
        <div className="community-header">
          <h1>Community</h1>
          <p>
            Ask questions, share notes, and connect with students{" "}
            <br />
            from your university and program.
          </p>
        </div>

        <div className="community-search-row">
          <div className="community-search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search posts, topics, universities or #tags..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />

            {searchQuery && (
              <button
                type="button"
                className="community-search-clear"
                aria-label="Clear search"
                onClick={() => setSearchQuery("")}
              >
                <FiX />
              </button>
            )}
          </div>

          <button className="community-create-btn" onClick={onCreatePost}>
            <FiEdit3 />
            Create post
          </button>
        </div>

        <div className="community-tabs">
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              className={`community-tab ${activeFilters.includes(filter.id) ? "active" : ""}`}
              onClick={() => toggleFilter(filter.id)}
            >
              {filter.icon}
              {filter.label}
            </button>
          ))}
        </div>

        {isFiltered && (
          <p className="community-results-info">
            {filteredPosts.length} {filteredPosts.length === 1 ? "post" : "posts"} found
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveFilters(["all"]);
              }}
            >
              Reset filters
            </button>
          </p>
        )}

        <div className="community-feed">
          {filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (
              <PostCard
                key={post._id}
                postId={post._id}
                name={post.author?.fullName || "Deleted user"}
                avatar={post.author?.avatar}
                meta={`${post.author?.university || "University"} • ${post.author?.fieldOfStudy || "Field of study"}`}
                time={formatPostTime(post.createdAt, currentTime)}
                title={post.title}
                text={post.content}
                tags={post.tags?.length ? post.tags : [`#${post.category}`]}
                onTagClick={setSearchQuery}
                comments={plural(countComments(post), "comment")}
                likes={plural(countLikes(post), "like")}
                hasFile={Boolean(post.file?.filePath)}
                file={post.file}
                isSaved={savedPostIds.includes(post._id)}
                onToggleSave={() => onToggleSavePost(post._id)}
                likedBy={post.likedBy || []}
                currentUserId={userId}
                onLike={() => onLikePost(post._id)}
                onOpenComments={() => onOpenComments(post)}
                isOwner={Boolean(userId) && post.author?._id === userId}
                onDelete={() => onAskDeletePost(post._id)}
              />
            ))
          ) : (
            <div className="empty-posts">
              {posts.length === 0 ? (
                <>
                  <h3>No posts yet</h3>
                  <p>Be the first to ask a question or share your notes.</p>
                </>
              ) : (
                <>
                  <h3>No posts found</h3>
                  <p>Try changing the search text or selecting another filter.</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <CommunitySidebar
        posts={posts}
        user={user}
        activeTag={searchQuery.trim().toLowerCase()}
        onTagClick={setSearchQuery}
        onRequireLogin={onRequireLogin}
        showToast={showToast}
      />
    </section>
  );
}

export default CommunityPage;
