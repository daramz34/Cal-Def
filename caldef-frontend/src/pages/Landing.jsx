import { useEffect } from "react";
import { Link } from "react-router-dom";

const STEPS = [
  {
    title: "Tell us about you",
    text: "Enter your weight, height, age, sex and how active you are. Cal Def uses them to work out your daily calorie target.",
  },
  {
    title: "Log what you eat",
    text: "Type a meal in plain words, like \u201Ca plate of jollof rice with chicken\u201D, and get a calorie estimate you can edit. Or enter the calories yourself.",
  },
  {
    title: "Stay on track",
    text: "See how many calories you have left today. If you go over, check how long a walk, run or bike ride takes to burn it off.",
  },
];

const FEATURES = [
  {
    title: "A target built for your body",
    text: "Your daily calories come from your body and activity level, minus a deficit you choose. Most people start with 500 a day, which is about 0.5 kg a week.",
  },
  {
    title: "Calorie estimates from plain text",
    text: "Describe a meal the way you'd tell a friend. The AI splits it into items with portion sizes, and you can fix any number before saving.",
  },
  {
    title: "Exercise in minutes",
    text: "Pick a calorie amount and see how many minutes of walking, running, cycling, swimming or skipping it takes at your weight.",
  },
  {
    title: "A coach that knows your day",
    text: "Ask questions like \u201CIs it okay to go over my target once?\u201D. Answers use your target and what you've logged today.",
  },
];

export default function Landing() {
  useEffect(() => {
    // Wakes the free backend while the visitor reads the page
    const base = import.meta.env.VITE_API_URL;
    if (base) fetch(base.replace(/\/api\/v1\/?$/, "/"), { mode: "no-cors" }).catch(() => {});
  }, []);
  return (
    <div className="land">
      <div className="land-wrap">
        <header className="land-nav">
          <span className="brand">Cal Def</span>
          <div className="actions">
            <Link to="/login" className="btn btn-ghost">Log in</Link>
            <Link to="/signup" className="btn btn-accent">Get started</Link>
          </div>
        </header>

        <section className="hero">
          <div>
            <h1>Hit your calorie target without the guesswork.</h1>
            <p className="lead">
              Cal Def works out how many calories you should eat each day to lose weight steadily.
              Then it helps you log meals, burn off extra calories, and get answers to your questions.
            </p>
            <div className="actions">
              <Link to="/signup" className="btn btn-accent">Create an account</Link>
              <Link to="/login" className="btn btn-ghost">I already have one</Link>
            </div>
          </div>

          <div className="example" aria-label="Example of the daily dashboard">
            <span className="muted">Example day</span>
            <div>
              <div className="example-big">1,518</div>
              <div className="muted">calories left today</div>
            </div>
            <div className="progress" aria-hidden="true"><div style={{ width: "37%" }} /></div>
            <div className="example-row"><span>Eaten 900</span><span>Target 2,418</span></div>
            <div className="example-meals">
              <div className="meal"><span className="meal-name">Eggs and bread</span><b>300 kcal</b></div>
              <div className="meal"><span className="meal-name">Jollof rice and chicken</span><b>600 kcal</b></div>
            </div>
          </div>
        </section>
      </div>

      <section className="band land-section" aria-labelledby="how">
        <div className="land-wrap">
          <h2 id="how">How it works</h2>
          <p className="section-intro">Three steps, and the first one only takes a minute.</p>
          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="land-section" aria-labelledby="features">
        <div className="land-wrap">
          <h2 id="features">What you get</h2>
          <p className="section-intro">Everything you need to follow a calorie deficit, in one place.</p>
          <div className="feature-grid">
            {FEATURES.map((f) => (
              <div className="feature" key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band land-section" aria-labelledby="math">
        <div className="land-wrap">
          <h2 id="math">How your target is worked out</h2>
          <p className="section-intro">You don't need to do any maths. Here's what happens behind the scenes.</p>
          <dl className="define">
            <div>
              <dt>BMR</dt>
              <dd>The calories your body burns at rest, just to keep you alive. Cal Def estimates it from your weight, height, age and sex.</dd>
            </div>
            <div>
              <dt>TDEE</dt>
              <dd>Your BMR plus everything you do in a day. Eat this much and your weight stays the same.</dd>
            </div>
            <div>
              <dt>Deficit</dt>
              <dd>Eat below your TDEE and you lose weight. Your daily target is your TDEE minus your deficit.</dd>
            </div>
          </dl>
          <p className="muted">For example, a TDEE of 2,900 minus a 500 deficit gives a target of about 2,400 calories a day.</p>
        </div>
      </section>

      <section className="land-section" aria-labelledby="know">
        <div className="land-wrap">
          <div className="note">
            <h2 id="know">Good to know</h2>
            <ul>
              <li>Calorie numbers are estimates, not exact values.</li>
              <li>Cal Def is for adults aged 18 and over, and it isn't medical advice.</li>
              <li>Your daily target never drops below 1,500 calories for men or 1,200 for women.</li>
              <li>Talk to a doctor first if you have a health condition or you're pregnant.</li>
            </ul>
          </div>
        </div>
      </section>

      <div className="land-wrap">
        <section className="cta">
          <h2>Ready to see your target?</h2>
          <p>Set up takes about a minute.</p>
          <Link to="/signup" className="btn btn-accent">Create an account</Link>
        </section>
        <footer className="land-footer">
          <span className="muted">Cal Def, 2026</span>
          <Link to="/login">Log in</Link>
        </footer>
      </div>
    </div>
  );
}