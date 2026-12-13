import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FiCheck,
  FiCheckCircle,
  FiEdit2,
  FiHeart,
  FiMessageSquare,
  FiUserCheck,
  FiUserPlus,
  FiX,
} from "react-icons/fi";
import { API_URL } from "../config";
import Avatar from "../components/Avatar";
import ConfirmModal from "../components/modals/ConfirmModal";
import { formatStudy } from "../utils/studyLevels";
import { formatPostTime } from "../utils/formatPostTime";
import { plural } from "../utils/counts";
import { useT } from "../i18n/useLanguage";
import { getLocale, translate } from "../i18n";

const CATEGORIES = ["question", "exam", "notes"];

const studyPlacesOf = (profile) =>
  [
    {
      name: profile.university,
      fieldOfStudy: profile.fieldOfStudy,
      specialization: profile.specialization,
      studyLevel: profile.studyLevel,
      studyYear: profile.studyYear,
      studySemester: profile.studySemester,
      professorYears: profile.professorYears,
    },
    ...(profile.extraUniversities || []),
  ].filter((place) => place.name);

const memberSince = (date) =>
  date ? new Date(date).toLocaleDateString(getLocale(), { month: "long", year: "numeric" }) : "";

function UserProfilePage({ user, showToast, setActiveModal, refreshNotifications }) {
  const t = useT();
  const { userId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/api/users/${userId}/profile`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("studyshare_token")}` },
      });
      const result = await response.json();

      if (!response.ok) {
        setData(null);
        showToast(result.message || translate("userProfile.loadFailed"), "error");
        return;
      }

      setData(result);
    } catch (error) {
      console.error(error);
      showToast(translate("common.connectionError"), "error");
    } finally {
      setLoading(false);
    }
  }, [userId, showToast]);

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    const timer = setTimeout(loadProfile, 0);
    return () => clearTimeout(timer);
  }, [user?.id, loadProfile]);

  const friendAction = async (method, path, successMessage) => {
    setBusy(true);

    try {
      const response = await fetch(`${API_URL}/api/users/${path}`, {
        method,
        headers: { Authorization: `Bearer ${localStorage.getItem("studyshare_token")}` },
      });
      const result = await response.json();

      if (!response.ok) {
        showToast(result.message || t("common.somethingWentWrong"), "error");
        return;
      }

      showToast(successMessage);
      refreshNotifications?.();
      await loadProfile();
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    } finally {
      setBusy(false);
    }
  };

  if (!user) {
    return (
      <section className="profile-page">
        <div className="profile-card">
          <h1>{t("userProfile.title")}</h1>
          <p>{t("userProfile.loginText")}</p>
          <button type="button" className="login-btn" onClick={() => setActiveModal("login")}>
            {t("common.logIn")}
          </button>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="profile-page">
        <div className="profile-card">
          <h1>{t("userProfile.loading")}</h1>
        </div>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="profile-page">
        <div className="profile-card">
          <h1>{t("userProfile.notFound")}</h1>
          <p>{t("userProfile.maybeDeleted")}</p>
          <button type="button" className="login-btn" onClick={() => navigate("/community")}>
            {t("userProfile.backToCommunity")}
          </button>
        </div>
      </section>
    );
  }

  const { user: profile, friendship, stats, posts, groups } = data;
  const places = studyPlacesOf(profile);
  const firstName = profile.fullName?.split(" ")[0] || t("userProfile.thisStudent");

  return (
    <section className="user-profile-page">
      <div className="user-profile-card">
        <div className="user-profile-cover" />

        <div className="user-profile-head">
          <Avatar user={profile} size={112} className="user-profile-avatar" />

          <div className="user-profile-name">
            <h1>
              {profile.fullName}
              {profile.role === "admin" && <FiCheckCircle className="verified-icon" title={t("common.officialAccount")} />}
            </h1>
            <p>{t("userProfile.memberSince", { date: memberSince(profile.createdAt) })}</p>
          </div>

          <div className="user-profile-actions">
            {friendship === "self" && (
              <button type="button" className="user-profile-btn secondary" onClick={() => navigate("/profile")}>
                <FiEdit2 /> {t("userProfile.editProfile")}
              </button>
            )}

            {friendship === "none" && (
              <button
                type="button"
                className="user-profile-btn"
                disabled={busy}
                onClick={() => friendAction("POST", `friends/request/${profile._id}`, t("userProfile.requestSentToast"))}
              >
                <FiUserPlus /> {t("userProfile.addFriend")}
              </button>
            )}

            {friendship === "sent" && (
              <button type="button" className="user-profile-btn secondary" disabled>
                <FiCheck /> {t("userProfile.requestSent")}
              </button>
            )}

            {friendship === "received" && (
              <>
                <button
                  type="button"
                  className="user-profile-btn"
                  disabled={busy}
                  onClick={() => friendAction("POST", `friends/accept/${profile._id}`, t("userProfile.acceptedToast"))}
                >
                  <FiUserCheck /> {t("userProfile.acceptRequest")}
                </button>
                <button
                  type="button"
                  className="user-profile-btn secondary"
                  disabled={busy}
                  onClick={() => friendAction("POST", `friends/decline/${profile._id}`, t("userProfile.declinedToast"))}
                >
                  <FiX /> {t("userProfile.decline")}
                </button>
              </>
            )}

            {friendship === "friends" && (
              <button
                type="button"
                className="user-profile-btn friends"
                disabled={busy}
                onClick={() => setConfirmRemove(true)}
                title={t("userProfile.removeFromFriends")}
              >
                <FiUserCheck /> {t("userProfile.friends")}
              </button>
            )}
          </div>
        </div>

        <p className={`user-profile-bio ${profile.bio ? "" : "empty"}`}>
          {profile.bio ||
            (friendship === "self"
              ? t("userProfile.noBioSelf")
              : t("userProfile.noBio", { name: firstName }))}
        </p>

        <div className="user-profile-stats">
          <div>
            <strong>{stats.posts}</strong>
            <span>{t("userProfile.stats.posts", { count: stats.posts })}</span>
          </div>
          <div>
            <strong>{stats.friends}</strong>
            <span>{t("userProfile.stats.friends", { count: stats.friends })}</span>
          </div>
          <div>
            <strong>{stats.groups}</strong>
            <span>{t("userProfile.stats.groups", { count: stats.groups })}</span>
          </div>
          {stats.mutualFriends > 0 && (
            <div>
              <strong>{stats.mutualFriends}</strong>
              <span>{t("userProfile.stats.mutual")}</span>
            </div>
          )}
        </div>

        {places.length > 0 && (
          <div className="user-profile-studies">
            {places.map((place, index) => (
              <div className="user-profile-study" key={place.name}>
                <span className="user-profile-study-badge">{index === 0
                    ? t("userProfile.main")
                    : place.studyLevel === "professor"
                      ? t("userProfile.alsoTeaches")
                      : t("userProfile.alsoStudies")}</span>
                <h3>{place.name}</h3>
                <p>
                  {[place.fieldOfStudy, formatStudy(place)].filter(Boolean).join(" • ") || t("userProfile.fieldNotSet")}
                </p>
                {place.specialization && <p className="user-profile-study-spec">{place.specialization}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="user-profile-columns">
        <div className="user-profile-panel">
          <h2>{t("userProfile.recentPosts")}</h2>

          {posts.length === 0 ? (
            <p className="user-profile-empty">{t("userProfile.noPosts")}</p>
          ) : (
            posts.map((post) => (
              <button
                type="button"
                className="user-profile-post"
                key={post._id}
                onClick={() => navigate(`/community?search=${encodeURIComponent(post.title)}`)}
              >
                <span className="user-profile-post-meta">
                  <span className={`user-profile-category ${post.category}`}>
                    {t(`userProfile.categories.${CATEGORIES.includes(post.category) ? post.category : "default"}`)}
                  </span>
                  {formatPostTime(post.createdAt)}
                </span>
                <strong>{post.title}</strong>
                <span className="user-profile-post-counts">
                  <FiHeart /> {post.likes || 0}
                  <FiMessageSquare /> {post.commentsCount || 0}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="user-profile-panel">
          <h2>{t("userProfile.groups")}</h2>

          {groups.length === 0 ? (
            <p className="user-profile-empty">{t("userProfile.noGroups")}</p>
          ) : (
            groups.map((group) => (
              <button
                type="button"
                className="user-profile-group"
                key={group._id}
                onClick={() => navigate(`/groups/${group._id}`)}
              >
                <Avatar user={{ fullName: group.name, avatar: group.avatar }} size={38} />
                <span>
                  <strong>{group.name}</strong>
                  <small>
                    {group.official ? t("groups.privacy.official") : t("groups.publicGroup")} •{" "}
                    {plural(group.membersCount, "member")}
                  </small>
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      {confirmRemove && (
        <ConfirmModal
          title={t("userProfile.removeTitle")}
          message={t("userProfile.removeText", { name: profile.fullName })}
          confirmLabel={t("profile.remove")}
          onCancel={() => setConfirmRemove(false)}
          onConfirm={() => {
            setConfirmRemove(false);
            friendAction("DELETE", `friends/${profile._id}`, t("userProfile.removedToast"));
          }}
        />
      )}
    </section>
  );
}

export default UserProfilePage;
