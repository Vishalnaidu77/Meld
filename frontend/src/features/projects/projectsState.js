import { createFeatureState } from "../../shared/state/createFeatureState.jsx";

const initialState = {
  projects: [],
  projectsLoading: true,
  projectsError: "",
  selectedProjectId: "",
  showCreateProject: false,
  newProjectTitle: "",
  creatingProject: false,
};

const { Provider, useFeatureState } = createFeatureState(initialState, "Projects");

export const ProjectsProvider = Provider;
export const useProjectsState = useFeatureState;
