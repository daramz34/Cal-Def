import { useState } from "react";
import api from "../api/client.js";
import { getErrorMessage } from "../lib/utils.js";

export default function WorkoutList({ workouts = [], title = "Workouts", action = null, onChanged }) {
  const [error, setError] = useState("");

  async function remove(id) {
    setError("");
    try {
      await api.delete(`/exercise/log/${id}`);
      onChanged();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  const total = workouts.reduce((sum, w) => sum + w.calories, 0);

  return (
    <section className="card">
      <div className="card-head">
        <h2>{title}</h2>
        {action}
      </div>
      {workouts.length === 0 && <p className="muted empty">No workouts logged yet.</p>}
      {workouts.map((w) => (
        <div className="meal" key={w.id}>
          <span className="meal-name">
            {w.label} <span className="muted">· {w.minutes} min</span>
          </span>
          <b>{w.calories} kcal</b>
          <button
            className="icon-btn"
            onClick={() => remove(w.id)}
            aria-label={`Remove ${w.label}, ${w.minutes} minutes`}
          >
            Remove
          </button>
        </div>
      ))}
      {workouts.length > 0 && <p className="muted">Total burned: {total} kcal (estimates)</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  );
}