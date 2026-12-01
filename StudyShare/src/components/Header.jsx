import { NavLink, useNavigate } from "react-router-dom";
import { FiBell, FiMoon, FiSun } from "react-icons/fi";
import LogoMark from "./LogoMark";
import { API_URL } from "../config";

function Header({
  theme,
  toggleTheme,
  setActiveModal,
  user,
  setLogoutModalOpen,
  setAuthErrorMessage,
  notificationsRef,
  navbarNotificationsOpen,
  setNavbarNotificationsOpen,
  navbarFriendRequests,
  navbarGroupInvites,
  loadNavbarNotifications,
  navbarNotificationsCount,
}) {
  const navigate = useNavigate();

  return (
    <header className="header">
      <NavLink to="/" className="logo">
        <div className="logo-icon">
          <LogoMark />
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
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          title={theme === "dark" ? "Light theme" : "Dark theme"}
        >
          {theme === "dark" ? <FiSun /> : <FiMoon />}
        </button>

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
                    src={`${API_URL}${user.avatar.filePath}`}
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
  );
}

export default Header;
