"use client";

import React from "react";
import { Menu, RefreshCw, Plus, UserPlus } from "lucide-react";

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
  user,
}: HeaderBarProps) {
  const getTabTitle = () => {
    switch (activeTab) {
      case "analytics":
        return "Web Analytics & Visitor IP Insights";
      case "employees":
        return "Employee Team Management";
      case "task-status":
        return "Employee Tasks & Project Assignments";
      case "generated-reports":
        return "Generated Operations Reports";
      case "calendar":
        return "Company Attendance & Events Calendar";
      case "leave-requests":
        return "Employee Leave Requests & Approvals";
      case "shift-reminders":
        return "Employee Shift & Duty Reminders";
      case "ongoing-projects":
        return "Ongoing Projects & Employee Assignment";
      case "vacancies":
        return "Job Vacancies Management";
      case "applications":
        return "Job Applications Portal";
      case "contacts":
        return "Client Consultation Inquiries";
      case "projects":
        return "Projects Showcase Management";
      case "ui-designs":
        return "UI / UX Designs Showcase";
      case "blogs":
        return "Blogs & Articles";
      case "admins":
        return "Admin Users & Access Roles";
      case "login-history":
        return "Admin & Employee Login Audit History";
      default:
        return "Kaishi Operations Hub";
    }
  };

  return (
    <header className="bg-white border-b border-zinc-200 sticky top-0 z-30 px-3 sm:px-6 md:px-8 py-3 sm:py-4 flex items-center justify-between gap-3 shadow-xs">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="p-1.5 sm:p-2 text-black hover:bg-zinc-100 md:hidden cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base md:text-lg font-black uppercase tracking-tight text-black truncate">
            {getTabTitle()}
          </h2>
          <p className="text-[11px] text-zinc-500 font-medium hidden sm:block truncate">
            Kaishi Innovations Operations Dashboard
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Action Buttons depending on Tab */}
        {activeTab === "ongoing-projects" && openAddOngoingProjectModal && (
          <button
            onClick={openAddOngoingProjectModal}
            className="bg-black hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-wider px-4 py-2 flex items-center gap-1.5 cursor-pointer shadow-md transition-all"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Add Ongoing Project</span>
          </button>
        )}

        {activeTab === "vacancies" && (
          <button
            onClick={openAddVacancyModal}
            className="bg-black hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-wider px-4 py-2 flex items-center gap-1.5 cursor-pointer shadow-md transition-all"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Add Vacancy</span>
          </button>
        )}

        {activeTab === "projects" && (
          <button
            onClick={openAddProjectModal}
            className="bg-black hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-wider px-4 py-2 flex items-center gap-1.5 cursor-pointer shadow-md transition-all"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Add Project</span>
          </button>
        )}

        {activeTab === "ui-designs" && (
          <button
            onClick={openAddUiDesignModal}
            className="bg-black hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-wider px-4 py-2 flex items-center gap-1.5 cursor-pointer shadow-md transition-all"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Add UI Design</span>
          </button>
        )}

        {activeTab === "admins" && (
          <button
            onClick={() => (openAddAdminModal ? openAddAdminModal() : setShowAdminModal(true))}
            className="bg-black hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-wider px-4 py-2 flex items-center gap-1.5 cursor-pointer shadow-md transition-all"
          >
            <UserPlus className="w-4 h-4 text-emerald-400" />
            <span>New Admin</span>
          </button>
        )}

        {/* Global Refresh Data Button */}
        <button
          onClick={handleRefreshData}
          disabled={isRefreshing}
          title="Click to manually refresh all dashboard data"
          className="bg-zinc-100 hover:bg-zinc-200 text-slate-900 font-bold text-xs uppercase tracking-wider px-3.5 py-2 border border-zinc-300 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-slate-700 ${
              isRefreshing ? "animate-spin" : ""
            }`}
          />
          <span className="hidden sm:inline">
            {isRefreshing ? "Refreshing..." : "Refresh"}
          </span>
        </button>
      </div>
    </header>
  );
}
