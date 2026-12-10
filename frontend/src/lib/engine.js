import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { API_URL } from "../config";

export function useEngineHealth() {
  const [health, setHealth] = useState({ state: "checking" });
  useEffect(() => {
    let live = true;
    axios
      .get(`${API_URL}/health`, { timeout: 6000 })
      .then((r) => live && setHealth({ state: r.data.model_loaded ? "up" : "nomodel" }))
      .catch(() => live && setHealth({ state: "down" }));
    return () => {
      live = false;
    };
  }, []);
  return health;
}

export function predict(url) {
  return axios.post(`${API_URL}/prediction`, { url }).then((r) => r.data);
}

export function verdictPath(url, { category, confidence, source }) {
  const q = new URLSearchParams({ category, url, confidence: String(confidence), source });
  return `/warning?${q.toString()}`;
}

export function useScan() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const scan = useCallback(
    (url) => {
      const target = url.trim();
      if (!target) {
        toast.error("Paste a URL first.");
        return;
      }
      setLoading(true);
      predict(target)
        .then((data) => {
          if (data.category === "invalid") {
            toast.error("That has no scheme or host. Try it with http:// or https:// in front.");
            setLoading(false);
            return;
          }
          navigate(verdictPath(target, data));
        })
        .catch(() => {
          toast.error("The engine didn’t answer. Give it a second and scan again.");
          setLoading(false);
        });
    },
    [navigate],
  );

  return { scan, loading };
}
