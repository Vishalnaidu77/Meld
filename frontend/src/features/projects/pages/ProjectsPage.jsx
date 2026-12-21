import Icon from "../../../shared/components/Icon.jsx";
import CreateProjectForm from "../components/CreateProjectForm.jsx";
import ProjectCard from "../components/ProjectCard.jsx";

export default function ProjectsPage({
  projectFeature,
  authFeature,
  sandboxFeature,
  onSelectProject,
  onOpenSandbox,
  onNavigateHome,
  onNavigateAuth,
}) {
  const { state, selectedProject } = projectFeature;
  const sandboxState = sandboxFeature.state;
  const { authRequired } = authFeature;
  const actions = projectFeature;

  return (
    <main className="welcome-screen projects-screen">
      <header className="welcome-nav">
        <a
          className="brand"
          href="/"
          onClick={(event) => {
            event.preventDefault();
            onNavigateHome();
          }}
        >
          <span className="brand-mark"><Icon name="spark" size={19} /></span>
          meld<span className="brand-period">.</span>
        </a>
        <div className="projects-nav-actions">
          <button className="nav-note" type="button" onClick={onNavigateHome}>
            Home
          </button>
          {authRequired ? (
            <button className="sign-in-link" type="button" onClick={onNavigateAuth}>
              Sign in <Icon name="arrowRight" size={14} />
            </button>
          ) : (
            <button className="nav-note refresh-projects" type="button" onClick={actions.loadProjects} disabled={state.projectsLoading}>
              <span className="status-dot" />
              {state.projectsLoading ? "Loading projects" : "Refresh projects"}
              <Icon name="refresh" size={14} />
            </button>
          )}
        </div>
      </header>

      <section className="projects-content" id="home">
        <div className="welcome-kicker"><span className="kicker-line" /> YOUR CREATIVE WORKSPACE</div>
        <div className="projects-title-row">
          <div>
            <h1>Your projects<span>.</span></h1>
            <p className="welcome-copy">
              Choose a project to open its sandbox, or create a new place to start building.
            </p>
          </div>
          {!authRequired && (
            <button className="new-project-button" type="button" onClick={actions.toggleCreateProject}>
              <Icon name="plus" size={16} /> New project
            </button>
          )}
        </div>

        {authRequired ? (
          <div className="auth-project-card">
            <div className="auth-project-icon"><Icon name="lock" size={20} /></div>
            <h2>Authentication required</h2>
            <p>Sign in with Google on the dedicated auth page to open your projects.</p>
            <button className="start-button" type="button" onClick={onNavigateAuth}>
              <span>Go to Sign in</span>
              <Icon name="arrowRight" size={17} />
            </button>
          </div>
        ) : (
          <>
            {state.showCreateProject && (
              <CreateProjectForm
                title={state.newProjectTitle}
                creating={state.creatingProject}
                onChange={actions.setNewProjectTitle}
                onSubmit={actions.createProject}
                onCancel={actions.cancelCreateProject}
              />
            )}
            {state.projectsError && <p className="error-note project-error" role="alert">{state.projectsError}</p>}
            {sandboxState.startError && <p className="error-note project-error" role="alert">{sandboxState.startError}</p>}
            {state.projectsLoading ? (
              <div className="projects-loading"><span className="status-dot" /> Loading your projects…</div>
            ) : state.projects.length ? (
              <div className="project-list" role="radiogroup" aria-label="Choose a project">
                {state.projects.map((project) => (
                  <ProjectCard
                    key={project._id}
                    project={project}
                    selected={state.selectedProjectId === project._id}
                    onSelect={onSelectProject}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-projects">
                <div className="empty-project-icon"><Icon name="file" size={20} /></div>
                <strong>No projects yet</strong>
                <span>Create a project to get your first sandbox.</span>
                <button type="button" onClick={actions.toggleCreateProject}><Icon name="plus" size={15} /> Create your first project</button>
              </div>
            )}

            {state.projects.length > 0 && !state.projectsLoading && (
              <div className="project-launchbar">
                <span>{selectedProject ? <>Selected <strong>{selectedProject.title}</strong></> : "Select a project to continue"}</span>
                <button className="start-button" type="button" onClick={() => onOpenSandbox(selectedProject)} disabled={!state.selectedProjectId || sandboxState.starting}>
                  <span>{sandboxState.starting ? "Opening sandbox…" : "Open sandbox"}</span>
                  <Icon name={sandboxState.starting ? "spark" : "arrowRight"} size={17} />
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <footer className="welcome-footer">
        <span>Made for the curious.</span><span className="footer-pip" />
        <span>Built one prompt at a time.</span>
      </footer>
    </main>
  );
}
