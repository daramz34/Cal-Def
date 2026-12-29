import { NavLink, Outlet, useNavigate } from "react-router-dom";
import FeedbackWidget from "./FeedbackWidget.jsx";
import { logout } from "../lib/auth.js";
import GuideModal from "./GuideModal.jsx";

const ICONS = {
  home: <path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />,
  coach: <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  activity: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
  weight: (
    <>
      <path d="m22 17-8.5-8.5-5 5L2 7" />
      <path d="M16 17h6v-6" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
};

function NavItem({ to, icon, label, className = "" }) {
  return (
    <NavLink to={to} className={className}>
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {ICONS[icon]}
      </svg>
      <span>{label}</span>
    </NavLink>
  );
}

export default function Layout() {
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <span className="brand brand-light">Cal Def</span>
        <nav className="nav" aria-label="Main">
          <NavItem to="/dashboard" icon="home" label="Dashboard" />
          <NavItem to="/coach" icon="coach" label="Coach" className="nav-coach" />
          <NavItem to="/exercise" icon="activity" label="Exercise" />
          <NavItem to="/weight" icon="weight" label="Weight" />
          <NavItem to="/profile" icon="user" label="Profile" />
        </nav>
        <button className="logout" onClick={handleLogout}>Log out</button>
      </aside>
      <main className="main">
        <FeedbackWidget />
        <GuideModal />
        <Outlet />
      </main>
    </div>
  );
}