import { Navigate } from "react-router-dom";
import Landing from "./Landing.jsx";

// Visitors see the landing page; logged-in users go straight to their dashboard
export default function Home() {
  return localStorage.getItem("token") ? <Navigate to="/dashboard" replace /> : <Landing />;
}