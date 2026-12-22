import { useCallback, useEffect, useState } from "react";
import api from "../api/client.js";
import StatCard from "../components/StatCard.jsx";
import WeightChart from "../components/WeightChart.jsx";
import { formatDay, getErrorMessage, toISODate } from "../lib/utils.js";
import { trackFeature } from "../lib/usage.js";

export default function Weight() {
  const [entries, setEntries] = useState([]); // oldest first
  const [loaded, setLoaded] = useState(false);
  const [weight, setWeight] = useState("");
  const [day, setDay] = useState(toISODate());
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/weights");
      setEntries(res.data);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaved(false);
    setBusy(true);
    try {
      await api.post("/weights", { weight_kg: Number(weight), date: day });
      trackFeature("weight");
      setWeight("");
      setSaved(true);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    setError("");
    try {
      await api.delete(`/weights/${id}`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  const first = entries[0];
  const last = entries[entries.length - 1];
  const change = first && last ? Math.round((last.weight_kg - first.weight_kg) * 10) / 10 : 0;
  const changeText = first ? `${change > 0 ? "+" : ""}${change.toFixed(1)} kg` : "-";

  return (
    <div className="page narrow">
      <header className="page-head">
        <h1>Weight</h1>
      </header>

      <div className="stats">
        <StatCard label="Starting weight" value={first ? `${first.weight_kg.toFixed(1)} kg` : "-"} />
        <StatCard label="Current weight" value={last ? `${last.weight_kg.toFixed(1)} kg` : "-"} />
        <StatCard label="Change" value={changeText} tone={change < 0 ? "accent" : ""} />
      </div>

      <section className="card stack">
        <h2>Log your weight</h2>
        <form className="inline-form" onSubmit={handleSubmit}>
          <label className="field small">
            <span>Weight (kg)</span>
            <input type="number" step="0.1" min="20" max="500" required value={weight} onChange={(e) => setWeight(e.target.value)} />
          </label>
          <label className="field small">
            <span>Date</span>
            <input type="date" required max={toISODate()} value={day} onChange={(e) => setDay(e.target.value)} />
          </label>
          <button className="btn btn-accent" disabled={busy}>{busy ? "Saving..." : "Save weight"}</button>
        </form>
        <p className="muted">
          One entry per day. Logging a day again replaces it. Your newest weight is also used for your daily calorie target.
        </p>
        {saved && <p className="muted" role="status">Saved.</p>}
        {error && <p className="error" role="alert">{error}</p>}
      </section>

      <section className="card">
        <h2>Progress</h2>
        {loaded ? <WeightChart entries={entries} /> : <p className="muted">Loading...</p>}
      </section>

      <section className="card">
        <h2>History</h2>
        {loaded && entries.length === 0 && (
          <p className="muted">No weights yet. Add your first one above.</p>
        )}
        {[...entries].reverse().map((entry) => (
          <div className="meal" key={entry.id}>
            <span className="meal-name">{formatDay(entry.date)}</span>
            <b>{entry.weight_kg.toFixed(1)} kg</b>
            <button
              className="icon-btn"
              onClick={() => remove(entry.id)}
              aria-label={`Remove weight from ${formatDay(entry.date)}`}
            >
              Remove
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}