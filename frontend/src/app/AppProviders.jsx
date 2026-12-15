import { AuthProvider } from "../features/auth/authState.js";
import { ProjectsProvider } from "../features/projects/projectsState.js";
import { SandboxProvider } from "../features/sandbox/sandboxState.js";
import { AssistantProvider } from "../features/assistant/assistantState.js";

export default function AppProviders({ children }) {
  return (
    <AuthProvider>
      <ProjectsProvider>
        <SandboxProvider>
          <AssistantProvider>{children}</AssistantProvider>
        </SandboxProvider>
      </ProjectsProvider>
    </AuthProvider>
  );
}
