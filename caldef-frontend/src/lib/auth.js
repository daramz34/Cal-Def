import api from "../api/client.js";

// The backend login expects form data (username + password), not JSON
export async function login(email, password) {
  const body = new URLSearchParams({ username: email, password });
  const res = await api.post("/auth/login", body);
  localStorage.setItem("token", res.data.access_token);
  localStorage.setItem("refresh_token", res.data.refresh_token);
}

export async function logout() {
  const refreshToken = localStorage.getItem("refresh_token");
  localStorage.removeItem("token");
  localStorage.removeItem("refresh_token");
  if (refreshToken) {
    try {
      await api.post("/auth/logout", { refresh_token: refreshToken });
    } catch {
      // The user is logged out locally either way
    }
  }
}