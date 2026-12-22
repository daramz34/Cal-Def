import { useState } from "react";
import api from "../api/client.js";
import { getErrorMessage } from "../lib/utils.js";

export default function MealList({ meals = [], title = "Today's meals", onChanged }) {
  const [error, setError] = useState("");

  async function remove(id) {
    setError("");
    try {
      await api.delete(`/meals/${id}`);
      onChanged();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <section className="card">
      <h2>{title}</h2>
      {meals.length === 0 && (
        <p className="muted empty">Nothing logged yet. Add what you ate above.</p>
      )}
      {meals.map((meal) => (
        <div className="meal" key={meal.id}>
          <span className="meal-name">{meal.name}</span>
          <b>{meal.calories} kcal</b>
          <button
            className="icon-btn"
            onClick={() => remove(meal.id)}
            aria-label={`Remove ${meal.name}`}
          >
            Remove
          </button>
        </div>
      ))}
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  );
}
