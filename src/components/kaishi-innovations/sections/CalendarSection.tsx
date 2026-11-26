"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  User,
  Clock,
  Calendar as CalendarIcon,
  CalendarDays,
  X,
  Loader2,
  Plus,
  Edit2,
  Trash2,
  AlertCircle,
  Search,
  RotateCcw,
  Layers,
  MapPin,
  ArrowLeftRight,
  CheckCircle2,
  FileText,
} from "lucide-react";

interface CalendarSectionProps {
  employees: any[];
}

export const isDevOrUiUxEmployee = (emp: any) => {
  if (!emp) return false;
  return true;
};

export const getColomboTodayDateStr = () => {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
};

export const getEmpRegDateStr = (emp: any) => {
  const reg = emp?.createdAt || emp?.joinedDate || emp?.created_at;
  if (!reg) return "";
  try {
    return new Date(reg).toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
  } catch {
    return "";
  }
};

const parseDateStr = (dateStr: string): Date => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
};

const toDateStr = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const addDays = (dateStr: string, days: number): string => {
  const d = parseDateStr(dateStr);
  d.setDate(d.getDate() + days);
  return toDateStr(d);
};

const getMondayOfWeek = (dateStr: string): string => {
  const d = parseDateStr(dateStr);
  const day = d.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  return toDateStr(d);
};

