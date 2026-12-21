import { useCallback } from "react";
import { redirectToGoogleSignIn } from "../api/authApi.js";
import { useAuthState } from "../authState.js";

export default function useAuth() {
  const { state, dispatch } = useAuthState();

  const requireAuth = useCallback(() => {
    dispatch({
      type: "merge",
      value: { authenticated: false, authRequired: true, authChecked: true },
    });
  }, [dispatch]);

  const clearAuthRequirement = useCallback(() => {
    dispatch({
      type: "merge",
      value: { authenticated: true, authRequired: false, authChecked: true },
    });
  }, [dispatch]);

  return {
    authRequired: state.authRequired,
    authChecked: state.authChecked,
    isAuthenticated: state.authenticated,
    requireAuth,
    clearAuthRequirement,
    signIn: redirectToGoogleSignIn,
  };
}
