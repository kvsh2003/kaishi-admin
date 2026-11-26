"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import {
  ALL_FEATURE_IDS,
  ROLE_DEFAULT_DASHBOARDS,
  ROLE_DEFAULT_FEATURES,
  getEffectiveAllowedDashboards,
  getEffectiveAllowedFeatures,
} from "@/lib/adminPermissions";

// Modular UI Components (Organized by Dashboard Folder)
import Sidebar from "@/components/kaishi-innovations/Sidebar";
import HeaderBar from "@/components/kaishi-innovations/HeaderBar";
import { BrandLogo } from "@/components/BrandLogo";
import { KaishiLoader } from "@/components/KaishiLoader";

// Tab Sections (Kaishi Innovations & Add Admin)
import AnalyticsSection from "@/components/kaishi-innovations/sections/AnalyticsSection";
import VacanciesSection from "@/components/kaishi-innovations/sections/VacanciesSection";
import ApplicationsSection from "@/components/kaishi-innovations/sections/ApplicationsSection";
import ContactsSection from "@/components/kaishi-innovations/sections/ContactsSection";
import ProjectsSection from "@/components/kaishi-innovations/sections/ProjectsSection";
import OngoingProjectsSection from "@/components/kaishi-innovations/sections/OngoingProjectsSection";
import UiDesignsSection from "@/components/kaishi-innovations/sections/UiDesignsSection";
import BlogsSection from "@/components/kaishi-innovations/sections/BlogsSection";
import AdminsSection from "@/components/add-admin/sections/AdminsSection";
import EmployeesSection from "@/components/kaishi-innovations/sections/EmployeesSection";
import LeaveRequestsSection from "@/components/kaishi-innovations/sections/LeaveRequestsSection";
import CalendarSection from "@/components/kaishi-innovations/sections/CalendarSection";
import LoginHistorySection from "@/components/kaishi-innovations/sections/LoginHistorySection";
import ShiftRemindersSection from "@/components/kaishi-innovations/sections/ShiftRemindersSection";
import SystemGuideSection from "@/components/kaishi-innovations/sections/SystemGuideSection";
import GeneratedReportsSection from "@/components/kaishi-innovations/sections/GeneratedReportsSection";
import TaskStatusSection from "@/components/kaishi-innovations/sections/TaskStatusSection";

// Modals (Kaishi Innovations & Add Admin)
import ApplicantDetailModal from "@/components/kaishi-innovations/modals/ApplicantDetailModal";
import ApplicationEmailModal, { generateDefaultApplicationEmailMessage } from "@/components/kaishi-innovations/modals/ApplicationEmailModal";
import ContactDetailModal from "@/components/kaishi-innovations/modals/ContactDetailModal";
import VacancyModal from "@/components/kaishi-innovations/modals/VacancyModal";
import UiDesignModal from "@/components/kaishi-innovations/modals/UiDesignModal";
import ProjectModal from "@/components/kaishi-innovations/modals/ProjectModal";
import OngoingProjectModal from "@/components/kaishi-innovations/modals/OngoingProjectModal";
import AdminUserModal from "@/components/add-admin/modals/AdminUserModal";
import EmployeeModal from "@/components/kaishi-innovations/modals/EmployeeModal";

