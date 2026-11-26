"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Search,
  ArrowRight,
  Users,
  CalendarDays,
  FolderKanban,
  ListTodo,
  Briefcase,
  FileText,
  Bell,
  ShieldCheck,
  BarChart3,
  MessageSquare,
  CheckCircle2,
  Mail,
} from "lucide-react";

interface SystemGuideSectionProps {
  onNavigate?: (tabId: string) => void;
  user?: any;
}

interface GuideModule {
  id: string;
  category: "HR & Time" | "Recruitment" | "Projects & Tasks" | "System & Security";
  title: string;
  summary: string;
  icon: any;
  steps: string[];
  notes: string[];
}

const GUIDE_MODULES: GuideModule[] = [
  {
    id: "employees",
    category: "HR & Time",
    title: "Team Directory & Individual Progress",
    summary:
      "Manage all development and non-development staff, interns, credentials, and inspect each employee's individual progress charts.",
    icon: Users,
    steps: [
      "Click 'Add New Employee' to register a team member. For Interns, pick the Internship Start Date and Duration (6 or 12 months) — the end date is calculated automatically.",
      "Use the checkboxes on the left to select specific employees and click 'Broadcast Mail' to send targeted announcements only to selected staff.",
      "Click 'Dashboard' on any developer row to open their personal analytics: Daily Work Hours bar chart, Task Progress donut chart, Work Logs & Commits, Attendance, and Leave history.",
      "Use the Schedule Period bar (Today, Last 7 Days, Last 30 Days, Custom Range) to filter all charts and logs accurately.",
    ],
    notes: [
      "Sending portal credentials automatically emails login details to the employee.",
      "You can reset an employee's portal password directly from their Dashboard header.",
    ],
  },
  {
    id: "calendar",
    category: "HR & Time",
    title: "Time & Attendance Schedule",
    summary:
      "Monitor daily check-ins, breaks, net credited hours, approved self-study minutes, and resolve missing check-outs or unexpected absences.",
    icon: CalendarDays,
    steps: [
      "Pick any date on the floating mini-calendar or switch between Week / Month views to inspect team attendance.",
      "Click any attendance row to edit Check-In / Check-Out times, add/adjust approved self-study minutes, or mark a shift as Completed.",
      "If an employee forgot to check out or was absent without a leave request, you can convert an unexpected absence into an Approved Leave directly from the schedule.",
    ],
    notes: [
      "Net credited hours automatically subtract logged breaks and add approved self-study minutes.",
      "Only working weekdays (Mon–Fri) count toward expected attendance.",
    ],
  },
  {
    id: "leave-requests",
    category: "HR & Time",
    title: "Leave Requests & Monthly Quota",
    summary:
      "Review, approve, or reject employee leave applications and monitor the standard 6-working-days monthly allowance.",
    icon: CheckCircle2,
    steps: [
      "Review pending leave requests with dates, duration, reason, and current monthly leave balance.",
      "Click 'Approve' or 'Reject' — approved leaves automatically clear any matching 'Unexpected Absence' flags for those dates.",
      "Filter by 'Unexpected' to catch unexcused absences that need HR follow-up or conversion.",
    ],
    notes: [
      "Each employee has a standard quota of 6 working days per month.",
      "Pending leave counts appear as an urgent badge in the sidebar.",
    ],
  },
  {
    id: "shift-reminders",
    category: "HR & Time",
    title: "Shift Reminders & Live Status",
    summary:
      "Check who is actively working today and send instant Morning (9:00 AM) or Evening Wrap-Up (4:00 PM) email reminders.",
    icon: Bell,
    steps: [
      "View today's live work status for every developer: Check-In time, Work Logs Today, Commits Today, and Status (Active Now, In Review, Shift Completed).",
      "Click 'Remind On' to send a morning shift reminder email, or 'Remind Off' for an evening wrap-up reminder.",
    ],
    notes: [
      "Reminder emails are dispatched immediately via the configured HR mail server.",
    ],
  },
  {
    id: "ongoing-projects",
    category: "Projects & Tasks",
    title: "Ongoing Projects & Main Tasks",
    summary:
      "Create and manage active studio projects, assign developers, add main tasks with deadlines, and track team allocation.",
    icon: FolderKanban,
    steps: [
      "Click 'Add Ongoing Project' in the top bar (or 'Edit' on any project card) to set project title, milestone, target date, GitHub repo, and assigned team members.",
      "Click 'View All' in Team Allocation to inspect every assigned member's full name, role, and email without scrolling.",
      "Click '+ Add Task' on a project card to create a Main Task (Project, Title, Assigned Member from that project, and Deadline).",
      "Click 'Tasks' to expand the project drawer, view main tasks & employee sub-tasks, or delete a main task using the trash icon.",
    ],
    notes: [
      "Whenever you assign or update a project, assigned team members receive email notifications.",
      "Existing main tasks can be renamed or updated directly inside the Edit Project modal.",
    ],
  },
  {
    id: "task-status",
    category: "Projects & Tasks",
    title: "Studio WIP & Tasks Board",
    summary:
      "Monitor all divided sub-tasks across the entire studio, filter by status (Doing, To Do, Blocked, Done), and unblock bottlenecks.",
    icon: ListTodo,
    steps: [
      "Use the segmented Status bar (All, Doing, To Do, Blocked, Done) or search by employee/project to focus on specific work.",
      "Switch between Employee-grouped, Project-grouped, or Board views to review workload distribution.",
      "Check 'Blocked' items first during daily standups to see blocker reasons and reassign or resolve them.",
    ],
    notes: [
      "Task status updates sync directly with each employee's individual Progress Charts.",
    ],
  },
  {
    id: "vacancies",
    category: "Recruitment",
    title: "Job Vacancies",
    summary:
      "Publish and manage open roles (Internships, Full-Time, Part-Time) that appear on the public careers page.",
    icon: Briefcase,
    steps: [
      "Click 'Add Vacancy' in the header to create a new opening with title, track, requirements, and status.",
      "Toggle a vacancy between Open/Closed or edit its details anytime.",
    ],
    notes: [
      "Open vacancies feed directly into Candidate Applications.",
    ],
  },
  {
    id: "applications",
    category: "Recruitment",
    title: "Candidate Applications",
    summary:
      "Review incoming job applicants, inspect CVs, switch between Schedule / Grid / Table views, and send interview or status emails.",
    icon: FileText,
    steps: [
      "Use the top view switcher to browse applicants in Schedule (list), Grid (cards), or Table view.",
      "Filter by Job Position, Work Experience, or Application Status (Pending, Reviewed, Shortlisted, Rejected).",
      "Open an applicant's Details or change their status to trigger customized interview/rejection/update emails.",
    ],
    notes: [
      "Export filtered applicants to CSV anytime using the 'Export CSV' button.",
    ],
  },
  {
    id: "contacts",
    category: "Recruitment",
    title: "Client Inquiries",
    summary:
      "Read and track incoming client messages and project inquiries submitted from the public website.",
    icon: MessageSquare,
    steps: [
      "Check new inquiries marked with the badge count in the sidebar.",
      "Review client contact details and mark inquiries as handled once followed up.",
    ],
    notes: [
      "Keeps all external client leads organized separately from HR recruitment.",
    ],
  },
  {
    id: "admins",
    category: "System & Security",
    title: "Admin Users & Role Permissions (Workspace Hub)",
    summary:
      "Add or edit portal administrators (Super Admin, Admin, HR Manager) from the main Systems Workspace Hub (/systems) and choose exactly which workspaces and pages each user can access.",
    icon: ShieldCheck,
    steps: [
      "Open 'All Systems' (/systems) and click '+ Register New Admin' or switch to the 'Admin Access & Registration' console.",
      "When you select a Role (Super Admin, Admin, HR Manager), the Accessible Features checklist auto-fills recommended pages — you can also customize individual checkboxes.",
      "Only selected workspaces and pages will appear in that user's portal when they log in.",
    ],
    notes: [
      "All logins require a 6-digit 2FA email OTP and stay signed in for 7 days (1 week).",
      "Each admin's chosen theme (White, Dark, or System) is saved to their account in MongoDB.",
    ],
  },
  {
    id: "analytics",
    category: "System & Security",
    title: "Activity & Web Analytics + Reports",
    summary:
      "Monitor high-level portal traffic, operational summaries, and generated reports.",
    icon: BarChart3,
    steps: [
      "Open 'Activity & Analytics' for an executive snapshot of web views, applications, and studio metrics.",
      "Open 'Operations Reports' to review or export stored operational summaries.",
    ],
    notes: [
      "Use the blue 'Refresh' button in the top header anytime to sync fresh data from MongoDB.",
    ],
  },
];

