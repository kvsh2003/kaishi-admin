"use client";

import React, { useMemo, useState } from "react";
import { BarChart3, CheckCircle2, GitCommitHorizontal, Clock } from "lucide-react";

interface EmployeeProgressChartsProps {
  attendanceLogs: any[];
  workLogs: any[];
  commitLogs: any[];
  tasks: any[];
}

function toColomboDateStr(val: any): string {
  if (!val) return "";
  if (typeof val === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val.trim())) {
    return val.trim();
  }
  const d = new Date(val);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
}

function getAttendanceBreakdownHours(rec: any) {
  let netMs = 0;
  if (rec.checkInTime && rec.checkOutTime) {
    const grossMs = new Date(rec.checkOutTime).getTime() - new Date(rec.checkInTime).getTime();
    let breakMs = 0;
    if (Array.isArray(rec.breaks)) {
      rec.breaks.forEach((b: any) => {
        if (b.startTime && b.endTime) {
          breakMs += new Date(b.endTime).getTime() - new Date(b.startTime).getTime();
        }
      });
    }
    netMs = Math.max(0, grossMs - breakMs);
  }
  const netMinutes = Math.round(netMs / 60000);
  const selfStudyMinutes = Number(rec.approvedSelfStudyMinutes || 0);
  const totalMinutes = netMinutes + selfStudyMinutes;
  return {
    netHours: Number((netMinutes / 60).toFixed(2)),
    selfStudyHours: Number((selfStudyMinutes / 60).toFixed(2)),
    totalHours: Number((totalMinutes / 60).toFixed(2)),
  };
}

