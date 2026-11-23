"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Sun, Moon, Monitor } from "lucide-react";

export type ThemeMode = "light" | "dark" | "system";

interface ThemeContextValue {
  theme: ThemeMode;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  resolvedTheme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isWhiteOnlyRoute = pathname === "/" || pathname === "/login";
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  const applyThemeToDom = (mode: ThemeMode, forceLight = isWhiteOnlyRoute) => {
    const effective: "light" | "dark" = forceLight
      ? "light"
      : mode === "system"
      ? getSystemTheme()
      : mode;
    setResolvedTheme(effective);
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (effective === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
      root.setAttribute("data-theme", "dark");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
      root.setAttribute("data-theme", "light");
    }
  };

  // Re-apply whenever route changes between white-only routes (/ , /login) and dashboard
  useEffect(() => {
    if (mounted) {
      applyThemeToDom(theme, isWhiteOnlyRoute);
    }
  }, [isWhiteOnlyRoute, mounted]);

  useEffect(() => {
    let initialMode: ThemeMode = "light";
    try {
      const saved = localStorage.getItem("kaishi-theme") as ThemeMode | null;
      if (saved === "dark" || saved === "light" || saved === "system") {
        initialMode = saved;
      }
    } catch {
      initialMode = "light";
    }
    setThemeState(initialMode);
    applyThemeToDom(initialMode);
    setMounted(true);

    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.success) return;
        const dbTheme = data.user?.theme;
        if (dbTheme === "dark" || dbTheme === "light" || dbTheme === "system") {
          setThemeState(dbTheme);
          const whiteOnly =
            typeof window !== "undefined" &&
            (window.location.pathname === "/" || window.location.pathname === "/login");
          applyThemeToDom(dbTheme, whiteOnly);
          try {
            localStorage.setItem("kaishi-theme", dbTheme);
          } catch {
            // Ignore storage errors
          }
        }
      })
      .catch(() => {
        // Ignore network/auth errors (e.g. on login page)
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Listen to OS color-scheme changes when theme === "system"
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (theme === "system") {
        applyThemeToDom("system");
      }
    };
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [theme]);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    applyThemeToDom(mode);
    try {
      localStorage.setItem("kaishi-theme", mode);
    } catch {
      // Ignore storage errors
    }
    fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme: mode }),
    }).catch(() => {
      // Ignore if unauthenticated
    });
  };

  const toggleTheme = () => {
    const next: ThemeMode =
      theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
    setTheme(next);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: mounted ? theme : "light",
        resolvedTheme: mounted ? resolvedTheme : "light",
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

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        title={`Theme: ${theme === "light" ? "White" : theme === "dark" ? "Dark" : "System"} (click to switch)`}
        className={`w-9 h-9 rounded-lg flex items-center justify-center border border-zinc-200/80 bg-white text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 transition-all cursor-pointer ${className}`}
      >
        {theme === "dark" ? (
          <Moon className="w-4 h-4" />
        ) : theme === "system" ? (
          <Monitor className="w-4 h-4" />
        ) : (
          <Sun className="w-4 h-4 text-amber-500" />
        )}
      </button>
    );
  }

  if (variant === "segmented") {
    return (
      <div
        className={`grid grid-cols-3 p-1 rounded-lg bg-[#e6e6e3] border border-zinc-200/80 text-xs font-medium ${className}`}
      >
        <button
          type="button"
          onClick={() => setTheme("light")}
          className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-md transition-all cursor-pointer ${
            theme === "light"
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
          className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-md transition-all cursor-pointer ${
            theme === "dark"
              ? "bg-white text-zinc-900 font-semibold shadow-2xs"
              : "text-zinc-500 hover:text-zinc-900"
          }`}
        >
          <Moon className="w-3.5 h-3.5" />
          <span>Dark</span>
        </button>
        <button
          type="button"
          onClick={() => setTheme("system")}
          className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-md transition-all cursor-pointer ${
            theme === "system"
              ? "bg-white text-zinc-900 font-semibold shadow-2xs"
              : "text-zinc-500 hover:text-zinc-900"
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>System</span>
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
          theme === "light"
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
          theme === "dark"
            ? "bg-[#111111] text-white font-medium shadow-2xs"
            : "text-zinc-500 hover:text-zinc-900"
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Dark</span>
      </button>
      <button
        type="button"
        onClick={() => setTheme("system")}
        title="System Mode (Follow Device Theme)"
        className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-all cursor-pointer ${
          theme === "system"
            ? "bg-[#111111] text-white font-medium shadow-2xs"
            : "text-zinc-500 hover:text-zinc-900"
        }`}
      >
        <Monitor className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">System</span>
      </button>
    </div>
  );
}
