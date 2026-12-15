import { createFeatureState } from "../../shared/state/createFeatureState.jsx";

const initialState = {
  sandbox: null,
  starting: false,
  startError: "",
  files: [],
  selectedFile: "src/App.jsx",
  fileContent: "",
  terminalOutput: "",
  command: "",
  socketStatus: "connecting",
  previewKey: 0,
  activeTab: "preview",
  terminalOpen: true,
  mobileFilesOpen: false,
};

const { Provider, useFeatureState } = createFeatureState(initialState, "Sandbox");

export const SandboxProvider = Provider;
export const useSandboxState = useFeatureState;
