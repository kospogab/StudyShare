import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PiUsersThreeBold } from "react-icons/pi";
import { FiPlus } from "react-icons/fi";
import { API_URL } from "../../config";
import Avatar from "../Avatar";
import { plural, countComments, countLikes } from "../../utils/counts";

const idOf = (value) => (value?._id || value?.id || value || "").toString();

// Right column of the Community page. Everything here is calculated from real data:
// public groups from the server, topics and contributors from the loaded posts.
function CommunitySidebar({ posts, user, activeTag, onTagClick, onRequireLogin, showToast }) {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [showAllGroups, setShowAllGroups] = useState(false);
  const [showAllTags, setShowAllTags] = useState(false);
  const [showAllContributors, setShowAllContributors] = useState(false);
  const [joiningId, setJoiningId] = useState(null);

  const userId = user?.id || user?._id;

  useEffect(() => {
    let cancelled = false;

    fetch(`${API_URL}/api/groups/public`)
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        if (!cancelled) setGroups(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setGroups([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const isMember = (group) =>
    Boolean(userId) &&
    (idOf(group.owner) === userId || group.members?.some((member) => idOf(member) === userId));

  const memberCount = (group) => {
    const ids = new Set((group.members || []).map(idOf));
    ids.add(idOf(group.owner));
    return ids.size;
  };

  const popularGroups = [...groups].sort((a, b) => memberCount(b) - memberCount(a));
  const featuredGroup = popularGroups.find((group) => !isMember(group));

  const handleJoin = async (group) => {
    if (!user) {
      onRequireLogin();
      return;
    }

    setJoiningId(group._id);

    try {
      const response = await fetch(`${API_URL}/api/groups/${group._id}/join`, {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("studyshare_token")}` },
      });
      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Could not join the group", "error");
        return;
      }

      setGroups((prev) =>
        prev.map((item) =>
          item._id === group._id
            ? { ...item, members: [...(item.members || []), { _id: userId }] }
            : item,
        ),
      );
      showToast(`You joined ${group.name}!`);
    } catch {
      showToast("Server connection error. Check if backend is running.", "error");
    } finally {
      setJoiningId(null);
    }
  };

  // hashtags used in posts, most popular first
  const topics = useMemo(() => {
    const counts = new Map();
    for (const post of posts) {
      for (const tag of post.tags || []) {
        const clean = tag.toLowerCase();
        counts.set(clean, (counts.get(clean) || 0) + 1);
      }
    }
    return [...counts].sort((a, b) => b[1] - a[1]).map(([tag, count]) => ({ tag, count }));
  }, [posts]);

  // points: 10 per post, 2 per like received, 1 per comment received
  const contributors = useMemo(() => {
    const byAuthor = new Map();
    for (const post of posts) {
      const author = post.author;
      if (!author?._id) continue;
      const entry = byAuthor.get(author._id) || { author, points: 0, posts: 0 };
      entry.posts += 1;
      entry.points += 10 + 2 * countLikes(post) + countComments(post);
      byAuthor.set(author._id, entry);
    }
    return [...byAuthor.values()].sort((a, b) => b.points - a.points);
  }, [posts]);

  const visibleGroups = showAllGroups ? popularGroups : popularGroups.slice(0, 3);
  const visibleTopics = showAllTags ? topics : topics.slice(0, 8);
  const visibleContributors = showAllContributors ? contributors.slice(0, 10) : contributors.slice(0, 3);

  return (
    <aside className="community-sidebar">
      <div className="sidebar-card join-card">
        <h2>Join a group</h2>

        <div className="join-group-box">
          <div className="join-group-icon">
            <PiUsersThreeBold />
          </div>

          {featuredGroup ? (
            <div className="join-group-content">
              <h3>{featuredGroup.name}</h3>
              <p>
                {plural(memberCount(featuredGroup), "member")}
              </p>
              <p>{featuredGroup.description || "Share materials, ask questions and collaborate with peers."}</p>

              <button
                type="button"
                disabled={joiningId === featuredGroup._id}
                onClick={() => handleJoin(featuredGroup)}
              >
                {joiningId === featuredGroup._id ? "Joining..." : "Join group"}
              </button>
            </div>
          ) : (
            <div className="join-group-content">
              <h3>Start your own group</h3>
              <p>Invite friends from your program and share materials together.</p>

              <button
                type="button"
                onClick={() => (user ? navigate("/profile?tab=groups") : onRequireLogin())}
              >
                Create group
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="sidebar-card">
        <div className="sidebar-title-row">
          <h2>Popular groups</h2>
          {popularGroups.length > 3 && (
            <button type="button" onClick={() => setShowAllGroups((open) => !open)}>
              {showAllGroups ? "Show less" : "View all"}
            </button>
          )}
        </div>

        {visibleGroups.length === 0 ? (
          <p className="sidebar-empty">No public groups yet.</p>
        ) : (
          visibleGroups.map((group) => (
            <div className="group-item" key={group._id}>
              <Avatar user={{ fullName: group.name, avatar: group.avatar }} size={40} className="group-item-avatar" />

              <div className="group-item-info">
                <h3>{group.name}</h3>
                <p>
                  {plural(memberCount(group), "member")}
                </p>
              </div>

              {isMember(group) ? (
                <button type="button" className="is-member" onClick={() => navigate(`/groups/${group._id}`)}>
                  Open
                </button>
              ) : (
                <button type="button" disabled={joiningId === group._id} onClick={() => handleJoin(group)}>
                  {joiningId === group._id ? "..." : "Join"}
                </button>
              )}
            </div>
          ))
        )}

        {user && (
          <button type="button" className="sidebar-link-btn" onClick={() => navigate("/profile?tab=groups")}>
            <FiPlus /> Create a group
          </button>
        )}
      </div>

      <div className="sidebar-card">
        <div className="sidebar-title-row">
          <h2>Trending topics</h2>
          {topics.length > 8 && (
            <button type="button" onClick={() => setShowAllTags((open) => !open)}>
              {showAllTags ? "Show less" : "View all"}
            </button>
          )}
        </div>

        {visibleTopics.length === 0 ? (
          <p className="sidebar-empty">Topics appear when posts get hashtags.</p>
        ) : (
          <div className="community-tags">
            {visibleTopics.map(({ tag, count }) => (
              <button
                type="button"
                key={tag}
                className={activeTag === tag ? "active" : ""}
                title={`${count} ${count === 1 ? "post" : "posts"}`}
                onClick={() => onTagClick(activeTag === tag ? "" : tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="sidebar-card">
        <div className="sidebar-title-row">
          <h2>Top contributors</h2>
          {contributors.length > 3 && (
            <button type="button" onClick={() => setShowAllContributors((open) => !open)}>
              {showAllContributors ? "Show less" : "View all"}
            </button>
          )}
        </div>

        {visibleContributors.length === 0 ? (
          <p className="sidebar-empty">Be the first to share a post!</p>
        ) : (
          visibleContributors.map((entry, index) => (
            <div className="contributor-item" key={entry.author._id}>
              <span className={`contributor-place place-${index + 1}`}>{index + 1}</span>
              <Avatar user={entry.author} size={30} />
              <h3>{entry.author.fullName}</h3>
              <p title={plural(entry.posts, "post")}>{plural(entry.points, "point")}</p>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}

export default CommunitySidebar;
