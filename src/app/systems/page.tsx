"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  GraduationCap,
  LogOut,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeProvider";
import { KaishiLoader } from "@/components/KaishiLoader";

export default function SystemsHubPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.success && data?.user) {
          setUser(data.user);
        } else {
          router.replace("/login");
        }
      })
      .catch(() => {
        if (active) router.replace("/login");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore
    }
    router.replace("/login");
  };

  if (loading) {
    return <KaishiLoader fullScreen />;
  }

  return (
    <div className="min-h-screen w-full bg-[#f4f4f2] text-zinc-900 font-sans antialiased flex flex-col">
      {/* Top Bar */}
      <header className="w-full bg-white border-b border-zinc-200/80 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo />
            <span className="hidden sm:inline-flex px-2.5 py-0.5 text-[10px] font-semibold bg-[#f4f4f2] text-zinc-700 border border-zinc-200/80 rounded-full">
              System v2
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle variant="pill" />
            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-full border border-zinc-200/90 bg-white hover:bg-rose-50 hover:text-rose-600 text-zinc-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Systems Selector Main */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-16 flex flex-col justify-center space-y-8">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-zinc-200/90 text-[11px] font-semibold text-zinc-700 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-[#0090ff]" />
            <span>Authorized Workspace Hub</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
            Welcome back{user?.name ? `, ${user.name}` : ""}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500">
            Select a system below to open its management dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* System 1: Kaishi Innovations */}
          <Link
            href="/dashboard"
            className="group bg-white border border-zinc-200/90 hover:border-zinc-900 rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all shadow-xs hover:shadow-md"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#111111] text-white flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Active System
                </span>
              </div>

              <div className="space-y-1.5">
                <h2 className="text-lg sm:text-xl font-semibold text-zinc-900 tracking-tight">
                  Kaishi Innovations
                </h2>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Internal operations hub for ongoing projects, team directory, attendance,
                  leave requests, hiring, and employee progress analytics.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-100 flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-500 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" />
                {user?.role || "Admin"} Access
              </span>
              <span className="px-4 py-2 rounded-full bg-[#111111] group-hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-all">
                <span>Open Dashboard</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          {/* System 2: Kaishi Language Academy */}
          <Link
            href="/language-academy"
            className="group bg-white border border-zinc-200/90 hover:border-[#0090ff] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all shadow-xs hover:shadow-md"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#0090ff] text-white flex items-center justify-center shrink-0">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200/70 text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0090ff]" />
                  Academy Workspace
                </span>
              </div>

              <div className="space-y-1.5">
                <h2 className="text-lg sm:text-xl font-semibold text-zinc-900 tracking-tight">
                  Kaishi Language Academy
                </h2>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Dedicated academy management dashboard for courses, student batches,
                  instructors, class schedules, and academy operations.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-100 flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-500 inline-flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-zinc-400" />
                Language Academy Portal
              </span>
              <span className="px-4 py-2 rounded-full bg-[#0090ff] group-hover:bg-[#007ce0] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-all">
                <span>Open Dashboard</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}

