"use client";

import React from "react";
import { Menu, RefreshCw, Plus, UserPlus, Layers, ChevronDown } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeProvider";

interface HeaderBarProps {
  activeTab: string;
  setIsSidebarOpen: (open: boolean) => void;
  handleRefreshData: () => void;
  isRefreshing: boolean;
  openAddVacancyModal: () => void;
  openAddProjectModal: () => void;
  openAddOngoingProjectModal?: () => void;
  openAddUiDesignModal: () => void;
  openAddAdminModal?: () => void;
  setShowAdminModal: (show: boolean) => void;
  user: any;
}

export default function HeaderBar({
  activeTab,
  setIsSidebarOpen,
  handleRefreshData,
  isRefreshing,
  openAddVacancyModal,
  openAddProjectModal,
  openAddOngoingProjectModal,
  openAddUiDesignModal,
  openAddAdminModal,
  setShowAdminModal,
}: HeaderBarProps) {
  const getTabMeta = () => {
    switch (activeTab) {
      case "analytics":
        return { category: "Overview", title: "Activity & Web Analytics" };
      case "system-guide":
        return { category: "Onboarding", title: "HR & Admin System Guide" };
      case "employees":
        return { category: "Team", title: "Employee Directory" };
      case "task-status":
        return { category: "Projects", title: "Studio WIP & Tasks" };
      case "generated-reports":
        return { category: "Team", title: "Operations Reports" };
      case "calendar":
        return { category: "Team", title: "Time & Attendance Schedule" };
      case "leave-requests":
        return { category: "Team", title: "Leave Requests" };
      case "shift-reminders":
        return { category: "Team", title: "Shift Reminders" };
      case "ongoing-projects":
        return { category: "Projects", title: "Ongoing Projects Schedule" };
      case "vacancies":
        return { category: "Hiring", title: "Job Vacancies" };
      case "applications":
        return { category: "Hiring", title: "Candidate Applications" };
      case "contacts":
        return { category: "Operations", title: "Client Inquiries" };
      case "projects":
        return { category: "Portfolio", title: "Projects Showcase" };
      case "ui-designs":
        return { category: "Portfolio", title: "UI Design Library" };
      case "blogs":
        return { category: "Portfolio", title: "Blogs & Articles" };
      case "admins":
        return { category: "System", title: "Admin Users" };
      case "login-history":
        return { category: "System", title: "Login Audit History" };
      default:
        return { category: "Workspace", title: "Operations Schedule" };
    }
  };

  const { category, title } = getTabMeta();

  return (
    <header className="bg-white border-b border-zinc-200/80 sticky top-0 z-30 px-3 sm:px-7 py-3 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-3">
      {/* Left Breadcrumb Header */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="p-1.5 text-zinc-700 hover:bg-zinc-100 rounded-lg md:hidden cursor-pointer shrink-0"
          aria-label="Open Navigation"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 min-w-0 text-xs sm:text-[13px]">
          <span className="text-zinc-400 font-normal hidden sm:inline truncate">
            Kaishi Studio
          </span>
          <span className="text-zinc-300 hidden sm:inline">/</span>
          <span className="text-zinc-400 font-normal hidden md:inline truncate">
            {category}
          </span>
          <span className="text-zinc-300 hidden md:inline">/</span>
          <div className="flex items-center gap-1.5 min-w-0">
            <Layers className="w-4 h-4 text-zinc-700 shrink-0 stroke-[1.75]" />
            <h2 className="font-semibold text-zinc-900 truncate">
              {title}
            </h2>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 shrink-0 hidden sm:block" />
          </div>
        </div>
      </div>

      {/* Right Pill Buttons */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <ThemeToggle variant="pill" />

        {activeTab === "ongoing-projects" && openAddOngoingProjectModal && (
          <button
            onClick={openAddOngoingProjectModal}
            className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-3 sm:px-4 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Add Ongoing Project</span>
            <span className="sm:hidden">New</span>
          </button>
        )}

        {activeTab === "vacancies" && (
          <button
            onClick={openAddVacancyModal}
            className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-3 sm:px-4 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Add Vacancy</span>
            <span className="sm:hidden">New</span>
          </button>
        )}

        {activeTab === "projects" && (
          <button
            onClick={openAddProjectModal}
            className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-3 sm:px-4 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Add Project</span>
            <span className="sm:hidden">New</span>
          </button>
        )}

        {activeTab === "ui-designs" && (
          <button
            onClick={openAddUiDesignModal}
            className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-3 sm:px-4 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Add UI Design</span>
            <span className="sm:hidden">New</span>
          </button>
        )}

        {activeTab === "admins" && (
          <button
            onClick={() => (openAddAdminModal ? openAddAdminModal() : setShowAdminModal(true))}
            className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-3 sm:px-4 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">New Admin</span>
            <span className="sm:hidden">New</span>
          </button>
        )}

        {/* Global Refresh Data Pill Button */}
        <button
          onClick={handleRefreshData}
          disabled={isRefreshing}
          title="Click to manually refresh all dashboard data"
          className="bg-[#0090ff] hover:bg-[#007ce0] text-white font-medium text-xs px-2.5 sm:px-3.5 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer transition-all shadow-2xs disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 shrink-0 ${
              isRefreshing ? "animate-spin" : ""
            }`}
          />
          <span className="hidden sm:inline">
            {isRefreshing ? "Syncing..." : "Refresh"}
          </span>
        </button>
      </div>
    </header>
  );
}
