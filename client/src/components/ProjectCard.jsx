function ProjectCard({ project, onToggleInterest, compact = false }) {
  return (
    <article className={compact ? "item-card" : "panel community-card"}>
      <div className="item-card-top">
        {compact ? (
          <h3>{project.title}</h3>
        ) : (
          <span className="pill-tag">{project.category}</span>
        )}
        <span className="muted-sm">{project.spotsLeft} spots left</span>
      </div>

      {!compact && (
        <>
          <h3>{project.title}</h3>
          <div className="muted-sm">Posted by {project.author}</div>
        </>
      )}

      <p className="muted-text">{project.description}</p>

      <div className="tags-row">
        {project.neededSkills.map((skill) => (
          <span key={skill} className="skill-pill">{skill}</span>
        ))}
      </div>

      <div className="item-card-actions">
        <button
          type="button"
          className={`btn btn-sm ${project.interested ? "btn-outline" : "btn-primary"}`}
          onClick={() => onToggleInterest(project.id)}
        >
          {project.interested
            ? "Interest Sent"
            : compact
            ? "Join Project"
            : "Request to Join"}
        </button>
      </div>
    </article>
  );
}

export default ProjectCard;
