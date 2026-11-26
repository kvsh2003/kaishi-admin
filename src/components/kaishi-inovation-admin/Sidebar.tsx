"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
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
  ChevronDown,
  ShieldCheck,
  X,
  CalendarDays,
  FolderKanban,
  Bell,
  ListTodo,
  HelpCircle,
  LucideIcon,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeProvider";
import { BrandLogo } from "@/components/BrandLogo";
import { getEffectiveAllowedFeatures } from "@/lib/adminPermissions";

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
  isUrgent?: boolean;
}

interface NavSection {
  title?: string;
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
      items: [
        {
          id: "analytics",
          label: "Activity & Analytics",
          icon: BarChart3,
          badge: analyticsData?.summary?.totalWebViews || undefined,
        },
        {
          id: "system-guide",
          label: "System Guide",
          icon: HelpCircle,
        },
      ],
    },
    {
      items: [
        {
          id: "ongoing-projects",
          label: "Ongoing Projects",
          count: ongoingProjectsCount,
          icon: FolderKanban,
        },
        {
          id: "task-status",
          label: "Studio WIP & Tasks",
          icon: ListTodo,
          badge: doingTasksCount > 0 ? doingTasksCount : tasksCount > 0 ? tasksCount : undefined,
          isUrgent: doingTasksCount > 0,
        },
        {
          id: "employees",
          label: "Team Directory",
          count: employeesCount,
          icon: Users,
        },
        {
          id: "generated-reports",
          label: "Operations Reports",
          count: generatedReportsCount,
          icon: FileText,
        },
        {
          id: "calendar",
          label: "Time & Attendance",
          icon: CalendarDays,
        },
        {
          id: "leave-requests",
          label: "Leave Requests",
          icon: CalendarDays,
          badge: leaveRequestsPendingCount > 0 ? leaveRequestsPendingCount : undefined,
          isUrgent: leaveRequestsPendingCount > 0,
        },
        {
          id: "shift-reminders",
          label: "Shift Reminders",
          icon: Bell,
        },
      ],
    },
    {
      items: [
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
          badge: applicationsPendingCount > 0 ? applicationsPendingCount : applicationsCount,
          isUrgent: applicationsPendingCount > 0,
        },
        {
          id: "contacts",
          label: "Client Inquiries",
          count: contactsCount,
          icon: MessageSquare,
          badge: contactsNewCount > 0 ? contactsNewCount : contactsCount,
          isUrgent: contactsNewCount > 0,
        },
      ],
    },
    {
      items: [
        {
          id: "projects",
          label: "Projects Showcase",
          count: projectsCount,
          icon: FolderGit2,
        },
        {
          id: "ui-designs",
          label: "UI Design Library",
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

  const allowedFeatures = getEffectiveAllowedFeatures(
    user?.role,
    user?.allowedFeatures
  );

  const visibleSections = navSections
    .map((sec) => ({
      ...sec,
      items: sec.items.filter((item) => allowedFeatures.includes(item.id)),
    }))
    .filter((sec) => sec.items.length > 0);

  const getInitials = (name?: string) => {
    if (!name) return "KA";
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/25 z-40 md:hidden backdrop-blur-[1px]"
        />
      )}

      {/* Sidebar Container - Studio Light Theme (#f4f4f2) */}
      <aside
        className={`fixed md:sticky top-0 h-screen shrink-0 inset-y-0 left-0 z-50 bg-[#f4f4f2] text-zinc-800 flex flex-col justify-between transition-all duration-300 overflow-hidden border-r border-zinc-200/80 ${
          isSidebarCollapsed ? "w-16" : "w-60 sm:w-64"
        } ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div
          className={`${
            isSidebarCollapsed ? "px-2 py-3.5" : "px-3.5 py-4"
          } flex flex-col min-h-0 flex-1 overflow-hidden`}
        >
          {/* Header & Workspace Profile (Matches "VK Velora Klein / Alice Lee") */}
          <div className="shrink-0 pb-3.5 mb-2 border-b border-zinc-200/80">
            {isSidebarCollapsed ? (
              <div className="flex flex-col items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsSidebarCollapsed(false)}
                  title="Expand Sidebar"
                  className="cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <BrandLogo compact />
                </button>
                <button
                  onClick={() => setIsSidebarCollapsed(false)}
                  className="w-7 h-7 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/60 rounded-md hidden md:flex items-center justify-center cursor-pointer transition-colors"
                  title="Expand Sidebar"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-1 text-zinc-500 hover:text-zinc-900 rounded-md md:hidden cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-2 px-1">
                <div className="flex items-center justify-between gap-2">
                  <BrandLogo className="min-w-0 flex-1" />

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setIsSidebarCollapsed(true)}
                      className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60 rounded-md hidden md:flex items-center justify-center cursor-pointer transition-colors"
                      title="Collapse Sidebar"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setIsSidebarOpen(false)}
                      className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/60 rounded-md md:hidden cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] text-zinc-500 truncate leading-tight">
                    {user?.name || "Admin Portal"}
                  </p>
                  <span className="px-1.5 py-0.5 text-[9px] font-semibold bg-zinc-200/80 text-zinc-700 rounded-full shrink-0">
                    System v2
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Categorized Navigation Menu */}
          <nav className="flex-1 min-h-0 overflow-y-auto scrollbar-none space-y-2 pr-0.5">
            {visibleSections.map((section, idx) => (
              <div
                key={idx}
                className={
                  idx > 0
                    ? "pt-2 border-t border-zinc-200/80 space-y-0.5"
                    : "space-y-0.5"
                }
              >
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
                      className={`w-full flex items-center transition-all duration-150 cursor-pointer relative group ${
                        isSidebarCollapsed
                          ? "justify-center h-9 rounded-lg"
                          : "justify-between px-2.5 py-2 rounded-lg text-[13px]"
                      } ${
                        isActive
                          ? "bg-[#e6e6e3] text-zinc-950 font-medium"
                          : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200/50 font-normal"
                      }`}
                      title={isSidebarCollapsed ? navItem.label : undefined}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <IconComponent
                          className={`shrink-0 stroke-[1.75] ${
                            isSidebarCollapsed ? "w-4 h-4" : "w-4 h-4"
                          } ${
                            isActive
                              ? "text-zinc-900"
                              : "text-zinc-500 group-hover:text-zinc-800"
                          }`}
                        />
                        {!isSidebarCollapsed && (
                          <span className="truncate text-left">{navItem.label}</span>
                        )}
                      </div>

                      {!isSidebarCollapsed &&
                        badgeValue !== undefined &&
                        badgeValue !== 0 && (
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full min-w-[18px] text-center shrink-0 transition-all leading-none ${
                              navItem.isUrgent
                                ? "bg-[#e5484d] text-white"
                                : isActive
                                ? "bg-zinc-300/90 text-zinc-800"
                                : "bg-zinc-200/80 text-zinc-500"
                            }`}
                          >
                            {badgeValue}
                          </span>
                        )}

                      {/* Notification Dot when collapsed */}
                      {isSidebarCollapsed &&
                        typeof badgeValue === "number" &&
                        badgeValue > 0 && (
                          <span
                            className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${
                              navItem.isUrgent ? "bg-[#e5484d]" : "bg-zinc-500"
                            }`}
                          />
                        )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Footer Theme Switcher & Sign Out */}
        <div className="shrink-0 p-3 border-t border-zinc-200/80 bg-[#f4f4f2] space-y-2">
          <Link
            href="/systems"
            className={`w-full flex items-center gap-2 rounded-lg text-zinc-700 hover:text-zinc-950 hover:bg-zinc-200/60 text-xs font-medium transition-all ${
              isSidebarCollapsed ? "w-9 h-9 mx-auto justify-center p-0" : "px-2.5 py-2"
            }`}
            title="All Systems"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            {!isSidebarCollapsed && <span>All Systems</span>}
          </Link>

          {isSidebarCollapsed ? (
            <div className="flex justify-center">
              <ThemeToggle variant="icon" />
            </div>
          ) : (
            <ThemeToggle variant="segmented" />
          )}

          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-2.5 rounded-lg text-zinc-600 hover:text-rose-600 hover:bg-rose-50/80 text-[13px] font-medium cursor-pointer transition-all ${
              isSidebarCollapsed ? "w-9 h-9 mx-auto justify-center p-0" : "px-2.5 py-2"
            }`}
            title={isSidebarCollapsed ? "Sign Out" : undefined}
          >
            <LogOut className="w-4 h-4 shrink-0 stroke-[1.75]" />
            {!isSidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