export default function CalendarSection({ employees }: CalendarSectionProps) {
  const todayStr = getColomboTodayDateStr();

  // Active selected date (highlighted in crimson red #e11d48 like the reference design)
  const [selectedDateStr, setSelectedDateStr] = useState<string>(todayStr);
  // Start date of the 6-day / 7-day column window
  const [weekStartStr, setWeekStartStr] = useState<string>(() => getMondayOfWeek(todayStr));
  // Number of columns in Week Schedule view (6 = MON-SAT like reference image, 7 = MON-SUN)
  const [columnsCount, setColumnsCount] = useState<6 | 7>(6);
  // Calendar layout mode: "columns" (Editorial Day Columns from reference image) | "month" (Full Month Grid)
  const [layoutMode, setLayoutMode] = useState<"columns" | "month">("columns");

  // Floating "SELECT DATE" mini-calendar popover state
  const [isDatePickerOpen, setIsDatePickerOpen] = useState<boolean>(false);
  const [pickerMonthDate, setPickerMonthDate] = useState<Date>(() => parseDateStr(todayStr));
  const datePickerRef = useRef<HTMLDivElement | null>(null);

  // Filters
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [trackFilter, setTrackFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Data
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [leaveRecords, setLeaveRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dismissedVirtualLeaves, setDismissedVirtualLeaves] = useState<Record<string, boolean>>({});

  // Day Overview Modal (when clicking a day in Month Grid or "View All" on a day column)
  const [selectedDayEvents, setSelectedDayEvents] = useState<{
    dateStr: string;
    attendances: any[];
    leaves: any[];
  } | null>(null);

  // Modals for Creating & Editing Attendance and Leave Records
  const [isAddAttendanceOpen, setIsAddAttendanceOpen] = useState(false);
  const [isEditAttendanceOpen, setIsEditAttendanceOpen] = useState(false);
  const [isAddLeaveOpen, setIsAddLeaveOpen] = useState(false);
  const [isEditLeaveOpen, setIsEditLeaveOpen] = useState(false);

  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [addErrors, setAddErrors] = useState<{ [key: string]: string }>({});
  const [editErrors, setEditErrors] = useState<{ [key: string]: string }>({});

  // Add Attendance Form State
  const [formData, setFormData] = useState({
    employeeId: "",
    workDate: todayStr,
    status: "COMPLETED",
    checkInTime: "09:00",
    checkOutTime: "17:00",
    approvedSelfStudyMinutes: 0,
    note: "",
  });

  // Edit Attendance Form State (All details editable)
  const [editFormData, setEditFormData] = useState({
    id: "",
    employeeId: "",
    employeeName: "",
    workDate: "",
    status: "COMPLETED",
    checkInTime: "",
    checkOutTime: "",
    approvedSelfStudyMinutes: 0,
    note: "",
  });

  // Add Leave Form State
  const [addLeaveForm, setAddLeaveForm] = useState({
    employeeId: "",
    leaveType: "NORMAL",
    startDate: todayStr,
    endDate: todayStr,
    status: "APPROVED",
    reason: "",
    adminNote: "",
    driveUrl: "",
    isUnexpected: false,
    isQuotaExceeded: false,
  });

  // Edit Leave Form State (All details editable)
  const [editLeaveForm, setEditLeaveForm] = useState({
    id: "",
    employeeId: "",
    employeeName: "",
    leaveType: "NORMAL",
    startDate: "",
    endDate: "",
    status: "APPROVED",
    reason: "",
    adminNote: "",
    driveUrl: "",
    isUnexpected: false,
    isQuotaExceeded: false,
  });

  const [allEmployees, setAllEmployees] = useState<any[]>(employees || []);

  useEffect(() => {
    if (!employees || employees.length === 0) {
      fetch("/api/employees")
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.employees) {
            setAllEmployees(data.employees);
          }
        })
        .catch((err) => console.error("Failed to load employees for calendar:", err));
    } else {
      setAllEmployees(employees);
    }
  }, [employees]);

  // Close floating mini-calendar popover on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(e.target as Node)) {
        setIsDatePickerOpen(false);
      }
    };
    if (isDatePickerOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDatePickerOpen]);

  const eligibleEmployees = (allEmployees || []).filter(isDevOrUiUxEmployee);

  const filteredEmployees = eligibleEmployees.filter((emp) => {
    if (selectedEmployeeId !== "ALL" && String(emp.id || emp._id) !== String(selectedEmployeeId)) {
      return false;
    }

    if (trackFilter === "DEVELOPMENT") {
      if (emp.category !== "DEVELOPMENT") return false;
    } else if (trackFilter === "UI_UX") {
      const pos = String(emp.position || emp.role || "").toUpperCase();
      if (!pos.includes("UI") && !pos.includes("UX")) return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const nameMatch = emp.name?.toLowerCase().includes(q);
      const emailMatch = emp.email?.toLowerCase().includes(q);
      const posMatch = emp.position?.toLowerCase().includes(q);
      if (!nameMatch && !emailMatch && !posMatch) return false;
    }

    return true;
  });

  const hasActiveFilters =
    selectedEmployeeId !== "ALL" ||
    statusFilter !== "ALL" ||
    trackFilter !== "ALL" ||
    searchQuery !== "";

  const handleResetFilters = () => {
    setSelectedEmployeeId("ALL");
    setStatusFilter("ALL");
    setTrackFilter("ALL");
    setSearchQuery("");
  };

  const fetchCalendarData = async (showLoading: boolean = false) => {
    if (showLoading) setLoading(true);
    try {
      const res = await fetch(`/api/calendar?employeeId=${selectedEmployeeId}`);
      const data = await res.json();
      if (data.success) {
        setAttendanceRecords(data.attendance || []);
        setLeaveRecords(data.leaves || []);
      }
    } catch (err) {
      console.error("Failed to fetch calendar data:", err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendarData(true);
  }, [selectedEmployeeId]);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const shortDayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  const isDateInLeaveRange = (dateStr: string, leave: any) => {
    return dateStr >= leave.startDate && dateStr <= leave.endDate;
  };

  // Universal helper: get all attendance & leave events for any YYYY-MM-DD date string
  const getEventsForDateStr = (dateStr: string) => {
    const dObj = parseDateStr(dateStr);
    const dayOfWeek = dObj.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    let dayAttendances = attendanceRecords.filter((rec) => {
      if (rec.workDate !== dateStr) return false;
      if (selectedEmployeeId !== "ALL" || searchQuery.trim() !== "" || trackFilter !== "ALL") {
        const emp = filteredEmployees.find(
          (e) =>
            String(e.id || e._id) === String(rec.employeeId) ||
            e.email?.toLowerCase() === rec.employeeEmail?.toLowerCase()
        );
        return !!emp;
      }
      return true;
    });

    if (statusFilter !== "ALL" && statusFilter !== "ATTENDED") {
      dayAttendances = [];
    }

    let dayLeaves = leaveRecords.filter((rec) => {
      const st = (rec.status || "").toUpperCase();
      if (st === "CANCELLED" || st === "REJECTED") return false;
      if (!isDateInLeaveRange(dateStr, rec)) return false;
      if (selectedEmployeeId !== "ALL" || searchQuery.trim() !== "" || trackFilter !== "ALL") {
        const emp = filteredEmployees.find(
          (e) =>
            String(e.id || e._id) === String(rec.employeeId) ||
            e.email?.toLowerCase() === rec.employeeEmail?.toLowerCase()
        );
        return !!emp;
      }
      return true;
    });

    // Auto-detect unexpected absences on past weekdays
    if (!isWeekend && dateStr < todayStr) {
      filteredEmployees.forEach((emp) => {
        const empRegDate = getEmpRegDateStr(emp);
        if (empRegDate && dateStr <= empRegDate) return;

        const virtualId = `unexp_${emp.id || emp._id}_${dateStr}`;
        if (dismissedVirtualLeaves[virtualId]) return;

        const hasAttendance = dayAttendances.some(
          (a) =>
            String(a.employeeId) === String(emp.id || emp._id) ||
            a.employeeEmail?.toLowerCase() === emp.email?.toLowerCase()
        );
        const hasAnyLeaveRecord = leaveRecords.some(
          (l) =>
            isDateInLeaveRange(dateStr, l) &&
            (String(l.employeeId) === String(emp.id || emp._id) ||
              l.employeeEmail?.toLowerCase() === emp.email?.toLowerCase())
        );

        if (!hasAttendance && !hasAnyLeaveRecord) {
          dayLeaves.push({
            id: virtualId,
            _id: virtualId,
            employeeId: emp.id || emp._id,
            employeeEmail: emp.email,
            employeeName: emp.name,
            leaveType: "UNEXPECTED LEAVE",
            status: "UNEXPECTED",
            isUnexpected: true,
            startDate: dateStr,
            endDate: dateStr,
            reason: "Unexcused Absence (No attendance marked & no leave requested)",
          });
        }
      });
    }

    if (statusFilter === "ATTENDED") {
      dayLeaves = [];
    } else if (statusFilter === "APPROVED") {
      dayLeaves = dayLeaves.filter((l) => l.status === "APPROVED" && !l.isUnexpected && !l.isQuotaExceeded);
    } else if (statusFilter === "UNEXPECTED") {
      dayLeaves = dayLeaves.filter(
        (l) => l.isUnexpected || l.status === "UNEXPECTED" || l.leaveType === "UNEXPECTED LEAVE"
      );
    } else if (statusFilter === "EXCEEDED_QUOTA") {
      dayLeaves = dayLeaves.filter((l) => l.isQuotaExceeded || l.status === "EXCEEDED_QUOTA");
    }

    return { dateStr, attendances: dayAttendances, leaves: dayLeaves, isWeekend };
  };

  // Format check-in / check-out time as HH:MM (24h format like "17:00" in reference image)
  const formatTime24 = (isoOrDate?: string | null) => {
    if (!isoOrDate) return "";
    try {
      const d = new Date(isoOrDate);
      if (isNaN(d.getTime())) return "";
      return d.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    } catch {
      return "";
    }
  };

  // Convert ISO datetime to local YYYY-MM-DDTHH:MM for datetime-local input
  const toLocalDateTimeInput = (isoOrDate?: string | null, fallbackDateStr?: string) => {
    if (!isoOrDate) {
      return fallbackDateStr ? `${fallbackDateStr}T09:00` : "";
    }
    try {
      const d = new Date(isoOrDate);
      if (isNaN(d.getTime())) return "";
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      const hrs = String(d.getHours()).padStart(2, "0");
      const mins = String(d.getMinutes()).padStart(2, "0");
      return `${y}-${m}-${day}T${hrs}:${mins}`;
    } catch {
      return "";
    }
  };

  // Employee position/role lookup for event card subtitle
  const getEmployeeMeta = (empId?: string, empEmail?: string) => {
    const found = eligibleEmployees.find(
      (e) =>
        (empId && String(e.id || e._id) === String(empId)) ||
        (empEmail && e.email?.toLowerCase() === empEmail.toLowerCase())
    );
    return found?.position || found?.role || "Kaishi Studio Team";
  };

  // Navigation Handlers
  const handleSelectDate = (dateStr: string) => {
    setSelectedDateStr(dateStr);
    setWeekStartStr(getMondayOfWeek(dateStr));
    setPickerMonthDate(parseDateStr(dateStr));
  };

  const handlePrevPeriod = () => {
    if (layoutMode === "columns") {
      const prevStart = addDays(weekStartStr, -7);
      setWeekStartStr(prevStart);
      setSelectedDateStr(prevStart);
      setPickerMonthDate(parseDateStr(prevStart));
    } else {
      const d = new Date(pickerMonthDate.getFullYear(), pickerMonthDate.getMonth() - 1, 1);
      setPickerMonthDate(d);
      setSelectedDateStr(toDateStr(d));
      setWeekStartStr(getMondayOfWeek(toDateStr(d)));
    }
  };

  const handleNextPeriod = () => {
    if (layoutMode === "columns") {
      const nextStart = addDays(weekStartStr, 7);
      setWeekStartStr(nextStart);
      setSelectedDateStr(nextStart);
      setPickerMonthDate(parseDateStr(nextStart));
    } else {
      const d = new Date(pickerMonthDate.getFullYear(), pickerMonthDate.getMonth() + 1, 1);
      setPickerMonthDate(d);
      setSelectedDateStr(toDateStr(d));
      setWeekStartStr(getMondayOfWeek(toDateStr(d)));
    }
  };

  const handleJumpToday = () => {
    handleSelectDate(todayStr);
  };

  // Build week days array for the Vertical Day Columns view
  const weekDays = Array.from({ length: columnsCount }).map((_, idx) => {
    const dateStr = addDays(weekStartStr, idx);
    const dObj = parseDateStr(dateStr);
    return {
      dateStr,
      dayNum: dObj.getDate(),
      dayLabel: shortDayNames[dObj.getDay()],
      monthName: monthNames[dObj.getMonth()],
      year: dObj.getFullYear(),
    };
  });

  // Format top-left range label like "19 - 24 AUGUST" in the reference design
  const getRangeHeaderLabel = () => {
    if (layoutMode === "month") {
      return `${monthNames[pickerMonthDate.getMonth()].toUpperCase()} ${pickerMonthDate.getFullYear()}`;
    }
    const first = weekDays[0];
    const last = weekDays[weekDays.length - 1];
    if (!first || !last) return "";
    if (first.monthName === last.monthName) {
      return `${first.dayNum} - ${last.dayNum} ${first.monthName.toUpperCase()}`;
    }
    return `${first.dayNum} ${first.monthName.slice(0, 3).toUpperCase()} - ${last.dayNum} ${last.monthName.slice(0, 3).toUpperCase()}`;
  };

  // Open Edit Attendance Modal with all fields pre-filled
  const openEditAttendanceModal = (att: any) => {
    setEditErrors({});
    setEditFormData({
      id: att.id || att._id,
      employeeId: String(att.employeeId || ""),
      employeeName: att.employeeName || "Employee",
      workDate: att.workDate || selectedDateStr,
      status: att.status || "COMPLETED",
      checkInTime: toLocalDateTimeInput(att.checkInTime, att.workDate),
      checkOutTime: att.checkOutTime ? toLocalDateTimeInput(att.checkOutTime, att.workDate) : "",
      approvedSelfStudyMinutes: Number(att.approvedSelfStudyMinutes) || 0,
      note: "",
    });
    setIsEditAttendanceOpen(true);
  };

  // Open Edit Leave Modal with all fields pre-filled
  const openEditLeaveModal = (lve: any) => {
    setEditErrors({});
    setEditLeaveForm({
      id: String(lve.id || lve._id || ""),
      employeeId: String(lve.employeeId || ""),
      employeeName: lve.employeeName || "Employee",
      leaveType: lve.leaveType || "NORMAL",
      startDate: lve.startDate || selectedDateStr,
      endDate: lve.endDate || lve.startDate || selectedDateStr,
      status: lve.status || "APPROVED",
      reason: lve.reason || "",
      adminNote: lve.adminNote || "",
      driveUrl: lve.driveUrl || "",
      isUnexpected: Boolean(lve.isUnexpected || lve.status === "UNEXPECTED"),
      isQuotaExceeded: Boolean(lve.isQuotaExceeded),
    });
    setIsEditLeaveOpen(true);
  };

  // Open Add Attendance Modal for a specific date
  const openAddAttendanceForDate = (dateStr: string) => {
    setAddErrors({});
    const defaultEmpId =
      selectedEmployeeId !== "ALL"
        ? selectedEmployeeId
        : eligibleEmployees[0]?.id || eligibleEmployees[0]?._id || "";
    setFormData({
      employeeId: defaultEmpId,
      workDate: dateStr,
      status: "COMPLETED",
      checkInTime: "09:00",
      checkOutTime: "17:00",
      approvedSelfStudyMinutes: 0,
      note: "",
    });
    setIsAddAttendanceOpen(true);
  };

  // Open Add Leave Modal for a specific date
  const openAddLeaveForDate = (dateStr: string) => {
    setAddErrors({});
    const defaultEmpId =
      selectedEmployeeId !== "ALL"
        ? selectedEmployeeId
        : eligibleEmployees[0]?.id || eligibleEmployees[0]?._id || "";
    setAddLeaveForm({
      employeeId: defaultEmpId,
      leaveType: "NORMAL",
      startDate: dateStr,
      endDate: dateStr,
      status: "APPROVED",
      reason: "",
      adminNote: "",
      driveUrl: "",
      isUnexpected: false,
      isQuotaExceeded: false,
    });
    setIsAddLeaveOpen(true);
  };

  // Create Attendance
  const handleCreateAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMessage(null);

    const errors: { [key: string]: string } = {};
    if (!formData.employeeId) errors.employeeId = "Please select an employee.";
    if (!formData.workDate) errors.workDate = "Please choose a valid work date.";
    if (formData.checkInTime && formData.checkOutTime) {
      if (formData.checkOutTime <= formData.checkInTime) {
        errors.checkOutTime = "Check-out time must be later than check-in time.";
      }
    }

    if (Object.keys(errors).length > 0) {
      setAddErrors(errors);
      return;
    }

    setAddErrors({});
    setActionLoading(true);

    try {
      const checkInDateTime = formData.checkInTime
        ? `${formData.workDate}T${formData.checkInTime}:00`
        : null;
      const checkOutDateTime = formData.checkOutTime
        ? `${formData.workDate}T${formData.checkOutTime}:00`
        : null;

      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: formData.employeeId,
          workDate: formData.workDate,
          status: formData.status,
          checkInTime: checkInDateTime,
          checkOutTime: checkOutDateTime,
          approvedSelfStudyMinutes: formData.approvedSelfStudyMinutes,
          note: formData.note,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setActionMessage({ type: "success", text: "Attendance record added successfully!" });
        setIsAddAttendanceOpen(false);
        fetchCalendarData();
      } else {
        setActionMessage({ type: "error", text: data.message || "Failed to add attendance" });
      }
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "Network error" });
    } finally {
      setActionLoading(false);
    }
  };

  // Update Attendance (All Details)
  const handleUpdateAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMessage(null);

    const errors: { [key: string]: string } = {};
    if (editFormData.checkInTime && editFormData.checkOutTime) {
      if (new Date(editFormData.checkOutTime) <= new Date(editFormData.checkInTime)) {
        errors.checkOutTime = "Check-out datetime must be later than check-in datetime.";
      }
    }

    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }

    setEditErrors({});
    setActionLoading(true);

    try {
      const res = await fetch("/api/attendance", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editFormData.id,
          employeeId: editFormData.employeeId,
          workDate: editFormData.workDate,
          status: editFormData.status,
          checkInTime: editFormData.checkInTime ? new Date(editFormData.checkInTime).toISOString() : null,
          checkOutTime: editFormData.checkOutTime ? new Date(editFormData.checkOutTime).toISOString() : null,
          approvedSelfStudyMinutes: editFormData.approvedSelfStudyMinutes,
          note: editFormData.note,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setActionMessage({ type: "success", text: "Attendance record updated!" });
        setIsEditAttendanceOpen(false);
        setSelectedDayEvents(null);
        fetchCalendarData();
      } else {
        setActionMessage({ type: "error", text: data.message || "Failed to update attendance" });
      }
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "Network error" });
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Attendance
  const handleDeleteAttendance = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete the attendance record for ${name}?`)) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetch(`/api/attendance?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage({ type: "success", text: "Attendance record deleted!" });
        setIsEditAttendanceOpen(false);
        setSelectedDayEvents(null);
        fetchCalendarData();
      } else {
        setActionMessage({ type: "error", text: data.message || "Failed to delete attendance record" });
      }
    } catch (err: any) {
      setActionMessage({ type: "error", text: "Error deleting attendance record: " + err.message });
    } finally {
      setActionLoading(false);
    }
  };

  // Convert Attendance -> Leave in 1 click
  const handleConvertAttendanceToLeave = async () => {
    if (!editFormData.id || !editFormData.employeeId) return;
    setActionLoading(true);
    setActionMessage(null);
    try {
      await fetch(`/api/attendance?id=${editFormData.id}`, { method: "DELETE" });
      const res = await fetch("/api/leave-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: editFormData.employeeId,
          leaveType: "NORMAL",
          startDate: editFormData.workDate,
          endDate: editFormData.workDate,
          status: "APPROVED",
          reason: editFormData.note || "Converted from Attendance by Admin",
          adminNote: "Converted from Attendance to Approved Leave",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage({
          type: "success",
          text: `Converted ${editFormData.employeeName}'s record on ${editFormData.workDate} to Approved Leave!`,
        });
        setIsEditAttendanceOpen(false);
        setSelectedDayEvents(null);
        fetchCalendarData();
      } else {
        setActionMessage({ type: "error", text: data.message || "Failed to convert to leave" });
      }
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "Error converting record" });
    } finally {
      setActionLoading(false);
    }
  };

  // Create Leave Record
  const handleCreateLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMessage(null);

    if (!addLeaveForm.employeeId || !addLeaveForm.startDate) {
      setActionMessage({ type: "error", text: "Employee and Start Date are required." });
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetch("/api/leave-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addLeaveForm),
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage({ type: "success", text: "Leave record added successfully!" });
        setIsAddLeaveOpen(false);
        fetchCalendarData();
      } else {
        setActionMessage({ type: "error", text: data.message || "Failed to create leave record" });
      }
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "Network error" });
    } finally {
      setActionLoading(false);
    }
  };

  // Update Leave Record (All Details)
  const handleUpdateLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMessage(null);
    setActionLoading(true);

    try {
      const res = await fetch("/api/leave-requests", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editLeaveForm.id,
          employeeId: editLeaveForm.employeeId,
          leaveType: editLeaveForm.leaveType,
          startDate: editLeaveForm.startDate,
          endDate: editLeaveForm.endDate || editLeaveForm.startDate,
          status: editLeaveForm.status,
          reason: editLeaveForm.reason,
          adminNote: editLeaveForm.adminNote,
          driveUrl: editLeaveForm.driveUrl,
          isUnexpected: editLeaveForm.isUnexpected,
          isQuotaExceeded: editLeaveForm.isQuotaExceeded,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setActionMessage({ type: "success", text: "Leave record updated successfully!" });
        setIsEditLeaveOpen(false);
        setSelectedDayEvents(null);
        fetchCalendarData();
      } else {
        setActionMessage({ type: "error", text: data.message || "Failed to update leave record" });
      }
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "Network error" });
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Leave Record
  const handleDeleteLeave = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete this leave record for ${name}?`)) {
      return;
    }

    setActionLoading(true);
    try {
      if (id.startsWith("unexp_")) {
        setDismissedVirtualLeaves((prev) => ({ ...prev, [id]: true }));
        setActionMessage({ type: "success", text: "Unexpected leave cleared from schedule." });
        setIsEditLeaveOpen(false);
        setSelectedDayEvents(null);
        setActionLoading(false);
        return;
      }

      const res = await fetch(`/api/leave-requests?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage({ type: "success", text: "Leave record deleted!" });
        setIsEditLeaveOpen(false);
        setSelectedDayEvents(null);
        fetchCalendarData();
      } else {
        setActionMessage({ type: "error", text: data.message || "Failed to delete leave record" });
      }
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "Error deleting leave" });
    } finally {
      setActionLoading(false);
    }
  };

  // Convert Leave -> Attendance (Mark as Present) in 1 click
  const handleConvertLeaveToAttendance = async () => {
    if (!editLeaveForm.employeeId || !editLeaveForm.startDate) return;
    setActionLoading(true);
    setActionMessage(null);

    try {
      if (!editLeaveForm.id.startsWith("unexp_")) {
        await fetch(`/api/leave-requests?id=${editLeaveForm.id}`, { method: "DELETE" });
      } else {
        setDismissedVirtualLeaves((prev) => ({ ...prev, [editLeaveForm.id]: true }));
      }

      const workDate = editLeaveForm.startDate;
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: editLeaveForm.employeeId,
          workDate,
          status: "COMPLETED",
          checkInTime: `${workDate}T09:00:00`,
          checkOutTime: `${workDate}T17:00:00`,
          note: "Converted from Leave to Present Attendance by Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage({
          type: "success",
          text: `Converted ${editLeaveForm.employeeName}'s leave on ${workDate} to Present Attendance!`,
        });
        setIsEditLeaveOpen(false);
        setSelectedDayEvents(null);
        fetchCalendarData();
      } else {
        setActionMessage({ type: "error", text: data.message || "Failed to convert leave to attendance" });
      }
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "Error converting leave to attendance" });
    } finally {
      setActionLoading(false);
    }
  };

  // Build 42-cell grid for the floating "SELECT DATE" mini-calendar popover & Month Grid view
  const buildMonthCells = (monthDateObj: Date) => {
    const y = monthDateObj.getFullYear();
    const m = monthDateObj.getMonth();
    const firstDay = new Date(y, m, 1);
    const lastDay = new Date(y, m + 1, 0);
    const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Monday=0..Sunday=6
    const totalDays = lastDay.getDate();
    const prevMonthLastDay = new Date(y, m, 0).getDate();

    const cells: Array<{
      dateStr: string;
      dayNum: number;
      inCurrentMonth: boolean;
    }> = [];

    // Leading days from previous month
    for (let i = startOffset - 1; i >= 0; i--) {
      const dNum = prevMonthLastDay - i;
      const d = new Date(y, m - 1, dNum);
      cells.push({
        dateStr: toDateStr(d),
        dayNum: dNum,
        inCurrentMonth: false,
      });
    }

    // Current month days
    for (let dNum = 1; dNum <= totalDays; dNum++) {
      const d = new Date(y, m, dNum);
      cells.push({
        dateStr: toDateStr(d),
        dayNum: dNum,
        inCurrentMonth: true,
      });
    }

    // Trailing days from next month to fill 42 cells (6 rows x 7 cols)
    let nextDay = 1;
    while (cells.length < 42) {
      const d = new Date(y, m + 1, nextDay++);
      cells.push({
        dateStr: toDateStr(d),
        dayNum: d.getDate(),
        inCurrentMonth: false,
      });
    }

    return cells;
  };

  const miniCalendarCells = buildMonthCells(pickerMonthDate);
  const selectedDayOfWeekIndex = (() => {
    const day = parseDateStr(selectedDateStr).getDay();
    return day === 0 ? 6 : day - 1; // 0=MN, 1=TS, 2=WD, 3=TH, 4=FR, 5=ST, 6=SN
  })();

  return (
    <div className="space-y-5">
      {/* Action Feedback Banner */}
      {actionMessage && (
        <div
          className={`p-3 rounded-xl text-xs font-medium flex items-center justify-between border ${
            actionMessage.type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-rose-50 text-rose-700 border-rose-200"
          }`}
        >
          <span>{actionMessage.text}</span>
          <button onClick={() => setActionMessage(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top View & Quick Action Sub-Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200/80 pb-2.5">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setLayoutMode("columns")}
            className={`pb-2.5 -mb-3 text-xs transition-all cursor-pointer ${
              layoutMode === "columns"
                ? "border-b-2 border-[#e11d48] font-semibold text-zinc-900"
                : "text-zinc-400 hover:text-zinc-700 font-medium"
            }`}
          >
            Editorial Week Columns
          </button>
          <button
            type="button"
            onClick={() => setLayoutMode("month")}
            className={`pb-2.5 -mb-3 text-xs transition-all cursor-pointer ${
              layoutMode === "month"
                ? "border-b-2 border-[#e11d48] font-semibold text-zinc-900"
                : "text-zinc-400 hover:text-zinc-700 font-medium"
            }`}
          >
            Monthly Grid Overview
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {layoutMode === "columns" && (
            <div className="inline-flex items-center p-0.5 rounded-full bg-[#f4f4f2] border border-zinc-200/80 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => setColumnsCount(6)}
                className={`px-2.5 py-1 rounded-full cursor-pointer transition-all ${
                  columnsCount === 6 ? "bg-[#111111] text-white" : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                6 Days (Mon–Sat)
              </button>
              <button
                type="button"
                onClick={() => setColumnsCount(7)}
                className={`px-2.5 py-1 rounded-full cursor-pointer transition-all ${
                  columnsCount === 7 ? "bg-[#111111] text-white" : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                7 Days
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => openAddAttendanceForDate(selectedDateStr)}
            className="flex items-center gap-1.5 bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-3.5 py-1.5 rounded-full shadow-2xs cursor-pointer transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Attendance</span>
          </button>

          <button
            type="button"
            onClick={() => openAddLeaveForDate(selectedDateStr)}
            className="flex items-center gap-1.5 bg-[#e11d48] hover:bg-rose-700 text-white font-medium text-xs px-3.5 py-1.5 rounded-full shadow-2xs cursor-pointer transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Leave</span>
          </button>
        </div>
      </div>

      {/* Filtration Toolbar */}
      <div className="bg-[#f8f8f7] p-3.5 border border-zinc-200/80 rounded-xl space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* 1. Quick Employee Search */}
          <div className="relative flex items-center bg-white border border-zinc-200 rounded-lg px-3 py-1.5 focus-within:border-zinc-900 transition-all">
            <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employee or email..."
              className="w-full bg-transparent text-xs text-zinc-900 outline-none placeholder:text-zinc-400"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="text-zinc-400 hover:text-zinc-700 ml-1">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* 2. Employee Dropdown Filter */}
          <div className="flex items-center gap-2 bg-white border border-zinc-200 rounded-lg px-3 py-1.5 focus-within:border-zinc-900 transition-all">
            <User className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="w-full bg-transparent text-xs font-medium text-zinc-900 outline-none cursor-pointer"
            >
              <option value="ALL">All Employees ({eligibleEmployees.length})</option>
              {eligibleEmployees.map((emp) => (
                <option key={emp.id || emp._id} value={emp.id || emp._id}>
                  {emp.name} ({emp.position || emp.role || "Dev/UIUX"})
                </option>
              ))}
            </select>
          </div>

          {/* 3. Team Track Filter */}
          <div className="flex items-center gap-2 bg-white border border-zinc-200 rounded-lg px-3 py-1.5 focus-within:border-zinc-900 transition-all">
            <Layers className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <select
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
              className="w-full bg-transparent text-xs font-medium text-zinc-900 outline-none cursor-pointer"
            >
              <option value="ALL">All Teams (Dev &amp; UI/UX)</option>
              <option value="DEVELOPMENT">Development Team Only</option>
              <option value="UI_UX">UI/UX &amp; Design Team Only</option>
            </select>
          </div>

          {/* 4. Log Type / Status Filter */}
          <div className="flex items-center gap-2 bg-white border border-zinc-200 rounded-lg px-3 py-1.5 focus-within:border-zinc-900 transition-all">
            <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-transparent text-xs font-medium text-zinc-900 outline-none cursor-pointer"
            >
              <option value="ALL">All Attendance &amp; Leave Logs</option>
              <option value="ATTENDED">Attended Logs Only</option>
              <option value="APPROVED">Approved Leaves Only</option>
              <option value="UNEXPECTED">Unexpected Leaves Only</option>
              <option value="EXCEEDED_QUOTA">Exceeded Quota Only</option>
            </select>
          </div>
        </div>

        {/* Status Legend Pills & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-200/70">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => setStatusFilter("ALL")}
              className={`px-3 py-1 rounded-full border transition-all cursor-pointer ${
                statusFilter === "ALL"
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-white text-zinc-600 border-zinc-200/90 hover:bg-zinc-100"
              }`}
            >
              All Logs
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter(statusFilter === "ATTENDED" ? "ALL" : "ATTENDED")}
              className={`flex items-center gap-1.5 border px-3 py-1 rounded-full transition-all cursor-pointer ${
                statusFilter === "ATTENDED"
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-white text-zinc-800 border-zinc-200/90 hover:bg-zinc-100 shadow-2xs"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ring-3 ring-emerald-500/15" />
              <span>Attended</span>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter(statusFilter === "APPROVED" ? "ALL" : "APPROVED")}
              className={`flex items-center gap-1.5 border px-3 py-1 rounded-full transition-all cursor-pointer ${
                statusFilter === "APPROVED"
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-white text-zinc-800 border-zinc-200/90 hover:bg-zinc-100 shadow-2xs"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 ring-3 ring-amber-500/15" />
              <span>Approved Leave</span>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter(statusFilter === "UNEXPECTED" ? "ALL" : "UNEXPECTED")}
              className={`flex items-center gap-1.5 border px-3 py-1 rounded-full transition-all cursor-pointer ${
                statusFilter === "UNEXPECTED"
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-white text-zinc-800 border-zinc-200/90 hover:bg-zinc-100 shadow-2xs"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 ring-3 ring-purple-500/15" />
              <span>Unexpected Leave</span>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter(statusFilter === "EXCEEDED_QUOTA" ? "ALL" : "EXCEEDED_QUOTA")}
              className={`flex items-center gap-1.5 border px-3 py-1 rounded-full transition-all cursor-pointer ${
                statusFilter === "EXCEEDED_QUOTA"
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-white text-zinc-800 border-zinc-200/90 hover:bg-zinc-100 shadow-2xs"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 ring-3 ring-rose-500/15" />
              <span>Exceeded Quota</span>
            </button>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="flex items-center gap-1 text-[11px] font-medium text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* EDITORIAL CALENDAR FRAME (MATCHING calendar_page_design REFERENCE)    */}
      {/* ===================================================================== */}
      <div className="bg-white border border-zinc-200/90 rounded-2xl shadow-xs overflow-visible">
        {/* Top Editorial Calendar Bar: "< 19 - 24 AUGUST >" | "Calendar of Attendance & Leaves" | "[ SELECT DATE v ]" */}
        <div className="px-5 sm:px-8 py-5 border-b border-zinc-200/80 flex flex-col md:flex-row items-center justify-between gap-4 relative">
          {/* Left: Range Navigator */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrevPeriod}
              className="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-md hover:bg-zinc-100 transition-all cursor-pointer"
              title="Previous Period"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-xs font-bold uppercase tracking-wider text-zinc-800 min-w-[130px] text-center">
              {getRangeHeaderLabel()}
            </span>

            <button
              type="button"
              onClick={handleNextPeriod}
              className="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-md hover:bg-zinc-100 transition-all cursor-pointer"
              title="Next Period"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleJumpToday}
              className="ml-1 px-2.5 py-1 rounded-md bg-[#f8f8f7] hover:bg-zinc-200/70 border border-zinc-200/80 text-[10px] font-bold uppercase tracking-wider text-zinc-600 cursor-pointer transition-all"
            >
              Today
            </button>
          </div>

          {/* Center: Editorial Calendar Title */}
          <div className="text-center">
            <h2 className="text-base sm:text-lg font-bold text-zinc-900 tracking-tight">
              {selectedEmployeeId !== "ALL"
                ? `Schedule of ${
                    eligibleEmployees.find((e) => String(e.id || e._id) === String(selectedEmployeeId))?.name ||
                    "Employee"
                  }`
                : "Calendar of Attendance & Leaves"}
            </h2>
            <p className="text-[11px] text-zinc-400">
              Click any attendance or leave entry to edit all details, times, status, or convert
            </p>
          </div>

          {/* Right: "SELECT DATE" Button + Floating Mini-Calendar Popover */}
          <div className="relative" ref={datePickerRef}>
            <button
              type="button"
              onClick={() => setIsDatePickerOpen((prev) => !prev)}
              className="px-4 py-2 bg-white hover:bg-[#f8f8f7] border border-zinc-200/90 rounded-md flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-zinc-900 transition-all cursor-pointer shadow-2xs"
            >
              <CalendarIcon className="w-4 h-4 text-[#e11d48]" />
              <span>Select Date</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${
                  isDatePickerOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Floating Mini-Calendar Popover (Matches reference image right overlay) */}
            {isDatePickerOpen && (
              <div className="absolute right-0 top-full mt-2 z-40 w-72 sm:w-80 bg-white border border-zinc-200/90 rounded-xl shadow-2xl p-5 select-none">
                {/* Month & Year Navigator */}
                <div className="flex items-center justify-between mb-4">
                  <button
                    type="button"
                    onClick={() =>
                      setPickerMonthDate(
                        new Date(pickerMonthDate.getFullYear(), pickerMonthDate.getMonth() - 1, 1)
                      )
                    }
                    className="p-1 text-zinc-400 hover:text-zinc-900 rounded cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-900">
                    {monthNames[pickerMonthDate.getMonth()]} {pickerMonthDate.getFullYear()}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPickerMonthDate(
                        new Date(pickerMonthDate.getFullYear(), pickerMonthDate.getMonth() + 1, 1)
                      )
                    }
                    className="p-1 text-zinc-400 hover:text-zinc-900 rounded cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Weekday Headers: MN TS WD TH FR ST SN */}
                <div className="grid grid-cols-7 text-center mb-2">
                  {["MN", "TS", "WD", "TH", "FR", "ST", "SN"].map((wd, idx) => (
                    <div
                      key={wd}
                      className={`text-[10px] font-extrabold tracking-wider py-1 ${
                        idx === selectedDayOfWeekIndex ? "text-[#e11d48]" : "text-zinc-800"
                      }`}
                    >
                      {wd}
                    </div>
                  ))}
                </div>

                {/* 42-Day Grid */}
                <div className="grid grid-cols-7 gap-1 text-center">
                  {miniCalendarCells.map((cell) => {
                    const isSelected = cell.dateStr === selectedDateStr;
                    const isTodayCell = cell.dateStr === todayStr;

                    return (
                      <button
                        type="button"
                        key={cell.dateStr}
                        onClick={() => {
                          handleSelectDate(cell.dateStr);
                          setIsDatePickerOpen(false);
                        }}
                        className={`h-8 w-8 mx-auto rounded-md text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#e11d48] text-white shadow-sm"
                            : isTodayCell
                            ? "border border-[#e11d48] text-[#e11d48] font-extrabold"
                            : cell.inCurrentMonth
                            ? "text-zinc-700 hover:bg-zinc-100"
                            : "text-zinc-300 hover:bg-zinc-50"
                        }`}
                      >
                        {cell.dayNum}
                      </button>
                    );
                  })}
                </div>

                {/* Quick Footer inside Date Picker */}
                <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectDate(todayStr);
                      setIsDatePickerOpen(false);
                    }}
                    className="text-[#e11d48] font-bold hover:underline cursor-pointer"
                  >
                    Jump to Today
                  </button>
                  <span className="text-zinc-400 font-medium">{selectedDateStr}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* =================================================================== */}
        {/* MAIN BODY: LOADING OR EDITORIAL DAY COLUMNS OR MONTH GRID           */}
        {/* =================================================================== */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center space-y-2 text-zinc-400">
            <Loader2 className="w-6 h-6 animate-spin text-[#e11d48]" />
            <p className="text-xs font-medium">Loading Calendar Schedule...</p>
          </div>
        ) : layoutMode === "columns" ? (
          /* ================================================================= */
          /* VIEW 1: EDITORIAL MULTI-DAY VERTICAL COLUMNS (calendar_page_design)*/
          /* ================================================================= */
          <div className="overflow-x-auto">
            <div
              className={`min-w-[860px] grid ${
                columnsCount === 6 ? "grid-cols-6" : "grid-cols-7"
              } divide-x divide-zinc-200/80`}
            >
              {weekDays.map((dayCol) => {
                const { dateStr, attendances, leaves, isWeekend } = getEventsForDateStr(dayCol.dateStr);
                const isSelectedDay = dateStr === selectedDateStr;
                const isTodayDay = dateStr === todayStr;
                const totalItems = attendances.length + leaves.length;

                return (
                  <div key={dateStr} className="flex flex-col min-h-[520px] bg-white">
                    {/* Column Header (MON 19, TUE 20, WED 21...) */}
                    <div
                      onClick={() => setSelectedDateStr(dateStr)}
                      className={`px-5 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 cursor-pointer transition-colors group relative ${
                        isSelectedDay ? "bg-rose-50/30" : "hover:bg-zinc-100/80"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[11px] font-extrabold uppercase tracking-wider ${
                            isSelectedDay || isTodayDay ? "text-[#e11d48]" : "text-zinc-800"
                          }`}
                        >
                          {dayCol.dayLabel}
                        </span>

                        {/* Quick + Attendance / + Leave buttons on each day column */}
                        <div
                          className="flex items-center gap-1 opacity-85 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => openAddAttendanceForDate(dateStr)}
                            title={`Add Attendance on ${dateStr}`}
                            className="px-1.5 py-0.5 rounded bg-white hover:bg-zinc-900 hover:text-white text-zinc-700 border border-zinc-200/90 text-[9px] font-bold cursor-pointer transition-all"
                          >
                            +Att
                          </button>
                          <button
                            type="button"
                            onClick={() => openAddLeaveForDate(dateStr)}
                            title={`Add Leave on ${dateStr}`}
                            className="px-1.5 py-0.5 rounded bg-white hover:bg-[#e11d48] hover:text-white text-[#e11d48] border border-rose-200 text-[9px] font-bold cursor-pointer transition-all"
                          >
                            +Leave
                          </button>
                        </div>
                      </div>

                      <div className="flex items-baseline justify-between mt-1">
                        <span
                          className={`text-3xl sm:text-4xl font-extrabold tracking-tight leading-none ${
                            isSelectedDay || isTodayDay ? "text-[#e11d48]" : "text-zinc-900"
                          }`}
                        >
                          {dayCol.dayNum}
                        </span>
                        <span className="text-[10px] font-semibold text-zinc-400">
                          {totalItems > 0 ? `${totalItems} logs` : isWeekend ? "Weekend" : "No logs"}
                        </span>
                      </div>
                    </div>

                    {/* Column Timeline Events List */}
                    <div className="p-4 sm:p-5 space-y-5 flex-1">
                      {totalItems === 0 ? (
                        <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center space-y-2.5 text-zinc-300">
                          <p className="text-xs font-medium text-zinc-400">
                            {isWeekend ? "Weekend Off" : "No logs recorded"}
                          </p>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openAddAttendanceForDate(dateStr)}
                              className="px-2.5 py-1 rounded-md bg-[#f8f8f7] hover:bg-zinc-200/70 text-zinc-600 border border-zinc-200/80 text-[10px] font-semibold cursor-pointer transition-all"
                            >
                              + Attendance
                            </button>
                            <button
                              type="button"
                              onClick={() => openAddLeaveForDate(dateStr)}
                              className="px-2.5 py-1 rounded-md bg-rose-50 hover:bg-rose-100 text-[#e11d48] border border-rose-200/70 text-[10px] font-semibold cursor-pointer transition-all"
                            >
                              + Leave
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          {/* 1. ATTENDANCE ENTRIES (Editorial Event Style) */}
                          {attendances.map((att, aIdx) => {
                            const inTime = formatTime24(att.checkInTime) || "09:00";
                            const outTime = formatTime24(att.checkOutTime);
                            const timeLabel = outTime ? `${inTime} - ${outTime}` : `${inTime} • Active`;
                            const roleMeta = getEmployeeMeta(att.employeeId, att.employeeEmail);
                            const lastAuditNote =
                              Array.isArray(att.auditLog) && att.auditLog.length > 0
                                ? att.auditLog[att.auditLog.length - 1]?.details
                                : "";

                            return (
                              <div
                                key={att.id || att._id || `att-${aIdx}`}
                                onClick={() => openEditAttendanceModal(att)}
                                className="group cursor-pointer rounded-lg p-2.5 -mx-2.5 hover:bg-[#f8f8f7] border border-transparent hover:border-zinc-200/80 transition-all space-y-1"
                                title="Click to edit all attendance details"
                              >
                                {/* Top Crimson Time Row (Matches "17:00" in reference image) */}
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-xs font-extrabold text-[#e11d48] tracking-tight">
                                    {timeLabel}
                                  </span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                                      att.status === "COMPLETED"
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                        : att.status === "IN_PROGRESS"
                                        ? "bg-amber-50 text-amber-800 border border-amber-200/60"
                                        : "bg-rose-50 text-rose-700 border border-rose-200/60"
                                    }`}
                                  >
                                    {att.status === "COMPLETED"
                                      ? "Attended"
                                      : att.status === "IN_PROGRESS"
                                      ? "Working"
                                      : "No Out"}
                                  </span>
                                </div>

                                {/* Bold Event Title (Matches bold multi-line title in reference image) */}
                                <div className="text-xs sm:text-[13px] font-bold text-zinc-900 group-hover:text-[#e11d48] transition-colors leading-snug">
                                  {att.employeeName} —{" "}
                                  <span className="font-semibold text-zinc-700">
                                    {att.status === "COMPLETED"
                                      ? "Present & Completed Shift"
                                      : att.status === "IN_PROGRESS"
                                      ? "Shift In Progress"
                                      : "Missing Check-Out"}
                                  </span>
                                </div>

                                {/* Muted Location/Subtitle Line (Matches "📍 Small Arnautskaya str., 34") */}
                                <div className="text-[11px] text-zinc-400 italic flex items-center justify-between gap-1 pt-0.5">
                                  <span className="flex items-center gap-1 truncate">
                                    <MapPin className="w-3 h-3 text-zinc-300 shrink-0" />
                                    <span className="truncate">{lastAuditNote || roleMeta}</span>
                                  </span>
                                  <span className="text-[10px] not-italic font-semibold text-zinc-400 group-hover:text-zinc-900 shrink-0">
                                    Edit →
                                  </span>
                                </div>
                              </div>
                            );
                          })}

                          {/* 2. LEAVE & ABSENCE ENTRIES (Editorial Event Style) */}
                          {leaves.map((lve, lIdx) => {
                            const isUnexp = lve.isUnexpected || lve.status === "UNEXPECTED";
                            const displayType =
                              lve.leaveType === "ANNUAL" ||
                              lve.leaveType === "CASUAL" ||
                              lve.leaveType === "NORMAL" ||
                              lve.leaveType === "OTHER"
                                ? "Normal Leave"
                                : lve.leaveType;
                            const roleMeta = getEmployeeMeta(lve.employeeId, lve.employeeEmail);

                            return (
                              <div
                                key={lve.id || lve._id || `lve-${lIdx}`}
                                onClick={() => openEditLeaveModal(lve)}
                                className="group cursor-pointer rounded-lg p-2.5 -mx-2.5 hover:bg-[#f8f8f7] border border-transparent hover:border-zinc-200/80 transition-all space-y-1"
                                title="Click to edit all leave details or convert to attendance"
                              >
                                {/* Top Crimson Time/Leave Tag */}
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-xs font-extrabold text-[#e11d48] tracking-tight">
                                    {lve.leaveType === "HALF_DAY" ? "HALF DAY" : "ALL DAY"} • LEAVE
                                  </span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                                      lve.isQuotaExceeded
                                        ? "bg-rose-50 text-rose-700 border border-rose-200/60"
                                        : isUnexp
                                        ? "bg-purple-50 text-purple-700 border border-purple-200/60"
                                        : lve.status === "PENDING"
                                        ? "bg-sky-50 text-sky-700 border border-sky-200/60"
                                        : "bg-amber-50 text-amber-800 border border-amber-200/60"
                                    }`}
                                  >
                                    {lve.isQuotaExceeded
                                      ? "Quota Exceeded"
                                      : isUnexp
                                      ? "Unexpected"
                                      : lve.status}
                                  </span>
                                </div>

                                {/* Bold Event Title */}
                                <div className="text-xs sm:text-[13px] font-bold text-zinc-900 group-hover:text-[#e11d48] transition-colors leading-snug">
                                  {lve.employeeName} —{" "}
                                  <span className="font-semibold text-zinc-700">{displayType}</span>
                                </div>

                                {/* Muted Reason / Role Footer */}
                                <div className="text-[11px] text-zinc-400 italic flex items-center justify-between gap-1 pt-0.5">
                                  <span className="flex items-center gap-1 truncate">
                                    <MapPin className="w-3 h-3 text-zinc-300 shrink-0" />
                                    <span className="truncate">{lve.reason || roleMeta}</span>
                                  </span>
                                  <span className="text-[10px] not-italic font-semibold text-zinc-400 group-hover:text-zinc-900 shrink-0">
                                    Edit →
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* ================================================================= */
          /* VIEW 2: FULL MONTHLY EDITORIAL COLUMNS SCHEDULE (WEEKLY LOOK)     */
          /* ================================================================= */
          <div className="overflow-x-auto">
            <div className="min-w-[980px]">
              {/* Render 6 Week Rows of 7 Editorial Day Columns */}
              <div className="grid grid-cols-7 divide-x divide-y divide-zinc-200/80 bg-white">
                {miniCalendarCells.map((cell) => {
                  const { dateStr, attendances, leaves, isWeekend } = getEventsForDateStr(cell.dateStr);
                  const dObj = parseDateStr(dateStr);
                  const dayLabel = shortDayNames[dObj.getDay()];
                  const isSelected = dateStr === selectedDateStr;
                  const isToday = dateStr === todayStr;
                  const totalItems = attendances.length + leaves.length;

                  // Combine items for editorial preview inside each day column
                  const combinedEntries: Array<{ type: "att" | "lve"; item: any }> = [
                    ...attendances.map((item) => ({ type: "att" as const, item })),
                    ...leaves.map((item) => ({ type: "lve" as const, item })),
                  ];
                  const visibleEntries = combinedEntries.slice(0, 2);
                  const hiddenCount = Math.max(0, combinedEntries.length - visibleEntries.length);

                  return (
                    <div
                      key={dateStr}
                      className={`flex flex-col min-h-[250px] transition-all ${
                        !cell.inCurrentMonth ? "bg-[#fcfcfb] opacity-60" : "bg-white"
                      }`}
                    >
                      {/* Editorial Day Header Band (Matches MON 19, TUE 20 weekly header look) */}
                      <div
                        onClick={() => {
                          setSelectedDateStr(dateStr);
                          setSelectedDayEvents({ dateStr, attendances, leaves });
                        }}
                        className={`px-3.5 py-3 bg-[#f8f8f7] border-b border-zinc-200/80 cursor-pointer transition-colors group ${
                          isSelected ? "bg-rose-50/40" : "hover:bg-zinc-100/80"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-[10px] font-extrabold uppercase tracking-wider ${
                              isSelected || isToday
                                ? "text-[#e11d48]"
                                : cell.inCurrentMonth
                                ? "text-zinc-800"
                                : "text-zinc-400"
                            }`}
                          >
                            {dayLabel}
                          </span>

                          {/* Quick +Att / +Leave buttons on hover */}
                          <div
                            className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => openAddAttendanceForDate(dateStr)}
                              title={`Add Attendance on ${dateStr}`}
                              className="px-1.5 py-0.5 rounded bg-white hover:bg-zinc-900 hover:text-white text-zinc-700 border border-zinc-200/90 text-[9px] font-bold cursor-pointer transition-all"
                            >
                              +Att
                            </button>
                            <button
                              type="button"
                              onClick={() => openAddLeaveForDate(dateStr)}
                              title={`Add Leave on ${dateStr}`}
                              className="px-1.5 py-0.5 rounded bg-white hover:bg-[#e11d48] hover:text-white text-[#e11d48] border border-rose-200 text-[9px] font-bold cursor-pointer transition-all"
                            >
                              +Lve
                            </button>
                          </div>
                        </div>

                        <div className="flex items-baseline justify-between mt-0.5">
                          <span
                            className={`text-2xl sm:text-3xl font-extrabold tracking-tight leading-none ${
                              isSelected || isToday
                                ? "text-[#e11d48]"
                                : cell.inCurrentMonth
                                ? "text-zinc-900"
                                : "text-zinc-400"
                            }`}
                          >
                            {cell.dayNum}
                          </span>

                          {totalItems > 0 ? (
                            <span className="text-[10px] font-semibold text-zinc-400">
                              {totalItems} {totalItems === 1 ? "log" : "logs"}
                            </span>
                          ) : isWeekend ? (
                            <span className="text-[10px] font-medium text-zinc-300">Off</span>
                          ) : null}
                        </div>
                      </div>

                      {/* Editorial Column Body (Exact same crimson time + bold title + italic pin layout as Weekly View) */}
                      <div
                        onClick={() => {
                          setSelectedDateStr(dateStr);
                          setSelectedDayEvents({ dateStr, attendances, leaves });
                        }}
                        className="p-3 space-y-3 flex-1 flex flex-col justify-between cursor-pointer"
                      >
                        {totalItems === 0 ? (
                          <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
                            <span className="text-[11px] text-zinc-300 font-medium">
                              {isWeekend ? "Weekend" : "No logs"}
                            </span>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {visibleEntries.map((entry, eIdx) => {
                              if (entry.type === "att") {
                                const att = entry.item;
                                const inTime = formatTime24(att.checkInTime) || "09:00";
                                const outTime = formatTime24(att.checkOutTime);
                                const timeLabel = outTime ? `${inTime} - ${outTime}` : `${inTime} • Active`;
                                const roleMeta = getEmployeeMeta(att.employeeId, att.employeeEmail);

                                return (
                                  <div
                                    key={att.id || att._id || `m-att-${eIdx}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openEditAttendanceModal(att);
                                    }}
                                    className="group/item rounded-lg p-1.5 -mx-1.5 hover:bg-[#f8f8f7] transition-all space-y-0.5"
                                    title="Click to edit attendance details"
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="text-[11px] font-extrabold text-[#e11d48] tracking-tight">
                                        {timeLabel}
                                      </span>
                                      <span className="text-[9px] font-bold uppercase text-emerald-700">
                                        {att.status === "COMPLETED" ? "Attended" : "Working"}
                                      </span>
                                    </div>
                                    <div className="text-[11px] font-bold text-zinc-900 group-hover/item:text-[#e11d48] transition-colors leading-snug line-clamp-2">
                                      {att.employeeName} —{" "}
                                      <span className="font-semibold text-zinc-600">
                                        {att.status === "COMPLETED" ? "Present" : "In Progress"}
                                      </span>
                                    </div>
                                    <div className="text-[10px] text-zinc-400 italic flex items-center gap-1 truncate">
                                      <MapPin className="w-2.5 h-2.5 text-zinc-300 shrink-0" />
                                      <span className="truncate">{roleMeta}</span>
                                    </div>
                                  </div>
                                );
                              } else {
                                const lve = entry.item;
                                const isUnexp = lve.isUnexpected || lve.status === "UNEXPECTED";
                                const displayType =
                                  lve.leaveType === "ANNUAL" ||
                                  lve.leaveType === "CASUAL" ||
                                  lve.leaveType === "NORMAL" ||
                                  lve.leaveType === "OTHER"
                                    ? "Normal Leave"
                                    : lve.leaveType;
                                const roleMeta = getEmployeeMeta(lve.employeeId, lve.employeeEmail);

                                return (
                                  <div
                                    key={lve.id || lve._id || `m-lve-${eIdx}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openEditLeaveModal(lve);
                                    }}
                                    className="group/item rounded-lg p-1.5 -mx-1.5 hover:bg-[#f8f8f7] transition-all space-y-0.5"
                                    title="Click to edit leave details"
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="text-[11px] font-extrabold text-[#e11d48] tracking-tight">
                                        {lve.leaveType === "HALF_DAY" ? "HALF DAY" : "ALL DAY"} • LEAVE
                                      </span>
                                      <span className="text-[9px] font-bold uppercase text-zinc-400">
                                        {isUnexp ? "Unexp" : lve.status}
                                      </span>
                                    </div>
                                    <div className="text-[11px] font-bold text-zinc-900 group-hover/item:text-[#e11d48] transition-colors leading-snug line-clamp-2">
                                      {lve.employeeName} —{" "}
                                      <span className="font-semibold text-zinc-600">{displayType}</span>
                                    </div>
                                    <div className="text-[10px] text-zinc-400 italic flex items-center gap-1 truncate">
                                      <MapPin className="w-2.5 h-2.5 text-zinc-300 shrink-0" />
                                      <span className="truncate">{lve.reason || roleMeta}</span>
                                    </div>
                                  </div>
                                );
                              }
                            })}
                          </div>
                        )}

                        {hiddenCount > 0 && (
                          <div className="pt-2 mt-2 border-t border-zinc-100 flex items-center justify-between text-[10px] font-bold text-[#e11d48] hover:underline">
                            <span>+{hiddenCount} more logs</span>
                            <span>View all →</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* DAY OVERVIEW MODAL (FOR MONTH GRID CELL CLICK)                        */}
      {/* ===================================================================== */}
      {selectedDayEvents && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[1px]">
          <div className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[#e11d48]" />
                <h3 className="font-semibold text-sm text-zinc-900">
                  Schedule Logs on {selectedDayEvents.dateStr}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDayEvents(null)}
                className="p-1 text-zinc-400 hover:text-zinc-900 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openAddAttendanceForDate(selectedDayEvents.dateStr)}
                  className="flex items-center gap-1 bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-3.5 py-1.5 rounded-full cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Attendance</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAddLeaveForDate(selectedDayEvents.dateStr)}
                  className="flex items-center gap-1 bg-[#e11d48] hover:bg-rose-700 text-white font-medium text-xs px-3.5 py-1.5 rounded-full cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Leave</span>
                </button>
              </div>

              {/* Attendance Section */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-zinc-800 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Attendance Logs ({selectedDayEvents.attendances.length})</span>
                </h4>

                {selectedDayEvents.attendances.length === 0 ? (
                  <div className="text-xs text-zinc-400 bg-[#f8f8f7] p-3.5 rounded-xl border border-zinc-200/80">
                    No attendance logged on this date.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedDayEvents.attendances.map((att) => (
                      <div
                        key={att.id || att._id}
                        className="p-3.5 bg-[#f8f8f7] border border-zinc-200/80 rounded-xl space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="font-semibold text-xs text-zinc-900">{att.employeeName}</div>
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-medium text-[10px] rounded-md border border-emerald-200/60">
                              {att.status}
                            </span>
                            <button
                              type="button"
                              onClick={() => openEditAttendanceModal(att)}
                              className="p-1 text-zinc-500 hover:text-zinc-900 bg-white border border-zinc-200 rounded-md cursor-pointer"
                              title="Edit Attendance Record"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAttendance(att.id || att._id, att.employeeName)}
                              className="p-1 text-zinc-400 hover:text-rose-600 bg-white border border-zinc-200 rounded-md cursor-pointer"
                              title="Delete Attendance Record"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <div className="text-[11px] text-zinc-500 flex items-center gap-4">
                          <span>
                            Check-In:{" "}
                            <strong className="text-zinc-800">{formatTime24(att.checkInTime) || "--"}</strong>
                          </span>
                          <span>
                            Check-Out:{" "}
                            <strong className="text-zinc-800">{formatTime24(att.checkOutTime) || "--"}</strong>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Leaves Section */}
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-semibold text-zinc-800 flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Employee Leaves &amp; Absences ({selectedDayEvents.leaves.length})</span>
                </h4>

                {selectedDayEvents.leaves.length === 0 ? (
                  <div className="text-xs text-zinc-400 bg-[#f8f8f7] p-3.5 rounded-xl border border-zinc-200/80">
                    No leaves or absences on this date.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedDayEvents.leaves.map((lve) => (
                      <div
                        key={lve.id || lve._id}
                        className="p-3.5 bg-[#f8f8f7] border border-zinc-200/80 rounded-xl space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="font-semibold text-xs text-zinc-900">{lve.employeeName}</div>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 font-medium text-[10px] rounded-md border ${
                                lve.isUnexpected || lve.status === "UNEXPECTED"
                                  ? "bg-purple-50 text-purple-700 border-purple-200/60"
                                  : "bg-amber-50 text-amber-800 border-amber-200/60"
                              }`}
                            >
                              {lve.leaveType} ({lve.status})
                            </span>
                            <button
                              type="button"
                              onClick={() => openEditLeaveModal(lve)}
                              className="p-1 text-zinc-500 hover:text-zinc-900 bg-white border border-zinc-200 rounded-md cursor-pointer"
                              title="Edit Leave Record"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteLeave(String(lve.id || lve._id), lve.employeeName)}
                              className="p-1 text-zinc-400 hover:text-rose-600 bg-white border border-zinc-200 rounded-md cursor-pointer"
                              title="Delete Leave Record"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <div className="text-xs text-zinc-600">Reason: {lve.reason}</div>
                        <div className="text-[11px] text-zinc-400">
                          Date: {lve.startDate} {lve.endDate !== lve.startDate && `→ ${lve.endDate}`}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end px-6 py-3.5 bg-[#f8f8f7] border-t border-zinc-200/80">
              <button
                onClick={() => setSelectedDayEvents(null)}
                className="px-4 py-1.5 bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs rounded-full cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 1: ADD ATTENDANCE RECORD                                        */}
      {/* ===================================================================== */}
      {isAddAttendanceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[1px]">
          <div className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80">
              <h3 className="font-semibold text-sm text-zinc-900">
                Add Attendance Record
              </h3>
              <button onClick={() => setIsAddAttendanceOpen(false)} className="text-zinc-400 hover:text-zinc-900 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAttendance} noValidate className="p-6 space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-zinc-700 mb-1">
                  Select Employee <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={formData.employeeId}
                  onChange={(e) => {
                    setFormData({ ...formData, employeeId: e.target.value });
                    if (addErrors.employeeId) setAddErrors((prev) => ({ ...prev, employeeId: "" }));
                  }}
                  className="w-full px-3 py-2 font-medium text-zinc-900 rounded-lg outline-none border bg-[#f8f8f7] border-zinc-200 focus:bg-white focus:border-zinc-900"
                >
                  <option value="" disabled>Select Employee</option>
                  {eligibleEmployees.map((emp) => (
                    <option key={emp.id || emp._id} value={emp.id || emp._id}>
                      {emp.name} ({emp.position || emp.role || "Dev/UIUX"})
                    </option>
                  ))}
                </select>
                {addErrors.employeeId && (
                  <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{addErrors.employeeId}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    Work Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.workDate}
                    onChange={(e) => setFormData({ ...formData, workDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg outline-none border bg-[#f8f8f7] border-zinc-200 focus:bg-white focus:border-zinc-900"
                  />
                </div>
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Attendance Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 font-medium text-zinc-900 outline-none focus:bg-white focus:border-zinc-900"
                  >
                    <option value="COMPLETED">COMPLETED (Present)</option>
                    <option value="IN_PROGRESS">IN_PROGRESS (Working)</option>
                    <option value="MISSING_CHECKOUT">MISSING_CHECKOUT</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Check-In Time</label>
                  <input
                    type="time"
                    value={formData.checkInTime}
                    onChange={(e) => setFormData({ ...formData, checkInTime: e.target.value })}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                  />
                </div>
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Check-Out Time</label>
                  <input
                    type="time"
                    value={formData.checkOutTime}
                    onChange={(e) => setFormData({ ...formData, checkOutTime: e.target.value })}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                  />
                </div>
                {addErrors.checkOutTime && (
                  <div className="col-span-2">
                    <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{addErrors.checkOutTime}</span>
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Self-Study Minutes</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.approvedSelfStudyMinutes}
                    onChange={(e) =>
                      setFormData({ ...formData, approvedSelfStudyMinutes: Number(e.target.value) || 0 })
                    }
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                  />
                </div>
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Admin Note</label>
                  <input
                    type="text"
                    placeholder="Optional note"
                    value={formData.note}
                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200/80">
                <button
                  type="button"
                  onClick={() => setIsAddAttendanceOpen(false)}
                  className="px-4 py-1.5 border border-zinc-200 rounded-full text-zinc-600 hover:bg-zinc-100 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-1.5 bg-[#111111] hover:bg-zinc-800 text-white font-medium rounded-full flex items-center gap-1.5 cursor-pointer"
                >
                  {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>Save Attendance</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: EDIT ATTENDANCE RECORD (ALL DETAILS EDITABLE + CONVERT)      */}
      {/* ===================================================================== */}
      {isEditAttendanceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[1px]">
          <div className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80">
              <div>
                <h3 className="font-semibold text-sm text-zinc-900">
                  Edit Attendance Details
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Change employee, date, status, check-in/out times, or convert to leave
                </p>
              </div>
              <button onClick={() => setIsEditAttendanceOpen(false)} className="text-zinc-400 hover:text-zinc-900 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateAttendance} noValidate className="p-6 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Employee</label>
                  <select
                    value={editFormData.employeeId}
                    onChange={(e) => {
                      const emp = eligibleEmployees.find(
                        (item) => String(item.id || item._id) === String(e.target.value)
                      );
                      setEditFormData({
                        ...editFormData,
                        employeeId: e.target.value,
                        employeeName: emp?.name || editFormData.employeeName,
                      });
                    }}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 font-medium text-zinc-900 outline-none focus:bg-white focus:border-zinc-900"
                  >
                    {eligibleEmployees.map((emp) => (
                      <option key={emp.id || emp._id} value={emp.id || emp._id}>
                        {emp.name} ({emp.position || emp.role || "Team"})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Work Date</label>
                  <input
                    type="date"
                    value={editFormData.workDate}
                    onChange={(e) => setEditFormData({ ...editFormData, workDate: e.target.value })}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 font-medium text-zinc-900 outline-none focus:bg-white focus:border-zinc-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Attendance Status</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 font-medium text-zinc-900 outline-none focus:bg-white focus:border-zinc-900"
                  >
                    <option value="COMPLETED">COMPLETED (Present)</option>
                    <option value="IN_PROGRESS">IN_PROGRESS (Working)</option>
                    <option value="MISSING_CHECKOUT">MISSING_CHECKOUT</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Approved Self-Study (Mins)</label>
                  <input
                    type="number"
                    min={0}
                    value={editFormData.approvedSelfStudyMinutes}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        approvedSelfStudyMinutes: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Check-In Date &amp; Time</label>
                  <input
                    type="datetime-local"
                    value={editFormData.checkInTime}
                    onChange={(e) => {
                      setEditFormData({ ...editFormData, checkInTime: e.target.value });
                      if (editErrors.checkOutTime) setEditErrors((prev) => ({ ...prev, checkOutTime: "" }));
                    }}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Check-Out Date &amp; Time</label>
                  <input
                    type="datetime-local"
                    value={editFormData.checkOutTime}
                    onChange={(e) => {
                      setEditFormData({ ...editFormData, checkOutTime: e.target.value });
                      if (editErrors.checkOutTime) setEditErrors((prev) => ({ ...prev, checkOutTime: "" }));
                    }}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                  />
                </div>
              </div>

              {editErrors.checkOutTime && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{editErrors.checkOutTime}</span>
                </p>
              )}

              <div>
                <label className="block font-medium text-zinc-700 mb-1">Admin Audit Note / Reason</label>
                <input
                  type="text"
                  placeholder="Note or reason for updating this attendance record"
                  value={editFormData.note}
                  onChange={(e) => setEditFormData({ ...editFormData, note: e.target.value })}
                  className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                />
              </div>

              {/* Convert Attendance to Leave Action */}
              <div className="p-3 bg-[#f8f8f7] border border-zinc-200/80 rounded-xl flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-zinc-800 text-xs">Switch to Leave Record?</div>
                  <div className="text-[11px] text-zinc-400">
                    Replace this attendance log with an Approved Leave for {editFormData.workDate}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={handleConvertAttendanceToLeave}
                  className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/80 font-semibold text-[11px] flex items-center gap-1.5 cursor-pointer shrink-0 transition-all"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span>Convert to Leave</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-200/80">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleDeleteAttendance(editFormData.id, editFormData.employeeName)}
                  className="px-3.5 py-1.5 rounded-full text-rose-600 hover:bg-rose-50 font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditAttendanceOpen(false)}
                    className="px-4 py-1.5 border border-zinc-200 rounded-full text-zinc-600 hover:bg-zinc-100 font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-1.5 bg-[#111111] hover:bg-zinc-800 text-white font-medium rounded-full flex items-center gap-1.5 cursor-pointer"
                  >
                    {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Edit2 className="w-3.5 h-3.5" />}
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: ADD LEAVE RECORD                                             */}
      {/* ===================================================================== */}
      {isAddLeaveOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[1px]">
          <div className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80">
              <div>
                <h3 className="font-semibold text-sm text-zinc-900">
                  Add Employee Leave Record
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Create an approved, pending, or unexpected leave on the schedule
                </p>
              </div>
              <button onClick={() => setIsAddLeaveOpen(false)} className="text-zinc-400 hover:text-zinc-900 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateLeave} className="p-6 space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-zinc-700 mb-1">
                  Employee <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={addLeaveForm.employeeId}
                  onChange={(e) => setAddLeaveForm({ ...addLeaveForm, employeeId: e.target.value })}
                  className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 font-medium text-zinc-900 outline-none focus:bg-white focus:border-zinc-900"
                >
                  <option value="" disabled>Select Employee</option>
                  {eligibleEmployees.map((emp) => (
                    <option key={emp.id || emp._id} value={emp.id || emp._id}>
                      {emp.name} ({emp.position || emp.role || "Team"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Leave Type</label>
                  <select
                    value={addLeaveForm.leaveType}
                    onChange={(e) =>
                      setAddLeaveForm({
                        ...addLeaveForm,
                        leaveType: e.target.value,
                        isUnexpected: e.target.value === "UNEXPECTED LEAVE" ? true : addLeaveForm.isUnexpected,
                      })
                    }
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 font-medium text-zinc-900 outline-none focus:bg-white focus:border-zinc-900"
                  >
                    <option value="NORMAL">Normal Leave</option>
                    <option value="CASUAL">Casual Leave</option>
                    <option value="SICK">Sick / Medical Leave</option>
                    <option value="HALF_DAY">Half Day Leave</option>
                    <option value="ANNUAL">Annual Leave</option>
                    <option value="UNEXPECTED LEAVE">Unexpected Leave</option>
                    <option value="OTHER">Other Leave</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Leave Status</label>
                  <select
                    value={addLeaveForm.status}
                    onChange={(e) =>
                      setAddLeaveForm({
                        ...addLeaveForm,
                        status: e.target.value,
                        isUnexpected: e.target.value === "UNEXPECTED",
                      })
                    }
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 font-medium text-zinc-900 outline-none focus:bg-white focus:border-zinc-900"
                  >
                    <option value="APPROVED">APPROVED</option>
                    <option value="PENDING">PENDING</option>
                    <option value="UNEXPECTED">UNEXPECTED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={addLeaveForm.startDate}
                    onChange={(e) =>
                      setAddLeaveForm({
                        ...addLeaveForm,
                        startDate: e.target.value,
                        endDate: addLeaveForm.endDate < e.target.value ? e.target.value : addLeaveForm.endDate,
                      })
                    }
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="block font-medium text-zinc-700 mb-1">End Date</label>
                  <input
                    type="date"
                    required
                    value={addLeaveForm.endDate}
                    onChange={(e) => setAddLeaveForm({ ...addLeaveForm, endDate: e.target.value })}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-zinc-700 mb-1">Reason for Leave</label>
                <input
                  type="text"
                  placeholder="Enter leave reason..."
                  value={addLeaveForm.reason}
                  onChange={(e) => setAddLeaveForm({ ...addLeaveForm, reason: e.target.value })}
                  className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                />
              </div>

              <div>
                <label className="block font-medium text-zinc-700 mb-1">Admin Note</label>
                <input
                  type="text"
                  placeholder="Optional admin remark..."
                  value={addLeaveForm.adminNote}
                  onChange={(e) => setAddLeaveForm({ ...addLeaveForm, adminNote: e.target.value })}
                  className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addLeaveForm.isUnexpected}
                    onChange={(e) => setAddLeaveForm({ ...addLeaveForm, isUnexpected: e.target.checked })}
                    className="w-3.5 h-3.5 accent-[#e11d48] rounded"
                  />
                  <span className="text-zinc-700 font-medium">Mark as Unexpected Leave</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addLeaveForm.isQuotaExceeded}
                    onChange={(e) => setAddLeaveForm({ ...addLeaveForm, isQuotaExceeded: e.target.checked })}
                    className="w-3.5 h-3.5 accent-[#e11d48] rounded"
                  />
                  <span className="text-zinc-700 font-medium">Mark as Quota Exceeded</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200/80">
                <button
                  type="button"
                  onClick={() => setIsAddLeaveOpen(false)}
                  className="px-4 py-1.5 border border-zinc-200 rounded-full text-zinc-600 hover:bg-zinc-100 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-1.5 bg-[#e11d48] hover:bg-rose-700 text-white font-medium rounded-full flex items-center gap-1.5 cursor-pointer"
                >
                  {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>Save Leave</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 4: EDIT LEAVE RECORD (ALL DETAILS EDITABLE + CONVERT TO PRESENT)*/}
      {/* ===================================================================== */}
      {isEditLeaveOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[1px]">
          <div className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80">
              <div>
                <h3 className="font-semibold text-sm text-zinc-900">
                  Edit Leave &amp; Absence Details
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Modify leave type, status, dates, reason, or convert to present attendance
                </p>
              </div>
              <button onClick={() => setIsEditLeaveOpen(false)} className="text-zinc-400 hover:text-zinc-900 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateLeave} className="p-6 space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-zinc-700 mb-1">Employee</label>
                <select
                  value={editLeaveForm.employeeId}
                  onChange={(e) => {
                    const emp = eligibleEmployees.find(
                      (item) => String(item.id || item._id) === String(e.target.value)
                    );
                    setEditLeaveForm({
                      ...editLeaveForm,
                      employeeId: e.target.value,
                      employeeName: emp?.name || editLeaveForm.employeeName,
                    });
                  }}
                  className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 font-medium text-zinc-900 outline-none focus:bg-white focus:border-zinc-900"
                >
                  {eligibleEmployees.map((emp) => (
                    <option key={emp.id || emp._id} value={emp.id || emp._id}>
                      {emp.name} ({emp.position || emp.role || "Team"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Leave Type</label>
                  <select
                    value={editLeaveForm.leaveType}
                    onChange={(e) =>
                      setEditLeaveForm({
                        ...editLeaveForm,
                        leaveType: e.target.value,
                        isUnexpected: e.target.value === "UNEXPECTED LEAVE" ? true : editLeaveForm.isUnexpected,
                      })
                    }
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 font-medium text-zinc-900 outline-none focus:bg-white focus:border-zinc-900"
                  >
                    <option value="NORMAL">Normal Leave</option>
                    <option value="CASUAL">Casual Leave</option>
                    <option value="SICK">Sick / Medical Leave</option>
                    <option value="HALF_DAY">Half Day Leave</option>
                    <option value="ANNUAL">Annual Leave</option>
                    <option value="UNEXPECTED LEAVE">Unexpected Leave</option>
                    <option value="OTHER">Other Leave</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Leave Status</label>
                  <select
                    value={editLeaveForm.status}
                    onChange={(e) =>
                      setEditLeaveForm({
                        ...editLeaveForm,
                        status: e.target.value,
                        isUnexpected: e.target.value === "UNEXPECTED",
                      })
                    }
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 font-medium text-zinc-900 outline-none focus:bg-white focus:border-zinc-900"
                  >
                    <option value="APPROVED">APPROVED</option>
                    <option value="PENDING">PENDING</option>
                    <option value="UNEXPECTED">UNEXPECTED</option>
                    <option value="REJECTED">REJECTED (Remove from Calendar)</option>
                    <option value="CANCELLED">CANCELLED (Remove from Calendar)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={editLeaveForm.startDate}
                    onChange={(e) => setEditLeaveForm({ ...editLeaveForm, startDate: e.target.value })}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="block font-medium text-zinc-700 mb-1">End Date</label>
                  <input
                    type="date"
                    required
                    value={editLeaveForm.endDate}
                    onChange={(e) => setEditLeaveForm({ ...editLeaveForm, endDate: e.target.value })}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-zinc-700 mb-1">Reason for Leave</label>
                <input
                  type="text"
                  value={editLeaveForm.reason}
                  onChange={(e) => setEditLeaveForm({ ...editLeaveForm, reason: e.target.value })}
                  placeholder="Employee leave reason"
                  className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Admin Review Note</label>
                  <input
                    type="text"
                    value={editLeaveForm.adminNote}
                    onChange={(e) => setEditLeaveForm({ ...editLeaveForm, adminNote: e.target.value })}
                    placeholder="Admin note"
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                  />
                </div>
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Supporting Doc / Drive URL</label>
                  <input
                    type="text"
                    value={editLeaveForm.driveUrl}
                    onChange={(e) => setEditLeaveForm({ ...editLeaveForm, driveUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:bg-white focus:border-zinc-900"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editLeaveForm.isUnexpected}
                    onChange={(e) => setEditLeaveForm({ ...editLeaveForm, isUnexpected: e.target.checked })}
                    className="w-3.5 h-3.5 accent-[#e11d48] rounded"
                  />
                  <span className="text-zinc-700 font-medium">Unexpected Leave</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editLeaveForm.isQuotaExceeded}
                    onChange={(e) => setEditLeaveForm({ ...editLeaveForm, isQuotaExceeded: e.target.checked })}
                    className="w-3.5 h-3.5 accent-[#e11d48] rounded"
                  />
                  <span className="text-zinc-700 font-medium">Quota Exceeded</span>
                </label>
              </div>

              {/* Convert Leave -> Present Attendance in 1 click */}
              <div className="p-3 bg-[#f8f8f7] border border-zinc-200/80 rounded-xl flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-zinc-800 text-xs">Mark as Present Instead?</div>
                  <div className="text-[11px] text-zinc-400">
                    Remove this leave and create a Completed Attendance (09:00 - 17:00) on {editLeaveForm.startDate}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={handleConvertLeaveToAttendance}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 font-semibold text-[11px] flex items-center gap-1.5 cursor-pointer shrink-0 transition-all"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Convert to Attendance</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-200/80">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleDeleteLeave(editLeaveForm.id, editLeaveForm.employeeName)}
                  className="px-3.5 py-1.5 rounded-full text-rose-600 hover:bg-rose-50 font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Leave</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditLeaveOpen(false)}
                    className="px-4 py-1.5 border border-zinc-200 rounded-full text-zinc-600 hover:bg-zinc-100 font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-1.5 bg-[#111111] hover:bg-zinc-800 text-white font-medium rounded-full flex items-center gap-1.5 cursor-pointer"
                  >
                    {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
                    <span>Save Leave Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
