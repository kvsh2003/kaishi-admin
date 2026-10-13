"use client";

import React, { useState, useEffect } from "react";
import Toast, { ToastType } from "../Toast";
import {
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Filter,
  User,
  Mail,
  Loader2,
  Check,
  X,
  AlertCircle,
} from "lucide-react";

export default function LeaveRequestsSection() {
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" | "UNEXPECTED">("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [monthFilter, setMonthFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Toast state
  const [toast, setToast] = useState<{ show: boolean; message: string; type: ToastType }>({
    show: false,
    message: "",
    type: "error",
  });

  const showToast = (message: string, type: ToastType = "error") => {
    setToast({ show: true, message, type });
  };

  const [adminNoteModal, setAdminNoteModal] = useState<{
    isOpen: boolean;
    item: any | null;
    action: "APPROVE" | "REJECT" | "CANCEL" | "PENDING" | null;
    note: string;
  }>({
    isOpen: false,
    item: null,
    action: null,
    note: "",
  });

  const fetchLeaveRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leave-requests?status=${statusFilter}`);
      const data = await res.json();
      if (data.success) {
        setLeaveRequests(data.leaveRequests || []);
      }
    } catch (err) {
      console.error("Failed to fetch leave requests:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveRequests();
  }, [statusFilter]);

  const handleUpdateStatus = async (
    id: string,
    action: "APPROVE" | "REJECT" | "CANCEL" | "PENDING",
    adminNote = ""
  ) => {
    setActionLoadingId(id);
    try {
      const res = await fetch("/api/leave-requests", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action, adminNote }),
      });
      const data = await res.json();
      if (data.success) {
        fetchLeaveRequests();
        setAdminNoteModal({ isOpen: false, item: null, action: null, note: "" });
        showToast(
          `Leave request status updated successfully!`,
          "success"
        );
      } else {
        showToast(data.message || "Failed to update leave request", "error");
      }
    } catch (err) {
      console.error("Error updating leave request:", err);
      showToast("An error occurred while updating leave request.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredRequests = leaveRequests.filter((item) => {
    const term = searchTerm.toLowerCase().trim();
    const matchSearch =
      !term ||
      item.employeeName?.toLowerCase().includes(term) ||
      item.employeeEmail?.toLowerCase().includes(term) ||
      item.leaveType?.toLowerCase().includes(term) ||
      item.reason?.toLowerCase().includes(term);

    if (!matchSearch) return false;

    if (monthFilter) {
      const sMonth = (item.startDate || "").substring(0, 7);
      const eMonth = (item.endDate || "").substring(0, 7);
      if (sMonth !== monthFilter && eMonth !== monthFilter) return false;
    }

    if (dateFilter) {
      if (item.startDate && item.endDate) {
        if (dateFilter < item.startDate || dateFilter > item.endDate) return false;
      } else if (item.startDate && item.startDate !== dateFilter) {
        return false;
      }
    }

    return true;
  });

  const getStatusBadge = (status: string, isUnexpected?: boolean, leaveType?: string) => {
    if (status === "UNEXPECTED" || isUnexpected || leaveType === "UNEXPECTED LEAVE") {
      return (
        <span className="px-2.5 py-1 bg-purple-100 text-purple-900 border border-purple-300 font-extrabold text-[10px] uppercase flex items-center gap-1 w-max">
          <AlertCircle className="w-3 h-3 text-purple-600" />
          <span>Auto-Approved (Unexpected)</span>
        </span>
      );
    }
    switch (status) {
      case "APPROVED":
        return (
          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold text-[10px] uppercase flex items-center gap-1 w-max">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Approved</span>
          </span>
        );
      case "REJECTED":
        return (
          <span className="px-2.5 py-1 bg-rose-100 text-rose-800 border border-rose-300 font-extrabold text-[10px] uppercase flex items-center gap-1 w-max">
            <XCircle className="w-3 h-3 text-rose-600" />
            <span>Rejected</span>
          </span>
        );
      case "CANCELLED":
        return (
          <span className="px-2.5 py-1 bg-slate-100 text-slate-700 border border-slate-300 font-extrabold text-[10px] uppercase flex items-center gap-1 w-max">
            <XCircle className="w-3 h-3 text-slate-500" />
            <span>Cancelled</span>
          </span>
        );
      case "PENDING":
      default:
        return (
          <span className="px-2.5 py-1 bg-amber-100 text-amber-800 border border-amber-300 font-extrabold text-[10px] uppercase flex items-center gap-1 w-max animate-pulse">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>Pending Review</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-slate-950">
            Employee Leave Requests
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Review, approve, reject, or manage leave requests and document proof submitted by employees.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 border border-slate-300 shadow-xs flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {(["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED", "UNEXPECTED"] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer border ${
                  statusFilter === st
                    ? "bg-slate-950 text-white border-slate-950"
                    : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, email, leave type, reason..."
              className="w-full pl-9 pr-4 py-2 border border-slate-300 text-xs bg-slate-50 focus:border-slate-950 outline-none font-medium"
            />
          </div>
        </div>

        {/* Month & Date Filter Bar */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700 uppercase">Filter Month:</span>
            <input
              type="month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-900 font-medium outline-none"
            />
            {monthFilter && (
              <button
                onClick={() => setMonthFilter("")}
                className="text-slate-400 hover:text-slate-900 font-black text-sm"
              >
                ×
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700 uppercase">Filter Specific Date:</span>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-900 font-medium outline-none"
            />
            {dateFilter && (
              <button
                onClick={() => setDateFilter("")}
                className="text-slate-400 hover:text-slate-900 font-black text-sm"
              >
                ×
              </button>
            )}
          </div>

          {(monthFilter || dateFilter || searchTerm) && (
            <button
              onClick={() => {
                setMonthFilter("");
                setDateFilter("");
                setSearchTerm("");
              }}
              className="px-2.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-900 font-extrabold uppercase text-[10px] tracking-wider rounded transition-all"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Table / List */}
      {loading ? (
        <div className="bg-white border border-slate-300 py-16 flex flex-col items-center justify-center space-y-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-slate-950" />
          <p className="text-xs font-bold uppercase tracking-wider">Loading Leave Requests...</p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-white border border-slate-300 p-12 text-center text-slate-400 font-mono text-xs">
          No leave requests found for the selected status.
        </div>
      ) : (
        <div className="bg-white border border-slate-300 shadow-sm overflow-x-auto w-full">
          <table className="w-full min-w-[780px] text-left text-xs text-slate-900 border-collapse">
            <thead className="bg-slate-950 text-white uppercase text-[10px] tracking-widest">
              <tr>
                <th className="p-4 whitespace-nowrap">Employee</th>
                <th className="p-4 whitespace-nowrap">Leave Type</th>
                <th className="p-4 whitespace-nowrap">Dates</th>
                <th className="p-4 whitespace-nowrap">Reason & Proof</th>
                <th className="p-4 whitespace-nowrap">Status</th>
                <th className="p-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-medium">
              {filteredRequests.map((req) => (
                <tr key={req.id || req._id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4">
                    <div className="font-extrabold text-slate-950 text-sm flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      <span>{req.employeeName}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 font-mono">
                      <Mail className="w-3 h-3 text-slate-400" />
                      <span>{req.employeeEmail}</span>
                    </div>
                  </td>

                  <td className="p-4">
                    <span className="px-2.5 py-1 bg-slate-100 border border-slate-300 text-slate-800 font-extrabold text-[10px] uppercase">
                      {req.leaveType === "ANNUAL" ? "NORMAL LEAVE" : req.leaveType === "CASUAL" ? "NORMAL LEAVE" : req.leaveType}
                    </span>
                  </td>

                  <td className="p-4 font-mono font-bold text-slate-900">
                    <div className="flex items-center gap-1 text-xs">
                      <CalendarDays className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{req.startDate} &rarr; {req.endDate}</span>
                    </div>
                  </td>

                  <td className="p-4 max-w-xs">
                    <div className="text-slate-800 text-xs leading-relaxed font-medium">{req.reason || "N/A"}</div>
                    {req.driveUrl && (
                      <a
                        href={req.driveUrl.trim().startsWith("http") ? req.driveUrl.trim() : `https://${req.driveUrl.trim()}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 px-2.5 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 font-extrabold text-[10px] uppercase flex items-center gap-1 w-max transition-all rounded shadow-xs"
                      >
                        <span>📄 View Evidence Doc</span>
                      </a>
                    )}
                    {req.cancellationReason && (
                      <div className="mt-1.5 text-[11px] text-amber-800 font-medium bg-amber-50 p-1.5 border-l-2 border-amber-400 rounded-r">
                        Cancellation Reason: {req.cancellationReason}
                      </div>
                    )}
                    {req.adminNote && (
                      <div className="mt-1.5 text-[11px] text-slate-600 italic bg-slate-100 p-1.5 border-l-2 border-slate-400">
                        Admin Note: {req.adminNote}
                      </div>
                    )}
                  </td>

                  <td className="p-4">{getStatusBadge(req.status, req.isUnexpected, req.leaveType)}</td>

                  <td className="p-4 text-right">
                    {req.status === "PENDING" && !req.isUnexpected && req.leaveType !== "UNEXPECTED LEAVE" ? (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          disabled={actionLoadingId === (req.id || req._id)}
                          onClick={() => setAdminNoteModal({ isOpen: true, item: req, action: "APPROVE", note: "" })}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1 shadow-xs"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          disabled={actionLoadingId === (req.id || req._id)}
                          onClick={() => setAdminNoteModal({ isOpen: true, item: req, action: "REJECT", note: "" })}
                          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[10px] uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1 shadow-xs"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() =>
                          setAdminNoteModal({
                            isOpen: true,
                            item: req,
                            action: req.status === "APPROVED" ? "REJECT" : "APPROVE",
                            note: req.adminNote || "",
                          })
                        }
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-bold text-[10px] uppercase cursor-pointer transition-all"
                      >
                        Change Status
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Admin Action Note Modal */}
      {adminNoteModal.isOpen && adminNoteModal.item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white border border-slate-300 w-full max-w-md shadow-2xl overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-black text-sm uppercase tracking-tight text-slate-950">
                Change Leave Request Status
              </h3>
              <button
                onClick={() => setAdminNoteModal({ isOpen: false, item: null, action: null, note: "" })}
                className="p-1 text-slate-400 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="font-bold text-slate-900">
                Employee: <span className="text-slate-700 font-normal">{adminNoteModal.item.employeeName}</span>
              </div>
              <div className="font-bold text-slate-900">
                Dates: <span className="text-slate-700 font-mono font-normal">{adminNoteModal.item.startDate} &rarr; {adminNoteModal.item.endDate}</span>
              </div>
              <div className="font-bold text-slate-900">
                Reason: <span className="text-slate-700 font-normal">{adminNoteModal.item.reason}</span>
              </div>
              {adminNoteModal.item.driveUrl && (
                <div className="font-bold text-slate-900 flex items-center gap-1 pt-1">
                  <span>Document Proof:</span>
                  <a
                    href={adminNoteModal.item.driveUrl.trim().startsWith("http") ? adminNoteModal.item.driveUrl.trim() : `https://${adminNoteModal.item.driveUrl.trim()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 underline hover:text-indigo-800 font-bold"
                  >
                    Open Google Drive Document 📄
                  </a>
                </div>
              )}
            </div>

            <div className="space-y-1.5 pt-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Target Status Action:
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setAdminNoteModal({ ...adminNoteModal, action: "APPROVE" })}
                  className={`py-2 px-3 text-xs font-bold uppercase border cursor-pointer transition-all ${
                    adminNoteModal.action === "APPROVE"
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                      : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => setAdminNoteModal({ ...adminNoteModal, action: "REJECT" })}
                  className={`py-2 px-3 text-xs font-bold uppercase border cursor-pointer transition-all ${
                    adminNoteModal.action === "REJECT"
                      ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                      : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => setAdminNoteModal({ ...adminNoteModal, action: "CANCEL" })}
                  className={`py-2 px-3 text-xs font-bold uppercase border cursor-pointer transition-all ${
                    adminNoteModal.action === "CANCEL"
                      ? "bg-slate-800 text-white border-slate-800 shadow-sm"
                      : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  Cancel
                </button>
              </div>
            </div>

            <div className="space-y-1.5 pt-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Admin Remark / Note (Optional):
              </label>
              <textarea
                value={adminNoteModal.note}
                onChange={(e) => setAdminNoteModal({ ...adminNoteModal, note: e.target.value })}
                placeholder="Add a remark for the employee..."
                rows={3}
                className="w-full p-2.5 border border-slate-300 text-xs bg-slate-50 focus:border-slate-950 outline-none font-medium"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                onClick={() => setAdminNoteModal({ isOpen: false, item: null, action: null, note: "" })}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs uppercase cursor-pointer"
              >
                Close
              </button>
              <button
                disabled={!adminNoteModal.action}
                onClick={() =>
                  handleUpdateStatus(
                    adminNoteModal.item.id || adminNoteModal.item._id,
                    adminNoteModal.action!,
                    adminNoteModal.note
                  )
                }
                className={`px-5 py-2 font-bold text-xs uppercase text-white cursor-pointer shadow-md transition-all ${
                  adminNoteModal.action === "APPROVE"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : adminNoteModal.action === "REJECT"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-slate-800 hover:bg-slate-900"
                } disabled:opacity-50`}
              >
                Confirm {adminNoteModal.action === "APPROVE" ? "Approval" : adminNoteModal.action === "REJECT" ? "Rejection" : "Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />
    </div>
  );
}
