"use client";

import React from "react";
import { useTheme } from "@/components/ThemeProvider";

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ compact = false, className = "" }: BrandLogoProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Creative Geometric "K" + Analytics Studio Emblem */}
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-8 h-8 shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="kaishiBrandGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isDark ? "#38bdf8" : "#111111"} />
            <stop offset="100%" stopColor={isDark ? "#10b981" : "#27272a"} />
          </linearGradient>
        </defs>
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="10"
          fill={isDark ? "#2f333c" : "#111111"}
          stroke={isDark ? "#4a505e" : "#111111"}
          strokeWidth="1.5"
        />
        {/* Left vertical pillar */}
        <rect
          x="11"
          y="10"
          width="4.2"
          height="20"
          rx="2.1"
          fill="#ffffff"
        />
        {/* Upper diagonal wing */}
        <path
          d="M17.5 20L27.5 10.8"
          stroke="#ffffff"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {/* Lower diagonal wing */}
        <path
          d="M19.2 19.2L28 29"
          stroke="url(#kaishiAccent)"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="kaishiAccent" x1="19" y1="19" x2="29" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
        {/* Studio live status dot */}
        <circle cx="29.5" cy="10.5" r="2.5" fill="#10b981" />
      </svg>

      {!compact && (
        <div className="flex items-center gap-2 min-w-0">
          <span className="h-5 w-px bg-zinc-300 shrink-0" />
          <div className="min-w-0">
            <div className="text-[13.5px] font-bold tracking-tight text-zinc-900 leading-none truncate">
              Admin Dashboard
            </div>
            <div className="text-[10px] font-medium text-zinc-500 leading-none mt-1 truncate">
              Kaishi Studio
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

