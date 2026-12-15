import AppProviders from "./app/AppProviders.jsx";
import useAuth from "./features/auth/hooks/useAuth.js";
import useProjects from "./features/projects/hooks/useProjects.js";
import ProjectsPage from "./features/projects/pages/ProjectsPage.jsx";
import useSandbox from "./features/sandbox/hooks/useSandbox.js";
import StudioPage from "./features/sandbox/pages/StudioPage.jsx";
import useAssistant from "./features/assistant/hooks/useAssistant.js";

function AppContent() {
  const authFeature = useAuth();
  const projectFeature = useProjects(authFeature);
  const sandboxFeature = useSandbox({ requireAuth: authFeature.requireAuth });
  const assistantFeature = useAssistant({
    sandboxId: sandboxFeature.state.sandbox?.sandboxId,
    onAgentFinished: sandboxFeature.refreshAfterAgent,
  });

  const backToProjects = () => {
    sandboxFeature.closeSandbox();
    projectFeature.loadProjects();
  };

  const openSelectedSandbox = async (project) => {
    const opened = await sandboxFeature.openSandbox(project);
    if (opened) assistantFeature.actions.resetForSandbox();
  };

  const selectProject = (projectId) => {
    projectFeature.selectProject(projectId);
    sandboxFeature.actions.clearStartError();
  };

  return sandboxFeature.state.sandbox ? (
    <StudioPage
      sandboxFeature={sandboxFeature}
      assistantFeature={assistantFeature}
      onBackToProjects={backToProjects}
    />
  ) : (
    <ProjectsPage
      projectFeature={projectFeature}
      authFeature={authFeature}
      sandboxFeature={sandboxFeature}
      onSelectProject={selectProject}
      onOpenSandbox={openSelectedSandbox}
    />
  );
}

export default function App() {
  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
}
