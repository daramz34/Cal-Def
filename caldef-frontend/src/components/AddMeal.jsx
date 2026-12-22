import { useState } from "react";
import api from "../api/client.js";
import { getErrorMessage } from "../lib/utils.js";
import { trackFeature } from "../lib/usage.js";

function ManualForm({ day, onAdded }) {
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/meals", {
        name: name.trim(),
        calories: Math.round(Number(calories)),
        date: day,
      });
      setName("");
      setCalories("");
      trackFeature("meal_logged");
      onAdded();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="inline-form" onSubmit={handleSubmit}>
      <label className="field grow">
        <span>Meal name</span>
        <input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="field small">
        <span>Calories</span>
        <input type="number" required min="1" max="10000" value={calories} onChange={(e) => setCalories(e.target.value)} />
      </label>
      <button className="btn btn-accent" disabled={busy}>{busy ? "Adding..." : "Add meal"}</button>
      {error && <p className="error full" role="alert">{error}</p>}
    </form>
  );
}

function AiForm({ day, onAdded }) {
  const [description, setDescription] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function estimate(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api.post("/ai/estimate-meal", { description: description.trim() });
      setResult(res.data);
      trackFeature("ai_estimate");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function updateCalories(index, value) {
    setResult({
      ...result,
      items: result.items.map((item, i) => (i === index ? { ...item, calories: value } : item)),
    });
  }

  function removeItem(index) {
    setResult({ ...result, items: result.items.filter((_, i) => i !== index) });
  }

  const total = result ? result.items.reduce((sum, item) => sum + (Number(item.calories) || 0), 0) : 0;

  async function save() {
    setError("");
    const items = result.items.filter((item) => Number(item.calories) > 0);
    if (items.length === 0) {
      setError("Add at least one item with calories above 0.");
      return;
    }
    setBusy(true);
    try {
      await Promise.all(
        items.map((item) =>
          api.post("/meals", {
            name: item.name.slice(0, 100),
            calories: Math.round(Number(item.calories)),
            date: day,
          })
        )
      );
      setResult(null);
      setDescription("");
      trackFeature("meal_logged");
      onAdded();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ai-form">
      <form onSubmit={estimate} className="stack">
        <label className="field">
          <span>What did you eat?</span>
          <textarea
            rows={2}
            required
            minLength={3}
            maxLength={500}
            placeholder="2 eggs, 2 slices of bread and a cup of tea with milk"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <div>
          <button className="btn btn-accent" disabled={busy}>
            {busy && !result ? "Estimating..." : "Estimate calories"}
          </button>
        </div>
      </form>

      {result && (
        <div className="estimate">
          {result.items.map((item, i) => (
            <div className="est-row" key={`${item.name}-${i}`}>
              <div>
                <div>{item.name}</div>
                <div className="muted">{item.portion}</div>
              </div>
              <label className="field">
                <span className="sr-only">Calories for {item.name}</span>
                <input type="number" min="0" max="5000" value={item.calories} onChange={(e) => updateCalories(i, e.target.value)} />
              </label>
              <button type="button" className="icon-btn" onClick={() => removeItem(i)} aria-label={`Remove ${item.name}`}>
                Remove
              </button>
            </div>
          ))}
          <div className="est-total">
            <b>Total: {Math.round(total)} kcal</b>
            <button className="btn" onClick={save} disabled={busy}>
              {busy ? "Saving..." : "Add to this day"}
            </button>
          </div>
          {result.note && <p className="muted">{result.note} Edit any number that looks off.</p>}
        </div>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}

export default function AddMeal({ day, onAdded }) {
  const [mode, setMode] = useState("ai");

  return (
    <section className="card">
      <div className="card-head">
        <h2>Add a meal</h2>
        <div className="tabs" role="tablist" aria-label="How to add a meal">
          <button role="tab" aria-selected={mode === "ai"} className="tab" onClick={() => setMode("ai")}>
            Describe it
          </button>
          <button role="tab" aria-selected={mode === "manual"} className="tab" onClick={() => setMode("manual")}>
            Enter calories
          </button>
        </div>
      </div>
      {mode === "ai" ? (
        <AiForm day={day} onAdded={onAdded} />
      ) : (
        <ManualForm day={day} onAdded={onAdded} />
      )}
    </section>
  );
}