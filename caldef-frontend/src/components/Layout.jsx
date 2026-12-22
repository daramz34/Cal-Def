import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { logout } from "../lib/auth.js";
import FeedbackWidget from "./FeedbackWidget.jsx";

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
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/exercise">Exercise</NavLink>
          <NavLink to="/weight">Weight</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
        <button className="logout" onClick={handleLogout}>Log out</button>
      </aside>
      <main className="main">
        <Outlet />
      </main>
      <FeedbackWidget />
    </div>
  );
}
