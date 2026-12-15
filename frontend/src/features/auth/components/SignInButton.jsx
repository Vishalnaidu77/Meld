import Icon from "../../../shared/components/Icon.jsx";

export default function SignInButton({ onClick, primary = false }) {
  return primary ? (
    <button className="start-button" onClick={onClick}>
      <span>Continue with Google</span><Icon name="arrow" size={17} />
    </button>
  ) : (
    <button className="sign-in-link" onClick={onClick}>
      Sign in <Icon name="external" size={14} />
    </button>
  );
}
