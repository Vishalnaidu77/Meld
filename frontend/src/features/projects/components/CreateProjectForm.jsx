export default function CreateProjectForm({ title, creating, onChange, onSubmit, onCancel }) {
  const submit = (event) => {
    event.preventDefault();
    const normalizedTitle = title.trim();
    if (!normalizedTitle || creating) return;
    onSubmit(normalizedTitle);
  };

  return (
    <form className="create-project-form" onSubmit={submit}>
      <label htmlFor="new-project-title">Project name</label>
      <div className="create-project-controls">
        <input
          id="new-project-title"
          autoFocus
          value={title}
          onChange={(event) => onChange(event.target.value)}
          placeholder="e.g. Portfolio refresh"
          maxLength={80}
          required
        />
        <button type="submit" disabled={!title.trim() || creating}>
          {creating ? "Creating…" : "Create project"}
        </button>
        <button type="button" className="cancel-project" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
