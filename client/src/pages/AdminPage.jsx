import { useEffect, useState } from "react";
import { apiRequest } from "../api";

function AdminPage({ currentUser, onDataChanged }) {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("users");

  const loadOverview = async () => {
    setError("");
    try {
      const data = await apiRequest("/api/admin/overview");
      setOverview(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    apiRequest("/api/admin/overview")
      .then((data) => {
        if (!cancelled) setOverview(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleBan = async (userId) => {
    setError("");
    try {
      await apiRequest(`/api/admin/users/${userId}/ban`, { method: "PATCH" });
      await loadOverview();
      onDataChanged?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleRole = async (userId) => {
    setError("");
    try {
      await apiRequest(`/api/admin/users/${userId}/role`, { method: "PATCH" });
      await loadOverview();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteContent = async (type, id) => {
    setError("");
    try {
      await apiRequest(`/api/admin/${type}/${id}`, { method: "DELETE" });
      await loadOverview();
      onDataChanged?.();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="panel empty-state">
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-title-bar">
        <div>
          <h1>Admin Moderation Panel</h1>
          <p className="muted-text">
            Monitor CircleUp activity, manage user roles or suspensions, and moderate content.
          </p>
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}

      {overview && (
        <>
          {/* Platform Metrics */}
          <div className="admin-stats-grid">
            <div className="panel stat-card">
              <strong>{overview.stats.usersCount}</strong>
              <span>Students</span>
            </div>
            <div className="panel stat-card">
              <strong>{overview.stats.postsCount}</strong>
              <span>Posts</span>
            </div>
            <div className="panel stat-card">
              <strong>{overview.stats.communitiesCount}</strong>
              <span>Communities</span>
            </div>
            <div className="panel stat-card">
              <strong>{overview.stats.projectsCount}</strong>
              <span>Projects</span>
            </div>
            <div className="panel stat-card">
              <strong>{overview.stats.messagesCount}</strong>
              <span>Messages</span>
            </div>
          </div>

          {/* Section Switcher */}
          <div className="filter-chips">
            {["users", "posts", "communities", "projects"].map((name) => (
              <button
                key={name}
                type="button"
                className={`filter-chip ${tab === name ? "active" : ""}`}
                onClick={() => setTab(name)}
              >
                {name.charAt(0).toUpperCase() + name.slice(1)}
              </button>
            ))}
          </div>

          {tab === "users" && (
            <section className="panel stack-sm">
              <h2>Manage Users</h2>
              {overview.users.map((u) => {
                const isSelf = u.id === currentUser.id;
                return (
                  <div key={u.id} className="admin-row">
                    <div>
                      <strong>{u.name}</strong>{" "}
                      <span className="pill-tag">{u.role}</span>{" "}
                      {u.isBanned && <span className="pill-danger">Suspended</span>}
                      <div className="muted-sm">
                        {u.email} &bull; {u.major}
                      </div>
                    </div>

                    {!isSelf && (
                      <div className="owner-actions">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => handleToggleRole(u.id)}
                        >
                          {u.role === "admin" ? "Make Student" : "Make Admin"}
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            u.isBanned ? "btn-primary" : "btn-danger-outline"
                          }`}
                          onClick={() => handleToggleBan(u.id)}
                        >
                          {u.isBanned ? "Restore" : "Suspend"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          )}

          {tab === "posts" && (
            <section className="panel stack-sm">
              <h2>Moderate Posts</h2>
              {overview.posts.length === 0 ? (
                <p className="muted-sm">No posts to review.</p>
              ) : (
                overview.posts.map((p) => (
                  <div key={p.id} className="admin-row">
                    <div>
                      <strong>{p.title}</strong>
                      <div className="muted-sm">
                        by {p.authorName} &bull; {p.topic}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger-outline"
                      onClick={() => handleDeleteContent("posts", p.id)}
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </section>
          )}

          {tab === "communities" && (
            <section className="panel stack-sm">
              <h2>Moderate Communities</h2>
              {overview.communities.length === 0 ? (
                <p className="muted-sm">No communities to review.</p>
              ) : (
                overview.communities.map((c) => (
                  <div key={c.id} className="admin-row">
                    <div>
                      <strong>{c.name}</strong>
                      <div className="muted-sm">
                        {c.category} &bull; {c.membersCount} members
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger-outline"
                      onClick={() => handleDeleteContent("communities", c.id)}
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </section>
          )}

          {tab === "projects" && (
            <section className="panel stack-sm">
              <h2>Moderate Projects</h2>
              {overview.projects.length === 0 ? (
                <p className="muted-sm">No projects to review.</p>
              ) : (
                overview.projects.map((pr) => (
                  <div key={pr.id} className="admin-row">
                    <div>
                      <strong>{pr.title}</strong>
                      <div className="muted-sm">
                        by {pr.author} &bull; {pr.category}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger-outline"
                      onClick={() => handleDeleteContent("projects", pr.id)}
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}

export default AdminPage;
