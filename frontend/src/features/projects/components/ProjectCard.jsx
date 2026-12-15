import Icon from "../../../shared/components/Icon.jsx";

export default function ProjectCard({ project, selected, onSelect }) {
  return (
    <button
      className={`project-card ${selected ? "selected" : ""}`}
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => onSelect(project._id)}
    >
      <span className="project-card-icon"><Icon name="file" size={17} /></span>
      <span className="project-card-copy"><strong>{project.title}</strong><small>Frontend sandbox</small></span>
      <span className="project-radio"><Icon name="check" size={13} /></span>
    </button>
  );
}
