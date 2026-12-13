import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import "./index.css";
import "./styles/comments.css";
import "./styles/community.css";
import "./styles/home.css";
import "./styles/universities.css";
import "./styles/post-modal.css";
import "./styles/user-profile.css";
import "./styles/responsive.css";
import { API_URL } from "./config";
import { emptyPost } from "./utils/posts";
import CommunityPage from "./pages/CommunityPage";
import UniversitiesPage from "./pages/UniversitiesPage";
import ProfilePage from "./pages/ProfilePage";
import GroupsPage from "./pages/GroupsPage";
import UserProfilePage from "./pages/UserProfilePage";
import GroupInvitePage from "./pages/GroupInvitePage";
import GroupPage from "./pages/GroupPage";
import NotFoundPage from "./pages/NotFoundPage";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import LoginModal from "./components/modals/LoginModal";
import RegisterModal from "./components/modals/RegisterModal";
import CreatePostModal from "./components/modals/CreatePostModal";
import CommentsModal from "./components/comments/CommentsModal";
import { isAuthor } from "./components/comments/commentUtils";
import ConfirmModal from "./components/modals/ConfirmModal";
import Toast from "./components/Toast";
import { useTheme } from "./hooks/useTheme";
import {
  TOKEN_KEY,
  USER_KEY,
  UNAUTHORIZED_EVENT,
  clearSession,
  loadSavedUser,
} from "./utils/session";
import { useT } from "./i18n/useLanguage";

