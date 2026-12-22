import { useState } from "react";
import api from "../api/client.js";
import { getErrorMessage } from "../lib/utils.js";

const ACTIVITY = [
  { value: "sedentary", label: "Sedentary: little or no exercise" },
  { value: "light", label: "Light: exercise 1 to 3 days a week" },
  { value: "moderate", label: "Moderate: exercise 3 to 5 days a week" },
  { value: "very_active", label: "Very active: hard exercise 6 to 7 days a week" },
];

export default function ProfileForm({ initial, submitLabel, onSaved }) {
  const [form, setForm] = useState({
    weight_kg: initial?.weight_kg ?? "",
    height_cm: initial?.height_cm ?? "",
    age: initial?.age ?? "",
    sex: initial?.sex ?? "male",
    activity_level: initial?.activity_level ?? "moderate",
    deficit: initial?.deficit ?? 500,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api.put("/profile", {
        weight_kg: Number(form.weight_kg),
        height_cm: Number(form.height_cm),
        age: Number(form.age),
        sex: form.sex,
        activity_level: form.activity_level,
        deficit: Number(form.deficit),
      });
      onSaved(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <label className="field">
        <span>Weight (kg)</span>
        <input type="number" step="0.1" min="1" max="500" required value={form.weight_kg} onChange={set("weight_kg")} />
      </label>
      <label className="field">
        <span>Height (cm)</span>
        <input type="number" step="0.1" min="1" max="300" required value={form.height_cm} onChange={set("height_cm")} />
      </label>
      <label className="field">
        <span>Age (18 or older)</span>
        <input type="number" min="18" max="100" required value={form.age} onChange={set("age")} />
      </label>
      <label className="field">
        <span>Sex</span>
        <select value={form.sex} onChange={set("sex")}>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
      </label>
      <label className="field full">
        <span>Activity level</span>
        <select value={form.activity_level} onChange={set("activity_level")}>
          {ACTIVITY.map((a) => (
            <option key={a.value} value={a.value}>{a.label}</option>
          ))}
        </select>
      </label>
      <label className="field full">
        <span>Daily calorie deficit</span>
        <input type="number" min="0" max="1000" step="50" required value={form.deficit} onChange={set("deficit")} />
        <small className="muted">
          500 is a steady pace, about 0.5 kg a week. Your daily target never drops below 1,500 kcal for men or 1,200 kcal for women.
        </small>
      </label>
      {error && <p className="error full" role="alert">{error}</p>}
      <div className="full">
        <button className="btn btn-accent" disabled={busy}>{busy ? "Saving..." : submitLabel}</button>
      </div>
    </form>
  );
}
