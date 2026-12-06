import CommunityCard from "../components/CommunityCard";
import PostCard from "../components/PostCard";
import ProjectCard from "../components/ProjectCard";
import StudentCard from "../components/StudentCard";

function HomeDashboard({
  user,
  students,
  posts,
  communities,
  projects,
  onNavigate,
  onToggleConnect,
  onToggleLike,
  onToggleJoinCommunity,
  onToggleProjectInterest,
}) {
  const firstName = user.name.split(" ")[0];
  const connectedCount = students.filter((s) => s.connected).length;
  const joinedCount = communities.filter((c) => c.joined).length;

  return (
    <div className="page-stack">
      {/* Welcome Banner */}
      <section className="welcome-card">
        <div>
          <span className="welcome-badge">Student Dashboard</span>
          <h1>Welcome back, {firstName}!</h1>
          <p>
            You are connected with <strong>{connectedCount} friends</strong> and active
            in <strong>{joinedCount} communities</strong>. Keep learning and building!
          </p>
        </div>

        <div className="welcome-actions">
          <button
            type="button"
            className="btn btn-white"
            onClick={() => onNavigate("learning")}
          >
            + Share Update
          </button>
          <button
            type="button"
            className="btn btn-blue-tint"
            onClick={() => onNavigate("collaborate")}
          >
            Find Projects
          </button>
        </div>
      </section>

      {/* Main 2-Column Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Left Column: Learning Progress Posts & Project Collaboration */}
        <div className="page-stack">
          <section className="panel">
            <div className="panel-header">
              <h2>Learning Progress Posts</h2>
              <button
                type="button"
                className="text-link-btn"
                onClick={() => onNavigate("learning")}
              >
                View all &rarr;
              </button>
            </div>

            <div className="stack-sm">
              {posts.length === 0 ? (
                <p className="muted-sm">
                  No learning posts yet. Click &ldquo;Share Update&rdquo; to publish the first one!
                </p>
              ) : (
                posts.slice(0, 2).map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUserId={user.id}
                    onToggleLike={onToggleLike}
                    compact
                  />
                ))
              )}
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2>Project Collaboration Opportunities</h2>
              <button
                type="button"
                className="text-link-btn"
                onClick={() => onNavigate("collaborate")}
              >
                See all &rarr;
              </button>
            </div>

            <div className="stack-sm">
              {projects.length === 0 ? (
                <p className="muted-sm">
                  No project ideas yet. Head to Collaborate to publish your first project idea!
                </p>
              ) : (
                projects.slice(0, 2).map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onToggleInterest={onToggleProjectInterest}
                    compact
                  />
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Suggested Students & Popular Communities */}
        <div className="page-stack">
          <section className="panel">
            <div className="panel-header">
              <h2>Suggested Students</h2>
              <button
                type="button"
                className="text-link-btn"
                onClick={() => onNavigate("discover")}
              >
                Discover &rarr;
              </button>
            </div>

            <div className="stack-sm">
              {students.length === 0 ? (
                <p className="muted-sm">
                  No other registered students yet. Register another account to discover peers!
                </p>
              ) : (
                students.slice(0, 3).map((student) => (
                  <StudentCard
                    key={student.id}
                    student={student}
                    onToggleConnect={onToggleConnect}
                    compact
                  />
                ))
              )}
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2>Popular Communities</h2>
              <button
                type="button"
                className="text-link-btn"
                onClick={() => onNavigate("communities")}
              >
                Explore &rarr;
              </button>
            </div>

            <div className="stack-sm">
              {communities.length === 0 ? (
                <p className="muted-sm">
                  No communities yet. Create a study circle on the Communities page!
                </p>
              ) : (
                communities.slice(0, 3).map((comm) => (
                  <CommunityCard
                    key={comm.id}
                    community={comm}
                    onToggleJoin={onToggleJoinCommunity}
                    compact
                  />
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default HomeDashboard;
