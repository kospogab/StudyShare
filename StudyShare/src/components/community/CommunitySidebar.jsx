import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PiUsersThreeBold } from "react-icons/pi";
import { FiPlus, FiCheckCircle } from "react-icons/fi";
import { API_URL } from "../../config";
import Avatar from "../Avatar";
import UniversityLogo from "../UniversityLogo";
import ConfirmModal from "../modals/ConfirmModal";
import { placeName } from "../../utils/studyPlaces";
import { plural, countComments, countLikes } from "../../utils/counts";
import { POPULAR_TOPICS, MIN_POSTS_FOR_TRENDING } from "../../data/popularTopics";
import UserLink from "../UserLink";
import { useT } from "../../i18n/useLanguage";

const idOf = (value) => (value?._id || value?.id || value || "").toString();

const logoOf = (group) => {
  const filePath = group.avatar?.filePath || "";
  return {
    name: group.name,
    logo: filePath.startsWith("/logos/") ? filePath : "",
    photo: filePath.startsWith("/photos/") ? filePath : "",
  };
};

function CommunitySidebar({ posts, user, activeTag, onTagClick, onRequireLogin, showToast }) {
  const t = useT();
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [showAllGroups, setShowAllGroups] = useState(false);
  const [showAllTags, setShowAllTags] = useState(false);
  const [showAllContributors, setShowAllContributors] = useState(false);
  const [joiningId, setJoiningId] = useState(null);
  const [leavingGroup, setLeavingGroup] = useState(null);
  const [universityGroupState, setUniversityGroupState] = useState({ key: "", groups: [] });

  const userId = user?.id || user?._id;
  const universitiesKey = [user?.university, ...(user?.extraUniversities || []).map(placeName)]
    .filter(Boolean)
    .join("|");
  const universityGroups =
    universitiesKey && universityGroupState.key === universitiesKey ? universityGroupState.groups : [];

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

  useEffect(() => {
    if (!universitiesKey) return undefined;
    let cancelled = false;

    fetch(`${API_URL}/api/groups/my-universities`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("studyshare_token")}` },
    })
      .then((response) => (response.ok ? response.json() : { groups: [] }))
      .then((data) => {
        if (!cancelled) setUniversityGroupState({ key: universitiesKey, groups: data.groups || [] });
      })
      .catch(() => {
        if (!cancelled) setUniversityGroupState({ key: universitiesKey, groups: [] });
      });

    return () => {
      cancelled = true;
    };
  }, [universitiesKey]);

  const updateGroupMembers = (groupId, change) => {
    const update = (item) => (item._id === groupId ? { ...item, members: change(item.members || []) } : item);
    setGroups((prev) => prev.map(update));
    setUniversityGroupState((prev) => ({ ...prev, groups: prev.groups.map(update) }));
  };

  const isMember = (group) =>
    Boolean(userId) &&
    (idOf(group.owner) === userId || group.members?.some((member) => idOf(member) === userId));

  const memberCount = (group) => {
    const ids = new Set((group.members || []).map(idOf));
    if (!group.university) ids.add(idOf(group.owner));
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
        showToast(data.message || t("sidebar.joinFailed"), "error");
        return;
      }

      updateGroupMembers(group._id, (members) => [...members, { _id: userId }]);
      showToast(t("sidebar.joined", { name: group.name }));
    } catch {
      showToast(t("common.connectionError"), "error");
    } finally {
      setJoiningId(null);
    }
  };

  const handleLeave = async () => {
    const group = leavingGroup;
    setLeavingGroup(null);
    setJoiningId(group._id);

    try {
      const response = await fetch(`${API_URL}/api/groups/${group._id}/leave`, {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("studyshare_token")}` },
      });
      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("sidebar.leaveFailed"), "error");
        return;
      }

      updateGroupMembers(group._id, (members) => members.filter((member) => idOf(member) !== userId));
      showToast(t("sidebar.left", { name: group.name }));
    } catch {
      showToast(t("common.connectionError"), "error");
    } finally {
      setJoiningId(null);
    }
  };

  const topics = useMemo(() => {
    const counts = new Map();
    for (const post of posts) {
      for (const tag of post.tags || []) {
        const clean = tag.toLowerCase();
        counts.set(clean, (counts.get(clean) || 0) + 1);
      }
    }
    const curated = POPULAR_TOPICS.map((tag, order) => ({ tag, count: counts.get(tag) || 0, order }));
    const organic = [...counts]
      .filter(([tag, count]) => count >= MIN_POSTS_FOR_TRENDING && !POPULAR_TOPICS.includes(tag))
      .map(([tag, count]) => ({ tag, count, order: POPULAR_TOPICS.length }));

    return [...curated, ...organic].sort((a, b) => b.count - a.count || a.order - b.order);
  }, [posts]);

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
      {universityGroups.length > 0 ? (
        <div className="sidebar-card join-card">
          <h2>{universityGroups.length > 1 ? t("sidebar.yourUniversityGroups") : t("sidebar.yourUniversityGroup")}</h2>

          <p className="uni-groups-by">
            {t("sidebar.officialBy")}
            <Avatar user={universityGroups[0].owner} size={18} />
            <strong>{universityGroups[0].owner?.fullName}</strong>
            {universityGroups[0].owner?.role === "admin" && (
              <FiCheckCircle className="verified-icon" title={t("common.officialAccount")} />
            )}
          </p>

          <div className="uni-groups-list">
            {universityGroups.map((group) => (
              <div className="uni-group-row" key={group._id}>
                <UniversityLogo university={logoOf(group)} />

                <div className="uni-group-info">
                  <h3>{group.name}</h3>
                  <p>{plural(memberCount(group), "member")}</p>

                  <div className="uni-group-actions">
                    {isMember(group) ? (
                      <>
                        <button type="button" onClick={() => navigate(`/groups/${group._id}`)}>
                          {t("sidebar.openGroup")}
                        </button>
                        <button
                          type="button"
                          className="uni-group-leave"
                          disabled={joiningId === group._id}
                          onClick={() => setLeavingGroup(group)}
                        >
                          {t("sidebar.leave")}
                        </button>
                      </>
                    ) : (
                      <button type="button" disabled={joiningId === group._id} onClick={() => handleJoin(group)}>
                        {joiningId === group._id ? t("sidebar.joining") : t("sidebar.joinGroup")}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="sidebar-card join-card">
          <h2>{t("sidebar.joinAGroup")}</h2>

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
                <p>{featuredGroup.description || t("sidebar.groupFallback")}</p>

                <button
                  type="button"
                  disabled={joiningId === featuredGroup._id}
                  onClick={() => handleJoin(featuredGroup)}
                >
                  {joiningId === featuredGroup._id ? t("sidebar.joining") : t("sidebar.joinGroup")}
                </button>
              </div>
            ) : (
              <div className="join-group-content">
                <h3>{t("sidebar.startOwn")}</h3>
                <p>{t("sidebar.startOwnText")}</p>

                <button
                  type="button"
                  onClick={() => (user ? navigate("/groups?create=1") : onRequireLogin())}
                >
                  {t("sidebar.createGroup")}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="sidebar-card">
        <div className="sidebar-title-row">
          <h2>{t("sidebar.popularGroups")}</h2>
          {popularGroups.length > 3 && (
            <button type="button" onClick={() => setShowAllGroups((open) => !open)}>
              {showAllGroups ? t("sidebar.showLess") : t("sidebar.viewAll")}
            </button>
          )}
        </div>

        {visibleGroups.length === 0 ? (
          <p className="sidebar-empty">{t("sidebar.noPublicGroups")}</p>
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
                  {t("sidebar.open")}
                </button>
              ) : (
                <button type="button" disabled={joiningId === group._id} onClick={() => handleJoin(group)}>
                  {joiningId === group._id ? "..." : t("sidebar.join")}
                </button>
              )}
            </div>
          ))
        )}

        {user && (
          <button type="button" className="sidebar-link-btn" onClick={() => navigate("/groups?create=1")}>
            <FiPlus /> Create a group
          </button>
        )}
      </div>

      <div className="sidebar-card">
        <div className="sidebar-title-row">
          <h2>{t("sidebar.trendingTopics")}</h2>
          {topics.length > 8 && (
            <button type="button" onClick={() => setShowAllTags((open) => !open)}>
              {showAllTags ? t("sidebar.showLess") : t("sidebar.viewAll")}
            </button>
          )}
        </div>

        {visibleTopics.length === 0 ? (
          <p className="sidebar-empty">{t("sidebar.topicsHint")}</p>
        ) : (
          <div className="community-tags">
            {visibleTopics.map(({ tag, count }) => (
              <button
                type="button"
                key={tag}
                className={activeTag === tag ? "active" : ""}
                title={count ? plural(count, "post") : t("sidebar.noPostsYetTopic")}
                onClick={() => onTagClick(activeTag === tag ? "" : tag)}
              >
                {tag}
                {count > 0 && <span className="topic-count">{count}</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="sidebar-card">
        <div className="sidebar-title-row">
          <h2>{t("sidebar.topContributors")}</h2>
          {contributors.length > 3 && (
            <button type="button" onClick={() => setShowAllContributors((open) => !open)}>
              {showAllContributors ? t("sidebar.showLess") : t("sidebar.viewAll")}
            </button>
          )}
        </div>

        {visibleContributors.length === 0 ? (
          <p className="sidebar-empty">{t("sidebar.beFirstPost")}</p>
        ) : (
          visibleContributors.map((entry, index) => (
            <div className="contributor-item" key={entry.author._id}>
              <span className={`contributor-place place-${index + 1}`}>{index + 1}</span>
              <UserLink user={entry.author} className="contributor-avatar">
                <Avatar user={entry.author} size={30} />
              </UserLink>
              <h3><UserLink user={entry.author}>{entry.author.fullName}</UserLink></h3>
              <p title={plural(entry.posts, "post")}>{plural(entry.points, "point")}</p>
            </div>
          ))
        )}
      </div>

      {leavingGroup && (
        <ConfirmModal
          title={t("sidebar.leaveTitle")}
          message={t("sidebar.leaveMessage", { name: leavingGroup.name })}
          confirmLabel={t("sidebar.leave")}
          confirmClassName="confirm-leave-btn"
          onCancel={() => setLeavingGroup(null)}
          onConfirm={handleLeave}
        />
      )}
    </aside>
  );
}

export default CommunitySidebar;
