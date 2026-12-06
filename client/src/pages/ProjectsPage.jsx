import { useState } from "react";
import ProjectCard from "../components/ProjectCard";

const CATEGORIES = ["All", "Web App", "EdTech", "AI/ML Tool", "Community Tool"];

function ProjectsPage({
  projects,
  searchQuery,
  onCreateProject,
  onToggleProjectInterest,
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Web App");
  const [skillsText, setSkillsText] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError("Project title and description are required.");
      return;
    }

    const neededSkills = skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setError("");
    setSaving(true);
    try {
      await onCreateProject({
        title: title.trim(),
        category,
        neededSkills: neededSkills.length > 0 ? neededSkills : ["React", "Node.js"],
        description: description.trim(),
      });
      setTitle("");
      setSkillsText("");
      setDescription("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const visibleProjects = projects.filter((proj) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      proj.title.toLowerCase().includes(q) ||
      proj.description.toLowerCase().includes(q) ||
      (proj.neededSkills || []).some((s) => s.toLowerCase().includes(q));
    const matchesCat =
      selectedCategory === "All" ||
      proj.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCat;
  });

  return (
    <div className="page-stack">
      <div className="page-title-bar">
        <div>
          <h1>Project Collaboration</h1>
          <p className="muted-text">
            Pitch a student project idea or team up on an existing project.
          </p>
        </div>
      </div>

      {/* Publish Project Idea Form */}
      <form className="panel form-card" onSubmit={handleSubmit}>
        <h2>Publish a Project Idea</h2>
        {error && <div className="form-error">{error}</div>}

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="proj-title">Project Title</label>
            <input
              id="proj-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Peer Code Review Portal"
            />
          </div>

          <div className="form-group">
            <label htmlFor="proj-cat">Category</label>
            <select
              id="proj-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Web App">Web App</option>
              <option value="EdTech">EdTech</option>
              <option value="AI/ML Tool">AI/ML Tool</option>
              <option value="Community Tool">Community Tool</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="proj-skills">Needed Skills (comma-separated)</label>
          <input
            id="proj-skills"
            type="text"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="e.g. React, Express, UI/UX"
          />
        </div>

        <div className="form-group">
          <label htmlFor="proj-desc">Project Description</label>
          <textarea
            id="proj-desc"
            rows="2"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain your idea and what teammates will build..."
          />
        </div>

        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Publishing..." : "Publish Idea"}
          </button>
        </div>
      </form>

      <div className="filter-chips">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`filter-chip ${selectedCategory === cat ? "active" : ""}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Projects List */}
      {visibleProjects.length === 0 ? (
        <div className="panel empty-state">
          <p>
            {projects.length === 0
              ? "No project ideas posted yet. Publish the first idea above!"
              : "No projects matched your search or category filter."}
          </p>
        </div>
      ) : (
        <div className="cards-grid-2">
          {visibleProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onToggleInterest={onToggleProjectInterest}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default ProjectsPage;
