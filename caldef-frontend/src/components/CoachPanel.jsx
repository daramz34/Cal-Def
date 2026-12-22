import { useEffect, useRef, useState } from "react";
import api from "../api/client.js";
import { getErrorMessage } from "../lib/utils.js";
import { trackFeature } from "../lib/usage.js";

const SUGGESTIONS = [
  "How many calories should I eat today?",
  "Is it okay to go over my target once?",
  "What's a good snack under 150 calories?",
];

const GREETING = {
  role: "coach",
  text: "Hi! Ask me about calories, your deficit, or what to eat. I can see your target and what you've logged today.",
};

export default function CoachPanel() {
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, busy]);

  async function send(text) {
    const message = text.trim();
    if (message.length < 2 || busy) return;
    setMessages((prev) => [...prev, { role: "me", text: message }]);
    setInput("");
    setBusy(true);
    try {
      const res = await api.post("/ai/chat", { message });
      setMessages((prev) => [...prev, { role: "coach", text: res.data.reply }]);
      trackFeature("coach");
    } catch (err) {
      setMessages((prev) => [...prev, { role: "coach", error: true, text: getErrorMessage(err) }]);
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    send(input);
  }

  return (
    <aside className="coach" aria-label="Ask your coach">
      <h2>Ask your coach</h2>
      <div className="coach-list" ref={listRef} aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role === "me" ? "me" : ""} ${m.error ? "err" : ""}`}>
            {m.text}
          </div>
        ))}
        {busy && <div className="bubble">Thinking...</div>}
        {messages.length === 1 && (
          <div className="chips">
            {SUGGESTIONS.map((s) => (
              <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
            ))}
          </div>
        )}
      </div>
      <form className="coach-form" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="coach-input">Ask a question</label>
        <input id="coach-input" maxLength={500} placeholder="Ask a question" value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="btn btn-accent" disabled={busy}>Send</button>
      </form>
    </aside>
  );
}
