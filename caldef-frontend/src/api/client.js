import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/v1";

const api = axios.create({
  baseURL: API_URL,
});
// Attach the access token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function forceLogout() {
  localStorage.removeItem("token");
  localStorage.removeItem("refresh_token");
  window.location.href = "/login";
}

// If several requests fail at once, they all share one refresh call
let refreshPromise = null;

function refreshTokens() {
  if (!refreshPromise) {
    const refreshToken = localStorage.getItem("refresh_token");
    // Plain axios here, so this call skips the interceptors above
    refreshPromise = axios
      .post(`${API_URL}/auth/refresh`, {
        refresh_token: refreshToken,
      })
            .then((res) => {
        if (!res.data?.access_token || !res.data?.refresh_token) {
          throw new Error("Bad refresh response");
        }
        localStorage.setItem("token", res.data.access_token);
        localStorage.setItem("refresh_token", res.data.refresh_token);
        return res.data.access_token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// On a 401, try to refresh once, then retry the original request
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const url = original?.url ?? "";
    const isAuthCall =
      url.includes("/auth/login") ||
      url.includes("/auth/refresh") ||
      url.includes("/auth/logout");

    if (error.response?.status !== 401 || isAuthCall) {
      return Promise.reject(error);
    }

    if (original._retry || !localStorage.getItem("refresh_token")) {
      forceLogout();
      return Promise.reject(error);
    }

    original._retry = true;
    try {
      await refreshTokens();
      return api(original);
    } catch {
      forceLogout();
      return Promise.reject(error);
    }
  }
);

export default api;