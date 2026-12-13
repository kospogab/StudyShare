import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiSearch, FiEdit3, FiHelpCircle, FiClipboard, FiBookmark, FiX } from "react-icons/fi";
import {
  PiFileDoc,
  PiFileImage,
  PiFilePdf,
  PiFileXls,
  PiFileZip,
  PiNotebook,
  PiNotepad,
  PiPresentationChart,
  PiStudentBold,
} from "react-icons/pi";
import { FaDatabase } from "react-icons/fa";
import { formatPostTime } from "../utils/formatPostTime";
import PostCard from "../components/PostCard";
import CommunitySidebar from "../components/community/CommunitySidebar";
import { plural, countComments, countLikes } from "../utils/counts";
import { formatStudyMeta } from "../utils/studyLevels";
import { useT } from "../i18n/useLanguage";

const FILTERS = [
  { id: "all", icon: <FaDatabase /> },
  { id: "question", icon: <FiHelpCircle /> },
  { id: "exam", icon: <FiClipboard /> },
  { id: "notes", icon: <PiNotebook /> },
  { id: "saved", icon: <FiBookmark /> },
  { id: "my", icon: <PiStudentBold /> },
];
const FILE_FILTERS = [
  { id: "pdf", kind: "pdf", icon: <PiFilePdf />, extensions: ["pdf"] },
  { id: "word", kind: "word", icon: <PiFileDoc />, extensions: ["doc", "docx"] },
  { id: "slides", kind: "slides", icon: <PiPresentationChart />, extensions: ["ppt", "pptx"] },
  { id: "sheets", kind: "sheet", icon: <PiFileXls />, extensions: ["xls", "xlsx"] },
  { id: "text", kind: "text", icon: <PiNotepad />, extensions: ["txt"] },
  { id: "images", kind: "image", icon: <PiFileImage />, extensions: ["jpg", "jpeg", "png"] },
  { id: "zip", kind: "archive", icon: <PiFileZip />, extensions: ["zip"] },
];
const FILTER_IDS = [...FILTERS, ...FILE_FILTERS].map((filter) => filter.id);

const fileExtension = (file) => file?.originalName?.split(".").pop().toLowerCase() || "";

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
  const t = useT();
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

    const fileFilters = FILE_FILTERS.filter((filter) => selectedFilters.includes(filter.id));

    const matchesFile =
      fileFilters.length === 0 ||
      fileFilters.some((filter) => filter.extensions.includes(fileExtension(post.file)));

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
      activeFilters.includes("all") || (matchesCategory && matchesFile && matchesSpecial);

    return matchesSearch && matchesFilter;
  });

  const isFiltered = searchQuery.trim() !== "" || !activeFilters.includes("all");

  return (
    <section className="community-page">
      <div className="community-left">
        <div className="community-header">
          <h1>{t("community.title")}</h1>
          <p>{t("community.subtitle")}</p>
        </div>

        <div className="community-search-row">
          <div className="community-search-box">
            <FiSearch />
            <input
              type="text"
              placeholder={t("community.searchPlaceholder")}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />

            {searchQuery && (
              <button
                type="button"
                className="community-search-clear"
                aria-label={t("community.clearSearch")}
                onClick={() => setSearchQuery("")}
              >
                <FiX />
              </button>
            )}
          </div>

          <button className="community-create-btn" onClick={onCreatePost}>
            <FiEdit3 />
            {t("community.createPost")}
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
              {t(`community.filters.${filter.id}`)}
            </button>
          ))}
        </div>

        <div className="community-file-filters">
          <span className="community-file-filters-label">{t("community.fileFiltersLabel")}</span>
          {FILE_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className={`community-file-chip ${activeFilters.includes(filter.id) ? "active" : ""}`}
              onClick={() => toggleFilter(filter.id)}
              aria-pressed={activeFilters.includes(filter.id)}
            >
              <span className={`file-type-icon file-type--${filter.kind}`}>{filter.icon}</span>
              {t(`community.fileFilters.${filter.id}`)}
            </button>
          ))}
        </div>

        {isFiltered && (
          <p className="community-results-info">
            {t("community.found", { count: filteredPosts.length })}
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveFilters(["all"]);
              }}
            >
              {t("community.resetFilters")}
            </button>
          </p>
        )}

        <div className="community-feed">
          {filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (
              <PostCard
                key={post._id}
                postId={post._id}
                author={post.author}
                name={post.author?.fullName || t("common.deletedUser")}
                avatar={post.author?.avatar}
                meta={`${post.author?.university || t("common.university")} • ${formatStudyMeta(post.author)}`}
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
                isOwner={Boolean(userId) && (post.author?._id === userId || user?.role === "admin")}
                onDelete={() => onAskDeletePost(post._id)}
              />
            ))
          ) : (
            <div className="empty-posts">
              {posts.length === 0 ? (
                <>
                  <h3>{t("community.noPostsTitle")}</h3>
                  <p>{t("community.noPostsText")}</p>
                </>
              ) : (
                <>
                  <h3>{t("community.notFoundTitle")}</h3>
                  <p>{t("community.notFoundText")}</p>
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
