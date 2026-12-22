import { useEffect, useState } from "react";
import api from "../api/client.js";
import StatCard from "../components/StatCard.jsx";
import { getErrorMessage } from "../lib/utils.js";

export default function AdminFeedback() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/feedback")
      .then((res) => setItems(res.data))
      .catch((err) =>
        setError(
          err.response?.status === 403
            ? "This page is only for the app owner."
            : getErrorMessage(err)
        )
      );
  }, []);

  const average = items?.length
    ? (items.reduce((sum, f) => sum + f.rating, 0) / items.length).toFixed(1)
    : "-";

  return (
    <div className="page narrow">
      <header className="page-head">
        <h1>Feedback</h1>
      </header>

      {error && <p className="error" role="alert">{error}</p>}
      {!items && !error && <p className="muted">Loading...</p>}

      {items && (
        <>
          <div className="stats">
            <StatCard label="Responses" value={items.length} />
            <StatCard label="Average rating" value={average} tone="accent" />
          </div>

          <section className="card">
            {items.length === 0 && <p className="muted">No feedback yet.</p>}
            {items.map((f) => (
              <div className="fb-item" key={f.id}>
                <div className="fb-item-head">
                  <b>{f.rating} / 5</b>
                  <span className="muted">
                    {new Date(f.created_at).toLocaleString()} · {f.page || "unknown page"} · user {f.user_id ?? "deleted"}
                  </span>
                </div>
                {f.message ? <p>{f.message}</p> : <p className="muted">No message.</p>}
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  );
}