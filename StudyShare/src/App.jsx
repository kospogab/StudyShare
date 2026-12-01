import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import "./index.css";
import "./styles/comments.css";
import "./styles/community.css";
import "./styles/home.css";
import "./styles/universities.css";
import "./styles/responsive.css";
import { API_URL } from "./config";
import CommunityPage from "./pages/CommunityPage";
import UniversitiesPage from "./pages/UniversitiesPage";
import ProfilePage from "./pages/ProfilePage";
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

function App() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const [activeModal, setActiveModal] = useState(null);

  // logged-in user from the browser storage (only if the token is still valid)
  const [user, setUser] = useState(loadSavedUser);

  const [commentsModalPost, setCommentsModalPost] = useState(null);

  const [deleteModalPostId, setDeleteModalPostId] = useState(null);

  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");

  const toastTimerRef = useRef(null);

  // Shows a message for 2.5 seconds. A new message cancels the old timer,
  // so an old timer can no longer hide a newer message too early.
  // useCallback: the same function on every render, so pages can use it in useEffect safely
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

  const [newPost, setNewPost] = useState({
    title: "",
    content: "",
    category: "question",
    tags: "",
    file: null,
  });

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

  const knownRoutes = ["/", "/universities", "/community", "/profile"];

  const isGroupPage = location.pathname.startsWith("/groups/");
  const isNotFoundPage =
    !knownRoutes.includes(location.pathname) && !isGroupPage;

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

  // Home page form: saves university + field of study to the profile
  // and opens Community filtered by that university.
  const handleGetStarted = async () => {
    if (!university.trim() || !fieldOfStudy.trim()) {
      showToast("Please enter your university and field of study.", "error");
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
        showToast(data.message || "Profile update failed", "error");
        return;
      }

      setUser(data.user);
      localStorage.setItem("studyshare_user", JSON.stringify(data.user));

      showToast("Your university and field of study were saved!");
      navigate(`/community?search=${encodeURIComponent(university.trim())}`);
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };


  const handleCreatePost = async (event) => {
    event.preventDefault();

    if (!user) {
      setActiveModal("login");
      return;
    }

    if (!newPost.title || !newPost.content) {
      showToast("Please enter post title and content.", "error");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();

      formData.append("title", newPost.title);
      formData.append("content", newPost.content);
      formData.append("category", newPost.category);

      const tagsArray = newPost.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0)
        .map((tag) => {
          const cleanTag = tag.startsWith("#") ? tag.slice(1) : tag;

          return `#${cleanTag.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "")}`;
        });

      formData.append("tags", JSON.stringify(tagsArray));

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
        showToast(data.message || "Post creation failed", "error");
        return;
      }

      setPosts([data.post, ...posts]);

      setNewPost({
        title: "",
        content: "",
        category: "question",
        tags: "",
        file: null,
      });

      setPostModalOpen(false);

      showToast("Post created successfully!");
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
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
        showToast(data.message || "Saving post failed", "error");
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
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    if (!loginData.email || !loginData.password) {
      showToast("Please fill in all login fields.", "error");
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
          data.message || "Incorrect email or password. Please try again.",
        );

        return;
      }

      localStorage.setItem("studyshare_token", data.token);
      localStorage.setItem("studyshare_user", JSON.stringify(data.user));

      setUser(data.user);
      setAuthErrorMessage("");
      setActiveModal(null);

      showToast(`Welcome back, ${data.user.fullName}!`);
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();

    if (
      !registerData.fullName ||
      !registerData.email ||
      !registerData.password
    ) {
      showToast("Please fill in all registration fields.", "error");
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
        showToast(data.message || "Registration failed", "error");
        return;
      }

      localStorage.setItem("studyshare_token", data.token);
      localStorage.setItem("studyshare_user", JSON.stringify(data.user));

      setUser(data.user);
      setActiveModal(null);

      showToast(`Account created. Welcome, ${data.user.fullName}!`);
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  // clears everything that belongs to the logged-in user
  const resetSessionState = () => {
    clearSession();
    setUser(null);
    setNavbarFriendRequests([]);
    setNavbarGroupInvites([]);
    setNavbarNotificationsOpen(false);
  };

  const handleLogout = () => {
    resetSessionState();
    setLogoutModalOpen(false);
    navigate("/");

    showToast("Logged out successfully!");
  };

  // the server answered 401 (token expired / account deleted): log out and ask to log in again
  const handleSessionExpired = useEffectEvent(() => {
    if (!user) return;

    resetSessionState();
    setCommentsModalPost(null);
    setPostModalOpen(false);
    setAuthErrorMessage("");
    setActiveModal("login");
    showToast("Your session has expired. Please log in again.", "error");
  });

  // login / logout in another browser tab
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
        showToast(data.message || "Like failed", "error");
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
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };


  // Sends a comment or a reply (text + optional file) and updates the post everywhere.
  // Returns true on success, so the input field knows it can clear itself.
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
        showToast(data.message || "Comment failed", "error");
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
      showToast("Server connection error. Check if backend is running.", "error");
      return false;
    }
  };

  const handleAddComment = async (comment) => {
    if (!commentsModalPost) return false;

    const ok = await submitComment(
      `${API_URL}/api/posts/${commentsModalPost._id}/comments`,
      comment,
    );

    if (ok) showToast("Comment added successfully!");
    return ok;
  };

  const handleAddReply = async (commentId, reply) => {
    if (!commentsModalPost) return false;

    const ok = await submitComment(
      `${API_URL}/api/posts/${commentsModalPost._id}/comments/${commentId}/replies`,
      reply,
    );

    if (ok) showToast("Reply added successfully!");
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
        showToast(data.message || "Post delete failed", "error");
        return;
      }

      setPosts((prevPosts) => prevPosts.filter((post) => post._id !== postId));

      if (commentsModalPost?._id === postId) {
        setCommentsModalPost(null);
      }

      setDeleteModalPostId(null);

      showToast("Post deleted successfully!");
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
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
        showToast(data.message || "Comment delete failed", "error");
        return;
      }

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === commentsModalPost._id ? data.post : post,
        ),
      );

      setCommentsModalPost(data.post);

      showToast("Comment deleted successfully!");
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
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
        showToast(data.message || "Reply delete failed", "error");
        return;
      }

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === commentsModalPost._id ? data.post : post,
        ),
      );

      setCommentsModalPost(data.post);

      showToast("Reply deleted successfully!");
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };


  const loadNavbarNotifications = useCallback(async () => {
    const currentUserId = user?.id || user?._id;

    // nobody is logged in: nothing to load (handleLogout already clears the lists)
    if (!currentUserId) {
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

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
        setNavbarGroupInvites(Array.isArray(groupsData) ? groupsData : []);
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
        setNavbarFriendRequests(friendsData.received || []);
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

    // load right after login, then refresh every 10 seconds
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
    navbarFriendRequests.length + navbarGroupInvites.length;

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
          path="/profile"
          element={
            <main className="main">
              <ProfilePage
                user={user}
                refreshNotifications={loadNavbarNotifications}
                setUser={setUser}
                setActiveModal={setActiveModal}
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
          user={user}
          canDelete={(item) => isAuthor(item, user)}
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
          title="Delete post?"
          message="Are you sure you want to delete this post? This action cannot be undone."
          confirmLabel="Delete"
          onCancel={() => setDeleteModalPostId(null)}
          onConfirm={() => handleDeletePost(deleteModalPostId)}
        />
      )}

      <Toast message={toastMessage} type={toastType} />

      {logoutModalOpen && (
        <ConfirmModal
          title="Log out?"
          message="Are you sure you want to log out of your account?"
          confirmLabel="Log out"
          confirmClassName="confirm-logout-btn"
          onCancel={() => setLogoutModalOpen(false)}
          onConfirm={handleLogout}
        />
      )}
    </div>
  );
}

export default App;
