import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const SEEN_KEY = "caldef_guide_seen";

const STEPS = [
  {
    title: "Welcome to Cal Def",
    body: "Cal Def works out how many calories you should eat each day to lose weight steadily, then helps you stick to it. This quick guide takes about a minute.",
  },
  {
    title: "Your daily target",
    body: "Your target comes from your weight, height, age, sex and activity level, minus the deficit you chose. You'll see it as the Target card on your Dashboard. You can change your details any time in Profile.",
    to: "/profile",
    cta: "Open Profile",
  },
  {
    title: "Log what you eat",
    body: "On the Dashboard, type a meal in plain words, like \u201C2 eggs and a cup of tea\u201D, and tap Estimate calories. Check or edit the numbers, then add it. You can also enter calories yourself, and use Previous and Next to see or add other days.",
  },
  {
    title: "Log your workouts",
    body: "Open Exercise, pick an activity like push-ups or running, and enter the minutes. Cal Def estimates the calories you burned and adds them to your day, so your Remaining number goes up.",
    to: "/exercise",
    cta: "Open Exercise",
  },
  {
    title: "Ask your coach",
    body: "Ask anything about calories, your deficit or what to eat. The coach can see your target, meals and workouts, and it remembers your conversation. On phones it's the Coach tab at the bottom.",
    to: "/coach",
    cta: "Open Coach",
  },
  {
    title: "Track your weight",
    body: "Log your weight on the Weight page to see a progress chart. Your newest weight also updates your daily target automatically.",
    to: "/weight",
    cta: "Open Weight",
  },
  {
    title: "Good to know",
    body: "Calorie numbers are estimates, not exact values. Cal Def is for adults aged 18 and over and isn't medical advice. Your target never drops below 1,500 calories for men or 1,200 for women. You can reopen this guide any time from Profile, where you can also send feedback.",
  },
];

export default function GuideModal() {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const headingRef = useRef(null);

  // Show once, the first time someone lands on the dashboard
  useEffect(() => {
    if (location.pathname === "/dashboard" && !localStorage.getItem(SEEN_KEY)) {
      setStep(0);
      setOpen(true);
    }
  }, [location.pathname]);

  // Open from anywhere (the Profile page)
  useEffect(() => {
    const handle = () => {
      setStep(0);
      setOpen(true);
    };
    window.addEventListener("caldef-open-guide", handle);
    return () => window.removeEventListener("caldef-open-guide", handle);
  }, []);

  function close() {
    localStorage.setItem(SEEN_KEY, "1");
    setOpen(false);
  }

  function go(path) {
    close();
    navigate(path);
  }

  // Escape closes the guide
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        localStorage.setItem(SEEN_KEY, "1");
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Move focus to the heading on each step, for keyboard and screen reader users
  useEffect(() => {
    if (open) headingRef.current?.focus();
  }, [open, step]);

  if (!open) return null;

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div className="fb-overlay">
      <div
        className="fb-panel guide-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-title"
      >
        <p className="muted">Step {step + 1} of {STEPS.length}</p>
        <div className="guide-dots" aria-hidden="true">
          {STEPS.map((_, i) => (
            <span key={i} className={i === step ? "dot on" : "dot"} />
          ))}
        </div>
        <h2 id="guide-title" ref={headingRef} tabIndex={-1}>{current.title}</h2>
        <p>{current.body}</p>
        {current.to && (
          <div>
            <button className="btn btn-ghost" onClick={() => go(current.to)}>{current.cta}</button>
          </div>
        )}
        <div className="fb-actions guide-actions">
          {step > 0 && (
            <button className="btn btn-ghost" onClick={() => setStep(step - 1)}>Back</button>
          )}
          {isLast ? (
            <button className="btn btn-accent" onClick={close}>Done</button>
          ) : (
            <button className="btn btn-accent" onClick={() => setStep(step + 1)}>Next</button>
          )}
          {!isLast && (
            <button className="btn btn-ghost guide-skip" onClick={close}>Skip</button>
          )}
        </div>
      </div>
    </div>
  );
}