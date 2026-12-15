import { useCallback } from "react";
import { redirectToGoogleSignIn } from "../api/authApi.js";
import { useAuthState } from "../authState.js";

export default function useAuth() {
  const { state, dispatch } = useAuthState();
  const requireAuth = useCallback(() => {
    dispatch({ type: "set", key: "authRequired", value: true });
  }, [dispatch]);
  const clearAuthRequirement = useCallback(() => {
    dispatch({ type: "set", key: "authRequired", value: false });
  }, [dispatch]);

  return {
    authRequired: state.authRequired,
    requireAuth,
    clearAuthRequirement,
    signIn: redirectToGoogleSignIn,
  };
}
