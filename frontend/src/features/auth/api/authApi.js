const POST_AUTH_REDIRECT_KEY = "meld_post_auth_redirect";

export function consumePostAuthRedirect() {
  try {
    const target = window.sessionStorage.getItem(POST_AUTH_REDIRECT_KEY);
    if (target) window.sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY);
    return target || "";
  } catch {
    return "";
  }
}

export function redirectToGoogleSignIn(redirectPath = "/projects") {
  try {
    window.sessionStorage.setItem(POST_AUTH_REDIRECT_KEY, redirectPath);
  } catch {
    // Ignore storage unavailability in restricted browser contexts.
  }
  window.location.assign("/api/auth/google");
}
