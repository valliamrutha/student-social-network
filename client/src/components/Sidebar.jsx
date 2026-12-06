import {
  IconCollaborate,
  IconCommunities,
  IconDiscover,
  IconHome,
  IconLearning,
  IconLogout,
  IconMessages,
  IconProfile,
  IconSettings,
  IconShield,
} from "./Icons";

const MENU_ITEMS = [
  { id: "home", label: "Home", Icon: IconHome },
  { id: "discover", label: "Discover", Icon: IconDiscover },
  { id: "learning", label: "Learning", Icon: IconLearning },
  { id: "communities", label: "Communities", Icon: IconCommunities },
  { id: "collaborate", label: "Collaborate", Icon: IconCollaborate },
  { id: "messages", label: "Messages", Icon: IconMessages },
  { id: "profile", label: "Profile", Icon: IconProfile },
  { id: "settings", label: "Settings", Icon: IconSettings },
];

function Sidebar({
  activePage,
  userRole,
  unreadMessages = 0,
  onNavigate,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) {
  const handleSelect = (pageId) => {
    onNavigate(pageId);
    onCloseMobile();
  };

  const items =
    userRole === "admin"
      ? [...MENU_ITEMS, { id: "admin", label: "Admin", Icon: IconShield }]
      : MENU_ITEMS;

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}

      <aside className={`app-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="sidebar-menu">
          <div className="sidebar-section-label">Menu</div>

          {items.map((item) => {
            const IconComponent = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`app-sidebar-link ${activePage === item.id ? "active" : ""}`}
                onClick={() => handleSelect(item.id)}
              >
                <IconComponent />
                <span className="sidebar-label">{item.label}</span>
                {item.id === "messages" && unreadMessages > 0 && (
                  <span className="sidebar-badge">{unreadMessages}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="app-sidebar-link logout-btn"
            onClick={() => {
              onCloseMobile();
              onLogout();
            }}
          >
            <IconLogout />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
