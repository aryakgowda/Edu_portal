import axios from "axios";

// baseURL "/api" works with the Vite dev proxy and with a same-origin
// production deployment. Override with VITE_API_URL if the API is elsewhere.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

// Attach the JWT from localStorage to every request
api.interceptors.request.use((config) => {
  const raw = localStorage.getItem("sp_auth");
  if (raw) {
    const { token } = JSON.parse(raw);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On 401, clear the session and bounce to login
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem("sp_auth");
      if (location.pathname !== "/login") location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
