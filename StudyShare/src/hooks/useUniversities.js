import { useCallback, useEffect, useState } from "react";
import { API_URL } from "../config";

// The list is the same for every page, so it is downloaded once and kept in memory.
let cache = null;
let pending = null;

const loadUniversities = () => {
  if (!pending) {
    pending = fetch(`${API_URL}/api/universities`)
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((data) => {
        cache = data;
        return data;
      })
      .finally(() => {
        pending = null;
      });
  }
  return pending;
};

// Universities from the official register (RAD-on) + number of StudyShare students.
export function useUniversities() {
  const [data, setData] = useState(cache);
  const [error, setError] = useState(false);

  const reload = useCallback(() => {
    setError(false);
    loadUniversities()
      .then(setData)
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    let cancelled = false;

    loadUniversities()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    universities: data?.universities || [],
    lastUpdate: data?.lastUpdate || null,
    loading: !data && !error,
    error,
    reload,
  };
}
