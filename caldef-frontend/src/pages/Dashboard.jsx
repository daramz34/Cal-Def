import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client.js";
import AddMeal from "../components/AddMeal.jsx";
import CoachPanel from "../components/CoachPanel.jsx";
import MealList from "../components/MealList.jsx";
import StatCard from "../components/StatCard.jsx";
import { formatNumber, getErrorMessage } from "../lib/utils.js";

export default function Dashboard() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await api.get("/meals/summary");
      setSummary(res.data);
      setError("");
    } catch (err) {
      if (err.response?.status === 404) {
        navigate("/onboarding", { replace: true });
      } else {
        setError(getErrorMessage(err));
      }
    }
  }, [navigate]);

  useEffect(() => {
    load();
  }, [load]);

  if (!summary) {
    return (
      <div className="page">
        {error ? (
          <>
            <p className="error" role="alert">{error}</p>
            <div><button className="btn" onClick={load}>Try again</button></div>
          </>
        ) : (
          <p className="muted">Loading your day...</p>
        )}
      </div>
    );
  }

  const over = summary.remaining < 0;
  const percent = Math.min(100, Math.round((summary.calories_eaten / summary.daily_target) * 100));
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="dash">
      <div className="page">
        <header className="page-head">
          <h1>Today</h1>
          <span className="muted">{today}</span>
        </header>

        <div className="stats">
          <StatCard label="Target" value={formatNumber(summary.daily_target)} />
          <StatCard label="Eaten" value={formatNumber(summary.calories_eaten)} />
          <StatCard
            label={over ? "Over by" : "Remaining"}
            value={formatNumber(Math.abs(summary.remaining))}
            tone={over ? "over" : "accent"}
          />
        </div>

        <div
          className={`progress ${over ? "over" : ""}`}
          role="progressbar"
          aria-label="Share of your daily target eaten"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div style={{ width: `${percent}%` }} />
        </div>

        {error && <p className="error" role="alert">{error}</p>}
        <AddMeal onAdded={load} />
        <MealList meals={summary.meals} onChanged={load} />
      </div>
      <CoachPanel />
    </div>
  );
}
