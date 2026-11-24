"use client";

import React, { useState, useEffect, useMemo } from "react";
import EmployeeProgressCharts from "./EmployeeProgressCharts";
import UpcomingBirthdaysWidget from "./UpcomingBirthdaysWidget";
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
  Cake,
  Send,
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
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 font-semibold text-[11px] shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ring-3 ring-emerald-500/20" />
            <span>Completed</span>
          </span>
        );
      case "IN_PROGRESS":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70 font-semibold text-[11px] shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 ring-3 ring-amber-500/20 animate-pulse" />
            <span>In Progress</span>
          </span>
        );
      case "MISSING_CHECKOUT":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/70 font-semibold text-[11px] shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 ring-3 ring-rose-500/20" />
            <span>Missing Check-out</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f4f4f2] text-zinc-700 border border-zinc-200/80 font-semibold text-[11px] shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
            <span>{status}</span>
          </span>
        );
    }
  };

  // Reset Password Modal renderer
  const renderResetPasswordModal = () => {
    if (!resetPassModalOpen || !selectedEmployee) return null;
    return (
      <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4 backdrop-blur-[1px]">
        <div className="bg-white border border-zinc-200/90 rounded-2xl max-w-md w-full shadow-xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80">
            <h3 className="font-semibold text-zinc-900 text-sm flex items-center gap-2">
              <Shield className="w-4 h-4 text-zinc-700" />
              <span>Reset Employee Password</span>
            </h3>
            <button
              onClick={() => setResetPassModalOpen(false)}
              className="text-zinc-400 hover:text-zinc-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            {resetPassMsg && (
              <div className={`p-3 rounded-lg text-xs font-medium ${resetPassMsg.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"}`}>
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
              <div className="p-3.5 bg-[#f8f8f7] border border-zinc-200/80 rounded-lg text-zinc-700 space-y-1">
                <div className="font-medium">Target Employee: <span className="text-zinc-900 font-semibold">{selectedEmployee.name}</span></div>
                <div className="font-mono text-[11px] text-zinc-500">{selectedEmployee.email}</div>
              </div>

              <div>
                <label className="block font-medium text-zinc-700 text-xs mb-1">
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
                    className={`w-full px-3.5 py-2.5 pr-10 border rounded-lg font-mono text-xs text-zinc-900 focus:outline-none transition-colors ${
                      resetPassError
                        ? "border-rose-400 bg-rose-50/30 text-rose-950"
                        : "bg-[#f8f8f7] border-zinc-200 focus:border-zinc-900 focus:bg-white"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword(!showResetPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer p-1"
                    title={showResetPassword ? "Hide Password" : "Show Password"}
                  >
                    {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {resetPassError && (
                  <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{resetPassError}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200/80">
                <button
                  type="button"
                  onClick={() => {
                    setResetPassModalOpen(false);
                    setResetPassError("");
                    setResetPassMsg(null);
                  }}
                  className="px-4 py-1.5 border border-zinc-200 rounded-full text-zinc-600 hover:bg-zinc-100 font-medium text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetPassLoading}
                  className="px-5 py-1.5 bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs rounded-full cursor-pointer disabled:opacity-50"
                >
                  {resetPassLoading ? "Resetting..." : "Save New Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };

  // IF AN EMPLOYEE IS SELECTED: RENDER FULL PAGE DASHBOARD
  if (selectedEmployee) {
    return (
      <div className="space-y-5">
        {/* Top Navigation & Action Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-zinc-200/80">
          <button
            onClick={handleCloseEmployeeDashboard}
            className="bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-800 font-medium text-xs px-4 py-1.5 rounded-full border border-zinc-200/80 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-zinc-600" />
            <span>Back to Employee Directory</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setResetPassMsg(null);
                setNewPassword("");
                setResetPassModalOpen(true);
              }}
              className="bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-800 border border-zinc-200/80 font-medium text-xs px-4 py-1.5 rounded-full flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-zinc-500" />
              <span>Reset Password</span>
            </button>
            <button
              onClick={() => openEditModal(selectedEmployee)}
              className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-4 py-1.5 rounded-full flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
            <button
              onClick={handleCloseEmployeeDashboard}
              className="p-1.5 bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-600 border border-zinc-200/80 rounded-full cursor-pointer"
              title="Close Dashboard"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Employee Profile Schedule Header Card (Studio Light Theme) */}
        <div className="bg-white border border-zinc-200/90 rounded-xl p-5 sm:p-6 shadow-2xs">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-[#111111] text-white font-semibold text-xl flex items-center justify-center uppercase shrink-0">
                {selectedEmployee.name ? selectedEmployee.name.charAt(0) : "E"}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-semibold text-zinc-900 mr-1">
                    {selectedEmployee.name}
                  </h1>
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-zinc-900 border border-zinc-200/90 shadow-2xs font-semibold text-[11px]">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/15" />
                    <span>{selectedEmployee.position || "Software Engineer"}</span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full font-semibold text-[11px] border shadow-2xs ${
                      selectedEmployee.employmentType === "INTERN"
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-[#f8f8f7] text-zinc-800 border-zinc-200/90"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        selectedEmployee.employmentType === "INTERN" ? "bg-purple-400" : "bg-zinc-500"
                      }`}
                    />
                    <span>
                      {selectedEmployee.employmentType === "INTERN"
                        ? `Intern • ${selectedEmployee.internDuration === "12_MONTHS" ? "12 Months" : "6 Months"}`
                        : "Permanent Staff"}
                    </span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 pt-1">
                  <span className="flex items-center gap-1.5 text-zinc-700">
                    <Mail className="w-3.5 h-3.5 text-zinc-400" />
                    {selectedEmployee.email}
                  </span>
                  <span className="text-zinc-300 hidden sm:inline">•</span>
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-zinc-400" />
                    {selectedEmployee.institute || "N/A"}
                  </span>
                  <span className="text-zinc-300 hidden sm:inline">•</span>
                  <span className="flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-zinc-400" />
                    Joined: {selectedEmployee.createdAt || selectedEmployee.joinedDate ? new Date(selectedEmployee.createdAt || selectedEmployee.joinedDate).toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" }) : "N/A"}
                  </span>
                  {selectedEmployee.employmentType === "INTERN" && (
                    <>
                      <span className="text-zinc-300 hidden sm:inline">•</span>
                      <span className="flex items-center gap-1.5 text-purple-700 font-medium">
                        <Clock className="w-3.5 h-3.5 text-purple-500" />
                        Intern Period:{" "}
                        {selectedEmployee.internStartDate ||
                          (selectedEmployee.createdAt || selectedEmployee.joinedDate
                            ? new Date(selectedEmployee.createdAt || selectedEmployee.joinedDate).toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" })
                            : "N/A")}{" "}
                        →{" "}
                        {(() => {
                          if (selectedEmployee.internEndDate) return selectedEmployee.internEndDate;
                          const startBase =
                            selectedEmployee.internStartDate ||
                            (selectedEmployee.createdAt || selectedEmployee.joinedDate
                              ? new Date(selectedEmployee.createdAt || selectedEmployee.joinedDate).toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" })
                              : "");
                          if (startBase) {
                            const [y, m, d] = startBase.split("-").map(Number);
                            const monthsToAdd = selectedEmployee.internDuration === "12_MONTHS" ? 12 : 6;
                            const endDate = new Date(y, m - 1 + monthsToAdd, d);
                            const endY = endDate.getFullYear();
                            const endM = String(endDate.getMonth() + 1).padStart(2, "0");
                            const endD = String(endDate.getDate()).padStart(2, "0");
                            return `${endY}-${endM}-${endD}`;
                          }
                          return "N/A";
                        })()}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-5 bg-[#f8f8f7] border border-zinc-200/80 p-3.5 rounded-xl self-stretch md:self-auto justify-around">
              <div className="text-center px-2">
                <div className="text-lg font-semibold text-zinc-900">{displayDaysWorked}</div>
                <div className="text-[11px] text-zinc-400">Work Days</div>
              </div>
              <div className="h-8 w-px bg-zinc-200 hidden sm:block" />
              <div className="text-center px-2">
                <div className="text-lg font-semibold text-zinc-900">{displayCreditedHours}h</div>
                <div className="text-[11px] text-zinc-400">Credited Hrs</div>
              </div>
              <div className="h-8 w-px bg-zinc-200 hidden sm:block" />
              <div className="text-center px-2">
                <div className="text-lg font-semibold text-zinc-900">{stats.activeProjectsCount}</div>
                <div className="text-[11px] text-zinc-400">Projects</div>
              </div>
              <div className="h-8 w-px bg-zinc-200 hidden sm:block" />
              <div
                onClick={() => handleSubTabChange("leaves")}
                className="text-center px-2 cursor-pointer hover:bg-zinc-200/50 p-1 rounded-lg transition-all"
                title="Click to view full leave records"
              >
                <div className="text-lg font-semibold text-zinc-900">
                  {computedLeaveStats.takenDaysThisMonth} <span className="text-xs font-normal text-zinc-400">/ 6</span>
                </div>
                <div className="text-[11px] text-zinc-400">
                  Leaves ({computedLeaveStats.remainingDaysThisMonth}d Left)
                </div>
              </div>
              {(computedLeaveStats.unexpectedCount > 0 || computedLeaveStats.overdueQuotaExceededCount > 0) && (
                <>
                  <div className="h-8 w-px bg-zinc-200 hidden sm:block" />
                  <div
                    onClick={() => {
                      handleSubTabChange("leaves");
                      setLeaveStatusFilter("UNEXPECTED");
                    }}
                    className="text-center px-2.5 py-1 cursor-pointer bg-rose-50 border border-rose-200/80 rounded-lg transition-all"
                    title="Click to view overdue / unexpected unexcused absences"
                  >
                    <div className="text-lg font-semibold text-rose-700">
                      {computedLeaveStats.totalUnexpectedDaysAllTime}d
                    </div>
                    <div className="text-[10px] text-rose-600 font-medium">
                      {computedLeaveStats.unexpectedCount} Unexcused
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Full Page Dashboard Navigation Tabs */}
        <div className="bg-white border-b border-zinc-200/80 px-2 flex items-center gap-5 overflow-x-auto studio-scrollbar">
          <button
            onClick={() => handleSubTabChange("overview")}
            className={`py-3 px-1 font-medium text-xs flex items-center gap-1.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "overview"
                ? "border-zinc-900 text-zinc-900 font-semibold"
                : "border-transparent text-zinc-400 hover:text-zinc-800"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Overview</span>
          </button>

          <button
            onClick={() => handleSubTabChange("attendance")}
            className={`py-3 px-1 font-medium text-xs flex items-center gap-1.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "attendance"
                ? "border-zinc-900 text-zinc-900 font-semibold"
                : "border-transparent text-zinc-400 hover:text-zinc-800"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Attendance History</span>
            <span className="ml-0.5 px-1.5 py-0.2 bg-[#f4f4f2] text-zinc-700 text-[10px] rounded-full">
              {filteredAttendanceLogs.length}
            </span>
          </button>

          <button
            onClick={() => handleSubTabChange("worklogs")}
            className={`py-3 px-1 font-medium text-xs flex items-center gap-1.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "worklogs"
                ? "border-zinc-900 text-zinc-900 font-semibold"
                : "border-transparent text-zinc-400 hover:text-zinc-800"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Daily Work Logs</span>
            <span className="ml-0.5 px-1.5 py-0.2 bg-[#f4f4f2] text-zinc-700 text-[10px] rounded-full">
              {filteredWorkLogs.length}
            </span>
          </button>

          <button
            onClick={() => handleSubTabChange("commits")}
            className={`py-3 px-1 font-medium text-xs flex items-center gap-1.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "commits"
                ? "border-zinc-900 text-zinc-900 font-semibold"
                : "border-transparent text-zinc-400 hover:text-zinc-800"
            }`}
          >
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Git Commits &amp; PRs</span>
            <span className="ml-0.5 px-1.5 py-0.2 bg-[#f4f4f2] text-zinc-700 text-[10px] rounded-full">
              {filteredCommitLogs.length}
            </span>
          </button>

          <button
            onClick={() => handleSubTabChange("tasks")}
            className={`py-3 px-1 font-medium text-xs flex items-center gap-1.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "tasks"
                ? "border-zinc-900 text-zinc-900 font-semibold"
                : "border-transparent text-zinc-400 hover:text-zinc-800"
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Divided Sub-Tasks</span>
            <span className="ml-0.5 px-1.5 py-0.2 bg-[#f4f4f2] text-zinc-700 text-[10px] rounded-full">
              {filteredTasks.length}
            </span>
          </button>

          <button
            onClick={() => handleSubTabChange("projects")}
            className={`py-3 px-1 font-medium text-xs flex items-center gap-1.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "projects"
                ? "border-zinc-900 text-zinc-900 font-semibold"
                : "border-transparent text-zinc-400 hover:text-zinc-800"
            }`}
          >
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Assigned Projects</span>
            <span className="ml-0.5 px-1.5 py-0.2 bg-[#f4f4f2] text-zinc-700 text-[10px] rounded-full">
              {assignedProjects.length}
            </span>
          </button>

          <button
            onClick={() => handleSubTabChange("leaves")}
            className={`py-3 px-1 font-medium text-xs flex items-center gap-1.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "leaves"
                ? "border-zinc-900 text-zinc-900 font-semibold"
                : "border-transparent text-zinc-400 hover:text-zinc-800"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Leave Requests</span>
            <span className="ml-0.5 px-1.5 py-0.2 bg-[#f4f4f2] text-zinc-700 text-[10px] rounded-full">
              {filteredLeaveRequests.length}
            </span>
            {computedLeaveStats.unexpectedCount > 0 && (
              <span className="px-1.5 py-0.2 bg-[#e5484d] text-white text-[9px] font-semibold rounded-full">
                {computedLeaveStats.unexpectedCount} unexp
              </span>
            )}
          </button>

          <button
            onClick={() => handleSubTabChange("personal")}
            className={`py-3 px-1 font-medium text-xs flex items-center gap-1.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "personal"
                ? "border-zinc-900 text-zinc-900 font-semibold"
                : "border-transparent text-zinc-400 hover:text-zinc-800"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Personal &amp; Institute</span>
          </button>
        </div>

        {/* Days Filtration Bar (Studio Segmented Toolbar) */}
        <div className="bg-white px-4 py-2.5 border border-zinc-200/90 rounded-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800">
            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
            <span>Schedule Period</span>
            {dateRange !== "ALL" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white text-zinc-800 border border-zinc-200/90 text-[10px] font-semibold rounded-full shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Filtered</span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1 bg-[#f4f4f2] p-1 border border-zinc-200/80 rounded-full">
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
                  className={`px-3 py-1 text-[11px] font-medium rounded-full transition-all cursor-pointer ${
                    dateRange === btn.id
                      ? "bg-[#111111] text-white shadow-2xs"
                      : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {dateRange === "CUSTOM" && (
              <div className="flex items-center gap-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-full px-3 py-1">
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="bg-transparent text-[11px] font-medium text-zinc-900 outline-none"
                />
                <span className="text-zinc-400">to</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="bg-transparent text-[11px] font-medium text-zinc-900 outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Dashboard Main Content Area */}
        <div className="space-y-5">
          {dashboardLoading ? (
            <div className="bg-white border border-zinc-200/90 rounded-xl py-20 flex flex-col items-center justify-center space-y-2.5 text-zinc-500">
              <Loader2 className="w-7 h-7 animate-spin text-zinc-800" />
              <p className="text-xs font-medium">Loading Employee Schedule &amp; Metrics...</p>
            </div>
          ) : (
            <>
              {/* TAB 1: OVERVIEW (ARCHIPRO STUDIO SCHEDULE ARCHITECTURE) */}
              {activeTab === "overview" && (
                <div className="space-y-5">
                  {/* 1. Unified Studio KPI Schedule Strip (Divided Horizontal Bar) */}
                  <div className="bg-white border border-zinc-200/90 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70 grid grid-cols-1 sm:grid-cols-3">
                    <div className="p-4 sm:p-5 flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-semibold text-zinc-900 tracking-tight">
                          {stats.totalDaysWorked}{" "}
                          <span className="text-xs font-normal text-zinc-400">Days</span>
                        </div>
                        <div className="text-xs text-zinc-400 mt-0.5">Total Days Worked</div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f8f8f7] border border-zinc-200/90 text-[11px] font-medium text-zinc-700">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 ring-3 ring-emerald-500/15" />
                        <span>Attendance</span>
                      </span>
                    </div>

                    <div className="p-4 sm:p-5 flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-semibold text-zinc-900 tracking-tight">
                          {stats.totalHoursCredited}{" "}
                          <span className="text-xs font-normal text-zinc-400">Hours</span>
                        </div>
                        <div className="text-xs text-zinc-400 mt-0.5">Total Hours Credited</div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f8f8f7] border border-zinc-200/90 text-[11px] font-medium text-zinc-700">
                        <span className="w-2 h-2 rounded-full bg-[#0090ff] ring-3 ring-sky-500/15" />
                        <span>Work Time</span>
                      </span>
                    </div>

                    <div className="p-4 sm:p-5 flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-semibold text-zinc-900 tracking-tight">
                          {stats.activeProjectsCount}{" "}
                          <span className="text-xs font-normal text-zinc-400">Projects</span>
                        </div>
                        <div className="text-xs text-zinc-400 mt-0.5">Active Assigned Projects</div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f8f8f7] border border-zinc-200/90 text-[11px] font-medium text-zinc-700">
                        <span className="w-2 h-2 rounded-full bg-purple-500 ring-3 ring-purple-500/15" />
                        <span>Studio WIP</span>
                      </span>
                    </div>
                  </div>

                  {/* 1.5. Employee Progress Charts (Accurate Real-Time Data) */}
                  <EmployeeProgressCharts
                    attendanceLogs={filteredAttendanceLogs}
                    workLogs={filteredWorkLogs}
                    commitLogs={filteredCommitLogs}
                    tasks={filteredTasks}
                  />

                  {/* 2. Monthly Leave Quota & Absence Schedule Row Card */}
                  <div className="bg-white border border-zinc-200/90 rounded-xl overflow-hidden">
                    <div className="px-5 py-3.5 bg-[#f8f8f7] border-b border-zinc-200/80 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="font-semibold text-xs sm:text-sm text-zinc-900">
                          Monthly Leave Quota &amp; Absence Schedule
                        </h3>
                        <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white text-zinc-800 border border-zinc-200/90 text-[11px] font-semibold shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          <span>{computedLeaveStats.currentMonthLabel}</span>
                        </span>
                        <span className="text-[11px] text-zinc-400 hidden md:inline">
                          • Standard allowance: 6 working days / month
                        </span>
                      </div>

                      <button
                        onClick={() => handleSubTabChange("leaves")}
                        className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-4 py-1.5 rounded-full flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                      >
                        <span>Manage Leave Requests ({filteredLeaveRequests.length})</span>
                        <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                      </button>
                    </div>

                    {/* Divided 4-Column Schedule Metrics Row (No Colored Rectangular Boxes) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70 bg-white">
                      {/* Col 1: Monthly Quota */}
                      <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-zinc-500">Total Monthly Quota</span>
                          <span className="w-2 h-2 rounded-full bg-zinc-900" />
                        </div>
                        <div className="text-2xl font-semibold text-zinc-900">
                          {computedLeaveStats.baseQuota}{" "}
                          <span className="text-xs font-normal text-zinc-400">Days / Month</span>
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Work days in month: <strong className="text-zinc-800 font-semibold">{computedLeaveStats.totalWorkDaysInMonth}</strong>
                        </div>
                      </div>

                      {/* Col 2: Approved Leaves Taken */}
                      <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-zinc-500">Leaves Taken (Approved)</span>
                          <span className="w-2 h-2 rounded-full bg-emerald-500 ring-3 ring-emerald-500/15" />
                        </div>
                        <div className="text-2xl font-semibold text-zinc-900">
                          {computedLeaveStats.takenDaysThisMonth}{" "}
                          <span className="text-xs font-normal text-zinc-400">Days Taken</span>
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          All-time total: <strong className="text-zinc-800 font-semibold">{computedLeaveStats.totalApprovedDaysAllTime} Days</strong> ({computedLeaveStats.approvedCount} req)
                        </div>
                      </div>

                      {/* Col 3: Remaining Leave Balance */}
                      <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-zinc-500">Remaining Leave Balance</span>
                          <span className="w-2 h-2 rounded-full bg-amber-500 ring-3 ring-amber-500/15" />
                        </div>
                        <div className="text-2xl font-semibold text-zinc-900">
                          {computedLeaveStats.remainingDaysThisMonth}{" "}
                          <span className="text-xs font-normal text-zinc-400">Days Available</span>
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Allowance left: <strong className="text-zinc-800 font-semibold">{computedLeaveStats.remainingDaysThisMonth} of {computedLeaveStats.baseQuota} Days</strong>
                        </div>
                      </div>

                      {/* Col 4: Overdue / Unexpected */}
                      <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-zinc-500">Overdue / Unexpected</span>
                          <span className="w-2 h-2 rounded-full bg-rose-500 ring-3 ring-rose-500/15" />
                        </div>
                        <div className="text-2xl font-semibold text-zinc-900">
                          {computedLeaveStats.totalUnexpectedDaysAllTime}{" "}
                          <span className="text-xs font-normal text-zinc-400">Days</span>
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          This month: <strong className="text-zinc-800 font-semibold">{computedLeaveStats.unexpectedDaysThisMonth}d</strong> •{" "}
                          <span className={computedLeaveStats.unexpectedCount > 0 ? "text-rose-600 font-semibold" : "text-zinc-500"}>
                            {computedLeaveStats.unexpectedCount} unexcused
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3. Recent Attendance Activity Schedule Card */}
                  <div className="bg-white border border-zinc-200/90 rounded-xl overflow-hidden">
                    <div className="px-5 py-3.5 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-xs sm:text-sm text-zinc-900">
                          Recent Attendance Activity
                        </h3>
                        <span className="text-xs text-zinc-400">{filteredAttendanceLogs.length}</span>
                      </div>
                      <button
                        onClick={() => handleSubTabChange("attendance")}
                        className="px-3.5 py-1 rounded-full bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-200/90 font-medium text-xs flex items-center gap-1 cursor-pointer transition-all shadow-2xs"
                      >
                        <span>View Full Logs</span>
                        <ArrowLeft className="w-3 h-3 rotate-180" />
                      </button>
                    </div>

                    {filteredAttendanceLogs.length === 0 ? (
                      <div className="p-8 text-center text-zinc-400 text-xs">
                        No attendance records logged for the selected time range.
                      </div>
                    ) : (
                      <div className="divide-y divide-zinc-200/70">
                        {filteredAttendanceLogs.slice(0, 5).map((rec, idx) => {
                          const { netStr } = calculateNetHoursAndMinutes(rec);
                          return (
                            <div
                              key={rec.id || rec._id || idx}
                              className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70 hover:bg-[#f8f8f7] transition-colors"
                            >
                              <div className="p-3.5">
                                <div className="text-xs font-semibold text-zinc-900">{rec.workDate}</div>
                                <div className="text-[10px] text-zinc-400">Work Date</div>
                              </div>
                              <div className="p-3.5">
                                <div className="text-xs font-medium text-zinc-800">{formatTime(rec.checkInTime)}</div>
                                <div className="text-[10px] text-zinc-400">Check-In</div>
                              </div>
                              <div className="p-3.5">
                                <div className="text-xs font-medium text-zinc-800">{formatTime(rec.checkOutTime)}</div>
                                <div className="text-[10px] text-zinc-400">Check-Out</div>
                              </div>
                              <div className="p-3.5">
                                <div className="text-xs font-semibold text-zinc-900">{netStr}</div>
                                <div className="text-[10px] text-zinc-400">Net Hours</div>
                              </div>
                              <div className="p-3.5 flex items-center sm:justify-end">
                                {getStatusBadge(rec.status)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* 4. Assigned Ongoing Projects Schedule Card */}
                  <div className="bg-white border border-zinc-200/90 rounded-xl overflow-hidden">
                    <div className="px-5 py-3.5 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-xs sm:text-sm text-zinc-900">
                          Assigned Ongoing Projects
                        </h3>
                        <span className="text-xs text-zinc-400">{assignedProjects.length}</span>
                      </div>
                      <button
                        onClick={() => handleSubTabChange("projects")}
                        className="px-3.5 py-1 rounded-full bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-200/90 font-medium text-xs flex items-center gap-1 cursor-pointer transition-all shadow-2xs"
                      >
                        <span>View All Projects</span>
                        <ArrowLeft className="w-3 h-3 rotate-180" />
                      </button>
                    </div>

                    {assignedProjects.length === 0 ? (
                      <div className="p-8 text-center text-zinc-400 text-xs">
                        No ongoing projects currently assigned to this employee.
                      </div>
                    ) : (
                      <div className="divide-y divide-zinc-200/70">
                        {assignedProjects.slice(0, 4).map((proj, idx) => (
                          <div
                            key={proj.id || proj._id || idx}
                            className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-200/70 hover:bg-[#f8f8f7]/60 transition-colors"
                          >
                            <div className="md:col-span-5 p-4">
                              <div className="text-xs font-semibold text-zinc-900">{proj.title}</div>
                              <p className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                                {proj.description || "No description."}
                              </p>
                            </div>
                            <div className="md:col-span-4 p-4 flex flex-col justify-center">
                              <div className="flex justify-between text-[11px] font-medium text-zinc-500 mb-1">
                                <span>Completion</span>
                                <span className="font-semibold text-zinc-900">{proj.progress}%</span>
                              </div>
                              <div className="w-full bg-zinc-200/80 h-1.5 rounded-full overflow-hidden">
                                <div
                                  className="bg-[#111111] h-1.5 rounded-full transition-all"
                                  style={{ width: `${proj.progress}%` }}
                                />
                              </div>
                            </div>
                            <div className="md:col-span-3 p-4 flex items-center md:justify-end">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-zinc-800 font-semibold text-[11px] border border-zinc-200/90 shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                                <span>{proj.status}</span>
                              </span>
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
                  <div className="flex items-center justify-between bg-[#f8f8f7] p-4 border border-zinc-200/90 rounded-xl">
                    <div className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-zinc-600" />
                      <span>Daily Work Logs &amp; Blocker Reports</span>
                    </div>
                    <div className="text-xs text-zinc-500 font-medium">
                      {filteredWorkLogs.length} Total Logs
                    </div>
                  </div>

                  {filteredWorkLogs.length === 0 ? (
                    <div className="bg-white border border-zinc-200/90 rounded-xl py-16 text-center text-zinc-400 text-xs">
                      No daily work logs recorded for the selected time range.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredWorkLogs.map((log) => (
                        <div key={log.id || log._id} className="bg-white border border-zinc-200/90 rounded-xl p-5 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-xs border border-emerald-200/70">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                <span>{log.projectName || "General Project"}</span>
                              </span>
                              {log.taskTitle && (
                                <span className="font-semibold text-xs text-zinc-900">
                                  Task: {log.taskTitle}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2.5 text-xs text-zinc-500 flex-wrap">
                              <span className="font-semibold text-zinc-800">{log.workDate}</span>
                              {log.startTime && log.endTime && (
                                <span className="px-3 py-1 bg-[#f8f8f7] text-zinc-800 border border-zinc-200/90 rounded-full text-xs flex items-center gap-1.5">
                                  <span className="font-medium text-[11px] text-zinc-400">Work Interval:</span>
                                  <span className="font-semibold">{log.startTime} - {log.endTime}</span>
                                  {log.durationMinutes ? (
                                    <span className="text-[10px] text-emerald-600 font-semibold">({Math.round(log.durationMinutes / 60)} hrs)</span>
                                  ) : null}
                                </span>
                              )}
                              {log.breakTime && (
                                <span className="px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200/70 rounded-full text-xs flex items-center gap-1.5">
                                  <span className="font-medium text-[11px] text-amber-700">Break:</span>
                                  <span className="font-semibold">{log.breakTime}</span>
                                </span>
                              )}
                            </div>
                          </div>

                          <div>
                            <div className="text-[11px] font-medium text-zinc-400 mb-1">Work Description</div>
                            <p className="text-xs text-zinc-800 leading-relaxed bg-[#f8f8f7] p-3.5 rounded-xl border border-zinc-200/80">
                              {log.description}
                            </p>
                          </div>

                          {log.blockers && (
                            <div className="p-3.5 bg-rose-50 border border-rose-200/80 rounded-xl text-rose-900 space-y-1">
                              <div className="text-[10px] font-semibold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5" />
                                <span>Reported Blocker / Issue</span>
                              </div>
                              <p className="text-xs font-medium">{log.blockers}</p>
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
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-[#f8f8f7] p-4 border border-zinc-200/90 rounded-xl gap-3">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-zinc-600" />
                      <div>
                        <div className="text-xs font-semibold text-zinc-900">
                          Employee Leave Quota, Balance &amp; History
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Real-time breakdown of monthly allowance, approved leaves, balance and overdue/unexpected absences.
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-3 py-1 rounded-full bg-white text-zinc-800 font-semibold border border-zinc-200/90 shadow-2xs">
                        Quota: 6d/mo
                      </span>
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/70">
                        Taken: {computedLeaveStats.takenDaysThisMonth}d
                      </span>
                      <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 font-semibold border border-amber-200/70">
                        Left: {computedLeaveStats.remainingDaysThisMonth}d
                      </span>
                      {computedLeaveStats.unexpectedCount > 0 && (
                        <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 font-semibold border border-rose-200/70 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-rose-600" />
                          <span>{computedLeaveStats.totalUnexpectedDaysAllTime}d Unexp</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 5-Card Analytics Summary Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                    {/* 1. Monthly Quota */}
                    <div className="bg-white p-4 border border-zinc-200/90 rounded-xl space-y-1">
                      <div className="text-[11px] font-medium text-zinc-400">
                        Monthly Leave Quota
                      </div>
                      <div className="text-2xl font-semibold text-zinc-900">
                        {computedLeaveStats.baseQuota} <span className="text-xs font-normal text-zinc-400">Days / Mo</span>
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        Standard company base (Mon-Fri)
                      </div>
                    </div>

                    {/* 2. Leaves Taken (Approved) */}
                    <div className="bg-white p-4 border border-zinc-200/90 rounded-xl space-y-1">
                      <div className="text-[11px] font-medium text-emerald-700">
                        Leaves Taken (Approved)
                      </div>
                      <div className="text-2xl font-semibold text-zinc-900">
                        {computedLeaveStats.takenDaysThisMonth} <span className="text-xs font-normal text-zinc-400">Days Taken</span>
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        This month • {computedLeaveStats.totalApprovedDaysAllTime}d total ({computedLeaveStats.approvedCount} req)
                      </div>
                    </div>

                    {/* 3. Remaining Balance */}
                    <div className="bg-white p-4 border border-zinc-200/90 rounded-xl space-y-1">
                      <div className="text-[11px] font-medium text-amber-800">
                        Remaining Balance
                      </div>
                      <div className="text-2xl font-semibold text-zinc-900">
                        {computedLeaveStats.remainingDaysThisMonth} <span className="text-xs font-normal text-zinc-400">Days Left</span>
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        For {computedLeaveStats.currentMonthLabel}
                      </div>
                    </div>

                    {/* 4. Overdue / Unexpected Absences */}
                    <div className={`p-4 border rounded-xl space-y-1 ${
                      computedLeaveStats.unexpectedCount > 0 || computedLeaveStats.overdueQuotaExceededCount > 0
                        ? "bg-rose-50/40 border-rose-200"
                        : "bg-white border-zinc-200/90"
                    }`}>
                      <div className="text-[11px] font-medium text-rose-700 flex items-center justify-between">
                        <span>Overdue / Unexpected</span>
                        {computedLeaveStats.unexpectedCount > 0 && (
                          <span className="px-2 py-0.5 bg-rose-100 text-rose-800 text-[9px] font-semibold rounded-full">
                            Alert
                          </span>
                        )}
                      </div>
                      <div className="text-2xl font-semibold text-zinc-900">
                        {computedLeaveStats.totalUnexpectedDaysAllTime} <span className="text-xs font-normal text-zinc-400">Days</span>
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        {computedLeaveStats.unexpectedCount} unexcused • {computedLeaveStats.overdueQuotaExceededCount} quota-exceeded
                      </div>
                    </div>

                    {/* 5. Pending & Rejected */}
                    <div className="bg-white p-4 border border-zinc-200/90 rounded-xl space-y-1">
                      <div className="text-[11px] font-medium text-zinc-400">
                        Pending / Rejected
                      </div>
                      <div className="text-2xl font-semibold text-zinc-900 flex items-baseline gap-1.5">
                        <span className="text-amber-700">{computedLeaveStats.pendingCount}</span>
                        <span className="text-xs font-normal text-zinc-300">/</span>
                        <span className="text-rose-600 text-lg">{computedLeaveStats.rejectedCount}</span>
                        <span className="text-xs font-normal text-zinc-400">Reqs</span>
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {computedLeaveStats.totalPendingDays}d pending admin review
                      </div>
                    </div>
                  </div>

                  {/* Filter Tabs for Leave Requests Table */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 border border-zinc-200/90 rounded-xl">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <button
                        onClick={() => setLeaveStatusFilter("ALL")}
                        className={`px-3.5 py-1.5 font-medium rounded-full transition-all cursor-pointer ${
                          leaveStatusFilter === "ALL"
                            ? "bg-[#111111] text-white"
                            : "bg-[#f4f4f2] text-zinc-600 hover:bg-zinc-200/80"
                        }`}
                      >
                        All Records ({filteredLeaveRequests.length})
                      </button>

                      <button
                        onClick={() => setLeaveStatusFilter("APPROVED")}
                        className={`px-3.5 py-1.5 font-medium rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
                          leaveStatusFilter === "APPROVED"
                            ? "bg-[#111111] text-white"
                            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100/70 border border-emerald-200/70"
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>Approved ({computedLeaveStats.approvedCount})</span>
                      </button>

                      <button
                        onClick={() => setLeaveStatusFilter("PENDING")}
                        className={`px-3.5 py-1.5 font-medium rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
                          leaveStatusFilter === "PENDING"
                            ? "bg-[#111111] text-white"
                            : "bg-amber-50 text-amber-800 hover:bg-amber-100/70 border border-amber-200/70"
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        <span>Pending ({computedLeaveStats.pendingCount})</span>
                      </button>

                      <button
                        onClick={() => setLeaveStatusFilter("UNEXPECTED")}
                        className={`px-3.5 py-1.5 font-medium rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
                          leaveStatusFilter === "UNEXPECTED"
                            ? "bg-[#111111] text-white"
                            : "bg-rose-50 text-rose-700 hover:bg-rose-100/70 border border-rose-200/70"
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                        <span>Overdue / Unexpected ({computedLeaveStats.unexpectedCount + computedLeaveStats.overdueQuotaExceededCount})</span>
                      </button>

                      <button
                        onClick={() => setLeaveStatusFilter("REJECTED")}
                        className={`px-3.5 py-1.5 font-medium rounded-full transition-all cursor-pointer ${
                          leaveStatusFilter === "REJECTED"
                            ? "bg-[#111111] text-white"
                            : "bg-[#f4f4f2] text-zinc-600 hover:bg-zinc-200/80"
                        }`}
                      >
                        Rejected ({computedLeaveStats.rejectedCount})
                      </button>
                    </div>

                    <div className="text-xs text-zinc-400">
                      Showing {displayedLeaveRequests.length} of {filteredLeaveRequests.length} records
                    </div>
                  </div>

                  {/* Leave Requests Table */}
                  {displayedLeaveRequests.length === 0 ? (
                    <div className="bg-white border border-zinc-200/90 rounded-xl p-16 text-center text-zinc-400 text-xs">
                      No leave records found matching the &quot;{leaveStatusFilter}&quot; filter for this employee.
                    </div>
                  ) : (
                    <div className="bg-white border border-zinc-200/90 rounded-xl overflow-x-auto">
                      <table className="w-full text-left text-xs text-zinc-800 border-collapse">
                        <thead className="bg-[#f8f8f7] text-zinc-400 font-medium text-[11px] border-b border-zinc-200/80">
                          <tr>
                            <th className="p-3.5">Leave Type</th>
                            <th className="p-3.5">Duration</th>
                            <th className="p-3.5">Requested Dates</th>
                            <th className="p-3.5">Reason / Description</th>
                            <th className="p-3.5">Proof Doc</th>
                            <th className="p-3.5">Status &amp; Alerts</th>
                            <th className="p-3.5">Applied / Date</th>
                            <th className="p-3.5">Admin Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200/70">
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
                                className={`hover:bg-[#f8f8f7] transition-colors ${
                                  isUnexp ? "bg-rose-50/20" : isExceeded ? "bg-amber-50/15" : ""
                                }`}
                              >
                                {/* Leave Type */}
                                <td className="p-3.5">
                                  <span
                                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border shadow-2xs ${
                                      isUnexp
                                        ? "bg-rose-50 text-rose-700 border-rose-200/70"
                                        : req.leaveType === "SICK"
                                        ? "bg-sky-50 text-sky-700 border-sky-200/70"
                                        : req.leaveType === "CASUAL"
                                        ? "bg-purple-50 text-purple-700 border-purple-200/70"
                                        : "bg-[#f8f8f7] text-zinc-800 border-zinc-200/90"
                                    }`}
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        isUnexp
                                          ? "bg-rose-500"
                                          : req.leaveType === "SICK"
                                          ? "bg-sky-500"
                                          : req.leaveType === "CASUAL"
                                          ? "bg-purple-500"
                                          : "bg-zinc-500"
                                      }`}
                                    />
                                    <span>{isUnexp ? "Unexpected Leave" : req.leaveType || "Normal"}</span>
                                  </span>
                                </td>

                                {/* Duration in Working Days */}
                                <td className="p-3.5 whitespace-nowrap">
                                  <span className="px-2.5 py-1 bg-[#f4f4f2] border border-zinc-200/80 font-semibold text-zinc-800 text-[11px] rounded-full">
                                    {durationDays} {durationDays === 1 ? "Day" : "Days"}
                                  </span>
                                </td>

                                {/* Requested Dates */}
                                <td className="p-3.5 font-semibold text-zinc-900 whitespace-nowrap">
                                  {req.startDate} &rarr; {req.endDate}
                                </td>

                                {/* Reason */}
                                <td className="p-3.5 max-w-xs">
                                  <p className="text-zinc-700 line-clamp-2">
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
                                      className="inline-flex items-center gap-1 px-3 py-1 bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200/70 rounded-full text-[11px] font-semibold transition-all"
                                    >
                                      <ExternalLink className="w-3 h-3" />
                                      <span>View Proof</span>
                                    </a>
                                  ) : (
                                    <span className="text-zinc-400 text-[11px]">N/A</span>
                                  )}
                                </td>

                                {/* Status & Alerts */}
                                <td className="p-3.5 whitespace-nowrap">
                                  <div className="flex flex-col gap-1 items-start">
                                    <span
                                      className={`inline-flex items-center gap-1.5 px-3 py-1 border text-[11px] font-semibold rounded-full ${
                                        req.status === "APPROVED"
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-200/70"
                                          : req.status === "REJECTED"
                                          ? "bg-rose-50 text-rose-700 border-rose-200/70"
                                          : isUnexp
                                          ? "bg-purple-50 text-purple-700 border-purple-200/70"
                                          : "bg-amber-50 text-amber-800 border-amber-200/70"
                                      }`}
                                    >
                                      <span
                                        className={`w-1.5 h-1.5 rounded-full ${
                                          req.status === "APPROVED"
                                            ? "bg-emerald-500"
                                            : req.status === "REJECTED"
                                            ? "bg-rose-500"
                                            : isUnexp
                                            ? "bg-purple-500"
                                            : "bg-amber-500"
                                        }`}
                                      />
                                      <span>{isUnexp ? "Unexpected" : req.status}</span>
                                    </span>

                                    {isExceeded && (
                                      <span className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200/70 text-[10px] font-medium rounded-full flex items-center gap-1">
                                        <AlertTriangle className="w-2.5 h-2.5 text-amber-600" />
                                        <span>Quota Exceeded</span>
                                      </span>
                                    )}
                                  </div>
                                </td>

                                {/* Applied On */}
                                <td className="p-3.5 text-zinc-500 text-[11px] whitespace-nowrap">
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
                                        className="px-3 py-1 bg-[#111111] hover:bg-zinc-800 text-white rounded-full text-[11px] font-medium transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                      >
                                        <Check className="w-3 h-3" />
                                        <span>Approve</span>
                                      </button>
                                      <button
                                        onClick={() => handleUpdateLeaveStatus(reqId, "REJECTED")}
                                        disabled={isLoading}
                                        className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/70 rounded-full text-[11px] font-medium transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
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
                                        className="px-3 py-1 bg-[#111111] hover:bg-zinc-800 text-white rounded-full text-[11px] font-medium transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                        title="Approve this unexpected absence as an excused leave"
                                      >
                                        <Check className="w-3 h-3" />
                                        <span>Excuse / Approve</span>
                                      </button>
                                      <button
                                        onClick={() => handleUpdateLeaveStatus(reqId, "REJECTED")}
                                        disabled={isLoading}
                                        className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/70 rounded-full text-[11px] font-medium transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                        title="Keep as unexcused / penalize"
                                      >
                                        <X className="w-3 h-3" />
                                        <span>Reject</span>
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        onClick={() => handleUpdateLeaveStatus(reqId, req.status === "APPROVED" ? "REJECTED" : "APPROVED")}
                                        disabled={isLoading}
                                        className="px-3 py-1 bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-700 border border-zinc-200/80 rounded-full text-[11px] font-medium transition-all cursor-pointer disabled:opacity-50"
                                      >
                                        Switch Status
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
                  <div className="flex items-center justify-between bg-[#f8f8f7] p-4 border border-zinc-200/90 rounded-xl">
                    <div className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                      <FolderGit2 className="w-4 h-4 text-zinc-600" />
                      <span>Git Commit SHAs &amp; Pull Request Logs</span>
                    </div>
                    <div className="text-xs text-zinc-500 font-medium">
                      {filteredCommitLogs.length} Total Commits
                    </div>
                  </div>

                  {filteredCommitLogs.length === 0 ? (
                    <div className="bg-white border border-zinc-200/90 rounded-xl py-16 text-center text-zinc-400 text-xs">
                      No git commits or PR logs submitted for the selected time range.
                    </div>
                  ) : (
                    <div className="bg-white border border-zinc-200/90 rounded-xl overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#f8f8f7] text-zinc-400 font-medium text-[11px] border-b border-zinc-200/80">
                          <tr>
                            <th className="p-3.5">Repository / Project</th>
                            <th className="p-3.5">Task</th>
                            <th className="p-3.5">Commit SHA / Link</th>
                            <th className="p-3.5">Commit Message / Work Summary</th>
                            <th className="p-3.5">Date &amp; Time</th>
                            <th className="p-3.5">Verification</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200/70 text-zinc-700">
                          {filteredCommitLogs.map((cmt) => (
                            <tr key={cmt.id || cmt._id} className="hover:bg-[#f8f8f7]">
                              <td className="p-3.5">
                                <div className="font-semibold text-zinc-900">{cmt.repository}</div>
                                <div className="text-[11px] text-zinc-400">{cmt.projectName || "--"}</div>
                              </td>
                              <td className="p-3.5">
                                {cmt.taskName ? (
                                  <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200/70 px-3 py-1 rounded-full text-[11px] font-semibold">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    <span>{cmt.taskName}</span>
                                  </span>
                                ) : (
                                  <span className="text-zinc-400 text-xs">--</span>
                                )}
                              </td>
                              <td className="p-3.5">
                                {cmt.commitUrl ? (
                                  <a
                                    href={cmt.commitUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 font-mono font-semibold text-[#0090ff] hover:underline bg-sky-50 px-3 py-1 border border-sky-200/70 rounded-full text-[11px]"
                                  >
                                    <span>{cmt.commitSha ? cmt.commitSha.substring(0, 7) : "View Commit"}</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                ) : (
                                  <span className="font-mono text-zinc-800 bg-[#f4f4f2] px-3 py-1 border border-zinc-200/80 rounded-full font-semibold">
                                    {cmt.commitSha || "--"}
                                  </span>
                                )}
                              </td>
                              <td className="p-3.5">
                                <p className="text-zinc-800 line-clamp-2 max-w-md">{cmt.commitMessage || "No commit message."}</p>
                              </td>
                              <td className="p-3.5 text-zinc-600">
                                <div>{cmt.workDate}</div>
                                <div className="text-[10px] text-zinc-400">{cmt.commitTime || "--"}</div>
                              </td>
                              <td className="p-3.5">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 font-semibold text-[11px]">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                  <span>{cmt.verificationStatus || "Verified"}</span>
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
                  <div className="flex items-center justify-between bg-[#f8f8f7] p-4 border border-zinc-200/90 rounded-xl">
                    <div className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                      <CheckSquare className="w-4 h-4 text-zinc-600" />
                      <span>Sub-Tasks Divided &amp; Logged by Employee</span>
                    </div>
                    <div className="text-xs text-zinc-500 font-medium">
                      {filteredTasks.length} Total Sub-Tasks
                    </div>
                  </div>

                  {filteredTasks.length === 0 ? (
                    <div className="bg-white border border-zinc-200/90 rounded-xl py-16 text-center text-zinc-400 text-xs">
                      No divided sub-tasks found for this employee within the selected time range.
                    </div>
                  ) : (
                    <div className="bg-white border border-zinc-200/90 rounded-xl overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#f8f8f7] text-zinc-400 font-medium text-[11px] border-b border-zinc-200/80">
                          <tr>
                            <th className="p-3.5">Sub-Task Title</th>
                            <th className="p-3.5">Assigned Project</th>
                            <th className="p-3.5">Main Task / Epic</th>
                            <th className="p-3.5">Priority</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5">Due Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200/70 text-zinc-700">
                          {filteredTasks.map((st) => (
                            <tr key={st.id || st._id} className="hover:bg-[#f8f8f7]">
                              <td className="p-3.5 font-semibold text-zinc-900">
                                {st.title}
                              </td>
                              <td className="p-3.5 text-zinc-800 font-medium">
                                {st.projectName || "General Project"}
                              </td>
                              <td className="p-3.5 text-zinc-600">
                                {st.mainTaskTitle ? (
                                  <span className="px-3 py-1 bg-[#f8f8f7] border border-zinc-200/90 font-medium text-[11px] rounded-full">
                                    {st.mainTaskTitle}
                                  </span>
                                ) : (
                                  <span className="text-zinc-400 text-[11px]">General Sub-task</span>
                                )}
                              </td>
                              <td className="p-3.5">
                                <span className={`px-3 py-1 text-[11px] font-semibold rounded-full border ${
                                  st.priority === "High"
                                    ? "bg-rose-50 text-rose-700 border-rose-200/70"
                                    : st.priority === "Medium"
                                    ? "bg-amber-50 text-amber-800 border-amber-200/70"
                                    : "bg-[#f4f4f2] text-zinc-700 border-zinc-200/80"
                                }`}>
                                  {st.priority || "Medium"}
                                </span>
                              </td>
                              <td className="p-3.5">
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold rounded-full border ${
                                  st.status === "Done"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200/70"
                                    : st.status === "Doing" || st.status === "In Progress"
                                    ? "bg-purple-50 text-purple-700 border-purple-200/70"
                                    : st.status === "Blocked"
                                    ? "bg-rose-50 text-rose-700 border-rose-200/70"
                                    : "bg-amber-50 text-amber-800 border-amber-200/70"
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${
                                    st.status === "Done"
                                      ? "bg-emerald-500"
                                      : st.status === "Doing" || st.status === "In Progress"
                                      ? "bg-purple-500"
                                      : st.status === "Blocked"
                                      ? "bg-rose-500"
                                      : "bg-amber-500"
                                  }`} />
                                  <span>{st.status || "To Do"}</span>
                                </span>
                              </td>
                              <td className="p-3.5 text-zinc-500">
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
                  <div className="flex items-center justify-between bg-[#f8f8f7] p-4 border border-zinc-200/90 rounded-xl">
                    <div className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-zinc-600" />
                      <span>Attendance Logs &amp; Work Hours Report</span>
                    </div>
                    <div className="text-xs text-zinc-500">
                      Schedule: <span className="font-semibold text-zinc-900">10:00 - 17:00 (Asia/Colombo)</span>
                    </div>
                  </div>

                  {filteredAttendanceLogs.length === 0 ? (
                    <div className="bg-white border border-zinc-200/90 rounded-xl p-16 text-center text-zinc-400 text-xs">
                      No attendance history recorded for the selected time range.
                    </div>
                  ) : (
                    <div className="bg-white border border-zinc-200/90 rounded-xl overflow-x-auto">
                      <table className="w-full text-left text-xs text-zinc-800 border-collapse">
                        <thead className="bg-[#f8f8f7] text-zinc-400 font-medium text-[11px] border-b border-zinc-200/80">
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
                        <tbody className="divide-y divide-zinc-200/70">
                          {filteredAttendanceLogs.map((rec) => {
                            const { netStr } = calculateNetHoursAndMinutes(rec);
                            const breakCount = rec.breaks ? rec.breaks.length : 0;
                            return (
                              <tr key={rec.id || rec._id} className="hover:bg-[#f8f8f7] transition-colors">
                                <td className="p-4 font-semibold text-zinc-900 flex items-center gap-2">
                                  <Calendar className="w-4 h-4 text-zinc-400" />
                                  <span>{rec.workDate}</span>
                                </td>

                                <td className="p-4 text-zinc-700">
                                  {formatTime(rec.checkInTime)}
                                </td>

                                <td className="p-4 text-zinc-700">
                                  {formatTime(rec.checkOutTime)}
                                </td>

                                <td className="p-4 text-zinc-600">
                                  {breakCount > 0 ? (
                                    <span className="flex items-center gap-1.5 text-zinc-800">
                                      <Coffee className="w-3.5 h-3.5 text-amber-600" />
                                      <span>{breakCount} session(s)</span>
                                    </span>
                                  ) : (
                                    <span className="text-zinc-400">None</span>
                                  )}
                                </td>

                                <td className="p-4 font-semibold text-emerald-700">
                                  {netStr}
                                </td>

                                <td className="p-4 text-zinc-700 font-medium">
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
                  <div className="flex items-center justify-between bg-[#f8f8f7] p-4 border border-zinc-200/90 rounded-xl">
                    <div className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                      <FolderGit2 className="w-4 h-4 text-zinc-600" />
                      <span>Assigned Ongoing Projects &amp; Milestones</span>
                    </div>
                    <div className="text-xs text-zinc-500">
                      Total Projects: <span className="font-semibold text-zinc-900">{assignedProjects.length}</span>
                    </div>
                  </div>

                  {assignedProjects.length === 0 ? (
                    <div className="bg-white border border-zinc-200/90 rounded-xl p-16 text-center text-zinc-400 text-xs">
                      No ongoing projects assigned to this employee. You can assign projects in the Ongoing Projects section.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {assignedProjects.map((proj) => (
                        <div key={proj.id || proj._id} className="bg-white border border-zinc-200/90 rounded-xl p-5 space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h4 className="font-semibold text-base text-zinc-900">
                                {proj.title}
                              </h4>
                              <div className="text-xs text-zinc-500 mt-0.5">
                                Role: <span className="text-zinc-900 font-medium">{proj.myRole || "Developer"}</span>
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-purple-700 font-semibold text-xs border border-purple-200/70">
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                              <span>{proj.status}</span>
                            </span>
                          </div>

                          <p className="text-xs text-zinc-500 leading-relaxed">
                            {proj.description || "No project overview specified."}
                          </p>

                          {/* Progress bar */}
                          <div className="space-y-1.5 pt-1">
                            <div className="flex items-center justify-between text-xs font-medium">
                              <span className="text-zinc-400 text-[11px]">Progress Status</span>
                              <span className="text-zinc-900 font-semibold">{proj.progress}%</span>
                            </div>
                            <div className="w-full bg-zinc-200/80 h-2 rounded-full overflow-hidden">
                              <div className="bg-[#111111] h-2 rounded-full transition-all" style={{ width: `${proj.progress}%` }} />
                            </div>
                          </div>

                          {/* Milestones & Repo */}
                          <div className="pt-3 border-t border-zinc-100 grid grid-cols-2 gap-3 text-xs">
                            <div>
                              <div className="text-zinc-400 text-[10px]">Next Milestone</div>
                              <div className="font-semibold text-zinc-800 truncate">{proj.nextMilestone || "N/A"}</div>
                            </div>
                            <div>
                              <div className="text-zinc-400 text-[10px]">Milestone Date</div>
                              <div className="font-semibold text-zinc-800">{proj.milestoneDate || "TBD"}</div>
                            </div>
                          </div>

                          {proj.githubRepo && (
                            <div className="pt-1">
                              <a
                                href={proj.githubRepo}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-medium text-[#0090ff] hover:underline flex items-center gap-1.5"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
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
                  <div className="bg-white border border-zinc-200/90 rounded-xl p-6 sm:p-8 space-y-6">
                    <div className="border-b border-zinc-200/80 pb-4">
                      <h3 className="font-semibold text-sm text-zinc-900 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-zinc-600" />
                        <span>Institutional &amp; Personal Credentials</span>
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 bg-[#f8f8f7] border border-zinc-200/90 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-zinc-400 font-medium text-[11px]">
                          <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                          <span>Kaishi Employee Email</span>
                        </div>
                        <div className="font-semibold text-zinc-900 break-all text-sm">
                          {selectedEmployee.email}
                        </div>
                      </div>

                      <div className="p-4 bg-[#f8f8f7] border border-zinc-200/90 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-zinc-400 font-medium text-[11px]">
                          <UserCheck className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                          <span>Age</span>
                        </div>
                        <div className="font-semibold text-zinc-900 text-sm">
                          {selectedEmployee.age} years old
                        </div>
                      </div>

                      <div className="p-4 bg-[#f8f8f7] border border-zinc-200/90 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-zinc-400 font-medium text-[11px]">
                          <Building2 className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                          <span>Institute / University</span>
                        </div>
                        <div className="font-semibold text-zinc-900 text-sm">
                          {selectedEmployee.institute}
                        </div>
                      </div>

                      <div className="p-4 bg-[#f8f8f7] border border-zinc-200/90 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-zinc-400 font-medium text-[11px]">
                          <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                          <span>Institutional Email</span>
                        </div>
                        <div className="font-semibold text-zinc-900 break-all text-sm">
                          {selectedEmployee.instituteEmail}
                        </div>
                      </div>

                      <div className="p-4 bg-[#f8f8f7] border border-zinc-200/90 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-zinc-400 font-medium text-[11px]">
                          <Briefcase className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                          <span>Position</span>
                        </div>
                        <div className="font-semibold text-zinc-900 text-sm">
                          {selectedEmployee.position}
                        </div>
                      </div>
                    </div>

                    {/* Address */}
                    <div className="p-5 bg-[#f8f8f7] border border-zinc-200/90 rounded-xl space-y-1.5">
                      <div className="flex items-center gap-1.5 text-zinc-400 font-medium text-[11px]">
                        <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        <span>Residential Address</span>
                      </div>
                      <div className="font-medium text-zinc-900 text-xs sm:text-sm leading-relaxed">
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
    <div className="space-y-5">
      {/* Sub-header tabs & action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200/80 pb-2.5">
        <div className="flex items-center gap-6">
          <button
            onClick={() => setCategoryFilter("ALL")}
            className={`text-xs transition-all cursor-pointer pb-2.5 -mb-3 ${
              categoryFilter === "ALL"
                ? "border-b-2 border-zinc-900 font-semibold text-zinc-900"
                : "text-zinc-400 hover:text-zinc-700 font-medium"
            }`}
          >
            Summary ({employees.length})
          </button>
          <button
            onClick={() => setCategoryFilter("DEVELOPMENT")}
            className={`text-xs transition-all cursor-pointer pb-2.5 -mb-3 ${
              categoryFilter === "DEVELOPMENT"
                ? "border-b-2 border-zinc-900 font-semibold text-zinc-900"
                : "text-zinc-400 hover:text-zinc-700 font-medium"
            }`}
          >
            Development ({employees.filter((e) => e.category !== "NON_DEVELOPMENT").length})
          </button>
          <button
            onClick={() => setCategoryFilter("NON_DEVELOPMENT")}
            className={`text-xs transition-all cursor-pointer pb-2.5 -mb-3 ${
              categoryFilter === "NON_DEVELOPMENT"
                ? "border-b-2 border-zinc-900 font-semibold text-zinc-900"
                : "text-zinc-400 hover:text-zinc-700 font-medium"
            }`}
          >
            Non-Development ({employees.filter((e) => e.category === "NON_DEVELOPMENT").length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setInitialModalEmployees(tableSelectedEmployees);
              setIsBroadcastModalOpen(true);
            }}
            className="bg-[#0090ff] hover:bg-[#007ce0] text-white font-medium text-xs px-4 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Broadcast Mail</span>
            {tableSelectedEmployees.length > 0 && (
              <span className="bg-white text-[#0090ff] text-[10px] font-semibold px-1.5 py-0.2 rounded-full ml-0.5">
                {tableSelectedEmployees.length}
              </span>
            )}
          </button>

          <button
            onClick={openAddModal}
            className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-4 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add New Employee</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#f8f8f7] p-3.5 border border-zinc-200/80 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, position, institute..."
            className="w-full pl-8 pr-4 py-2 border border-zinc-200 rounded-lg text-xs bg-white focus:border-zinc-900 outline-none"
          />
        </div>

        <div className="flex items-center gap-3 self-end sm:self-center flex-wrap">
          {tableSelectedEmployees.length > 0 && (
            <div className="flex items-center gap-2 bg-white border border-zinc-200/90 px-3 py-1 rounded-full shadow-2xs">
              <span className="text-xs font-semibold text-zinc-900">
                {tableSelectedEmployees.length} selected
              </span>
              <button
                type="button"
                onClick={() => {
                  setInitialModalEmployees(tableSelectedEmployees);
                  setIsBroadcastModalOpen(true);
                }}
                className="px-3 py-1 bg-[#0090ff] hover:bg-[#007ce0] text-white text-[11px] font-medium rounded-full flex items-center gap-1 cursor-pointer transition-all"
              >
                <Mail className="w-3 h-3" />
                <span>Send Mail</span>
              </button>
              <button
                type="button"
                onClick={() => setTableSelectedEmployees([])}
                className="text-[11px] text-zinc-400 hover:text-zinc-900 font-medium cursor-pointer px-1"
                title="Clear Selection"
              >
                Clear
              </button>
            </div>
          )}
          <div className="text-xs text-zinc-400">
            Showing <span className="text-zinc-900 font-semibold">{filteredEmployees.length}</span> team members
          </div>
        </div>
      </div>

      {/* Upcoming Birthdays Panel */}
      <UpcomingBirthdaysWidget employees={employees} />

      {/* Table */}
      <div className="bg-white border border-zinc-200/90 rounded-xl overflow-x-auto">
        <table className="w-full min-w-[880px] text-left text-xs text-zinc-800 border-collapse">
          <thead className="bg-[#f8f8f7] text-zinc-400 font-medium text-[11px] border-b border-zinc-200/80">
            <tr>
              <th className="py-3 px-4 w-10 text-center">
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
                  className="h-3.5 w-3.5 accent-zinc-900 rounded border-zinc-300 cursor-pointer"
                />
              </th>
              <th className="py-3 px-4 whitespace-nowrap">Employee Name</th>
              <th className="py-3 px-4 whitespace-nowrap">Contact &amp; Institute</th>
              <th className="py-3 px-4 whitespace-nowrap">Position &amp; Track</th>
              <th className="py-3 px-4 whitespace-nowrap">Age / Location</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200/70">
            {filteredEmployees.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-10 text-center text-zinc-400">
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
                    className={`hover:bg-[#f8f8f7]/80 cursor-pointer transition-colors group ${
                      isChecked ? "bg-emerald-50/40" : ""
                    }`}
                  >
                    <td className="py-3.5 px-4 w-10 text-center" onClick={(e) => e.stopPropagation()}>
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
                        className="h-3.5 w-3.5 accent-zinc-900 rounded border-zinc-300 cursor-pointer"
                      />
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-zinc-900 text-[13px] group-hover:underline transition-colors">
                        {emp.name}
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">
                        {emp.email}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-zinc-900 text-[13px]">
                        {emp.institute || "-"}
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">
                        {emp.instituteEmail || "Institute"}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-zinc-900 text-[13px]">
                        {emp.position}
                      </div>
                      <div className="mt-1">
                        {emp.category === "NON_DEVELOPMENT" ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white border border-zinc-200/90 rounded-full font-semibold text-[10px] text-zinc-800 shadow-2xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-500 ring-3 ring-purple-500/15" />
                            <span>Non-Dev Track</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white border border-zinc-200/90 rounded-full font-semibold text-[10px] text-zinc-800 shadow-2xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ring-3 ring-emerald-500/15" />
                            <span>Dev Track</span>
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="text-zinc-900 font-medium text-[13px]">{emp.age} yrs</div>
                      <div className="text-[11px] text-zinc-400 truncate max-w-[160px] mt-0.5" title={emp.address}>
                        {emp.address}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setInitialModalEmployees([emp]);
                            setIsBroadcastModalOpen(true);
                          }}
                          title="Send Custom Email to Employee"
                          className="p-1.5 bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-700 border border-zinc-200/80 rounded-full transition-all cursor-pointer shrink-0"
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
                              className="px-3.5 py-1 bg-[#111111] hover:bg-zinc-800 text-white font-medium text-[11px] rounded-full transition-all cursor-pointer flex items-center gap-1"
                            >
                              <span>Dashboard</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => openEditModal(emp)}
                              title="View & Edit Non-Dev Profile"
                              className="px-3.5 py-1 bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-800 border border-zinc-200/80 font-medium text-[11px] rounded-full transition-all cursor-pointer flex items-center gap-1"
                            >
                              <span>Details</span>
                            </button>
                          );
                        })()}
                        <button
                          onClick={() => openEditModal(emp)}
                          title="Edit Employee"
                          className="p-1.5 bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-700 border border-zinc-200/80 rounded-full transition-all cursor-pointer"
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
                          className="p-1.5 bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-700 border border-zinc-200/80 rounded-full transition-all cursor-pointer"
                        >
                          <Shield className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteEmployee(emp.id || emp._id)}
                          title="Delete Employee"
                          className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-all cursor-pointer"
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
