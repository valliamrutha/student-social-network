import { useCallback, useEffect, useState } from "react";
import { apiRequest, getAuthToken, setAuthToken } from "./api";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import AdminPage from "./pages/AdminPage";
import CommunitiesPage from "./pages/CommunitiesPage";
import DiscoverPage from "./pages/DiscoverPage";
import HomeDashboard from "./pages/HomeDashboard";
import LandingPage from "./pages/LandingPage";
import LearningPostsPage from "./pages/LearningPostsPage";
import LoginPage from "./pages/LoginPage";
import MessagesPage from "./pages/MessagesPage";
import ProfilePage from "./pages/ProfilePage";
import ProjectsPage from "./pages/ProjectsPage";
import RegisterPage from "./pages/RegisterPage";
import SettingsPage from "./pages/SettingsPage";

const PUBLIC_ROUTES = ["landing", "login", "register"];
const APP_ROUTES = [
  "home",
  "discover",
  "learning",
  "communities",
  "collaborate",
  "messages",
  "profile",
  "settings",
  "admin",
];

const PAGE_TITLES = {
  landing: "CircleUp – Student Social Network",
  login: "Log In – CircleUp",
  register: "Create Account – CircleUp",
  home: "Dashboard – CircleUp",
  discover: "Discover Students – CircleUp",
  learning: "Learning Posts – CircleUp",
  communities: "Communities – CircleUp",
  collaborate: "Project Collaboration – CircleUp",
  messages: "Messages – CircleUp",
  profile: "Your Profile – CircleUp",
  settings: "Settings – CircleUp",
  admin: "Admin Panel – CircleUp",
};

const EMPTY_USER = {
  id: "",
  name: "Student",
  email: "",
  major: "",
  bio: "",
  avatarUrl: "",
  avatarBg: "#2563eb",
  role: "student",
  skills: [],
  interests: [],
  privacy: {
    profileVisibility: "public",
    showEmail: false,
    allowMessagesFrom: "everyone",
  },
};

