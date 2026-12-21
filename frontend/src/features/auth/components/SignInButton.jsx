import Icon from "../../../shared/components/Icon.jsx";

function GoogleGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M21.8 12.23c0-.72-.06-1.41-.18-2.08H12v3.94h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.5Z" />
      <path fill="#34A853" d="M12 22c2.76 0 5.07-.91 6.76-2.47l-3.3-2.56c-.91.61-2.08.98-3.46.98-2.66 0-4.91-1.8-5.72-4.22H2.87v2.64A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.28 13.73a6 6 0 0 1 0-3.46V7.63H2.87a10 10 0 0 0 0 8.74l3.41-2.64Z" />
      <path fill="#EA4335" d="M12 6.05c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.06 2.99 14.76 2 12 2a10 10 0 0 0-9.13 5.63l3.41 2.64c.81-2.42 3.06-4.22 5.72-4.22Z" />
    </svg>
  );
}

export default function SignInButton({ onClick, primary = false, label = "Continue with Google", disabled = false }) {
  return primary ? (
    <button className="google-auth-button" type="button" onClick={onClick} disabled={disabled}>
      <GoogleGlyph />
      <span>{label}</span>
    </button>
  ) : (
    <button className="sign-in-link" type="button" onClick={onClick} disabled={disabled}>
      Sign in <Icon name="external" size={14} />
    </button>
  );
}
