"use client";

import React, { useEffect, useState } from "react";
import {
  Search,
  Calendar,
  RefreshCw,
  Loader2,
  ArrowUpDown,
  X,
  ChevronRight,
} from "lucide-react";

export default function LoginHistorySection() {
  const [historyLogs, setHistoryLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  const fetchLoginHistory = async () => {
    setLoading(true);
    try {
      let url = "/api/login-history?";
      if (searchTerm.trim()) url += `search=${encodeURIComponent(searchTerm.trim())}&`;
      if (dateFilter) url += `date=${encodeURIComponent(dateFilter)}&`;
      if (roleFilter !== "ALL") url += `role=${encodeURIComponent(roleFilter)}&`;

      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setHistoryLogs(data.history || []);
      }
    } catch (err) {
      console.error("Error fetching admin login history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoginHistory();
  }, [searchTerm, dateFilter, roleFilter]);

  const sortedLogs = [...historyLogs].sort((a, b) => {
    const timeA = new Date(a.loginAt).getTime();
    const timeB = new Date(b.loginAt).getTime();
    return sortOrder === "desc" ? timeB - timeA : timeA - timeB;
  });

  const uniqueEmployeesCount = new Set(sortedLogs.map((l) => l.employeeEmail)).size;

  const userCounts: Record<string, { name: string; email: string; count: number }> = {};
  sortedLogs.forEach((l) => {
    const key = l.employeeEmail || l.employeeId;
    if (!userCounts[key]) {
      userCounts[key] = { name: l.employeeName, email: l.employeeEmail, count: 0 };
    }
    userCounts[key].count += 1;
  });

  const mostFrequentUser = Object.values(userCounts).sort((a, b) => b.count - a.count)[0];

  const handleResetFilters = () => {
    setSearchTerm("");
    setDateFilter("");
    setRoleFilter("ALL");
    setSortOrder("desc");
  };

  return (
    <div className="space-y-5">
      {/* Sub-header tabs bar */}
      <div className="flex items-center justify-between border-b border-zinc-200/80">
        <div className="flex items-center gap-6">
          <span className="border-b-2 border-zinc-900 pb-2.5 text-xs font-semibold text-zinc-900">
            Summary
          </span>
          <span className="pb-2.5 text-xs font-medium text-zinc-400">
            Audit Trail
          </span>
        </div>

        <div className="pb-2">
          <button
            onClick={fetchLoginHistory}
            disabled={loading}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-[#111111] hover:bg-zinc-800 text-white rounded-full text-xs font-medium transition-all shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Logs</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-zinc-200/90 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70 bg-white">
        <div className="p-4">
          <div className="text-2xl font-semibold text-zinc-900">{sortedLogs.length}</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Total Recorded Logins</div>
        </div>

        <div className="p-4">
          <div className="text-2xl font-semibold text-zinc-900">{uniqueEmployeesCount}</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Active Employees Logged</div>
        </div>

        <div className="p-4">
          <div className="text-sm font-semibold text-zinc-900 truncate">
            {mostFrequentUser ? mostFrequentUser.name : "N/A"}
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">
            Top Login User ({mostFrequentUser ? `${mostFrequentUser.count} Logins` : "0"})
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs font-semibold text-zinc-900 truncate">
            {sortedLogs[0]
              ? new Date(sortedLogs[0].loginAt).toLocaleTimeString("en-US", {
                  timeZone: "Asia/Colombo",
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                }) +
                " · " +
                new Date(sortedLogs[0].loginAt).toLocaleDateString("en-US", {
                  timeZone: "Asia/Colombo",
                })
              : "--"}
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Latest Session (Colombo)</div>
        </div>
      </div>

      {/* Filter Control Toolbar */}
      <div className="bg-[#f8f8f7] border border-zinc-200/80 p-3.5 rounded-xl space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-zinc-900"
            />
          </div>

          <div className="relative">
            <Calendar className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-zinc-900"
            />
          </div>

          <div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900"
            >
              <option value="ALL">All Roles</option>
              {Array.from(
                new Set([
                  "Software Engineer",
                  "UI/UX Designer",
                  "HR & Admin Specialist",
                  "Full Stack Developer",
                  "Mobile Developer",
                  "Business Analyst",
                  ...historyLogs.map((l: any) => l.role).filter(Boolean),
                ])
              ).map((roleName) => (
                <option key={roleName} value={roleName}>
                  {roleName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
              className="flex-1 px-3 py-2 bg-white hover:bg-zinc-100 border border-zinc-200 rounded-lg text-xs font-medium text-zinc-700 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
              <span>{sortOrder === "desc" ? "Newest First" : "Oldest First"}</span>
            </button>
            {(searchTerm || dateFilter || roleFilter !== "ALL") && (
              <button
                onClick={handleResetFilters}
                className="p-2 text-zinc-400 hover:text-rose-600 bg-white border border-zinc-200 rounded-lg cursor-pointer"
                title="Reset Filters"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Group Title */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-900">
          Employee Login Audit Logs{" "}
          <span className="text-zinc-400 font-normal ml-1">{sortedLogs.length}</span>
        </h2>
      </div>

      {/* Login History Schedule Rows */}
      {loading ? (
        <div className="p-12 text-center text-zinc-400 text-xs bg-white border border-zinc-200/90 rounded-xl flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-zinc-600" />
          <span>Fetching login history records...</span>
        </div>
      ) : sortedLogs.length === 0 ? (
        <div className="p-12 text-center text-zinc-400 text-xs bg-[#f8f8f7] border border-zinc-200/80 rounded-xl">
          No login history records match your search or date filter.
        </div>
      ) : (
        <div className="space-y-2">
          {sortedLogs.map((log: any, idx: number) => {
            const empTotal = userCounts[log.employeeEmail || log.employeeId]?.count || 1;
            const timeFormatted = log.loginAt
              ? new Date(log.loginAt).toLocaleTimeString("en-US", {
                  timeZone: "Asia/Colombo",
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                })
              : "--";
            const dateFormatted = log.loginAt
              ? new Date(log.loginAt).toLocaleDateString("en-US", {
                  timeZone: "Asia/Colombo",
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "--";

            return (
              <div
                key={log.id || log._id || idx}
                className="bg-white border border-zinc-200/90 rounded-lg hover:border-zinc-300 transition-all grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70"
              >
                <div className="sm:col-span-4 p-3.5 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-[#f4f4f2] border border-zinc-200/80 flex items-center justify-center text-xs font-semibold text-zinc-700 shrink-0">
                    {log.employeeName ? log.employeeName.charAt(0).toUpperCase() : "E"}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-zinc-900 truncate">
                      {log.employeeName || "Employee"}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">{log.employeeEmail}</div>
                  </div>
                </div>

                <div className="sm:col-span-3 p-3.5 flex flex-col justify-center">
                  <div className="text-[13px] font-medium text-zinc-900">
                    {log.position || log.role || "Team Member"}
                  </div>
                  <div className="text-[11px] text-zinc-400">Position</div>
                </div>

                <div className="sm:col-span-3 p-3.5 grid grid-cols-2 gap-2 items-center">
                  <div>
                    <div className="text-[13px] font-medium text-zinc-900">{timeFormatted}</div>
                    <div className="text-[11px] text-zinc-400">{dateFormatted}</div>
                  </div>
                  <div>
                    <div className="text-[13px] font-medium text-zinc-900">{empTotal}</div>
                    <div className="text-[11px] text-zinc-400">Total Logins</div>
                  </div>
                </div>

                <div className="sm:col-span-2 p-3.5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Approved</span>
                  </span>
                  <span className="w-6 h-6 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
