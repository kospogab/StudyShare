import { useEffect, useState } from "react";

const STORAGE_KEY = "studyshare_theme";

// Theme chosen earlier by the user, or the system setting (light/dark) if nothing was chosen yet.
const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // localStorage can be blocked (private mode) - fall back to the system setting
  }

  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

// Keeps <html data-theme="..."> in sync; all colors in index.css are CSS variables
// that change when data-theme="dark" is set.
export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore: theme still works for this visit
    }
  }, [theme]);

  // smooth color change only while switching (not on page load)
  const toggleTheme = () => {
    const root = document.documentElement;
    root.classList.add("theme-switching");
    setTimeout(() => root.classList.remove("theme-switching"), 350);

    setTheme((current) => (current === "dark" ? "light" : "dark"));
  };

  return { theme, toggleTheme };
}
