import { NavLink, useNavigate } from "react-router-dom";
import { FiBell, FiMoon, FiSun } from "react-icons/fi";
import LogoMark from "./LogoMark";
import { API_URL } from "../config";
import ActivityNotification from "./notifications/ActivityNotification";
import { useT } from "../i18n/useLanguage";
import LanguageSwitcher from "./LanguageSwitcher";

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
  navbarActivity = [],
  onNotificationsOpened,
  onOpenActivity,
  onClearActivity,
}) {
  const t = useT();
  const navigate = useNavigate();
  const pendingInvites = navbarFriendRequests.length + navbarGroupInvites.length;
  const hasAnything = pendingInvites > 0 || navbarActivity.length > 0;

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
          {t("nav.home")}
        </NavLink>

        <NavLink
          to="/universities"
          className={({ isActive }) =>
            `nav-link ${isActive ? "active" : ""}`
          }
        >
          {t("nav.universities")}
        </NavLink>

        <NavLink
          to="/community"
          className={({ isActive }) =>
            `nav-link ${isActive ? "active" : ""}`
          }
        >
          {t("nav.community")}
        </NavLink>

        <NavLink
          to="/groups"
          className={({ isActive }) =>
            `nav-link ${isActive ? "active" : ""}`
          }
        >
          {t("nav.groups")}
        </NavLink>
      </nav>

      <div className="header-actions">
        <LanguageSwitcher />

        <button
          type="button"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? t("header.switchToLight") : t("header.switchToDark")}
          title={theme === "dark" ? t("header.lightTheme") : t("header.darkTheme")}
        >
          {theme === "dark" ? <FiSun /> : <FiMoon />}
        </button>

        <div className="navbar-notifications" ref={notificationsRef}>
          <button
            type="button"
            className="notification-bell-btn"
            aria-label={t("notifications.title")}
            onClick={async () => {
              const opening = !navbarNotificationsOpen;
              await loadNavbarNotifications();
              setNavbarNotificationsOpen(opening);
              if (opening) onNotificationsOpened?.();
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
                <h3>{t("notifications.title")}</h3>
                {hasAnything && (
                  <button type="button" className="notifications-clear-btn" onClick={onClearActivity}>
                    {t("notifications.clear")}
                  </button>
                )}
              </div>

              {hasAnything ? (
                <div className="notifications-list">
                  {navbarFriendRequests.map((requestUser) => (
                    <button
                      type="button"
                      className="notification-item notification-activity unread"
                      key={`friend-${requestUser._id || requestUser.id}`}
                      onClick={() => {
                        setNavbarNotificationsOpen(false);
                        navigate(`/users/${requestUser._id || requestUser.id}`);
                      }}
                    >
                      <div className="notification-dot friend"></div>

                      <div>
                        <h4>{t("notifications.friendRequest")}</h4>
                        <p>
                          {t("notifications.friendRequestText", {
                            name: requestUser.fullName || t("common.student"),
                          })}
                        </p>
                      </div>
                    </button>
                  ))}

                  {navbarGroupInvites.map((group) => (
                    <button
                      type="button"
                      className="notification-item notification-activity unread"
                      key={`group-${group._id}`}
                      onClick={() => {
                        setNavbarNotificationsOpen(false);
                        navigate("/groups");
                      }}
                    >
                      <div className="notification-dot group"></div>

                      <div>
                        <h4>{t("notifications.groupInvitation")}</h4>
                        <p>{t("notifications.groupInvitationText", { name: group.name })}</p>
                      </div>
                    </button>
                  ))}

                  {navbarActivity.map((notification) => (
                    <ActivityNotification
                      key={notification._id}
                      notification={notification}
                      onOpen={onOpenActivity}
                    />
                  ))}
                </div>
              ) : (
                <div className="notifications-empty">
                  {t("notifications.empty")}
                </div>
              )}

              {pendingInvites > 0 && (
              <button
                type="button"
                className="notifications-view-btn"
                onClick={() => {
                  setNavbarNotificationsOpen(false);

                  if (navbarFriendRequests.length > 0) {
                    navigate("/profile?tab=friends");
                  } else {
                    navigate("/groups");
                  }
                }}
              >
                {t("notifications.viewInvitations")}
              </button>
              )}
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
                    alt={t("common.userAvatar")}
                  />
                ) : (
                  user.fullName?.[0] || "S"
                )}
              </span>

              <span className="user-name">{t("header.greeting", { name: user.fullName })}</span>
            </NavLink>
            <button
              className="logout-btn"
              onClick={() => setLogoutModalOpen(true)}
            >
              {t("common.logOut")}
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
              {t("common.logIn")}
            </button>
            <button
              className="signup-btn"
              onClick={() => setActiveModal("register")}
            >
              {t("common.signUp")}
            </button>
          </>
        )}
      </div>
    </header>
  );
}

export default Header;
