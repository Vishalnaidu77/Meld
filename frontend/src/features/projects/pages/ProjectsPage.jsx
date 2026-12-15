import AuthRequiredPage from "../../auth/pages/AuthRequiredPage.jsx";
import SignInButton from "../../auth/components/SignInButton.jsx";
import Icon from "../../../shared/components/Icon.jsx";
import CreateProjectForm from "../components/CreateProjectForm.jsx";
import ProjectCard from "../components/ProjectCard.jsx";

export default function ProjectsPage({ projectFeature, authFeature, sandboxFeature, onSelectProject, onOpenSandbox }) {
  const { state, selectedProject } = projectFeature;
  const sandboxState = sandboxFeature.state;
  const { authRequired, signIn } = authFeature;
  const actions = projectFeature;

  return (
    <main className="welcome-screen projects-screen">
      <header className="welcome-nav">
        <a className="brand" href="#home">
          <span className="brand-mark"><Icon name="spark" size={19} /></span>
          meld<span className="brand-period">.</span>
        </a>
        {authRequired ? (
          <SignInButton onClick={signIn} />
        ) : (
          <button className="nav-note refresh-projects" onClick={actions.loadProjects} disabled={state.projectsLoading}>
            <span className="status-dot" />
            {state.projectsLoading ? "Loading projects" : "Refresh projects"}
            <Icon name="refresh" size={14} />
          </button>
        )}
      </header>

      <section className="projects-content" id="home">
        <div className="welcome-kicker"><span className="kicker-line" /> YOUR CREATIVE WORKSPACE</div>
        <div className="projects-title-row">
          <div>
            <h1>Your projects<span>.</span></h1>
            <p className="welcome-copy">Choose a project to open its sandbox, or create a new place to start building.</p>
          </div>
          {!authRequired && (
            <button className="new-project-button" onClick={actions.toggleCreateProject}>
              <Icon name="plus" size={16} /> New project
            </button>
          )}
        </div>

        {authRequired ? (
          <AuthRequiredPage signIn={signIn} error={state.projectsError} />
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
                <button onClick={actions.toggleCreateProject}><Icon name="plus" size={15} /> Create your first project</button>
              </div>
            )}

            {state.projects.length > 0 && !state.projectsLoading && (
              <div className="project-launchbar">
                <span>{selectedProject ? <>Selected <strong>{selectedProject.title}</strong></> : "Select a project to continue"}</span>
                <button className="start-button" onClick={() => onOpenSandbox(selectedProject)} disabled={!state.selectedProjectId || sandboxState.starting}>
                  <span>{sandboxState.starting ? "Opening sandbox…" : "Open sandbox"}</span>
                  <Icon name={sandboxState.starting ? "spark" : "arrow"} size={17} />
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
