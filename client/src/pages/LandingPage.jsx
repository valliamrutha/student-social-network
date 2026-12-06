import {
  HeroIllustration,
  IconCollaborate,
  IconCommunities,
  IconDiscover,
  IconLearning,
  IconProfile,
} from "../components/Icons";

// Data for the 6 core modules displayed on the landing page
const MODULES = [
  {
    tag: "Accounts",
    title: "Student Accounts",
    description: "Register and log in safely to access your personal student dashboard.",
    Icon: IconProfile,
  },
  {
    tag: "Profiles",
    title: "Skills & Interests",
    description: "Showcase your bio, college major, technical skills, and study interests.",
    Icon: IconProfile,
  },
  {
    tag: "Network",
    title: "Discover Students",
    description: "Find classmates and peers who share your learning goals and topics.",
    Icon: IconDiscover,
  },
  {
    tag: "Feed",
    title: "Learning Posts",
    description: "Share study progress, notes, and milestones with fellow students.",
    Icon: IconLearning,
  },
  {
    tag: "Groups",
    title: "Communities",
    description: "Create or join focused study circles like Web Dev, AI/ML, or UI/UX.",
    Icon: IconCommunities,
  },
  {
    tag: "Teams",
    title: "Project Collaboration",
    description: "Publish project ideas and team up with peers who have complementary skills.",
    Icon: IconCollaborate,
  },
];

const STEPS = [
  {
    step: "01",
    title: "Create Your Profile",
    text: "Sign up in seconds and add your bio, technical skills, and learning interests.",
  },
  {
    step: "02",
    title: "Find Peers & Communities",
    text: "Discover students studying the same topics and join active campus communities.",
  },
  {
    step: "03",
    title: "Learn & Build Together",
    text: "Post daily progress updates and team up on real portfolio-ready projects.",
  },
];

function LandingPage({ onNavigate }) {
  return (
    <div className="landing-page">
      {/* Top Navigation Bar */}
      <header className="navbar">
        <div className="container navbar-content">
          <a href="#top" className="brand">
            <span className="brand-badge">C</span>
            <span>CircleUp</span>
          </a>

          <nav className="nav-links">
            <a href="#features" className="nav-link">Features</a>
            <a href="#how-it-works" className="nav-link">How It Works</a>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onNavigate("login")}
            >
              Log In
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate("register")}
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section with Illustration */}
      <section id="top" className="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            <span className="hero-tag">Student Interest-Based Social Network</span>
            <h1>
              Connect with students who <span>learn and build</span> together.
            </h1>
            <p>
              CircleUp brings students together by shared skills and interests.
              Share what you are learning, join study communities, and find
              teammates for your next project.
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate("register")}
              >
                Create Free Account
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => onNavigate("login")}
              >
                Sign In to Dashboard
              </button>
            </div>
          </div>

          <div className="hero-visual">
            <HeroIllustration />
          </div>
        </div>
      </section>

      {/* 6 Core Modules Section */}
      <section id="features" className="section">
        <div className="container">
          <div className="section-header">
            <h2>Everything Students Need in One Place</h2>
            <p>Six focused modules designed for meaningful peer learning and teamwork.</p>
          </div>

          <div className="grid-3">
            {MODULES.map((item) => {
              const IconComponent = item.Icon;
              return (
                <div key={item.title} className="card feature-card">
                  <div className="card-icon-row">
                    <div className="feature-icon-box">
                      <IconComponent />
                    </div>
                    <span className="card-tag">{item.tag}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="section section-soft">
        <div className="container">
          <div className="section-header">
            <h2>How CircleUp Works</h2>
            <p>Go from learning alone to building with peers in three simple steps.</p>
          </div>

          <div className="grid-3">
            {STEPS.map((item) => (
              <div key={item.step} className="card step-card">
                <div className="step-number">{item.step}</div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="section">
        <div className="container">
          <div className="cta-banner">
            <div>
              <h2>Ready to meet students with your interests?</h2>
              <p>Jump into the CircleUp dashboard and explore the student community.</p>
            </div>
            <button
              type="button"
              className="btn btn-white"
              onClick={() => onNavigate("register")}
            >
              Join CircleUp
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          CircleUp &bull; Student Social Networking Platform (Frontend UI Preview)
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
