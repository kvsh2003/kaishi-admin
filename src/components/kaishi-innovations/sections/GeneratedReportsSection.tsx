"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Check,
  XCircle,
  Loader2,
  Copy,
  CheckCheck,
  ChevronRight,
  X,
} from "lucide-react";

export default function GeneratedReportsSection() {
  const [reports, setReports] = useState<any[]>([]);
  const [employeesList, setEmployeesList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterEmployee, setFilterEmployee] = useState("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal State
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [ctoComments, setCtoComments] = useState("");
  const [updating, setUpdating] = useState(false);
  const [msg, setMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchReports();
  }, [filterType, filterStatus, filterEmployee]);

  const fetchEmployees = async () => {
    try {
      const res = await fetch("/api/employees");
      const data = await res.json();
      if (data.success && Array.isArray(data.employees)) {
        setEmployeesList(data.employees);
      }
    } catch (err) {
      console.error("Error fetching employees list:", err);
    }
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      let query = `/api/generated-reports?`;
      if (search) query += `search=${encodeURIComponent(search)}&`;
      if (filterType !== "ALL") query += `type=${filterType}&`;
      if (filterStatus !== "ALL") query += `status=${filterStatus}&`;
      if (filterEmployee !== "ALL") query += `employee=${encodeURIComponent(filterEmployee)}&`;

      const res = await fetch(query);
      const data = await res.json();
      if (data.success && Array.isArray(data.reports)) {
        setReports(data.reports);
      }
    } catch (err) {
      console.error("Error fetching generated reports:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchReports();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleUpdateStatus = async (status: "APPROVED" | "CHANGES_REQUESTED") => {
    if (!selectedReport) return;
    setUpdating(true);
    setMsg(null);

    try {
      const res = await fetch("/api/generated-reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: selectedReport.reportId || selectedReport.id || selectedReport._id,
          status,
          ctoDecision: status,
          comments: ctoComments,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setMsg({ text: `Report status updated to ${status}` });
        setSelectedReport(data.report);
        fetchReports();
      } else {
        setMsg({ text: data.message || "Failed to update report", isError: true });
      }
    } catch (err: any) {
      setMsg({ text: err.message || "Error updating status", isError: true });
    } finally {
      setUpdating(false);
    }
  };

  const totalCount = reports.length;
  const dailyCount = reports.filter((r) => r.reportType === "DAILY").length;
  const monthlyCount = reports.filter((r) => r.reportType === "MONTHLY").length;
  const approvedCount = reports.filter((r) => r.status === "APPROVED").length;

  return (
    <div className="space-y-5">
      {/* Sub-header tabs bar */}
      <div className="flex items-center justify-between border-b border-zinc-200/80">
        <div className="flex items-center gap-6">
          {["ALL", "DAILY", "MONTHLY", "CUSTOM"].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`pb-2.5 text-xs transition-all cursor-pointer ${
                filterType === t
                  ? "border-b-2 border-zinc-900 font-semibold text-zinc-900"
                  : "text-zinc-400 hover:text-zinc-700 font-medium"
              }`}
            >
              {t === "ALL" ? "Summary" : `${t.charAt(0) + t.slice(1).toLowerCase()} Reports`}
            </button>
          ))}
        </div>

        <div className="pb-2">
          <button
            onClick={fetchReports}
            disabled={loading}
            className="px-4 py-1.5 bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium rounded-full flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh List</span>
          </button>
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-zinc-200/90 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70 bg-white">
        <div className="p-4">
          <div className="text-2xl font-semibold text-zinc-900">{totalCount}</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Total Reports</div>
        </div>
        <div className="p-4">
          <div className="text-2xl font-semibold text-zinc-900">{dailyCount}</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Daily Reports</div>
        </div>
        <div className="p-4">
          <div className="text-2xl font-semibold text-zinc-900">{monthlyCount}</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Monthly Reports</div>
        </div>
        <div className="p-4">
          <div className="text-2xl font-semibold text-zinc-900">{approvedCount}</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Approved Reports</div>
        </div>
      </div>

      {/* SEARCH & FILTER BAR */}
      <div className="bg-[#f8f8f7] p-3.5 rounded-xl border border-zinc-200/80 flex flex-col md:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Employee Name, Email, Report ID..."
            className="w-full pl-8 pr-4 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-zinc-900"
          />
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        </form>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <select
            value={filterEmployee}
            onChange={(e) => setFilterEmployee(e.target.value)}
            className="px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs font-medium text-zinc-800 max-w-[200px]"
          >
            <option value="ALL">All Employees</option>
            {employeesList.map((emp) => (
              <option key={emp._id || emp.id} value={emp.email || emp.name}>
                {emp.name}
              </option>
            ))}
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs font-medium text-zinc-800"
          >
            <option value="ALL">All Report Types</option>
            <option value="DAILY">Daily Reports</option>
            <option value="MONTHLY">Monthly Reports</option>
            <option value="CUSTOM">Custom Range</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs font-medium text-zinc-800"
          >
            <option value="ALL">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="APPROVED">Approved</option>
            <option value="CHANGES_REQUESTED">Changes Requested</option>
          </select>
        </div>
      </div>

      {/* Group Title */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-900">
          Generated Employee Reports{" "}
          <span className="text-zinc-400 font-normal ml-1">{reports.length}</span>
        </h2>
      </div>

      {/* REPORTS SCHEDULE ROWS */}
      {loading ? (
        <div className="p-12 bg-white border border-zinc-200/90 rounded-xl text-center text-xs text-zinc-400 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-zinc-600" />
          <span>Loading generated reports...</span>
        </div>
      ) : reports.length === 0 ? (
        <div className="p-12 bg-[#f8f8f7] border border-zinc-200/80 rounded-xl text-center text-xs text-zinc-400">
          No generated reports found matching the criteria.
        </div>
      ) : (
        <div className="space-y-2.5">
          {reports.map((rep) => {
            const repId = rep.reportId || rep.id || rep._id;
            const shortId = repId ? repId.substring(0, 10) : "N/A";
            const timeFormatted =
              rep.time || rep.createdAt
                ? new Date(rep.time || rep.createdAt).toLocaleString("en-US", {
                    timeZone: "Asia/Colombo",
                  })
                : "N/A";

            return (
              <div
                key={repId}
                className="bg-white border border-zinc-200/90 rounded-lg hover:border-zinc-300 transition-all grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-200/70"
              >
                {/* Col 1: Employee & Report Code */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-between">
                  <div>
                    <div className="text-[13px] font-semibold text-zinc-900">
                      {rep.employeeName}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">
                      {rep.employeeEmail}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs font-mono font-medium text-zinc-700">
                      #{shortId}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(repId)}
                      className="text-zinc-400 hover:text-zinc-900"
                      title="Copy Report ID"
                    >
                      {copiedId === repId ? (
                        <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Col 2: Type & Period */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-[13px] font-medium text-zinc-900">
                      {rep.reportType}
                    </div>
                    <div className="text-[11px] text-zinc-400">Report Type</div>
                  </div>
                  <div>
                    <div className="text-[12px] font-medium text-zinc-800">
                      {rep.periodIdentifier}
                    </div>
                    <div className="text-[11px] text-zinc-400">Period / Range</div>
                  </div>
                </div>

                {/* Col 3: Timestamp */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-between">
                  <div>
                    <div className="text-[12px] font-medium text-zinc-900">
                      {timeFormatted}
                    </div>
                    <div className="text-[11px] text-zinc-400">Generated Time</div>
                  </div>
                  <div>
                    <div className="text-[12px] text-zinc-600 truncate">
                      {rep.ctoComments || "No remarks yet"}
                    </div>
                    <div className="text-[11px] text-zinc-400">Review Notes</div>
                  </div>
                </div>

                {/* Col 4: Status & Action */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[12px] font-medium text-zinc-900">Operations Hub</div>
                      <div className="text-[11px] text-zinc-400">Report Log</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedReport(rep);
                        setCtoComments(rep.ctoComments || "");
                        setMsg(null);
                      }}
                      className="w-6 h-6 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-zinc-900 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-medium border ${
                        rep.status === "APPROVED"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                          : rep.status === "CHANGES_REQUESTED"
                          ? "bg-rose-50 text-rose-700 border-rose-200/60"
                          : "bg-amber-50 text-amber-800 border-amber-200/60"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          rep.status === "APPROVED"
                            ? "bg-emerald-500"
                            : rep.status === "CHANGES_REQUESTED"
                            ? "bg-rose-500"
                            : "bg-amber-500"
                        }`}
                      />
                      <span>
                        {rep.status === "APPROVED"
                          ? "Approved"
                          : rep.status === "CHANGES_REQUESTED"
                          ? "Changes Req"
                          : "In Review"}
                      </span>
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedReport(rep);
                        setCtoComments(rep.ctoComments || "");
                        setMsg(null);
                      }}
                      className="px-3.5 py-1 bg-[#111111] hover:bg-zinc-800 text-white rounded-full text-[11px] font-medium transition-all cursor-pointer"
                    >
                      Review
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DETAIL & APPROVAL MODAL */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-zinc-200/90 max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80">
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-zinc-900">
                  Report Details &amp; Review
                </h3>
                <p className="text-[11px] text-zinc-400 font-mono">
                  ID: {selectedReport.reportId || selectedReport.id || selectedReport._id}
                </p>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-lg hover:bg-zinc-200/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
              {msg && (
                <div
                  className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 ${
                    msg.isError
                      ? "bg-rose-50 text-rose-700 border border-rose-200"
                      : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  }`}
                >
                  {msg.isError ? (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  )}
                  <span>{msg.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 border border-zinc-200/90 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70">
                <div className="p-3.5 space-y-0.5">
                  <div className="font-semibold text-zinc-900 text-[13px]">
                    {selectedReport.employeeName}
                  </div>
                  <div className="text-[11px] text-zinc-500">{selectedReport.employeeEmail}</div>
                  <div className="text-[11px] text-zinc-400 pt-1">Employee Info</div>
                </div>
                <div className="p-3.5 space-y-0.5">
                  <div className="font-semibold text-zinc-900 text-[13px]">
                    {selectedReport.reportType} · {selectedReport.periodIdentifier}
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {new Date(selectedReport.time || selectedReport.createdAt).toLocaleString("en-US", {
                      timeZone: "Asia/Colombo",
                    })}
                  </div>
                  <div className="text-[11px] text-zinc-400 pt-1">Report Metadata</div>
                </div>
              </div>

              {selectedReport.userInputs && Object.keys(selectedReport.userInputs).length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold text-zinc-800">
                    Report Form Inputs
                  </h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {Object.entries(selectedReport.userInputs).map(([k, v]: [string, any]) => {
                      if (!v) return null;
                      return (
                        <div key={k} className="p-3.5 bg-[#f8f8f7] border border-zinc-200/80 rounded-lg text-xs">
                          <span className="font-medium text-zinc-500 block mb-1">{k}</span>
                          <span className="text-zinc-900 whitespace-pre-line">
                            {typeof v === "object" ? JSON.stringify(v, null, 2) : String(v)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2.5 pt-3 border-t border-zinc-200/80">
                <h4 className="text-xs font-semibold text-zinc-800">
                  Admin / CTO Review &amp; Feedback
                </h4>
                <textarea
                  rows={3}
                  value={ctoComments}
                  onChange={(e) => setCtoComments(e.target.value)}
                  placeholder="Enter supervisor remarks or feedback for this report..."
                  className="w-full p-3.5 bg-[#f8f8f7] border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:border-zinc-900"
                />

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus("CHANGES_REQUESTED")}
                    disabled={updating}
                    className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Request Changes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus("APPROVED")}
                    disabled={updating}
                    className="px-5 py-2 bg-[#111111] hover:bg-zinc-800 text-white rounded-full text-xs font-medium transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve Report</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
