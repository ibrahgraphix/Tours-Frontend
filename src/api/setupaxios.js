// src/API/setupaxios.js
import axios from "axios";

const envUrl = import.meta.env.VITE_API_URL;

// Use your local backend port (common Go port). Change if your local backend uses a different port.
const defaultLocal = "http://localhost:8000";

// Default production backend on Leapcell (replace with your exact Leapcell URL if different)
const defaultProd =
  "https://ours-ackend-ibrahgraphix6103-m769l8sr.leapcell.dev";

let baseURL = envUrl || defaultProd;

// If running locally in development (served from localhost), point API at local backend.
if (!envUrl && typeof window !== "undefined") {
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") {
    baseURL = defaultLocal;
  }
}

// Helpful debug output (only show in development)
if (
  typeof window !== "undefined" &&
  window.console &&
  window.console.info &&
  (import.meta.env.MODE === "development" || import.meta.env.DEV)
) {
  console.info("[setupaxios] API baseURL:", baseURL);
}

const api = axios.create({
  baseURL,
  withCredentials: true, // keep true if your backend relies on cookies; set to false for stateless testing
  // timeout: 15000,
});

export function refreshAxiosAuth() {
  try {
    const userRaw = localStorage.getItem("user");
    const accessToken = localStorage.getItem("access_token");
    const user = userRaw ? JSON.parse(userRaw) : null;

    if (accessToken && accessToken !== "undefined") {
      api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
    } else {
      delete api.defaults.headers.common["Authorization"];
    }

    if (user && user.email) {
      api.defaults.headers.common["X-User-Email"] = user.email;
    } else {
      delete api.defaults.headers.common["X-User-Email"];
    }
  } catch (e) {
    delete api.defaults.headers.common["Authorization"];
    delete api.defaults.headers.common["X-User-Email"];
  }
}

refreshAxiosAuth();

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    // Only handle 401 token-refresh here; pass other errors through
    if (!error.response || error.response.status !== 401) {
      return Promise.reject(error);
    }
    if (originalRequest._retry) {
      return Promise.reject(error);
    }
    originalRequest._retry = true;

    if (isRefreshing) {
      return new Promise(function (resolve, reject) {
        failedQueue.push({ resolve, reject, originalRequest });
      })
        .then((token) => {
          if (!originalRequest.headers) originalRequest.headers = {};
          if (token)
            originalRequest.headers["Authorization"] = `Bearer ${token}`;
          return api(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    isRefreshing = true;
    try {
      const refreshRes = await api.post(
        "/refresh",
        {},
        { withCredentials: true }
      );
      const newAccessToken =
        refreshRes?.data?.access_token ??
        refreshRes?.data?.accessToken ??
        refreshRes?.data?.token;
      if (newAccessToken) {
        localStorage.setItem("access_token", newAccessToken);
        refreshAxiosAuth();
        processQueue(null, newAccessToken);
        if (!originalRequest.headers) originalRequest.headers = {};
        originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } else {
        processQueue(new Error("No access token from refresh"), null);
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        refreshAxiosAuth();
        return Promise.reject(error);
      }
    } catch (refreshErr) {
      processQueue(refreshErr, null);
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      refreshAxiosAuth();
      return Promise.reject(refreshErr);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
