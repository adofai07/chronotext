import { useCallback, useEffect, useState } from "react";
import { loadTheme, saveTheme, type Theme } from "../utils/storage";

export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(loadTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      saveTheme(next);
      return next;
    });
  }, []);

  return [theme, toggle];
}
