"use client";

import React from "react";
import {
  Briefcase,
  Users,
  FileText,
  LogOut,
  FolderGit2,
  BookOpen,
  MessageSquare,
  Layout,
  BarChart3,
  ChevronRight,
  ShieldCheck,
  X,
  CalendarDays,
  FolderKanban,
  Bell,
  Activity,
  ListTodo,
  LucideIcon,
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean) => void;
  user: any;
  handleLogout: () => void;
  vacanciesCount: number;
  applicationsCount: number;
  applicationsPendingCount: number;
  contactsCount: number;
  contactsNewCount: number;
  projectsCount: number;
  ongoingProjectsCount?: number;
  leaveRequestsPendingCount?: number;
  uiDesignsCount: number;
  adminsCount: number;
  employeesCount: number;
  generatedReportsCount?: number;
  analyticsData: any;
  tasksCount?: number;
  doingTasksCount?: number;
}

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  count?: number;
  badge?: any;
  badgeColor?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  isSidebarOpen,
  setIsSidebarOpen,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  user,
  handleLogout,
  vacanciesCount,
  applicationsCount,
  applicationsPendingCount,
  contactsCount,
  contactsNewCount,
  projectsCount,
  ongoingProjectsCount = 0,
  leaveRequestsPendingCount = 0,
  uiDesignsCount,
  adminsCount,
  employeesCount,
  generatedReportsCount = 0,
  analyticsData,
  tasksCount = 0,
  doingTasksCount = 0,
}: SidebarProps) {
  const navSections: NavSection[] = [
    {
      title: "ANALYTICS & OVERVIEW",
      items: [
        {
          id: "analytics",
          label: "Web & IP Analytics",
          icon: BarChart3,
          badge: analyticsData?.summary?.totalWebViews || 0,
          badgeColor: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
        },
      ],
    },
    {
      title: "TEAM & ATTENDANCE",
      items: [
        {
          id: "employees",
          label: "Employees",
          count: employeesCount,
          icon: Users,
        },
        {
          id: "task-status",
          label: "Tasks & Work Status",
          icon: ListTodo,
          badge: doingTasksCount > 0 ? `${doingTasksCount} doing` : undefined,
          badgeColor: "bg-blue-500/20 text-blue-400 border-blue-500/30 animate-pulse",
        },
        {
          id: "generated-reports",
          label: "Generated Reports",
          count: generatedReportsCount,
          icon: FileText,
        },
        {
          id: "calendar",
          label: "Attendance Calendar",
          icon: CalendarDays,
        },
        {
          id: "leave-requests",
          label: "Leave Requests",
          icon: CalendarDays,
          badge: leaveRequestsPendingCount,
          badgeColor:
            leaveRequestsPendingCount > 0
              ? "bg-amber-500/20 text-amber-400 border-amber-500/30 animate-pulse"
              : undefined,
        },
        {
          id: "shift-reminders",
          label: "Shift Reminders",
          icon: Bell,
        },
      ],
    },
    {
      title: "OPERATIONS & HIRING",
      items: [
        {
          id: "ongoing-projects",
          label: "Ongoing Projects",
          count: ongoingProjectsCount,
          icon: FolderKanban,
        },
        {
          id: "vacancies",
          label: "Job Vacancies",
          count: vacanciesCount,
          icon: Briefcase,
        },
        {
          id: "applications",
          label: "Applications",
          count: applicationsCount,
          icon: FileText,
          badge: applicationsPendingCount,
          badgeColor:
            applicationsPendingCount > 0
              ? "bg-emerald-500 text-slate-950 font-black border-emerald-400"
              : undefined,
        },
        {
          id: "contacts",
          label: "Client Inquiries",
          count: contactsCount,
          icon: MessageSquare,
          badge: contactsNewCount,
          badgeColor:
            contactsNewCount > 0
              ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/30 animate-pulse"
              : undefined,
        },
      ],
    },
    {
      title: "PORTFOLIO & CONTENT",
      items: [
        {
          id: "projects",
          label: "Projects Showcase",
          count: projectsCount,
          icon: FolderGit2,
        },
        {
          id: "ui-designs",
          label: "UI Designs",
          count: uiDesignsCount,
          icon: Layout,
        },
        {
          id: "blogs",
          label: "Blogs & Articles",
          icon: BookOpen,
        },
      ],
    },
    {
      title: "SYSTEM & ACCESS",
      items: [
        {
          id: "admins",
          label: "Admin Users",
          count: adminsCount,
          icon: ShieldCheck,
        },
        {
          id: "login-history",
          label: "Login History",
          icon: ShieldCheck,
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/70 z-40 md:hidden backdrop-blur-sm"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:sticky top-0 h-screen shrink-0 inset-y-0 left-0 z-50 bg-slate-950 text-white flex flex-col justify-between transition-all duration-300 shadow-2xl overflow-hidden border-r border-slate-800/60 ${
          isSidebarCollapsed ? "w-20" : "w-72 sm:w-76 md:w-80"
        } ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div
          className={`${
            isSidebarCollapsed ? "px-2 py-4" : "p-4 sm:p-5"
          } flex flex-col min-h-0 flex-1 overflow-hidden`}
        >
          {/* Header & Brand Logo */}
          <div className="shrink-0 border-b border-slate-800/80 pb-4 mb-3">
            {isSidebarCollapsed ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center font-black text-slate-950 text-xl shadow-lg shadow-emerald-500/20">
                  K
                </div>
                <button
                  onClick={() => setIsSidebarCollapsed(false)}
                  className="w-8 h-8 text-zinc-400 hover:text-white bg-slate-900/90 hover:bg-slate-800 border border-slate-800 rounded-lg hidden md:flex items-center justify-center cursor-pointer transition-colors shadow-xs"
                  title="Expand Sidebar"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-1.5 text-zinc-400 hover:text-white bg-slate-900 border border-slate-800 rounded-lg md:hidden cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center font-black text-slate-950 text-xl shadow-lg shadow-emerald-500/20">
                    K
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-lg tracking-tight uppercase text-white">
                        KAISHI
                      </span>
                      <span className="bg-emerald-500 text-slate-950 text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md shadow-xs">
                        HQ
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-400 font-mono tracking-widest uppercase mt-0.5 flex items-center gap-1">
                      ADMIN OPERATIONS HUB
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setIsSidebarCollapsed(true)}
                  className="p-2 text-zinc-400 hover:text-white bg-slate-900/90 hover:bg-slate-800 border border-slate-800 rounded-lg hidden md:flex items-center justify-center cursor-pointer transition-colors shadow-xs"
                  title="Collapse Sidebar"
                >
                  <ChevronRight className="w-4 h-4 rotate-180" />
                </button>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-2 text-zinc-400 hover:text-white bg-slate-900 border border-slate-800 rounded-lg md:hidden cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Logged in User Card */}
          {user && (
            <div className="shrink-0 mb-3">
              {isSidebarCollapsed ? (
                <div
                  className="w-10 h-10 mx-auto rounded-xl bg-slate-900/90 border border-slate-800/90 text-emerald-400 font-bold flex items-center justify-center text-sm shadow-inner relative group"
                  title={`${user.name} (${user.role || "Super Admin"})`}
                >
                  {user.name ? user.name.charAt(0).toUpperCase() : "A"}
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-slate-950 animate-pulse" />
                </div>
              ) : (
                <div className="bg-slate-900/80 border border-slate-800/90 rounded-xl p-3 flex items-center justify-between shadow-inner">
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-xs shrink-0">
                      {user.name ? user.name.charAt(0).toUpperCase() : "A"}
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-bold uppercase text-white truncate tracking-wide">
                        {user.name}
                      </div>
                      <div className="text-[10px] text-emerald-400 font-mono flex items-center gap-1.5 mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                        <span>{user.role || "Super Admin"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0">
                    <Activity className="w-3 h-3 text-emerald-400" />
                    <span>LIVE</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Categorized Navigation Menu */}
          <nav className="space-y-3 flex-1 min-h-0 overflow-y-auto scrollbar-none pr-0.5">
            {navSections.map((section, idx) => (
              <div key={idx} className="space-y-1">
                {!isSidebarCollapsed ? (
                  <div className="text-[10px] font-black uppercase text-zinc-500 tracking-widest px-3 pt-2 pb-1">
                    {section.title}
                  </div>
                ) : (
                  idx > 0 && <div className="border-t border-slate-800/60 my-2 mx-2" />
                )}

                {section.items.map((navItem) => {
                  const IconComponent = navItem.icon;
                  const isActive = activeTab === navItem.id;
                  const badgeValue = navItem.badge ?? navItem.count;

                  return (
                    <button
                      key={navItem.id}
                      onClick={() => {
                        setActiveTab(navItem.id as any);
                        setIsSidebarOpen(false);
                      }}
                      className={`w-full flex items-center transition-all duration-200 cursor-pointer relative group ${
                        isSidebarCollapsed
                          ? "justify-center h-11 rounded-xl"
                          : "justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider"
                      } ${
                        isActive
                          ? "bg-emerald-500 text-slate-950 font-extrabold shadow-lg shadow-emerald-500/20"
                          : "text-zinc-400 hover:text-white hover:bg-slate-900/90"
                      }`}
                      title={isSidebarCollapsed ? navItem.label : undefined}
                    >
                      <div className="flex items-center gap-3 truncate">
                        <IconComponent
                          className={`shrink-0 ${
                            isSidebarCollapsed ? "w-5 h-5" : "w-4 h-4"
                          } ${
                            isActive
                              ? "text-slate-950"
                              : "text-zinc-400 group-hover:text-white"
                          }`}
                        />
                        {!isSidebarCollapsed && (
                          <span className="truncate text-left">{navItem.label}</span>
                        )}
                      </div>

                      {!isSidebarCollapsed && badgeValue !== undefined && (
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border shrink-0 transition-all ${
                            isActive
                              ? "bg-slate-950 text-emerald-400 border-slate-950"
                              : navItem.badgeColor ||
                                (typeof badgeValue === "number" && badgeValue > 0
                                  ? "bg-slate-900 text-emerald-400 border-slate-800"
                                  : "bg-slate-900/50 text-zinc-500 border-slate-800/50")
                          }`}
                        >
                          {badgeValue}
                        </span>
                      )}

                      {/* Notification Dot when collapsed */}
                      {isSidebarCollapsed &&
                        typeof badgeValue === "number" &&
                        badgeValue > 0 && (
                          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-slate-950 animate-pulse" />
                        )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Footer Sign Out */}
        <div className="shrink-0 p-3 sm:p-4 border-t border-slate-800/80 bg-slate-950/60">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center justify-center gap-2 rounded-xl bg-rose-950/30 hover:bg-rose-900/60 text-rose-300 border border-rose-900/40 text-xs font-bold uppercase tracking-wider cursor-pointer transition-all shadow-xs ${
              isSidebarCollapsed ? "w-10 h-10 mx-auto p-0" : "p-2.5"
            }`}
            title={isSidebarCollapsed ? "Sign Out" : undefined}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isSidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
