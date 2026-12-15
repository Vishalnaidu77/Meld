import { createFeatureState } from "../../shared/state/createFeatureState.jsx";

const { Provider, useFeatureState } = createFeatureState({ authRequired: false }, "Auth");

export const AuthProvider = Provider;
export const useAuthState = useFeatureState;
