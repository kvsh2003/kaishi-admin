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

  const isSuccess = type === "success";
  const isWarning = type === "warning";

  let borderClass = "border-rose-200 bg-white text-zinc-900";
  let dotClass = "bg-rose-500";
  let badgeClass = "bg-rose-50 text-rose-700 border-rose-200/60";
  let badgeLabel = "Alert";
  let IconComponent = AlertCircle;

  if (isSuccess) {
    borderClass = "border-emerald-200 bg-white text-zinc-900";
    dotClass = "bg-emerald-500";
    badgeClass = "bg-emerald-50 text-emerald-700 border-emerald-200/60";
    badgeLabel = "Approved";
    IconComponent = CheckCircle2;
  } else if (isWarning) {
    borderClass = "border-amber-200 bg-white text-zinc-900";
    dotClass = "bg-amber-500";
    badgeClass = "bg-amber-50 text-amber-800 border-amber-200/60";
    badgeLabel = "In Review";
    IconComponent = AlertTriangle;
  } else if (type === "info") {
    borderClass = "border-sky-200 bg-white text-zinc-900";
    dotClass = "bg-[#0090ff]";
    badgeClass = "bg-sky-50 text-sky-700 border-sky-200/60";
    badgeLabel = "Info";
    IconComponent = Info;
  }

  return (
    <div className="fixed top-5 right-5 z-[999999] animate-in fade-in slide-in-from-top-4 duration-300 max-w-md">
      <div
        className={`flex items-start gap-3 px-4 py-3.5 rounded-xl shadow-lg border ${borderClass}`}
      >
        <div
          className={`px-2 py-0.5 rounded-md border text-[11px] font-medium inline-flex items-center gap-1.5 shrink-0 mt-0.5 ${badgeClass}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
          <span>{badgeLabel}</span>
        </div>
        <div className="flex flex-col flex-1 min-w-0 pr-1">
          <span className="leading-snug block text-zinc-800 font-medium text-xs break-words">
            {message}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 text-zinc-400 hover:text-zinc-900 rounded-md hover:bg-zinc-100 transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
