import { useEffect, useRef, useState } from "react";
import api from "../api/client.js";
import { getErrorMessage, toISODate } from "../lib/utils.js";
import { trackFeature } from "../lib/usage.js";

const SUGGESTIONS = [
  "How many calories should I eat today?",
  "Is it okay to go over my target once?",
  "What's a good snack under 150 calories?",
];

const GREETING = {
  role: "coach",
  text: "Hi! Ask me about calories, your deficit, or what to eat. I can see your target, what you've logged today and your workouts.",
};

export default function CoachPanel() {
  const [messages, setMessages] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef(null);

  // Load the saved conversation
  useEffect(() => {
    let cancelled = false;
    api
      .get("/ai/chat/history")
      .then((res) => {
        if (cancelled) return;
        setMessages(
          res.data.map((m) => ({ role: m.role === "user" ? "me" : "coach", text: m.text }))
        );
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, busy, loaded]);

  async function send(text) {
    const message = text.trim();
    if (message.length < 2 || busy || !loaded) return;
    setMessages((prev) => [...prev, { role: "me", text: message }]);
    setInput("");
    setBusy(true);
    try {
      const res = await api.post("/ai/chat", { message, day: toISODate() });
      setMessages((prev) => [...prev, { role: "coach", text: res.data.reply }]);
      trackFeature("coach");
    } catch (err) {
      setMessages((prev) => [...prev, { role: "coach", error: true, text: getErrorMessage(err) }]);
    } finally {
      setBusy(false);
    }
  }

  async function clearChat() {
    if (!window.confirm("Clear this conversation?")) return;
    try {
      await api.delete("/ai/chat/history");
      setMessages([]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "coach", error: true, text: getErrorMessage(err) }]);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    send(input);
  }

  const shown = [GREETING, ...messages];

  return (
    <aside className="coach" aria-label="Ask your coach">
      <div className="coach-head">
        <h2>Ask your coach</h2>
        {messages.length > 0 && (
          <button className="btn btn-ghost" onClick={clearChat}>Clear</button>
        )}
      </div>
      <div className="coach-list" ref={listRef} aria-live="polite">
        {!loaded && <div className="bubble">Loading your chat...</div>}
        {loaded &&
          shown.map((m, i) => (
            <div key={i} className={`bubble ${m.role === "me" ? "me" : ""} ${m.error ? "err" : ""}`}>
              {m.text}
            </div>
          ))}
        {busy && <div className="bubble">Thinking...</div>}
        {loaded && messages.length === 0 && (
          <div className="chips">
            {SUGGESTIONS.map((s) => (
              <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
            ))}
          </div>
        )}
      </div>
      <form className="coach-form" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="coach-input">Ask a question</label>
        <input
          id="coach-input"
          maxLength={500}
          placeholder="Ask a question"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="btn btn-accent" disabled={busy || !loaded}>Send</button>
      </form>
    </aside>
  );
}