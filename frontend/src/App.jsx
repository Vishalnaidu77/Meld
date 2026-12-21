import { useCallback, useEffect, useState } from "react";
import AppProviders from "./app/AppProviders.jsx";
import { consumePostAuthRedirect } from "./features/auth/api/authApi.js";
import useAuth from "./features/auth/hooks/useAuth.js";
import AuthPage from "./features/auth/pages/AuthPage.jsx";
import LandingPage from "./features/landing/pages/LandingPage.jsx";
import useProjects from "./features/projects/hooks/useProjects.js";
import ProjectsPage from "./features/projects/pages/ProjectsPage.jsx";
import useSandbox from "./features/sandbox/hooks/useSandbox.js";
import StudioPage from "./features/sandbox/pages/StudioPage.jsx";
import useAssistant from "./features/assistant/hooks/useAssistant.js";

const KNOWN_ROUTES = new Set(["/", "/auth", "/projects", "/studio"]);

function normalizeRoute(pathname) {
  if (!pathname || pathname === "/index.html") return "/";
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (clean === "/login" || clean === "/register") return "/auth";
  return KNOWN_ROUTES.has(clean) ? clean : "/";
}

function resolveInitialRoute() {
  const postAuthTarget = consumePostAuthRedirect();
  if (postAuthTarget) {
    const normalized = normalizeRoute(postAuthTarget);
    if (window.location.pathname !== normalized) {
      window.history.replaceState(null, "", normalized);
    }
    return normalized;
  }
  return normalizeRoute(window.location.pathname);
}

function AppContent() {
  const [route, setRoute] = useState(resolveInitialRoute);
  const authFeature = useAuth();
  const projectFeature = useProjects(authFeature);
  const sandboxFeature = useSandbox({ requireAuth: authFeature.requireAuth });
  const assistantFeature = useAssistant({
    sandboxId: sandboxFeature.state.sandbox?.sandboxId,
    onAgentFinished: sandboxFeature.refreshAfterAgent,
  });

  const navigate = useCallback((to, { replace = false } = {}) => {
    const nextRoute = normalizeRoute(to);
    if (window.location.pathname !== nextRoute) {
      window.history[replace ? "replaceState" : "pushState"](null, "", nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(normalizeRoute(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  let activeRoute = route;
  if (route === "/projects" && authFeature.authChecked && authFeature.authRequired) {
    activeRoute = "/auth";
  } else if (route === "/auth" && authFeature.isAuthenticated) {
    activeRoute = "/projects";
  }

  useEffect(() => {
    if (activeRoute !== window.location.pathname && !sandboxFeature.state.sandbox) {
      window.history.replaceState(null, "", activeRoute);
    }
  }, [activeRoute, sandboxFeature.state.sandbox]);

  const backToProjects = () => {
    sandboxFeature.closeSandbox();
    projectFeature.loadProjects();
    navigate("/projects");
  };

  const goHome = () => {
    if (sandboxFeature.state.sandbox) sandboxFeature.closeSandbox();
    navigate("/");
  };

  const openSelectedSandbox = async (project) => {
    const opened = await sandboxFeature.openSandbox(project);
    if (opened) {
      assistantFeature.actions.resetForSandbox();
      navigate("/studio");
    }
  };

  const selectProject = (projectId) => {
    projectFeature.selectProject(projectId);
    sandboxFeature.actions.clearStartError();
  };

  if (sandboxFeature.state.sandbox) {
    return (
      <StudioPage
        sandboxFeature={sandboxFeature}
        assistantFeature={assistantFeature}
        onBackToProjects={backToProjects}
        onNavigateHome={goHome}
      />
    );
  }

  if (activeRoute === "/auth") {
    return (
      <AuthPage
        authFeature={authFeature}
        onNavigateHome={goHome}
      />
    );
  }

  if (activeRoute === "/projects") {
    return (
      <ProjectsPage
        projectFeature={projectFeature}
        authFeature={authFeature}
        sandboxFeature={sandboxFeature}
        onSelectProject={selectProject}
        onOpenSandbox={openSelectedSandbox}
        onNavigateHome={goHome}
        onNavigateAuth={() => navigate("/auth")}
      />
    );
  }

  return (
    <LandingPage
      isAuthenticated={authFeature.isAuthenticated}
      onNavigate={(target) => navigate(target)}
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
