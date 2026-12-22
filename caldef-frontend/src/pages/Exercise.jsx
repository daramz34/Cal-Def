import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client.js";
import { getErrorMessage, titleCase } from "../lib/utils.js";
import { trackFeature } from "../lib/usage.js";
const PRESETS = [100, 200, 300, 500];

export default function Exercise() {
  const navigate = useNavigate();
  const [calories, setCalories] = useState(300);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const run = useCallback(
    async (value) => {
      setError("");
      setBusy(true);
      try {
        const res = await api.get("/exercise/burn", { params: { calories: value } });
        setResult(res.data);
        trackFeature("exercise");
      } catch (err) {
        if (err.response?.status === 404) navigate("/onboarding", { replace: true });
        else setError(getErrorMessage(err));
      } finally {
        setBusy(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    run(300);
  }, [run]);

  function handleSubmit(e) {
    e.preventDefault();
    run(Number(calories));
  }

  function pick(value) {
    setCalories(value);
    run(value);
  }

  const rows = result ? Object.entries(result.minutes).sort((a, b) => a[1] - b[1]) : [];

  return (
    <div className="page narrow">
      <header className="page-head">
        <h1>Exercise</h1>
      </header>
      <section className="card stack">
        <h2>How long to burn it off?</h2>
        <form className="inline-form" onSubmit={handleSubmit}>
          <label className="field small">
            <span>Calories to burn</span>
            <input type="number" min="1" max="5000" required value={calories} onChange={(e) => setCalories(e.target.value)} />
          </label>
          <button className="btn btn-accent" disabled={busy}>{busy ? "Working..." : "Show times"}</button>
        </form>
        <div className="presets">
          {PRESETS.map((p) => (
            <button key={p} type="button" className="btn btn-ghost" onClick={() => pick(p)}>
              {p} kcal
            </button>
          ))}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </section>

      {result && (
        <section className="card">
          <h2>To burn {result.calories_to_burn} kcal</h2>
          {rows.map(([name, minutes]) => (
            <div className="activity" key={name}>
              <span>{titleCase(name)}</span>
              <b>{minutes} min</b>
            </div>
          ))}
          <p className="muted">
            Based on your weight of {result.weight_kg} kg. These are estimates, so treat them as a guide.
          </p>
        </section>
      )}
    </div>
  );
}
