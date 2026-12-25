import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client.js";
import WorkoutList from "../components/WorkoutList.jsx";
import { dayLabel, getErrorMessage, titleCase, toISODate } from "../lib/utils.js";
import { trackFeature } from "../lib/usage.js";

const PRESETS = [100, 200, 300, 500];

export default function Exercise() {
  const navigate = useNavigate();

  // Log a workout
  const [activities, setActivities] = useState([]);
  const [activity, setActivity] = useState("");
  const [minutes, setMinutes] = useState("");
  const [day, setDay] = useState(toISODate());
  const [workouts, setWorkouts] = useState([]);
  const [logged, setLogged] = useState(null);
  const [logError, setLogError] = useState("");
  const [logBusy, setLogBusy] = useState(false);

  // Burn calculator
  const [calories, setCalories] = useState(300);
  const [result, setResult] = useState(null);
  const [calcError, setCalcError] = useState("");
  const [calcBusy, setCalcBusy] = useState(false);

  const loadWorkouts = useCallback(async (forDay) => {
    try {
      const res = await api.get("/exercise/log", { params: { day: forDay } });
      setWorkouts(res.data);
    } catch (err) {
      setLogError(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    api
      .get("/exercise/activities")
      .then((res) => {
        setActivities(res.data);
        setActivity((current) => current || res.data[0]?.key || "");
      })
      .catch((err) => setLogError(getErrorMessage(err)));
  }, []);

  useEffect(() => {
    loadWorkouts(day);
  }, [day, loadWorkouts]);

  async function handleLog(e) {
    e.preventDefault();
    setLogError("");
    setLogged(null);
    setLogBusy(true);
    try {
      const res = await api.post("/exercise/log", {
        activity,
        minutes: Math.round(Number(minutes)),
        date: day,
      });
      setLogged(res.data);
      setMinutes("");
      trackFeature("exercise");
      await loadWorkouts(day);
    } catch (err) {
      if (err.response?.status === 404) navigate("/onboarding", { replace: true });
      else setLogError(getErrorMessage(err));
    } finally {
      setLogBusy(false);
    }
  }

  const runCalc = useCallback(
    async (value) => {
      setCalcError("");
      setCalcBusy(true);
      try {
        const res = await api.get("/exercise/burn", { params: { calories: value } });
        setResult(res.data);
      } catch (err) {
        if (err.response?.status === 404) navigate("/onboarding", { replace: true });
        else setCalcError(getErrorMessage(err));
      } finally {
        setCalcBusy(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    runCalc(300);
  }, [runCalc]);

  function handleCalc(e) {
    e.preventDefault();
    runCalc(Number(calories));
  }

  function pick(value) {
    setCalories(value);
    runCalc(value);
  }

  const rows = result ? Object.entries(result.minutes).sort((a, b) => a[1] - b[1]) : [];
  const workoutsTitle = day === toISODate() ? "Today's workouts" : `Workouts on ${dayLabel(day)}`;

  return (
    <div className="page narrow">
      <header className="page-head">
        <h1>Exercise</h1>
      </header>

      <section className="card stack">
        <h2>Log a workout</h2>
        <form className="stack" onSubmit={handleLog}>
          <label className="field">
            <span>Activity</span>
            <select required value={activity} onChange={(e) => setActivity(e.target.value)}>
              {activities.map((a) => (
                <option key={a.key} value={a.key}>{a.label}</option>
              ))}
            </select>
          </label>
          <div className="inline-form">
            <label className="field small">
              <span>Minutes</span>
              <input type="number" min="1" max="600" required value={minutes} onChange={(e) => setMinutes(e.target.value)} />
            </label>
            <label className="field small">
              <span>Date</span>
              <input type="date" required max={toISODate()} value={day} onChange={(e) => setDay(e.target.value)} />
            </label>
            <button className="btn btn-accent" disabled={logBusy || !activity}>
              {logBusy ? "Saving..." : "Log workout"}
            </button>
          </div>
        </form>
        {logged && (
          <p className="muted" role="status">
            Logged {logged.label}, {logged.minutes} min: about {logged.calories} kcal burned.
          </p>
        )}
        <p className="muted">Estimates are based on your weight and average effort for each activity.</p>
        {logError && <p className="error" role="alert">{logError}</p>}
      </section>

      <WorkoutList
        workouts={workouts}
        title={workoutsTitle}
        onChanged={() => loadWorkouts(day)}
      />

      <section className="card stack">
        <h2>How long to burn it off?</h2>
        <form className="inline-form" onSubmit={handleCalc}>
          <label className="field small">
            <span>Calories to burn</span>
            <input type="number" min="1" max="5000" required value={calories} onChange={(e) => setCalories(e.target.value)} />
          </label>
          <button className="btn btn-accent" disabled={calcBusy}>{calcBusy ? "Working..." : "Show times"}</button>
        </form>
        <div className="presets">
          {PRESETS.map((p) => (
            <button key={p} type="button" className="btn btn-ghost" onClick={() => pick(p)}>
              {p} kcal
            </button>
          ))}
        </div>
        {calcError && <p className="error" role="alert">{calcError}</p>}
        {result && (
          <>
            <h2>To burn {result.calories_to_burn} kcal</h2>
            {rows.map(([name, mins]) => (
              <div className="activity" key={name}>
                <span>{titleCase(name)}</span>
                <b>{mins} min</b>
              </div>
            ))}
            <p className="muted">
              Based on your weight of {result.weight_kg} kg. These are estimates, so treat them as a guide.
            </p>
          </>
        )}
      </section>
    </div>
  );
}