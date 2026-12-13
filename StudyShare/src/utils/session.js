import { API_URL } from "../config";
import { translateServerMessage } from "../i18n";

export const TOKEN_KEY = "studyshare_token";
export const USER_KEY = "studyshare_user";
export const UNAUTHORIZED_EVENT = "studyshare:unauthorized";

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

const readSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
};

export const loadSavedUser = () => {
  const user = readSavedUser();
  if (user && isTokenValid(localStorage.getItem(TOKEN_KEY))) return user;

  clearSession();
  return null;
};

let installed = false;

export const installAuthInterceptor = () => {
  if (installed) return;
  installed = true;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (...args) => {
    const response = await originalFetch(...args);
    const url = typeof args[0] === "string" ? args[0] : args[0]?.url || "";

    if (response.status === 401 && url.startsWith(API_URL) && !url.includes("/api/auth/")) {
      setTimeout(() => window.dispatchEvent(new Event(UNAUTHORIZED_EVENT)), 150);
    }

    if (url.startsWith(API_URL)) {
      const readJson = response.json.bind(response);

      response.json = async () => {
        const data = await readJson();

        if (data && typeof data.message === "string") {
          data.message = translateServerMessage(data.message);
        }

        return data;
      };
    }

    return response;
  };
};
