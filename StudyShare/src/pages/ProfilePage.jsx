import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { API_URL } from "../config";
import ProfileInfoTab from "../components/profile/ProfileInfoTab";
import FriendsTab from "../components/profile/FriendsTab";
import DeleteAccountModal from "../components/profile/DeleteAccountModal";
import ConfirmModal from "../components/modals/ConfirmModal";
import { normalizeStudyPlaces } from "../utils/studyPlaces";
import { useT } from "../i18n/useLanguage";
import { PiSignOut } from "react-icons/pi";

function ProfilePage({
  user,
  refreshNotifications,
  setUser,
  showToast,
  setActiveModal,
  setLogoutModalOpen,
}) {
  const t = useT();
  const [searchParams] = useSearchParams();

  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || "",
    university: user?.university || "",
    extraUniversities: normalizeStudyPlaces(user?.extraUniversities),
    fieldOfStudy: user?.fieldOfStudy || "",
    specialization: user?.specialization || "",
    studyLevel: user?.studyLevel || "",
    studyYear: user?.studyYear || "",
    studySemester: user?.studySemester || "",
    studyDuration: user?.studyDuration || "",
    professorYears: user?.professorYears || 0,
    bio: user?.bio || "",
    avatar: null,
  });

  const [activeProfileTab, setActiveProfileTab] = useState(() => {
    const tabFromUrl = searchParams.get("tab");

    if (["profile", "friends"].includes(tabFromUrl)) {
      return tabFromUrl;
    }

    return "profile";
  });

  const [friendSearchQuery, setFriendSearchQuery] = useState("");
  const [friendSearchResults, setFriendSearchResults] = useState([]);
  const [friends, setFriends] = useState([]);

  const [friendRequestsReceived, setFriendRequestsReceived] = useState([]);
  const [friendRequestsSent, setFriendRequestsSent] = useState([]);

  const [deleteAccountModalOpen, setDeleteAccountModalOpen] = useState(false);
  const [confirmRemoveFriendId, setConfirmRemoveFriendId] = useState(null);

  useEffect(() => {
    if (!user) {
      return;
    }

    const fetchFriends = async () => {
      try {
        const token = localStorage.getItem("studyshare_token");

        const response = await fetch(
          `${API_URL}/api/users/friends`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (response.ok) {
          setFriends(data.friends || []);
          setFriendRequestsReceived(data.friendRequestsReceived || []);
          setFriendRequestsSent(data.friendRequestsSent || []);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchFriends();
  }, [activeProfileTab, user]);

  const handleAcceptFriendRequest = async (senderId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/users/friends/accept/${senderId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("profile.toasts.acceptFailed"), "error");
        return;
      }

      setFriends(data.friends || []);
      setFriendRequestsReceived(data.friendRequestsReceived || []);
      setFriendRequestsSent(data.friendRequestsSent || []);

      showToast(t("profile.toasts.accepted"), "success");
      refreshNotifications?.();
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleRemoveFriend = (friendId) => setConfirmRemoveFriendId(friendId);

  const removeFriend = async (friendId) => {
    setConfirmRemoveFriendId(null);

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/users/friends/${friendId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("profile.toasts.removeFailed"), "error");
        return;
      }

      setFriends(data.friends || []);
      setFriendRequestsReceived(data.friendRequestsReceived || []);
      setFriendRequestsSent(data.friendRequestsSent || []);

      showToast(t("profile.toasts.removed"));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleDeclineFriendRequest = async (senderId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/users/friends/decline/${senderId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("profile.toasts.declineFailed"), "error");
        return;
      }

      setFriends(data.friends || []);
      setFriendRequestsReceived(data.friendRequestsReceived || []);
      setFriendRequestsSent(data.friendRequestsSent || []);

      showToast(t("profile.toasts.declined"), "success");
      refreshNotifications?.();
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  if (searchParams.get("tab") === "groups") {
    return <Navigate to="/groups" replace />;
  }

  if (!user) {
    return (
      <section className="profile-page">
        <div className="profile-card">
          <h1>{t("profile.title")}</h1>
          <p>{t("profile.loginText")}</p>

          <button
            type="button"
            className="login-btn"
            onClick={() => {
              setActiveModal("login");
            }}
          >
            {t("common.logIn")}
          </button>
        </div>
      </section>
    );
  }

  const handleUpdateProfile = async (event) => {
    event.preventDefault();

    if (!profileData.fullName.trim()) {
      showToast(t("profile.toasts.nameRequired"), "error");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();

      formData.append("fullName", profileData.fullName);
      formData.append("university", profileData.university);
      formData.append(
        "extraUniversities",
        JSON.stringify(
          profileData.university ? profileData.extraUniversities.filter((place) => place.name) : [],
        ),
      );
      formData.append("fieldOfStudy", profileData.fieldOfStudy);
      formData.append("specialization", profileData.specialization);
      formData.append("studyLevel", profileData.studyLevel);
      formData.append("studyYear", profileData.studyYear);
      formData.append("studySemester", profileData.studySemester);
      formData.append("studyDuration", profileData.studyDuration);
      formData.append("professorYears", String(profileData.professorYears || 0));
      formData.append("bio", profileData.bio.trim());

      if (profileData.avatar) {
        formData.append("avatar", profileData.avatar);
      }

      const response = await fetch(`${API_URL}/api/users/profile`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("app.profileUpdateFailed"), "error");
        return;
      }

      setUser(data.user);
      localStorage.setItem("studyshare_user", JSON.stringify(data.user));

      setProfileData((prevData) => ({
        ...prevData,
        fullName: data.user.fullName || "",
        university: data.user.university || "",
        extraUniversities: normalizeStudyPlaces(data.user.extraUniversities),
        fieldOfStudy: data.user.fieldOfStudy || "",
        specialization: data.user.specialization || "",
        studyLevel: data.user.studyLevel || "",
        studyYear: data.user.studyYear || "",
        studySemester: data.user.studySemester || "",
        studyDuration: data.user.studyDuration || "",
        professorYears: data.user.professorYears || 0,
        bio: data.user.bio || "",
        avatar: null,
      }));

      showToast(t("profile.toasts.updated"));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleSearchUsers = async () => {
    if (!friendSearchQuery.trim()) {
      setFriendSearchResults([]);
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/users/search?query=${encodeURIComponent(
          friendSearchQuery,
        )}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (response.ok) {
        setFriendSearchResults(data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleSendFriendRequest = async (friendId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/users/friends/request/${friendId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("profile.toasts.requestFailed"), "error");
        return;
      }

      setFriends(data.friends || []);
      setFriendRequestsSent(data.friendRequestsSent || []);
      setFriendRequestsReceived(data.friendRequestsReceived || []);

      showToast(t("profile.toasts.requestSent"));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(`${API_URL}/api/users/account`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("profile.toasts.deleteFailed"), "error");
        return;
      }

      localStorage.removeItem("studyshare_user");
      localStorage.removeItem("studyshare_token");

      setUser(null);
      setDeleteAccountModalOpen(false);

      showToast(t("profile.toasts.deleted"));

      window.location.href = "/";
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  return (
    <section className="profile-page">
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            {profileData.avatar ? (
              <img
                src={URL.createObjectURL(profileData.avatar)}
                alt={t("profile.avatarPreview")}
              />
            ) : user?.avatar?.filePath ? (
              <img
                src={`${API_URL}${user.avatar.filePath}`}
                alt={t("common.userAvatar")}
              />
            ) : (
              <span>{user.fullName?.[0] || "S"}</span>
            )}
          </div>

          <div className="profile-header-text">
            <h1>{t("profile.myProfile")}</h1>
            <p>{t("profile.manage")}</p>
          </div>

          <div className="profile-header-actions">
            <Link to={`/users/${user.id}`} className="profile-public-link">
              {t("profile.viewPublic")}
            </Link>
            <button
              type="button"
              className="profile-logout-btn"
              onClick={() => setLogoutModalOpen(true)}
            >
              <PiSignOut />
              {t("common.logOut")}
            </button>
          </div>
        </div>

        <div className="profile-tabs">
          <button
            className={activeProfileTab === "profile" ? "active" : ""}
            onClick={() => setActiveProfileTab("profile")}
            type="button"
          >
            {t("profile.tabProfile")}
          </button>

          <button
            className={activeProfileTab === "friends" ? "active" : ""}
            onClick={() => setActiveProfileTab("friends")}
            type="button"
          >
            {t("profile.tabFriends")}
            {friendRequestsReceived.length > 0 && (
              <span className="profile-tab-badge">
                {friendRequestsReceived.length}
              </span>
            )}
          </button>

        </div>

        {activeProfileTab === "profile" && (
          <ProfileInfoTab
            user={user}
            profileData={profileData}
            setProfileData={setProfileData}
            setDeleteAccountModalOpen={setDeleteAccountModalOpen}
            handleUpdateProfile={handleUpdateProfile}
          />
        )}
        {activeProfileTab === "friends" && (
          <FriendsTab
            friendSearchQuery={friendSearchQuery}
            setFriendSearchQuery={setFriendSearchQuery}
            friendSearchResults={friendSearchResults}
            friends={friends}
            friendRequestsReceived={friendRequestsReceived}
            friendRequestsSent={friendRequestsSent}
            handleAcceptFriendRequest={handleAcceptFriendRequest}
            handleRemoveFriend={handleRemoveFriend}
            handleDeclineFriendRequest={handleDeclineFriendRequest}
            handleSearchUsers={handleSearchUsers}
            handleSendFriendRequest={handleSendFriendRequest}
          />
        )}

      </div>

      {confirmRemoveFriendId && (
        <ConfirmModal
          title={t("profile.removeFriendTitle")}
          message={t("profile.removeFriendText")}
          confirmLabel={t("profile.remove")}
          onCancel={() => setConfirmRemoveFriendId(null)}
          onConfirm={() => removeFriend(confirmRemoveFriendId)}
        />
      )}

      {deleteAccountModalOpen && (
        <DeleteAccountModal
          setDeleteAccountModalOpen={setDeleteAccountModalOpen}
          handleDeleteAccount={handleDeleteAccount}
        />
      )}
    </section>
  );
}

export default ProfilePage;
