import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client.js";
import AddMeal from "../components/AddMeal.jsx";
import CoachPanel from "../components/CoachPanel.jsx";
import MealList from "../components/MealList.jsx";
import StatCard from "../components/StatCard.jsx";
import {
  dayLabel,
  formatDay,
  formatNumber,
  getErrorMessage,
  shiftDay,
  toISODate,
} from "../lib/utils.js";

export default function Dashboard() {
  const navigate = useNavigate();
  const today = toISODate();
  const [day, setDay] = useState(today);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const dayRef = useRef(day);

  // Remember the newest picked day, so a slow old response can't overwrite it
  useEffect(() => {
    dayRef.current = day;
  }, [day]);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/meals/summary", { params: { day } });
      if (!Array.isArray(res.data?.meals)) {
        setError(
          "The server sent an unexpected response. Check that VITE_API_URL in .env points to the backend, then restart npm run dev."
        );
        return;
      }
      if (res.data.date !== dayRef.current) return;
      setSummary(res.data);
      setError("");
    } catch (err) {
      if (err.response?.status === 404) {
        navigate("/onboarding", { replace: true });
      } else {
        setError(getErrorMessage(err));
      }
    }
  }, [navigate, day]);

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

  const isToday = day === today;
  const label = dayLabel(day);
  const mealsTitle =
    label === "Today" ? "Today's meals" : label === "Yesterday" ? "Yesterday's meals" : `Meals on ${label}`;
  const over = summary.remaining < 0;
  const percent = Math.min(100, Math.round((summary.calories_eaten / summary.daily_target) * 100));

  return (
    <div className="dash">
      <div className="page">
        <header className="page-head">
          <div>
            <h1>{label}</h1>
            <span className="muted">{formatDay(day)}</span>
          </div>
          <div className="day-nav">
            <button className="btn btn-ghost" onClick={() => setDay(shiftDay(day, -1))}>
              Previous
            </button>
            <button className="btn btn-ghost" onClick={() => setDay(shiftDay(day, 1))} disabled={isToday}>
              Next
            </button>
            {!isToday && (
              <button className="btn btn-accent" onClick={() => setDay(today)}>
                Today
              </button>
            )}
          </div>
        </header>

          <div className="stats stats-hero">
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
        <AddMeal day={day} onAdded={load} />
        <MealList meals={summary.meals} title={mealsTitle} onChanged={load} />
      </div>
      <CoachPanel />
    </div>
  );
}