export default function DashboardLayout() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const VALID_TABS = [
    "analytics",
    "system-guide",
    "employees",
    "task-status",
    "generated-reports",
    "calendar",
    "leave-requests",
    "shift-reminders",
    "ongoing-projects",
    "vacancies",
    "applications",
    "contacts",
    "projects",
    "ui-designs",
    "blogs",
    "admins",
    "login-history",
  ] as const;

  type TabType = typeof VALID_TABS[number];

  // Active Tab
  const [activeTab, setActiveTab] = useState<TabType>("analytics");

  // 1. Synchronize activeTab from browser URL query parameter and popstate (browser back/forward)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const syncTabFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as TabType | null;
      if (tabParam === "admins") {
        router.replace("/systems?view=admins");
        return;
      }
      if (tabParam && VALID_TABS.includes(tabParam)) {
        setActiveTab((prev) => (prev !== tabParam ? tabParam : prev));
      } else if (!tabParam) {
        setActiveTab("analytics");
      }
    };

    syncTabFromUrl();

    window.addEventListener("popstate", syncTabFromUrl);
    return () => {
      window.removeEventListener("popstate", syncTabFromUrl);
    };
  }, []);

  // 2. Tab change handler that updates state and browser URL with pushState
  const handleTabChange = (newTab: TabType) => {
    setActiveTab(newTab);
    if (typeof window !== "undefined") {
      const currentUrl = new URL(window.location.href);
      const currentTab = currentUrl.searchParams.get("tab") || "analytics";
      if (currentTab !== newTab) {
        currentUrl.searchParams.set("tab", newTab);
        if (newTab !== "employees") {
          currentUrl.searchParams.delete("employeeId");
          currentUrl.searchParams.delete("subtab");
        }
        window.history.pushState({ tab: newTab }, "", currentUrl.toString());
      }
    }
  };

  // Sidebar state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // State data
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [admins, setAdmins] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [generatedReports, setGeneratedReports] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [tasksCount, setTasksCount] = useState(0);
  const [doingTasksCount, setDoingTasksCount] = useState(0);

  // Ongoing Projects State
  const [ongoingProjects, setOngoingProjects] = useState<any[]>([]);
  const [ongoingProjectsLoading, setOngoingProjectsLoading] = useState(false);
  const [showOngoingProjectModal, setShowOngoingProjectModal] = useState(false);
  const [editingOngoingProjectId, setEditingOngoingProjectId] = useState<string | null>(null);
  const [ongoingProjectSubmitting, setOngoingProjectSubmitting] = useState(false);
  const [ongoingProjectForm, setOngoingProjectForm] = useState({
    title: "",
    description: "",
    assignedEmployees: [] as string[],
    mainTasks: [] as any[],
    status: "On track" as "On track" | "At risk" | "Completed" | "On hold",
    progress: 0,
    myRole: "Developer",
    nextMilestone: "V1.0 Release",
    milestoneDate: "",
    githubRepo: "",
  });

  // Employee Modal state
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null);
  const [employeeSubmitting, setEmployeeSubmitting] = useState(false);
  const [employeeErrorMsg, setEmployeeErrorMsg] = useState<string>("");
  const [employeeForm, setEmployeeForm] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
    birthday: "",
    nicNumber: "",
    mobileNumber: "",
    institute: "",
    instituteEmail: "",
    role: "Software Engineer",
    category: "DEVELOPMENT",
    position: "Full Stack Developer",
    address: "",
    employmentType: "PERMANENT",
    internDuration: "6_MONTHS",
    internStartDate: "",
    internEndDate: "",
  });

  // UI Designs Showcase State
  const [uiDesigns, setUiDesigns] = useState<any[]>([]);
  const [uiDesignsLoading, setUiDesignsLoading] = useState(false);
  const [showUiDesignModal, setShowUiDesignModal] = useState(false);
  const [editingUiDesignId, setEditingUiDesignId] = useState<string | null>(null);
  const [uiDesignSubmitting, setUiDesignSubmitting] = useState(false);
  const [uiDesignForm, setUiDesignForm] = useState({
    title: "",
    subtitle: "",
    category: "Mobile UI",
    description: "",
    link: "#",
    tagsInput: "",
  });
  const [uiDesignSelectedFile, setUiDesignSelectedFile] = useState<File | null>(null);
  const [uiDesignImagePreview, setUiDesignImagePreview] = useState<string>("");

  // Project Modal & Form state
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectSubmitting, setProjectSubmitting] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: "",
    subtitle: "",
    categoriesInput: "",
    tagLabel: "",
    tagColor: "text-purple-600 bg-purple-50 border border-purple-100",
    description: "",
    link: "",
    date: new Date().toISOString().split("T")[0],
  });
  const [projectSelectedFile, setProjectSelectedFile] = useState<File | null>(null);
  const [projectImagePreview, setProjectImagePreview] = useState<string>("");

  // Application Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [positionFilter, setPositionFilter] = useState("ALL");
  const [experienceFilter, setExperienceFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedAppIds, setSelectedAppIds] = useState<string[]>([]);

  // Client Inquiries Filter State
  const [contactSearchQuery, setContactSearchQuery] = useState("");
  const [contactServiceFilter, setContactServiceFilter] = useState("ALL");

  // Vacancy Modals state
  const [showVacancyModal, setShowVacancyModal] = useState(false);
  const [editingVacancyId, setEditingVacancyId] = useState<string | null>(null);

  // Admin Modal state
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState<string | null>(null);
  const [selectedApplicant, setSelectedApplicant] = useState<any | null>(null);
  const [selectedContact, setSelectedContact] = useState<any | null>(null);

  // Status Email Modal state
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailApplicant, setEmailApplicant] = useState<any | null>(null);
  const [emailStatus, setEmailStatus] = useState("Shortlisted");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);

  // Manual Refresh & Notification States
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState<{
    show: boolean;
    title: string;
    message: string;
    type: "success" | "error" | "info";
  }>({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  const showToastNotification = (
    title: string,
    message: string,
    type: "success" | "error" | "info" = "success"
  ) => {
    setToast({ show: true, title, message, type });
    setTimeout(() => {
      setToast({ show: false, title: "", message: "", type: "success" });
    }, 4500);
  };

  // Vacancy Form state
  const [vacancyForm, setVacancyForm] = useState({
    title: "",
    department: "Development",
    location: "100% remote",
    type: "Full-time",
    tagsInput: "Paid, 100% remote, Full-time",
    description: "",
    detailedDescription: "",
    requirements: ["3+ years of experience in relevant role"],
    endDate: "2026-10-30",
    status: "Active",
  });

  // Admin Form state
  const [adminForm, setAdminForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Admin",
    allowedDashboards: ROLE_DEFAULT_DASHBOARDS["Admin"],
    allowedFeatures: ROLE_DEFAULT_FEATURES["Admin"],
  });

  useEffect(() => {
    if (!user) return;
    const allowedDashboards = getEffectiveAllowedDashboards(
      user.role,
      user.allowedDashboards,
      user.allowedFeatures
    );
    if (!allowedDashboards.includes("innovations")) {
      router.replace("/systems");
      return;
    }
    const allowed = getEffectiveAllowedFeatures(
      user.role,
      user.allowedFeatures,
      user.allowedDashboards
    );
    if (allowed.length > 0 && !allowed.includes(activeTab)) {
      const firstInnovationsTab = VALID_TABS.find((t) => allowed.includes(t));
      if (firstInnovationsTab) {
        setActiveTab(firstInnovationsTab);
      }
    }
  }, [user, activeTab, router]);

  useEffect(() => {
    async function checkAuth() {
      const minLoadTimer = new Promise((resolve) => setTimeout(resolve, 5000));
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.success) {
          setUser(data.user);
          loadAllData(false);
          await minLoadTimer;
        } else {
          router.push("/login");
          return;
        }
      } catch (err) {
        router.push("/login");
        return;
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, []);

  // Manual refresh key to force re-render/re-fetch of active section when user clicks Refresh
  const [refreshKey, setRefreshKey] = useState(0);

  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  const fetchAnalytics = async (isSilent = false) => {
    if (!isSilent) setAnalyticsLoading(true);
    try {
      const res = await fetch("/api/analytics");
      const data = await res.json();
      if (data.success) {
        setAnalyticsData(data);
      }
    } catch (err) {
      console.error("Failed to fetch analytics", err);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const fetchOngoingProjects = async (isSilent = false) => {
    if (!isSilent) setOngoingProjectsLoading(true);
    try {
      const res = await fetch("/api/ongoing-projects");
      if (res.status === 401) return router.push("/login");
      const data = await res.json();
      if (data.success && Array.isArray(data.projects)) {
        setOngoingProjects(data.projects);
      }
    } catch (err) {
      console.error("Failed to fetch ongoing projects", err);
    } finally {
      setOngoingProjectsLoading(false);
    }
  };

  const fetchTasksStats = async () => {
    try {
      const res = await fetch("/api/tasks");
      const data = await res.json();
      if (data.success) {
        setTasksCount(data.counts?.total || data.tasks?.length || 0);
        setDoingTasksCount(data.counts?.doing || 0);
      }
    } catch (err) {
      console.error("Failed to fetch tasks stats", err);
    }
  };

  const openAddOngoingProjectModal = () => {
    setEditingOngoingProjectId(null);
    setOngoingProjectForm({
      title: "",
      description: "",
      assignedEmployees: [],
      mainTasks: [],
      status: "On track",
      progress: 0,
      myRole: "Developer",
      nextMilestone: "V1.0 Release",
      milestoneDate: "",
      githubRepo: "",
    });
    setShowOngoingProjectModal(true);
  };

  const openEditOngoingProjectModal = (proj: any) => {
    const projId = proj.id || proj._id;
    setEditingOngoingProjectId(projId);
    setOngoingProjectForm({
      title: proj.title || "",
      description: proj.description || "",
      assignedEmployees: proj.assignedEmployees || [],
      mainTasks: proj.mainTasks || [],
      status: proj.status || "On track",
      progress: proj.progress || 0,
      myRole: proj.myRole || "Developer",
      nextMilestone: proj.nextMilestone || "V1.0 Release",
      milestoneDate: proj.milestoneDate || "",
      githubRepo: proj.githubRepo || "",
    });
    setShowOngoingProjectModal(true);
  };

  const handleSaveOngoingProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setOngoingProjectSubmitting(true);
    try {
      const method = editingOngoingProjectId ? "PUT" : "POST";
      const bodyPayload = editingOngoingProjectId
        ? { id: editingOngoingProjectId, ...ongoingProjectForm }
        : ongoingProjectForm;

      const res = await fetch("/api/ongoing-projects", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setShowOngoingProjectModal(false);
        fetchOngoingProjects();
        showToastNotification(
          editingOngoingProjectId ? "Project Updated" : "Project Created",
          editingOngoingProjectId
            ? "Ongoing project details have been updated."
            : "New ongoing project created and assigned employees notified!",
          "success"
        );
      } else {
        showToastNotification(
          "Error",
          data.message || "Failed to save project",
          "error"
        );
      }
    } catch (err) {
      showToastNotification("Error", "Server error saving ongoing project", "error");
    } finally {
      setOngoingProjectSubmitting(false);
    }
  };

  const handleDeleteOngoingProject = async (id: string) => {
    if (!confirm("Are you sure you want to delete this ongoing project?")) return;
    try {
      const res = await fetch(`/api/ongoing-projects?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        fetchOngoingProjects();
        showToastNotification(
          "Project Deleted",
          "Ongoing project removed successfully",
          "info"
        );
      } else {
        showToastNotification("Error", data.message || "Failed to delete project", "error");
      }
    } catch (err) {
      showToastNotification("Error", "Server error deleting ongoing project", "error");
    }
  };

  const loadAllData = async (isSilent = false) => {
    fetchVacancies();
    fetchApplications();
    fetchContacts();
    fetchAdmins();
    fetchEmployees();
    fetchGeneratedReports();
    fetchProjects(isSilent);
    fetchOngoingProjects(isSilent);
    fetchUiDesigns(isSilent);
    fetchAnalytics(isSilent);
    fetchTasksStats();
  };

  const handleRefreshData = async () => {
    setIsRefreshing(true);
    setRefreshKey((prev) => prev + 1);
    const minRefreshTimer = new Promise((resolve) => setTimeout(resolve, 3000));
    await Promise.all([
      minRefreshTimer,
      fetchVacancies(),
      fetchApplications(),
      fetchContacts(),
      fetchAdmins(),
      fetchEmployees(),
      fetchGeneratedReports(),
      fetchProjects(true),
      fetchOngoingProjects(true),
      fetchUiDesigns(true),
      fetchAnalytics(true),
      fetchTasksStats(),
    ]);
    setIsRefreshing(false);
    showToastNotification(
      "Data Refreshed",
      "Successfully updated all dashboard data!",
      "info"
    );
  };

  const fetchUiDesigns = async (isSilent = false) => {
    if (!isSilent) setUiDesignsLoading(true);
    try {
      const res = await fetch("/api/ui-designs");
      if (res.status === 401) return router.push("/login");
      const data = await res.json();
      if (Array.isArray(data)) {
        setUiDesigns(data);
      } else if (data.success && Array.isArray(data.uiDesigns)) {
        setUiDesigns(data.uiDesigns);
      } else if (data.success && Array.isArray(data.designs)) {
        setUiDesigns(data.designs);
      }
    } catch (err) {
      console.error("Failed to fetch UI designs", err);
    } finally {
      setUiDesignsLoading(false);
    }
  };

  const openAddUiDesignModal = () => {
    setEditingUiDesignId(null);
    setUiDesignForm({
      title: "",
      subtitle: "",
      category: "Mobile UI",
      description: "",
      link: "#",
      tagsInput: "",
    });
    setUiDesignSelectedFile(null);
    setUiDesignImagePreview("");
    setShowUiDesignModal(true);
  };

  const openEditUiDesignModal = (item: any) => {
    const itemId = item.id || item._id;
    setEditingUiDesignId(itemId);
    setUiDesignForm({
      title: item.title,
      subtitle: item.subtitle || "",
      category: item.category || "Mobile UI",
      description: item.description,
      link: item.link || "#",
      tagsInput: item.tags ? item.tags.join(", ") : "",
    });
    setUiDesignSelectedFile(null);
    setUiDesignImagePreview(item.imageUrl);
    setShowUiDesignModal(true);
  };

  const handleSaveUiDesign = async (e: React.FormEvent) => {
    e.preventDefault();
    setUiDesignSubmitting(true);
    try {
      const tagsArray = uiDesignForm.tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const formData = new FormData();
      formData.append("title", uiDesignForm.title);
      formData.append("subtitle", uiDesignForm.subtitle);
      formData.append("category", uiDesignForm.category);
      formData.append("description", uiDesignForm.description);
      let cleanLink = uiDesignForm.link ? uiDesignForm.link.trim() : "";
      if (cleanLink && cleanLink !== "#" && !/^https?:\/\//i.test(cleanLink)) {
        cleanLink = `https://${cleanLink}`;
      }
      formData.append("link", cleanLink);
      formData.append("tags", JSON.stringify(tagsArray));

      if (uiDesignSelectedFile) {
        formData.append("image", uiDesignSelectedFile);
        formData.append("file", uiDesignSelectedFile);
      }

      let res;
      if (editingUiDesignId) {
        res = await fetch(`/api/ui-designs/${editingUiDesignId}`, {
          method: "PUT",
          body: formData,
        });
      } else {
        if (!uiDesignSelectedFile) {
          showToastNotification(
            "Image Required",
            "Please select a showcase preview image",
            "error"
          );
          setUiDesignSubmitting(false);
          return;
        }
        res = await fetch("/api/ui-designs", {
          method: "POST",
          body: formData,
        });
      }

      const data = await res.json();

      if (res.ok) {
        setShowUiDesignModal(false);
        fetchUiDesigns();
        showToastNotification(
          editingUiDesignId ? "Design Updated" : "Design Uploaded",
          editingUiDesignId
            ? "UI design item has been successfully updated"
            : "New UI design item added to Kaishi showcase",
          "success"
        );
      } else {
        showToastNotification(
          "Error",
          data.error || "Failed to save UI design",
          "error"
        );
      }
    } catch (err) {
      showToastNotification("Error", "Server error uploading design", "error");
    } finally {
      setUiDesignSubmitting(false);
    }
  };

  const handleDeleteUiDesign = async (id: string) => {
    if (!confirm("Are you sure you want to delete this UI design showcase item?"))
      return;
    try {
      const res = await fetch(`/api/ui-designs/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchUiDesigns();
        showToastNotification(
          "Item Deleted",
          "UI design item removed successfully",
          "info"
        );
      } else {
        showToastNotification("Error", "Failed to delete item", "error");
      }
    } catch (err) {
      showToastNotification("Error", "Server error deleting design", "error");
    }
  };

  const fetchProjects = async (isSilent = false) => {
    if (!isSilent) setProjectsLoading(true);
    try {
      const res = await fetch("/api/projects");
      if (res.status === 401) return router.push("/login");
      const data = await res.json();
      if (Array.isArray(data)) {
        setProjects(data);
      } else if (data.success && Array.isArray(data.projects)) {
        setProjects(data.projects);
      }
    } catch (err) {
      console.error("Failed to fetch projects", err);
    } finally {
      setProjectsLoading(false);
    }
  };

  const openAddProjectModal = () => {
    setEditingProjectId(null);
    setProjectForm({
      title: "",
      subtitle: "",
      categoriesInput: "",
      tagLabel: "",
      tagColor: "text-purple-600 bg-purple-50 border border-purple-100",
      description: "",
      link: "",
      date: new Date().toISOString().split("T")[0],
    });
    setProjectSelectedFile(null);
    setProjectImagePreview("");
    setShowProjectModal(true);
  };

  const openEditProjectModal = (project: any) => {
    const projId = project.id || project._id;
    setEditingProjectId(projId);
    setProjectForm({
      title: project.title,
      subtitle: project.subtitle || "",
      categoriesInput: project.categories ? project.categories.join(", ") : "",
      tagLabel: project.tagLabel || "",
      tagColor:
        project.tagColor ||
        "text-purple-600 bg-purple-50 border border-purple-100",
      description: project.description,
      link: project.link || "",
      date: project.date || new Date().toISOString().split("T")[0],
    });
    setProjectSelectedFile(null);
    setProjectImagePreview(project.image);
    setShowProjectModal(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setProjectSubmitting(true);

    try {
      const categoriesArray = projectForm.categoriesInput
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);

      const formData = new FormData();
      formData.append("title", projectForm.title);
      formData.append("subtitle", projectForm.subtitle);
      formData.append("categories", JSON.stringify(categoriesArray));
      formData.append("tagLabel", projectForm.tagLabel);
      formData.append("tagColor", projectForm.tagColor);
      formData.append("description", projectForm.description);
      let cleanLink = projectForm.link ? projectForm.link.trim() : "";
      if (cleanLink && cleanLink !== "#" && !/^https?:\/\//i.test(cleanLink)) {
        cleanLink = `https://${cleanLink}`;
      }
      formData.append("link", cleanLink);
      formData.append("date", projectForm.date || new Date().toISOString().split("T")[0]);

      if (projectSelectedFile) {
        formData.append("image", projectSelectedFile);
        formData.append("file", projectSelectedFile);
      }

      let res;
      if (editingProjectId) {
        res = await fetch(`/api/projects/${editingProjectId}`, {
          method: "PUT",
          body: formData,
        });
      } else {
        if (!projectSelectedFile) {
          showToastNotification(
            "Image Required",
            "Please select a project cover image",
            "error"
          );
          setProjectSubmitting(false);
          return;
        }
        res = await fetch("/api/projects", {
          method: "POST",
          body: formData,
        });
      }

      const data = await res.json();

      if (res.ok) {
        setShowProjectModal(false);
        fetchProjects();
        showToastNotification(
          editingProjectId ? "Project Updated" : "Project Created",
          editingProjectId
            ? "Project details have been updated"
            : "New project added to Kaishi Showcase",
          "success"
        );
      } else {
        showToastNotification(
          "Error",
          data.error || "Failed to save project",
          "error"
        );
      }
    } catch (err) {
      showToastNotification("Error", "Server error uploading project", "error");
    } finally {
      setProjectSubmitting(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchProjects();
        showToastNotification(
          "Project Deleted",
          "Project removed successfully",
          "info"
        );
      } else {
        showToastNotification("Error", "Failed to delete project", "error");
      }
    } catch (err) {
      showToastNotification("Error", "Server error deleting project", "error");
    }
  };

  const fetchVacancies = async () => {
    try {
      const res = await fetch("/api/vacancies");
      const data = await res.json();
      if (Array.isArray(data)) {
        setVacancies(data);
      } else if (data.success && Array.isArray(data.vacancies)) {
        setVacancies(data.vacancies);
      }
    } catch (err) {
      console.error("Failed to fetch vacancies", err);
    }
  };

  const fetchApplications = async () => {
    try {
      const res = await fetch("/api/applications");
      const data = await res.json();
      if (Array.isArray(data)) {
        setApplications(data);
      } else if (data.success && Array.isArray(data.applications)) {
        setApplications(data.applications);
      }
    } catch (err) {
      console.error("Failed to fetch applications", err);
    }
  };

  const fetchContacts = async () => {
    try {
      const res = await fetch("/api/contacts");
      const data = await res.json();
      if (Array.isArray(data)) {
        setContacts(data);
      } else if (data.success && Array.isArray(data.submissions)) {
        setContacts(data.submissions);
      } else if (data.success && Array.isArray(data.contacts)) {
        setContacts(data.contacts);
      }
    } catch (err) {
      console.error("Failed to fetch contacts", err);
    }
  };

  const fetchAdmins = async () => {
    try {
      const res = await fetch("/api/admins");
      const data = await res.json();
      if (Array.isArray(data)) {
        setAdmins(data);
      } else if (data.success && Array.isArray(data.admins)) {
        setAdmins(data.admins);
      }
    } catch (err) {
      console.error("Failed to fetch admin users", err);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await fetch("/api/employees");
      const data = await res.json();
      if (data.success && Array.isArray(data.employees)) {
        setEmployees(data.employees);
      }
    } catch (err) {
      console.error("Failed to fetch employees", err);
    }
  };

  const fetchGeneratedReports = async () => {
    try {
      const res = await fetch("/api/generated-reports");
      const data = await res.json();
      if (data.success && Array.isArray(data.reports)) {
        setGeneratedReports(data.reports);
      }
    } catch (err) {
      console.error("Failed to fetch generated reports", err);
    }
  };

  const openAddEmployeeModal = () => {
    setEditingEmployeeId(null);
    setEmployeeForm({
      name: "",
      email: "",
      password: "",
      age: "",
      birthday: "",
      nicNumber: "",
      mobileNumber: "",
      institute: "",
      instituteEmail: "",
      role: "Software Engineer",
      category: "DEVELOPMENT",
      position: "Full Stack Developer",
      address: "",
      employmentType: "PERMANENT",
      internDuration: "6_MONTHS",
      internStartDate: "",
      internEndDate: "",
    });
    setEmployeeErrorMsg("");
    setShowEmployeeModal(true);
  };

  const openEditEmployeeModal = (emp: any) => {
    const empId = emp.id || emp._id;
    setEditingEmployeeId(empId);
    setEmployeeForm({
      name: emp.name || "",
      email: emp.email || "",
      password: "",
      age: emp.age ? String(emp.age) : "",
      birthday: emp.birthday || "",
      nicNumber: emp.nicNumber || "",
      mobileNumber: emp.mobileNumber || "",
      institute: emp.institute || "",
      instituteEmail: emp.instituteEmail || "",
      role: emp.role || "Software Engineer",
      category: emp.category || "DEVELOPMENT",
      position: emp.position || "",
      address: emp.address || "",
      employmentType: emp.employmentType || "PERMANENT",
      internDuration: emp.internDuration || "6_MONTHS",
      internStartDate:
        emp.internStartDate ||
        (emp.createdAt
          ? new Date(emp.createdAt).toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" })
          : ""),
      internEndDate: emp.internEndDate || "",
    });
    setEmployeeErrorMsg("");
    setShowEmployeeModal(true);
  };

  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmployeeSubmitting(true);
    setEmployeeErrorMsg("");
    try {
      const method = editingEmployeeId ? "PUT" : "POST";
      const bodyPayload = editingEmployeeId
        ? { id: editingEmployeeId, ...employeeForm }
        : employeeForm;

      const res = await fetch("/api/employees", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setShowEmployeeModal(false);
        setEmployeeErrorMsg("");
        fetchEmployees();
        showToastNotification(
          editingEmployeeId ? "Employee Updated" : "Employee Registered",
          editingEmployeeId
            ? "Employee details updated successfully."
            : employeeForm.category === "NON_DEVELOPMENT"
            ? `New employee ${data.employee?.name || "record"} registered and onboarding details email sent!`
            : `New employee ${data.employee?.name || "record"} registered and credentials email sent!`,
          "success"
        );
      } else {
        const msg = data.message || "Failed to save employee record";
        setEmployeeErrorMsg(msg);
        showToastNotification("Error", msg, "error");
      }
    } catch (err: any) {
      const msg = err.message || "Server error saving employee";
      setEmployeeErrorMsg(msg);
      showToastNotification("Error", msg, "error");
    } finally {
      setEmployeeSubmitting(false);
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    if (!confirm("Are you sure you want to delete this employee record?")) return;
    try {
      const res = await fetch(`/api/employees?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        fetchEmployees();
        showToastNotification(
          "Employee Deleted",
          "Employee record removed successfully",
          "info"
        );
      } else {
        showToastNotification("Error", data.message || "Failed to delete employee", "error");
      }
    } catch (err) {
      showToastNotification("Error", "Server error deleting employee", "error");
    }
  };

  const openAddVacancyModal = () => {
    setEditingVacancyId(null);
    setVacancyForm({
      title: "",
      department: "Development",
      location: "100% remote",
      type: "Full-time",
      tagsInput: "Paid, 100% remote, Full-time",
      description: "",
      detailedDescription: "",
      requirements: ["3+ years of experience in relevant role"],
      endDate: "2026-10-30",
      status: "Active",
    });
    setShowVacancyModal(true);
  };

  const openEditVacancyModal = (v: any) => {
    setEditingVacancyId(v._id);
    setVacancyForm({
      title: v.title,
      department: v.department,
      location: v.location,
      type: v.type,
      tagsInput: v.tags ? v.tags.join(", ") : "Paid, 100% remote",
      description: v.description,
      detailedDescription: v.detailedDescription || "",
      requirements: v.requirements || [""],
      endDate: v.endDate ? v.endDate.split("T")[0] : "2026-10-30",
      status: v.status || "Active",
    });
    setShowVacancyModal(true);
  };

  const handleSaveVacancy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const tagsArray = vacancyForm.tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        title: vacancyForm.title,
        department: vacancyForm.department,
        location: vacancyForm.location,
        type: vacancyForm.type,
        tags: tagsArray,
        description: vacancyForm.description,
        detailedDescription: vacancyForm.detailedDescription,
        requirements: vacancyForm.requirements.filter(Boolean),
        endDate: vacancyForm.endDate,
        status: vacancyForm.status || "Active",
      };

      const method = editingVacancyId ? "PUT" : "POST";
      const bodyPayload = editingVacancyId
        ? { id: editingVacancyId, ...payload }
        : payload;

      const res = await fetch("/api/vacancies", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });

      if (res.ok) {
        setShowVacancyModal(false);
        fetchVacancies();
        showToastNotification(
          editingVacancyId ? "Vacancy Updated" : "Vacancy Published",
          editingVacancyId
            ? "Job vacancy details have been updated"
            : "New career position published live on Kaishi site",
          "success"
        );
      } else {
        showToastNotification("Error", "Failed to save vacancy", "error");
      }
    } catch (err) {
      showToastNotification("Error", "Server error saving vacancy", "error");
    }
  };

  const handleToggleVacancyStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "Active" ? "Closed" : "Active";
    try {
      const res = await fetch("/api/vacancies", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        fetchVacancies();
        showToastNotification(
          "Vacancy Status Updated",
          `Vacancy role is now ${newStatus}`,
          "success"
        );
      } else {
        showToastNotification("Error", data.message || "Failed to update vacancy status", "error");
      }
    } catch (err) {
      showToastNotification("Error", "Server error updating vacancy status", "error");
    }
  };

  const handleDeleteVacancy = async (id: string) => {
    if (!confirm("Are you sure you want to delete this vacancy?")) return;
    try {
      const res = await fetch(`/api/vacancies?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchVacancies();
        showToastNotification(
          "Vacancy Deleted",
          "Vacancy position removed successfully",
          "info"
        );
      } else {
        showToastNotification("Error", "Failed to delete vacancy", "error");
      }
    } catch (err) {
      showToastNotification("Error", "Server error deleting vacancy", "error");
    }
  };

  const openAddAdminModal = () => {
    setEditingAdminId(null);
    setAdminForm({
      name: "",
      email: "",
      password: "",
      role: "Admin",
      allowedDashboards: ROLE_DEFAULT_DASHBOARDS["Admin"],
      allowedFeatures: ROLE_DEFAULT_FEATURES["Admin"],
    });
    setShowAdminModal(true);
  };

  const openEditAdminModal = (adm: any) => {
    setEditingAdminId(adm._id);
    const role = adm.role || "Admin";
    const features = getEffectiveAllowedFeatures(role, adm.allowedFeatures, adm.allowedDashboards);
    const dashboards = getEffectiveAllowedDashboards(role, adm.allowedDashboards, features);
    setAdminForm({
      name: adm.name || "",
      email: adm.email || "",
      password: "",
      role,
      allowedDashboards: dashboards,
      allowedFeatures: features,
    });
    setShowAdminModal(true);
  };

  const handleSaveAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = editingAdminId ? "PUT" : "POST";
      const payload = editingAdminId ? { id: editingAdminId, ...adminForm } : adminForm;

      const res = await fetch("/api/admins", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setShowAdminModal(false);
        setEditingAdminId(null);
        setAdminForm({
          name: "",
          email: "",
          password: "",
          role: "Admin",
          allowedDashboards: ROLE_DEFAULT_DASHBOARDS["Admin"],
          allowedFeatures: ROLE_DEFAULT_FEATURES["Admin"],
        });
        fetchAdmins();
        showToastNotification(
          editingAdminId ? "User Updated" : "User Created",
          editingAdminId
            ? "Admin user updated successfully"
            : `New admin ${data.admin?.name || ''} registered successfully`,
          "success"
        );
      } else {
        showToastNotification(
          "Error",
          data.message || "Failed to save admin user",
          "error"
        );
      }
    } catch (err) {
      showToastNotification("Error", "Server error saving user", "error");
    }
  };

  const handleDeleteAdmin = async (id: string) => {
    if (!confirm("Are you sure you want to revoke and delete this admin user?"))
      return;
    try {
      const res = await fetch(`/api/admins?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        fetchAdmins();
        showToastNotification(
          "User Revoked",
          "Admin privileges revoked and account deleted",
          "info"
        );
      } else {
        showToastNotification("Error", data.message || "Failed to delete admin user", "error");
      }
    } catch (err) {
      showToastNotification("Error", "Server error deleting admin", "error");
    }
  };

  const handleUpdateContactStatus = async (id: string, status: string) => {
    try {
      const res = await fetch("/api/contacts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        fetchContacts();
        if (selectedContact && selectedContact._id === id) {
          setSelectedContact({ ...selectedContact, status });
        }
        showToastNotification(
          "Status Changed",
          `Client inquiry status set to ${status}`,
          "success"
        );
      } else {
        showToastNotification("Error", "Failed to update inquiry status", "error");
      }
    } catch (err) {
      showToastNotification("Error", "Server error updating contact", "error");
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (!confirm("Are you sure you want to delete this inquiry record?")) return;
    try {
      const res = await fetch(`/api/contacts?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchContacts();
        if (selectedContact && selectedContact._id === id) {
          setSelectedContact(null);
        }
        showToastNotification(
          "Inquiry Deleted",
          "Client inquiry record removed",
          "info"
        );
      } else {
        showToastNotification("Error", "Failed to delete inquiry", "error");
      }
    } catch (err) {
      showToastNotification("Error", "Server error deleting contact", "error");
    }
  };

  const handleDeleteApplication = async (id: string) => {
    if (!confirm("Are you sure you want to delete this candidate application?"))
      return;
    try {
      const res = await fetch(`/api/applications?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchApplications();
        if (selectedApplicant && selectedApplicant._id === id) {
          setSelectedApplicant(null);
        }
        showToastNotification(
          "Application Deleted",
          "Candidate record removed",
          "info"
        );
      } else {
        showToastNotification(
          "Error",
          "Failed to delete candidate record",
          "error"
        );
      }
    } catch (err) {
      showToastNotification("Error", "Server error deleting candidate", "error");
    }
  };

  const handleBulkDeleteApplications = async () => {
    if (selectedAppIds.length === 0) return;
    if (
      !confirm(
        `Are you sure you want to delete ${selectedAppIds.length} selected applications?`
      )
    )
      return;

    try {
      const deletePromises = selectedAppIds.map((id) =>
        fetch(`/api/applications?id=${id}`, { method: "DELETE" })
      );
      await Promise.all(deletePromises);

      fetchApplications();
      setSelectedAppIds([]);
      showToastNotification(
        "Bulk Delete Complete",
        `Successfully deleted ${selectedAppIds.length} candidate application records`,
        "info"
      );
    } catch (err) {
      showToastNotification(
        "Error",
        "Failed to complete bulk deletion",
        "error"
      );
    }
  };

  const openEmailModal = (applicant: any, status: string) => {
    setEmailApplicant(applicant);
    setEmailStatus(status);
    setEmailSubject(
      `Update regarding your job application for ${applicant.jobTitle} - Kaishi Innovation`
    );
    setEmailMessage(generateDefaultApplicationEmailMessage(applicant, status));
    setShowEmailModal(true);
  };

  const handleSendStatusEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailApplicant) return;

    setSendingEmail(true);
    try {
      const res = await fetch("/api/applications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: emailApplicant._id,
          status: emailStatus,
          emailSubject,
          emailMessage,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setShowEmailModal(false);
        fetchApplications();
        if (selectedApplicant && selectedApplicant._id === emailApplicant._id) {
          setSelectedApplicant({ ...selectedApplicant, status: emailStatus });
        }
        showToastNotification(
          "Email & Status Updated",
          `Status changed to ${emailStatus} and notification email sent to ${emailApplicant.email}`,
          "success"
        );
      } else {
        showToastNotification(
          "Error",
          data.error || "Failed to update candidate status",
          "error"
        );
      }
    } catch (err) {
      showToastNotification("Error", "Server error sending email", "error");
    } finally {
      setSendingEmail(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
    } catch (err) {
      router.push("/login");
    }
  };

  // Safe Helper functions for Order Data
  const ADDON_LABEL_MAP: Record<string, string> = {
    extra_page: "Extra Custom Pages",
    admin: "Admin CMS / Dashboard Panel",
    uiux: "Custom UI/UX Design System",
    auth: "User Auth & Roles Management",
    payment: "Payment Gateway Integration",
    seo: "Advanced SEO Optimization",
    api: "REST / GraphQL API Integration",
    chat: "Live Chat / WhatsApp Bot",
    analytics: "Custom Web Analytics Integration",
    multilingual: "Multi-Language Support (i18n)",
  };

    // Filtered Applications Logic
  const uniquePositions = Array.from(
    new Set(applications.map((app) => app.jobTitle))
  ).filter(Boolean);

  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      searchQuery === "" ||
      app.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (app.phone &&
        app.phone.toLowerCase().includes(searchQuery.toLowerCase())) ||
      app.jobTitle.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPosition =
      positionFilter === "ALL" || app.jobTitle === positionFilter;

    const matchesExperience =
      experienceFilter === "ALL" || app.experience === experienceFilter;

    const appStatus = app.status || "Pending";
    const matchesStatus =
      statusFilter === "ALL" || appStatus === statusFilter;

    return (
      matchesSearch &&
      matchesPosition &&
      matchesExperience &&
      matchesStatus
    );
  });

  const handleSelectAllApps = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedAppIds(filteredApplications.map((app) => app._id));
    } else {
      setSelectedAppIds([]);
    }
  };

  const handleSelectApp = (id: string) => {
    setSelectedAppIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExportToCSV = () => {
    const exportData =
      filteredApplications.length > 0 ? filteredApplications : applications;
    if (exportData.length === 0) return;

    const headers = [
      "Full Name",
      "Email",
      "Phone",
      "Applied Position",
      "Department",
      "Experience",
      "Status",
      "Submitted Date",
    ];

    const rows = exportData.map((app) => [
      `"${app.fullName || ""}"`,
      `"${app.email || ""}"`,
      `"${app.phone || ""}"`,
      `"${app.jobTitle || ""}"`,
      `"${app.department || ""}"`,
      `"${app.experience || ""}"`,
      `"${app.status || "Pending"}"`,
      `"${app.createdAt ? new Date(app.createdAt).toLocaleString() : ""}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8,﻿" +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `applications_export_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToastNotification(
      "Download Started",
      `Successfully exported ${exportData.length} application records to Excel/CSV!`,
      "success"
    );
  };

  const handleExportSelectedToCSV = () => {
    const selectedApps = applications.filter((app) =>
      selectedAppIds.includes(app._id)
    );
    if (selectedApps.length === 0) return;

    const headers = [
      "Full Name",
      "Email",
      "Phone",
      "Applied Position",
      "Department",
      "Experience",
      "Status",
      "Submitted Date",
    ];

    const rows = selectedApps.map((app) => [
      `"${app.fullName || ""}"`,
      `"${app.email || ""}"`,
      `"${app.phone || ""}"`,
      `"${app.jobTitle || ""}"`,
      `"${app.department || ""}"`,
      `"${app.experience || ""}"`,
      `"${app.status || "Pending"}"`,
      `"${app.createdAt ? new Date(app.createdAt).toLocaleString() : ""}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8,﻿" +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `selected_applications_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToastNotification(
      "Export Complete",
      `Exported ${selectedApps.length} selected applications`,
      "success"
    );
  };

  // Filtered Contacts Logic
  const uniqueContactServices = Array.from(
    new Set(contacts.map((c) => c.service))
  ).filter(Boolean);

  const filteredContacts = contacts.filter((c) => {
    const matchesSearch =
      contactSearchQuery === "" ||
      `${c.firstName} ${c.lastName}`
        .toLowerCase()
        .includes(contactSearchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(contactSearchQuery.toLowerCase()) ||
      (c.phone &&
        c.phone.toLowerCase().includes(contactSearchQuery.toLowerCase())) ||
      c.message.toLowerCase().includes(contactSearchQuery.toLowerCase());

    const matchesService =
      contactServiceFilter === "ALL" || c.service === contactServiceFilter;

    return matchesSearch && matchesService;
  });

  if (loading) {
    return <KaishiLoader fullScreen />;
  }

  return (
    <div className="h-[100dvh] overflow-hidden bg-white text-zinc-900 font-sans flex antialiased">
      {isRefreshing && <KaishiLoader fullScreen overlay />}

      {/* Sidebar Component */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
        user={user}
        handleLogout={handleLogout}
        vacanciesCount={vacancies.length}
        applicationsCount={applications.length}
        applicationsPendingCount={
          applications.filter((a) => a.status === "Pending").length
        }
        contactsCount={contacts.length}
        contactsNewCount={contacts.filter((c) => c.status === "New").length}
        projectsCount={projects.length}
        ongoingProjectsCount={ongoingProjects.length}
        uiDesignsCount={uiDesigns.length}
        adminsCount={admins.length}
        employeesCount={employees.length}
        generatedReportsCount={generatedReports.length}
        analyticsData={analyticsData}
        tasksCount={tasksCount}
        doingTasksCount={doingTasksCount}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto overflow-x-hidden">
        <HeaderBar
          activeTab={activeTab}
          setIsSidebarOpen={setIsSidebarOpen}
          handleRefreshData={handleRefreshData}
          isRefreshing={isRefreshing}
          openAddVacancyModal={openAddVacancyModal}
          openAddProjectModal={openAddProjectModal}
          openAddOngoingProjectModal={openAddOngoingProjectModal}
          openAddUiDesignModal={openAddUiDesignModal}
          openAddAdminModal={openAddAdminModal}
          setShowAdminModal={setShowAdminModal}
          user={user}
        />

        <main key={refreshKey} className="px-3 sm:px-6 lg:px-7 py-4 sm:py-6 flex-1 bg-white min-w-0">
          {activeTab === "analytics" && (
            <AnalyticsSection
              analyticsLoading={analyticsLoading}
              analyticsData={analyticsData}
              employees={employees}
            />
          )}

          {activeTab === "system-guide" && (
            <SystemGuideSection
              onNavigate={(tabId) => handleTabChange(tabId as TabType)}
              user={user}
            />
          )}

          {activeTab === "employees" && (
            <EmployeesSection
              employees={employees}
              user={user}
              openAddModal={openAddEmployeeModal}
              openEditModal={openEditEmployeeModal}
              handleDeleteEmployee={handleDeleteEmployee}
              ongoingProjects={ongoingProjects}
            />
          )}

          {activeTab === "task-status" && (
            <TaskStatusSection
              employees={employees}
              ongoingProjects={ongoingProjects}
            />
          )}

          {activeTab === "generated-reports" && <GeneratedReportsSection />}

          {activeTab === "calendar" && <CalendarSection employees={employees} />}

          {activeTab === "leave-requests" && <LeaveRequestsSection />}

          {activeTab === "shift-reminders" && <ShiftRemindersSection />}

          {activeTab === "ongoing-projects" && (
            <OngoingProjectsSection
              ongoingProjects={ongoingProjects}
              loading={ongoingProjectsLoading}
              employees={employees}
              openAddModal={openAddOngoingProjectModal}
              openEditModal={openEditOngoingProjectModal}
              handleDelete={handleDeleteOngoingProject}
            />
          )}

          {activeTab === "vacancies" && (
            <VacanciesSection
              vacancies={vacancies}
              openEditVacancyModal={openEditVacancyModal}
              handleToggleVacancyStatus={handleToggleVacancyStatus}
              handleDeleteVacancy={handleDeleteVacancy}
            />
          )}

          {activeTab === "applications" && (
            <ApplicationsSection
              filteredApplications={filteredApplications}
              applications={applications}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              positionFilter={positionFilter}
              setPositionFilter={setPositionFilter}
              experienceFilter={experienceFilter}
              setExperienceFilter={setExperienceFilter}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              uniquePositions={uniquePositions}
              selectedAppIds={selectedAppIds}
              setSelectedAppIds={setSelectedAppIds}
              handleSelectAllApps={handleSelectAllApps}
              handleSelectApp={handleSelectApp}
              handleBulkDeleteApplications={handleBulkDeleteApplications}
              handleExportSelectedToCSV={handleExportSelectedToCSV}
              handleExportToCSV={handleExportToCSV}
              setSelectedApplicant={setSelectedApplicant}
              openEmailModal={openEmailModal}
              handleDeleteApplication={handleDeleteApplication}
            />
          )}

          {activeTab === "contacts" && (
            <ContactsSection
              filteredContacts={filteredContacts}
              contacts={contacts}
              contactSearchQuery={contactSearchQuery}
              setContactSearchQuery={setContactSearchQuery}
              contactServiceFilter={contactServiceFilter}
              setContactServiceFilter={setContactServiceFilter}
              uniqueContactServices={uniqueContactServices}
              setSelectedContact={setSelectedContact}
              handleUpdateContactStatus={handleUpdateContactStatus}
              handleDeleteContact={handleDeleteContact}
            />
          )}

          {activeTab === "projects" && (
            <ProjectsSection
              projects={projects}
              projectsLoading={projectsLoading}
              openAddProjectModal={openAddProjectModal}
              openEditProjectModal={openEditProjectModal}
              handleDeleteProject={handleDeleteProject}
            />
          )}

          {activeTab === "ui-designs" && (
            <UiDesignsSection
              uiDesigns={uiDesigns}
              uiDesignsLoading={uiDesignsLoading}
              openAddUiDesignModal={openAddUiDesignModal}
              openEditUiDesignModal={openEditUiDesignModal}
              handleDeleteUiDesign={handleDeleteUiDesign}
            />
          )}

          {activeTab === "blogs" && <BlogsSection />}

          {activeTab === "admins" && (
            <AdminsSection
              admins={admins}
              user={user}
              openAddAdminModal={openAddAdminModal}
              onEditAdmin={openEditAdminModal}
              handleDeleteAdmin={handleDeleteAdmin}
            />
          )}

          {activeTab === "login-history" && <LoginHistorySection />}
        </main>
      </div>

      {/* MODALS */}
      <ApplicantDetailModal
        selectedApplicant={selectedApplicant}
        setSelectedApplicant={setSelectedApplicant}
        openEmailModal={openEmailModal}
      />

      <ApplicationEmailModal
        showEmailModal={showEmailModal}
        emailApplicant={emailApplicant}
        setShowEmailModal={setShowEmailModal}
        emailSubject={emailSubject}
        setEmailSubject={setEmailSubject}
        emailStatus={emailStatus}
        setEmailStatus={setEmailStatus}
        emailMessage={emailMessage}
        setEmailMessage={setEmailMessage}
        handleSendStatusEmail={handleSendStatusEmail}
        sendingEmail={sendingEmail}
      />

      <ContactDetailModal
        selectedContact={selectedContact}
        setSelectedContact={setSelectedContact}
        handleUpdateContactStatus={handleUpdateContactStatus}
        handleDeleteContact={handleDeleteContact}
      />

      <VacancyModal
        showVacancyModal={showVacancyModal}
        setShowVacancyModal={setShowVacancyModal}
        editingVacancyId={editingVacancyId}
        vacancyForm={vacancyForm}
        setVacancyForm={setVacancyForm}
        handleSaveVacancy={handleSaveVacancy}
      />

      <UiDesignModal
        showUiDesignModal={showUiDesignModal}
        setShowUiDesignModal={setShowUiDesignModal}
        editingUiDesignId={editingUiDesignId}
        uiDesignForm={uiDesignForm}
        setUiDesignForm={setUiDesignForm}
        setUiDesignSelectedFile={setUiDesignSelectedFile}
        uiDesignImagePreview={uiDesignImagePreview}
        setUiDesignImagePreview={setUiDesignImagePreview}
        handleSaveUiDesign={handleSaveUiDesign}
        uiDesignSubmitting={uiDesignSubmitting}
      />

      <ProjectModal
        showProjectModal={showProjectModal}
        setShowProjectModal={setShowProjectModal}
        editingProjectId={editingProjectId}
        projectForm={projectForm}
        setProjectForm={setProjectForm}
        setProjectSelectedFile={setProjectSelectedFile}
        projectImagePreview={projectImagePreview}
        setProjectImagePreview={setProjectImagePreview}
        handleSaveProject={handleSaveProject}
        projectSubmitting={projectSubmitting}
      />

      <OngoingProjectModal
        showModal={showOngoingProjectModal}
        setShowModal={setShowOngoingProjectModal}
        editingProjectId={editingOngoingProjectId}
        form={ongoingProjectForm}
        setForm={setOngoingProjectForm}
        handleSave={handleSaveOngoingProject}
        submitting={ongoingProjectSubmitting}
        employees={employees}
      />

      <AdminUserModal
        showAdminModal={showAdminModal}
        setShowAdminModal={setShowAdminModal}
        editingAdminId={editingAdminId}
        adminForm={adminForm}
        setAdminForm={setAdminForm}
        handleSaveAdmin={handleSaveAdmin}
      />

      <EmployeeModal
        showModal={showEmployeeModal}
        setShowModal={setShowEmployeeModal}
        editingEmployeeId={editingEmployeeId}
        employeeForm={employeeForm}
        setEmployeeForm={setEmployeeForm}
        handleSaveEmployee={handleSaveEmployee}
        submitting={employeeSubmitting}
        errorMsg={employeeErrorMsg}
        setErrorMsg={setEmployeeErrorMsg}
      />

      {/* Global Toast Notification - Renders on top of all modals and backdrops */}
      {toast.show && (
        <div
          style={{ zIndex: 999999 }}
          className={`fixed top-5 right-5 z-[999999] pointer-events-auto p-4 border shadow-lg rounded-xl transition-all duration-300 max-w-sm w-full flex items-start gap-3 bg-white text-zinc-900 transform animate-in slide-in-from-top-4 fade-in duration-300 ${
            toast.type === "error"
              ? "border-rose-200"
              : toast.type === "info"
              ? "border-sky-200"
              : "border-emerald-200"
          }`}
        >
          <div className="shrink-0 mt-0.5">
            {toast.type === "error" && <AlertCircle className="w-4 h-4 text-rose-500" />}
            {toast.type === "info" && <Info className="w-4 h-4 text-[#0090ff]" />}
            {toast.type === "success" && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          </div>
          <div className="space-y-0.5 flex-1 min-w-0">
            <div className="font-semibold text-xs text-zinc-900">
              {toast.title}
            </div>
            <div className="text-xs text-zinc-500 leading-relaxed break-words">
              {toast.message}
            </div>
          </div>
          <button
            onClick={() => setToast((prev) => ({ ...prev, show: false }))}
            className="shrink-0 text-zinc-400 hover:text-zinc-900 p-1 cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
