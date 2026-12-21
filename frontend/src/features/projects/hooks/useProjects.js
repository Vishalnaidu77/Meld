import { useCallback, useEffect, useMemo, useRef } from "react";
import { createProject as createProjectRequest, fetchProjects } from "../api/projectsApi.js";
import { useProjectsState } from "../projectsState.js";

export default function useProjects({ requireAuth, clearAuthRequirement }) {
  const { state, dispatch } = useProjectsState();
  const selectedProjectIdRef = useRef(state.selectedProjectId);

  useEffect(() => {
    selectedProjectIdRef.current = state.selectedProjectId;
  }, [state.selectedProjectId]);

  const loadProjects = useCallback(async () => {
    dispatch({ type: "set", key: "projectsLoading", value: true });
    dispatch({ type: "set", key: "projectsError", value: "" });
    try {
      const projects = await fetchProjects();
      dispatch({
        type: "merge",
        value: {
          projects,
          selectedProjectId: projects.some((project) => project._id === selectedProjectIdRef.current)
            ? selectedProjectIdRef.current
            : projects[0]?._id || "",
        },
      });
      clearAuthRequirement();
    } catch (error) {
      if (error.status === 401) requireAuth();
      else dispatch({ type: "set", key: "projectsError", value: error.message || "Could not load your projects." });
    } finally {
      dispatch({ type: "set", key: "projectsLoading", value: false });
    }
  }, [clearAuthRequirement, dispatch, requireAuth]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const selectedProject = useMemo(
    () => state.projects.find((project) => project._id === state.selectedProjectId),
    [state.projects, state.selectedProjectId],
  );

  const createProject = async () => {
    const title = state.newProjectTitle.trim();
    if (!title || state.creatingProject) return;
    dispatch({ type: "set", key: "creatingProject", value: true });
    dispatch({ type: "set", key: "projectsError", value: "" });
    try {
      const project = await createProjectRequest(title);
      dispatch({
        type: "merge",
        value: {
          projects: [project, ...state.projects],
          selectedProjectId: project._id,
          newProjectTitle: "",
          showCreateProject: false,
        },
      });
      clearAuthRequirement();
    } catch (error) {
      if (error.status === 401) requireAuth();
      else dispatch({ type: "set", key: "projectsError", value: error.message || "Could not create the project." });
    } finally {
      dispatch({ type: "set", key: "creatingProject", value: false });
    }
  };

  const selectProject = (selectedProjectId) => {
    dispatch({ type: "set", key: "selectedProjectId", value: selectedProjectId });
  };

  return {
    state,
    selectedProject,
    loadProjects,
    createProject,
    selectProject,
    setNewProjectTitle: (newProjectTitle) => dispatch({ type: "set", key: "newProjectTitle", value: newProjectTitle }),
    toggleCreateProject: () => dispatch({
      type: "merge",
      value: { showCreateProject: !state.showCreateProject, projectsError: "" },
    }),
    cancelCreateProject: () => dispatch({ type: "set", key: "showCreateProject", value: false }),
  };
}
