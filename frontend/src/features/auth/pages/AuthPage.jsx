import Icon from "../../../shared/components/Icon.jsx";
import SignInButton from "../components/SignInButton.jsx";

export default function AuthPage({ authFeature, onNavigateHome }) {
  return (
    <main className="auth-page">
      <div className="auth-layout">
        <aside className="auth-showcase">
          <button className="auth-back-link" type="button" onClick={onNavigateHome}>
            <Icon name="arrowLeft" size={15} />
            <span>Back to meld.</span>
          </button>

          <div className="auth-showcase-copy">
            <a className="brand" href="/" onClick={(event) => { event.preventDefault(); onNavigateHome(); }}>
              <span className="brand-mark"><Icon name="spark" size={19} /></span>
              meld<span className="brand-period">.</span>
            </a>

            <div className="welcome-kicker auth-kicker">
              <span className="kicker-line" />
              ONE-CLICK ACCESS
            </div>

            <h1>
              Enter your <span>creative</span> studio.
            </h1>

            <p className="auth-lead">
              Sign in with Google to spin up isolated Vite + React sandboxes, build with an AI copilot, and preview every change live.
            </p>
          </div>

          <div className="auth-highlights">
            <div className="auth-highlight-item">
              <span className="auth-highlight-icon"><Icon name="zap" size={15} /></span>
              <div>
                <strong>Instant Vite + React sandboxes</strong>
                <small>Isolated Node.js 22 runtime per project</small>
              </div>
            </div>
            <div className="auth-highlight-item">
              <span className="auth-highlight-icon"><Icon name="terminal" size={15} /></span>
              <div>
                <strong>Live preview, code &amp; bash terminal</strong>
                <small>Watch AI edits hot-reload in real time</small>
              </div>
            </div>
            <div className="auth-highlight-item">
              <span className="auth-highlight-icon"><Icon name="shield" size={15} /></span>
              <div>
                <strong>Private workspace sessions</strong>
                <small>Protected per-user project storage</small>
              </div>
            </div>
          </div>
        </aside>

        <section className="auth-card-column" aria-label="Authentication">
          <div className="auth-card">
            <div className="auth-card-header">
              <h2>Continue to Meld</h2>
              <p>Sign in or create your workspace automatically using your Google account.</p>
            </div>

            <SignInButton
              primary
              label="Continue with Google"
              onClick={() => authFeature.signIn("/projects")}
            />

            <div className="auth-google-note">
              <Icon name="shield" size={14} />
              <span>
                New to Meld? Your account and private workspace are created automatically on your first Google sign-in.
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
