"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

type ThemeMode = "light" | "dark";

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [mounted, setMounted] = useState(false);

  const applyThemeToDom = (mode: ThemeMode) => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (mode === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
      root.setAttribute("data-theme", "dark");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
      root.setAttribute("data-theme", "light");
    }
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem("kaishi-theme") as ThemeMode | null;
      if (saved === "dark" || saved === "light") {
        setThemeState(saved);
        applyThemeToDom(saved);
      } else {
        setThemeState("light");
        applyThemeToDom("light");
      }
    } catch {
      applyThemeToDom("light");
    }
    setMounted(true);
  }, []);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    applyThemeToDom(mode);
    try {
      localStorage.setItem("kaishi-theme", mode);
    } catch {
      // Ignore storage errors
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: mounted ? theme : "light",
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

interface ThemeToggleProps {
  variant?: "pill" | "segmented" | "icon";
  className?: string;
}

export function ThemeToggle({ variant = "pill", className = "" }: ThemeToggleProps) {
  const { theme, setTheme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        title={isDark ? "Switch to White Mode" : "Switch to Dark Mode"}
        className={`w-9 h-9 rounded-lg flex items-center justify-center border border-zinc-200/80 bg-white text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 transition-all cursor-pointer ${className}`}
      >
        {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
      </button>
    );
  }

  if (variant === "segmented") {
    return (
      <div
        className={`grid grid-cols-2 p-1 rounded-lg bg-[#e6e6e3] border border-zinc-200/80 text-xs font-medium ${className}`}
      >
        <button
          type="button"
          onClick={() => setTheme("light")}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md transition-all cursor-pointer ${
            !isDark
              ? "bg-white text-zinc-900 font-semibold shadow-2xs"
              : "text-zinc-500 hover:text-zinc-900"
          }`}
        >
          <Sun className="w-3.5 h-3.5" />
          <span>White</span>
        </button>
        <button
          type="button"
          onClick={() => setTheme("dark")}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md transition-all cursor-pointer ${
            isDark
              ? "bg-white text-zinc-900 font-semibold shadow-2xs"
              : "text-zinc-500 hover:text-zinc-900"
          }`}
        >
          <Moon className="w-3.5 h-3.5" />
          <span>Dark</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center p-0.5 rounded-full bg-[#f4f4f2] border border-zinc-200/90 text-xs font-medium ${className}`}
      role="group"
      aria-label="Theme Mode Toggle"
    >
      <button
        type="button"
        onClick={() => setTheme("light")}
        title="White Mode (Light Theme)"
        className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-all cursor-pointer ${
          !isDark
            ? "bg-[#111111] text-white font-medium shadow-2xs"
            : "text-zinc-500 hover:text-zinc-900"
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">White</span>
      </button>
      <button
        type="button"
        onClick={() => setTheme("dark")}
        title="Dark Mode"
        className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-all cursor-pointer ${
          isDark
            ? "bg-[#111111] text-white font-medium shadow-2xs"
            : "text-zinc-500 hover:text-zinc-900"
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Dark</span>
      </button>
    </div>
  );
}

