const KEY = "caldef_usage";
const FEATURES_NEEDED = 3;   // ask after this many different features used
const SECONDS_NEEDED = 300;  // or after this much active time (5 minutes)
const SNOOZE_DAYS = 7;

const EMPTY = { features: [], seconds: 0, snoozeUntil: 0, submitted: false };

function read() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return { ...EMPTY };
  }
}

function write(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
  window.dispatchEvent(new Event("caldef-usage"));
}

export function trackFeature(name) {
  const state = read();
  if (state.features.includes(name)) return;
  write({ ...state, features: [...state.features, name] });
}

export function addActiveSeconds(seconds) {
  const state = read();
  write({ ...state, seconds: state.seconds + seconds });
}

export function shouldAskForFeedback() {
  const state = read();
  if (state.submitted || Date.now() < state.snoozeUntil) return false;
  return state.features.length >= FEATURES_NEEDED || state.seconds >= SECONDS_NEEDED;
}

export function snoozeFeedback() {
  write({ ...read(), snoozeUntil: Date.now() + SNOOZE_DAYS * 24 * 60 * 60 * 1000 });
}

export function markFeedbackSent() {
  write({ ...read(), submitted: true });
}

// Lets any page open the feedback form (for example the Profile page)
export function openFeedback() {
  window.dispatchEvent(new Event("caldef-open-feedback"));
}

// Lets any page open the "How it works" guide (for example the Profile page)
export function openGuide() {
  window.dispatchEvent(new Event("caldef-open-guide"));
}