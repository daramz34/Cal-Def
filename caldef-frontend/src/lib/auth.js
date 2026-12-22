import api from "../api/client.js";

// The backend login expects form data (username + password), not JSON
export async function login(email, password) {
  const body = new URLSearchParams({ username: email, password });
  const res = await api.post("/auth/login", body);
  localStorage.setItem("token", res.data.access_token);
}

export function logout() {
  localStorage.removeItem("token");
}
