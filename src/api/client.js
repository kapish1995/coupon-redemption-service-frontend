import axios from "axios";

const baseURL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api").replace(/\/+$/, "");
export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

let accessToken = null;
let refreshPromise = null;
export const setAccessToken = (token) => { accessToken = token || null; };
export const getAccessToken = () => accessToken;

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config || {};
    const url = original.url || "";
    const isAuthCall = /\/auth\/(login|refresh|logout)/.test(url);
    if (error.response?.status !== 401 || original._retry || isAuthCall) {
      return Promise.reject(error);
    }
    original._retry = true;
    try {
      if (!refreshPromise) {
        refreshPromise = axios.post(`${baseURL}/auth/refresh`, {}, { withCredentials: true })
          .then((res) => {
            const token = res.data?.data?.accessToken;
            if (!token) throw new Error("Refresh response did not contain an access token");
            setAccessToken(token);
            return token;
          })
          .finally(() => { refreshPromise = null; });
      }
      const token = await refreshPromise;
      original.headers = original.headers || {};
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    } catch (refreshError) {
      setAccessToken(null);
      window.dispatchEvent(new CustomEvent("crs:session-expired"));
      return Promise.reject(refreshError);
    }
  }
);

export const unwrap = (response) => response?.data?.data ?? response?.data;
export const getErrorMessage = (error) => {
  const body = error?.response?.data;
  const details = body?.error?.details;
  if (Array.isArray(details) && details.length) {
    return details.map((item) => item.field ? `${item.field}: ${item.message}` : item.message).join(" · ");
  }
  return body?.error?.message || body?.message || error?.message || "Something went wrong. Please try again.";
};
