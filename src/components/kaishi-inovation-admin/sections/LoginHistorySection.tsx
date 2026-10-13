"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  Search,
  Calendar,
  Filter,
  RefreshCw,
  User,
  Clock,
  Loader2,
  CheckCircle2,
  Users,
  Sparkles,
  ArrowUpDown,
  X,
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

  // Derived filtered & sorted list
  const sortedLogs = [...historyLogs].sort((a, b) => {
    const timeA = new Date(a.loginAt).getTime();
    const timeB = new Date(b.loginAt).getTime();
    return sortOrder === "desc" ? timeB - timeA : timeA - timeB;
  });

  // Unique employees count
  const uniqueEmployeesCount = new Set(sortedLogs.map((l) => l.employeeEmail)).size;

  // Calculate user with highest logins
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
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-extrabold text-xs uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Admin Audit Trail & System Security</span>
          </div>
          <h2 className="text-2xl font-black uppercase text-white tracking-tight mt-1">
            Employee Login History ({sortedLogs.length} Records)
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-medium max-w-2xl">
            Real-time database tracking of every employee portal login event. Shows full user credentials, employee names, emails, roles, and Sri Lankan timestamps.
          </p>
        </div>

        <button
          onClick={fetchLoginHistory}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer self-start md:self-auto disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Audit Logs</span>
        </button>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-2xs space-y-1">
          <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Total Recorded Logins</div>
          <div className="text-3xl font-black font-mono text-slate-900">{sortedLogs.length}</div>
          <div className="text-xs text-slate-500 font-medium">Logged in database</div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-2xs space-y-1">
          <div className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-wider">Active Employees Logged</div>
          <div className="text-3xl font-black font-mono text-emerald-700">{uniqueEmployeesCount}</div>
          <div className="text-xs text-slate-500 font-medium">Distinct employee accounts</div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-2xs space-y-1">
          <div className="text-[10px] font-extrabold text-blue-600 uppercase tracking-wider">Top Login User</div>
          <div className="text-sm font-bold text-slate-900 truncate">
            {mostFrequentUser ? mostFrequentUser.name : "N/A"}
          </div>
          <div className="text-xs font-mono font-bold text-blue-700">
            {mostFrequentUser ? `${mostFrequentUser.count} Logins` : "0 Logins"}
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-2xs space-y-1">
          <div className="text-[10px] font-extrabold text-purple-600 uppercase tracking-wider">Latest Session Time</div>
          <div className="text-xs font-mono font-bold text-purple-950 truncate">
            {sortedLogs[0]
              ? new Date(sortedLogs[0].loginAt).toLocaleTimeString("en-US", {
                  timeZone: "Asia/Colombo",
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                }) +
                " " +
                new Date(sortedLogs[0].loginAt).toLocaleDateString("en-US", {
                  timeZone: "Asia/Colombo",
                })
              : "--"}
          </div>
          <div className="text-[11px] text-slate-500 font-medium">Sri Lanka Local Time</div>
        </div>
      </div>

      {/* Filter Control Toolbar */}
      <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Filter className="w-4 h-4 text-emerald-600" />
            <span>Search & Filter Login History</span>
          </h3>
          {(searchTerm || dateFilter || roleFilter !== "ALL") && (
            <button
              onClick={handleResetFilters}
              className="text-xs font-bold text-rose-600 hover:text-rose-800 flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search by Name or Email */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by Employee Name or Email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          {/* Date Picker Filter */}
          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          {/* Role Filter */}
          <div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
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

          {/* Sort Order Toggle */}
          <div>
            <button
              onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
              className="w-full px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-600" />
              <span>Sort: {sortOrder === "desc" ? "Newest First" : "Oldest First"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Login History Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-2xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 font-mono text-xs bg-slate-50 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            <span>Fetching login history records from database...</span>
          </div>
        ) : sortedLogs.length === 0 ? (
          <div className="p-12 text-center text-slate-400 font-mono text-xs bg-slate-50 border border-dashed border-slate-200 m-6 rounded-2xl">
            No login history records match your search or date filter.
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="bg-slate-100/90 text-slate-500 font-extrabold uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-3.5 whitespace-nowrap">#</th>
                  <th className="p-3.5 whitespace-nowrap">Employee Name & Email</th>
                  <th className="p-3.5 whitespace-nowrap">Position</th>
                  <th className="p-3.5 whitespace-nowrap">Login Time (Sri Lanka Time)</th>
                  <th className="p-3.5 whitespace-nowrap">User Total Logins</th>
                  <th className="p-3.5 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {sortedLogs.map((log: any, idx: number) => {
                  const empTotal = userCounts[log.employeeEmail || log.employeeId]?.count || 1;
                  const dateFormatted = log.loginAt
                    ? new Date(log.loginAt).toLocaleTimeString("en-US", {
                        timeZone: "Asia/Colombo",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true,
                      }) +
                      " - " +
                      new Date(log.loginAt).toLocaleDateString("en-US", {
                        timeZone: "Asia/Colombo",
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })
                    : "--";

                  return (
                    <tr key={log.id || log._id || idx} className="hover:bg-slate-50/90 transition-colors">
                      <td className="p-3.5 font-mono text-slate-400 text-[11px]">{idx + 1}</td>
                      <td className="p-3.5">
                        <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{log.employeeName || "Employee"}</span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 pl-5">{log.employeeEmail}</div>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-0.5 bg-slate-100 text-slate-800 border border-slate-200 rounded-md text-[10px] font-extrabold uppercase inline-block">
                          {log.position || log.role || "N/A"}
                        </span>
                      </td>
                      <td className="p-3.5 font-mono text-slate-900 font-bold">
                        {dateFormatted}
                      </td>
                      <td className="p-3.5 font-mono font-bold">
                        <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-[11px]">
                          {empTotal} Total Login(s)
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-900 rounded-full text-[10px] font-extrabold uppercase inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Authenticated</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