export default function EmployeeProgressCharts({
  attendanceLogs,
  workLogs,
  commitLogs,
  tasks,
}: EmployeeProgressChartsProps) {
  const [hoveredHourIdx, setHoveredHourIdx] = useState<number | null>(null);
  const [hoveredActivityIdx, setHoveredActivityIdx] = useState<number | null>(null);

  // 1. Daily Credited Hours (accurate per-date aggregation, chronological)
  const dailyHoursSeries = useMemo(() => {
    const byDate = new Map<
      string,
      { date: string; netHours: number; selfStudyHours: number; totalHours: number }
    >();

    attendanceLogs.forEach((rec) => {
      const dateKey = toColomboDateStr(rec.workDate || rec.checkInTime || rec.createdAt);
      if (!dateKey) return;
      const { netHours, selfStudyHours, totalHours } = getAttendanceBreakdownHours(rec);
      const existing = byDate.get(dateKey);
      if (existing) {
        existing.netHours = Number((existing.netHours + netHours).toFixed(2));
        existing.selfStudyHours = Number((existing.selfStudyHours + selfStudyHours).toFixed(2));
        existing.totalHours = Number((existing.totalHours + totalHours).toFixed(2));
      } else {
        byDate.set(dateKey, { date: dateKey, netHours, selfStudyHours, totalHours });
      }
    });

    const sorted = Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
    return sorted.slice(-14);
  }, [attendanceLogs]);

  const hoursStats = useMemo(() => {
    if (dailyHoursSeries.length === 0) {
      return { avg: "0.0", peak: "0.0", maxScale: 10 };
    }
    const sum = dailyHoursSeries.reduce((acc, d) => acc + d.totalHours, 0);
    const maxVal = Math.max(...dailyHoursSeries.map((d) => d.totalHours), 0);
    return {
      avg: (sum / dailyHoursSeries.length).toFixed(1),
      peak: maxVal.toFixed(1),
      maxScale: Math.max(8, Math.ceil(maxVal)),
    };
  }, [dailyHoursSeries]);

  // 2. Task Completion Breakdown (exact counts from TaskItem)
  const taskBreakdown = useMemo(() => {
    let done = 0;
    let doing = 0;
    let todo = 0;
    let blocked = 0;

    tasks.forEach((t) => {
      const st = String(t.status || "To Do");
      if (st === "Done" || st === "Completed") done++;
      else if (st === "Doing" || st === "In Progress") doing++;
      else if (st === "Blocked") blocked++;
      else todo++;
    });

    const total = tasks.length;
    const completionPct = total > 0 ? Math.round((done / total) * 100) : 0;

    const segments = [
      { label: "Done", count: done, color: "#10b981", dotClass: "bg-emerald-500" },
      { label: "Doing", count: doing, color: "#a855f7", dotClass: "bg-purple-500" },
      { label: "To Do", count: todo, color: "#f59e0b", dotClass: "bg-amber-500" },
      { label: "Blocked", count: blocked, color: "#f43f5e", dotClass: "bg-rose-500" },
    ];

    return { total, completionPct, segments };
  }, [tasks]);

  // 3. Daily Output Velocity: Work Logs vs Git Commits (exact per-date counts)
  const activitySeries = useMemo(() => {
    const map = new Map<string, { date: string; logs: number; commits: number }>();

    workLogs.forEach((w) => {
      const dateKey = toColomboDateStr(w.workDate || w.date || w.createdAt);
      if (!dateKey) return;
      const cur = map.get(dateKey) || { date: dateKey, logs: 0, commits: 0 };
      cur.logs += 1;
      map.set(dateKey, cur);
    });

    commitLogs.forEach((c) => {
      const dateKey = toColomboDateStr(c.commitDate || c.date || c.createdAt);
      if (!dateKey) return;
      const cur = map.get(dateKey) || { date: dateKey, logs: 0, commits: 0 };
      cur.commits += 1;
      map.set(dateKey, cur);
    });

    const sorted = Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
    return sorted.slice(-10);
  }, [workLogs, commitLogs]);

  const maxActivityCount = useMemo(() => {
    if (activitySeries.length === 0) return 4;
    return Math.max(
      4,
      ...activitySeries.map((d) => Math.max(d.logs, d.commits))
    );
  }, [activitySeries]);

  const activeHourPoint =
    hoveredHourIdx !== null ? dailyHoursSeries[hoveredHourIdx] : null;
  const activeActivityPoint =
    hoveredActivityIdx !== null ? activitySeries[hoveredActivityIdx] : null;

  // SVG Donut math (radius 44, circumference ~276.46)
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Chart 1: Daily Credited Hours */}
      <div className="lg:col-span-5 bg-white border border-zinc-200/90 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-zinc-500" />
              <h3 className="text-xs sm:text-sm font-semibold text-zinc-900">
                Daily Work Hours
              </h3>
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              {activeHourPoint
                ? `${activeHourPoint.date}: ${activeHourPoint.totalHours}h (${activeHourPoint.netHours}h work + ${activeHourPoint.selfStudyHours}h study)`
                : `Last ${dailyHoursSeries.length} logged days · Avg ${hoursStats.avg}h/day`}
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#f4f4f2] border border-zinc-200/80 text-[10px] font-semibold text-zinc-700 whitespace-nowrap">
            Peak {hoursStats.peak}h
          </span>
        </div>

        {dailyHoursSeries.length === 0 ? (
          <div className="h-44 flex items-center justify-center text-xs text-zinc-400 border border-dashed border-zinc-200 rounded-lg">
            No attendance hours logged in this period.
          </div>
        ) : (
          <div className="h-44 flex items-end gap-1.5 pt-4 pb-1 border-b border-zinc-100">
            {dailyHoursSeries.map((d, i) => {
              const heightPct = Math.min(100, Math.round((d.totalHours / hoursStats.maxScale) * 100));
              const isHovered = hoveredHourIdx === i;
              return (
                <div
                  key={d.date}
                  onMouseEnter={() => setHoveredHourIdx(i)}
                  onMouseLeave={() => setHoveredHourIdx(null)}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-1 group cursor-pointer min-w-0"
                >
                  <span
                    className={`text-[9px] font-semibold transition-opacity ${
                      isHovered ? "opacity-100 text-zinc-900" : "opacity-0 group-hover:opacity-100 text-zinc-500"
                    }`}
                  >
                    {d.totalHours}h
                  </span>
                  <div className="w-full max-w-[22px] flex-1 flex items-end">
                    <div
                      style={{ height: `${Math.max(heightPct, d.totalHours > 0 ? 6 : 2)}%` }}
                      className={`w-full rounded-t-md transition-all ${
                        isHovered
                          ? "bg-[#0090ff]"
                          : d.totalHours >= 8
                          ? "bg-[#111111]"
                          : "bg-zinc-400"
                      }`}
                    />
                  </div>
                  <span className="text-[9px] text-zinc-400 truncate max-w-full">
                    {d.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Chart 2: Task Completion Accuracy */}
      <div className="lg:col-span-3 bg-white border border-zinc-200/90 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-zinc-500" />
              <h3 className="text-xs sm:text-sm font-semibold text-zinc-900">
                Task Progress
              </h3>
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              {taskBreakdown.total} total sub-tasks
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/70 text-[10px] font-semibold text-emerald-700 whitespace-nowrap">
            {taskBreakdown.completionPct}% Done
          </span>
        </div>

        <div className="flex items-center justify-center py-1">
          <div className="relative w-28 h-28 flex items-center justify-center">
            <svg viewBox="0 0 108 108" className="w-full h-full -rotate-90">
              <circle
                cx="54"
                cy="54"
                r={radius}
                fill="none"
                stroke="#f4f4f2"
                strokeWidth="12"
              />
              {taskBreakdown.total > 0 &&
                taskBreakdown.segments.map((seg) => {
                  if (seg.count === 0) return null;
                  const segLength = (seg.count / taskBreakdown.total) * circumference;
                  const dashArray = `${segLength} ${circumference - segLength}`;
                  const dashOffset = -cumulativeOffset;
                  cumulativeOffset += segLength;
                  return (
                    <circle
                      key={seg.label}
                      cx="54"
                      cy="54"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="12"
                      strokeDasharray={dashArray}
                      strokeDashoffset={dashOffset}
                      strokeLinecap="butt"
                    />
                  );
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-lg font-bold text-zinc-900 leading-none">
                {taskBreakdown.completionPct}%
              </span>
              <span className="text-[10px] text-zinc-400 mt-0.5">Complete</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-1 border-t border-zinc-100">
          {taskBreakdown.segments.map((seg) => (
            <div key={seg.label} className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 text-zinc-600">
                <span className={`w-2 h-2 rounded-full ${seg.dotClass}`} />
                <span>{seg.label}</span>
              </span>
              <span className="font-semibold text-zinc-900">{seg.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Chart 3: Work Logs & Git Commits Output */}
      <div className="lg:col-span-4 bg-white border border-zinc-200/90 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5 text-zinc-500" />
              <h3 className="text-xs sm:text-sm font-semibold text-zinc-900">
                Work Logs &amp; Commits
              </h3>
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              {activeActivityPoint
                ? `${activeActivityPoint.date}: ${activeActivityPoint.logs} logs · ${activeActivityPoint.commits} commits`
                : `${workLogs.length} logs · ${commitLogs.length} commits in period`}
            </p>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-zinc-500 shrink-0">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-xs bg-[#111111]" />
              Logs
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-xs bg-[#0090ff]" />
              Commits
            </span>
          </div>
        </div>

        {activitySeries.length === 0 ? (
          <div className="h-44 flex flex-col items-center justify-center text-xs text-zinc-400 border border-dashed border-zinc-200 rounded-lg gap-1">
            <GitCommitHorizontal className="w-4 h-4 text-zinc-300" />
            <span>No work logs or commits recorded in this period.</span>
          </div>
        ) : (
          <div className="h-44 flex items-end gap-2 pt-4 pb-1 border-b border-zinc-100">
            {activitySeries.map((d, i) => {
              const logPct = Math.round((d.logs / maxActivityCount) * 100);
              const commitPct = Math.round((d.commits / maxActivityCount) * 100);
              const isHovered = hoveredActivityIdx === i;
              return (
                <div
                  key={d.date}
                  onMouseEnter={() => setHoveredActivityIdx(i)}
                  onMouseLeave={() => setHoveredActivityIdx(null)}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-1 cursor-pointer min-w-0"
                >
                  <span
                    className={`text-[9px] font-semibold transition-opacity whitespace-nowrap ${
                      isHovered ? "opacity-100 text-zinc-900" : "opacity-0"
                    }`}
                  >
                    {d.logs}/{d.commits}
                  </span>
                  <div className="w-full flex-1 flex items-end justify-center gap-0.5">
                    <div
                      style={{ height: `${d.logs > 0 ? Math.max(logPct, 8) : 2}%` }}
                      className={`w-2.5 rounded-t-sm transition-all ${
                        isHovered ? "bg-zinc-700" : "bg-[#111111]"
                      }`}
                    />
                    <div
                      style={{ height: `${d.commits > 0 ? Math.max(commitPct, 8) : 2}%` }}
                      className={`w-2.5 rounded-t-sm transition-all ${
                        isHovered ? "bg-sky-400" : "bg-[#0090ff]"
                      }`}
                    />
                  </div>
                  <span className="text-[9px] text-zinc-400 truncate max-w-full">
                    {d.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