export default function SystemGuideSection({ onNavigate, user }: SystemGuideSectionProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");

  const filteredModules = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return GUIDE_MODULES.filter((m) => {
      const matchCat = categoryFilter === "ALL" || m.category === categoryFilter;
      const matchTerm =
        !term ||
        m.title.toLowerCase().includes(term) ||
        m.summary.toLowerCase().includes(term) ||
        m.steps.some((s) => s.toLowerCase().includes(term)) ||
        m.notes.some((n) => n.toLowerCase().includes(term));
      return matchCat && matchTerm;
    });
  }, [searchTerm, categoryFilter]);

  return (
    <div className="space-y-6">
      {/* Hero Onboarding Banner */}
      <div className="bg-white border border-zinc-200/90 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f4f4f2] border border-zinc-200/80 text-[11px] font-semibold text-zinc-700">
            <span>HR &amp; Admin Onboarding Handbook · System v2</span>
          </div>
          <h2 className="text-lg sm:text-xl font-semibold text-zinc-900 tracking-tight">
            Welcome{user?.name ? `, ${user.name}` : ""} — How Kaishi Admin Works
          </h2>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Use this complete guide to learn every workflow in the portal — from onboarding new
            interns and approving leaves to tracking project tasks and sending team broadcasts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onNavigate && (
            <>
              <button
                type="button"
                onClick={() => onNavigate("employees")}
                className="px-4 py-2 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Team Directory</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate("leave-requests")}
                className="px-4 py-2 rounded-full bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-800 border border-zinc-200/80 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Leave Requests</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Daily HR Quick-Start Checklist */}
      <div className="bg-white border border-zinc-200/90 rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-zinc-700" />
            <h3 className="text-xs sm:text-sm font-semibold text-zinc-900">
              Daily HR &amp; Operations Routine (Quick Start)
            </h3>
          </div>
          <span className="text-[11px] text-zinc-400">4 Core Steps</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70">
          {[
            {
              step: "01",
              title: "Morning Check-In",
              desc: "Open Shift Reminders to see who checked in and send 9:00 AM reminders if needed.",
              tab: "shift-reminders",
            },
            {
              step: "02",
              title: "Leaves & Attendance",
              desc: "Approve pending Leave Requests and resolve any unexpected absences in Time & Attendance.",
              tab: "leave-requests",
            },
            {
              step: "03",
              title: "Review Hiring & Comms",
              desc: "Check new Candidate Applications, shortlist CVs, or send team-wide Broadcast Mails.",
              tab: "applications",
            },
            {
              step: "04",
              title: "Track Progress",
              desc: "Inspect Ongoing Projects & individual Employee Dashboards for work hours and task completion.",
              tab: "ongoing-projects",
            },
          ].map((item) => (
            <div key={item.step} className="p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#111111] text-white text-[10px] font-bold">
                  {item.step}
                </span>
                <div className="text-xs font-semibold text-zinc-900">{item.title}</div>
                <p className="text-[11px] text-zinc-500 leading-relaxed">{item.desc}</p>
              </div>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate(item.tab)}
                  className="self-start text-[11px] font-semibold text-[#0090ff] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Go to section</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-zinc-200/90 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search guide (e.g. leave, intern, OTP, broadcast, tasks)..."
            className="w-full pl-8 pr-3 py-2 text-xs bg-[#f8f8f7] border border-zinc-200/90 rounded-lg outline-none focus:bg-white focus:border-zinc-900 text-zinc-900"
          />
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 bg-[#f4f4f2] p-1 rounded-full border border-zinc-200/80">
          {["ALL", "HR & Time", "Projects & Tasks", "Recruitment", "System & Security"].map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                  categoryFilter === cat
                    ? "bg-[#111111] text-white font-semibold shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {cat === "ALL" ? "All Guides" : cat}
              </button>
            )
          )}
        </div>
      </div>

      {/* Module-by-Module Guide Cards */}
      {filteredModules.length === 0 ? (
        <div className="bg-white border border-zinc-200/90 rounded-xl p-10 text-center text-xs text-zinc-400">
          No guide topics matched &ldquo;{searchTerm}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.id}
                className="bg-white border border-zinc-200/90 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-zinc-300 transition-colors"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#f4f4f2] border border-zinc-200/80 flex items-center justify-center text-zinc-800 shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                          {mod.category}
                        </span>
                        <h3 className="text-sm font-semibold text-zinc-900 leading-snug">
                          {mod.title}
                        </h3>
                      </div>
                    </div>

                    {onNavigate && (
                      <button
                        type="button"
                        onClick={() => {
                          if (mod.id === "admins" && typeof window !== "undefined") {
                            window.location.href = "/systems?view=admins";
                            return;
                          }
                          onNavigate(mod.id);
                        }}
                        className="px-3 py-1 rounded-full bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-800 border border-zinc-200/80 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0 whitespace-nowrap"
                      >
                        <span>Open</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-zinc-500 leading-relaxed">{mod.summary}</p>

                  <div className="space-y-1.5 bg-[#f8f8f7] border border-zinc-200/70 rounded-xl p-3.5">
                    <div className="text-[11px] font-semibold text-zinc-800 mb-1">
                      How to use:
                    </div>
                    <ol className="space-y-1.5">
                      {mod.steps.map((step, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-[11.5px] text-zinc-600 leading-relaxed"
                        >
                          <span className="w-4 h-4 rounded-full bg-white border border-zinc-200 text-zinc-700 text-[9px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                {mod.notes.length > 0 && (
                  <div className="pt-2 border-t border-zinc-100 flex flex-col gap-1">
                    {mod.notes.map((note, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-1.5 text-[11px] text-zinc-500"
                      >
                        <Mail className="w-3 h-3 text-[#0090ff] shrink-0 mt-0.5 hidden" />
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                        <span>{note}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

