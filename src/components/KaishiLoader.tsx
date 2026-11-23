"use client";

import React from "react";

interface KaishiLoaderProps {
  fullScreen?: boolean;
  overlay?: boolean;
  className?: string;
}

const LOADER_GIF_SRC = encodeURI(
  "/From Klickpin.com- Balanced community voice reminders with easy charm that keep things grounded-pin-id-689684130480791233.gif"
);

export function KaishiLoader({
  fullScreen = true,
  overlay = false,
  className = "",
}: KaishiLoaderProps) {
  const containerClasses = fullScreen
    ? `${overlay ? "fixed inset-0 z-[100]" : "min-h-screen w-full"} flex flex-col items-center justify-center`
    : "w-full py-16 flex flex-col items-center justify-center";

  return (
    <div
      className={`${containerClasses} antialiased select-none ${className}`}
      style={{ backgroundColor: "#ffffff", color: "#111111" }}
    >
      <div className="flex flex-col items-center justify-center gap-4 p-6">
        <img
          src={LOADER_GIF_SRC}
          alt="Kaishi Admin Loading"
          className="w-56 h-56 sm:w-64 sm:h-64 object-contain kaishi-loader-float"
        />
        <div className="flex flex-col items-center gap-1.5 kaishi-loader-fade">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight kaishi-shimmer-text">
            Kaishi Admin
          </div>
          <span className="text-[11px] font-medium tracking-widest uppercase text-zinc-400">
            System v2
          </span>
        </div>
      </div>
    </div>
  );
}

