"use client";

import React, { useState, useEffect } from "react";
import Toast, { ToastType } from "../Toast";
import {
  Search,
  Loader2,
  Check,
  X,
  ChevronRight,
  Link2,
} from "lucide-react";

export default function LeaveRequestsSection() {
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" | "UNEXPECTED">("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [monthFilter, setMonthFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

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

  const fetchLeaveRequests = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`/api/leave-requests?status=${statusFilter}`);
      const data = await res.json();
      if (data.success) {
        setLeaveRequests(data.leaveRequests || []);
      }
    } catch (err) {
      console.error("Failed to fetch leave requests:", err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveRequests(false);
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        fetchLeaveRequests(true);
      }
    }, 8000);
    return () => clearInterval(interval);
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
        showToast(`Leave request status updated successfully!`, "success");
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
    switch (status) {
      case "APPROVED":
        return (
          <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-medium text-[11px] rounded-md inline-flex items-center gap-1.5 w-max">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Approved</span>
          </span>
        );
      case "REJECTED":
        return (
          <span className="px-2.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-200/60 font-medium text-[11px] rounded-md inline-flex items-center gap-1.5 w-max">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>Rejected</span>
          </span>
        );
      case "CANCELLED":
        return (
          <span className="px-2.5 py-0.5 bg-zinc-100 text-zinc-600 border border-zinc-200 font-medium text-[11px] rounded-md inline-flex items-center gap-1.5 w-max">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
            <span>Cancelled</span>
          </span>
        );
      case "UNEXPECTED":
        return (
          <span className="px-2.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200/60 font-medium text-[11px] rounded-md inline-flex items-center gap-1.5 w-max">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            <span>Unexpected</span>
          </span>
        );
      case "PENDING":
      default:
        if (isUnexpected || leaveType === "UNEXPECTED LEAVE") {
          return (
            <span className="px-2.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200/60 font-medium text-[11px] rounded-md inline-flex items-center gap-1.5 w-max">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
              <span>Unexpected</span>
            </span>
          );
        }
        return (
          <span className="px-2.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200/60 font-medium text-[11px] rounded-md inline-flex items-center gap-1.5 w-max">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>In Review</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-header tabs bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/80">
        <div className="flex items-center gap-5 overflow-x-auto scrollbar-none">
          {(["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED", "UNEXPECTED"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`pb-2.5 text-xs transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === st
                  ? "border-b-2 border-zinc-900 font-semibold text-zinc-900"
                  : "text-zinc-400 hover:text-zinc-700 font-medium"
              }`}
            >
              {st === "ALL" ? "Summary" : st.charAt(0) + st.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#f8f8f7] p-3.5 border border-zinc-200/80 rounded-xl flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, leave type, reason..."
            className="w-full pl-8 pr-4 py-2 border border-zinc-200 rounded-lg text-xs bg-white focus:border-zinc-900 outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <div className="flex items-center gap-1.5 bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5">
            <span className="text-[11px] text-zinc-400">Month:</span>
            <input
              type="month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="text-xs text-zinc-900 font-medium outline-none bg-transparent"
            />
            {monthFilter && (
              <button
                onClick={() => setMonthFilter("")}
                className="text-zinc-400 hover:text-zinc-900 text-xs"
              >
                ×
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5">
            <span className="text-[11px] text-zinc-400">Date:</span>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="text-xs text-zinc-900 font-medium outline-none bg-transparent"
            />
            {dateFilter && (
              <button
                onClick={() => setDateFilter("")}
                className="text-zinc-400 hover:text-zinc-900 text-xs"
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
              className="px-3 py-1.5 bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-700 font-medium text-xs rounded-full transition-all cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Group Title */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-900">
          Employee Leave Requests{" "}
          <span className="text-zinc-400 font-normal ml-1">{filteredRequests.length}</span>
        </h2>
      </div>

      {/* Schedule Row List */}
      {loading ? (
        <div className="bg-white border border-zinc-200/90 rounded-xl py-16 flex flex-col items-center justify-center space-y-2 text-zinc-400">
          <Loader2 className="w-5 h-5 animate-spin text-zinc-600" />
          <p className="text-xs font-medium">Loading Leave Requests...</p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-[#f8f8f7] border border-zinc-200/80 rounded-xl p-12 text-center text-zinc-400 text-xs">
          No leave requests found for the selected status.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredRequests.map((req, idx) => (
            <div
              key={req.id || req._id}
              className="bg-white border border-zinc-200/90 rounded-lg hover:border-zinc-300 transition-all grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-200/70"
            >
              {/* Col 1: Employee & Code */}
              <div className="md:col-span-3 p-3.5 flex flex-col justify-between">
                <div>
                  <div className="font-semibold text-zinc-900 text-[13px]">
                    {req.employeeName}
                  </div>
                  <div className="text-[11px] text-zinc-400 truncate">
                    {req.employeeEmail}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-semibold text-zinc-800">
                    LV-{String(idx + 1).padStart(2, "0")}
                  </span>
                  {req.driveUrl && (
                    <a
                      href={req.driveUrl.trim().startsWith("http") ? req.driveUrl.trim() : `https://${req.driveUrl.trim()}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-zinc-400 hover:text-zinc-900"
                      title="Open Evidence Document"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Col 2: Leave Type & Dates */}
              <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
                <div>
                  <div className="text-[13px] font-medium text-zinc-900">
                    {req.leaveType === "ANNUAL" || req.leaveType === "CASUAL"
                      ? "Normal Leave"
                      : req.leaveType}
                  </div>
                  <div className="text-[11px] text-zinc-400">Leave Category</div>
                </div>
                <div>
                  <div className="text-[12px] font-medium text-zinc-800">
                    {req.startDate} &rarr; {req.endDate}
                  </div>
                  <div className="text-[11px] text-zinc-400">Requested Dates</div>
                </div>
              </div>

              {/* Col 3: Reason & Notes */}
              <div className="md:col-span-3 p-3.5 flex flex-col justify-between">
                <div>
                  <div className="text-[12px] text-zinc-800 line-clamp-2">
                    {req.reason || "N/A"}
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">Reason</div>
                </div>
                {req.adminNote && (
                  <div className="text-[11px] text-zinc-500 italic pt-1 truncate">
                    Note: {req.adminNote}
                  </div>
                )}
              </div>

              {/* Col 4: Status Badge & Actions */}
              <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[12px] font-medium text-zinc-900">HR Portal</div>
                    <div className="text-[11px] text-zinc-400">Leave Approval</div>
                  </div>
                  <button
                    onClick={() =>
                      setAdminNoteModal({
                        isOpen: true,
                        item: req,
                        action: req.status === "APPROVED" ? "REJECT" : "APPROVE",
                        note: req.adminNote || "",
                      })
                    }
                    className="w-6 h-6 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-zinc-900 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2">
                  {getStatusBadge(req.status, req.isUnexpected, req.leaveType)}

                  {req.status === "PENDING" && !req.isUnexpected && req.leaveType !== "UNEXPECTED LEAVE" ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        disabled={actionLoadingId === (req.id || req._id)}
                        onClick={() => setAdminNoteModal({ isOpen: true, item: req, action: "APPROVE", note: "" })}
                        className="px-3 py-1 bg-[#111111] hover:bg-zinc-800 text-white font-medium text-[11px] rounded-full transition-all cursor-pointer flex items-center gap-1"
                      >
                        <Check className="w-3 h-3" />
                        <span>Approve</span>
                      </button>
                      <button
                        disabled={actionLoadingId === (req.id || req._id)}
                        onClick={() => setAdminNoteModal({ isOpen: true, item: req, action: "REJECT", note: "" })}
                        className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 font-medium text-[11px] rounded-full transition-all cursor-pointer"
                      >
                        Reject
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
                      className="px-3 py-1 bg-[#111111] hover:bg-zinc-800 text-white font-medium text-[11px] rounded-full cursor-pointer transition-all"
                    >
                      Status
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Admin Action Note Modal */}
      {adminNoteModal.isOpen && adminNoteModal.item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[1px]">
          <div className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80">
              <h3 className="font-semibold text-sm text-zinc-900">
                Change Leave Request Status
              </h3>
              <button
                onClick={() => setAdminNoteModal({ isOpen: false, item: null, action: null, note: "" })}
                className="p-1 text-zinc-400 hover:text-zinc-900 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-3.5 bg-[#f8f8f7] border border-zinc-200/80 rounded-xl space-y-1.5">
                <div className="font-medium text-zinc-900">
                  Employee: <span className="text-zinc-600 font-normal">{adminNoteModal.item.employeeName}</span>
                </div>
                <div className="font-medium text-zinc-900">
                  Dates: <span className="text-zinc-600 font-normal">{adminNoteModal.item.startDate} &rarr; {adminNoteModal.item.endDate}</span>
                </div>
                <div className="font-medium text-zinc-900">
                  Reason: <span className="text-zinc-600 font-normal">{adminNoteModal.item.reason}</span>
                </div>
                {adminNoteModal.item.driveUrl && (
                  <div className="pt-1">
                    <a
                      href={adminNoteModal.item.driveUrl.trim().startsWith("http") ? adminNoteModal.item.driveUrl.trim() : `https://${adminNoteModal.item.driveUrl.trim()}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0090ff] hover:underline font-medium"
                    >
                      Open Google Drive Document &rarr;
                    </a>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-700 block">
                  Target Status Action
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdminNoteModal({ ...adminNoteModal, action: "APPROVE" })}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border cursor-pointer transition-all ${
                      adminNoteModal.action === "APPROVE"
                        ? "bg-emerald-600 !text-white border-emerald-600 shadow-sm"
                        : "bg-[#f8f8f7] text-zinc-700 border-zinc-200 hover:bg-zinc-100"
                    }`}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminNoteModal({ ...adminNoteModal, action: "REJECT" })}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border cursor-pointer transition-all ${
                      adminNoteModal.action === "REJECT"
                        ? "bg-rose-600 !text-white border-rose-600 shadow-sm"
                        : "bg-[#f8f8f7] text-zinc-700 border-zinc-200 hover:bg-zinc-100"
                    }`}
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminNoteModal({ ...adminNoteModal, action: "CANCEL" })}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border cursor-pointer transition-all ${
                      adminNoteModal.action === "CANCEL"
                        ? "bg-amber-600 !text-white border-amber-600 shadow-sm"
                        : "bg-[#f8f8f7] text-zinc-700 border-zinc-200 hover:bg-zinc-100"
                    }`}
                  >
                    Cancel
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-700 block">
                  Admin Remark / Note (Optional)
                </label>
                <textarea
                  value={adminNoteModal.note}
                  onChange={(e) => setAdminNoteModal({ ...adminNoteModal, note: e.target.value })}
                  placeholder="Add a remark for the employee..."
                  rows={3}
                  className="w-full p-3 border border-zinc-200 rounded-lg text-xs bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200/80">
                <button
                  onClick={() => setAdminNoteModal({ isOpen: false, item: null, action: null, note: "" })}
                  className="px-4 py-2 border border-zinc-200 rounded-full hover:bg-zinc-100 text-zinc-600 font-medium text-xs cursor-pointer"
                >
                  Close
                </button>
                <button
                  disabled={!adminNoteModal.action || Boolean(actionLoadingId)}
                  onClick={() =>
                    handleUpdateStatus(
                      adminNoteModal.item.id || adminNoteModal.item._id,
                      adminNoteModal.action!,
                      adminNoteModal.note
                    )
                  }
                  className="px-5 py-2 font-medium text-xs text-white bg-[#111111] hover:bg-zinc-800 rounded-full cursor-pointer shadow-2xs transition-all disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  {actionLoadingId && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    Confirm{" "}
                    {adminNoteModal.action === "APPROVE"
                      ? "Approval"
                      : adminNoteModal.action === "REJECT"
                        ? "Rejection"
                        : "Cancellation"}
                  </span>
                </button>
              </div>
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
