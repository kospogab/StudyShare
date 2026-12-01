import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import "./index.css";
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
import CommentsModal from "./components/modals/CommentsModal";
import ConfirmModal from "./components/modals/ConfirmModal";
import Toast from "./components/Toast";

function App() {
  const navigate = useNavigate();

  const [activeModal, setActiveModal] = useState(null);

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("studyshare_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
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

  const handleGetStarted = async () => {
    if (!university || !fieldOfStudy) {
      alert("Please enter your university and field of study.");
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
          university,
          fieldOfStudy,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Profile update failed");
        return;
      }

      setUser(data.user);
      localStorage.setItem("studyshare_user", JSON.stringify(data.user));

      alert("Your university and field of study were saved!");
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleCreatePost = async (event) => {
    event.preventDefault();

    if (!user) {
      setActiveModal("login");
      return;
    }

    if (!newPost.title || !newPost.content) {
      alert("Please enter post title and content.");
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
        alert(data.message || "Post creation failed");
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

      setToastMessage("Post created successfully!");
      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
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
        alert(data.message || "Saving post failed");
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
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    if (!loginData.email || !loginData.password) {
      alert("Please fill in all login fields.");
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

      setTimeout(() => {
        loadNavbarNotifications();
      }, 300);

      setToastMessage(`Welcome back, ${data.user.fullName}!`);

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();

    if (
      !registerData.fullName ||
      !registerData.email ||
      !registerData.password
    ) {
      alert("Please fill in all registration fields.");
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
        alert(data.message || "Registration failed");
        return;
      }

      localStorage.setItem("studyshare_token", data.token);
      localStorage.setItem("studyshare_user", JSON.stringify(data.user));

      setTimeout(() => {
        loadNavbarNotifications();
      }, 300);

      setUser(data.user);
      setActiveModal(null);

      setToastMessage(`Account created. Welcome, ${data.user.fullName}!`);

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("studyshare_user");
    localStorage.removeItem("studyshare_token");

    setUser(null);
    setLogoutModalOpen(false);
    navigate("/");

    setNavbarFriendRequests([]);
    setNavbarGroupInvites([]);
    setNavbarNotificationsOpen(false);

    setToastMessage("Logged out successfully!");

    setTimeout(() => {
      setToastMessage("");
    }, 2500);
  };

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
        alert(data.message || "Like failed");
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
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleAddComment = async (event) => {
    event.preventDefault();

    if (!user) {
      setActiveModal("login");
      return;
    }

    if (!commentsModalPost) {
      return;
    }

    if (!newComment.text.trim()) {
      alert("Comment cannot be empty.");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();
      formData.append("text", newComment.text);

      if (newComment.file) {
        formData.append("file", newComment.file);
      }

      const response = await fetch(
        `${API_URL}/api/posts/${commentsModalPost._id}/comments`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Comment failed");
        return;
      }

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === commentsModalPost._id ? data.post : post,
        ),
      );

      setCommentsModalPost(data.post);

      setToastMessage("Reply deleted successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);

      setNewComment({
        text: "",
        file: null,
      });

      setToastMessage("Comment added successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleAddReply = async (event, commentId) => {
    event.preventDefault();

    if (!user) {
      setActiveModal("login");
      return;
    }

    if (!commentsModalPost) {
      return;
    }

    const replyData = replyForms[commentId];

    if (!replyData || !replyData.text.trim()) {
      alert("Reply cannot be empty.");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();
      formData.append("text", replyData.text);

      if (replyData.file) {
        formData.append("file", replyData.file);
      }

      const response = await fetch(
        `${API_URL}/api/posts/${commentsModalPost._id}/comments/${commentId}/replies`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Reply failed");
        return;
      }

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === commentsModalPost._id ? data.post : post,
        ),
      );

      setCommentsModalPost(data.post);

      setReplyForms((prevForms) => ({
        ...prevForms,
        [commentId]: {
          open: true,
          text: "",
          file: null,
        },
      }));
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const [commentsModalPost, setCommentsModalPost] = useState(null);

  const [newComment, setNewComment] = useState({
    text: "",
    file: null,
  });

  const [replyForms, setReplyForms] = useState({});

  const [openReplies, setOpenReplies] = useState({});

  const toggleReplies = (commentId) => {
    setOpenReplies((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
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
        alert(data.message || "Post delete failed");
        return;
      }

      setPosts((prevPosts) => prevPosts.filter((post) => post._id !== postId));

      if (commentsModalPost?._id === postId) {
        setCommentsModalPost(null);
      }

      setDeleteModalPostId(null);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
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
        alert(data.message || "Comment delete failed");
        return;
      }

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === commentsModalPost._id ? data.post : post,
        ),
      );

      setCommentsModalPost(data.post);

      setToastMessage("Comment deleted successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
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
        alert(data.message || "Reply delete failed");
        return;
      }

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === commentsModalPost._id ? data.post : post,
        ),
      );

      setCommentsModalPost(data.post);

      setToastMessage("Reply deleted successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const [deleteModalPostId, setDeleteModalPostId] = useState(null);

  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");

  const showToast = (message, type = "success") => {
    setToastMessage(message);
    setToastType(type);

    setTimeout(() => {
      setToastMessage("");
      setToastType("success");
    }, 2500);
  };

  const loadNavbarNotifications = useCallback(async () => {
    const currentUserId = user?.id || user?._id;

    if (!currentUserId) {
      setNavbarFriendRequests([]);
      setNavbarGroupInvites([]);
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

    loadNavbarNotifications();

    const notificationsInterval = setInterval(() => {
      loadNavbarNotifications();
    }, 10000);

    return () => {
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
              />
            </main>
          }
        />

        <Route
          path="/community"
          element={
            <main className="community-main-wrapper">
              <CommunityPage
                posts={posts}
                user={user}
                onCreatePost={() => setPostModalOpen(true)}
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
              <UniversitiesPage />
            </main>
          }
        />

        <Route
          path="/profile"
          element={
            <main className="main">
              <ProfilePage
                user={user}
                setUser={setUser}
                setToastMessage={setToastMessage}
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
                setToastMessage={setToastMessage}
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
                setToastMessage={setToastMessage}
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
          user={user}
          handleAddComment={handleAddComment}
          handleAddReply={handleAddReply}
          commentsModalPost={commentsModalPost}
          setCommentsModalPost={setCommentsModalPost}
          newComment={newComment}
          setNewComment={setNewComment}
          replyForms={replyForms}
          setReplyForms={setReplyForms}
          openReplies={openReplies}
          toggleReplies={toggleReplies}
          handleDeleteComment={handleDeleteComment}
          handleDeleteReply={handleDeleteReply}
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
