import { useNavigate } from "react-router-dom";
import ProfileForm from "../components/ProfileForm.jsx";

export default function Onboarding() {
  const navigate = useNavigate();

  return (
    <div className="auth-page">
      <div className="auth-card wide">
        <h1 className="brand">Set up your plan</h1>
        <p className="muted">
          We use these details to work out your daily calorie target. You can change them any time.
        </p>
        <ProfileForm submitLabel="Save and continue" onSaved={() => navigate("/")} />
      </div>
    </div>
  );
}
