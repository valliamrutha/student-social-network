import { useState } from "react";
import { IconBell, IconMenu, IconSearch, StudentAvatar } from "./Icons";

function formatShortTime(isoDate) {
  if (!isoDate) return "";
  const diffMins = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return new Date(isoDate).toLocaleDateString();
}

function Navbar({
  user,
  searchQuery,
  onSearchChange,
  onNavigate,
  onToggleMobileMenu,
  notifications,
  unreadNotifications,
  onMarkNotificationsRead,
}) {
  const [showNotifications, setShowNotifications] = useState(false);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    onNavigate("discover");
  };

  return (
    <header className="app-navbar">
      <div className="app-navbar-left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          onClick={onToggleMobileMenu}
          aria-label="Toggle navigation menu"
        >
          <IconMenu />
        </button>

        <button
          type="button"
          className="brand brand-btn"
          onClick={() => onNavigate("home")}
        >
          <span className="brand-badge">C</span>
          <span>CircleUp</span>
        </button>
      </div>

      {/* Top Search Bar */}
      <form className="search-bar" onSubmit={handleSearchSubmit}>
        <IconSearch />
        <input
          type="text"
          placeholder="Search students, posts, communities, projects..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
          >
            &times;
          </button>
        )}
      </form>

      {/* Notifications & Profile Avatar */}
      <div className="app-navbar-right">
        <div className="notif-wrapper">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label="Notifications"
          >
            <IconBell />
            {unreadNotifications > 0 && (
              <span className="notif-count-badge">
                {unreadNotifications > 9 ? "9+" : unreadNotifications}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="notif-dropdown">
              <div className="notif-header space-between">
                <span>Notifications</span>
                {unreadNotifications > 0 && (
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={onMarkNotificationsRead}
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="notif-item">
                  <p className="muted-sm">No notifications yet.</p>
                </div>
              ) : (
                <div className="notif-list">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`notif-item ${item.read ? "" : "unread"}`}
                    >
                      <p>{item.text}</p>
                      <span>{formatShortTime(item.createdAt)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          className="profile-pill"
          onClick={() => {
            setShowNotifications(false);
            onNavigate("profile");
          }}
        >
          <StudentAvatar
            name={user.name}
            avatarUrl={user.avatarUrl}
            bg={user.avatarBg}
            size={34}
          />
          <span className="profile-pill-name">{user.name.split(" ")[0]}</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
