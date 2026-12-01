import { useState } from "react";
import { FiSearch, FiEdit3, FiHelpCircle, FiClipboard, FiFileText, FiBookmark, FiMonitor, FiBriefcase } from "react-icons/fi";
import { PiUsersThreeBold, PiStudentBold, PiMedalBold } from "react-icons/pi";
import { FaDatabase } from "react-icons/fa";
import { formatPostTime } from "../utils/formatPostTime";
import PostCard from "../components/PostCard";
import GroupItem from "../components/GroupItem";
import ContributorItem from "../components/ContributorItem";

function CommunityPage({
  posts,
  user,
  onCreatePost,
  onToggleSavePost,
  onLikePost,
  onOpenComments,
  onAskDeletePost,
  currentTime,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState(["all"]);
  const toggleFilter = (filter) => {
    if (filter === "all") {
      setActiveFilters(["all"]);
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

  const defaultPosts = [
    {
      _id: "default-1",
      author: {
        fullName: "Michał K.",
        university: "Politechnika Warszawska",
        fieldOfStudy: "Computer Science • 2nd year",
      },
      createdAt: "2h ago",
      title: "Does anyone have last year's Database Systems exam?",
      content:
        "I’m preparing for the upcoming session and would really appreciate any help. Thank you!",
      category: "question",
      tags: ["#exams", "#database", "#Questions"],
      commentsCount: 8,
      likes: 23,
      isSaved: true,
    },
    {
      _id: "default-2",
      author: {
        fullName: "Anna P.",
        university: "Uniwersytet Jagielloński",
        fieldOfStudy: "Computer Science • 3rd year",
      },
      createdAt: "1d ago",
      title: "I uploaded my Algorithms notes from this week.",
      content:
        "Covers dynamic programming and greedy algorithms. Hope it helps!",
      category: "notes",
      tags: ["#notes", "#algorithms"],
      commentsCount: 8,
      likes: 23,
      isSaved: false,
      hasFile: true,
    },
    {
      _id: "default-3",
      author: {
        fullName: "Jakub S.",
        university: "Politechnika Warszawska",
        fieldOfStudy: "Computer Science • 1st year",
      },
      createdAt: "2h ago",
      title: "Looking for people from Computer Science, 1st year at PW.",
      content:
        "Let’s create a study group and help each other through the semester!",
      category: "question",
      tags: ["#studygroup", "#firstyear"],
      commentsCount: 6,
      likes: 18,
      isSaved: false,
    },
  ];

  const postsToDisplay = posts.length > 0 ? posts : defaultPosts;

  const filteredPosts = postsToDisplay.filter((post) => {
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

    const isMyPost =
      post.author?._id === user?.id || post.author?.id === user?.id;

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

  return (
    <section className="community-page">
      <div className="community-left">
        <div className="community-header">
          <h1>Community</h1>
          <p>
            Ask questions, share notes, and connect with students
            <br />
            from your university and program.
          </p>
        </div>

        <div className="community-search-row">
          <div className="community-search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search posts, topics or keywords..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <button className="community-search-btn">
            <FiSearch />
            Search
          </button>

          <button className="community-create-btn" onClick={onCreatePost}>
            <FiEdit3 />
            Create post
          </button>
        </div>

        <div className="community-tabs">
          <button
            className={`community-tab ${
              activeFilters.includes("all") ? "active" : ""
            }`}
            onClick={() => toggleFilter("all")}
          >
            <FaDatabase />
            All posts
          </button>

          <button
            className={`community-tab ${
              activeFilters.includes("question") ? "active" : ""
            }`}
            onClick={() => toggleFilter("question")}
          >
            <FiHelpCircle />
            Questions
          </button>

          <button
            className={`community-tab ${
              activeFilters.includes("exam") ? "active" : ""
            }`}
            onClick={() => toggleFilter("exam")}
          >
            <FiClipboard />
            Exam tips
          </button>

          <button
            className={`community-tab ${
              activeFilters.includes("notes") ? "active" : ""
            }`}
            onClick={() => toggleFilter("notes")}
          >
            <FiFileText />
            Notes
          </button>

          <button
            className={`community-tab ${
              activeFilters.includes("saved") ? "active" : ""
            }`}
            onClick={() => toggleFilter("saved")}
          >
            <FiBookmark />
            Saved
          </button>

          <button
            className={`community-tab ${
              activeFilters.includes("my") ? "active" : ""
            }`}
            onClick={() => toggleFilter("my")}
          >
            <PiStudentBold />
            My posts
          </button>
        </div>

        <div className="community-feed">
          {filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (
              <PostCard
                key={post._id}
                name={post.author?.fullName || "Unknown student"}
                avatar={post.author?.avatar}
                meta={`${post.author?.university || "University"} • ${post.author?.fieldOfStudy || "Field of study"}`}
                time={
                  post.createdAt?.includes("ago") ? post.createdAt : "Just now"
                }
                title={post.title}
                text={post.content}
                tags={post.tags?.length ? post.tags : [`#${post.category}`]}
                comments={`${post.commentsCount || 0} comments`}
                likes={`${post.likes || 0} likes`}
                hasFile={post.hasFile || post.file?.filePath}
                file={post.file}
                isSaved={savedPostIds.includes(post._id)}
                onToggleSave={() => onToggleSavePost(post._id)}
                postId={post._id}
                likedBy={post.likedBy || []}
                currentUserId={user?.id}
                onLike={() => onLikePost(post._id)}
                onOpenComments={() => onOpenComments(post)}
                isOwner={
                  post.author?._id === user?.id || post.author?.id === user?.id
                }
                onDelete={() => onAskDeletePost(post._id)}
                time={
                  post.createdAt?.includes("ago")
                    ? post.createdAt
                    : formatPostTime(post.createdAt, currentTime)
                }
              />
            ))
          ) : (
            <div className="empty-posts">
              <h3>No posts found</h3>
              <p>Try changing the search text or selecting another filter.</p>
            </div>
          )}
        </div>
      </div>

      <aside className="community-sidebar">
        <div className="sidebar-card join-card">
          <h2>Join a group</h2>

          <div className="join-group-box">
            <div className="join-group-icon">
              <PiUsersThreeBold />
            </div>

            <div className="join-group-content">
              <h3>Computer Science Group</h3>
              <p>245 members</p>
              <p>Share materials, ask questions and collaborate with peers.</p>

              <button>Join group</button>
            </div>
          </div>
        </div>

        <div className="sidebar-card">
          <div className="sidebar-title-row">
            <h2>Popular group</h2>
            <button>View all</button>
          </div>

          <GroupItem
            icon={<FiMonitor />}
            title="Computer Science"
            members="245 members"
            color="blue"
          />

          <GroupItem
            icon={<FiBriefcase />}
            title="Management"
            members="182 members"
            color="green"
          />

          <GroupItem
            icon={<PiMedalBold />}
            title="Mathematics"
            members="156 members"
            color="red"
          />
        </div>

        <div className="sidebar-card">
          <div className="sidebar-title-row">
            <h2>Trending topics</h2>
            <button>View all</button>
          </div>

          <div className="community-tags">
            <span>#exams</span>
            <span>#sql</span>
            <span>#algorithms</span>
            <span>#database</span>
            <span>#Questions</span>
            <span>#notes</span>
            <span>#firstyear</span>
          </div>
        </div>

        <div className="sidebar-card">
          <div className="sidebar-title-row">
            <h2>Top contributors</h2>
            <button>View all</button>
          </div>

          <ContributorItem
            place="1"
            name="Anna P."
            points="128 points"
            color="gold"
          />
          <ContributorItem
            place="2"
            name="Michał K."
            points="112 points"
            color="gray"
          />
          <ContributorItem
            place="3"
            name="Jakub S."
            points="98 points"
            color="orange"
          />
        </div>
      </aside>
    </section>
  );
}

export default CommunityPage;