function App() {
  const t = useT();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const [activeModal, setActiveModal] = useState(null);

  const [user, setUser] = useState(loadSavedUser);

  const [commentsModalPost, setCommentsModalPost] = useState(null);

  const [deleteModalPostId, setDeleteModalPostId] = useState(null);

  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");

  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    clearTimeout(toastTimerRef.current);

    setToastMessage(message);
    setToastType(type);

    toastTimerRef.current = setTimeout(() => {
      setToastMessage("");
      setToastType("success");
    }, 2500);
  }, []);

  const [university, setUniversity] = useState("");
  const [fieldOfStudy, setFieldOfStudy] = useState("");

  const [posts, setPosts] = useState([]);
  const [postModalOpen, setPostModalOpen] = useState(false);

  const [currentTime, setCurrentTime] = useState(() => Date.now());

  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const [authErrorMessage, setAuthErrorMessage] = useState("");

  const notificationsRef = useRef(null);

  const [navbarNotificationsOpen, setNavbarNotificationsOpen] = useState(false);
  const [navbarFriendRequests, setNavbarFriendRequests] = useState([]);
  const [navbarGroupInvites, setNavbarGroupInvites] = useState([]);
  const [navbarActivity, setNavbarActivity] = useState({ notifications: [], unreadCount: 0 });

  const [newPost, setNewPost] = useState(emptyPost);

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [registerData, setRegisterData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const location = useLocation();

  const knownRoutes = ["/", "/universities", "/community", "/groups", "/profile"];

  const isDynamicPage =
    location.pathname.startsWith("/groups/") || location.pathname.startsWith("/users/");
  const isNotFoundPage =
    !knownRoutes.includes(location.pathname) && !isDynamicPage;

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch(`${API_URL}/api/posts`);
        const data = await response.json();

        if (response.ok) {
          setPosts(data);
        }
      } catch (error) {
        console.error("Posts loading error:", error);
      }
    };

    fetchPosts();
  }, []);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000);

    return () => clearInterval(intervalId);
  }, []);

  const handleGetStarted = async () => {
    if (!university.trim() || !fieldOfStudy.trim()) {
      showToast(t("app.enterUniversity"), "error");
      return;
    }

    if (!user) {
      setActiveModal("register");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(`${API_URL}/api/users/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          university: university.trim(),
          fieldOfStudy: fieldOfStudy.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("app.profileUpdateFailed"), "error");
        return;
      }

      setUser(data.user);
      localStorage.setItem("studyshare_user", JSON.stringify(data.user));

      showToast(t("app.universitySaved"));
      navigate(`/community?search=${encodeURIComponent(university.trim())}`);
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleCreatePost = async (event) => {
    event.preventDefault();

    if (!user) {
      setActiveModal("login");
      return;
    }

    if (!newPost.title || !newPost.content) {
      showToast(t("app.enterPost"), "error");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();

      formData.append("title", newPost.title);
      formData.append("content", newPost.content);
      formData.append("category", newPost.category);

      formData.append("tags", JSON.stringify(newPost.tags));

      if (newPost.file) {
        formData.append("file", newPost.file);
      }

      const response = await fetch(`${API_URL}/api/posts`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("app.postCreateFailed"), "error");
        return;
      }

      setPosts([data.post, ...posts]);

      setNewPost(emptyPost());

      setPostModalOpen(false);

      showToast(t("app.postCreated"));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleToggleSavePost = async (postId) => {
    if (!user) {
      setActiveModal("login");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/posts/${postId}/save`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("app.saveFailed"), "error");
        return;
      }

      const updatedUser = {
        ...user,
        savedPosts: data.savedPosts,
      };

      setUser(updatedUser);
      localStorage.setItem("studyshare_user", JSON.stringify(updatedUser));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    if (!loginData.email || !loginData.password) {
      showToast(t("auth.fillLogin"), "error");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();

      if (!response.ok) {
        setAuthErrorMessage(
          data.message || t("auth.wrongCredentials"),
        );

        return;
      }

      localStorage.setItem("studyshare_token", data.token);
      localStorage.setItem("studyshare_user", JSON.stringify(data.user));

      setUser(data.user);
      setAuthErrorMessage("");
      setActiveModal(null);

      showToast(t("auth.welcomeBack", { name: data.user.fullName }));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();

    if (
      !registerData.fullName ||
      !registerData.email ||
      !registerData.password
    ) {
      showToast(t("auth.fillRegister"), "error");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: registerData.fullName,
          email: registerData.email,
          password: registerData.password,
          university,
          fieldOfStudy,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("auth.registrationFailed"), "error");
        return;
      }

      localStorage.setItem("studyshare_token", data.token);
      localStorage.setItem("studyshare_user", JSON.stringify(data.user));

      setUser(data.user);
      setActiveModal(null);

      showToast(t("auth.accountCreated", { name: data.user.fullName }));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const resetSessionState = () => {
    clearSession();
    setUser(null);
    setNavbarFriendRequests([]);
    setNavbarGroupInvites([]);
    setNavbarActivity({ notifications: [], unreadCount: 0 });
    setNavbarNotificationsOpen(false);
  };

  const handleLogout = () => {
    resetSessionState();
    setLogoutModalOpen(false);
    navigate("/");

    showToast(t("auth.loggedOut"));
  };

  const handleSessionExpired = useEffectEvent(() => {
    if (!user) return;

    resetSessionState();
    setCommentsModalPost(null);
    setPostModalOpen(false);
    setAuthErrorMessage("");
    setActiveModal("login");
    showToast(t("auth.sessionExpired"), "error");
  });

  const handleStorageChange = useEffectEvent((event) => {
    if (event.key !== TOKEN_KEY && event.key !== USER_KEY && event.key !== null) return;
    setUser(loadSavedUser());
  });

  useEffect(() => {
    const onUnauthorized = () => handleSessionExpired();
    const onStorage = (event) => handleStorageChange(event);

    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const handleLikePost = async (postId) => {
    if (!user) {
      setActiveModal("login");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/posts/${postId}/like`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("app.likeFailed"), "error");
        return;
      }

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === postId
            ? {
                ...post,
                likes: data.post.likes,
                likedBy: data.post.likedBy,
              }
            : post,
        ),
      );
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const submitComment = async (url, { text, file }) => {
    if (!user) {
      setActiveModal("login");
      return false;
    }

    if (!commentsModalPost || !text.trim()) {
      return false;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();
      formData.append("text", text.trim());

      if (file) {
        formData.append("file", file);
      }

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("app.commentFailed"), "error");
        return false;
      }

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === commentsModalPost._id ? data.post : post,
        ),
      );

      setCommentsModalPost(data.post);
      return true;
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
      return false;
    }
  };

  const handleAddComment = async (comment) => {
    if (!commentsModalPost) return false;

    const ok = await submitComment(
      `${API_URL}/api/posts/${commentsModalPost._id}/comments`,
      comment,
    );

    if (ok) showToast(t("app.commentAdded"));
    return ok;
  };

  const handleAddReply = async (commentId, reply) => {
    if (!commentsModalPost) return false;

    const ok = await submitComment(
      `${API_URL}/api/posts/${commentsModalPost._id}/comments/${commentId}/replies`,
      reply,
    );

    if (ok) showToast(t("app.replyAdded"));
    return ok;
  };

  const handleOpenComments = (post) => {
    setCommentsModalPost(post);
  };

  const handleDeletePost = async (postId) => {
    if (!user) {
      setActiveModal("login");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/posts/${postId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("app.postDeleteFailed"), "error");
        return;
      }

      setPosts((prevPosts) => prevPosts.filter((post) => post._id !== postId));

      if (commentsModalPost?._id === postId) {
        setCommentsModalPost(null);
      }

      setDeleteModalPostId(null);

      showToast(t("app.postDeleted"));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!user) {
      setActiveModal("login");
      return;
    }

    if (!commentsModalPost) {
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/posts/${commentsModalPost._id}/comments/${commentId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("app.commentDeleteFailed"), "error");
        return;
      }

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === commentsModalPost._id ? data.post : post,
        ),
      );

      setCommentsModalPost(data.post);

      showToast(t("app.commentDeleted"));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleDeleteReply = async (commentId, replyId) => {
    if (!user) {
      setActiveModal("login");
      return;
    }

    if (!commentsModalPost) {
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/posts/${commentsModalPost._id}/comments/${commentId}/replies/${replyId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("app.replyDeleteFailed"), "error");
        return;
      }

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === commentsModalPost._id ? data.post : post,
        ),
      );

      setCommentsModalPost(data.post);

      showToast(t("app.replyDeleted"));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const loadNavbarNotifications = useCallback(async () => {
    const currentUserId = user?.id || user?._id;

    if (!currentUserId) {
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const activityResponse = await fetch(`${API_URL}/api/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const activityData = activityResponse.ok ? await activityResponse.json() : null;
      const dismissedFriends = new Set(activityData?.dismissedFriendRequests || []);
      const dismissedGroups = new Set(activityData?.dismissedGroupInvites || []);

      if (activityData) {
        setNavbarActivity({
          notifications: activityData.notifications || [],
          unreadCount: activityData.unreadCount || 0,
        });
      }

      const groupsResponse = await fetch(
        `${API_URL}/api/groups/invites/my`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const groupsData = await groupsResponse.json();

      if (groupsResponse.ok) {
        setNavbarGroupInvites(
          (Array.isArray(groupsData) ? groupsData : []).filter(
            (group) => !dismissedGroups.has(String(group._id)),
          ),
        );
      } else {
        setNavbarGroupInvites([]);
      }

      const friendsResponse = await fetch(
        `${API_URL}/api/users/friend-requests`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const friendsData = await friendsResponse.json();

      if (friendsResponse.ok) {
        setNavbarFriendRequests(
          (friendsData.received || []).filter(
            (requestUser) => !dismissedFriends.has(String(requestUser._id || requestUser.id)),
          ),
        );
      } else {
        setNavbarFriendRequests([]);
      }
    } catch (error) {
      console.error(error);
      setNavbarFriendRequests([]);
      setNavbarGroupInvites([]);
    }
  }, [user?.id, user?._id]);

  useEffect(() => {
    const currentUserId = user?.id || user?._id;

    if (!currentUserId) {
      return;
    }

    const firstLoad = setTimeout(loadNavbarNotifications, 0);
    const notificationsInterval = setInterval(loadNavbarNotifications, 10000);

    return () => {
      clearTimeout(firstLoad);
      clearInterval(notificationsInterval);
    };
  }, [user?.id, user?._id, loadNavbarNotifications]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setNavbarNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const navbarNotificationsCount =
    navbarFriendRequests.length + navbarGroupInvites.length + navbarActivity.unreadCount;

  const activityRequest = (method) =>
    fetch(`${API_URL}/api/notifications${method === "PUT" ? "/read-all" : ""}`, {
      method,
      headers: { Authorization: `Bearer ${localStorage.getItem("studyshare_token")}` },
    }).catch((error) => console.error(error));

  const markActivityRead = () => {
    if (navbarActivity.unreadCount === 0) return;
    setNavbarActivity((previous) => ({ ...previous, unreadCount: 0 }));
    activityRequest("PUT");
  };

  const clearActivity = () => {
    setNavbarActivity({ notifications: [], unreadCount: 0 });
    setNavbarFriendRequests([]);
    setNavbarGroupInvites([]);
    activityRequest("DELETE");
  };

  const openActivity = async (notification) => {
    setNavbarNotificationsOpen(false);
    const highlightId = notification.replyId || notification.commentId;

    if (notification.groupPost && notification.group) {
      const params = new URLSearchParams({ post: notification.groupPost._id });
      if (highlightId) params.set("comment", highlightId);
      navigate(`/groups/${notification.group._id}?${params}`);
      return;
    }

    if (!notification.post) return;

    navigate("/community");

    try {
      const response = await fetch(`${API_URL}/api/posts`);
      const data = await response.json();

      if (!response.ok) return;

      setPosts(data);
      const post = data.find((item) => item._id === notification.post._id);

      if (post) {
        setCommentsModalPost({ ...post, highlightId });
      } else {
        showToast(t("app.postWasDeleted"), "error");
      }
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  return (
    <div className="page">
      {!isNotFoundPage && (
        <Header
          theme={theme}
          toggleTheme={toggleTheme}
          setActiveModal={setActiveModal}
          user={user}
          setLogoutModalOpen={setLogoutModalOpen}
          setAuthErrorMessage={setAuthErrorMessage}
          notificationsRef={notificationsRef}
          navbarNotificationsOpen={navbarNotificationsOpen}
          setNavbarNotificationsOpen={setNavbarNotificationsOpen}
          navbarFriendRequests={navbarFriendRequests}
          navbarGroupInvites={navbarGroupInvites}
          loadNavbarNotifications={loadNavbarNotifications}
          navbarNotificationsCount={navbarNotificationsCount}
          navbarActivity={navbarActivity.notifications}
          onNotificationsOpened={markActivityRead}
          onOpenActivity={openActivity}
          onClearActivity={clearActivity}
        />
      )}

      <Routes>
        <Route
          path="/"
          element={
            <main className="main">
              <HomePage
                university={university}
                setUniversity={setUniversity}
                fieldOfStudy={fieldOfStudy}
                setFieldOfStudy={setFieldOfStudy}
                handleGetStarted={handleGetStarted}
                posts={posts}
              />
            </main>
          }
        />

        <Route
          path="/community"
          element={
            <main className="community-main-wrapper">
              <CommunityPage
                key={location.search}
                posts={posts}
                user={user}
                onCreatePost={() =>
                  user ? setPostModalOpen(true) : setActiveModal("login")
                }
                onRequireLogin={() => setActiveModal("login")}
                showToast={showToast}
                onToggleSavePost={handleToggleSavePost}
                onLikePost={handleLikePost}
                onOpenComments={handleOpenComments}
                onAskDeletePost={(postId) => setDeleteModalPostId(postId)}
                currentTime={currentTime}
              />
            </main>
          }
        />
        <Route
          path="/universities"
          element={
            <main className="main">
              <UniversitiesPage
                user={user}
                setUser={setUser}
                showToast={showToast}
                onRequireLogin={() => setActiveModal("login")}
              />
            </main>
          }
        />

        <Route
          path="/groups"
          element={
            <main className="main">
              <GroupsPage
                user={user}
                refreshNotifications={loadNavbarNotifications}
                setActiveModal={setActiveModal}
                showToast={showToast}
              />
            </main>
          }
        />

        <Route
          path="/users/:userId"
          element={
            <main className="main">
              <UserProfilePage
                key={location.pathname}
                user={user}
                refreshNotifications={loadNavbarNotifications}
                setActiveModal={setActiveModal}
                showToast={showToast}
              />
            </main>
          }
        />

        <Route
          path="/profile"
          element={
            <main className="main">
              <ProfilePage
                user={user}
                refreshNotifications={loadNavbarNotifications}
                setUser={setUser}
                setActiveModal={setActiveModal}
                setLogoutModalOpen={setLogoutModalOpen}
                showToast={showToast}
              />
            </main>
          }
        />

        <Route
          path="/groups/invite/:inviteCode"
          element={
            <main className="main">
              <GroupInvitePage
                user={user}
                setActiveModal={setActiveModal}
                showToast={showToast}
              />
            </main>
          }
        />

        <Route
          path="/groups/:groupId"
          element={
            <main className="main">
              <GroupPage
                user={user}
                setActiveModal={setActiveModal}
                showToast={showToast}
              />
            </main>
          }
        />

        <Route
          path="*"
          element={
            <main className="main">
              <NotFoundPage />
            </main>
          }
        />
      </Routes>

      {activeModal === "login" && (
        <LoginModal
          setActiveModal={setActiveModal}
          authErrorMessage={authErrorMessage}
          loginData={loginData}
          setLoginData={setLoginData}
          handleLogin={handleLogin}
        />
      )}

      {activeModal === "register" && (
        <RegisterModal
          setActiveModal={setActiveModal}
          setAuthErrorMessage={setAuthErrorMessage}
          registerData={registerData}
          setRegisterData={setRegisterData}
          handleRegister={handleRegister}
        />
      )}

      {postModalOpen && (
        <CreatePostModal
          user={user}
          setPostModalOpen={setPostModalOpen}
          newPost={newPost}
          setNewPost={setNewPost}
          handleCreatePost={handleCreatePost}
        />
      )}

      {commentsModalPost && (
        <CommentsModal
          postTitle={commentsModalPost.title}
          comments={commentsModalPost.comments}
          highlightId={commentsModalPost.highlightId}
          user={user}
          canDelete={(item) => user?.role === "admin" || isAuthor(item, user)}
          onClose={() => setCommentsModalPost(null)}
          onAddComment={handleAddComment}
          onAddReply={handleAddReply}
          onDeleteComment={handleDeleteComment}
          onDeleteReply={handleDeleteReply}
          fileHref={(item) => `${API_URL}/uploads/${item.file.fileName}`}
          onLoginClick={() => {
            setCommentsModalPost(null);
            setActiveModal("login");
          }}
        />
      )}

      {deleteModalPostId && (
        <ConfirmModal
          title={t("app.deletePostTitle")}
          message={t("app.deletePostMessage")}
          confirmLabel={t("common.delete")}
          onCancel={() => setDeleteModalPostId(null)}
          onConfirm={() => handleDeletePost(deleteModalPostId)}
        />
      )}

      <Toast message={toastMessage} type={toastType} />

      {logoutModalOpen && (
        <ConfirmModal
          title={t("auth.logoutTitle")}
          message={t("auth.logoutMessage")}
          confirmLabel={t("common.logOut")}
          confirmClassName="confirm-logout-btn"
          onCancel={() => setLogoutModalOpen(false)}
          onConfirm={handleLogout}
        />
      )}
    </div>
  );
}

export default App;
