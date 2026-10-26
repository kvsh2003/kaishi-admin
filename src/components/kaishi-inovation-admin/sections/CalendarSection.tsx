"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  User,
  Clock,
  CalendarDays,
  X,
  Loader2,
  Plus,
  Edit2,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Search,
  Filter,
  RotateCcw,
  Layers,
} from "lucide-react";

interface CalendarSectionProps {
  employees: any[];
}

// Helper: Check if an employee belongs to company roster
export const isDevOrUiUxEmployee = (emp: any) => {
  if (!emp) return false;
  return true; // Show ALL members on the admin operations attendance calendar
};

export const getColomboTodayDateStr = () => {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
};

// Helper: Get employee registration date string (YYYY-MM-DD)
export const getEmpRegDateStr = (emp: any) => {
  const reg = emp?.createdAt || emp?.joinedDate || emp?.created_at;
  if (!reg) return "";
  try {
    return new Date(reg).toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
  } catch (e) {
    return "";
  }
};

export default function CalendarSection({ employees }: CalendarSectionProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL"); // ALL, ATTENDED, APPROVED, UNEXPECTED, EXCEEDED_QUOTA
  const [trackFilter, setTrackFilter] = useState<string>("ALL"); // ALL, DEVELOPMENT, UI_UX
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [leaveRecords, setLeaveRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDayEvents, setSelectedDayEvents] = useState<{
    dateStr: string;
    attendances: any[];
    leaves: any[];
  } | null>(null);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [addErrors, setAddErrors] = useState<{ [key: string]: string }>({});
  const [editErrors, setEditErrors] = useState<{ [key: string]: string }>({});

  // Form states
  const [formData, setFormData] = useState({
    employeeId: "",
    workDate: getColomboTodayDateStr(),
    status: "COMPLETED",
    checkInTime: "09:00",
    checkOutTime: "17:00",
    note: "",
  });

  const [editFormData, setEditFormData] = useState({
    id: "",
    employeeName: "",
    workDate: "",
    status: "COMPLETED",
    checkInTime: "",
    checkOutTime: "",
    note: "",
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

  // Filter employees for Attendance: Include ALL members
  const eligibleEmployees = (allEmployees || []).filter(isDevOrUiUxEmployee);

  // Filtered employees list based on Track, Employee Selection, and Search Query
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

  const hasActiveFilters = selectedEmployeeId !== "ALL" || statusFilter !== "ALL" || trackFilter !== "ALL" || searchQuery !== "";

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

  // Calendar Date Math
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  const getStartingDayOfWeek = () => {
    const day = firstDayOfMonth.getDay();
    return day === 0 ? 6 : day - 1; // 0=Mon, 6=Sun
  };

  const startingDay = getStartingDayOfWeek();
  const daysInMonth = lastDayOfMonth.getDate();

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const handleToday = () => setCurrentDate(new Date());

  const formatYYYYMMDD = (d: number) => {
    const m = String(month + 1).padStart(2, "0");
    const day = String(d).padStart(2, "0");
    return `${year}-${m}-${day}`;
  };

  const isDateInLeaveRange = (dateStr: string, leave: any) => {
    return dateStr >= leave.startDate && dateStr <= leave.endDate;
  };

  // Get events for a specific day
  const getEventsForDay = (dayNum: number) => {
    const dateStr = formatYYYYMMDD(dayNum);
    const todayStr = getColomboTodayDateStr();
    const dObj = new Date(year, month, dayNum);
    const dayOfWeek = dObj.getDay(); // 0 = Sun, 6 = Sat
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    // Weekends are non-working days - no attendance or leave records shown on Saturday or Sunday
    if (isWeekend) {
      return { dateStr, attendances: [], leaves: [], isWeekend: true };
    }

    // Filter attendance records by filtered employees only
    let dayAttendances = attendanceRecords.filter((rec) => {
      if (rec.workDate !== dateStr) return false;
      if (selectedEmployeeId !== "ALL" || searchQuery.trim() !== "" || trackFilter !== "ALL") {
        const emp = filteredEmployees.find(
          (e) => String(e.id || e._id) === String(rec.employeeId) || e.email?.toLowerCase() === rec.employeeEmail?.toLowerCase()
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
          (e) => String(e.id || e._id) === String(rec.employeeId) || e.email?.toLowerCase() === rec.employeeEmail?.toLowerCase()
        );
        return !!emp;
      }
      return true;
    });

    if (dateStr < todayStr) {
      filteredEmployees.forEach((emp) => {
        const empRegDate = getEmpRegDateStr(emp);
        if (empRegDate && dateStr <= empRegDate) return; // Before or on employee registration day

        const hasAttendance = dayAttendances.some(
          (a) => String(a.employeeId) === String(emp.id || emp._id) || a.employeeEmail?.toLowerCase() === emp.email?.toLowerCase()
        );
        const hasLeave = dayLeaves.some(
          (l) => String(l.employeeId) === String(emp.id || emp._id) || l.employeeEmail?.toLowerCase() === emp.email?.toLowerCase()
        );

        if (!hasAttendance && !hasLeave) {
          dayLeaves.push({
            id: `unexp_${emp.id || emp._id}_${dateStr}`,
            _id: `unexp_${emp.id || emp._id}_${dateStr}`,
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

    // Filter dayLeaves by statusFilter
    if (statusFilter === "ATTENDED") {
      dayLeaves = [];
    } else if (statusFilter === "APPROVED") {
      dayLeaves = dayLeaves.filter((l) => l.status === "APPROVED" && !l.isUnexpected && !l.isQuotaExceeded);
    } else if (statusFilter === "UNEXPECTED") {
      dayLeaves = dayLeaves.filter((l) => l.isUnexpected || l.status === "UNEXPECTED" || l.leaveType === "UNEXPECTED LEAVE");
    } else if (statusFilter === "EXCEEDED_QUOTA") {
      dayLeaves = dayLeaves.filter((l) => l.isQuotaExceeded || l.status === "EXCEEDED_QUOTA");
    }

    return { dateStr, attendances: dayAttendances, leaves: dayLeaves, isWeekend: false };
  };

  // Add Attendance Handler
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
          note: formData.note,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setActionMessage({ type: "success", text: "Attendance record added successfully!" });
        setIsAddModalOpen(false);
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

  // Edit Attendance Handler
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
          status: editFormData.status,
          checkInTime: editFormData.checkInTime ? new Date(editFormData.checkInTime).toISOString() : null,
          checkOutTime: editFormData.checkOutTime ? new Date(editFormData.checkOutTime).toISOString() : null,
          note: editFormData.note,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setActionMessage({ type: "success", text: "Attendance record updated!" });
        setIsEditModalOpen(false);
        if (selectedDayEvents) {
          setSelectedDayEvents(null);
        }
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

  // Delete Attendance Handler
  const handleDeleteAttendance = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete the attendance record for ${name}?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/attendance?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage({ type: "success", text: "Attendance record deleted!" });
        if (selectedDayEvents) {
          setSelectedDayEvents(null);
        }
        fetchCalendarData();
      } else {
        setActionMessage({ type: "error", text: data.message || "Failed to delete attendance record" });
      }
    } catch (err: any) {
      setActionMessage({ type: "error", text: "Error deleting attendance record: " + err.message });
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Banner Message */}
      {actionMessage && (
        <div
          className={`p-3 text-xs font-bold uppercase tracking-wider flex items-center justify-between ${
            actionMessage.type === "success"
              ? "bg-emerald-100 text-emerald-900 border border-emerald-400"
              : "bg-rose-100 text-rose-900 border border-rose-400"
          }`}
        >
          <span>{actionMessage.text}</span>
          <button onClick={() => setActionMessage(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-slate-950 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-emerald-600" />
            <span>Attendance & Leave Management Calendar</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Attendance calculation for Development & UI/UX Non-Dev teams starting from employee registration date.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Add Attendance Button */}
          <button
            onClick={() => {
              setFormData({
                employeeId: eligibleEmployees[0]?.id || eligibleEmployees[0]?._id || "",
                workDate: new Date().toISOString().split("T")[0],
                status: "COMPLETED",
                checkInTime: "09:00",
                checkOutTime: "17:00",
                note: "",
              });
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase px-3.5 py-2.5 rounded-none shadow-sm cursor-pointer transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Attendance</span>
          </button>
        </div>
      </div>

      {/* Advanced Filtration System Toolbar */}
      <div className="bg-white p-4 border border-slate-300 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5 flex-wrap">
          <div className="flex items-center gap-2 text-xs font-black uppercase text-slate-900 tracking-wider">
            <Filter className="w-4 h-4 text-emerald-600" />
            <span>Calendar Filtration System</span>
            {hasActiveFilters && (
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold rounded-full">
                Filters Active
              </span>
            )}
          </div>

          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1 text-[11px] font-extrabold text-slate-600 hover:text-rose-600 uppercase transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* 1. Quick Employee Search */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 px-3 py-1.5 focus-within:border-slate-900 focus-within:bg-white transition-all">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employee or email..."
              className="w-full bg-transparent text-xs font-medium text-slate-900 outline-none placeholder:text-slate-400"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="text-slate-400 hover:text-slate-700 ml-1">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* 2. Employee Dropdown Filter */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 focus-within:border-slate-900 focus-within:bg-white transition-all">
            <User className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="w-full bg-transparent text-xs font-bold text-slate-900 outline-none cursor-pointer"
            >
              <option value="ALL">All Dev & UI/UX Employees ({eligibleEmployees.length})</option>
              {eligibleEmployees.map((emp) => (
                <option key={emp.id || emp._id} value={emp.id || emp._id}>
                  {emp.name} ({emp.position || emp.role || "Dev/UIUX"})
                </option>
              ))}
            </select>
          </div>

          {/* 3. Team Track Filter */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 focus-within:border-slate-900 focus-within:bg-white transition-all">
            <Layers className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
              className="w-full bg-transparent text-xs font-bold text-slate-900 outline-none cursor-pointer"
            >
              <option value="ALL">All Teams (Dev & UI/UX)</option>
              <option value="DEVELOPMENT">Development Team Only</option>
              <option value="UI_UX">UI/UX & Design Team Only</option>
            </select>
          </div>

          {/* 4. Log Type / Status Filter */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 focus-within:border-slate-900 focus-within:bg-white transition-all">
            <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-transparent text-xs font-bold text-slate-900 outline-none cursor-pointer"
            >
              <option value="ALL">All Log & Leave Types</option>
              <option value="ATTENDED">Attended Logs Only</option>
              <option value="APPROVED">Approved Leaves Only</option>
              <option value="UNEXPECTED">Unexpected Leaves Only</option>
              <option value="EXCEEDED_QUOTA">Exceeded Quota Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Calendar Navigation & Interactive Legend Toolbar */}
      <div className="bg-white p-4 border border-slate-300 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Month Navigator */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrevMonth}
              className="p-2 bg-slate-100 hover:bg-slate-950 hover:text-white border border-slate-300 text-slate-700 transition-all cursor-pointer"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-2 bg-slate-100 hover:bg-slate-950 hover:text-white border border-slate-300 text-slate-700 transition-all cursor-pointer"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <h3 className="text-base sm:text-lg font-black uppercase text-slate-950 tracking-tight font-mono">
            {monthNames[month]} {year}
          </h3>

          <button
            onClick={handleToday}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-extrabold text-[10px] uppercase tracking-wider cursor-pointer"
          >
            Today
          </button>
        </div>

        {/* Interactive Legend Badges (Click to Filter) */}
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-extrabold uppercase">
          <button
            onClick={() => setStatusFilter(statusFilter === "ATTENDED" ? "ALL" : "ATTENDED")}
            className={`flex items-center gap-1.5 border px-2 py-1 transition-all cursor-pointer ${
              statusFilter === "ATTENDED"
                ? "bg-emerald-600 text-white border-emerald-700 shadow-xs font-black scale-105"
                : "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100"
            }`}
            title="Click to filter Attended logs"
          >
            <span className={`w-2 h-2 rounded-full ${statusFilter === "ATTENDED" ? "bg-white" : "bg-emerald-600"}`} />
            <span>Attended</span>
          </button>

          <button
            onClick={() => setStatusFilter(statusFilter === "APPROVED" ? "ALL" : "APPROVED")}
            className={`flex items-center gap-1.5 border px-2 py-1 transition-all cursor-pointer ${
              statusFilter === "APPROVED"
                ? "bg-blue-600 text-white border-blue-700 shadow-xs font-black scale-105"
                : "bg-blue-50 text-blue-800 border-blue-300 hover:bg-blue-100"
            }`}
            title="Click to filter Approved Leaves"
          >
            <span className={`w-2 h-2 rounded-full ${statusFilter === "APPROVED" ? "bg-white" : "bg-blue-600"}`} />
            <span>Approved Leave</span>
          </button>

          <button
            onClick={() => setStatusFilter(statusFilter === "UNEXPECTED" ? "ALL" : "UNEXPECTED")}
            className={`flex items-center gap-1.5 border px-2 py-1 transition-all cursor-pointer ${
              statusFilter === "UNEXPECTED"
                ? "bg-purple-700 text-white border-purple-800 shadow-xs font-black scale-105"
                : "bg-purple-50 text-purple-900 border-purple-300 hover:bg-purple-100"
            }`}
            title="Click to filter Unexpected Leaves"
          >
            <span className={`w-2 h-2 rounded-full ${statusFilter === "UNEXPECTED" ? "bg-white" : "bg-purple-600"}`} />
            <span>Unexpected Leave</span>
          </button>

          <button
            onClick={() => setStatusFilter(statusFilter === "EXCEEDED_QUOTA" ? "ALL" : "EXCEEDED_QUOTA")}
            className={`flex items-center gap-1.5 border px-2 py-1 transition-all cursor-pointer ${
              statusFilter === "EXCEEDED_QUOTA"
                ? "bg-rose-600 text-white border-rose-700 shadow-xs font-black scale-105"
                : "bg-rose-100 text-rose-900 border-rose-400 hover:bg-rose-200"
            }`}
            title="Click to filter Exceeded Quota"
          >
            <span className={`w-2 h-2 rounded-full ${statusFilter === "EXCEEDED_QUOTA" ? "bg-white" : "bg-rose-600"}`} />
            <span>Exceeded Quota</span>
          </button>
        </div>
      </div>

      {/* Main Calendar Grid */}
      {loading ? (
        <div className="bg-white border border-slate-300 py-24 flex flex-col items-center justify-center space-y-3 text-slate-500">
          <Loader2 className="w-9 h-9 animate-spin text-slate-950" />
          <p className="text-xs font-bold uppercase tracking-wider">Loading Attendance Logs...</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-300 shadow-sm overflow-hidden">
          {/* Days of Week Header */}
          <div className="grid grid-cols-7 bg-slate-950 text-white font-extrabold uppercase text-[10px] tracking-widest text-center border-b border-slate-950">
            <div className="py-3 border-r border-slate-800">Mon</div>
            <div className="py-3 border-r border-slate-800">Tue</div>
            <div className="py-3 border-r border-slate-800">Wed</div>
            <div className="py-3 border-r border-slate-800">Thu</div>
            <div className="py-3 border-r border-slate-800">Fri</div>
            <div className="py-3 border-r border-slate-800 text-emerald-400">Sat</div>
            <div className="py-3 text-emerald-400">Sun</div>
          </div>

          {/* Calendar Grid Cells */}
          <div className="grid grid-cols-7 divide-x divide-y divide-slate-200 bg-slate-100">
            {/* Blank leading slots */}
            {Array.from({ length: startingDay }).map((_, idx) => (
              <div key={`blank-${idx}`} className="min-h-[100px] bg-slate-50/60 p-2" />
            ))}

            {/* Days of Month */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const { dateStr, attendances, leaves, isWeekend } = getEventsForDay(dayNum);
              const todayStr = getColomboTodayDateStr();
              const isToday = dateStr === todayStr;
              const hasEvents = attendances.length > 0 || leaves.length > 0;

              return (
                <div
                  key={`day-${dayNum}`}
                  onClick={() => !isWeekend && setSelectedDayEvents({ dateStr, attendances, leaves })}
                  className={`min-h-[110px] p-2 transition-all flex flex-col justify-between ${
                    isWeekend
                      ? "bg-slate-100/60 text-slate-400 cursor-default"
                      : hasEvents
                      ? "bg-white hover:bg-slate-100/80 cursor-pointer"
                      : "bg-white hover:bg-slate-50 cursor-pointer"
                  } ${isToday ? "ring-2 ring-emerald-500 bg-emerald-50/20" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-mono font-black ${
                        isToday
                          ? "w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center"
                          : "text-slate-900"
                      }`}
                    >
                      {dayNum}
                    </span>

                    {isWeekend ? (
                      <span className="text-[9px] font-mono font-extrabold uppercase text-slate-400">NON-WORK</span>
                    ) : hasEvents ? (
                      <span className="text-[9px] font-mono text-slate-400 font-bold">
                        {attendances.length + leaves.length} log(s)
                      </span>
                    ) : null}
                  </div>

                  {/* Badges preview inside cell */}
                  {!isWeekend && (
                    <div className="space-y-1 my-1">
                      {/* Attendance badges */}
                      {attendances.slice(0, 2).map((att, aIdx) => (
                        <div
                          key={`att-${aIdx}`}
                          className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 border truncate rounded-xs flex items-center gap-1 ${
                            att.status === "COMPLETED"
                              ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                              : att.status === "IN_PROGRESS"
                              ? "bg-amber-100 text-amber-800 border-amber-300"
                              : "bg-rose-100 text-rose-800 border-rose-300"
                          }`}
                          title={`${att.employeeName}: ${att.status}`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                          <span className="truncate">{att.employeeName || "Attended"}</span>
                        </div>
                      ))}

                      {/* Leave badges */}
                      {leaves.slice(0, 2).map((lve, lIdx) => {
                        const displayType = lve.leaveType === "ANNUAL" || lve.leaveType === "CASUAL" || lve.leaveType === "OTHER" ? "NORMAL LEAVE" : lve.leaveType;
                        return (
                          <div
                            key={`lve-${lIdx}`}
                            className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 border truncate rounded-xs flex items-center gap-1 ${
                              lve.isQuotaExceeded
                                ? "bg-rose-100 text-rose-900 border-rose-400 font-black"
                                : lve.isUnexpected || lve.status === "UNEXPECTED"
                                ? "bg-purple-100 text-purple-900 border-purple-300"
                                : lve.status === "APPROVED"
                                ? "bg-blue-100 text-blue-800 border-blue-300"
                                : "bg-amber-100 text-amber-800 border-amber-300"
                            }`}
                            title={`${lve.employeeName}: ${displayType}`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                            <span className="truncate">
                              {lve.employeeName}: {displayType}
                            </span>
                          </div>
                        );
                      })}

                      {attendances.length + leaves.length > 2 && (
                        <div className="text-[9px] font-mono font-bold text-slate-500 pl-1">
                          +{attendances.length + leaves.length - 2} more...
                        </div>
                      )}
                    </div>
                  )}

                  {isWeekend ? (
                    <div className="flex items-center justify-center my-auto py-2">
                      <span className="px-2 py-0.5 bg-slate-200/60 text-slate-500 border border-slate-300/80 rounded-md font-mono text-[9px] font-black uppercase tracking-wider">
                        WEEKEND
                      </span>
                    </div>
                  ) : !hasEvents ? (
                    <div className="text-[9px] text-slate-300 font-mono text-center pb-1">
                      --
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* DAY DETAIL MODAL */}
      {selectedDayEvents && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white border border-slate-300 w-full max-w-xl shadow-2xl overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-sm uppercase tracking-tight text-slate-950 font-mono">
                  Events & Logs on {selectedDayEvents.dateStr}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDayEvents(null)}
                className="p-1 text-slate-400 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              {/* Add Record Shortcut */}
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setFormData({
                      employeeId: eligibleEmployees[0]?.id || eligibleEmployees[0]?._id || "",
                      workDate: selectedDayEvents.dateStr,
                      status: "COMPLETED",
                      checkInTime: "09:00",
                      checkOutTime: "17:00",
                      note: "",
                    });
                    setIsAddModalOpen(true);
                  }}
                  className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] uppercase px-3 py-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Attendance For This Date</span>
                </button>
              </div>

              {/* Attendance Section */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Attendance Logs ({selectedDayEvents.attendances.length})</span>
                </h4>

                {selectedDayEvents.attendances.length === 0 ? (
                  <div className="text-xs text-slate-400 font-mono italic bg-slate-50 p-3 border border-slate-200">
                    No attendance logged on this date.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedDayEvents.attendances.map((att) => (
                      <div key={att.id || att._id} className="p-3 bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="font-extrabold text-xs text-slate-950">{att.employeeName}</div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold text-[9px] uppercase border border-emerald-300">
                              {att.status}
                            </span>
                            {/* Edit Button */}
                            <button
                              onClick={() => {
                                setEditFormData({
                                  id: att.id || att._id,
                                  employeeName: att.employeeName,
                                  workDate: att.workDate,
                                  status: att.status || "COMPLETED",
                                  checkInTime: att.checkInTime ? new Date(att.checkInTime).toISOString().substring(0, 16) : "",
                                  checkOutTime: att.checkOutTime ? new Date(att.checkOutTime).toISOString().substring(0, 16) : "",
                                  note: "",
                                });
                                setIsEditModalOpen(true);
                              }}
                              className="p-1 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 rounded-none cursor-pointer"
                              title="Edit Attendance Record"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            {/* Delete Button */}
                            <button
                              onClick={() => handleDeleteAttendance(att.id || att._id, att.employeeName)}
                              className="p-1 bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-300 rounded-none cursor-pointer"
                              title="Delete Attendance Record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="text-[11px] font-mono text-slate-600 flex items-center gap-4">
                          <span>Check-In: {att.checkInTime ? new Date(att.checkInTime).toLocaleTimeString() : "--"}</span>
                          <span>Check-Out: {att.checkOutTime ? new Date(att.checkOutTime).toLocaleTimeString() : "--"}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Leaves Section */}
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5 text-blue-600" />
                  <span>Employee Leaves & Absences ({selectedDayEvents.leaves.length})</span>
                </h4>

                {selectedDayEvents.leaves.length === 0 ? (
                  <div className="text-xs text-slate-400 font-mono italic bg-slate-50 p-3 border border-slate-200">
                    No leaves or absences on this date.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedDayEvents.leaves.map((lve) => (
                      <div key={lve.id || lve._id} className="p-3 bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="font-extrabold text-xs text-slate-950">{lve.employeeName}</div>
                          <span
                            className={`px-2 py-0.5 font-bold text-[9px] uppercase border ${
                              lve.isUnexpected || lve.status === "UNEXPECTED"
                                ? "bg-purple-100 text-purple-900 border-purple-300"
                                : lve.status === "APPROVED"
                                ? "bg-blue-100 text-blue-800 border-blue-300"
                                : "bg-amber-100 text-amber-800 border-amber-300"
                            }`}
                          >
                            {lve.isUnexpected || lve.status === "UNEXPECTED"
                              ? "UNEXPECTED LEAVE"
                              : `${lve.leaveType === "ANNUAL" || lve.leaveType === "CASUAL" || lve.leaveType === "OTHER" ? "NORMAL LEAVE" : lve.leaveType} (${lve.status})`}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-700 font-medium">Reason: {lve.reason}</div>
                        <div className="text-[10px] font-mono text-slate-500">Date: {lve.startDate} {lve.endDate !== lve.startDate && `→ ${lve.endDate}`}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-200 pt-3">
              <button
                onClick={() => setSelectedDayEvents(null)}
                className="px-4 py-2 bg-slate-950 text-white font-bold text-xs uppercase cursor-pointer"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD ATTENDANCE MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white border border-slate-300 w-full max-w-md shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-black text-sm uppercase tracking-tight text-slate-950 flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-600" />
                <span>Add Manual Attendance Record</span>
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAttendance} noValidate className="space-y-3 text-xs">
              <div>
                <label className="block font-bold uppercase text-slate-700 mb-1">
                  Select Employee (Dev & UI/UX) <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={formData.employeeId}
                  onChange={(e) => {
                    setFormData({ ...formData, employeeId: e.target.value });
                    if (addErrors.employeeId) setAddErrors((prev) => ({ ...prev, employeeId: "" }));
                  }}
                  className={`w-full p-2 font-bold text-slate-900 outline-none border transition-colors ${
                    addErrors.employeeId
                      ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                      : "bg-slate-50 border-slate-300"
                  }`}
                >
                  <option value="" disabled>Select Employee</option>
                  {eligibleEmployees.map((emp) => (
                    <option key={emp.id || emp._id} value={emp.id || emp._id}>
                      {emp.name} ({emp.position || emp.role || "Dev/UIUX"})
                    </option>
                  ))}
                </select>
                {addErrors.employeeId && (
                  <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{addErrors.employeeId}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block font-bold uppercase text-slate-700 mb-1">
                  Work Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.workDate}
                  onChange={(e) => {
                    setFormData({ ...formData, workDate: e.target.value });
                    if (addErrors.workDate) setAddErrors((prev) => ({ ...prev, workDate: "" }));
                  }}
                  className={`w-full p-2 font-mono outline-none border transition-colors ${
                    addErrors.workDate
                      ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                      : "bg-slate-50 border-slate-300"
                  }`}
                />
                {addErrors.workDate && (
                  <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{addErrors.workDate}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block font-bold uppercase text-slate-700 mb-1">Attendance Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 p-2 font-bold text-slate-900 outline-none"
                >
                  <option value="COMPLETED">COMPLETED (Present)</option>
                  <option value="IN_PROGRESS">IN_PROGRESS (Working)</option>
                  <option value="MISSING_CHECKOUT">MISSING_CHECKOUT</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase text-slate-700 mb-1">Check-In Time</label>
                  <input
                    type="time"
                    value={formData.checkInTime}
                    onChange={(e) => {
                      setFormData({ ...formData, checkInTime: e.target.value });
                      if (addErrors.checkOutTime) setAddErrors((prev) => ({ ...prev, checkOutTime: "" }));
                    }}
                    className="w-full bg-slate-50 border border-slate-300 p-2 font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase text-slate-700 mb-1">Check-Out Time</label>
                  <input
                    type="time"
                    value={formData.checkOutTime}
                    onChange={(e) => {
                      setFormData({ ...formData, checkOutTime: e.target.value });
                      if (addErrors.checkOutTime) setAddErrors((prev) => ({ ...prev, checkOutTime: "" }));
                    }}
                    className={`w-full p-2 font-mono outline-none border transition-colors ${
                      addErrors.checkOutTime
                        ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                        : "bg-slate-50 border-slate-300"
                    }`}
                  />
                </div>
                {addErrors.checkOutTime && (
                  <div className="col-span-2">
                    <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{addErrors.checkOutTime}</span>
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold uppercase text-slate-700 mb-1">Admin Note / Reason</label>
                <input
                  type="text"
                  placeholder="Optional admin note"
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 p-2 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-2 bg-slate-200 text-slate-800 font-bold uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase flex items-center gap-1.5"
                >
                  {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>Save Record</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT ATTENDANCE MODAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white border border-slate-300 w-full max-w-md shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-black text-sm uppercase tracking-tight text-slate-950 flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-amber-600" />
                <span>Edit Attendance: {editFormData.employeeName}</span>
              </h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateAttendance} noValidate className="space-y-3 text-xs">
              <div>
                <label className="block font-bold uppercase text-slate-700 mb-1">Status</label>
                <select
                  value={editFormData.status}
                  onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 p-2 font-bold text-slate-900 outline-none"
                >
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="MISSING_CHECKOUT">MISSING_CHECKOUT</option>
                </select>
              </div>

              <div>
                <label className="block font-bold uppercase text-slate-700 mb-1">Check-In DateTime</label>
                <input
                  type="datetime-local"
                  value={editFormData.checkInTime}
                  onChange={(e) => {
                    setEditFormData({ ...editFormData, checkInTime: e.target.value });
                    if (editErrors.checkOutTime) setEditErrors((prev) => ({ ...prev, checkOutTime: "" }));
                  }}
                  className="w-full bg-slate-50 border border-slate-300 p-2 font-mono outline-none"
                />
              </div>

              <div>
                <label className="block font-bold uppercase text-slate-700 mb-1">Check-Out DateTime</label>
                <input
                  type="datetime-local"
                  value={editFormData.checkOutTime}
                  onChange={(e) => {
                    setEditFormData({ ...editFormData, checkOutTime: e.target.value });
                    if (editErrors.checkOutTime) setEditErrors((prev) => ({ ...prev, checkOutTime: "" }));
                  }}
                  className={`w-full p-2 font-mono outline-none border transition-colors ${
                    editErrors.checkOutTime
                      ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                      : "bg-slate-50 border-slate-300"
                  }`}
                />
                {editErrors.checkOutTime && (
                  <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{editErrors.checkOutTime}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block font-bold uppercase text-slate-700 mb-1">Reason / Note for Edit</label>
                <input
                  type="text"
                  placeholder="Reason for changing record"
                  value={editFormData.note}
                  onChange={(e) => setEditFormData({ ...editFormData, note: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 p-2 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-3 py-2 bg-slate-200 text-slate-800 font-bold uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold uppercase flex items-center gap-1.5"
                >
                  {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Edit2 className="w-3.5 h-3.5" />}
                  <span>Update Record</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
