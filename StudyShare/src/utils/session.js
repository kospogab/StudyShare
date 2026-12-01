import { API_URL } from "../config";

// Login session: JWT token + user object saved in the browser (localStorage).
export const TOKEN_KEY = "studyshare_token";
export const USER_KEY = "studyshare_user";
export const UNAUTHORIZED_EVENT = "studyshare:unauthorized";

// A JWT looks like "header.payload.signature"; the payload contains "exp" (expiry, in seconds).
export const isTokenValid = (token) => {
  if (!token || token === "null" || token === "undefined") return false;

  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    return !payload.exp || payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

// User saved in the browser, but only if their token is still valid.
export const loadSavedUser = () => {
  try {
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    if (user && isTokenValid(localStorage.getItem(TOKEN_KEY))) return user;
  } catch {
    // broken data in localStorage - treat as logged out
  }

  clearSession();
  return null;
};

// Watches every answer from our backend: if the server says "not authorized" (401)
// the session is no longer valid (token expired, user deleted, ...) and the app logs out.
// Login/register requests are skipped - there 401 just means a wrong password.
let installed = false;

export const installAuthInterceptor = () => {
  if (installed) return;
  installed = true;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (...args) => {
    const response = await originalFetch(...args);
    const url = typeof args[0] === "string" ? args[0] : args[0]?.url || "";

    if (response.status === 401 && url.startsWith(API_URL) && !url.includes("/api/auth/")) {
      // small delay: the page first shows its own error, then the clearer "session expired" message
      setTimeout(() => window.dispatchEvent(new Event(UNAUTHORIZED_EVENT)), 150);
    }

    return response;
  };
};
