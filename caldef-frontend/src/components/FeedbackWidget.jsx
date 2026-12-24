import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../api/client.js";
import { getErrorMessage } from "../lib/utils.js";
import {
  addActiveSeconds,
  markFeedbackSent,
  openFeedback,
  shouldAskForFeedback,
  snoozeFeedback,
} from "../lib/usage.js";

const TICK_SECONDS = 15;

export default function FeedbackWidget() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  // Count time only while the tab is visible
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") addActiveSeconds(TICK_SECONDS);
    }, TICK_SECONDS * 1000);
    return () => clearInterval(id);
  }, []);

  // Show the banner when usage says it's time
  useEffect(() => {
    const check = () => setNudge(shouldAskForFeedback());
    check();
    window.addEventListener("caldef-usage", check);
    return () => window.removeEventListener("caldef-usage", check);
  }, []);

  // Open the form from anywhere (the banner, the Profile page)
  useEffect(() => {
    const handle = () => {
      setSent(false);
      setRating(0);
      setMessage("");
      setError("");
      setOpen(true);
    };
    window.addEventListener("caldef-open-feedback", handle);
    return () => window.removeEventListener("caldef-open-feedback", handle);
  }, []);

  // Escape closes the form
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (rating === 0) {
      setError("Pick a rating from 1 to 5.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await api.post("/feedback", {
        rating,
        message: message.trim() || null,
        page: location.pathname,
      });
      markFeedbackSent();
      setSent(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {nudge && !open && (
        <div className="fb-banner" role="status">
          <p>Enjoying Cal Def? Your feedback helps make it better.</p>
          <div className="fb-actions">
            <button className="btn btn-accent" onClick={openFeedback}>Give feedback</button>
            <button className="btn btn-ghost" onClick={snoozeFeedback}>Not now</button>
          </div>
        </div>
      )}

      {open && (
        <div
          className="fb-overlay"
          onClick={() => {
            if (!message) setOpen(false);
          }}
        >
          <div
            className="fb-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Send feedback"
            onClick={(e) => e.stopPropagation()}
          >
            {sent ? (
              <>
                <p><b>Thank you!</b> Your feedback was sent.</p>
                <button className="btn" onClick={() => setOpen(false)}>Close</button>
              </>
            ) : (
              <form className="stack" onSubmit={handleSubmit}>
                <fieldset className="fb-rating">
                  <legend>How is Cal Def working for you? (1 is poor, 5 is great)</legend>
                  <div className="fb-scale">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        type="button"
                        key={n}
                        className="fb-star"
                        aria-pressed={rating === n}
                        aria-label={`${n} out of 5`}
                        onClick={() => setRating(n)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label className="field">
                  <span>Anything we should know? (optional)</span>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    placeholder="What's working, what's confusing, what's missing?"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </label>
                <p className="muted">Your feedback is saved with your account.</p>
                {error && <p className="error" role="alert">{error}</p>}
                <div className="fb-actions">
                  <button className="btn btn-accent" disabled={busy}>{busy ? "Sending..." : "Send"}</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}