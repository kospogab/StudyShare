import {
  Routes,
  Route,
  NavLink,
  useParams,
  useNavigate,
  useSearchParams,
  useLocation,
} from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import "./index.css";
import {
  FiSearch,
  FiEdit3,
  FiHelpCircle,
  FiClipboard,
  FiFileText,
  FiBookmark,
  FiMessageSquare,
  FiHeart,
  FiMonitor,
  FiBriefcase,
  FiBookOpen,
  FiBell,
} from "react-icons/fi";

import { PiUsersThreeBold, PiStudentBold, PiMedalBold } from "react-icons/pi";

import { FaDatabase } from "react-icons/fa";

const formatPostTime = (date, currentTime = Date.now()) => {
  if (!date) return "Just now";

  const postDate = new Date(date);
  const now = new Date(currentTime);

  const diffMs = now - postDate;
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 120) {
    return "Just now";
  }

  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }

  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  if (diffDays < 7) {
    return `${diffDays}d ago`;
  }

  return postDate.toLocaleDateString("en-GB");
};

const renderCommentText = (text) => {
  if (!text) return "";

  const mentionMatch = text.match(
    /^@([\p{L}\p{N}]+)(?:\s+([\p{L}\p{N}]+))?\s/u,
  );

  if (!mentionMatch) {
    return text;
  }

  const mention = mentionMatch[0].trim();
  const restText = text.slice(mentionMatch[0].length);

  return (
    <>
      <span className="mention-badge">{mention}</span>
      {restText && <span> {restText}</span>}
    </>
  );
};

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
        const response = await fetch("http://localhost:5000/api/posts");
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

      const response = await fetch("http://localhost:5000/api/users/profile", {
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

      const response = await fetch("http://localhost:5000/api/posts", {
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
        `http://localhost:5000/api/posts/${postId}/save`,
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
      const response = await fetch("http://localhost:5000/api/auth/login", {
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
      const response = await fetch("http://localhost:5000/api/auth/register", {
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
        `http://localhost:5000/api/posts/${postId}/like`,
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
        `http://localhost:5000/api/posts/${commentsModalPost._id}/comments`,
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
        `http://localhost:5000/api/posts/${commentsModalPost._id}/comments/${commentId}/replies`,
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
        `http://localhost:5000/api/posts/${postId}`,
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
        `http://localhost:5000/api/posts/${commentsModalPost._id}/comments/${commentId}`,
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
        `http://localhost:5000/api/posts/${commentsModalPost._id}/comments/${commentId}/replies/${replyId}`,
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
        "http://localhost:5000/api/groups/invites/my",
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
        "http://localhost:5000/api/users/friend-requests",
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
        <header className="header">
          <NavLink to="/" className="logo">
            <div className="logo-icon">
              <FiBookOpen />
            </div>

            <span className="logo-text">StudyShare</span>
          </NavLink>

          <nav className="nav">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/universities"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              Universities
            </NavLink>

            <NavLink
              to="/community"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              Community
            </NavLink>
          </nav>

          <div className="header-actions">
            <button className="language-btn">文 ENG</button>

            <div className="navbar-notifications" ref={notificationsRef}>
              <button
                type="button"
                className="notification-bell-btn"
                onClick={async () => {
                  await loadNavbarNotifications();
                  setNavbarNotificationsOpen((prevOpen) => !prevOpen);
                }}
              >
                <FiBell />

                {navbarNotificationsCount > 0 && (
                  <span className="notification-badge">
                    {navbarNotificationsCount}
                  </span>
                )}
              </button>

              {navbarNotificationsOpen && (
                <div className="notifications-dropdown">
                  <div className="notifications-dropdown-header">
                    <h3>Notifications</h3>
                  </div>

                  {navbarNotificationsCount > 0 ? (
                    <div className="notifications-list">
                      {navbarFriendRequests.map((requestUser) => (
                        <div
                          className="notification-item"
                          key={`friend-${requestUser._id || requestUser.id}`}
                        >
                          <div className="notification-dot friend"></div>

                          <div>
                            <h4>Friend request</h4>
                            <p>
                              {requestUser.fullName || "Student"} wants to add
                              you as a friend.
                            </p>
                          </div>
                        </div>
                      ))}

                      {navbarGroupInvites.map((group) => (
                        <div
                          className="notification-item"
                          key={`group-${group._id}`}
                        >
                          <div className="notification-dot group"></div>

                          <div>
                            <h4>Group invitation</h4>
                            <p>You were invited to join {group.name}.</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="notifications-empty">
                      No notifications yet.
                    </div>
                  )}

                  <button
                    type="button"
                    className="notifications-view-btn"
                    onClick={() => {
                      setNavbarNotificationsOpen(false);

                      if (navbarFriendRequests.length > 0) {
                        navigate("/profile?tab=friends");
                      } else {
                        navigate("/profile?tab=groups");
                      }
                    }}
                  >
                    View invitations
                  </button>
                </div>
              )}
            </div>

            {user ? (
              <>
                <NavLink to="/profile" className="profile-header-link">
                  <span className="header-user-avatar">
                    {user.avatar?.filePath ? (
                      <img
                        src={`http://localhost:5000${user.avatar.filePath}`}
                        alt="User avatar"
                      />
                    ) : (
                      user.fullName?.[0] || "S"
                    )}
                  </span>

                  <span className="user-name">Hi, {user.fullName}</span>
                </NavLink>
                <button
                  className="logout-btn"
                  onClick={() => setLogoutModalOpen(true)}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <button
                  className="login-btn"
                  onClick={() => {
                    setAuthErrorMessage("");
                    setActiveModal("login");
                  }}
                >
                  Log in
                </button>
                <button
                  className="signup-btn"
                  onClick={() => setActiveModal("register")}
                >
                  Sign up
                </button>
              </>
            )}
          </div>
        </header>
      )}

      <Routes>
        <Route
          path="/"
          element={
            <main className="main">
              <>
                <section className="hero">
                  <div className="hero-left">
                    <div className="badge">
                      <span className="flag"></span>
                      <span>For students in Poland</span>
                    </div>

                    <h1 className="hero-title">
                      Find your university.
                      <br />
                      Share notes.
                      <br />
                      <span>Study together.</span>
                    </h1>

                    <p className="hero-description">
                      Quickly find study materials and connect with students
                      from your faculty and across Poland.
                    </p>

                    <div className="search-box">
                      <div className="input-item">
                        <span className="select-icon">🏛️</span>
                        <input
                          type="text"
                          placeholder="University name"
                          value={university}
                          onChange={(event) =>
                            setUniversity(event.target.value)
                          }
                        />
                      </div>

                      <div className="divider"></div>

                      <div className="input-item">
                        <span className="select-icon">👥</span>
                        <input
                          type="text"
                          placeholder="Field of study"
                          value={fieldOfStudy}
                          onChange={(event) =>
                            setFieldOfStudy(event.target.value)
                          }
                        />
                      </div>

                      <button
                        className="get-started-btn"
                        onClick={handleGetStarted}
                      >
                        Get started
                      </button>
                    </div>
                  </div>

                  <div className="how-card">
                    <div className="card-top-line"></div>

                    <h2>How StudyShare works</h2>

                    <p className="how-subtitle">
                      Find your university, join your program, and access useful
                      <br />
                      materials in minutes.
                    </p>

                    <div className="steps">
                      <div className="step">
                        <div className="step-icon">🏛️</div>

                        <div className="step-heading">
                          <span className="step-number">1</span>
                          <h3>Choose university</h3>
                        </div>

                        <p>
                          Browse universities
                          <br />
                          in Poland.
                        </p>
                      </div>

                      <div className="step step-bordered">
                        <div className="step-icon">👥</div>

                        <div className="step-heading">
                          <span className="step-number">2</span>
                          <h3>Join your program</h3>
                        </div>

                        <p>
                          Find students from
                          <br />
                          your faculty and year.
                        </p>
                      </div>

                      <div className="step step-bordered">
                        <div className="step-icon">✅</div>

                        <div className="step-heading">
                          <span className="step-number">3</span>
                          <h3>Explore resources</h3>
                        </div>

                        <p>
                          Access notes,
                          <br />
                          presentations, and
                          <br />
                          exam materials.
                        </p>
                      </div>
                    </div>

                    <div className="find-section">
                      <h3>What you can find</h3>

                      <div className="find-items">
                        <div className="find-item">
                          <span className="find-icon">▤</span>
                          <span>Notes</span>
                        </div>

                        <span className="find-separator"></span>

                        <div className="find-item">
                          <span className="find-icon">▱</span>
                          <span>Presentations</span>
                        </div>

                        <span className="find-separator"></span>

                        <div className="find-item">
                          <span className="find-icon">◇</span>
                          <span>Exam materials</span>
                        </div>

                        <span className="find-separator"></span>

                        <div className="find-item">
                          <span className="find-icon">♙</span>
                          <span>Student community</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="features">
                  <div className="feature-card">
                    <div className="feature-icon">▤</div>
                    <div>
                      <h3>Notes & Presentations</h3>
                      <p>
                        Access high-quality notes and presentations shared by
                        students.
                      </p>
                    </div>
                  </div>

                  <div className="feature-card">
                    <div className="feature-icon">♙</div>
                    <div>
                      <h3>Student Community</h3>
                      <p>
                        Ask questions, share knowledge, and connect with peers.
                      </p>
                    </div>
                  </div>

                  <div className="feature-card">
                    <div className="feature-icon">◇</div>
                    <div>
                      <h3>Exam Materials</h3>
                      <p>
                        Browse past exams and study guides to prepare with
                        confidence.
                      </p>
                    </div>
                  </div>
                </section>

                <section className="resources-section">
                  <h2>Recent resources</h2>

                  <div className="resources">
                    <div className="resource-card">
                      <div className="resource-icon">▤</div>
                      <div className="resource-info">
                        <h3>Algorithms notes</h3>
                        <p>DOCX</p>
                      </div>
                      <span className="resource-time">2h ago</span>
                      <span className="download-icon">⇩</span>
                    </div>

                    <div className="resource-card">
                      <div className="resource-icon">▤</div>
                      <div className="resource-info">
                        <h3>Database presentation</h3>
                        <p>PPTX</p>
                      </div>
                      <span className="resource-time">2h ago</span>
                      <span className="download-icon">⇩</span>
                    </div>

                    <div className="resource-card">
                      <div className="resource-icon">▤</div>
                      <div className="resource-info">
                        <h3>Math summary</h3>
                        <p>PDF</p>
                      </div>
                      <span className="resource-time">2h ago</span>
                      <span className="download-icon">⇩</span>
                    </div>
                  </div>
                </section>
              </>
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
        <div className="modal-overlay">
          <div className="auth-modal">
            <button
              className="modal-close"
              onClick={() => setActiveModal(null)}
            >
              ×
            </button>

            <h2>Log in</h2>
            <p>Access your StudyShare account.</p>

            {authErrorMessage && (
              <div className="auth-error-message">
                <span className="auth-error-icon">!</span>
                <span>{authErrorMessage}</span>
              </div>
            )}

            <form onSubmit={handleLogin}>
              <label>Email</label>
              <input
                type="email"
                placeholder="student@example.com"
                value={loginData.email}
                onChange={(event) =>
                  setLoginData({ ...loginData, email: event.target.value })
                }
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={loginData.password}
                onChange={(event) =>
                  setLoginData({ ...loginData, password: event.target.value })
                }
              />

              <button type="submit" className="auth-submit-btn">
                Log in
              </button>
            </form>

            <p className="auth-switch">
              Don't have an account?{" "}
              <button onClick={() => setActiveModal("register")}>
                Sign up
              </button>
            </p>
          </div>
        </div>
      )}

      {activeModal === "register" && (
        <div className="modal-overlay">
          <div className="auth-modal">
            <button
              className="modal-close"
              onClick={() => setActiveModal(null)}
            >
              ×
            </button>

            <h2>Create account</h2>
            <p>Join your university community.</p>

            <form onSubmit={handleRegister}>
              <label>Full name</label>
              <input
                type="text"
                placeholder="Anna Kowalska"
                value={registerData.fullName}
                onChange={(event) =>
                  setRegisterData({
                    ...registerData,
                    fullName: event.target.value,
                  })
                }
              />

              <label>Email</label>
              <input
                type="email"
                placeholder="student@example.com"
                value={registerData.email}
                onChange={(event) => {
                  setAuthErrorMessage("");

                  setLoginData({
                    ...loginData,
                    email: event.target.value,
                  });
                }}
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Create a password"
                value={registerData.password}
                onChange={(event) => {
                  setAuthErrorMessage("");

                  setLoginData({
                    ...loginData,
                    password: event.target.value,
                  });
                }}
              />

              <button type="submit" className="auth-submit-btn">
                Create account
              </button>
            </form>

            <p className="auth-switch">
              Already have an account?{" "}
              <button
                onClick={() => {
                  setAuthErrorMessage("");
                  setActiveModal("login");
                }}
              >
                Log in
              </button>
            </p>
          </div>
        </div>
      )}

      {postModalOpen && (
        <div className="modal-overlay">
          <div className="auth-modal create-post-modal">
            <button
              className="modal-close"
              onClick={() => setPostModalOpen(false)}
            >
              ×
            </button>

            <h2>Create post</h2>
            <p>Share a question, note, or study tip with your community.</p>

            <form onSubmit={handleCreatePost}>
              <label>Post title</label>
              <input
                type="text"
                placeholder="Example: Does anyone have database notes?"
                value={newPost.title}
                maxLength={200}
                onChange={(event) =>
                  setNewPost({ ...newPost, title: event.target.value })
                }
              />
              <p className="form-hint">{newPost.title.length}/200 characters</p>

              <label>Content</label>
              <textarea
                placeholder="Write your post..."
                value={newPost.content}
                maxLength={240}
                onChange={(event) =>
                  setNewPost({ ...newPost, content: event.target.value })
                }
              />
              <p className="form-hint">
                {newPost.content.length}/240 characters
              </p>

              <label>Category</label>

              <div className="custom-select">
                <button
                  type="button"
                  className="custom-select-btn"
                  onClick={() =>
                    setNewPost({
                      ...newPost,
                      categoryOpen: !newPost.categoryOpen,
                    })
                  }
                >
                  {newPost.category === "question" && "Question"}
                  {newPost.category === "exam" && "Exam tips"}
                  {newPost.category === "notes" && "Notes"}

                  <span>⌄</span>
                </button>

                {newPost.categoryOpen && (
                  <div className="custom-select-menu">
                    <button
                      type="button"
                      onClick={() =>
                        setNewPost({
                          ...newPost,
                          category: "question",
                          categoryOpen: false,
                        })
                      }
                    >
                      Question
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setNewPost({
                          ...newPost,
                          category: "exam",
                          categoryOpen: false,
                        })
                      }
                    >
                      Exam tips
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setNewPost({
                          ...newPost,
                          category: "notes",
                          categoryOpen: false,
                        })
                      }
                    >
                      Notes
                    </button>
                  </div>
                )}
              </div>

              <label>Tags</label>
              <input
                type="text"
                placeholder="informatyka, математика, zarządzanie"
                value={newPost.tags}
                onChange={(event) => {
                  let value = event.target.value;

                  value = value.toLowerCase();

                  value = value.replace(/[^\p{L}\p{N},\s#]/gu, "");

                  const tags = value.split(",").map((tag) => tag.trim());
                  const realTags = tags.filter((tag) => tag.length > 0);

                  const hasTooManyTags = realTags.length > 8;
                  const hasTooLongTag = realTags.some((tag) => {
                    const cleanTag = tag.startsWith("#") ? tag.slice(1) : tag;
                    return cleanTag.length > 15;
                  });

                  if (hasTooManyTags || hasTooLongTag) {
                    return;
                  }

                  setNewPost({ ...newPost, tags: value });
                }}
              />
              <p className="form-hint">Maximum 8 tags, 15 characters each.</p>

              <label>Attachment</label>

              <div className="file-upload-box">
                <label className="file-upload-btn" htmlFor="post-file">
                  Choose file
                </label>

                <span className="file-upload-name">
                  {newPost.file ? newPost.file.name : "No file selected"}
                </span>

                <input
                  id="post-file"
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip"
                  onChange={(event) =>
                    setNewPost({ ...newPost, file: event.target.files[0] })
                  }
                />
              </div>

              <button type="submit" className="auth-submit-btn">
                Publish post
              </button>
            </form>
          </div>
        </div>
      )}

      {commentsModalPost && (
        <div className="modal-overlay">
          <div className="comments-modal">
            <button
              className="modal-close"
              onClick={() => setCommentsModalPost(null)}
            >
              ×
            </button>

            <div className="comments-modal-header">
              <h2>Comments</h2>
              <p>{commentsModalPost.title}</p>
            </div>

            <div className="comments-scroll-area">
              {commentsModalPost.comments?.length > 0 ? (
                commentsModalPost.comments.map((comment) => (
                  <div className="comment-card" key={comment._id}>
                    <div className="comment-main">
                      <div className="comment-avatar">
                        {comment.author?.fullName?.[0] || "S"}
                      </div>

                      <div className="comment-content">
                        <div className="comment-header-row">
                          <h3>{comment.author?.fullName || "Student"}</h3>

                          {(comment.author?._id === user?.id ||
                            comment.author?.id === user?.id) && (
                            <button
                              type="button"
                              className="delete-comment-btn"
                              onClick={() => handleDeleteComment(comment._id)}
                            >
                              Delete
                            </button>
                          )}
                        </div>

                        <p>{renderCommentText(comment.text)}</p>

                        {comment.file?.filePath && (
                          <a
                            className="comment-file"
                            href={`http://localhost:5000/uploads/${comment.file.fileName}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <FiFileText />
                            {comment.file.originalName}
                          </a>
                        )}

                        <button
                          type="button"
                          className="reply-toggle-btn"
                          onClick={() =>
                            setReplyForms({
                              ...replyForms,
                              [comment._id]: {
                                open: true,
                                text: `@${comment.author?.fullName || "Student"} `,
                                file: replyForms[comment._id]?.file || null,
                              },
                            })
                          }
                        >
                          Reply
                        </button>
                      </div>
                    </div>

                    {comment.replies?.length > 0 && (
                      <button
                        type="button"
                        className="view-replies-btn"
                        onClick={() => toggleReplies(comment._id)}
                      >
                        {openReplies[comment._id]
                          ? "Hide replies"
                          : `View ${comment.replies.length} ${
                              comment.replies.length === 1 ? "reply" : "replies"
                            }`}
                      </button>
                    )}

                    {openReplies[comment._id] &&
                      comment.replies?.length > 0 && (
                        <div className="replies-list youtube-replies-list">
                          {comment.replies.map((reply) => (
                            <div
                              className="reply-card youtube-reply-card"
                              key={reply._id}
                            >
                              <div className="comment-avatar small">
                                {reply.author?.fullName?.[0] || "S"}
                              </div>

                              <div className="comment-content">
                                <div className="comment-header-row">
                                  <h3>{reply.author?.fullName || "Student"}</h3>

                                  {(reply.author?._id === user?.id ||
                                    reply.author?.id === user?.id) && (
                                    <button
                                      type="button"
                                      className="delete-comment-btn"
                                      onClick={() =>
                                        handleDeleteReply(
                                          comment._id,
                                          reply._id,
                                        )
                                      }
                                    >
                                      Delete
                                    </button>
                                  )}
                                </div>

                                <p>{renderCommentText(reply.text)}</p>

                                {reply.file?.filePath && (
                                  <a
                                    className="comment-file"
                                    href={`http://localhost:5000/uploads/${reply.file.fileName}`}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    <FiFileText />
                                    {reply.file.originalName}
                                  </a>
                                )}

                                <button
                                  type="button"
                                  className="reply-toggle-btn"
                                  onClick={() =>
                                    setReplyForms({
                                      ...replyForms,
                                      [comment._id]: {
                                        open: true,
                                        text: `@${reply.author?.fullName || "Student"} `,
                                        file: null,
                                      },
                                    })
                                  }
                                >
                                  Reply
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                    {replyForms[comment._id]?.open && (
                      <form
                        className="reply-form-box"
                        onSubmit={(event) => handleAddReply(event, comment._id)}
                      >
                        <input
                          type="text"
                          placeholder="Write a reply..."
                          value={replyForms[comment._id]?.text || ""}
                          maxLength={300}
                          onChange={(event) =>
                            setReplyForms({
                              ...replyForms,
                              [comment._id]: {
                                ...replyForms[comment._id],
                                text: event.target.value,
                              },
                            })
                          }
                        />

                        <p className="form-hint">
                          {(replyForms[comment._id]?.text || "").length}/300
                          characters
                        </p>

                        <label className="comment-file-upload small-upload">
                          <span>Choose file</span>
                          <strong>
                            {replyForms[comment._id]?.file
                              ? replyForms[comment._id].file.name
                              : "No file selected"}
                          </strong>

                          <input
                            type="file"
                            accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip"
                            onChange={(event) =>
                              setReplyForms({
                                ...replyForms,
                                [comment._id]: {
                                  ...replyForms[comment._id],
                                  file: event.target.files[0],
                                },
                              })
                            }
                          />
                        </label>

                        <button type="submit">Send reply</button>
                      </form>
                    )}
                  </div>
                ))
              ) : (
                <div className="no-comments-state">
                  <h3>No comments yet</h3>
                  <p>Be the first to reply to this post.</p>
                </div>
              )}
            </div>

            <form className="new-comment-form" onSubmit={handleAddComment}>
              <input
                type="text"
                placeholder="Write a comment..."
                value={newComment.text}
                maxLength={300}
                onChange={(event) =>
                  setNewComment({ ...newComment, text: event.target.value })
                }
              />

              <p className="form-hint">
                {newComment.text.length}/300 characters
              </p>

              <label className="comment-file-upload">
                <span>Choose file</span>
                <strong>
                  {newComment.file ? newComment.file.name : "No file selected"}
                </strong>

                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip"
                  onChange={(event) =>
                    setNewComment({
                      ...newComment,
                      file: event.target.files[0],
                    })
                  }
                />
              </label>

              <button type="submit">Send</button>
            </form>
          </div>
        </div>
      )}

      {deleteModalPostId && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <h2>Delete post?</h2>
            <p>
              Are you sure you want to delete this post? This action cannot be
              undone.
            </p>

            <div className="confirm-actions">
              <button
                className="cancel-delete-btn"
                onClick={() => setDeleteModalPostId(null)}
              >
                Cancel
              </button>

              <button
                className="confirm-delete-btn"
                onClick={() => handleDeletePost(deleteModalPostId)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className={`toast-message ${toastType}`}>{toastMessage}</div>
      )}

      {logoutModalOpen && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <h2>Log out?</h2>
            <p>Are you sure you want to log out of your account?</p>

            <div className="confirm-actions">
              <button
                type="button"
                className="cancel-delete-btn"
                onClick={() => setLogoutModalOpen(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="confirm-logout-btn"
                onClick={handleLogout}
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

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

function PostCard({
  postId,
  name,
  avatar,
  meta,
  time,
  title,
  text,
  tags,
  comments,
  likes,
  hasFile,
  file,
  isSaved,
  onToggleSave,
  likedBy,
  currentUserId,
  onLike,
  onOpenComments,
  isOwner,
  onDelete,
}) {
  const isLiked = likedBy?.some((id) => id.toString() === currentUserId);
  return (
    <article className="community-post">
      <div className="post-avatar">
        {avatar?.filePath ? (
          <img src={`http://localhost:5000${avatar.filePath}`} alt={name} />
        ) : (
          name?.[0] || "S"
        )}
      </div>

      <div className="post-body">
        <div className="post-top">
          <div>
            <h3>{name}</h3>
            <p>{meta}</p>
          </div>

          <div className="post-top-actions">
            <span>{time}</span>

            {isOwner && (
              <button className="delete-post-btn" onClick={onDelete}>
                Delete
              </button>
            )}
          </div>
        </div>

        <h4>{title}</h4>
        <p className="post-description">{text}</p>

        <div className="post-tags">
          {tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>

        {file?.filePath && (
          <a
            className="post-attachment"
            href={`http://localhost:5000/api/posts/${postId}/download`}
          >
            <FiFileText />
            <span>{file.originalName}</span>
          </a>
        )}

        <div className="post-bottom">
          <div className="post-actions">
            <button
              type="button"
              className="post-action-btn"
              onClick={onOpenComments}
            >
              <FiMessageSquare />
              {comments}
            </button>

            <button
              type="button"
              className={`post-action-btn ${isLiked ? "liked" : ""}`}
              onClick={onLike}
            >
              <FiHeart />
              {likes}
            </button>
          </div>

          <div className="post-right-icons">
            {hasFile && <FiFileText className="post-file-icon" />}
            <button
              type="button"
              className={`bookmark-btn ${isSaved ? "saved" : ""}`}
              onClick={onToggleSave}
            >
              <FiBookmark />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function GroupItem({ icon, title, members, color }) {
  return (
    <div className="group-item">
      <div className={`group-small-icon ${color}`}>{icon}</div>

      <div>
        <h3>{title}</h3>
        <p>{members}</p>
      </div>

      <button>Join</button>
    </div>
  );
}

function ContributorItem({ place, name, points, color }) {
  return (
    <div className="contributor-item">
      <span className={`contributor-place ${color}`}>{place}</span>
      <PiStudentBold className="contributor-icon" />
      <h3>{name}</h3>
      <p>{points}</p>
    </div>
  );
}

function UniversitiesPage() {
  return (
    <section className="empty-page">
      <h1>Universities</h1>
      <p>
        Here students will be able to search for their university and join their
        study program.
      </p>
    </section>
  );
}

function ProfilePage({
  user,
  setUser,
  setToastMessage,
  showToast,
  setActiveModal,
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || "",
    university: user?.university || "",
    fieldOfStudy: user?.fieldOfStudy || "",
    specialization: user?.specialization || "",
    studyYear: user?.studyYear || "",
    avatar: null,
  });

  const [activeProfileTab, setActiveProfileTab] = useState(() => {
    const tabFromUrl = searchParams.get("tab");

    if (["profile", "friends", "groups"].includes(tabFromUrl)) {
      return tabFromUrl;
    }

    return "profile";
  });

  const [friendSearchQuery, setFriendSearchQuery] = useState("");
  const [friendSearchResults, setFriendSearchResults] = useState([]);
  const [friends, setFriends] = useState([]);

  const [friendRequestsReceived, setFriendRequestsReceived] = useState([]);
  const [friendRequestsSent, setFriendRequestsSent] = useState([]);

  const [groupActionModal, setGroupActionModal] = useState(null);
  const [groupInvites, setGroupInvites] = useState([]);

  const [deleteAccountModalOpen, setDeleteAccountModalOpen] = useState(false);

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    const fetchGroupInvites = async () => {
      try {
        const token = localStorage.getItem("studyshare_token");

        const response = await fetch(
          "http://localhost:5000/api/groups/invites/my",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (response.ok) {
          setGroupInvites(data);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchGroupInvites();
  }, [user?.id]);

  useEffect(() => {
    if (activeProfileTab !== "friends" || !user) {
      return;
    }

    const fetchFriends = async () => {
      try {
        const token = localStorage.getItem("studyshare_token");

        const response = await fetch(
          "http://localhost:5000/api/users/friends",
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

  const openEditGroupModal = (group) => {
    setEditingGroup(group);

    setEditGroupData({
      name: group.name || "",
      description: group.description || "",
      privacy: group.privacy || "public",
      avatar: null,
    });

    setEditGroupModalOpen(true);
  };

  const [groups, setGroups] = useState([]);
  const [groupModalOpen, setGroupModalOpen] = useState(false);

  const [newGroup, setNewGroup] = useState({
    name: "",
    description: "",
    privacy: "public",
    avatar: null,
    selectedFriends: [],
  });

  const [editGroupModalOpen, setEditGroupModalOpen] = useState(false);

  const [editingGroup, setEditingGroup] = useState(null);

  const [editGroupData, setEditGroupData] = useState({
    name: "",
    description: "",
    privacy: "public",
    avatar: null,
  });

  useEffect(() => {
    if (activeProfileTab !== "groups" || !user?.id) {
      return;
    }

    const fetchGroups = async () => {
      try {
        const token = localStorage.getItem("studyshare_token");

        const response = await fetch("http://localhost:5000/api/groups/my", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const invitesResponse = await fetch(
          "http://localhost:5000/api/groups/invites/my",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const invitesData = await invitesResponse.json();

        if (invitesResponse.ok) {
          setGroupInvites(invitesData);
        }

        const data = await response.json();

        if (response.ok) {
          setGroups(data);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchGroups();
  }, [activeProfileTab, user?.id]);

  const handleLeaveGroup = async (groupId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/groups/${groupId}/leave`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Group leave failed");
        return;
      }

      setGroups((prevGroups) =>
        prevGroups.filter((group) => group._id !== groupId),
      );

      setToastMessage("You left the group successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      showToast(
        "Server connection error. Check if backend is running.",
        "error",
      );
    }
  };

  const handleDeleteGroup = async (groupId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/groups/${groupId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Group delete failed");
        return;
      }

      setGroups((prevGroups) =>
        prevGroups.filter((group) => group._id !== groupId),
      );

      setToastMessage("Group deleted successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleUpdateGroup = async (event) => {
    event.preventDefault();

    if (!editingGroup) {
      return;
    }

    if (!editGroupData.name.trim()) {
      alert("Group name is required.");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();
      formData.append("name", editGroupData.name);
      formData.append("description", editGroupData.description);
      formData.append("privacy", editGroupData.privacy);

      if (editGroupData.avatar) {
        formData.append("avatar", editGroupData.avatar);
      }

      const response = await fetch(
        `http://localhost:5000/api/groups/${editingGroup._id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Group update failed");
        return;
      }

      setGroups((prevGroups) =>
        prevGroups.map((group) =>
          group._id === data.group._id ? data.group : group,
        ),
      );

      setEditGroupModalOpen(false);
      setEditingGroup(null);

      setToastMessage("Group updated successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleCreateGroup = async (event) => {
    event.preventDefault();

    if (!newGroup.name.trim()) {
      showToast("Group name is required.", "error");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();
      formData.append("name", newGroup.name);
      formData.append("description", newGroup.description);
      formData.append("privacy", newGroup.privacy);
      formData.append("invitedUsers", JSON.stringify(newGroup.selectedFriends));

      if (newGroup.avatar) {
        formData.append("avatar", newGroup.avatar);
      }

      const response = await fetch("http://localhost:5000/api/groups", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Group create failed", "error");
        return;
      }

      setGroups((prevGroups) => [data.group, ...prevGroups]);

      setNewGroup({
        name: "",
        description: "",
        privacy: "public",
        avatar: null,
        selectedFriends: [],
      });

      setGroupModalOpen(false);

      showToast("Group created successfully!", "success");
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleAcceptFriendRequest = async (senderId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/users/friends/accept/${senderId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Accept request failed", "error");
        return;
      }

      setFriends(data.friends || []);
      setFriendRequestsReceived(data.friendRequestsReceived || []);
      setFriendRequestsSent(data.friendRequestsSent || []);

      showToast("Friend request accepted!", "success");
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleRemoveFriend = async (friendId) => {
    const confirmed = confirm("Are you sure you want to remove this friend?");

    if (!confirmed) {
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/users/friends/${friendId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Friend remove failed");
        return;
      }

      setFriends(data.friends || []);
      setFriendRequestsReceived(data.friendRequestsReceived || []);
      setFriendRequestsSent(data.friendRequestsSent || []);

      setToastMessage("Friend removed successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleDeclineFriendRequest = async (senderId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/users/friends/decline/${senderId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Decline request failed", "error");
        return;
      }

      setFriends(data.friends || []);
      setFriendRequestsReceived(data.friendRequestsReceived || []);
      setFriendRequestsSent(data.friendRequestsSent || []);

      showToast("Friend request declined.", "success");
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  if (!user) {
    return (
      <section className="profile-page">
        <div className="profile-card">
          <h1>Profile</h1>
          <p>You need to log in to view and edit your profile.</p>

          <button
            type="button"
            className="login-btn"
            onClick={() => {
              setActiveModal("login");
            }}
          >
            Log in
          </button>
        </div>
      </section>
    );
  }

  const handleUpdateProfile = async (event) => {
    event.preventDefault();

    if (!profileData.fullName.trim()) {
      alert("Full name is required.");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();

      formData.append("fullName", profileData.fullName);
      formData.append("university", profileData.university);
      formData.append("fieldOfStudy", profileData.fieldOfStudy);
      formData.append("specialization", profileData.specialization);
      formData.append("studyYear", profileData.studyYear);

      if (profileData.avatar) {
        formData.append("avatar", profileData.avatar);
      }

      const response = await fetch("http://localhost:5000/api/users/profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Profile update failed");
        return;
      }

      setUser(data.user);
      localStorage.setItem("studyshare_user", JSON.stringify(data.user));

      setProfileData((prevData) => ({
        ...prevData,
        fullName: data.user.fullName || "",
        university: data.user.university || "",
        fieldOfStudy: data.user.fieldOfStudy || "",
        specialization: data.user.specialization || "",
        studyYear: data.user.studyYear || "",
        avatar: null,
      }));

      setToastMessage("Profile updated successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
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
        `http://localhost:5000/api/users/search?query=${encodeURIComponent(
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
        `http://localhost:5000/api/users/friends/request/${friendId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Friend request failed");
        return;
      }

      setFriends(data.friends || []);
      setFriendRequestsSent(data.friendRequestsSent || []);
      setFriendRequestsReceived(data.friendRequestsReceived || []);

      setToastMessage("Friend request sent!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch("http://localhost:5000/api/users/account", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Account delete failed");
        return;
      }

      localStorage.removeItem("studyshare_user");
      localStorage.removeItem("studyshare_token");

      setUser(null);
      setDeleteAccountModalOpen(false);

      setToastMessage("Account deleted successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);

      window.location.href = "/";
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleAcceptGroupInvite = async (groupId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/groups/${groupId}/invites/accept`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Accept group invite failed");
        return;
      }

      setGroupInvites((prevInvites) =>
        prevInvites.filter((group) => group._id !== groupId),
      );

      if (data.group) {
        setGroups((prevGroups) => {
          const alreadyExists = prevGroups.some(
            (group) => group._id === data.group._id,
          );

          if (alreadyExists) {
            return prevGroups;
          }

          return [data.group, ...prevGroups];
        });
      }

      setToastMessage("Group invite accepted!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleDeclineGroupInvite = async (groupId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/groups/${groupId}/invites/decline`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Decline group invite failed");
        return;
      }

      setGroupInvites((prevInvites) =>
        prevInvites.filter((group) => group._id !== groupId),
      );

      setToastMessage("Group invite declined.");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const loadFriendsForGroupCreate = async () => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch("http://localhost:5000/api/users/friends", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setFriends(data.friends || []);
      }
    } catch (error) {
      console.error(error);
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
                alt="Avatar preview"
              />
            ) : user?.avatar?.filePath ? (
              <img
                src={`http://localhost:5000${user.avatar.filePath}`}
                alt="User avatar"
              />
            ) : (
              <span>{user.fullName?.[0] || "S"}</span>
            )}
          </div>

          <div>
            <h1>My profile</h1>
            <p>Manage your StudyShare account information.</p>
          </div>
        </div>

        <div className="profile-tabs">
          <button
            className={activeProfileTab === "profile" ? "active" : ""}
            onClick={() => setActiveProfileTab("profile")}
            type="button"
          >
            Profile
          </button>

          <button
            className={activeProfileTab === "friends" ? "active" : ""}
            onClick={() => setActiveProfileTab("friends")}
            type="button"
          >
            Friends
            {friendRequestsReceived.length > 0 && (
              <span className="profile-tab-badge">
                {friendRequestsReceived.length}
              </span>
            )}
          </button>

          <button
            className={activeProfileTab === "groups" ? "active" : ""}
            onClick={() => setActiveProfileTab("groups")}
            type="button"
          >
            Groups
            {groupInvites.length > 0 && (
              <span className="profile-tab-badge">{groupInvites.length}</span>
            )}
          </button>
        </div>

        {activeProfileTab === "profile" && (
          <>
            <form className="profile-form" onSubmit={handleUpdateProfile}>
              <label>Avatar</label>

              <div className="profile-avatar-upload">
                <div className="profile-avatar-preview">
                  {profileData.avatar ? (
                    <img
                      src={URL.createObjectURL(profileData.avatar)}
                      alt="Avatar preview"
                    />
                  ) : user?.avatar?.filePath ? (
                    <img
                      src={`http://localhost:5000${user.avatar.filePath}`}
                      alt="User avatar"
                    />
                  ) : (
                    <span>{user.fullName?.[0] || "S"}</span>
                  )}
                </div>

                <label className="file-upload-btn" htmlFor="profile-avatar">
                  Choose avatar
                </label>

                <input
                  id="profile-avatar"
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  onChange={(event) =>
                    setProfileData({
                      ...profileData,
                      avatar: event.target.files[0],
                    })
                  }
                />
              </div>
              <label>Full name</label>
              <input
                type="text"
                value={profileData.fullName}
                onChange={(event) =>
                  setProfileData({
                    ...profileData,
                    fullName: event.target.value,
                  })
                }
              />

              <label>Email</label>
              <input type="email" value={user.email} disabled />

              <label>University</label>
              <input
                type="text"
                placeholder="Example: University of Warsaw"
                value={profileData.university}
                onChange={(event) =>
                  setProfileData({
                    ...profileData,
                    university: event.target.value,
                  })
                }
              />

              <label>Field of study</label>
              <input
                type="text"
                placeholder="Example: Computer Science"
                value={profileData.fieldOfStudy}
                onChange={(event) =>
                  setProfileData({
                    ...profileData,
                    fieldOfStudy: event.target.value,
                  })
                }
              />

              <label>Specialization</label>
              <input
                type="text"
                placeholder="Example: Artificial Intelligence"
                value={profileData.specialization}
                onChange={(event) =>
                  setProfileData({
                    ...profileData,
                    specialization: event.target.value,
                  })
                }
              />

              <label>Study year</label>

              <div className="study-year-options">
                {[
                  { value: "1", label: "1st year" },
                  { value: "2", label: "2nd year" },
                  { value: "3", label: "3rd year" },
                  { value: "4", label: "4th year" },
                  { value: "5", label: "5th year" },
                  { value: "6", label: "6th year" },
                ].map((year) => (
                  <button
                    key={year.value}
                    type="button"
                    className={
                      profileData.studyYear === year.value
                        ? "study-year-option active"
                        : "study-year-option"
                    }
                    onClick={() =>
                      setProfileData({
                        ...profileData,
                        studyYear: year.value,
                      })
                    }
                  >
                    {year.label}
                  </button>
                ))}
              </div>
              <button type="submit" className="profile-save-btn">
                Save changes
              </button>
            </form>

            <div className="danger-zone profile-danger-zone">
              <div>
                <h3>Delete account</h3>
                <p>
                  This action cannot be undone. Your profile will be removed.
                </p>
              </div>

              <button
                type="button"
                className="delete-account-btn"
                onClick={() => setDeleteAccountModalOpen(true)}
              >
                Delete account
              </button>
            </div>
          </>
        )}
        {activeProfileTab === "friends" && (
          <div className="profile-tab-content">
            <h2>Friends</h2>
            <p>Search students by name and add them to your friends list.</p>

            <div className="profile-search-box">
              <input
                type="text"
                placeholder="Search users by name..."
                value={friendSearchQuery}
                onChange={(event) => setFriendSearchQuery(event.target.value)}
              />
              <button type="button" onClick={handleSearchUsers}>
                Search
              </button>
            </div>

            {friendSearchResults.length > 0 && (
              <div className="friends-list">
                {friendSearchResults.map((foundUser) => {
                  const alreadyFriend = friends.some(
                    (friend) =>
                      friend._id === foundUser._id ||
                      friend.id === foundUser._id,
                  );

                  const requestSent = friendRequestsSent.some(
                    (request) =>
                      request._id === foundUser._id ||
                      request.id === foundUser._id,
                  );

                  return (
                    <div className="friend-card" key={foundUser._id}>
                      <div className="friend-avatar">
                        {foundUser.avatar?.filePath ? (
                          <img
                            src={`http://localhost:5000${foundUser.avatar.filePath}`}
                            alt={foundUser.fullName}
                          />
                        ) : (
                          foundUser.fullName?.[0] || "S"
                        )}
                      </div>

                      <div className="friend-info">
                        <h3>{foundUser.fullName}</h3>
                        <p>
                          {foundUser.university || "University"} •{" "}
                          {foundUser.fieldOfStudy || "Field of study"}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={alreadyFriend || requestSent}
                        onClick={() => handleSendFriendRequest(foundUser._id)}
                      >
                        {alreadyFriend
                          ? "Friend"
                          : requestSent
                            ? "Request sent"
                            : "Add friend"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {friendRequestsReceived.length > 0 && (
              <>
                <h3 className="friends-section-title">Friend requests</h3>

                <div className="friends-list">
                  {friendRequestsReceived.map((requestUser) => (
                    <div
                      className="friend-card"
                      key={requestUser._id || requestUser.id}
                    >
                      <div className="friend-avatar">
                        {requestUser.avatar?.filePath ? (
                          <img
                            src={`http://localhost:5000${requestUser.avatar.filePath}`}
                            alt={requestUser.fullName}
                          />
                        ) : (
                          requestUser.fullName?.[0] || "S"
                        )}
                      </div>

                      <div className="friend-info">
                        <h3>{requestUser.fullName}</h3>
                        <p>
                          {requestUser.university || "University"} •{" "}
                          {requestUser.fieldOfStudy || "Field of study"}
                        </p>
                      </div>

                      <div className="friend-request-actions">
                        <button
                          type="button"
                          onClick={() =>
                            handleAcceptFriendRequest(requestUser._id)
                          }
                        >
                          Accept
                        </button>

                        <button
                          type="button"
                          className="decline-request-btn"
                          onClick={() =>
                            handleDeclineFriendRequest(requestUser._id)
                          }
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <h3 className="friends-section-title">My friends</h3>

            {friends.length > 0 ? (
              <div className="friends-list">
                {friends.map((friend) => (
                  <div className="friend-card" key={friend._id || friend.id}>
                    <div className="friend-avatar">
                      {friend.avatar?.filePath ? (
                        <img
                          src={`http://localhost:5000${friend.avatar.filePath}`}
                          alt={friend.fullName}
                        />
                      ) : (
                        friend.fullName?.[0] || "S"
                      )}
                    </div>

                    <div className="friend-info">
                      <h3>{friend.fullName}</h3>
                      <p>
                        {friend.university || "University"} •{" "}
                        {friend.fieldOfStudy || "Field of study"}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="remove-friend-btn"
                      onClick={() =>
                        handleRemoveFriend(friend._id || friend.id)
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="profile-empty-state">No friends added yet.</div>
            )}
          </div>
        )}

        {activeProfileTab === "groups" && (
          <div className="profile-tab-content">
            <div className="profile-tab-title-row">
              <div>
                <h2>Groups</h2>
                <p>Create study groups and manage your memberships.</p>
              </div>

              <button
                type="button"
                className="profile-save-btn small"
                onClick={() => {
                  loadFriendsForGroupCreate();
                  setGroupModalOpen(true);
                }}
              >
                Create group
              </button>
            </div>

            {groupInvites.length > 0 && (
              <div className="group-invitations-section">
                <h3 className="friends-section-title">Group invitations</h3>

                <div className="groups-list">
                  {groupInvites.map((group) => (
                    <div className="group-card" key={group._id}>
                      <div className="group-avatar">
                        {group.avatar?.filePath ? (
                          <img
                            src={`http://localhost:5000${group.avatar.filePath}`}
                            alt={group.name}
                          />
                        ) : (
                          group.name?.[0] || "G"
                        )}
                      </div>

                      <div className="group-info">
                        <h3>{group.name}</h3>
                        <p>{group.description || "No description"}</p>
                        <span>
                          Invited by {group.owner?.fullName || "Deleted user"}
                        </span>
                      </div>

                      <div className="group-invite-actions">
                        <button
                          type="button"
                          className="accept-group-invite-btn"
                          onClick={() => handleAcceptGroupInvite(group._id)}
                        >
                          Accept
                        </button>

                        <button
                          type="button"
                          className="decline-group-invite-btn"
                          onClick={() => handleDeclineGroupInvite(group._id)}
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {groups.length > 0 ? (
              <div className="groups-list">
                {groups.map((group) => (
                  <div
                    className="group-card"
                    key={group._id}
                    onClick={() => navigate(`/groups/${group._id}`)}
                  >
                    <div className="group-avatar">
                      {group.avatar?.filePath ? (
                        <img
                          src={`http://localhost:5000${group.avatar.filePath}`}
                          alt={group.name}
                        />
                      ) : (
                        group.name?.[0] || "G"
                      )}
                    </div>

                    <div className="group-info">
                      <h3>{group.name}</h3>
                      <p>{group.description || "No description"}</p>
                      <span>
                        {group.privacy === "public" && "Public"}
                        {group.privacy === "friends" && "Friends only"}
                        {group.privacy === "link" && "Link only"}
                        {" • "}
                        {group.members?.length || 0} members
                      </span>

                      {group.privacy === "link" && group.inviteCode && (
                        <div className="group-invite-row">
                          <input
                            type="text"
                            value={`${window.location.origin}/groups/invite/${group.inviteCode}`}
                            readOnly
                          />

                          <button
                            type="button"
                            onClick={async () => {
                              await navigator.clipboard.writeText(
                                `${window.location.origin}/groups/invite/${group.inviteCode}`,
                              );

                              setToastMessage("Invite link copied!");

                              setTimeout(() => {
                                setToastMessage("");
                              }, 2500);
                            }}
                          >
                            Copy
                          </button>
                        </div>
                      )}
                    </div>

                    {group.owner?._id === user?.id ||
                    group.owner?.id === user?.id ? (
                      <div className="group-owner-actions">
                        <button
                          type="button"
                          className="edit-group-btn"
                          onClick={(event) => {
                            event.stopPropagation();
                            openEditGroupModal(group);
                          }}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-group-btn"
                          onClick={(event) => {
                            event.stopPropagation();
                            setGroupActionModal({
                              type: "delete",
                              groupId: group._id,
                              title: "Delete group?",
                              text: "Are you sure you want to delete this group? This action cannot be undone.",
                            });
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="leave-group-btn"
                        onClick={(event) => {
                          event.stopPropagation();
                          setGroupActionModal({
                            type: "leave",
                            groupId: group._id,
                            title: "Leave group?",
                            text: "Are you sure you want to leave this group?",
                          });
                        }}
                      >
                        Leave
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="profile-empty-state">
                You are not a member of any group yet.
              </div>
            )}
          </div>
        )}
      </div>
      {groupModalOpen && (
        <div className="modal-overlay">
          <div className="auth-modal group-modal">
            <button
              className="modal-close"
              onClick={() => setGroupModalOpen(false)}
            >
              ×
            </button>

            <h2>Create group</h2>
            <p>Create a group for studying together with your friends.</p>

            <form onSubmit={handleCreateGroup}>
              <label>Group name</label>
              <input
                type="text"
                placeholder="Example: Computer Science 2nd year"
                value={newGroup.name}
                maxLength={80}
                onChange={(event) =>
                  setNewGroup({ ...newGroup, name: event.target.value })
                }
              />

              <label>Description</label>
              <textarea
                placeholder="What is this group about?"
                value={newGroup.description}
                maxLength={300}
                onChange={(event) =>
                  setNewGroup({ ...newGroup, description: event.target.value })
                }
              />

              <label>Privacy</label>

              <div className="privacy-options">
                {[
                  { value: "public", label: "Public" },
                  { value: "friends", label: "Friends only" },
                  { value: "link", label: "Link only" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={
                      newGroup.privacy === option.value
                        ? "privacy-option active"
                        : "privacy-option"
                    }
                    onClick={() =>
                      setNewGroup({
                        ...newGroup,
                        privacy: option.value,
                      })
                    }
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {newGroup.privacy === "link" && (
                <div className="invite-link-box">
                  <label>Invite link</label>

                  <p>
                    The real invitation link will appear after creating the
                    group.
                  </p>
                </div>
              )}

              <label>Avatar</label>
              <div className="file-upload-box">
                <label className="file-upload-btn" htmlFor="group-avatar">
                  Choose avatar
                </label>

                <span className="file-upload-name">
                  {newGroup.avatar ? newGroup.avatar.name : "No file selected"}
                </span>

                <input
                  id="group-avatar"
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  onChange={(event) =>
                    setNewGroup({
                      ...newGroup,
                      avatar: event.target.files[0],
                    })
                  }
                />
              </div>

              <label>Add friends</label>

              {friends.length > 0 ? (
                <div className="group-friends-select">
                  {friends.map((friend) => {
                    const friendId = friend._id || friend.id;
                    const selected =
                      newGroup.selectedFriends.includes(friendId);

                    return (
                      <button
                        type="button"
                        key={friendId}
                        className={selected ? "selected" : ""}
                        onClick={() =>
                          setNewGroup((prevGroup) => ({
                            ...prevGroup,
                            selectedFriends: selected
                              ? prevGroup.selectedFriends.filter(
                                  (id) => id !== friendId,
                                )
                              : [...prevGroup.selectedFriends, friendId],
                          }))
                        }
                      >
                        {friend.avatar?.filePath ? (
                          <img
                            src={`http://localhost:5000${friend.avatar.filePath}`}
                            alt={friend.fullName}
                          />
                        ) : (
                          <span>{friend.fullName?.[0] || "S"}</span>
                        )}

                        {friend.fullName}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="profile-empty-state small">
                  Add friends first to invite them to a group.
                </div>
              )}

              <button type="submit" className="auth-submit-btn">
                Create group
              </button>
            </form>
          </div>
        </div>
      )}

      {editGroupModalOpen && (
        <div className="modal-overlay">
          <div className="auth-modal group-modal">
            <button
              className="modal-close"
              onClick={() => {
                setEditGroupModalOpen(false);
                setEditingGroup(null);
              }}
            >
              ×
            </button>

            <h2>Edit group</h2>
            <p>Update your group information.</p>

            <form onSubmit={handleUpdateGroup}>
              <label>Group name</label>
              <input
                type="text"
                value={editGroupData.name}
                maxLength={80}
                onChange={(event) =>
                  setEditGroupData({
                    ...editGroupData,
                    name: event.target.value,
                  })
                }
              />

              <label>Description</label>
              <textarea
                value={editGroupData.description}
                maxLength={300}
                onChange={(event) =>
                  setEditGroupData({
                    ...editGroupData,
                    description: event.target.value,
                  })
                }
              />

              <label>Privacy</label>

              <div className="privacy-options">
                {[
                  { value: "public", label: "Public" },
                  { value: "friends", label: "Friends only" },
                  { value: "link", label: "Link only" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={
                      editGroupData.privacy === option.value
                        ? "privacy-option active"
                        : "privacy-option"
                    }
                    onClick={() =>
                      setEditGroupData({
                        ...editGroupData,
                        privacy: option.value,
                      })
                    }
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <label>Avatar</label>

              <div className="file-upload-box">
                <label className="file-upload-btn" htmlFor="edit-group-avatar">
                  Choose avatar
                </label>

                <span className="file-upload-name">
                  {editGroupData.avatar
                    ? editGroupData.avatar.name
                    : "No file selected"}
                </span>

                <input
                  id="edit-group-avatar"
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  onChange={(event) =>
                    setEditGroupData({
                      ...editGroupData,
                      avatar: event.target.files[0],
                    })
                  }
                />
              </div>

              <button type="submit" className="auth-submit-btn">
                Save changes
              </button>
            </form>
          </div>
        </div>
      )}

      {groupActionModal && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <h2>{groupActionModal.title}</h2>
            <p>{groupActionModal.text}</p>

            <div className="confirm-actions">
              <button
                type="button"
                className="cancel-delete-btn"
                onClick={() => setGroupActionModal(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className={
                  groupActionModal.type === "delete"
                    ? "confirm-delete-btn"
                    : "confirm-leave-btn"
                }
                onClick={() => {
                  if (groupActionModal.type === "delete") {
                    handleDeleteGroup(groupActionModal.groupId);
                  }

                  if (groupActionModal.type === "leave") {
                    handleLeaveGroup(groupActionModal.groupId);
                  }

                  setGroupActionModal(null);
                }}
              >
                {groupActionModal.type === "delete" ? "Delete" : "Leave"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteAccountModalOpen && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <h2>Delete account?</h2>
            <p>
              Are you sure you want to delete your account? This action cannot
              be undone.
            </p>

            <div className="confirm-actions">
              <button
                type="button"
                className="cancel-delete-btn"
                onClick={() => setDeleteAccountModalOpen(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="confirm-delete-btn"
                onClick={handleDeleteAccount}
              >
                Delete account
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function GroupInvitePage({ user, setActiveModal, setToastMessage }) {
  const { inviteCode } = useParams();
  const navigate = useNavigate();

  const handleJoinGroup = async () => {
    if (!user) {
      setActiveModal("login");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/groups/join/${inviteCode}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Could not join group");
        return;
      }

      setToastMessage("You joined the group successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);

      navigate("/profile");
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  return (
    <section className="profile-page">
      <div className="profile-card invite-page-card">
        <h1>Group invitation</h1>
        <p>You were invited to join a study group on StudyShare.</p>

        <button className="profile-save-btn" onClick={handleJoinGroup}>
          Join group
        </button>
      </div>
    </section>
  );
}

function GroupPage({ user, setActiveModal, setToastMessage, showToast }) {
  const { groupId } = useParams();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [groupLoading, setGroupLoading] = useState(true);

  const [addMembersModalOpen, setAddMembersModalOpen] = useState(false);
  const [groupFriends, setGroupFriends] = useState([]);
  const [selectedGroupMembers, setSelectedGroupMembers] = useState([]);

  const [groupPosts, setGroupPosts] = useState([]);
  const [groupPostModalOpen, setGroupPostModalOpen] = useState(false);

  const [newGroupPost, setNewGroupPost] = useState({
    title: "",
    content: "",
    file: null,
  });

  const [groupCommentsPost, setGroupCommentsPost] = useState(null);

  const [newGroupComment, setNewGroupComment] = useState({
    text: "",
    file: null,
  });

  const [groupPageActionModal, setGroupPageActionModal] = useState(null);

  useEffect(() => {
    const fetchGroup = async () => {
      if (!user?.id) {
        setActiveModal("login");
        setGroupLoading(false);
        return;
      }

      try {
        const token = localStorage.getItem("studyshare_token");

        const response = await fetch(
          `http://localhost:5000/api/groups/${groupId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          alert(data.message || "Could not load group");
          navigate("/profile");
          return;
        }

        setGroup(data);

        const postsResponse = await fetch(
          `http://localhost:5000/api/groups/${groupId}/posts`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const postsData = await postsResponse.json();

        if (postsResponse.ok) {
          setGroupPosts(postsData);
        }
      } catch (error) {
        console.error(error);
        alert("Server connection error. Check if backend is running.");
      } finally {
        setGroupLoading(false);
      }
    };

    fetchGroup();
  }, [groupId, user?.id, setActiveModal, navigate]);

  if (groupLoading) {
    return (
      <section className="group-page">
        <div className="profile-card">
          <h1>Loading group...</h1>
        </div>
      </section>
    );
  }

  if (!group) {
    return null;
  }

  const isOwner = group.owner?._id === user?.id || group.owner?.id === user?.id;
  const ownerId = (group.owner?._id || group.owner?.id || "").toString();

  const handleCreateGroupPost = async (event) => {
    event.preventDefault();

    if (!newGroupPost.title.trim() || !newGroupPost.content.trim()) {
      alert("Please enter title and content.");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();
      formData.append("title", newGroupPost.title);
      formData.append("content", newGroupPost.content);

      if (newGroupPost.file) {
        formData.append("file", newGroupPost.file);
      }

      const response = await fetch(
        `http://localhost:5000/api/groups/${group._id}/posts`,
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
        alert(data.message || "Group post create failed");
        return;
      }

      setGroupPosts((prevPosts) => [data.post, ...prevPosts]);

      setNewGroupPost({
        title: "",
        content: "",
        file: null,
      });

      setGroupPostModalOpen(false);

      setToastMessage("Group post created successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleAddGroupMembers = async (event) => {
    event.preventDefault();

    if (selectedGroupMembers.length === 0) {
      showToast("Select at least one friend.", "error");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/groups/${group._id}/members`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            memberIds: selectedGroupMembers,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Members invite failed", "error");
        return;
      }

      setGroup(data.group);
      setAddMembersModalOpen(false);
      setSelectedGroupMembers([]);

      showToast("Members invited successfully!", "success");
    } catch (error) {
      console.error(error);
      showToast(
        "Server connection error. Check if backend is running.",
        "error",
      );
    }
  };

  const handleRemoveGroupMember = async (memberId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/groups/${group._id}/members/${memberId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Member remove failed");
        return;
      }

      setGroup(data.group);

      setToastMessage("Member removed successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const loadFriendsForGroup = async () => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch("http://localhost:5000/api/users/friends", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setGroupFriends(data.friends || []);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteGroupPost = async (postId) => {
    const confirmed = confirm(
      "Are you sure you want to delete this group post?",
    );

    if (!confirmed) {
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/groups/${group._id}/posts/${postId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Group post delete failed");
        return;
      }

      setGroupPosts((prevPosts) =>
        prevPosts.filter((post) => post._id !== postId),
      );

      setToastMessage("Group post deleted successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleLikeGroupPost = async (postId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/groups/${group._id}/posts/${postId}/like`,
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

      setGroupPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === data.post._id ? data.post : post,
        ),
      );
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleAddGroupPostComment = async (event) => {
    event.preventDefault();

    if (!groupCommentsPost) {
      return;
    }

    if (!newGroupComment.text.trim()) {
      alert("Comment cannot be empty.");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();
      formData.append("text", newGroupComment.text);

      if (newGroupComment.file) {
        formData.append("file", newGroupComment.file);
      }

      const response = await fetch(
        `http://localhost:5000/api/groups/${group._id}/posts/${groupCommentsPost._id}/comments`,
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
        alert(data.message || "Comment add failed");
        return;
      }

      setGroupPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === data.post._id ? data.post : post,
        ),
      );

      setGroupCommentsPost(data.post);

      setNewGroupComment({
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

  const handleDeleteGroupPostComment = async (commentId) => {
    if (!groupCommentsPost) {
      return;
    }

    const confirmed = confirm("Are you sure you want to delete this comment?");

    if (!confirmed) {
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/groups/${group._id}/posts/${groupCommentsPost._id}/comments/${commentId}`,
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

      setGroupPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === data.post._id ? data.post : post,
        ),
      );

      setGroupCommentsPost(data.post);

      setToastMessage("Comment deleted successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleDownloadGroupCommentFile = async (
    postId,
    commentId,
    originalName,
  ) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/groups/${group._id}/posts/${postId}/comments/${commentId}/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        alert("File download failed");
        return;
      }

      const blob = await response.blob();
      const fileUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = originalName || "download";
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(fileUrl);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  const handleDownloadGroupPostFile = async (postId, originalName) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `http://localhost:5000/api/groups/${group._id}/posts/${postId}/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        alert("File download failed");
        return;
      }

      const blob = await response.blob();
      const fileUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = originalName || "download";
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(fileUrl);
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  return (
    <section className="group-page">
      <div className="group-page-card">
        <button
          type="button"
          className="group-back-btn"
          onClick={() => navigate("/profile?tab=groups")}
        >
          ← Back to groups
        </button>

        <div className="group-page-header">
          <div className="group-page-avatar">
            {group.avatar?.filePath ? (
              <img
                src={`http://localhost:5000${group.avatar.filePath}`}
                alt={group.name}
              />
            ) : (
              group.name?.[0] || "G"
            )}
          </div>

          <div>
            <h1>{group.name}</h1>
            <p>{group.description || "No description"}</p>

            <span className="group-page-badge">
              {group.privacy === "public" && "Public"}
              {group.privacy === "friends" && "Friends only"}
              {group.privacy === "link" && "Link only"}
              {" • "}
              {group.members?.length || 0} members
            </span>
          </div>
        </div>

        {group.privacy === "link" && group.inviteCode && isOwner && (
          <div className="group-page-invite">
            <input
              type="text"
              value={`${window.location.origin}/groups/invite/${group.inviteCode}`}
              readOnly
            />

            <button
              type="button"
              onClick={async (event) => {
                event.stopPropagation();

                await navigator.clipboard.writeText(
                  `${window.location.origin}/groups/invite/${group.inviteCode}`,
                );

                setToastMessage("Invite link copied!");

                setTimeout(() => {
                  setToastMessage("");
                }, 2500);
              }}
            >
              Copy
            </button>
          </div>
        )}

        <div className="group-members-section">
          <div className="group-members-title-row">
            <h2>Members</h2>

            {isOwner && (
              <button
                type="button"
                className="add-members-btn"
                onClick={() => {
                  setAddMembersModalOpen(true);
                  loadFriendsForGroup();
                }}
              >
                Invite members
              </button>
            )}
          </div>

          <div className="group-members-list">
            {group.members?.map((member) => {
              const memberId = (member._id || member.id || "").toString();
              const isMemberOwner = memberId === ownerId;

              return (
                <div className="group-member-card" key={memberId}>
                  <div className="friend-avatar">
                    {member?.avatar?.filePath ? (
                      <img
                        src={`http://localhost:5000${member.avatar.filePath}`}
                        alt={member?.fullName || "Deleted user"}
                      />
                    ) : (
                      member?.fullName?.[0] || "D"
                    )}
                  </div>

                  <div>
                    <h3>{member?.fullName || "Deleted user"}</h3>
                    <p>
                      {member?.university || "University"} •{" "}
                      {member?.fieldOfStudy || "Field of study"}
                    </p>
                  </div>

                  {isMemberOwner && <span className="owner-badge">Owner</span>}

                  {isOwner && !isMemberOwner && (
                    <button
                      type="button"
                      className="remove-member-btn"
                      onClick={() =>
                        setGroupPageActionModal({
                          type: "removeMember",
                          memberId,
                          title: "Remove member?",
                          text: "Are you sure you want to remove this member from the group?",
                        })
                      }
                    >
                      Remove
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="group-posts-section">
          <div className="group-members-title-row">
            <h2>Group posts</h2>

            <button
              type="button"
              className="add-members-btn"
              onClick={() => setGroupPostModalOpen(true)}
            >
              Create post
            </button>
          </div>

          {groupPosts.length > 0 ? (
            <div className="group-posts-list">
              {groupPosts.map((post) => {
                const isPostOwner =
                  post.author?._id === user?.id || post.author?.id === user?.id;

                const isGroupPostLiked = (post.likedBy || []).some(
                  (id) => id.toString() === user?.id,
                );

                return (
                  <div className="group-post-card" key={post._id}>
                    <div className="group-post-top-row">
                      <div className="group-post-author">
                        <div className="friend-avatar">
                          {post.author?.avatar?.filePath ? (
                            <img
                              src={`http://localhost:5000${post.author.avatar.filePath}`}
                              alt={post.author.fullName}
                            />
                          ) : (
                            post.author?.fullName?.[0] || "S"
                          )}
                        </div>

                        <div>
                          <h3>{post.author?.fullName || "Student"}</h3>
                          <p>
                            {post.author?.university || "University"} •{" "}
                            {post.author?.fieldOfStudy || "Field of study"}
                          </p>
                        </div>
                      </div>

                      {(isOwner || isPostOwner) && (
                        <button
                          type="button"
                          className="delete-group-post-btn"
                          onClick={() => handleDeleteGroupPost(post._id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>

                    <h3>{post.title}</h3>
                    <p>{post.content}</p>

                    {post.file?.filePath && (
                      <button
                        type="button"
                        className="comment-file download-file-btn"
                        onClick={() =>
                          handleDownloadGroupPostFile(
                            post._id,
                            post.file.originalName,
                          )
                        }
                      >
                        {post.file.originalName}
                      </button>
                    )}

                    <div className="group-post-actions">
                      <button
                        type="button"
                        className="group-post-action-btn"
                        onClick={() => setGroupCommentsPost(post)}
                      >
                        <FiMessageSquare className="group-post-action-icon" />
                        <span>{post.commentsCount || 0} comments</span>
                      </button>

                      <button
                        type="button"
                        className={
                          isGroupPostLiked
                            ? "group-post-action-btn liked"
                            : "group-post-action-btn"
                        }
                        onClick={() => handleLikeGroupPost(post._id)}
                      >
                        <FiHeart
                          className={
                            isGroupPostLiked
                              ? "group-post-action-icon filled"
                              : "group-post-action-icon"
                          }
                        />
                        <span>{post.likes || 0} likes</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="profile-empty-state">
              No posts in this group yet.
            </div>
          )}
        </div>
      </div>

      {addMembersModalOpen && (
        <div className="modal-overlay">
          <div className="auth-modal group-modal">
            <button
              className="modal-close"
              onClick={() => {
                setAddMembersModalOpen(false);
                setSelectedGroupMembers([]);
              }}
            >
              ×
            </button>

            <h2>Add members</h2>
            <p>Select friends you want to add to this group.</p>

            <form onSubmit={handleAddGroupMembers}>
              {groupFriends.length > 0 ? (
                <div className="group-friends-select">
                  {groupFriends
                    .filter((friend) => {
                      const friendId = (
                        friend._id ||
                        friend.id ||
                        ""
                      ).toString();

                      return !group.members?.some(
                        (member) =>
                          (member._id || member.id || "").toString() ===
                          friendId,
                      );
                    })
                    .map((friend) => {
                      const friendId = (
                        friend._id ||
                        friend.id ||
                        ""
                      ).toString();
                      const selected = selectedGroupMembers.includes(friendId);

                      return (
                        <button
                          type="button"
                          key={friendId}
                          className={selected ? "selected" : ""}
                          onClick={() =>
                            setSelectedGroupMembers((prevSelected) =>
                              selected
                                ? prevSelected.filter((id) => id !== friendId)
                                : [...prevSelected, friendId],
                            )
                          }
                        >
                          {friend.avatar?.filePath ? (
                            <img
                              src={`http://localhost:5000${friend.avatar.filePath}`}
                              alt={friend.fullName}
                            />
                          ) : (
                            <span>{friend.fullName?.[0] || "S"}</span>
                          )}

                          {friend.fullName}
                        </button>
                      );
                    })}
                </div>
              ) : (
                <div className="profile-empty-state small">
                  You have no friends to add.
                </div>
              )}

              <button type="submit" className="auth-submit-btn">
                Invite selected members
              </button>
            </form>
          </div>
        </div>
      )}

      {groupPostModalOpen && (
        <div className="modal-overlay">
          <div className="auth-modal group-modal">
            <button
              className="modal-close"
              onClick={() => setGroupPostModalOpen(false)}
            >
              ×
            </button>

            <h2>Create group post</h2>
            <p>Share materials or questions with this group.</p>

            <form onSubmit={handleCreateGroupPost}>
              <label>Post title</label>
              <input
                type="text"
                value={newGroupPost.title}
                maxLength={340}
                onChange={(event) =>
                  setNewGroupPost({
                    ...newGroupPost,
                    title: event.target.value,
                  })
                }
              />

              <p className="form-hint">
                {newGroupPost.title.length}/340 characters
              </p>

              <label>Content</label>
              <textarea
                value={newGroupPost.content}
                maxLength={340}
                onChange={(event) =>
                  setNewGroupPost({
                    ...newGroupPost,
                    content: event.target.value,
                  })
                }
              />

              <p className="form-hint">
                {newGroupPost.content.length}/340 characters
              </p>

              <label>Attachment</label>

              <div className="file-upload-box">
                <label className="file-upload-btn" htmlFor="group-post-file">
                  Choose file
                </label>

                <span className="file-upload-name">
                  {newGroupPost.file
                    ? newGroupPost.file.name
                    : "No file selected"}
                </span>

                <input
                  id="group-post-file"
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip"
                  onChange={(event) =>
                    setNewGroupPost({
                      ...newGroupPost,
                      file: event.target.files[0],
                    })
                  }
                />
              </div>

              <button type="submit" className="auth-submit-btn">
                Publish post
              </button>
            </form>
          </div>
        </div>
      )}

      {groupCommentsPost && (
        <div className="modal-overlay">
          <div className="auth-modal group-modal">
            <button
              className="modal-close"
              onClick={() => setGroupCommentsPost(null)}
            >
              ×
            </button>

            <h2>Comments</h2>
            <p>{groupCommentsPost.title}</p>

            <div className="group-comments-list">
              {groupCommentsPost.comments?.length > 0 ? (
                groupCommentsPost.comments.map((comment) => (
                  <div className="group-comment-card" key={comment._id}>
                    <div className="friend-avatar">
                      {comment.author?.avatar?.filePath ? (
                        <img
                          src={`http://localhost:5000${comment.author.avatar.filePath}`}
                          alt={comment.author.fullName}
                        />
                      ) : (
                        comment.author?.fullName?.[0] || "S"
                      )}
                    </div>

                    <div className="group-comment-content">
                      <div className="comment-header-row">
                        <h3>{comment.author?.fullName || "Student"}</h3>

                        {(isOwner ||
                          comment.author?._id === user?.id ||
                          comment.author?.id === user?.id) && (
                          <button
                            type="button"
                            className="delete-comment-btn"
                            onClick={() =>
                              handleDeleteGroupPostComment(comment._id)
                            }
                          >
                            Delete
                          </button>
                        )}
                      </div>

                      <p>{comment.text}</p>

                      {comment.file?.filePath && (
                        <button
                          type="button"
                          className="comment-file download-file-btn"
                          onClick={() =>
                            handleDownloadGroupCommentFile(
                              groupCommentsPost._id,
                              comment._id,
                              comment.file.originalName,
                            )
                          }
                        >
                          {comment.file.originalName}
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="profile-empty-state small">
                  No comments yet.
                </div>
              )}
            </div>

            <form onSubmit={handleAddGroupPostComment}>
              <input
                type="text"
                placeholder="Write a comment..."
                value={newGroupComment.text}
                maxLength={300}
                onChange={(event) =>
                  setNewGroupComment({
                    ...newGroupComment,
                    text: event.target.value,
                  })
                }
              />

              <p className="form-hint">
                {newGroupComment.text.length}/300 characters
              </p>

              <div className="file-upload-box">
                <label className="file-upload-btn" htmlFor="group-comment-file">
                  Choose file
                </label>

                <span className="file-upload-name">
                  {newGroupComment.file
                    ? newGroupComment.file.name
                    : "No file selected"}
                </span>

                <input
                  id="group-comment-file"
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip"
                  onChange={(event) =>
                    setNewGroupComment({
                      ...newGroupComment,
                      file: event.target.files[0],
                    })
                  }
                />
              </div>

              <button type="submit" className="auth-submit-btn">
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      {groupPageActionModal && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <h2>{groupPageActionModal.title}</h2>
            <p>{groupPageActionModal.text}</p>

            <div className="confirm-actions">
              <button
                type="button"
                className="cancel-delete-btn"
                onClick={() => setGroupPageActionModal(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="confirm-delete-btn"
                onClick={() => {
                  if (groupPageActionModal.type === "removeMember") {
                    handleRemoveGroupMember(groupPageActionModal.memberId);
                  }

                  setGroupPageActionModal(null);
                }}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <section className="not-found-page clean">
      <div className="not-found-card">
        <div className="not-found-icon">404</div>

        <h1>Page not found</h1>

        <p>
          The page you are looking for does not exist or may have been moved.
        </p>

        <button
          type="button"
          className="not-found-primary-btn"
          onClick={() => navigate("/")}
        >
          Go to home
        </button>
      </div>
    </section>
  );
}

export default App;
