import { createFeatureState } from "../../shared/state/createFeatureState.jsx";

const initialState = {
  authenticated: false,
  authRequired: false,
  authChecked: false,
};

const { Provider, useFeatureState } = createFeatureState(initialState, "Auth");

export const AuthProvider = Provider;
export const useAuthState = useFeatureState;
