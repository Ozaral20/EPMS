import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../app/store";
import { 
  Sun, Moon, Palette, 
  RefreshCw, Save, Loader2 
} from "lucide-react";
import { 
  setThemeMode, 
  setThemeColor, 
  resetTheme,
  saveUserTheme,
  type ThemeMode, 
  type ThemeColor 
} from "../features/theme/themeSlice";

const themeColors = [
  { value: "blue" as ThemeColor, label: "Ocean Blue", color: "#044f76", darkColor: "#066a9e" },
  { value: "green" as ThemeColor, label: "Forest Green", color: "#166534", darkColor: "#1a7a3e" },
  { value: "purple" as ThemeColor, label: "Royal Purple", color: "#6b21a8", darkColor: "#7e22ce" },
  { value: "orange" as ThemeColor, label: "Sunset Orange", color: "#c2410c", darkColor: "#ea580c" },
  { value: "teal" as ThemeColor, label: "Mystic Teal", color: "#0f766e", darkColor: "#14b8a6" },
  { value: "rose" as ThemeColor, label: "Crimson Rose", color: "#be123c", darkColor: "#e11d48" },
];

const ThemeSettings: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { mode, color, isLoading } = useSelector((state: RootState) => state.theme);
  const [isSaving, setIsSaving] = useState(false);

  const handleModeChange = (newMode: ThemeMode) => {
    dispatch(setThemeMode(newMode));
  };

  const handleColorChange = (newColor: ThemeColor) => {
    dispatch(setThemeColor(newColor));
  };

  const handleReset = () => {
    dispatch(resetTheme());
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await dispatch(saveUserTheme({ mode, color })).unwrap();
    } catch (error) {
      console.error("Failed to save theme:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          Theme Mode
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleModeChange("light")}
            className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2
              ${mode === "light" 
                ? "border-primary bg-primary-soft" 
                : "border-gray-200 dark:border-gray-700 hover:border-primary/50"
              }`}
          >
            <Sun className="w-6 h-6" />
            <span>Light Mode</span>
          </button>
          
          <button
            onClick={() => handleModeChange("dark")}
            className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2
              ${mode === "dark" 
                ? "border-primary bg-primary-soft" 
                : "border-gray-200 dark:border-gray-700 hover:border-primary/50"
              }`}
          >
            <Moon className="w-6 h-6" />
            <span>Dark Mode</span>
          </button>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          Accent Color
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {themeColors.map((theme) => (
            <button
              key={theme.value}
              onClick={() => handleColorChange(theme.value)}
              className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2
                ${color === theme.value 
                  ? "border-primary bg-primary-soft" 
                  : "border-gray-200 dark:border-gray-700 hover:border-primary/50"
                }`}
            >
              <div 
                className="w-10 h-10 rounded-full shadow-md transition-transform hover:scale-110"
                style={{ backgroundColor: mode === "dark" ? theme.darkColor : theme.color }}
              />
              <span className="text-xs font-medium">{theme.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Preview</h4>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <button className="px-4 py-2 bg-primary text-white rounded-lg text-sm shadow-sm">
              Primary Button
            </button>
            <button className="px-4 py-2 border border-primary text-primary rounded-lg text-sm hover:bg-primary-soft transition-colors">
              Outline Button
            </button>
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={handleReset}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Reset to Default
        </button>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-all flex items-center gap-2 disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Preferences
        </button>
      </div>

      <p className="text-xs text-gray-400 text-center pt-2">
        Your theme preference is saved to your account and will sync across devices
      </p>
    </div>
  );
};

export default ThemeSettings;