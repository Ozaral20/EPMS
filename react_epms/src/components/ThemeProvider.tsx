import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../app/store";
import { loadUserTheme } from "../features/theme/themeSlice";

interface ThemeProviderProps {
  children: React.ReactNode;
}

const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { mode, color, isLoading } = useSelector((state: RootState) => state.theme);

  const applyTheme = (themeMode: string, themeColor: string) => {
    if (themeMode === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.setAttribute("data-theme", "light");
    }
    document.documentElement.setAttribute("data-theme-color", themeColor);
  };

  useEffect(() => {
    dispatch(loadUserTheme());
  }, [dispatch]);

  useEffect(() => {
    if (!isLoading) {
      applyTheme(mode, color);
    }
  }, [mode, color, isLoading]);

  return <>{children}</>;
};

export default ThemeProvider;