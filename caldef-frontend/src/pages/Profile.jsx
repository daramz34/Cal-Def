import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client.js";
import ProfileForm from "../components/ProfileForm.jsx";
import StatCard from "../components/StatCard.jsx";
import { formatNumber, getErrorMessage } from "../lib/utils.js";
import { openFeedback, openGuide, trackFeature } from "../lib/usage.js";

export default function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [target, setTarget] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [p, t] = await Promise.all([api.get("/profile"), api.get("/profile/target")]);
      setProfile(p.data);
      setTarget(t.data);
    } catch (err) {
      if (err.response?.status === 404) navigate("/onboarding", { replace: true });
      else setError(getErrorMessage(err));
    }
  }, [navigate]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSaved() {
    setSaved(true);
    trackFeature("profile");
    await load();
  }

  if (!profile) {
    return (
      <div className="page">
        {error ? <p className="error" role="alert">{error}</p> : <p className="muted">Loading...</p>}
      </div>
    );
  }

  return (
    <div className="page narrow">
      <header className="page-head">
        <h1>Profile</h1>
      </header>

      {target && (
        <div className="stats">
          <StatCard label="Resting burn (BMR)" value={formatNumber(target.bmr)} />
          <StatCard label="Daily burn (TDEE)" value={formatNumber(target.tdee)} />
          <StatCard label="Daily target" value={formatNumber(target.daily_target)} tone="accent" />
        </div>
      )}

      <section className="card stack">
        <h2>Your details</h2>
        <ProfileForm initial={profile} submitLabel="Save changes" onSaved={handleSaved} />
        {saved && <p className="muted" role="status">Saved. Your target is updated.</p>}
      </section>

      <section className="card stack">
        <h2>How Cal Def works</h2>
        <p className="muted">A one-minute guide to your target, logging meals and workouts, the coach and the weight chart.</p>
        <div>
          <button className="btn btn-ghost" onClick={openGuide}>Show the guide</button>
        </div>
      </section>

      <section className="card stack">
        <h2>Feedback</h2>
        <p className="muted">Tell us what's working, what's confusing and what's missing.</p>
        <div>
          <button className="btn btn-ghost" onClick={openFeedback}>Send feedback</button>
        </div>
      </section>
    </div>
  );
}