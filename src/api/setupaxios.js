// src/API/setupaxios.js
import axios from "axios";

/**
 * Base URL selection logic:
 * - If VITE_API_URL is set (recommended), use it.
 * - Otherwise, if running on localhost, use http://localhost:3000 (your local Go backend).
 * - Otherwise, fallback to the deployed Leapcell backend URL.
 *
 * This prevents the frontend from accidentally calling :5173 (vite) for API requests.
 */
const envUrl = import.meta.env.VITE_API_URL;

const defaultLocal = "http://localhost:3000";
const defaultProd =
  "https://ours-ackend-ibrahgraphix6103-m769l8sr.leapcell.dev";

let baseURL = envUrl || defaultProd;
if (!envUrl && typeof window !== "undefined") {
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") {
    baseURL = defaultLocal;
  }
}

// Helpful debug output (remove or comment out in production if you want)
if (typeof window !== "undefined" && window.console && window.console.info) {
  console.info("[setupaxios] API baseURL:", baseURL);
}

const api = axios.create({
  baseURL,
  withCredentials: true,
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
