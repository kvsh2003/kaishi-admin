"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  UserPlus,
  Search,
  Building2,
  Mail,
  UserCheck,
  Edit2,
  Trash2,
  MapPin,
  Briefcase,
  Eye,
  X,
  Clock,
  Calendar,
  FolderGit2,
  CheckSquare,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  CalendarCheck,
  CalendarX,
  Coffee,
  BookOpen,
  TrendingUp,
  Loader2,
  ExternalLink,
  Check,
  Shield,
  ArrowLeft,
  EyeOff,
} from "lucide-react";
import BroadcastEmailModal from "@/components/kaishi-inovation-admin/modals/BroadcastEmailModal";
import { validatePassword } from "@/lib/validation";

interface EmployeesSectionProps {
  employees: any[];
  user: any;
  openAddModal: () => void;
  openEditModal: (employee: any) => void;
  handleDeleteEmployee: (id: string) => void;
  ongoingProjects?: any[];
}

export default function EmployeesSection({
  employees,
  user,
  openAddModal,
  openEditModal,
  handleDeleteEmployee,
  ongoingProjects = [],
}: EmployeesSectionProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "worklogs" | "tasks" | "commits" | "attendance" | "projects" | "personal" | "leaves">("overview");

  // Synchronize employee dashboard navigation with browser URL
  const handleOpenEmployeeDashboard = (emp: any, subtab = "overview") => {
    setSelectedEmployee(emp);
    setActiveTab(subtab as any);
    if (typeof window !== "undefined") {
      const currentUrl = new URL(window.location.href);
      currentUrl.searchParams.set("tab", "employees");
      currentUrl.searchParams.set("employeeId", String(emp.id || emp._id || emp.email));
      if (subtab && subtab !== "overview") {
        currentUrl.searchParams.set("subtab", subtab);
      } else {
        currentUrl.searchParams.delete("subtab");
      }
      window.history.pushState(
        { employeeId: String(emp.id || emp._id || emp.email), subtab },
        "",
        currentUrl.toString()
      );
    }
  };

  const handleCloseEmployeeDashboard = () => {
    setSelectedEmployee(null);
    if (typeof window !== "undefined") {
      const currentUrl = new URL(window.location.href);
      currentUrl.searchParams.delete("employeeId");
      currentUrl.searchParams.delete("subtab");
      window.history.pushState({}, "", currentUrl.toString());
    }
  };

  const handleSubTabChange = (newSubTab: any) => {
    setActiveTab(newSubTab);
    if (typeof window !== "undefined" && selectedEmployee) {
      const currentUrl = new URL(window.location.href);
      if (newSubTab && newSubTab !== "overview") {
        currentUrl.searchParams.set("subtab", newSubTab);
      } else {
        currentUrl.searchParams.delete("subtab");
      }
      window.history.replaceState(
        { employeeId: String(selectedEmployee.id || selectedEmployee._id || selectedEmployee.email), subtab: newSubTab },
        "",
        currentUrl.toString()
      );
    }
  };

  // Synchronize employee dashboard and subtab from URL query parameters & popstate
  useEffect(() => {
    if (typeof window === "undefined") return;

    const syncEmployeeFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      const empIdParam = params.get("employeeId");
      const subtabParam = params.get("subtab");

      if (tabParam === "employees" && empIdParam && Array.isArray(employees) && employees.length > 0) {
        const found = employees.find(
          (e) =>
            String(e.id || e._id) === empIdParam ||
            String(e.email).toLowerCase() === empIdParam.toLowerCase()
        );
        if (found) {
          setSelectedEmployee(found);
          const validSubtabs = [
            "overview",
            "worklogs",
            "tasks",
            "commits",
            "attendance",
            "projects",
            "personal",
            "leaves",
          ];
          if (subtabParam && validSubtabs.includes(subtabParam)) {
            setActiveTab(subtabParam as any);
          }
        }
      } else if (!empIdParam) {
        setSelectedEmployee((prev: any) => (prev ? null : prev));
      }
    };

    syncEmployeeFromUrl();

    window.addEventListener("popstate", syncEmployeeFromUrl);
    return () => {
      window.removeEventListener("popstate", syncEmployeeFromUrl);
    };
  }, [employees]);

  // Broadcast Email Modal state
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
  const [initialModalEmployees, setInitialModalEmployees] = useState<any[]>([]);
  const [tableSelectedEmployees, setTableSelectedEmployees] = useState<any[]>([]);
  const [projectsList, setProjectsList] = useState<any[]>(ongoingProjects || []);

  useEffect(() => {
    if (ongoingProjects && ongoingProjects.length > 0) {
      setProjectsList(ongoingProjects);
    } else {
      fetch("/api/ongoing-projects")
        .then((r) => r.json())
        .then((d) => {
          if (d.success && Array.isArray(d.projects)) {
            setProjectsList(d.projects);
          }
        })
        .catch(() => {});
    }
  }, [ongoingProjects]);

  const tableSelectedEmails = useMemo(() => {
    return new Set(tableSelectedEmployees.map((e) => e.email?.toLowerCase()));
  }, [tableSelectedEmployees]);

  // Dashboard state for selected employee
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [attendanceLogs, setAttendanceLogs] = useState<any[]>([]);
  const [assignedProjects, setAssignedProjects] = useState<any[]>([]);
  const [workLogs, setWorkLogs] = useState<any[]>([]);
  const [employeeTasks, setEmployeeTasks] = useState<any[]>([]);
  const [commitLogs, setCommitLogs] = useState<any[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [resetPassModalOpen, setResetPassModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetPassLoading, setResetPassLoading] = useState(false);
  const [resetPassMsg, setResetPassMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [resetPassError, setResetPassError] = useState("");

  const [stats, setStats] = useState<{
    totalDaysWorked: number;
    totalHoursCredited: string;
    activeProjectsCount: number;
  }>({
    totalDaysWorked: 0,
    totalHoursCredited: "0.0",
    activeProjectsCount: 0,
  });

  // Date Range Filtration State for Employee Dashboard
  const [dateRange, setDateRange] = useState<string>("ALL");
  const [customStartDate, setCustomStartDate] = useState<string>("");
  const [customEndDate, setCustomEndDate] = useState<string>("");

  const filterItemByDateRange = (
    dateStr: string | Date | undefined,
    range: string,
    customStart?: string,
    customEnd?: string
  ) => {
    if (!dateStr || range === "ALL") return true;

    const itemDate = new Date(dateStr);
    if (isNaN(itemDate.getTime())) return true;

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (range === "TODAY") {
      return itemDate >= todayStart;
    }
    if (range === "7_DAYS") {
      const d7 = new Date(todayStart);
      d7.setDate(d7.getDate() - 7);
      return itemDate >= d7;
    }
    if (range === "30_DAYS") {
      const d30 = new Date(todayStart);
      d30.setDate(d30.getDate() - 30);
      return itemDate >= d30;
    }
    if (range === "THIS_MONTH") {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      return itemDate >= monthStart;
    }
    if (range === "LAST_MONTH") {
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
      return itemDate >= lastMonthStart && itemDate <= lastMonthEnd;
    }
    if (range === "CUSTOM") {
      if (customStart && itemDate < new Date(customStart + "T00:00:00")) return false;
      if (customEnd && itemDate > new Date(customEnd + "T23:59:59")) return false;
      return true;
    }

    return true;
  };

  const filteredAttendanceLogs = attendanceLogs.filter((log) =>
    filterItemByDateRange(log.workDate || log.createdAt, dateRange, customStartDate, customEndDate)
  );

  const filteredWorkLogs = workLogs.filter((log) =>
    filterItemByDateRange(log.workDate || log.date || log.createdAt, dateRange, customStartDate, customEndDate)
  );

  const filteredCommitLogs = commitLogs.filter((log) =>
    filterItemByDateRange(log.createdAt || log.date || log.commitDate, dateRange, customStartDate, customEndDate)
  );

  const filteredLeaveRequests = leaveRequests.filter((log) =>
    filterItemByDateRange(log.startDate || log.createdAt, dateRange, customStartDate, customEndDate)
  );

  const filteredTasks = employeeTasks.filter((t) =>
    filterItemByDateRange(t.createdAt || t.dueDate, dateRange, customStartDate, customEndDate)
  );

  const displayDaysWorked = dateRange === "ALL"
    ? stats.totalDaysWorked
    : filteredAttendanceLogs.filter((a) => a.status === "COMPLETED" || a.status === "PRESENT").length;

  const displayCreditedHours = dateRange === "ALL"
    ? stats.totalHoursCredited
    : filteredAttendanceLogs.reduce((acc, log) => acc + (Number(log.creditedHours) || 8), 0).toFixed(1);

  // Leave calculation helper functions
  function calculateWorkDays(startDateStr: string, endDateStr: string): number {
    if (!startDateStr || !endDateStr || startDateStr > endDateStr) return 0;
    let count = 0;
    const [sy, sm, sd] = startDateStr.split("-").map(Number);
    const [ey, em, ed] = endDateStr.split("-").map(Number);
    if (isNaN(sy) || isNaN(sm) || isNaN(sd) || isNaN(ey) || isNaN(em) || isNaN(ed)) return 0;

    const cur = new Date(Date.UTC(sy, sm - 1, sd));
    const end = new Date(Date.UTC(ey, em - 1, ed));
    while (cur <= end) {
      const day = cur.getUTCDay();
      if (day !== 0 && day !== 6) count++;
      cur.setUTCDate(cur.getUTCDate() + 1);
    }
    return count;
  }

  function calculateMonthWorkDays(
    startDateStr: string,
    endDateStr: string,
    targetYear: number,
    targetMonth: number
  ): number {
    if (!startDateStr || !endDateStr || startDateStr > endDateStr) return 0;
    const mStr = String(targetMonth + 1).padStart(2, "0");
    const daysInMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
    const monthStartStr = `${targetYear}-${mStr}-01`;
    const monthEndStr = `${targetYear}-${mStr}-${String(daysInMonth).padStart(2, "0")}`;

    const effectiveStart = startDateStr < monthStartStr ? monthStartStr : startDateStr;
    const effectiveEnd = endDateStr > monthEndStr ? monthEndStr : endDateStr;

    if (effectiveStart > effectiveEnd) return 0;
    return calculateWorkDays(effectiveStart, effectiveEnd);
  }

  // Reactive Leave Statistics for the selected employee
  const computedLeaveStats = useMemo(() => {
    const TOTAL_MONTHLY_QUOTA = 6;
    const now = new Date();
    const colomboYear = parseInt(
      new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Colombo", year: "numeric" }).format(now),
      10
    );
    const colomboMonth = parseInt(
      new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Colombo", month: "numeric" }).format(now),
      10
    ) - 1;
    const todayColomboDate = parseInt(
      new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Colombo", day: "numeric" }).format(now),
      10
    );

    const daysInMonth = new Date(colomboYear, colomboMonth + 1, 0).getDate();
    let totalWorkDaysInMonth = 0;
    let remainingWorkDaysFromToday = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const dayDate = new Date(Date.UTC(colomboYear, colomboMonth, d));
      const dayOfWeek = dayDate.getUTCDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        totalWorkDaysInMonth++;
        if (d >= todayColomboDate) {
          remainingWorkDaysFromToday++;
        }
      }
    }

    const effectiveQuota = Math.min(TOTAL_MONTHLY_QUOTA, remainingWorkDaysFromToday);

    let approvedDaysThisMonth = 0;
    let totalApprovedDaysAllTime = 0;
    let approvedCount = 0;

    let unexpectedDaysThisMonth = 0;
    let totalUnexpectedDaysAllTime = 0;
    let unexpectedCount = 0;

    let overdueQuotaExceededCount = 0;

    let pendingCount = 0;
    let pendingDaysThisMonth = 0;
    let totalPendingDays = 0;

    let rejectedCount = 0;
    let totalRejectedDays = 0;

    leaveRequests.forEach((req: any) => {
      const isUnexp =
        req.status === "UNEXPECTED" ||
        req.isUnexpected === true ||
        req.leaveType === "UNEXPECTED LEAVE";
      const isExceeded =
        req.isQuotaExceeded === true || req.status === "EXCEEDED_QUOTA";

      if (isExceeded) {
        overdueQuotaExceededCount++;
      }

      const totalDays = calculateWorkDays(req.startDate, req.endDate);
      const monthDays = calculateMonthWorkDays(req.startDate, req.endDate, colomboYear, colomboMonth);

      if (isUnexp) {
        unexpectedCount++;
        totalUnexpectedDaysAllTime += totalDays;
        unexpectedDaysThisMonth += monthDays;
      } else if (req.status === "APPROVED") {
        approvedCount++;
        totalApprovedDaysAllTime += totalDays;
        approvedDaysThisMonth += monthDays;
      } else if (req.status === "PENDING") {
        pendingCount++;
        totalPendingDays += totalDays;
        pendingDaysThisMonth += monthDays;
      } else if (req.status === "REJECTED") {
        rejectedCount++;
        totalRejectedDays += totalDays;
      }
    });

    const usedDaysThisMonth = approvedDaysThisMonth + unexpectedDaysThisMonth;
    const remainingDaysThisMonth = Math.max(0, TOTAL_MONTHLY_QUOTA - usedDaysThisMonth);
    const effectiveRemainingDays = Math.max(0, effectiveQuota - usedDaysThisMonth);

    const currentMonthLabel = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Colombo",
      month: "long",
      year: "numeric",
    }).format(now);

    return {
      baseQuota: TOTAL_MONTHLY_QUOTA,
      effectiveQuota,
      takenDaysThisMonth: approvedDaysThisMonth,
      totalApprovedDaysAllTime,
      approvedCount,
      unexpectedDaysThisMonth,
      totalUnexpectedDaysAllTime,
      unexpectedCount,
      overdueQuotaExceededCount,
      totalOverdueOrUnexpectedDays: totalUnexpectedDaysAllTime,
      usedDaysThisMonth,
      remainingDaysThisMonth,
      effectiveRemainingDays,
      pendingCount,
      pendingDaysThisMonth,
      totalPendingDays,
      rejectedCount,
      totalRejectedDays,
      totalWorkDaysInMonth,
      remainingWorkDaysFromToday,
      currentMonthLabel,
    };
  }, [leaveRequests]);

  const [leaveStatusFilter, setLeaveStatusFilter] = useState<"ALL" | "APPROVED" | "PENDING" | "UNEXPECTED" | "REJECTED">("ALL");

  const displayedLeaveRequests = useMemo(() => {
    return filteredLeaveRequests.filter((req) => {
      const isUnexp =
        req.status === "UNEXPECTED" ||
        req.isUnexpected === true ||
        req.leaveType === "UNEXPECTED LEAVE";
      const isQuotaExceeded =
        req.isQuotaExceeded === true || req.status === "EXCEEDED_QUOTA";

      if (leaveStatusFilter === "ALL") return true;
      if (leaveStatusFilter === "UNEXPECTED") return isUnexp || isQuotaExceeded;
      if (leaveStatusFilter === "APPROVED") return req.status === "APPROVED" && !isUnexp;
      if (leaveStatusFilter === "PENDING") return req.status === "PENDING" && !isUnexp;
      if (leaveStatusFilter === "REJECTED") return req.status === "REJECTED";
      return true;
    });
  }, [filteredLeaveRequests, leaveStatusFilter]);

  // Fetch dashboard data when an employee is selected
  useEffect(() => {
    if (!selectedEmployee) return;

    setDateRange("ALL");

    const fetchDashboardData = async () => {
      setDashboardLoading(true);
      try {
        const empId = selectedEmployee.id || selectedEmployee._id;
        const res = await fetch(`/api/employees/dashboard?employeeId=${empId}&email=${encodeURIComponent(selectedEmployee.email)}`);
        const data = await res.json();
        if (data.success) {
          setAttendanceLogs(data.attendance || []);
          setAssignedProjects(data.projects || []);
          setWorkLogs(data.workLogs || []);
          setEmployeeTasks(data.tasks || []);
          setCommitLogs(data.commitLogs || []);
          setLeaveRequests(data.leaveRequests || []);
          setStats(data.stats || { totalDaysWorked: 0, totalHoursCredited: "0.0", activeProjectsCount: 0 });
        }
      } catch (err) {
        console.error("Failed to fetch employee dashboard data:", err);
      } finally {
        setDashboardLoading(false);
      }
    };

    if (typeof window !== "undefined") {
      const subtabParam = new URLSearchParams(window.location.search).get("subtab");
      const validSubtabs = ["overview", "worklogs", "tasks", "commits", "attendance", "projects", "personal", "leaves"];
      if (subtabParam && validSubtabs.includes(subtabParam)) {
        setActiveTab(subtabParam as any);
      } else {
        setActiveTab("overview");
      }
    } else {
      setActiveTab("overview");
    }
    fetchDashboardData();
  }, [selectedEmployee]);

  const [leaveActionLoadingId, setLeaveActionLoadingId] = useState<string | null>(null);

  const handleUpdateLeaveStatus = async (id: string, newStatus: "APPROVED" | "REJECTED") => {
    setLeaveActionLoadingId(id);
    try {
      const res = await fetch("/api/leave-requests", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          action: newStatus === "APPROVED" ? "APPROVE" : "REJECT",
          status: newStatus,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setLeaveRequests((prev) =>
          prev.map((l) =>
            l.id === id || l._id === id
              ? {
                  ...l,
                  status: newStatus,
                  isUnexpected: newStatus === "APPROVED" ? false : l.isUnexpected,
                }
              : l
          )
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLeaveActionLoadingId(null);
    }
  };

  const [categoryFilter, setCategoryFilter] = useState<"ALL" | "DEVELOPMENT" | "NON_DEVELOPMENT">("ALL");

  const filteredEmployees = employees.filter((emp) => {
    const term = searchTerm.toLowerCase();
    const isEmpUiUx = String(emp.position || emp.role || "").toUpperCase().includes("UI") ||
                      String(emp.position || emp.role || "").toUpperCase().includes("UX");

    const matchCategory =
      categoryFilter === "ALL" ||
      (categoryFilter === "NON_DEVELOPMENT"
        ? emp.category === "NON_DEVELOPMENT" && !isEmpUiUx
        : emp.category !== "NON_DEVELOPMENT" || isEmpUiUx);

    const matchSearch =
      emp.name?.toLowerCase().includes(term) ||
      emp.email?.toLowerCase().includes(term) ||
      emp.position?.toLowerCase().includes(term) ||
      emp.role?.toLowerCase().includes(term) ||
      emp.institute?.toLowerCase().includes(term);

    return matchCategory && matchSearch;
  });

  // Helper time formatters
  const formatTime = (dateInput?: string | Date | null) => {
    if (!dateInput) return "--:--";
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return "--:--";
    return d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Colombo",
    });
  };

  const calculateNetHoursAndMinutes = (rec: any) => {
    if (!rec.checkInTime) return { netStr: "--", minutes: 0 };
    if (!rec.checkOutTime && rec.status === "IN_PROGRESS") return { netStr: "In Progress", minutes: 0 };
    if (!rec.checkOutTime) return { netStr: "Missing Check-out", minutes: 0 };

    const inTime = new Date(rec.checkInTime).getTime();
    const outTime = new Date(rec.checkOutTime).getTime();
    let grossMs = outTime - inTime;

    let breakMs = 0;
    if (rec.breaks && Array.isArray(rec.breaks)) {
      rec.breaks.forEach((b: any) => {
        if (b.startTime && b.endTime) {
          breakMs += new Date(b.endTime).getTime() - new Date(b.startTime).getTime();
        }
      });
    }

    const netMs = Math.max(0, grossMs - breakMs);
    const totalMinutes = Math.floor(netMs / (60 * 1000));
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return { netStr: `${h}h ${m}m`, minutes: totalMinutes };
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[10px] uppercase rounded-xs">
            Completed
          </span>
        );
      case "IN_PROGRESS":
        return (
          <span className="px-2.5 py-1 bg-amber-100 text-amber-800 border border-amber-300 font-bold text-[10px] uppercase rounded-xs animate-pulse">
            In Progress
          </span>
        );
      case "MISSING_CHECKOUT":
        return (
          <span className="px-2.5 py-1 bg-rose-100 text-rose-800 border border-rose-300 font-bold text-[10px] uppercase rounded-xs">
            Missing Check-out
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 bg-slate-100 text-slate-700 border border-slate-300 font-bold text-[10px] uppercase rounded-xs">
            {status}
          </span>
        );
    }
  };

  // Reset Password Modal renderer
  const renderResetPasswordModal = () => {
    if (!resetPassModalOpen || !selectedEmployee) return null;
    return (
      <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
        <div className="bg-white border border-slate-300 max-w-md w-full p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2 uppercase tracking-wide">
              <Shield className="w-4 h-4 text-amber-600" />
              <span>Reset Employee Password</span>
            </h3>
            <button
              onClick={() => setResetPassModalOpen(false)}
              className="text-slate-400 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {resetPassMsg && (
            <div className={`p-3 text-xs font-bold ${resetPassMsg.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-rose-50 text-rose-800 border border-rose-200"}`}>
              {resetPassMsg.text}
            </div>
          )}

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setResetPassMsg(null);
              const pwdErr = validatePassword(newPassword, true, 6);
              if (pwdErr) {
                setResetPassError(pwdErr);
                return;
              }
              setResetPassError("");
              setResetPassLoading(true);
              try {
                const empId = selectedEmployee.id || selectedEmployee._id;
                const res = await fetch("/api/employees/reset-password", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    employeeId: empId,
                    newPassword,
                  }),
                });
                const data = await res.json();
                if (data.success) {
                  setResetPassMsg({ type: "success", text: data.message });
                  setNewPassword("");
                  setTimeout(() => {
                    setResetPassModalOpen(false);
                    setResetPassMsg(null);
                    setResetPassError("");
                  }, 2000);
                } else {
                  setResetPassMsg({ type: "error", text: data.message || "Failed to reset password" });
                }
              } catch (err: any) {
                setResetPassMsg({ type: "error", text: err.message || "Network error" });
              } finally {
                setResetPassLoading(false);
              }
            }}
            noValidate
            className="space-y-4 text-xs"
          >
            <div className="p-3 bg-slate-50 border border-slate-200 text-slate-700 space-y-1">
              <div className="font-bold">Target Employee: <span className="text-slate-950">{selectedEmployee.name}</span></div>
              <div className="font-mono text-[11px] text-slate-500">{selectedEmployee.email}</div>
            </div>

            <div>
              <label className="block font-extrabold text-slate-800 uppercase text-[11px] mb-1">
                New Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showResetPassword ? "text" : "password"}
                  required
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (resetPassError) {
                      setResetPassError(validatePassword(e.target.value, true, 6) || "");
                    }
                  }}
                  onBlur={(e) => {
                    setResetPassError(validatePassword(e.target.value, true, 6) || "");
                  }}
                  placeholder="Enter new password (min 6 chars)..."
                  className={`w-full p-2.5 pr-10 border font-mono text-xs text-slate-900 focus:outline-none transition-colors ${
                    resetPassError
                      ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                      : "bg-slate-50 border-slate-300 focus:border-slate-950 focus:bg-white"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowResetPassword(!showResetPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer p-1"
                  title={showResetPassword ? "Hide Password" : "Show Password"}
                >
                  {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {resetPassError && (
                <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{resetPassError}</span>
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setResetPassModalOpen(false);
                  setResetPassError("");
                  setResetPassMsg(null);
                }}
                className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold uppercase text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={resetPassLoading}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold uppercase text-xs cursor-pointer disabled:opacity-50"
              >
                {resetPassLoading ? "Resetting..." : "Save New Password"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // IF AN EMPLOYEE IS SELECTED: RENDER FULL PAGE DASHBOARD
  if (selectedEmployee) {
    return (
      <div className="space-y-6">
        {/* Top Navigation & Action Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 border border-slate-300 shadow-xs">
          <button
            onClick={handleCloseEmployeeDashboard}
            className="bg-slate-100 hover:bg-slate-950 hover:text-white text-slate-900 font-bold text-xs uppercase tracking-wider px-4 py-2.5 border border-slate-300 transition-all flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-600" />
            <span>Back to Employee Directory</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setResetPassMsg(null);
                setNewPassword("");
                setResetPassModalOpen(true);
              }}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <Shield className="w-3.5 h-3.5 text-amber-200" />
              <span>Reset Password</span>
            </button>
            <button
              onClick={() => openEditModal(selectedEmployee)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <Edit2 className="w-3.5 h-3.5 text-indigo-200" />
              <span>Edit Profile</span>
            </button>
            <button
              onClick={handleCloseEmployeeDashboard}
              className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 cursor-pointer"
              title="Close Dashboard"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Employee Profile Header Banner */}
        <div className="bg-slate-950 text-white p-6 sm:p-8 border border-slate-900 shadow-lg relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-emerald-500 text-slate-950 font-black text-3xl sm:text-4xl flex items-center justify-center uppercase shrink-0 shadow-xl">
                {selectedEmployee.name ? selectedEmployee.name.charAt(0) : "E"}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
                    {selectedEmployee.name}
                  </h1>
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-extrabold text-xs uppercase">
                    {selectedEmployee.position || "Software Engineer"}
                  </span>
                  <span
                    className={`px-3 py-1 font-extrabold text-xs uppercase border ${
                      selectedEmployee.employmentType === "INTERN"
                        ? "bg-purple-500/20 text-purple-300 border-purple-500/30"
                        : "bg-blue-500/20 text-blue-300 border-blue-500/30"
                    }`}
                  >
                    {selectedEmployee.employmentType === "INTERN"
                      ? `INTERN (${selectedEmployee.internDuration === "12_MONTHS" ? "12 Months" : "6 Months"})`
                      : "PERMANENT STAFF"}
                  </span>
                </div>
                
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 font-medium pt-1">
                  <span className="flex items-center gap-1.5 font-mono text-slate-200">
                    <Mail className="w-4 h-4 text-emerald-400" />
                    {selectedEmployee.email}
                  </span>
                  <span className="text-slate-600 hidden sm:inline">•</span>
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-blue-400" />
                    {selectedEmployee.institute || "N/A"}
                  </span>
                  <span className="text-slate-600 hidden sm:inline">•</span>
                  <span className="flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-amber-400" />
                    Joined: {selectedEmployee.createdAt || selectedEmployee.joinedDate ? new Date(selectedEmployee.createdAt || selectedEmployee.joinedDate).toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" }) : "N/A"}
                  </span>
                  {selectedEmployee.employmentType === "INTERN" && (
                    <>
                      <span className="text-slate-600 hidden sm:inline">•</span>
                      <span className="flex items-center gap-1.5 text-purple-300 font-extrabold">
                        <Clock className="w-4 h-4 text-purple-400" />
                        Internship End Date: {(() => {
                          const joinedColomboStr = selectedEmployee.createdAt || selectedEmployee.joinedDate
                            ? new Date(selectedEmployee.createdAt || selectedEmployee.joinedDate).toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" })
                            : "";
                          if (joinedColomboStr) {
                            const [y, m, d] = joinedColomboStr.split("-").map(Number);
                            const monthsToAdd = selectedEmployee.internDuration === "12_MONTHS" ? 12 : 6;
                            const endDate = new Date(y, m - 1 + monthsToAdd, d);
                            const endY = endDate.getFullYear();
                            const endM = String(endDate.getMonth() + 1).padStart(2, "0");
                            const endD = String(endDate.getDate()).padStart(2, "0");
                            return `${endY}-${endM}-${endD}`;
                          }
                          return selectedEmployee.internEndDate || "N/A";
                        })()}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-6 bg-slate-900/90 border border-slate-800 p-3 sm:p-4 rounded-xs self-stretch md:self-auto justify-around">
              <div className="text-center px-2 sm:px-3">
                <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Work Days</div>
                <div className="text-xl font-black font-mono text-emerald-400 mt-0.5">{displayDaysWorked}</div>
              </div>
              <div className="h-8 w-px bg-slate-800 hidden sm:block" />
              <div className="text-center px-2 sm:px-3">
                <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Credited Hrs</div>
                <div className="text-xl font-black font-mono text-blue-400 mt-0.5">{displayCreditedHours}h</div>
              </div>
              <div className="h-8 w-px bg-slate-800 hidden sm:block" />
              <div className="text-center px-2 sm:px-3">
                <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Projects</div>
                <div className="text-xl font-black font-mono text-purple-400 mt-0.5">{stats.activeProjectsCount}</div>
              </div>
              <div className="h-8 w-px bg-slate-800 hidden sm:block" />
              <div
                onClick={() => handleSubTabChange("leaves")}
                className="text-center px-2 sm:px-3 cursor-pointer hover:bg-slate-800/80 p-1.5 rounded-xs transition-all group"
                title="Click to view full leave records"
              >
                <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 flex items-center justify-center gap-1 group-hover:text-amber-300">
                  <Calendar className="w-3 h-3 text-amber-400" />
                  <span>Leaves (Month)</span>
                </div>
                <div className="text-xl font-black font-mono text-amber-300 mt-0.5">
                  {computedLeaveStats.takenDaysThisMonth} <span className="text-[11px] font-medium text-slate-400">/ 6 Used</span>
                </div>
                <div className="text-[9px] text-amber-400/90 font-bold">
                  {computedLeaveStats.remainingDaysThisMonth} Days Left
                </div>
              </div>
              {(computedLeaveStats.unexpectedCount > 0 || computedLeaveStats.overdueQuotaExceededCount > 0) && (
                <>
                  <div className="h-8 w-px bg-slate-800 hidden sm:block" />
                  <div
                    onClick={() => {
                      handleSubTabChange("leaves");
                      setLeaveStatusFilter("UNEXPECTED");
                    }}
                    className="text-center px-2 sm:px-3 cursor-pointer hover:bg-rose-950/80 p-1.5 rounded-xs border border-rose-900/80 bg-rose-950/40 transition-all group"
                    title="Click to view overdue / unexpected unexcused absences"
                  >
                    <div className="text-[10px] font-extrabold uppercase tracking-widest text-rose-400 flex items-center justify-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-rose-400 animate-pulse" />
                      <span>Overdue / Unexp</span>
                    </div>
                    <div className="text-xl font-black font-mono text-rose-400 mt-0.5">
                      {computedLeaveStats.totalUnexpectedDaysAllTime}{" "}
                      <span className="text-[11px] font-medium text-rose-300">Days</span>
                    </div>
                    <div className="text-[9px] text-rose-300 font-bold">
                      {computedLeaveStats.unexpectedCount} Unexcused
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Full Page Dashboard Navigation Tabs */}
        <div className="bg-white border border-slate-300 shadow-xs px-4 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => handleSubTabChange("overview")}
            className={`py-3.5 px-5 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "overview"
                ? "border-slate-950 text-slate-950 bg-slate-50"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span>Overview</span>
          </button>

          <button
            onClick={() => handleSubTabChange("attendance")}
            className={`py-3.5 px-5 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "attendance"
                ? "border-slate-950 text-slate-950 bg-slate-50"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Clock className="w-4 h-4 text-blue-600" />
            <span>Attendance History</span>
            <span className="ml-1 px-2 py-0.5 bg-slate-200 text-slate-800 font-mono text-[10px] rounded-full">
              {filteredAttendanceLogs.length}
            </span>
          </button>

          <button
            onClick={() => handleSubTabChange("worklogs")}
            className={`py-3.5 px-5 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "worklogs"
                ? "border-slate-950 text-slate-950 bg-slate-50"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <BookOpen className="w-4 h-4 text-emerald-600" />
            <span>Daily Work Logs</span>
            <span className="ml-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 font-mono text-[10px] rounded-full">
              {filteredWorkLogs.length}
            </span>
          </button>

          <button
            onClick={() => handleSubTabChange("commits")}
            className={`py-3.5 px-5 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "commits"
                ? "border-slate-950 text-slate-950 bg-slate-50"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <FolderGit2 className="w-4 h-4 text-indigo-600" />
            <span>Git Commits & PRs</span>
            <span className="ml-1 px-2 py-0.5 bg-indigo-100 text-indigo-800 font-mono text-[10px] rounded-full">
              {filteredCommitLogs.length}
            </span>
          </button>

          <button
            onClick={() => handleSubTabChange("tasks")}
            className={`py-3.5 px-5 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "tasks"
                ? "border-slate-950 text-slate-950 bg-slate-50"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <CheckSquare className="w-4 h-4 text-emerald-600" />
            <span>Divided Sub-Tasks</span>
            <span className="ml-1 px-2 py-0.5 bg-emerald-100 text-emerald-900 font-mono text-[10px] rounded-full font-bold">
              {filteredTasks.length}
            </span>
          </button>

          <button
            onClick={() => handleSubTabChange("projects")}
            className={`py-3.5 px-5 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "projects"
                ? "border-slate-950 text-slate-950 bg-slate-50"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <FolderGit2 className="w-4 h-4 text-purple-600" />
            <span>Assigned Projects</span>
            <span className="ml-1 px-2 py-0.5 bg-slate-200 text-slate-800 font-mono text-[10px] rounded-full">
              {assignedProjects.length}
            </span>
          </button>

          <button
            onClick={() => handleSubTabChange("leaves")}
            className={`py-3.5 px-5 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "leaves"
                ? "border-slate-950 text-slate-950 bg-slate-50"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Calendar className="w-4 h-4 text-amber-600" />
            <span>Leave Requests & History</span>
            <span className="ml-1 px-2 py-0.5 bg-amber-100 text-amber-900 font-mono text-[10px] rounded-full font-bold">
              {filteredLeaveRequests.length}
            </span>
            {computedLeaveStats.unexpectedCount > 0 && (
              <span className="px-1.5 py-0.2 bg-rose-600 text-white font-mono text-[9px] font-black rounded-full animate-pulse">
                {computedLeaveStats.unexpectedCount} unexp
              </span>
            )}
          </button>

          <button
            onClick={() => handleSubTabChange("personal")}
            className={`py-3.5 px-5 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "personal"
                ? "border-slate-950 text-slate-950 bg-slate-50"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <UserCheck className="w-4 h-4 text-amber-600" />
            <span>Personal & Institute</span>
          </button>
        </div>

        {/* Days Filtration Bar */}
        <div className="bg-white p-3.5 border border-slate-300 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-900">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span>Filter Dashboard By Days:</span>
            {dateRange !== "ALL" && (
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold rounded-full">
                Active Filter
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Quick Range Buttons */}
            <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 border border-slate-300">
              {[
                { id: "ALL", label: "All Time" },
                { id: "TODAY", label: "Today" },
                { id: "7_DAYS", label: "Last 7 Days" },
                { id: "30_DAYS", label: "Last 30 Days" },
                { id: "THIS_MONTH", label: "This Month" },
                { id: "LAST_MONTH", label: "Last Month" },
                { id: "CUSTOM", label: "Custom Range" },
              ].map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => setDateRange(btn.id)}
                  className={`px-2.5 py-1 text-[11px] font-extrabold uppercase transition-all cursor-pointer ${
                    dateRange === btn.id
                      ? "bg-slate-950 text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {/* Custom Date Pickers */}
            {dateRange === "CUSTOM" && (
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-300 px-2.5 py-1">
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="bg-transparent font-mono text-[11px] font-bold text-slate-900 outline-none"
                />
                <span className="text-slate-400 font-bold">to</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="bg-transparent font-mono text-[11px] font-bold text-slate-900 outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Dashboard Main Content Area */}
        <div className="space-y-6">
          {dashboardLoading ? (
            <div className="bg-white border border-slate-300 py-20 flex flex-col items-center justify-center space-y-3 text-slate-500 shadow-xs">
              <Loader2 className="w-9 h-9 animate-spin text-slate-950" />
              <p className="text-xs font-extrabold uppercase tracking-wider">Loading Employee Dashboard & Metrics...</p>
            </div>
          ) : (
            <>
              {/* TAB 1: OVERVIEW */}
              {activeTab === "overview" && (
                <div className="space-y-6">
                  {/* Metric Stat Cards Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="bg-white p-5 border border-slate-300 shadow-xs flex items-center gap-5">
                      <div className="w-14 h-14 rounded-xs bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                        <Calendar className="w-7 h-7" />
                      </div>
                      <div>
                        <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                          Total Days Worked
                        </div>
                        <div className="text-3xl font-black text-slate-950 font-mono mt-1">
                          {stats.totalDaysWorked} <span className="text-xs font-normal text-slate-500">Days</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-5 border border-slate-300 shadow-xs flex items-center gap-5">
                      <div className="w-14 h-14 rounded-xs bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 shrink-0">
                        <Clock className="w-7 h-7" />
                      </div>
                      <div>
                        <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                          Total Hours Credited
                        </div>
                        <div className="text-3xl font-black text-slate-950 font-mono mt-1">
                          {stats.totalHoursCredited} <span className="text-xs font-normal text-slate-500">Hours</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-5 border border-slate-300 shadow-xs flex items-center gap-5">
                      <div className="w-14 h-14 rounded-xs bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-700 shrink-0">
                        <FolderGit2 className="w-7 h-7" />
                      </div>
                      <div>
                        <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                          Active Assigned Projects
                        </div>
                        <div className="text-3xl font-black text-slate-950 font-mono mt-1">
                          {stats.activeProjectsCount} <span className="text-xs font-normal text-slate-500">Projects</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Monthly Leave Quota & Absence Tracker Widget */}
                  <div className="bg-white border border-slate-300 p-5 sm:p-6 space-y-4 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                      <div>
                        <h3 className="font-black text-sm uppercase tracking-wider text-slate-950 flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-amber-600" />
                          <span>Monthly Leave Quota & Absence Tracker</span>
                          <span className="text-[11px] font-mono px-2.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 font-bold">
                            {computedLeaveStats.currentMonthLabel}
                          </span>
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5 font-medium">
                          Company policy standard: 6 working days per month (excluding weekends).
                        </p>
                      </div>
                      <button
                        onClick={() => handleSubTabChange("leaves")}
                        className="text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 font-extrabold text-xs px-3.5 py-2 uppercase tracking-wide flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                      >
                        <Calendar className="w-3.5 h-3.5 text-amber-700" />
                        <span>Manage Leave Requests ({filteredLeaveRequests.length})</span>
                        <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Card 1: Monthly Leave Quota */}
                      <div className="p-4 bg-slate-50 border border-slate-200 relative overflow-hidden">
                        <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                          Total Monthly Quota
                        </div>
                        <div className="text-2xl font-black font-mono text-slate-950 mt-1">
                          {computedLeaveStats.baseQuota}{" "}
                          <span className="text-xs font-normal text-slate-500">Days / Month</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 font-medium">
                          <span>Work days in month:</span>
                          <span className="font-mono font-bold text-slate-800">{computedLeaveStats.totalWorkDaysInMonth}</span>
                        </div>
                      </div>

                      {/* Card 2: Approved Leaves Taken */}
                      <div className="p-4 bg-emerald-50/80 border border-emerald-200 relative overflow-hidden">
                        <div className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-800">
                          Leaves Taken (Approved)
                        </div>
                        <div className="text-2xl font-black font-mono text-emerald-800 mt-1">
                          {computedLeaveStats.takenDaysThisMonth}{" "}
                          <span className="text-xs font-normal text-emerald-700">Days Taken</span>
                        </div>
                        <div className="text-[11px] text-emerald-700 mt-1 flex items-center gap-1 font-medium">
                          <span>All-time total:</span>
                          <span className="font-mono font-bold">{computedLeaveStats.totalApprovedDaysAllTime} Days</span>
                          <span className="text-emerald-500 text-[10px]">({computedLeaveStats.approvedCount} req)</span>
                        </div>
                      </div>

                      {/* Card 3: Remaining Leave Balance */}
                      <div className={`p-4 border relative overflow-hidden ${
                        computedLeaveStats.remainingDaysThisMonth > 0
                          ? "bg-amber-50/80 border-amber-300"
                          : "bg-slate-100 border-slate-300"
                      }`}>
                        <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-900">
                          Remaining Leave Balance
                        </div>
                        <div className="text-2xl font-black font-mono text-amber-900 mt-1">
                          {computedLeaveStats.remainingDaysThisMonth}{" "}
                          <span className="text-xs font-normal text-amber-800">Days Available</span>
                        </div>
                        <div className="text-[11px] text-amber-800 mt-1 flex items-center gap-1 font-medium">
                          <span>Allowance left:</span>
                          <span className="font-mono font-bold">{computedLeaveStats.remainingDaysThisMonth} of {computedLeaveStats.baseQuota} Days</span>
                        </div>
                      </div>

                      {/* Card 4: Overdue & Unexpected Leaves */}
                      <div className={`p-4 border relative overflow-hidden ${
                        computedLeaveStats.unexpectedCount > 0 || computedLeaveStats.overdueQuotaExceededCount > 0
                          ? "bg-rose-50 border-rose-300 shadow-2xs"
                          : "bg-slate-50 border-slate-200"
                      }`}>
                        <div className="text-[10px] font-extrabold uppercase tracking-widest text-rose-700 flex items-center justify-between">
                          <span>Overdue / Unexpected</span>
                          {(computedLeaveStats.unexpectedCount > 0 || computedLeaveStats.overdueQuotaExceededCount > 0) && (
                            <span className="px-1.5 py-0.2 bg-rose-200 text-rose-900 text-[9px] font-black rounded-xs">
                              ALERT
                            </span>
                          )}
                        </div>
                        <div className="text-2xl font-black font-mono text-rose-900 mt-1">
                          {computedLeaveStats.totalUnexpectedDaysAllTime}{" "}
                          <span className="text-xs font-normal text-rose-700">Days</span>
                        </div>
                        <div className="text-[11px] text-rose-700 mt-1 flex items-center gap-1 font-medium">
                          <span>This month: {computedLeaveStats.unexpectedDaysThisMonth}d</span>
                          <span>•</span>
                          <span className="font-bold">{computedLeaveStats.unexpectedCount} unexcused</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Attendance Activity */}
                  <div className="bg-white border border-slate-300 p-6 space-y-4 shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                      <h3 className="font-black text-sm uppercase tracking-wider text-slate-950 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-emerald-600" />
                        <span>Recent Attendance Activity</span>
                      </h3>
                      <button
                        onClick={() => handleSubTabChange("attendance")}
                        className="text-emerald-700 font-extrabold text-xs hover:underline uppercase flex items-center gap-1"
                      >
                        <span>View Full Logs</span>
                        <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                      </button>
                    </div>

                    {filteredAttendanceLogs.length === 0 ? (
                      <div className="text-center py-10 text-slate-400 font-mono text-xs bg-slate-50 border border-dashed border-slate-200">
                        No attendance records logged for the selected time range.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] tracking-widest font-black">
                            <tr>
                              <th className="p-3">Work Date</th>
                              <th className="p-3">Check-In</th>
                              <th className="p-3">Check-Out</th>
                              <th className="p-3">Net Work</th>
                              <th className="p-3">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 font-medium">
                            {filteredAttendanceLogs.slice(0, 5).map((rec) => {
                              const { netStr } = calculateNetHoursAndMinutes(rec);
                              return (
                                <tr key={rec.id || rec._id} className="hover:bg-slate-50">
                                  <td className="p-3 font-bold font-mono text-slate-950">{rec.workDate}</td>
                                  <td className="p-3 font-mono">{formatTime(rec.checkInTime)}</td>
                                  <td className="p-3 font-mono">{formatTime(rec.checkOutTime)}</td>
                                  <td className="p-3 font-bold font-mono text-emerald-700">{netStr}</td>
                                  <td className="p-3">{getStatusBadge(rec.status)}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Assigned Ongoing Projects Preview */}
                  <div className="bg-white border border-slate-300 p-6 space-y-4 shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                      <h3 className="font-black text-sm uppercase tracking-wider text-slate-950 flex items-center gap-2">
                        <FolderGit2 className="w-4 h-4 text-purple-600" />
                        <span>Assigned Ongoing Projects</span>
                      </h3>
                      <button
                        onClick={() => handleSubTabChange("projects")}
                        className="text-purple-700 font-extrabold text-xs hover:underline uppercase flex items-center gap-1"
                      >
                        <span>View All Projects</span>
                        <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                      </button>
                    </div>

                    {assignedProjects.length === 0 ? (
                      <div className="text-center py-10 text-slate-400 font-mono text-xs bg-slate-50 border border-dashed border-slate-200">
                        No ongoing projects currently assigned to this employee.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {assignedProjects.slice(0, 4).map((proj) => (
                          <div key={proj.id || proj._id} className="p-4 bg-slate-50 border border-slate-200 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="font-extrabold text-slate-950 text-sm">{proj.title}</div>
                              <span className="px-2.5 py-1 bg-purple-100 text-purple-800 font-extrabold text-[10px] uppercase border border-purple-200 shrink-0">
                                {proj.status}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 line-clamp-2">{proj.description || "No description."}</p>
                            <div className="space-y-1 pt-1">
                              <div className="flex justify-between text-[11px] font-bold text-slate-600">
                                <span>Progress</span>
                                <span className="font-mono">{proj.progress}%</span>
                              </div>
                              <div className="w-full bg-slate-200 h-2 overflow-hidden">
                                <div className="bg-purple-600 h-2 transition-all" style={{ width: `${proj.progress}%` }} />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: DAILY WORK LOGS */}
              {activeTab === "worklogs" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-emerald-50 p-4 border border-emerald-200">
                    <div className="text-xs font-extrabold text-emerald-950 flex items-center gap-2 uppercase tracking-wider">
                      <BookOpen className="w-4 h-4 text-emerald-700" />
                      <span>DAILY WORK LOGS & BLOCKER REPORTS</span>
                    </div>
                    <div className="text-xs text-emerald-800 font-mono font-bold">
                      {filteredWorkLogs.length} Total Logs
                    </div>
                  </div>

                  {filteredWorkLogs.length === 0 ? (
                    <div className="bg-white border border-slate-300 py-16 text-center text-slate-400 font-mono text-xs shadow-xs">
                      No daily work logs recorded for the selected time range.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredWorkLogs.map((log) => (
                        <div key={log.id || log._id} className="bg-white border border-slate-300 p-5 space-y-3 shadow-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-extrabold text-xs uppercase border border-emerald-200">
                                {log.projectName || "General Project"}
                              </span>
                              {log.taskTitle && (
                                <span className="font-bold text-xs text-slate-900">
                                  Task: {log.taskTitle}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-xs font-mono text-slate-500">
                              <span className="font-bold text-slate-800">{log.workDate}</span>
                              {log.startTime && log.endTime && (
                                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-md font-sans text-xs flex items-center gap-1.5">
                                  <span className="font-extrabold uppercase text-[10px] text-emerald-700">Work Interval:</span>
                                  <span className="font-mono font-bold">{log.startTime} - {log.endTime}</span>
                                  {log.durationMinutes ? (
                                    <span className="text-[10px] text-emerald-600 font-bold">({Math.round(log.durationMinutes / 60)} hrs)</span>
                                  ) : null}
                                </span>
                              )}
                              {log.breakTime && (
                                <span className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-md font-sans text-xs flex items-center gap-1.5">
                                  <span className="font-extrabold uppercase text-[10px] text-amber-700">Break Time:</span>
                                  <span className="font-mono font-bold">{log.breakTime}</span>
                                </span>
                              )}
                            </div>
                          </div>

                          <div>
                            <div className="text-[11px] font-extrabold uppercase text-slate-400 mb-1">Work Description</div>
                            <p className="text-xs text-slate-800 font-medium leading-relaxed bg-slate-50 p-3 border border-slate-200">
                              {log.description}
                            </p>
                          </div>

                          {log.blockers && (
                            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-900 space-y-1">
                              <div className="text-[10px] font-black uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5" />
                                <span>Reported Blocker / Issue</span>
                              </div>
                              <p className="text-xs font-semibold">{log.blockers}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: LEAVE REQUESTS & HISTORY */}
              {activeTab === "leaves" && (
                <div className="space-y-5">
                  {/* Header Banner */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-amber-50 p-4 border border-amber-200 gap-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-amber-700" />
                      <div>
                        <div className="text-xs font-black text-amber-950 uppercase tracking-wider">
                          Employee Leave Quota, Balance & History
                        </div>
                        <div className="text-[11px] text-amber-800 font-medium">
                          Real-time breakdown of monthly allowance, approved leaves, balance and overdue/unexpected absences.
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                      <span className="px-2.5 py-1 bg-white text-slate-800 font-bold border border-amber-300 shadow-2xs">
                        Quota: 6d/mo
                      </span>
                      <span className="px-2.5 py-1 bg-emerald-100 text-emerald-900 font-bold border border-emerald-300 shadow-2xs">
                        Taken: {computedLeaveStats.takenDaysThisMonth}d
                      </span>
                      <span className="px-2.5 py-1 bg-amber-100 text-amber-900 font-bold border border-amber-300 shadow-2xs">
                        Left: {computedLeaveStats.remainingDaysThisMonth}d
                      </span>
                      {computedLeaveStats.unexpectedCount > 0 && (
                        <span className="px-2.5 py-1 bg-rose-100 text-rose-900 font-bold border border-rose-300 shadow-2xs flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-rose-600 animate-pulse" />
                          <span>{computedLeaveStats.totalUnexpectedDaysAllTime}d Unexp</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 5-Card Analytics Summary Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                    {/* 1. Monthly Quota */}
                    <div className="bg-white p-4 border border-slate-300 shadow-2xs space-y-1 relative">
                      <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                        Monthly Leave Quota
                      </div>
                      <div className="text-2xl font-black font-mono text-slate-950">
                        {computedLeaveStats.baseQuota} <span className="text-xs font-normal text-slate-500">Days / Mo</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium">
                        Standard company base (Mon-Fri)
                      </div>
                    </div>

                    {/* 2. Leaves Taken (Approved) */}
                    <div className="bg-white p-4 border border-emerald-300 bg-emerald-50/30 shadow-2xs space-y-1 relative">
                      <div className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700">
                        Leaves Taken (Approved)
                      </div>
                      <div className="text-2xl font-black font-mono text-emerald-800">
                        {computedLeaveStats.takenDaysThisMonth} <span className="text-xs font-normal text-emerald-600">Days Taken</span>
                      </div>
                      <div className="text-[10px] text-emerald-700 font-medium">
                        This month • {computedLeaveStats.totalApprovedDaysAllTime}d total ({computedLeaveStats.approvedCount} req)
                      </div>
                    </div>

                    {/* 3. Remaining Balance */}
                    <div className={`p-4 border shadow-2xs space-y-1 relative ${
                      computedLeaveStats.remainingDaysThisMonth > 0
                        ? "bg-amber-50/40 border-amber-300"
                        : "bg-slate-50 border-slate-300"
                    }`}>
                      <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-800">
                        Remaining Balance
                      </div>
                      <div className="text-2xl font-black font-mono text-amber-900">
                        {computedLeaveStats.remainingDaysThisMonth} <span className="text-xs font-normal text-amber-700">Days Left</span>
                      </div>
                      <div className="text-[10px] text-amber-700 font-medium">
                        For {computedLeaveStats.currentMonthLabel}
                      </div>
                    </div>

                    {/* 4. Overdue / Unexpected Absences */}
                    <div className={`p-4 border shadow-2xs space-y-1 relative ${
                      computedLeaveStats.unexpectedCount > 0 || computedLeaveStats.overdueQuotaExceededCount > 0
                        ? "bg-rose-50 border-rose-300"
                        : "bg-white border-slate-300"
                    }`}>
                      <div className="text-[10px] font-extrabold uppercase tracking-widest text-rose-700 flex items-center justify-between">
                        <span>Overdue / Unexpected</span>
                        {computedLeaveStats.unexpectedCount > 0 && (
                          <span className="px-1.5 py-0.2 bg-rose-200 text-rose-900 text-[9px] font-black rounded-xs">
                            ALERT
                          </span>
                        )}
                      </div>
                      <div className="text-2xl font-black font-mono text-rose-800">
                        {computedLeaveStats.totalUnexpectedDaysAllTime} <span className="text-xs font-normal text-rose-600">Days</span>
                      </div>
                      <div className="text-[10px] text-rose-700 font-medium">
                        {computedLeaveStats.unexpectedCount} unexcused • {computedLeaveStats.overdueQuotaExceededCount} quota-exceeded
                      </div>
                    </div>

                    {/* 5. Pending & Rejected */}
                    <div className="bg-white p-4 border border-slate-300 shadow-2xs space-y-1 relative">
                      <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                        Pending / Rejected
                      </div>
                      <div className="text-2xl font-black font-mono text-slate-950 flex items-baseline gap-1.5">
                        <span className="text-amber-800">{computedLeaveStats.pendingCount}</span>
                        <span className="text-xs font-normal text-slate-400">/</span>
                        <span className="text-rose-700 text-lg">{computedLeaveStats.rejectedCount}</span>
                        <span className="text-xs font-normal text-slate-500">Reqs</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium">
                        {computedLeaveStats.totalPendingDays}d pending admin review
                      </div>
                    </div>
                  </div>

                  {/* Filter Tabs for Leave Requests Table */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2.5 border border-slate-300 shadow-xs">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <button
                        onClick={() => setLeaveStatusFilter("ALL")}
                        className={`px-3 py-1.5 font-bold uppercase tracking-wide rounded-xs transition-all cursor-pointer ${
                          leaveStatusFilter === "ALL"
                            ? "bg-slate-950 text-white shadow-xs"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        All Records ({filteredLeaveRequests.length})
                      </button>

                      <button
                        onClick={() => setLeaveStatusFilter("APPROVED")}
                        className={`px-3 py-1.5 font-bold uppercase tracking-wide rounded-xs transition-all cursor-pointer flex items-center gap-1 ${
                          leaveStatusFilter === "APPROVED"
                            ? "bg-emerald-700 text-white shadow-xs"
                            : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approved ({computedLeaveStats.approvedCount})</span>
                      </button>

                      <button
                        onClick={() => setLeaveStatusFilter("PENDING")}
                        className={`px-3 py-1.5 font-bold uppercase tracking-wide rounded-xs transition-all cursor-pointer flex items-center gap-1 ${
                          leaveStatusFilter === "PENDING"
                            ? "bg-amber-600 text-white shadow-xs"
                            : "bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200"
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Pending ({computedLeaveStats.pendingCount})</span>
                      </button>

                      <button
                        onClick={() => setLeaveStatusFilter("UNEXPECTED")}
                        className={`px-3 py-1.5 font-bold uppercase tracking-wide rounded-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                          leaveStatusFilter === "UNEXPECTED"
                            ? "bg-rose-700 text-white shadow-xs"
                            : "bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200"
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                        <span>Overdue / Unexpected ({computedLeaveStats.unexpectedCount + computedLeaveStats.overdueQuotaExceededCount})</span>
                      </button>

                      <button
                        onClick={() => setLeaveStatusFilter("REJECTED")}
                        className={`px-3 py-1.5 font-bold uppercase tracking-wide rounded-xs transition-all cursor-pointer ${
                          leaveStatusFilter === "REJECTED"
                            ? "bg-slate-700 text-white shadow-xs"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        Rejected ({computedLeaveStats.rejectedCount})
                      </button>
                    </div>

                    <div className="text-xs text-slate-500 font-mono">
                      Showing {displayedLeaveRequests.length} of {filteredLeaveRequests.length} records
                    </div>
                  </div>

                  {/* Leave Requests Table */}
                  {displayedLeaveRequests.length === 0 ? (
                    <div className="bg-white border border-slate-300 p-16 text-center text-slate-400 font-mono text-xs shadow-xs">
                      No leave records found matching the "{leaveStatusFilter}" filter for this employee.
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-300 overflow-x-auto shadow-xs">
                      <table className="w-full text-left text-xs text-slate-900 border-collapse">
                        <thead className="bg-slate-950 text-white uppercase text-[10px] tracking-widest font-black">
                          <tr>
                            <th className="p-3.5">Leave Type</th>
                            <th className="p-3.5">Duration</th>
                            <th className="p-3.5">Requested Dates</th>
                            <th className="p-3.5">Reason / Description</th>
                            <th className="p-3.5">Proof Doc</th>
                            <th className="p-3.5">Status & Alerts</th>
                            <th className="p-3.5">Applied / Date</th>
                            <th className="p-3.5">Admin Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 font-medium">
                          {displayedLeaveRequests.map((req: any) => {
                            const reqId = req.id || req._id;
                            const isUnexp =
                              req.status === "UNEXPECTED" ||
                              req.isUnexpected === true ||
                              req.leaveType === "UNEXPECTED LEAVE";
                            const isExceeded =
                              req.isQuotaExceeded === true || req.status === "EXCEEDED_QUOTA";
                            const isLoading = leaveActionLoadingId === reqId;
                            const durationDays = calculateWorkDays(req.startDate, req.endDate);

                            return (
                              <tr
                                key={reqId}
                                className={`hover:bg-slate-50 transition-colors ${
                                  isUnexp ? "bg-rose-50/30" : isExceeded ? "bg-amber-50/20" : ""
                                }`}
                              >
                                {/* Leave Type */}
                                <td className="p-3.5 font-bold text-slate-950">
                                  <span
                                    className={`px-2 py-0.5 rounded-xs text-[10px] font-black uppercase border ${
                                      isUnexp
                                        ? "bg-rose-100 text-rose-800 border-rose-300"
                                        : req.leaveType === "SICK"
                                        ? "bg-blue-100 text-blue-800 border-blue-300"
                                        : req.leaveType === "CASUAL"
                                        ? "bg-purple-100 text-purple-800 border-purple-300"
                                        : "bg-slate-100 text-slate-800 border-slate-300"
                                    }`}
                                  >
                                    {isUnexp ? "UNEXPECTED LEAVE" : req.leaveType || "NORMAL"}
                                  </span>
                                </td>

                                {/* Duration in Working Days */}
                                <td className="p-3.5 whitespace-nowrap">
                                  <span className="px-2 py-0.5 bg-slate-100 border border-slate-300 font-mono font-bold text-slate-900 text-[11px] rounded-xs">
                                    {durationDays} {durationDays === 1 ? "Day" : "Days"}
                                  </span>
                                </td>

                                {/* Requested Dates */}
                                <td className="p-3.5 font-mono font-bold text-slate-900 whitespace-nowrap">
                                  {req.startDate} &rarr; {req.endDate}
                                </td>

                                {/* Reason */}
                                <td className="p-3.5 max-w-xs">
                                  <p className="text-slate-800 font-medium line-clamp-2">
                                    {req.reason || (isUnexp ? "Unexcused absence flagged by system." : "No reason provided.")}
                                  </p>
                                </td>

                                {/* Document Proof */}
                                <td className="p-3.5">
                                  {req.driveUrl ? (
                                    <a
                                      href={req.driveUrl.trim().startsWith("http") ? req.driveUrl.trim() : `https://${req.driveUrl.trim()}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 rounded-xs text-[11px] font-bold transition-all"
                                    >
                                      <ExternalLink className="w-3 h-3" />
                                      <span>View Proof</span>
                                    </a>
                                  ) : (
                                    <span className="text-slate-400 font-mono text-[11px]">N/A</span>
                                  )}
                                </td>

                                {/* Status & Alerts */}
                                <td className="p-3.5 whitespace-nowrap">
                                  <div className="flex flex-col gap-1 items-start">
                                    <span
                                      className={`px-2.5 py-0.5 border text-[10px] font-extrabold uppercase rounded-xs ${
                                        req.status === "APPROVED"
                                          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                          : req.status === "REJECTED"
                                          ? "bg-rose-100 text-rose-800 border-rose-300"
                                          : isUnexp
                                          ? "bg-rose-100 text-rose-800 border-rose-300 font-black"
                                          : "bg-amber-100 text-amber-800 border-amber-300 animate-pulse"
                                      }`}
                                    >
                                      {isUnexp ? "UNEXPECTED" : req.status}
                                    </span>

                                    {isExceeded && (
                                      <span className="px-1.5 py-0.2 bg-amber-100 text-amber-900 border border-amber-300 text-[9px] font-bold rounded-xs flex items-center gap-0.5">
                                        <AlertTriangle className="w-2.5 h-2.5 text-amber-600" />
                                        <span>Quota Exceeded</span>
                                      </span>
                                    )}

                                    {isUnexp && (
                                      <span className="px-1.5 py-0.2 bg-rose-100 text-rose-900 border border-rose-300 text-[9px] font-bold rounded-xs flex items-center gap-0.5">
                                        <AlertCircle className="w-2.5 h-2.5 text-rose-600" />
                                        <span>Unexcused</span>
                                      </span>
                                    )}
                                  </div>
                                </td>

                                {/* Applied On */}
                                <td className="p-3.5 font-mono text-slate-500 text-[11px] whitespace-nowrap">
                                  {req.appliedAt
                                    ? new Date(req.appliedAt).toLocaleDateString()
                                    : req.createdAt
                                    ? new Date(req.createdAt).toLocaleDateString()
                                    : req.startDate || "--"}
                                </td>

                                {/* Admin Action */}
                                <td className="p-3.5 whitespace-nowrap">
                                  {req.status === "PENDING" && !isUnexp ? (
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        onClick={() => handleUpdateLeaveStatus(reqId, "APPROVED")}
                                        disabled={isLoading}
                                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xs text-[10px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                      >
                                        <Check className="w-3 h-3" />
                                        <span>Approve</span>
                                      </button>
                                      <button
                                        onClick={() => handleUpdateLeaveStatus(reqId, "REJECTED")}
                                        disabled={isLoading}
                                        className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-xs text-[10px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                      >
                                        <X className="w-3 h-3" />
                                        <span>Reject</span>
                                      </button>
                                    </div>
                                  ) : isUnexp ? (
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        onClick={() => handleUpdateLeaveStatus(reqId, "APPROVED")}
                                        disabled={isLoading}
                                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xs text-[10px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50 shadow-2xs"
                                        title="Approve this unexpected absence as an excused leave"
                                      >
                                        <Check className="w-3 h-3" />
                                        <span>Excuse / Approve</span>
                                      </button>
                                      <button
                                        onClick={() => handleUpdateLeaveStatus(reqId, "REJECTED")}
                                        disabled={isLoading}
                                        className="px-2.5 py-1 bg-slate-700 hover:bg-slate-800 text-white rounded-xs text-[10px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                        title="Keep as unexcused / penalize"
                                      >
                                        <X className="w-3 h-3" />
                                        <span>Reject</span>
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-slate-400 font-mono text-[11px] mr-1">
                                        {req.status}
                                      </span>
                                      <button
                                        onClick={() => handleUpdateLeaveStatus(reqId, req.status === "APPROVED" ? "REJECTED" : "APPROVED")}
                                        disabled={isLoading}
                                        className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xs text-[9px] font-bold uppercase transition-all cursor-pointer disabled:opacity-50"
                                      >
                                        Switch
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: GIT COMMITS & PRS */}
              {activeTab === "commits" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-indigo-50 p-4 border border-indigo-200">
                    <div className="text-xs font-extrabold text-indigo-950 flex items-center gap-2 uppercase tracking-wider">
                      <FolderGit2 className="w-4 h-4 text-indigo-700" />
                      <span>GIT COMMIT SHAS & PULL REQUEST LOGS</span>
                    </div>
                    <div className="text-xs text-indigo-800 font-mono font-bold">
                      {filteredCommitLogs.length} Total Commits
                    </div>
                  </div>

                  {filteredCommitLogs.length === 0 ? (
                    <div className="bg-white border border-slate-300 py-16 text-center text-slate-400 font-mono text-xs shadow-xs">
                      No git commits or PR logs submitted for the selected time range.
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-300 shadow-xs overflow-x-auto">
                      <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-100 text-slate-700 font-black uppercase text-[10px] tracking-wider border-b border-slate-300">
                          <tr>
                            <th className="p-3.5">Repository / Project</th>
                            <th className="p-3.5">Task</th>
                            <th className="p-3.5">Commit SHA / Link</th>
                            <th className="p-3.5">Commit Message / Work Summary</th>
                            <th className="p-3.5">Date & Time</th>
                            <th className="p-3.5">Verification</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 font-medium text-slate-700">
                          {filteredCommitLogs.map((cmt) => (
                            <tr key={cmt.id || cmt._id} className="hover:bg-slate-50">
                              <td className="p-3.5">
                                <div className="font-extrabold text-slate-900">{cmt.repository}</div>
                                <div className="text-[10px] text-slate-500 font-mono">{cmt.projectName || "--"}</div>
                                {cmt.taskName && (
                                  <div className="mt-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 inline-block">
                                    Task: {cmt.taskName}
                                  </div>
                                )}
                              </td>
                              <td className="p-3.5 text-slate-800 font-bold">
                                {cmt.taskName ? (
                                  <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[11px] font-bold">
                                    {cmt.taskName}
                                  </span>
                                ) : (
                                  <span className="text-slate-400 text-xs font-normal">--</span>
                                )}
                              </td>
                              <td className="p-3.5">
                                {cmt.commitUrl ? (
                                  <a
                                    href={cmt.commitUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 font-mono font-bold text-indigo-700 hover:underline bg-indigo-50 px-2 py-1 border border-indigo-200 rounded-xs text-[11px]"
                                  >
                                    <span>{cmt.commitSha ? cmt.commitSha.substring(0, 7) : "View Commit"}</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                ) : (
                                  <span className="font-mono text-slate-800 bg-slate-100 px-2 py-1 border border-slate-200 rounded-xs font-bold">
                                    {cmt.commitSha || "--"}
                                  </span>
                                )}
                              </td>
                              <td className="p-3.5">
                                <p className="text-slate-800 font-medium line-clamp-2 max-w-md">{cmt.commitMessage || "No commit message."}</p>
                              </td>
                              <td className="p-3.5 font-mono text-slate-600">
                                <div>{cmt.workDate}</div>
                                <div className="text-[10px] text-slate-400">{cmt.commitTime || "--"}</div>
                              </td>
                              <td className="p-3.5">
                                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold text-[10px] uppercase">
                                  {cmt.verificationStatus || "Verified"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: DIVIDED SUB-TASKS */}
              {activeTab === "tasks" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-emerald-50 p-4 border border-emerald-200">
                    <div className="text-xs font-extrabold text-emerald-950 flex items-center gap-2 uppercase tracking-wider">
                      <CheckSquare className="w-4 h-4 text-emerald-700" />
                      <span>SUB-TASKS DIVIDED & LOGGED BY EMPLOYEE</span>
                    </div>
                    <div className="text-xs text-emerald-800 font-mono font-bold">
                      {filteredTasks.length} Total Sub-Tasks
                    </div>
                  </div>

                  {filteredTasks.length === 0 ? (
                    <div className="bg-white border border-slate-300 py-16 text-center text-slate-400 font-mono text-xs shadow-xs">
                      No divided sub-tasks found for this employee within the selected time range.
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-300 shadow-xs overflow-x-auto">
                      <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-100 text-slate-700 font-black uppercase text-[10px] tracking-wider border-b border-slate-300">
                          <tr>
                            <th className="p-3.5">Sub-Task Title</th>
                            <th className="p-3.5">Assigned Project</th>
                            <th className="p-3.5">Main Task / Epic</th>
                            <th className="p-3.5">Priority</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5">Due Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 font-medium text-slate-700">
                          {filteredTasks.map((st) => (
                            <tr key={st.id || st._id} className="hover:bg-slate-50">
                              <td className="p-3.5 font-bold text-slate-950">
                                {st.title}
                              </td>
                              <td className="p-3.5 text-indigo-700 font-bold">
                                {st.projectName || "General Project"}
                              </td>
                              <td className="p-3.5 text-slate-600">
                                {st.mainTaskTitle ? (
                                  <span className="px-2 py-0.5 bg-slate-100 border border-slate-300 font-bold text-[10px] rounded">
                                    {st.mainTaskTitle}
                                  </span>
                                ) : (
                                  <span className="text-slate-400 text-[10px] italic">General Sub-task</span>
                                )}
                              </td>
                              <td className="p-3.5">
                                <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${
                                  st.priority === "High"
                                    ? "bg-rose-100 text-rose-800"
                                    : st.priority === "Medium"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-slate-100 text-slate-700"
                                }`}>
                                  {st.priority || "Medium"}
                                </span>
                              </td>
                              <td className="p-3.5">
                                <span className={`px-2.5 py-1 text-[10px] font-extrabold uppercase rounded ${
                                  st.status === "Done"
                                    ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                    : st.status === "In Progress"
                                    ? "bg-amber-100 text-amber-800 border border-amber-300"
                                    : "bg-slate-100 text-slate-700 border border-slate-300"
                                }`}>
                                  {st.status || "To Do"}
                                </span>
                              </td>
                              <td className="p-3.5 font-mono text-slate-600">
                                {st.dueDate || "No Due Date"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: ATTENDANCE HISTORY */}
              {activeTab === "attendance" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-slate-100 p-4 border border-slate-300">
                    <div className="text-xs font-extrabold text-slate-900 flex items-center gap-2 uppercase tracking-wider">
                      <Clock className="w-4 h-4 text-emerald-600" />
                      <span>ATTENDANCE LOGS & WORK HOURS REPORT</span>
                    </div>
                    <div className="text-xs text-slate-600 font-mono">
                      Schedule: <span className="font-bold text-slate-950">10:00 - 17:00 (Asia/Colombo)</span>
                    </div>
                  </div>

                  {filteredAttendanceLogs.length === 0 ? (
                    <div className="bg-white border border-slate-300 p-16 text-center text-slate-400 font-mono text-xs">
                      No attendance history recorded for the selected time range.
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-300 overflow-x-auto shadow-xs">
                      <table className="w-full text-left text-xs text-slate-900 border-collapse">
                        <thead className="bg-slate-950 text-white uppercase text-[10px] tracking-widest">
                          <tr>
                            <th className="p-4">Work Date</th>
                            <th className="p-4">Check-In</th>
                            <th className="p-4">Check-Out</th>
                            <th className="p-4">Breaks</th>
                            <th className="p-4">Net Work</th>
                            <th className="p-4">Self-Study</th>
                            <th className="p-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 font-medium">
                          {filteredAttendanceLogs.map((rec) => {
                            const { netStr } = calculateNetHoursAndMinutes(rec);
                            const breakCount = rec.breaks ? rec.breaks.length : 0;
                            return (
                              <tr key={rec.id || rec._id} className="hover:bg-slate-50 transition-colors">
                                <td className="p-4 font-bold font-mono text-slate-950 flex items-center gap-2">
                                  <Calendar className="w-4 h-4 text-slate-400" />
                                  <span>{rec.workDate}</span>
                                </td>

                                <td className="p-4 font-mono text-slate-800">
                                  {formatTime(rec.checkInTime)}
                                </td>

                                <td className="p-4 font-mono text-slate-800">
                                  {formatTime(rec.checkOutTime)}
                                </td>

                                <td className="p-4 font-mono text-slate-600">
                                  {breakCount > 0 ? (
                                    <span className="flex items-center gap-1.5 text-slate-800">
                                      <Coffee className="w-3.5 h-3.5 text-amber-600" />
                                      <span>{breakCount} session(s)</span>
                                    </span>
                                  ) : (
                                    <span className="text-slate-400">None</span>
                                  )}
                                </td>

                                <td className="p-4 font-mono font-extrabold text-emerald-700">
                                  {netStr}
                                </td>

                                <td className="p-4 font-mono text-indigo-700 font-bold">
                                  {rec.approvedSelfStudyMinutes ? `${rec.approvedSelfStudyMinutes} mins` : "0 mins"}
                                </td>

                                <td className="p-4">
                                  {getStatusBadge(rec.status)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: ASSIGNED PROJECTS */}
              {activeTab === "projects" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-slate-100 p-4 border border-slate-300">
                    <div className="text-xs font-extrabold text-slate-900 flex items-center gap-2 uppercase tracking-wider">
                      <FolderGit2 className="w-4 h-4 text-purple-600" />
                      <span>ASSIGNED ONGOING PROJECTS & MILESTONES</span>
                    </div>
                    <div className="text-xs text-slate-600 font-mono">
                      Total Projects: <span className="font-bold text-slate-950">{assignedProjects.length}</span>
                    </div>
                  </div>

                  {assignedProjects.length === 0 ? (
                    <div className="bg-white border border-slate-300 p-16 text-center text-slate-400 font-mono text-xs">
                      No ongoing projects assigned to this employee. You can assign projects in the Ongoing Projects section.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {assignedProjects.map((proj) => (
                        <div key={proj.id || proj._id} className="bg-white border border-slate-300 p-6 shadow-xs space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h4 className="font-black text-base text-slate-950 uppercase tracking-tight">
                                {proj.title}
                              </h4>
                              <div className="text-xs text-slate-500 font-bold mt-0.5">
                                Role: <span className="text-slate-900">{proj.myRole || "Developer"}</span>
                              </div>
                            </div>
                            <span className="px-3 py-1 bg-purple-100 text-purple-800 font-extrabold text-xs uppercase border border-purple-200">
                              {proj.status}
                            </span>
                          </div>

                          <p className="text-xs text-slate-600 leading-relaxed">
                            {proj.description || "No project overview specified."}
                          </p>

                          {/* Progress bar */}
                          <div className="space-y-1.5 pt-2">
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className="text-slate-500 uppercase text-[10px]">Progress Status</span>
                              <span className="text-slate-950 font-mono">{proj.progress}%</span>
                            </div>
                            <div className="w-full bg-slate-200 h-2.5 overflow-hidden">
                              <div className="bg-purple-600 h-2.5 transition-all" style={{ width: `${proj.progress}%` }} />
                            </div>
                          </div>

                          {/* Milestones & Repo */}
                          <div className="pt-3 border-t border-slate-200 grid grid-cols-2 gap-3 text-xs">
                            <div>
                              <div className="text-slate-400 font-bold uppercase text-[9px]">Next Milestone</div>
                              <div className="font-extrabold text-slate-800 truncate">{proj.nextMilestone || "N/A"}</div>
                            </div>
                            <div>
                              <div className="text-slate-400 font-bold uppercase text-[9px]">Milestone Date</div>
                              <div className="font-mono font-bold text-slate-800">{proj.milestoneDate || "TBD"}</div>
                            </div>
                          </div>

                          {proj.githubRepo && (
                            <div className="pt-2">
                              <a
                                href={proj.githubRepo}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-mono font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5"
                              >
                                <ExternalLink className="w-4 h-4" />
                                <span className="truncate">{proj.githubRepo}</span>
                              </a>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: PERSONAL & INSTITUTE */}
              {activeTab === "personal" && (
                <div className="space-y-4">
                  <div className="bg-white border border-slate-300 p-8 space-y-6 shadow-xs">
                    <div className="border-b border-slate-200 pb-4">
                      <h3 className="font-black text-sm uppercase tracking-wider text-slate-950 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-emerald-600" />
                        <span>Institutional & Personal Credentials</span>
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="p-4 bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-slate-500 font-bold uppercase text-[10px]">
                          <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
                          <span>Kaishi Employee Email</span>
                        </div>
                        <div className="font-extrabold text-slate-950 break-all font-mono text-sm">
                          {selectedEmployee.email}
                        </div>
                      </div>

                      <div className="p-4 bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-slate-500 font-bold uppercase text-[10px]">
                          <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Age</span>
                        </div>
                        <div className="font-extrabold text-slate-950 text-sm">
                          {selectedEmployee.age} years old
                        </div>
                      </div>

                      <div className="p-4 bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-slate-500 font-bold uppercase text-[10px]">
                          <Building2 className="w-4 h-4 text-blue-600 shrink-0" />
                          <span>Institute / University</span>
                        </div>
                        <div className="font-extrabold text-slate-950 text-sm">
                          {selectedEmployee.institute}
                        </div>
                      </div>

                      <div className="p-4 bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-slate-500 font-bold uppercase text-[10px]">
                          <Mail className="w-4 h-4 text-purple-600 shrink-0" />
                          <span>Institutional Email</span>
                        </div>
                        <div className="font-extrabold text-slate-950 break-all font-mono text-sm">
                          {selectedEmployee.instituteEmail}
                        </div>
                      </div>

                      <div className="p-4 bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-slate-500 font-bold uppercase text-[10px]">
                          <Briefcase className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Position</span>
                        </div>
                        <div className="font-extrabold text-slate-950 text-sm">
                          {selectedEmployee.position}
                        </div>
                      </div>


                    </div>

                    {/* Address */}
                    <div className="p-5 bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center gap-1.5 text-slate-500 font-bold uppercase text-[10px]">
                        <MapPin className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>Residential Address</span>
                      </div>
                      <div className="font-bold text-slate-900 text-xs sm:text-sm leading-relaxed">
                        {selectedEmployee.address || "No residential address provided"}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        {renderResetPasswordModal()}
      </div>
    );
  }

  // DEFAULT VIEW: EMPLOYEE DIRECTORY & MANAGEMENT TABLE
  return (
    <div className="space-y-6">
      {/* Header and Add Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-slate-950">
            Employee Directory & Management
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Manage company employees, positions, institutional affiliations, view attendance logs, and track assigned projects.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-stretch sm:self-auto">
          <button
            onClick={() => {
              setInitialModalEmployees(tableSelectedEmployees);
              setIsBroadcastModalOpen(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 flex items-center gap-2 cursor-pointer shadow-md transition-all flex-1 sm:flex-initial justify-center"
          >
            <Mail className="w-4 h-4 text-emerald-200" />
            <span>Send Custom / Broadcast Mail</span>
            {tableSelectedEmployees.length > 0 && (
              <span className="bg-white text-emerald-900 text-[10px] font-black px-1.5 py-0.5 rounded-xs ml-0.5">
                {tableSelectedEmployees.length}
              </span>
            )}
          </button>

          <button
            onClick={openAddModal}
            className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-md transition-all flex-1 sm:flex-initial justify-center"
          >
            <UserPlus className="w-4 h-4 text-emerald-400" />
            <span>Add New Employee</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 border border-slate-300 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, email, position, institute..."
              className="w-full pl-9 pr-4 py-2 border border-slate-300 text-xs bg-slate-50 focus:border-slate-950 outline-none font-medium"
            />
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <button
              onClick={() => setCategoryFilter("ALL")}
              className={`px-3 py-1.5 text-[11px] font-bold uppercase transition-all cursor-pointer ${
                categoryFilter === "ALL"
                  ? "bg-slate-950 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-300"
              }`}
            >
              All Track ({employees.length})
            </button>
            <button
              onClick={() => setCategoryFilter("DEVELOPMENT")}
              className={`px-3 py-1.5 text-[11px] font-bold uppercase transition-all cursor-pointer ${
                categoryFilter === "DEVELOPMENT"
                  ? "bg-emerald-700 text-white shadow-xs"
                  : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
              }`}
            >
              Development ({employees.filter((e) => e.category !== "NON_DEVELOPMENT").length})
            </button>
            <button
              onClick={() => setCategoryFilter("NON_DEVELOPMENT")}
              className={`px-3 py-1.5 text-[11px] font-bold uppercase transition-all cursor-pointer ${
                categoryFilter === "NON_DEVELOPMENT"
                  ? "bg-purple-700 text-white shadow-xs"
                  : "bg-purple-50 text-purple-800 hover:bg-purple-100 border border-purple-200"
              }`}
            >
              Non-Development ({employees.filter((e) => e.category === "NON_DEVELOPMENT").length})
            </button>
          </div>
        </div>

        <div className="text-xs text-slate-500 font-mono font-bold self-end sm:self-center">
          SHOWING:{" "}
          <span className="text-slate-950 font-black">{filteredEmployees.length}</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-300 shadow-sm overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-xs text-slate-900 border-collapse">
          <thead className="bg-slate-950 text-white uppercase text-[10px] tracking-widest">
            <tr>
              <th className="p-4 w-10 text-center">
                <input
                  type="checkbox"
                  title="Select All Filtered"
                  checked={
                    filteredEmployees.length > 0 &&
                    filteredEmployees.every((e) => tableSelectedEmails.has(e.email.toLowerCase()))
                  }
                  onChange={(e) => {
                    if (e.target.checked) {
                      setTableSelectedEmployees((prev) => {
                        const map = new Map(prev.map((p) => [p.email.toLowerCase(), p]));
                        filteredEmployees.forEach((f) => map.set(f.email.toLowerCase(), f));
                        return Array.from(map.values());
                      });
                    } else {
                      const removeSet = new Set(filteredEmployees.map((f) => f.email.toLowerCase()));
                      setTableSelectedEmployees((prev) =>
                        prev.filter((p) => !removeSet.has(p.email.toLowerCase()))
                      );
                    }
                  }}
                  className="h-4 w-4 text-emerald-600 rounded-xs border-slate-300 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
                />
              </th>
              <th className="p-4 whitespace-nowrap">Employee Name</th>
              <th className="p-4 whitespace-nowrap">Contact & Institute</th>
              <th className="p-4 whitespace-nowrap">Position & Track</th>
              <th className="p-4 whitespace-nowrap">Age / Location</th>
              <th className="p-4 text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredEmployees.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400 font-mono">
                  No employees found matching your search or category filter.
                </td>
              </tr>
            ) : (
              filteredEmployees.map((emp) => {
                const isChecked = tableSelectedEmails.has(emp.email.toLowerCase());
                return (
                  <tr
                    key={emp.id || emp._id}
                    onClick={() => {
                      if (emp.category === "NON_DEVELOPMENT") {
                        openEditModal(emp);
                      } else {
                        handleOpenEmployeeDashboard(emp);
                      }
                    }}
                    className={`hover:bg-slate-100/90 cursor-pointer transition-colors font-medium group ${
                      isChecked ? "bg-emerald-50/60" : ""
                    }`}
                  >
                    <td className="p-4 w-10 text-center" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          const lower = emp.email.toLowerCase();
                          if (e.target.checked) {
                            setTableSelectedEmployees((prev) => [...prev, emp]);
                          } else {
                            setTableSelectedEmployees((prev) =>
                              prev.filter((p) => p.email.toLowerCase() !== lower)
                            );
                          }
                        }}
                        className="h-4 w-4 text-emerald-600 rounded-xs border-slate-300 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
                      />
                    </td>

                    <td className="p-4">
                      <div className="font-extrabold text-slate-950 text-sm group-hover:text-emerald-700 transition-colors flex items-center gap-2">
                        <span>{emp.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <span>{emp.email}</span>
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-1.5 font-bold text-slate-800">
                        <Building2 className="w-3.5 h-3.5 text-slate-500" />
                        <span>{emp.institute}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Inst. Mail: <span className="font-mono text-slate-700">{emp.instituteEmail}</span>
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-1 font-extrabold text-slate-900">
                        <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{emp.position}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                        {emp.category === "NON_DEVELOPMENT" ? (
                          <span className="px-2 py-0.5 bg-purple-100 border border-purple-300 font-extrabold uppercase text-[9px] text-purple-900">
                            Non-Dev Track
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-emerald-100 border border-emerald-300 font-extrabold uppercase text-[9px] text-emerald-900">
                            Dev Track
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="text-slate-800 font-bold">Age: {emp.age} yrs</div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[160px] flex items-center gap-1 mt-0.5" title={emp.address}>
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{emp.address}</span>
                      </div>
                    </td>

                    <td className="p-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Direct Send Custom Email Button */}
                        <button
                          onClick={() => {
                            setInitialModalEmployees([emp]);
                            setIsBroadcastModalOpen(true);
                          }}
                          title="Send Custom Email to Employee"
                          className="p-1.5 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 border border-emerald-200 transition-all cursor-pointer shrink-0"
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </button>

                        {(() => {
                          const isUiUx = (pos?: string, rle?: string) => {
                            const combined = `${pos || ""} ${rle || ""}`.toLowerCase();
                            return combined.includes("ui") || combined.includes("ux") || combined.includes("design");
                          };
                          const hasPortalAccess = emp.category !== "NON_DEVELOPMENT" || isUiUx(emp.position, emp.role);

                          return hasPortalAccess ? (
                            <button
                              onClick={() => handleOpenEmployeeDashboard(emp)}
                              title="View Employee Dashboard Preview"
                              className="px-2.5 py-1.5 bg-slate-950 hover:bg-emerald-600 text-white border border-slate-950 hover:border-emerald-600 font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Dashboard</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => openEditModal(emp)}
                              title="View & Edit Non-Dev Profile"
                              className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-600 hover:text-white text-purple-700 border border-purple-200 font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View Details</span>
                            </button>
                          );
                        })()}
                        <button
                          onClick={() => openEditModal(emp)}
                          title="Edit Employee"
                          className="p-1.5 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 border border-blue-200 transition-all cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            handleOpenEmployeeDashboard(emp);
                            setResetPassMsg(null);
                            setNewPassword("");
                            setResetPassModalOpen(true);
                          }}
                          title="Reset Password"
                          className="p-1.5 bg-amber-50 hover:bg-amber-600 hover:text-white text-amber-700 border border-amber-200 transition-all cursor-pointer"
                        >
                          <Shield className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteEmployee(emp.id || emp._id)}
                          title="Delete Employee"
                          className="p-1.5 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {/* Reset Password Modal */}
      {renderResetPasswordModal()}

      {/* Broadcast Custom Email Modal */}
      <BroadcastEmailModal
        isOpen={isBroadcastModalOpen}
        onClose={() => {
          setIsBroadcastModalOpen(false);
          setInitialModalEmployees([]);
        }}
        employees={employees}
        ongoingProjects={projectsList}
        initialSelectedEmployees={initialModalEmployees}
      />
    </div>
  );
}
