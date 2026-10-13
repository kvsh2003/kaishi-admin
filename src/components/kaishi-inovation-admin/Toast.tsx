"use client";

import React, { useEffect } from "react";
import { AlertCircle, CheckCircle2, AlertTriangle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastProps {
  show: boolean;
  message: string;
  type?: ToastType;
  duration?: number;
  onClose: () => void;
}

export default function Toast({
  show,
  message,
  type = "error",
  duration = 4000,
  onClose,
}: ToastProps) {
  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [show, duration, onClose]);

  if (!show || !message) return null;

  const isError = type === "error";
  const isSuccess = type === "success";
  const isWarning = type === "warning";

  let bgClass = "bg-rose-950/90 border-rose-500/50 text-rose-200 shadow-rose-950/60";
  let iconBgClass = "bg-rose-500";
  let badgeLabel = "Notice / Alert";
  let IconComponent = AlertCircle;

  if (isSuccess) {
    bgClass = "bg-emerald-950/90 border-emerald-500/50 text-emerald-200 shadow-emerald-950/60";
    iconBgClass = "bg-emerald-500";
    badgeLabel = "System Success";
    IconComponent = CheckCircle2;
  } else if (isWarning) {
    bgClass = "bg-amber-950/90 border-amber-500/50 text-amber-200 shadow-amber-950/60";
    iconBgClass = "bg-amber-500";
    badgeLabel = "Warning";
    IconComponent = AlertTriangle;
  } else if (type === "info") {
    bgClass = "bg-slate-900/90 border-cyan-500/50 text-cyan-200 shadow-cyan-950/60";
    iconBgClass = "bg-cyan-500";
    badgeLabel = "Information";
    IconComponent = Info;
  }

  return (
    <div className="fixed top-6 right-6 z-[999999] animate-in fade-in slide-in-from-top-4 duration-300 max-w-md">
      <div
        className={`flex items-start gap-3.5 px-5 py-4 rounded-2xl shadow-2xl backdrop-blur-xl border ${bgClass}`}
      >
        <div
          className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-white shadow-inner shrink-0 mt-0.5 ${iconBgClass}`}
        >
          <IconComponent className="w-4.5 h-4.5 animate-pulse" />
        </div>
        <div className="flex flex-col flex-1 min-w-0 pr-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-0.5">
            {badgeLabel}
          </span>
          <span className="leading-snug block text-slate-100 font-semibold text-xs md:text-sm break-words">
            {message}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
