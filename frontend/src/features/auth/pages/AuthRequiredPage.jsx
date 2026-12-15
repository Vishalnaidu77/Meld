import SignInButton from "../components/SignInButton.jsx";
import Icon from "../../../shared/components/Icon.jsx";

export default function AuthRequiredPage({ signIn, error }) {
  return (
    <div className="auth-project-card">
      <div className="auth-project-icon"><Icon name="spark" size={20} /></div>
      <h2>Sign in to see your projects</h2>
      <p>Your projects are private. Sign in with Google to open or create one.</p>
      <SignInButton primary onClick={signIn} />
      {error && <p className="error-note" role="alert">{error}</p>}
    </div>
  );
}