function readRouteFromHash() {
  return window.location.hash.replace(/^#\/?/, "").toLowerCase();
}

function App() {
  const [publicPage, setPublicPage] = useState("landing");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [checkingSession, setCheckingSession] = useState(Boolean(getAuthToken()));
  const [activePage, setActivePage] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [chatPeerId, setChatPeerId] = useState("");

  // Persistent MongoDB-backed state
  const [user, setUser] = useState(EMPTY_USER);
  const [students, setStudents] = useState([]);
  const [posts, setPosts] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [projects, setProjects] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);

  const navigateTo = (route) => {
    window.location.hash = `#/${route}`;
    if (PUBLIC_ROUTES.includes(route)) {
      setPublicPage(route);
    } else if (APP_ROUTES.includes(route)) {
      setActivePage(route);
    }
  };

  const refreshStudents = async () => {
    const data = await apiRequest("/api/users");
    setStudents(data.students || []);
  };

  const refreshNotificationsAndUnread = useCallback(async () => {
    try {
      const [notifData, convData] = await Promise.all([
        apiRequest("/api/notifications"),
        apiRequest("/api/messages/conversations"),
      ]);
      setNotifications(notifData.notifications || []);
      setUnreadNotifications(notifData.unreadCount || 0);
      const totalUnread = (convData.conversations || []).reduce(
        (sum, c) => sum + (c.unreadCount || 0),
        0
      );
      setUnreadMessages(totalUnread);
    } catch {
      // Ignore transient poll errors
    }
  }, []);

  const reloadAllData = async () => {
    try {
      const [usersRes, postsRes, commRes, projRes, notifRes, convRes] = await Promise.all([
        apiRequest("/api/users"),
        apiRequest("/api/posts"),
        apiRequest("/api/communities"),
        apiRequest("/api/projects"),
        apiRequest("/api/notifications"),
        apiRequest("/api/messages/conversations"),
      ]);
      setStudents(usersRes.students || []);
      setPosts(postsRes.posts || []);
      setCommunities(commRes.communities || []);
      setProjects(projRes.projects || []);
      setNotifications(notifRes.notifications || []);
      setUnreadNotifications(notifRes.unreadCount || 0);
      setUnreadMessages(
        (convRes.conversations || []).reduce((sum, c) => sum + (c.unreadCount || 0), 0)
      );
    } catch {
      // Handled per view
    }
  };

  // Restore user session on page refresh
  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    let cancelled = false;

    const verifySession = async (retried = false) => {
      try {
        const data = await apiRequest("/api/auth/me");
        if (cancelled) return;
        setUser(data.user);
        setIsLoggedIn(true);
        const currentHash = readRouteFromHash();
        if (!APP_ROUTES.includes(currentHash)) {
          navigateTo("home");
        }
        setCheckingSession(false);
      } catch (err) {
        if (cancelled) return;
        if (err.status === 401 || err.status === 403) {
          setAuthToken("");
          setCheckingSession(false);
        } else if (!retried) {
          setTimeout(() => verifySession(true), 800);
        } else {
          setCheckingSession(false);
        }
      }
    };

    verifySession();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load all MongoDB collections when logged in + refresh notifications periodically
  useEffect(() => {
    if (!isLoggedIn) return;

    let cancelled = false;

    Promise.all([
      apiRequest("/api/users"),
      apiRequest("/api/posts"),
      apiRequest("/api/communities"),
      apiRequest("/api/projects"),
      apiRequest("/api/notifications"),
      apiRequest("/api/messages/conversations"),
    ])
      .then(([usersRes, postsRes, commRes, projRes, notifRes, convRes]) => {
        if (cancelled) return;
        setStudents(usersRes.students || []);
        setPosts(postsRes.posts || []);
        setCommunities(commRes.communities || []);
        setProjects(projRes.projects || []);
        setNotifications(notifRes.notifications || []);
        setUnreadNotifications(notifRes.unreadCount || 0);
        setUnreadMessages(
          (convRes.conversations || []).reduce((sum, c) => sum + (c.unreadCount || 0), 0)
        );
      })
      .catch(() => {
        // Ignore transient initial load error
      });

    const timer = setInterval(() => {
      Promise.all([
        apiRequest("/api/notifications"),
        apiRequest("/api/messages/conversations"),
      ])
        .then(([notifData, convData]) => {
          if (cancelled) return;
          setNotifications(notifData.notifications || []);
          setUnreadNotifications(notifData.unreadCount || 0);
          setUnreadMessages(
            (convData.conversations || []).reduce((sum, c) => sum + (c.unreadCount || 0), 0)
          );
        })
        .catch(() => {});
    }, 10000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [isLoggedIn]);

  // Sync browser hash (#/home, #/discover, etc.)
  useEffect(() => {
    const syncWithHash = () => {
      const route = readRouteFromHash();
      if (!route) return;

      if (!isLoggedIn) {
        if (PUBLIC_ROUTES.includes(route)) {
          setPublicPage(route);
        } else if (APP_ROUTES.includes(route)) {
          setPublicPage("login");
        }
      } else if (APP_ROUTES.includes(route)) {
        if (route === "admin" && user.role !== "admin") {
          setActivePage("home");
        } else {
          setActivePage(route);
        }
      }
    };

    syncWithHash();
    window.addEventListener("hashchange", syncWithHash);
    return () => window.removeEventListener("hashchange", syncWithHash);
  }, [isLoggedIn, user.role]);

  // Update browser tab title
  useEffect(() => {
    const currentRoute = isLoggedIn ? activePage : publicPage;
    document.title = PAGE_TITLES[currentRoute] || "CircleUp";
  }, [isLoggedIn, activePage, publicPage]);

  // Auth handlers
  const handleAuthSuccess = (data) => {
    setAuthToken(data.token);
    setUser(data.user);
    setIsLoggedIn(true);
    navigateTo("home");
  };

  const resetSessionState = () => {
    setAuthToken("");
    setUser(EMPTY_USER);
    setStudents([]);
    setPosts([]);
    setCommunities([]);
    setProjects([]);
    setNotifications([]);
    setUnreadNotifications(0);
    setUnreadMessages(0);
    setIsLoggedIn(false);
    setSearchQuery("");
    setChatPeerId("");
    navigateTo("landing");
  };

  const handleLogout = async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear local session even if request fails
    }
    resetSessionState();
  };

  // Profile & Social handlers
  const handleUpdateProfile = async (updates) => {
    const data = await apiRequest("/api/users/profile", {
      method: "PUT",
      body: JSON.stringify(updates),
    });
    setUser(data.user);
    await Promise.all([
      refreshStudents(),
      apiRequest("/api/posts").then((res) => setPosts(res.posts || [])),
    ]);
  };

  const handleToggleConnect = async (studentId) => {
    const data = await apiRequest(`/api/users/${studentId}/connect`, { method: "POST" });
    setUser(data.user);
    await refreshStudents();
  };

  const handleToggleFollow = async (studentId) => {
    const data = await apiRequest(`/api/users/${studentId}/follow`, { method: "POST" });
    setUser(data.user);
    await refreshStudents();
  };

  const handleSendFriendRequest = async (studentId) => {
    const data = await apiRequest(`/api/users/${studentId}/friend-request`, {
      method: "POST",
    });
    setUser(data.user);
    await refreshStudents();
  };

  const handleAcceptFriendRequest = async (studentId) => {
    const data = await apiRequest(`/api/users/${studentId}/friend-accept`, {
      method: "POST",
    });
    setUser(data.user);
    await refreshStudents();
  };

  const handleDeclineFriendRequest = async (studentId) => {
    const data = await apiRequest(`/api/users/${studentId}/friend-decline`, {
      method: "POST",
    });
    setUser(data.user);
    await refreshStudents();
  };

  const handleOpenChat = (studentId) => {
    setChatPeerId(studentId);
    navigateTo("messages");
  };

  // Posts & Comments handlers
  const handleCreatePost = async (payload) => {
    const data = await apiRequest("/api/posts", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setPosts((prev) => [data.post, ...prev]);
  };

  const handleUpdatePost = async (postId, updates) => {
    const data = await apiRequest(`/api/posts/${postId}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
    setPosts((prev) => prev.map((p) => (p.id === postId ? data.post : p)));
  };

  const handleDeletePost = async (postId) => {
    await apiRequest(`/api/posts/${postId}`, { method: "DELETE" });
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  const handleToggleLike = async (postId) => {
    const data = await apiRequest(`/api/posts/${postId}/like`, { method: "POST" });
    setPosts((prev) => prev.map((p) => (p.id === postId ? data.post : p)));
  };

  const handleAddComment = async (postId, text) => {
    const data = await apiRequest(`/api/posts/${postId}/comments`, {
      method: "POST",
      body: JSON.stringify({ text }),
    });
    setPosts((prev) => prev.map((p) => (p.id === postId ? data.post : p)));
  };

  const handleDeleteComment = async (postId, commentId) => {
    const data = await apiRequest(`/api/posts/${postId}/comments/${commentId}`, {
      method: "DELETE",
    });
    setPosts((prev) => prev.map((p) => (p.id === postId ? data.post : p)));
  };

  // Communities handlers
  const handleCreateCommunity = async (payload) => {
    const data = await apiRequest("/api/communities", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setCommunities((prev) => [data.community, ...prev]);
  };

  const handleToggleJoinCommunity = async (communityId) => {
    const data = await apiRequest(`/api/communities/${communityId}/join`, {
      method: "POST",
    });
    setCommunities((prev) =>
      prev.map((c) => (c.id === communityId ? data.community : c))
    );
  };

  // Projects handlers
  const handleCreateProject = async (payload) => {
    const data = await apiRequest("/api/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setProjects((prev) => [data.project, ...prev]);
  };

  const handleToggleProjectInterest = async (projectId) => {
    const data = await apiRequest(`/api/projects/${projectId}/interest`, {
      method: "POST",
    });
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? data.project : p))
    );
  };

  // Notifications handler
  const handleMarkNotificationsRead = async () => {
    await apiRequest("/api/notifications/read", { method: "PUT" });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadNotifications(0);
  };

  if (checkingSession) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <p className="muted-text">Checking your CircleUp session...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    if (publicPage === "login") {
      return <LoginPage onLoginSuccess={handleAuthSuccess} onNavigate={navigateTo} />;
    }
    if (publicPage === "register") {
      return <RegisterPage onRegisterSuccess={handleAuthSuccess} onNavigate={navigateTo} />;
    }
    return <LandingPage onNavigate={navigateTo} />;
  }

  const renderPage = () => {
    switch (activePage) {
      case "discover":
        return (
          <DiscoverPage
            students={students}
            searchQuery={searchQuery}
            onToggleConnect={handleToggleConnect}
            onToggleFollow={handleToggleFollow}
            onSendFriendRequest={handleSendFriendRequest}
            onAcceptFriendRequest={handleAcceptFriendRequest}
            onDeclineFriendRequest={handleDeclineFriendRequest}
            onOpenChat={handleOpenChat}
          />
        );
      case "learning":
        return (
          <LearningPostsPage
            user={user}
            posts={posts}
            searchQuery={searchQuery}
            onCreatePost={handleCreatePost}
            onUpdatePost={handleUpdatePost}
            onDeletePost={handleDeletePost}
            onToggleLike={handleToggleLike}
            onAddComment={handleAddComment}
            onDeleteComment={handleDeleteComment}
          />
        );
      case "communities":
        return (
          <CommunitiesPage
            communities={communities}
            searchQuery={searchQuery}
            onCreateCommunity={handleCreateCommunity}
            onToggleJoinCommunity={handleToggleJoinCommunity}
          />
        );
      case "collaborate":
        return (
          <ProjectsPage
            projects={projects}
            searchQuery={searchQuery}
            onCreateProject={handleCreateProject}
            onToggleProjectInterest={handleToggleProjectInterest}
          />
        );
      case "messages":
        return (
          <MessagesPage
            key={chatPeerId}
            user={user}
            initialPeerId={chatPeerId}
            searchQuery={searchQuery}
            onMessagesRead={refreshNotificationsAndUnread}
          />
        );
      case "profile":
        return <ProfilePage user={user} onUpdateProfile={handleUpdateProfile} />;
      case "settings":
        return (
          <SettingsPage
            user={user}
            onUserUpdated={setUser}
            onAccountDeleted={resetSessionState}
          />
        );
      case "admin":
        return user.role === "admin" ? (
          <AdminPage currentUser={user} onDataChanged={reloadAllData} />
        ) : (
          <HomeDashboard
            user={user}
            students={students}
            posts={posts}
            communities={communities}
            projects={projects}
            onNavigate={navigateTo}
            onToggleConnect={handleToggleConnect}
            onToggleLike={handleToggleLike}
            onToggleJoinCommunity={handleToggleJoinCommunity}
            onToggleProjectInterest={handleToggleProjectInterest}
          />
        );
      case "home":
      default:
        return (
          <HomeDashboard
            user={user}
            students={students}
            posts={posts}
            communities={communities}
            projects={projects}
            onNavigate={navigateTo}
            onToggleConnect={handleToggleConnect}
            onToggleLike={handleToggleLike}
            onToggleJoinCommunity={handleToggleJoinCommunity}
            onToggleProjectInterest={handleToggleProjectInterest}
          />
        );
    }
  };

  return (
    <div className="app-shell">
      <Navbar
        user={user}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNavigate={navigateTo}
        onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
        notifications={notifications}
        unreadNotifications={unreadNotifications}
        onMarkNotificationsRead={handleMarkNotificationsRead}
      />

      <div className="app-body">
        <Sidebar
          activePage={activePage}
          userRole={user.role}
          unreadMessages={unreadMessages}
          onNavigate={navigateTo}
          onLogout={handleLogout}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="app-main">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default App;
