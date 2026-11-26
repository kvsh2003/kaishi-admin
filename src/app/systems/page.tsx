"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Eye,
  GraduationCap,
  Info,
  LayoutGrid,
  List,
  Lock,
  LogOut,
  Mail,
  Pencil,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeProvider";
import { KaishiLoader } from "@/components/KaishiLoader";
import AdminUserModal from "@/components/add-admin/modals/AdminUserModal";
import {
  ADMIN_DASHBOARDS,
  ADMIN_FEATURES,
  ALL_FEATURE_IDS,
  ROLE_DEFAULT_DASHBOARDS,
  ROLE_DEFAULT_FEATURES,
  getEffectiveAllowedDashboards,
  getEffectiveAllowedFeatures,
} from "@/lib/adminPermissions";

export default function SystemsHubPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Active Hub View: "hub" (Main System Option Cards) or "admins" (Dedicated Add Admin & Access Console)
  const [activeView, setActiveView] = useState<"hub" | "admins">("hub");

  // Admins Management State
  const [admins, setAdmins] = useState<any[]>([]);
  const [adminsLoading, setAdminsLoading] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState<string | null>(null);
  const [viewingAdmin, setViewingAdmin] = useState<any | null>(null);

  // Filters & View Controls for Admin Directory
  const [adminSearch, setAdminSearch] = useState("");
  const [adminRoleFilter, setAdminRoleFilter] = useState<string>("ALL");
  const [adminViewMode, setAdminViewMode] = useState<"grid" | "list">("grid");

  // Live Clock (Colombo Time)
  const [nowTimeStr, setNowTimeStr] = useState<string>("");

  const [adminForm, setAdminForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Admin",
    allowedDashboards: ROLE_DEFAULT_DASHBOARDS["Admin"] || ["innovations", "academy"],
    allowedFeatures: ROLE_DEFAULT_FEATURES["Admin"] || ALL_FEATURE_IDS,
  });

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

  const fetchAdmins = async (silent = false) => {
    if (!silent) setAdminsLoading(true);
    try {
      const res = await fetch("/api/admins", { cache: "no-store" });
      const data = await res.json();
      if (Array.isArray(data)) {
        setAdmins(data);
      } else if (data?.success && Array.isArray(data.admins)) {
        setAdmins(data.admins);
      }
    } catch (err) {
      console.error("Failed to fetch admin users", err);
    } finally {
      setAdminsLoading(false);
    }
  };

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Date().toLocaleTimeString("en-US", {
          timeZone: "Asia/Colombo",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        });
        setNowTimeStr(formatted);
      } catch {
        setNowTimeStr("");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.success && data?.user) {
          setUser(data.user);
          fetchAdmins();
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

  // Sync activeView ("hub" | "admins") with URL query param ?view=admins and browser back/forward
  useEffect(() => {
    if (typeof window === "undefined") return;

    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      if (params.get("view") === "admins") {
        setActiveView("admins");
      } else {
        setActiveView("hub");
      }
      if (params.get("action") === "register-admin") {
        setActiveView("admins");
        openAddAdminModal();
      }
    };

    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  const switchView = (nextView: "hub" | "admins") => {
    setActiveView(nextView);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (nextView === "admins") {
        url.searchParams.set("view", "admins");
      } else {
        url.searchParams.delete("view");
        url.searchParams.delete("action");
      }
      window.history.pushState({ view: nextView }, "", url.toString());
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleRefreshHub = async () => {
    setIsRefreshing(true);
    await fetchAdmins(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showToastNotification(
        "Synced",
        "Synchronized latest administrator accounts and role permissions.",
        "info"
      );
    }, 450);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore
    }
    router.replace("/login");
  };

  const openAddAdminModal = (presetRole: "Super Admin" | "Admin" | "HR Manager" = "Admin") => {
    setEditingAdminId(null);
    setAdminForm({
      name: "",
      email: "",
      password: "",
      role: presetRole,
      allowedDashboards: [...(ROLE_DEFAULT_DASHBOARDS[presetRole] || ["innovations", "academy"])],
      allowedFeatures: [...(ROLE_DEFAULT_FEATURES[presetRole] || ALL_FEATURE_IDS)],
    });
    setShowAdminModal(true);
  };

  const openEditAdminModal = (adm: any) => {
    setEditingAdminId(adm._id || adm.id);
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
          allowedDashboards: [...(ROLE_DEFAULT_DASHBOARDS["Admin"] || ["innovations", "academy"])],
          allowedFeatures: [...(ROLE_DEFAULT_FEATURES["Admin"] || ALL_FEATURE_IDS)],
        });
        await fetchAdmins(true);

        // If the signed-in admin edited their own permissions, refresh current user session state too
        if (
          user?.email &&
          data.admin?.email &&
          user.email.toLowerCase() === data.admin.email.toLowerCase()
        ) {
          setUser((prev: any) => ({
            ...prev,
            role: data.admin.role,
            allowedDashboards: data.admin.allowedDashboards,
            allowedFeatures: data.admin.allowedFeatures,
          }));
        }

        showToastNotification(
          editingAdminId ? "Administrator Updated" : "New Administrator Registered",
          editingAdminId
            ? "Saved allowed dashboards and accessible pages to MongoDB."
            : `${data.admin?.name || "New admin"} (${data.admin?.role || "Admin"}) registered with selected dashboard & page permissions.`,
          "success"
        );
      } else {
        showToastNotification(
          "Registration Error",
          data.message || "Failed to save administrator account",
          "error"
        );
      }
    } catch {
      showToastNotification("Server Error", "Failed to save administrator user", "error");
    }
  };

  const handleDeleteAdmin = async (id: string) => {
    if (!confirm("Are you sure you want to revoke access and delete this administrator account?"))
      return;
    try {
      const res = await fetch(`/api/admins?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        if (viewingAdmin && (viewingAdmin._id === id || viewingAdmin.id === id)) {
          setViewingAdmin(null);
        }
        await fetchAdmins(true);
        showToastNotification(
          "Access Revoked",
          "Administrator privileges revoked and account removed.",
          "info"
        );
      } else {
        showToastNotification("Error", data.message || "Failed to delete administrator", "error");
      }
    } catch {
      showToastNotification("Error", "Server error deleting administrator", "error");
    }
  };

  const roleCounts = useMemo(() => {
    const counts = {
      total: admins.length,
      superAdmin: 0,
      admin: 0,
      hrManager: 0,
    };
    admins.forEach((a) => {
      if (a.role === "Super Admin") counts.superAdmin++;
      else if (a.role === "HR Manager") counts.hrManager++;
      else counts.admin++;
    });
    return counts;
  }, [admins]);

  const filteredAdmins = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    return admins.filter((adm) => {
      const matchRole = adminRoleFilter === "ALL" || adm.role === adminRoleFilter;
      const matchSearch =
        !q ||
        (adm.name || "").toLowerCase().includes(q) ||
        (adm.email || "").toLowerCase().includes(q) ||
        (adm.role || "").toLowerCase().includes(q);
      return matchRole && matchSearch;
    });
  }, [admins, adminSearch, adminRoleFilter]);

  const currentUserFeatures = useMemo(
    () =>
      getEffectiveAllowedFeatures(
        user?.role,
        user?.allowedFeatures,
        user?.allowedDashboards
      ),
    [user]
  );

  const currentUserDashboards = useMemo(
    () =>
      getEffectiveAllowedDashboards(
        user?.role,
        user?.allowedDashboards,
        currentUserFeatures
      ),
    [user, currentUserFeatures]
  );

  const canAccessInnovations = currentUserDashboards.includes("innovations");
  const canAccessAcademy = currentUserDashboards.includes("academy");
  const canManageAdmins =
    user?.role === "Super Admin" ||
    currentUserDashboards.includes("admins") ||
    currentUserFeatures.includes("admins");

  const getInitials = (name?: string) => {
    if (!name) return "AD";
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const getRoleBadgeStyle = (role?: string) => {
    if (role === "Super Admin") {
      return {
        pill: "bg-purple-50 text-purple-700 border-purple-200/70",
        dot: "bg-purple-500",
        icon: Crown,
      };
    }
    if (role === "HR Manager") {
      return {
        pill: "bg-amber-50 text-amber-700 border-amber-200/70",
        dot: "bg-amber-500",
        icon: Users,
      };
    }
    return {
      pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
      dot: "bg-emerald-500",
      icon: ShieldCheck,
    };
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
            {activeView === "admins" && (
              <button
                type="button"
                onClick={() => switchView("hub")}
                className="px-3 py-1.5 rounded-full bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-800 border border-zinc-200/90 text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer mr-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">All Systems</span>
              </button>
            )}
            <BrandLogo />
            <span className="hidden sm:inline-flex px-2.5 py-0.5 text-[10px] font-semibold bg-[#f4f4f2] text-zinc-700 border border-zinc-200/80 rounded-full">
              {activeView === "admins" ? "Add Admin & Access Control" : "System v2"}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeView === "admins" && canManageAdmins && (
              <button
                type="button"
                onClick={() => openAddAdminModal("Admin")}
                className="px-4 py-1.5 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>+ Add Admin</span>
              </button>
            )}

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

      {/* =====================================================================
          VIEW 1: MAIN WORKSPACE HUB (RENDERED BASED ON ADMIN'S ALLOWED DASHBOARDS)
         ===================================================================== */}
      {activeView === "hub" ? (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-16 flex flex-col justify-center space-y-7">
          {/* Clean Balanced Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200/80 pb-5">
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
                Welcome back{user?.name ? `, ${user.name}` : ""}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-500">
                Select an authorized system below to open its management dashboard.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-zinc-200/90 text-[11px] font-semibold text-zinc-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>{user?.role || "Admin"}</span>
              </span>
              {nowTimeStr && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-zinc-200/90 text-[11px] font-medium text-zinc-500">
                  <Clock className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{nowTimeStr}</span>
                </span>
              )}
            </div>
          </div>

          <div
            className={`grid grid-cols-1 gap-5 items-stretch ${
              [canAccessInnovations, canAccessAcademy, canManageAdmins].filter(Boolean).length >= 3
                ? "md:grid-cols-3"
                : "md:grid-cols-2"
            }`}
          >
            {/* Option 1: Kaishi Innovations */}
            {canAccessInnovations && (
              <Link
                href="/dashboard"
                className="group bg-white border border-zinc-200/90 hover:border-zinc-900 rounded-2xl p-6 flex flex-col justify-between gap-6 transition-all shadow-xs hover:shadow-md h-full"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#111111] text-white flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-semibold whitespace-nowrap shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Active System
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-lg font-semibold text-zinc-900 tracking-tight">
                      Kaishi Innovations
                    </h2>
                    <p className="text-xs text-zinc-500 leading-relaxed min-h-[54px]">
                      Internal operations hub for ongoing projects, team directory, attendance,
                      leave requests, hiring, and employee progress analytics.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-zinc-500 inline-flex items-center gap-1.5 whitespace-nowrap truncate">
                    <ShieldCheck className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span className="truncate">{user?.role || "Admin"} Access</span>
                  </span>
                  <span className="px-4 py-2 rounded-full bg-[#111111] group-hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0">
                    <span>Open Dashboard</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </span>
                </div>
              </Link>
            )}

            {/* Option 2: Kaishi Language Academy */}
            {canAccessAcademy && (
              <Link
                href="/language-academy"
                className="group bg-white border border-zinc-200/90 hover:border-[#0090ff] rounded-2xl p-6 flex flex-col justify-between gap-6 transition-all shadow-xs hover:shadow-md h-full"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#0090ff] text-white flex items-center justify-center shrink-0">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200/70 text-[11px] font-semibold whitespace-nowrap shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0090ff]" />
                      Academy Portal
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-lg font-semibold text-zinc-900 tracking-tight">
                      Kaishi Language Academy
                    </h2>
                    <p className="text-xs text-zinc-500 leading-relaxed min-h-[54px]">
                      Dedicated academy management dashboard for courses, student batches,
                      instructors, class schedules, and academy operations.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-zinc-500 inline-flex items-center gap-1.5 whitespace-nowrap truncate">
                    <GraduationCap className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span className="truncate">Academy Workspace</span>
                  </span>
                  <span className="px-4 py-2 rounded-full bg-[#0090ff] group-hover:bg-[#007ce0] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0">
                    <span>Open Dashboard</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </span>
                </div>
              </Link>
            )}

            {/* Option 3: Add Admin (Standalone Workspace Card) */}
            {canManageAdmins && (
              <div
                onClick={() => switchView("admins")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") switchView("admins");
                }}
                className="group bg-white border border-zinc-200/90 hover:border-purple-500 rounded-2xl p-6 flex flex-col justify-between gap-6 transition-all shadow-xs hover:shadow-md cursor-pointer text-left h-full"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0">
                      <UserPlus className="w-5 h-5" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200/70 text-[11px] font-semibold whitespace-nowrap shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                      {admins.length} Authorized
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-lg font-semibold text-zinc-900 tracking-tight">
                      Add Admin
                    </h2>
                    <p className="text-xs text-zinc-500 leading-relaxed min-h-[54px]">
                      Register new administrators, choose which dashboards they can open, and assign
                      granular page permissions.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-zinc-500 inline-flex items-center gap-1.5 whitespace-nowrap truncate">
                    <Shield className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span className="truncate">Access Control Hub</span>
                  </span>
                  <span className="px-4 py-2 rounded-full bg-[#111111] group-hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0">
                    <span>Add Admin</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </span>
                </div>
              </div>
            )}
          </div>
        </main>
      ) : (
        /* =====================================================================
           VIEW 2: DEDICATED "ADD ADMIN" & ACCESS CONTROL PAGE
           ===================================================================== */
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-6">
          {/* Page Header Banner */}
          <div className="bg-white border border-zinc-200/90 rounded-2xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-2xs">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200/70 text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  <span>Access Control &amp; Registration</span>
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#f4f4f2] border border-zinc-200/80 text-[11px] font-semibold text-zinc-700">
                  {admins.length} Authorized Administrators
                </span>
                {nowTimeStr && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f8f8f7] border border-zinc-200/80 text-[11px] font-medium text-zinc-500">
                    <Clock className="w-3 h-3 text-zinc-400" />
                    <span>{nowTimeStr}</span>
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight">
                Add Admin &amp; Manage Workspace Permissions
              </h1>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Register new portal administrators, select which dashboards they can access, and
                control their allowed feature pages in MongoDB.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleRefreshHub}
                disabled={isRefreshing}
                className="px-3.5 py-2.5 rounded-full border border-zinc-200/90 bg-[#f8f8f7] hover:bg-zinc-200/70 text-zinc-700 text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>

              {canManageAdmins && (
                <button
                  type="button"
                  onClick={() => openAddAdminModal("Admin")}
                  className="px-5 py-2.5 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-semibold inline-flex items-center gap-2 transition-all cursor-pointer shadow-xs"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Add Admin</span>
                </button>
              )}
            </div>
          </div>

          {/* 4 Role Summary Filter Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div
              onClick={() => setAdminRoleFilter("ALL")}
              className={`bg-white border rounded-2xl p-4 flex flex-col justify-between gap-3 transition-all cursor-pointer ${
                adminRoleFilter === "ALL"
                  ? "border-zinc-900 shadow-xs"
                  : "border-zinc-200/90 hover:border-zinc-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Total Directory
                </span>
                <div className="w-8 h-8 rounded-xl bg-[#f4f4f2] border border-zinc-200/80 flex items-center justify-center text-zinc-800">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-semibold text-zinc-900">{roleCounts.total}</div>
                <div className="text-[11px] text-zinc-500 mt-0.5">
                  All active portal administrators
                </div>
              </div>
            </div>

            <div
              onClick={() =>
                setAdminRoleFilter(adminRoleFilter === "Super Admin" ? "ALL" : "Super Admin")
              }
              className={`bg-white border rounded-2xl p-4 flex flex-col justify-between gap-3 transition-all cursor-pointer ${
                adminRoleFilter === "Super Admin"
                  ? "border-zinc-900 shadow-xs"
                  : "border-zinc-200/90 hover:border-zinc-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200/70 text-[10px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  Super Admin
                </span>
                <span className="text-2xl font-semibold text-zinc-900">
                  {roleCounts.superAdmin}
                </span>
              </div>
              <div className="text-[11px] text-zinc-500">
                All 3 Dashboards &amp; {ALL_FEATURE_IDS.length}/{ALL_FEATURE_IDS.length} Pages
              </div>
            </div>

            <div
              onClick={() => setAdminRoleFilter(adminRoleFilter === "Admin" ? "ALL" : "Admin")}
              className={`bg-white border rounded-2xl p-4 flex flex-col justify-between gap-3 transition-all cursor-pointer ${
                adminRoleFilter === "Admin"
                  ? "border-zinc-900 shadow-xs"
                  : "border-zinc-200/90 hover:border-zinc-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[10px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Admin
                </span>
                <span className="text-2xl font-semibold text-zinc-900">{roleCounts.admin}</span>
              </div>
              <div className="text-[11px] text-zinc-500">
                Kaishi Innovations &amp; Language Academy
              </div>
            </div>

            <div
              onClick={() =>
                setAdminRoleFilter(adminRoleFilter === "HR Manager" ? "ALL" : "HR Manager")
              }
              className={`bg-white border rounded-2xl p-4 flex flex-col justify-between gap-3 transition-all cursor-pointer ${
                adminRoleFilter === "HR Manager"
                  ? "border-zinc-900 shadow-xs"
                  : "border-zinc-200/90 hover:border-zinc-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/70 text-[10px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  HR Manager
                </span>
                <span className="text-2xl font-semibold text-zinc-900">{roleCounts.hrManager}</span>
              </div>
              <div className="text-[11px] text-zinc-500">
                Team Directory, Attendance, Leaves &amp; Hiring
              </div>
            </div>
          </div>

          {/* Search, Role Filter Pills & View Switcher Toolbar */}
          <div className="bg-white border border-zinc-200/90 rounded-2xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder="Search administrator by name, email, or role..."
                className="w-full pl-9 pr-8 py-2 text-xs bg-[#f8f8f7] border border-zinc-200/90 rounded-xl outline-none focus:bg-white focus:border-zinc-900 text-zinc-900"
              />
              {adminSearch && (
                <button
                  type="button"
                  onClick={() => setAdminSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900 p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between md:justify-end gap-2">
              <div className="inline-flex items-center gap-1 bg-[#f4f4f2] p-1 rounded-full border border-zinc-200/80">
                {["ALL", "Super Admin", "Admin", "HR Manager"].map((roleOpt) => (
                  <button
                    key={roleOpt}
                    type="button"
                    onClick={() => setAdminRoleFilter(roleOpt)}
                    className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                      adminRoleFilter === roleOpt
                        ? "bg-[#111111] text-white font-semibold shadow-2xs"
                        : "text-zinc-600 hover:text-zinc-900"
                    }`}
                  >
                    {roleOpt === "ALL" ? `All (${admins.length})` : roleOpt}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center bg-[#f4f4f2] p-1 rounded-full border border-zinc-200/80">
                <button
                  type="button"
                  onClick={() => setAdminViewMode("grid")}
                  title="Card Grid View"
                  className={`p-1.5 rounded-full transition-all cursor-pointer ${
                    adminViewMode === "grid"
                      ? "bg-white text-zinc-900 shadow-2xs"
                      : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setAdminViewMode("list")}
                  title="Table Row View"
                  className={`p-1.5 rounded-full transition-all cursor-pointer ${
                    adminViewMode === "list"
                      ? "bg-white text-zinc-900 shadow-2xs"
                      : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Administrator Directory Cards / List */}
          {adminsLoading && admins.length === 0 ? (
            <div className="bg-white border border-zinc-200/90 rounded-2xl p-12 text-center text-xs text-zinc-400">
              Loading authorized administrators...
            </div>
          ) : filteredAdmins.length === 0 ? (
            <div className="bg-white border border-zinc-200/90 rounded-2xl p-10 text-center space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-[#f4f4f2] border border-zinc-200/80 flex items-center justify-center mx-auto text-zinc-500">
                <Users className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="text-sm font-semibold text-zinc-900">
                  No administrators matched your filter
                </div>
                <p className="text-xs text-zinc-500">
                  Try clearing the search query or click Add Admin to register a new user.
                </p>
              </div>
              {canManageAdmins && (
                <button
                  type="button"
                  onClick={() => openAddAdminModal("Admin")}
                  className="px-4 py-2 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add Admin</span>
                </button>
              )}
            </div>
          ) : adminViewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAdmins.map((adm) => {
                const isSelf =
                  user?.email && adm.email?.toLowerCase() === user.email?.toLowerCase();
                const badgeStyle = getRoleBadgeStyle(adm.role);
                const effFeatures = getEffectiveAllowedFeatures(
                  adm.role,
                  adm.allowedFeatures,
                  adm.allowedDashboards
                );
                const effDashboards = getEffectiveAllowedDashboards(
                  adm.role,
                  adm.allowedDashboards,
                  effFeatures
                );
                const featureLabels = ADMIN_FEATURES.filter((f) => effFeatures.includes(f.id));

                return (
                  <div
                    key={adm._id || adm.id}
                    className="bg-white border border-zinc-200/90 hover:border-zinc-300 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all shadow-2xs"
                  >
                    <div className="space-y-4">
                      {/* Card Top: Identity + Role Pill */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-xl bg-[#f4f4f2] border border-zinc-200/80 flex items-center justify-center font-semibold text-xs text-zinc-900 shrink-0">
                            {getInitials(adm.name)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h3 className="text-sm font-semibold text-zinc-900 truncate">
                                {adm.name}
                              </h3>
                              {isSelf && (
                                <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200/70 text-[9px] font-semibold shrink-0">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-zinc-500 truncate flex items-center gap-1 mt-0.5">
                              <Mail className="w-3 h-3 text-zinc-400 shrink-0" />
                              <span className="truncate">{adm.email}</span>
                            </div>
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${badgeStyle.pill}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${badgeStyle.dot}`} />
                          <span>{adm.role || "Admin"}</span>
                        </span>
                      </div>

                      {/* Workspace Access Pills */}
                      <div className="bg-[#f8f8f7] border border-zinc-200/80 rounded-xl p-3 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-zinc-700">
                            Allowed Dashboards ({effDashboards.length})
                          </span>
                          <span className="text-[10px] font-semibold text-zinc-500">
                            {effFeatures.length} / {ADMIN_FEATURES.length} Pages
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {effDashboards.includes("innovations") && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-zinc-200/90 text-[10px] font-medium text-zinc-800">
                              <Building2 className="w-3 h-3 text-zinc-600" />
                              <span>Kaishi Innovations</span>
                            </span>
                          )}
                          {effDashboards.includes("academy") && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-zinc-200/90 text-[10px] font-medium text-zinc-800">
                              <GraduationCap className="w-3 h-3 text-[#0090ff]" />
                              <span>Language Academy</span>
                            </span>
                          )}
                          {effDashboards.includes("admins") && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-zinc-200/90 text-[10px] font-medium text-zinc-800">
                              <UserPlus className="w-3 h-3 text-purple-600" />
                              <span>Add Admin</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Module Permission Preview Chips */}
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                          Granted Page Access
                        </div>
                        <div className="flex flex-wrap items-center gap-1">
                          {featureLabels.slice(0, 5).map((feat) => (
                            <span
                              key={feat.id}
                              className="px-2 py-0.5 rounded-md bg-[#f4f4f2] border border-zinc-200/70 text-[10px] font-medium text-zinc-700"
                            >
                              {feat.label}
                            </span>
                          ))}
                          {featureLabels.length > 5 && (
                            <button
                              type="button"
                              onClick={() => setViewingAdmin(adm)}
                              className="px-2 py-0.5 rounded-md bg-white hover:bg-zinc-100 border border-zinc-200 text-[10px] font-semibold text-[#0090ff] cursor-pointer"
                            >
                              +{featureLabels.length - 5} more
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Card Footer: Created Date + Actions */}
                    <div className="pt-3.5 border-t border-zinc-100 flex items-center justify-between gap-2">
                      <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" />
                        <span>
                          {adm.createdAt
                            ? new Date(adm.createdAt).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              })
                            : "Active"}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingAdmin(adm)}
                          title="View Full Permissions Profile"
                          className="px-2.5 py-1 rounded-full bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-800 border border-zinc-200/80 text-[11px] font-medium inline-flex items-center gap-1 transition-all cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View</span>
                        </button>

                        {canManageAdmins && (
                          <button
                            type="button"
                            onClick={() => openEditAdminModal(adm)}
                            title="Edit Admin & Permissions"
                            className="px-3 py-1 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-[11px] font-medium inline-flex items-center gap-1 transition-all cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        )}

                        {canManageAdmins && !isSelf && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAdmin(adm._id || adm.id)}
                            title="Revoke & Delete Admin"
                            className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Single "+ Add Admin" Quick Slot Card */}
              {canManageAdmins && (
                <button
                  type="button"
                  onClick={() => openAddAdminModal("Admin")}
                  className="group bg-[#f8f8f7] hover:bg-white border-2 border-dashed border-zinc-300 hover:border-zinc-900 rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-3 transition-all cursor-pointer min-h-[240px]"
                >
                  <div className="w-12 h-12 rounded-2xl bg-white group-hover:bg-[#111111] text-zinc-700 group-hover:text-white border border-zinc-200/90 flex items-center justify-center transition-all shadow-2xs">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div className="space-y-1 max-w-xs">
                    <div className="text-sm font-semibold text-zinc-900">Add Admin</div>
                    <p className="text-xs text-zinc-500 leading-relaxed">
                      Register a new Super Admin, Admin, or HR Manager account and choose allowed
                      dashboards &amp; pages.
                    </p>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full bg-white border border-zinc-200/90 text-[11px] font-semibold text-zinc-800 group-hover:border-zinc-900 transition-all">
                    + Add Admin
                  </span>
                </button>
              )}
            </div>
          ) : (
            /* List View */
            <div className="space-y-2.5">
              {filteredAdmins.map((adm) => {
                const isSelf =
                  user?.email && adm.email?.toLowerCase() === user.email?.toLowerCase();
                const badgeStyle = getRoleBadgeStyle(adm.role);
                const effFeatures = getEffectiveAllowedFeatures(
                  adm.role,
                  adm.allowedFeatures,
                  adm.allowedDashboards
                );
                const effDashboards = getEffectiveAllowedDashboards(
                  adm.role,
                  adm.allowedDashboards,
                  effFeatures
                );

                return (
                  <div
                    key={adm._id || adm.id}
                    className="bg-white border border-zinc-200/90 rounded-xl hover:border-zinc-300 transition-all grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70"
                  >
                    <div className="sm:col-span-4 p-3.5 flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-[#f4f4f2] border border-zinc-200/80 flex items-center justify-center font-semibold text-xs text-zinc-800 shrink-0">
                        {getInitials(adm.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-semibold text-zinc-900 truncate">
                            {adm.name}
                          </span>
                          {isSelf && (
                            <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200/70 text-[9px] font-semibold">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-zinc-400 truncate">{adm.email}</div>
                      </div>
                    </div>

                    <div className="sm:col-span-3 p-3.5 flex flex-col justify-center">
                      <div className="text-xs font-semibold text-zinc-900">
                        {effDashboards.length} Dashboards · {effFeatures.length} /{" "}
                        {ADMIN_FEATURES.length} Pages
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5 truncate">
                        {ADMIN_DASHBOARDS.filter((d) => effDashboards.includes(d.id))
                          .map((d) => d.label)
                          .join(" · ")}
                      </div>
                    </div>

                    <div className="sm:col-span-2 p-3.5 flex flex-col justify-center">
                      <div className="text-xs font-medium text-zinc-900">
                        {adm.createdAt ? new Date(adm.createdAt).toLocaleDateString() : "Active"}
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">Registered Date</div>
                    </div>

                    <div className="sm:col-span-3 p-3.5 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badgeStyle.pill}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${badgeStyle.dot}`} />
                        <span>{adm.role}</span>
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingAdmin(adm)}
                          className="px-2.5 py-1 rounded-full bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-800 text-[11px] font-medium cursor-pointer"
                        >
                          View
                        </button>
                        {canManageAdmins && (
                          <button
                            type="button"
                            onClick={() => openEditAdminModal(adm)}
                            className="px-3 py-1 bg-[#111111] hover:bg-zinc-800 text-white text-[11px] font-medium rounded-full transition-all cursor-pointer inline-flex items-center gap-1"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        )}
                        {canManageAdmins && !isSelf && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAdmin(adm._id || adm.id)}
                            className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      )}

      {/* Admin Profile & Permissions Inspector Modal */}
      {viewingAdmin && (
        <div
          onClick={() => setViewingAdmin(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-xl max-h-[90vh] shadow-xl overflow-hidden flex flex-col"
          >
            <div className="px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#111111] text-white flex items-center justify-center font-semibold text-xs shrink-0">
                  {getInitials(viewingAdmin.name)}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-zinc-900 truncate">
                    {viewingAdmin.name}
                  </h3>
                  <p className="text-[11px] text-zinc-500 truncate">{viewingAdmin.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingAdmin(null)}
                className="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-lg hover:bg-zinc-200/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto text-xs">
              <div className="grid grid-cols-3 gap-3 bg-[#f8f8f7] border border-zinc-200/80 rounded-xl p-3.5">
                <div>
                  <div className="text-[10px] font-semibold uppercase text-zinc-400">
                    Assigned Role
                  </div>
                  <div className="text-xs font-semibold text-zinc-900 mt-0.5">
                    {viewingAdmin.role || "Admin"}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold uppercase text-zinc-400">
                    Allowed Dashboards
                  </div>
                  <div className="text-xs font-semibold text-zinc-900 mt-0.5">
                    {
                      getEffectiveAllowedDashboards(
                        viewingAdmin.role,
                        viewingAdmin.allowedDashboards,
                        viewingAdmin.allowedFeatures
                      ).length
                    }{" "}
                    / {ADMIN_DASHBOARDS.length} Workspaces
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold uppercase text-zinc-400">
                    Allowed Pages
                  </div>
                  <div className="text-xs font-semibold text-zinc-900 mt-0.5">
                    {
                      getEffectiveAllowedFeatures(
                        viewingAdmin.role,
                        viewingAdmin.allowedFeatures,
                        viewingAdmin.allowedDashboards
                      ).length
                    }{" "}
                    / {ADMIN_FEATURES.length} Pages
                  </div>
                </div>
              </div>

              {/* Grouped by Dashboard */}
              {ADMIN_DASHBOARDS.map((dash) => {
                const effFeatures = getEffectiveAllowedFeatures(
                  viewingAdmin.role,
                  viewingAdmin.allowedFeatures,
                  viewingAdmin.allowedDashboards
                );
                const effDashboards = getEffectiveAllowedDashboards(
                  viewingAdmin.role,
                  viewingAdmin.allowedDashboards,
                  effFeatures
                );
                const dashEnabled = effDashboards.includes(dash.id);
                const dashFeatures = ADMIN_FEATURES.filter((f) => f.dashboard === dash.id);
                const enabledCount = dashFeatures.filter((f) =>
                  effFeatures.includes(f.id)
                ).length;

                return (
                  <div key={dash.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-zinc-900">{dash.label}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            dashEnabled
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200/70"
                              : "bg-zinc-100 text-zinc-500 border-zinc-200"
                          }`}
                        >
                          {dashEnabled ? "Dashboard Enabled" : "No Access"}
                        </span>
                      </div>
                      <span className="text-[11px] font-medium text-zinc-500">
                        {enabledCount} / {dashFeatures.length} Pages
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {dashFeatures.map((feat) => {
                        const allowed = effFeatures.includes(feat.id);
                        return (
                          <div
                            key={feat.id}
                            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border ${
                              allowed
                                ? "bg-white border-zinc-200/90 text-zinc-900 font-medium"
                                : "bg-[#f8f8f7] border-zinc-200/50 text-zinc-400 line-through"
                            }`}
                          >
                            <span className="truncate text-[11px]">{feat.label}</span>
                            {allowed ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            ) : (
                              <Lock className="w-3 h-3 text-zinc-400 shrink-0" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-6 py-3.5 bg-[#f8f8f7] border-t border-zinc-200/80 flex items-center justify-end gap-2">
              {canManageAdmins && (
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingAdmin;
                    setViewingAdmin(null);
                    openEditAdminModal(target);
                  }}
                  className="px-4 py-2 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Permissions</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewingAdmin(null)}
                className="px-4 py-2 rounded-full border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700 text-xs font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Add / Edit Registration Modal */}
      <AdminUserModal
        showAdminModal={showAdminModal}
        setShowAdminModal={setShowAdminModal}
        editingAdminId={editingAdminId}
        adminForm={adminForm}
        setAdminForm={setAdminForm}
        handleSaveAdmin={handleSaveAdmin}
      />

      {/* Toast Notification */}
      {toast.show && (
        <div
          style={{ zIndex: 999999 }}
          className={`fixed top-5 right-5 z-[999999] pointer-events-auto p-4 border shadow-lg rounded-xl transition-all duration-300 max-w-sm w-full flex items-start gap-3 bg-white text-zinc-900 ${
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
            <div className="font-semibold text-xs text-zinc-900">{toast.title}</div>
            <div className="text-xs text-zinc-500 leading-relaxed break-words">
              {toast.message}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setToast((prev) => ({ ...prev, show: false }))}
            className="shrink-0 text-zinc-400 hover:text-zinc-900 p-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
