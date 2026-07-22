import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
});

// Attach the session token (if we have one) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("acr_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the backend ever says our token is invalid/expired, drop it and
// send the user back to the login screen instead of showing a confusing
// error on whatever page they were on.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("acr_token");
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

export default api;