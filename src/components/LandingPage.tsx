"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  FolderKanban,
  Lock,
  Play,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function LandingPage() {
  // Enforce White Mode Only on the landing page
  useEffect(() => {
    const root = document.documentElement;
    const hadDark = root.classList.contains("dark");
    root.classList.remove("dark");
    root.classList.add("light");
    root.setAttribute("data-theme", "light");

    return () => {
      try {
        const saved = localStorage.getItem("kaishi-theme");
        const shouldBeDark =
          saved === "dark" ||
          (saved === "system" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches);
        if (shouldBeDark || (hadDark && !saved)) {
          root.classList.add("dark");
          root.classList.remove("light");
          root.setAttribute("data-theme", "dark");
        }
      } catch {
        // Ignore storage errors
      }
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-white text-zinc-900 font-sans antialiased">
      {/* 1. Full-Width Sticky Editorial Header (White Mode Only) */}
      <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-zinc-200/70">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo />
            <span className="hidden sm:inline-flex px-2.5 py-0.5 text-[10px] font-semibold bg-[#f4f4f2] text-zinc-700 border border-zinc-200/80 rounded-full">
              System v2
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-zinc-600">
            <a href="#overview" className="hover:text-zinc-900 transition-colors">
              Overview
            </a>
            <a href="#modules" className="hover:text-zinc-900 transition-colors">
              Modules
            </a>
            <a href="#metrics" className="hover:text-zinc-900 transition-colors">
              Metrics
            </a>
            <a href="#workflow" className="hover:text-zinc-900 transition-colors">
              Workflow
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/login"
              className="bg-[#9ed0ff] hover:bg-[#88c4ff] text-zinc-900 text-xs font-semibold px-4 sm:px-5 py-2.5 rounded-full inline-flex items-center gap-1.5 transition-all shadow-2xs whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin Login</span>
            </Link>
          </div>
        </div>
      </header>

      {/* 2. Full-Page Bionova-Style Hero Section */}
      <section className="w-full relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 80% 20%, rgba(158, 208, 255, 0.18), transparent 70%), radial-gradient(ellipse 60% 45% at 15% 80%, rgba(244, 180, 238, 0.12), transparent 70%)",
          }}
        />

        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 pt-8 sm:pt-12 pb-14 sm:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-2">
            <div className="space-y-6">
              <h1 className="text-[32px] sm:text-[42px] xl:text-[46px] font-medium tracking-[-0.03em] text-zinc-900 leading-[1.12]">
                {/* Inline Fluted Pastel Pink Glass Pill */}
                <span
                  aria-hidden="true"
                  className="inline-flex align-middle mr-2.5 -mt-1.5 w-16 sm:w-20 h-8 sm:h-9 rounded-full overflow-hidden border border-pink-200/80 shadow-xs"
                  style={{
                    background:
                      "repeating-linear-gradient(90deg, rgba(244,180,238,0.85) 0px, rgba(252,223,249,0.95) 6px, rgba(232,163,228,0.85) 12px)",
                  }}
                />
                World-class operations that empower{" "}
                <a
                  href="#workflow"
                  className="inline-flex items-center gap-1.5 align-middle px-3.5 py-1.5 -mt-1 rounded-full border border-zinc-900/80 text-xs font-semibold text-zinc-900 hover:bg-zinc-900 hover:text-white transition-colors"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>How it works</span>
                </a>{" "}
                studio teams
              </h1>

              {/* CTA Row */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="/login"
                  className="bg-[#9ed0ff] hover:bg-[#88c4ff] text-zinc-900 text-xs sm:text-[13px] font-semibold px-5 py-2.5 rounded-full inline-flex items-center gap-2 transition-all shadow-xs"
                >
                  <span>Sign in to portal</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href="#overview"
                  className="text-xs sm:text-[13px] font-medium text-zinc-800 underline underline-offset-4 decoration-zinc-400 hover:text-zinc-950 hover:decoration-zinc-900 transition-colors"
                >
                  Explore dashboard
                </a>
              </div>
            </div>

            {/* Bottom Caption + Studio Stack Marks */}
            <div className="space-y-4 pt-4">
              <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
                Kaishi Studio unifies ongoing projects, daily attendance, and real-time employee
                progress analytics for internal administrators.
              </p>
              <div className="flex flex-wrap items-center gap-5 sm:gap-7 text-zinc-800">
                <span className="text-sm font-bold tracking-tight">KaishiOps</span>
                <span className="text-sm font-serif italic font-semibold text-zinc-600">
                  TimeTrack
                </span>
                <span className="text-sm font-semibold tracking-tight text-zinc-800">
                  GitPulse
                </span>
                <span className="text-xs font-extrabold tracking-widest uppercase text-zinc-800">
                  M&amp;A · HR
                </span>
              </div>
            </div>
          </div>

          {/* Right 3-Card Bento Mosaic with 3D Glass Art */}
          <div className="lg:col-span-6 flex flex-col gap-3.5">
            {/* Top Wide Periwinkle-Indigo 3D Glass Orb Card */}
            <div
              className="relative rounded-[22px] p-5 sm:p-6 text-white overflow-hidden min-h-[195px] flex flex-col justify-between shadow-sm"
              style={{
                background:
                  "linear-gradient(135deg, #8b90de 0%, #6f75cb 55%, #9ca1eb 100%)",
              }}
            >
              {/* 3D Translucent Iridescent Glass Orb */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 -bottom-10 w-52 h-52 rounded-full opacity-90"
                style={{
                  background:
                    "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.92) 0%, rgba(214,226,255,0.55) 26%, rgba(124,132,230,0.45) 58%, rgba(79,70,229,0.55) 100%)",
                  boxShadow:
                    "inset -12px -16px 32px rgba(67,56,202,0.45), inset 10px 10px 24px rgba(255,255,255,0.85), 0 18px 40px rgba(49,46,129,0.28)",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-10 top-6 w-14 h-14 rounded-full opacity-60"
                style={{
                  background:
                    "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.95), rgba(199,210,254,0.25))",
                }}
              />

              <div className="relative z-10 max-w-[78%]">
                <h2 className="text-lg sm:text-[21px] font-medium leading-snug tracking-tight">
                  Ready to manage your studio? Sign in to get started.
                </h2>
              </div>

              <div className="relative z-10 flex items-end justify-between gap-4 pt-6">
                <p className="text-[11px] text-white/85 max-w-[230px] leading-relaxed">
                  Our goal is to keep projects, sprints, and team velocity transparent every day.
                </p>
                <Link
                  href="/login"
                  aria-label="Go to Admin Login"
                  className="w-9 h-9 rounded-full bg-white text-zinc-900 flex items-center justify-center shrink-0 hover:scale-105 transition-transform shadow-sm"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Bottom 2 Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1">
              {/* Bottom-Left Sky-Blue 3D Sphere Card */}
              <div
                className="relative rounded-[22px] p-5 text-white overflow-hidden min-h-[205px] flex flex-col justify-between shadow-sm"
                style={{
                  background:
                    "linear-gradient(155deg, #c2e0ff 0%, #83bfff 55%, #6aaef9 100%)",
                }}
              >
                {/* 3D Frosted Blue Sphere */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 rounded-full opacity-80"
                  style={{
                    background:
                      "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.9) 0%, rgba(186,230,253,0.45) 45%, rgba(56,189,248,0.4) 100%)",
                    boxShadow:
                      "inset -8px -10px 24px rgba(14,116,204,0.28), inset 8px 8px 18px rgba(255,255,255,0.85)",
                  }}
                />

                <div className="relative z-10 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-white text-zinc-900 text-[11px] font-medium shadow-2xs">
                    projects
                  </span>
                  <a
                    href="#overview"
                    aria-label="Explore projects"
                    className="w-7 h-7 rounded-full bg-white text-zinc-900 flex items-center justify-center hover:scale-105 transition-transform shadow-2xs"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="relative z-10 pt-8 space-y-1.5">
                  <div className="text-base sm:text-lg font-medium leading-tight">
                    Unified studio workflows
                  </div>
                  <p className="text-[11px] text-white/90 leading-relaxed">
                    Ongoing projects, tasks, and attendance tracked cleanly.
                  </p>
                </div>
              </div>

              {/* Bottom-Right Pastel Pink Fluted-Glass Card */}
              <div
                className="relative rounded-[22px] p-5 text-white overflow-hidden min-h-[205px] flex flex-col justify-between shadow-sm"
                style={{
                  background:
                    "linear-gradient(155deg, #f3d2f7 0%, #e5a9ec 55%, #d995e3 100%)",
                }}
              >
                {/* Fluted Vertical Glass Ribs */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-45"
                  style={{
                    background:
                      "repeating-linear-gradient(90deg, rgba(255,255,255,0.45) 0px, rgba(255,255,255,0.08) 8px, rgba(192,132,252,0.18) 14px)",
                  }}
                />

                <div className="relative z-10 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-white text-zinc-900 text-[11px] font-medium shadow-2xs">
                    team
                  </span>
                  <div className="flex items-center -space-x-2">
                    {["AR", "MC", "LF"].map((init, idx) => (
                      <span
                        key={init}
                        className={`w-6 h-6 rounded-full border-2 border-white text-[9px] font-bold text-white flex items-center justify-center ${
                          ["bg-zinc-900", "bg-sky-500", "bg-emerald-500"][idx]
                        }`}
                      >
                        {init}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="relative z-10 pt-6 space-y-1">
                  <div className="text-4xl font-medium tracking-tight leading-none">
                    18+
                  </div>
                  <p className="text-[11px] text-white/95 leading-relaxed pt-1">
                    Active engineers, UI/UX designers, and leads monitored in real time.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: REAL DASHBOARD PREVIEW SHOWCASE (GENERATED IMAGES) */}
      <section
        id="overview"
        className="w-full bg-[#f4f7fc] border-y border-zinc-200/70 py-14 sm:py-20"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex px-3 py-0.5 rounded-full bg-[#eef4ff] text-zinc-800 text-[11px] font-semibold">
              Live Portal Preview
            </span>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-zinc-900">
              Everything your studio needs, in one workspace
            </h2>
          </div>
          <Link
            href="/login"
            className="bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium px-5 py-2.5 rounded-full inline-flex items-center gap-1.5 transition-all self-start sm:self-auto whitespace-nowrap"
          >
            <span>Open Admin Portal</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-[#f8f9fc] border border-zinc-200/80 rounded-2xl overflow-hidden flex flex-col justify-between">
            <img
              src="/landing/hero-dashboard.jpg"
              alt="Kaishi Studio Task & Project Board"
              className="w-full h-auto block object-cover"
            />
            <div className="px-4 py-3 border-t border-zinc-200/70 bg-white flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-900">Task &amp; Project Board</span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#f8f9fc] border border-zinc-200/80 rounded-2xl overflow-hidden flex flex-col justify-between">
            <img
              src="/landing/feature-analytics.jpg"
              alt="Employee Progress Charts"
              className="w-full h-auto block object-cover"
            />
            <div className="px-4 py-3 border-t border-zinc-200/70 bg-white flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-900">Employee Progress Charts</span>
              <span className="text-emerald-700 font-medium">Real-Time Accuracy</span>
            </div>
          </div>
        </div>
      </div>
      </section>

      {/* SECTION 3: METRICS & WORKFLOW EDITORIAL CONTAINER */}
      <section id="modules" className="w-full bg-white py-14 sm:py-20">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 space-y-10">
        <div id="metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              stat: "40%",
              title: "Faster Delivery",
              desc: "Centralized task boards and direct team allocation.",
              bg: "bg-[#f3f6ff]",
              icon: FolderKanban,
            },
            {
              stat: "3×",
              title: "Clearer Velocity",
              desc: "Daily work logs paired with Git commits per member.",
              bg: "bg-[#f5f3ff]",
              icon: BarChart3,
            },
            {
              stat: "100%",
              title: "Accurate Hours",
              desc: "Automated check-in, break, and leave quota tracking.",
              bg: "bg-[#ecfdf5]",
              icon: CheckCircle2,
            },
            {
              stat: "2FA",
              title: "Role-Based Access",
              desc: "Granular feature permissions & 7-day OTP sessions.",
              bg: "bg-[#fdf4ff]",
              icon: ShieldCheck,
            },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.stat}
                className={`${m.bg} border border-zinc-200/70 rounded-2xl p-5 flex flex-col justify-between gap-5`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-3xl font-semibold tracking-tight text-zinc-900">
                    {m.stat}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-white border border-zinc-200/80 flex items-center justify-center text-zinc-800">
                    <Icon className="w-4 h-4" />
                  </span>
                </div>
                <div>
                  <div className="text-xs font-semibold text-zinc-900">{m.title}</div>
                  <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">{m.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* 3-Step Workflow */}
        <div id="workflow" className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {[
            {
              step: "01",
              title: "Verify with 2FA",
              desc: "Sign in securely with your admin email, password, and 6-digit OTP code.",
            },
            {
              step: "02",
              title: "Assign Projects & Tasks",
              desc: "Create main tasks, set target deadlines, and allocate developers cleanly.",
            },
            {
              step: "03",
              title: "Track Live Progress",
              desc: "Review individual work-hour charts, leave requests, and studio broadcasts.",
            },
          ].map((s) => (
            <div
              key={s.step}
              className="bg-[#f8f8f7] border border-zinc-200/80 rounded-2xl p-5 flex items-start gap-3.5"
            >
              <span className="w-8 h-8 rounded-full bg-[#111111] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {s.step}
              </span>
              <div>
                <h3 className="text-sm font-semibold text-zinc-900">{s.title}</h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Editorial Footer */}
        <footer className="pt-8 border-t border-zinc-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span className="text-xs text-zinc-400">
              &copy; {new Date().getFullYear()} Kaishi Innovations Inc.
            </span>
          </div>
          <Link
            href="/login"
            className="bg-[#9ed0ff] hover:bg-[#88c4ff] text-zinc-900 text-xs font-semibold px-5 py-2.5 rounded-full inline-flex items-center gap-1.5 transition-all"
          >
            <span>Admin Login</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </footer>
        </div>
      </section>
    </div>
  );
}
