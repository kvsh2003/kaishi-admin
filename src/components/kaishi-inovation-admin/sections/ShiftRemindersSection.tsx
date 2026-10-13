"use client";

import React, { useEffect, useState } from "react";
import {
  Bell,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Send,
  UserCheck,
  Calendar,
  Layers,
  Sparkles,
  ShieldCheck,
  Mail,
  Loader2,
  Sun,
} from "lucide-react";

export default function ShiftRemindersSection() {
  const [loading, setLoading] = useState(false);
  const [sendingReminder, setSendingReminder] = useState<string | null>(null);
  const [sendingIndividual, setSendingIndividual] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(null);

  const [devStatusList, setDevStatusList] = useState<any[]>([]);
  const [todayDate, setTodayDate] = useState<string>("");
  const [isWeekday, setIsWeekday] = useState<boolean>(true);
  const [shiftSchedule, setShiftSchedule] = useState<any>({
    morningReminder: "09:00 AM (Work starts 10:00 AM)",
    eveningReminder: "04:00 PM (Work ends 05:00 PM)",
    checkInWindow: "10:00 AM - 12:00 PM",
    operatingDays: "Weekdays Only (Monday to Friday)",
  });

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reminders?action=checkStatus");
      const data = await res.json();
      if (data.success) {
        setDevStatusList(data.devStatusList || []);
        setTodayDate(data.todayDate || "");
        if (typeof data.isWeekday === "boolean") setIsWeekday(data.isWeekday);
        if (data.shiftSchedule) setShiftSchedule(data.shiftSchedule);
      }
    } catch (err) {
      console.error("Error fetching shift status:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleSendGroupReminder = async (type: "MORNING_9AM" | "EVENING_4PM") => {
    setSendingReminder(type);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, overrideWeekend: true }),
      });
      const data = await res.json();

      if (data.success) {
        setStatusMessage({
          text: `Success: Sent ${type === "MORNING_9AM" ? "9:00 AM Morning" : "4:00 PM Evening"} shift reminder to ${data.successCount} employee(s).`,
        });
      } else {
        setStatusMessage({
          text: data.message || "Failed to dispatch reminder emails.",
          isError: true,
        });
      }
    } catch (err: any) {
      setStatusMessage({ text: err.message || "An error occurred.", isError: true });
    } finally {
      setSendingReminder(null);
    }
  };

  const handleSendIndividualReminder = async (empId: string, empName: string, type: "MORNING_9AM" | "EVENING_4PM") => {
    const targetKey = `${empId}_${type}`;
    setSendingIndividual(targetKey);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, employeeId: empId, overrideWeekend: true }),
      });
      const data = await res.json();

      if (data.success) {
        setStatusMessage({
          text: `Direct ${type === "MORNING_9AM" ? "9:00 AM Morning (On-Time)" : "4:00 PM Evening (Off-Time)"} shift reminder email sent to ${empName}!`,
        });
      } else {
        setStatusMessage({
          text: data.message || `Failed to send email to ${empName}.`,
          isError: true,
        });
      }
    } catch (err: any) {
      setStatusMessage({ text: err.message || "An error occurred.", isError: true });
    } finally {
      setSendingIndividual(null);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-mono text-[10px] font-black uppercase rounded-xs tracking-wider">
              Shift Operations
            </span>
            <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-[10px] font-black uppercase rounded-xs tracking-wider">
              Weekdays Only (Mon – Fri)
            </span>
          </div>
          <h1 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2 mt-2">
            <Bell className="w-5 h-5 text-indigo-400" />
            <span>Shift Reminders & Development Team Live Checker</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Automated 9:00 AM & 4:00 PM shift reminders and real-time development attendance / log tracking hub.
          </p>
        </div>

        <button
          onClick={fetchStatus}
          disabled={loading}
          className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-mono text-xs font-bold uppercase tracking-wider rounded-xl flex items-center gap-2 border border-slate-700 transition-all cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-indigo-400" : ""}`} />
          <span>Refresh Work Status</span>
        </button>
      </div>

      {/* STATUS NOTIFICATION ALERT */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-xs font-mono transition-all ${
            statusMessage.isError
              ? "bg-rose-950/40 border-rose-800/80 text-rose-300"
              : "bg-emerald-950/40 border-emerald-800/80 text-emerald-300"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {statusMessage.isError ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            )}
            <span className="font-semibold">{statusMessage.text}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-slate-400 hover:text-white font-black text-sm"
          >
            ×
          </button>
        </div>
      )}

      {/* SHIFT REMINDERS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* CARD 1: MORNING 9:00 AM REMINDER */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative overflow-hidden shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-wider">Morning Shift Reminder</h3>
                <p className="text-[11px] text-slate-400 font-mono">Dispatched at 9:00 AM (Work starts 10:00 AM)</p>
              </div>
            </div>
            <span className="px-2.5 py-1 bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-mono font-bold rounded-md uppercase">
              9:00 AM
            </span>
          </div>

          <div className="p-3.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-300 space-y-1 font-sans">
            <div className="font-bold text-white flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              <span>Shift Window: 10:00 AM – 05:00 PM (Mon – Fri)</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Sends an automated morning email to development employees reminding them to prepare for their shift and sign attendance check-in between 10:00 AM – 12:00 PM.
            </p>
          </div>

          <button
            onClick={() => handleSendGroupReminder("MORNING_9AM")}
            disabled={sendingReminder === "MORNING_9AM"}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md disabled:opacity-50"
          >
            {sendingReminder === "MORNING_9AM" ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending 9:00 AM Reminders...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send 9:00 AM Morning Reminder Now</span>
              </>
            )}
          </button>
        </div>

        {/* CARD 2: EVENING 4:00 PM WRAP-UP */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative overflow-hidden shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-wider">Evening Shift Wrap-Up</h3>
                <p className="text-[11px] text-slate-400 font-mono">Dispatched at 4:00 PM (Work ends 5:00 PM)</p>
              </div>
            </div>
            <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-mono font-bold rounded-md uppercase">
              4:00 PM
            </span>
          </div>

          <div className="p-3.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-300 space-y-1 font-sans">
            <div className="font-bold text-white flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <span>Off-Time Wrap-Up: 04:00 PM – 05:00 PM</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Reminds employees to log daily work commits, record work logs, finish assigned sub-tasks, and complete check-out attendance before 5:00 PM.
            </p>
          </div>

          <button
            onClick={() => handleSendGroupReminder("EVENING_4PM")}
            disabled={sendingReminder === "EVENING_4PM"}
            className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white font-mono text-xs font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md disabled:opacity-50"
          >
            {sendingReminder === "EVENING_4PM" ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending 4:00 PM Reminders...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send 4:00 PM Evening Wrap-Up Reminder Now</span>
              </>
            )}
          </button>
        </div>

      </div>

      {/* DEVELOPMENT TEAM LIVE WORK STATUS CHECKER TABLE */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-5 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-950/40">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <span>Development Team Today's Work Status</span>
              </h2>
              <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[9px] font-mono font-bold rounded-xs uppercase">
                {todayDate || "TODAY"}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">
              Live inspection of developer attendance check-in, daily work log count, and git commits logged today.
            </p>
          </div>

          {!isWeekday && (
            <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-[10px] font-bold uppercase rounded-md">
              Weekend / Non-Working Day
            </span>
          )}
        </div>

        <div className="overflow-x-auto scrollbar-none">
          <table className="w-full text-left text-xs font-sans border-collapse">
            <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-4 whitespace-nowrap">Employee Name</th>
                <th className="p-4 whitespace-nowrap">Position / Dept</th>
                <th className="p-4 whitespace-nowrap">Attendance Check-In</th>
                <th className="p-4 whitespace-nowrap">Work Logs Today</th>
                <th className="p-4 whitespace-nowrap">Commits Today</th>
                <th className="p-4 whitespace-nowrap">Working Status</th>
                <th className="p-4 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 font-medium">
              {devStatusList.length > 0 ? (
                devStatusList.map((emp) => {
                  return (
                    <tr key={emp.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4 whitespace-nowrap">
                        <div className="font-bold text-white text-xs">{emp.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{emp.email}</div>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-1 bg-slate-800 border border-slate-700 text-slate-300 rounded-md text-[11px] font-mono whitespace-nowrap">
                          {emp.position || "Developer"}
                        </span>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        {emp.isCheckedIn ? (
                          <span className="text-emerald-400 font-mono font-bold flex items-center gap-1.5 whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>{emp.checkInTime ? new Date(emp.checkInTime).toLocaleTimeString("en-US", { timeZone: "Asia/Colombo", hour: "2-digit", minute: "2-digit" }) : "Checked-In"}</span>
                          </span>
                        ) : (
                          <span className="text-rose-400 font-mono font-bold flex items-center gap-1.5 whitespace-nowrap">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>Not Checked In</span>
                          </span>
                        )}
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <span className={`inline-block px-2.5 py-1 rounded-md font-mono text-[10px] font-bold whitespace-nowrap ${emp.workLogsCount > 0 ? "bg-purple-500/20 text-purple-300 border border-purple-500/30" : "bg-slate-800 text-slate-400"}`}>
                          {emp.workLogsCount} logs
                        </span>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <span className={`inline-block px-2.5 py-1 rounded-md font-mono text-[10px] font-bold whitespace-nowrap ${emp.commitsCount > 0 ? "bg-blue-500/20 text-blue-300 border border-blue-500/30" : "bg-slate-800 text-slate-400"}`}>
                          {emp.commitsCount} commits
                        </span>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        {emp.checkOutTime ? (
                          <span className="inline-block px-2.5 py-1 bg-slate-800 text-slate-400 border border-slate-700 rounded-md font-mono text-[10px] font-bold uppercase whitespace-nowrap">
                            Shift Completed / Off
                          </span>
                        ) : emp.isWorkingNow ? (
                          <span className="inline-block px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-md font-mono text-[10px] font-bold uppercase flex items-center gap-1.5 w-fit whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
                            <span>Active Now</span>
                          </span>
                        ) : (
                          <span className="inline-block px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-md font-mono text-[10px] font-bold uppercase whitespace-nowrap">
                            Pending Check-In
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          {/* ON-TIME (MORNING 9:00 AM) REMINDER */}
                          <button
                            onClick={() => handleSendIndividualReminder(emp.id, emp.name, "MORNING_9AM")}
                            disabled={sendingIndividual === `${emp.id}_MORNING_9AM`}
                            className="px-2.5 py-1.5 bg-blue-950/60 hover:bg-blue-900/80 text-blue-300 border border-blue-800/80 rounded-lg text-[10px] font-mono font-bold uppercase flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
                            title="Send Morning 9:00 AM On-Time Shift Reminder Email"
                          >
                            {sendingIndividual === `${emp.id}_MORNING_9AM` ? (
                              <Loader2 className="w-3 h-3 animate-spin text-blue-400 shrink-0" />
                            ) : (
                              <Sun className="w-3 h-3 text-blue-400 shrink-0" />
                            )}
                            <span>Remind On</span>
                          </button>

                          {/* OFF-TIME (EVENING 4:00 PM) REMINDER */}
                          <button
                            onClick={() => handleSendIndividualReminder(emp.id, emp.name, "EVENING_4PM")}
                            disabled={sendingIndividual === `${emp.id}_EVENING_4PM`}
                            className="px-2.5 py-1.5 bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 border border-amber-800/80 rounded-lg text-[10px] font-mono font-bold uppercase flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
                            title="Send Evening 4:00 PM Off-Time Wrap-Up Reminder Email"
                          >
                            {sendingIndividual === `${emp.id}_EVENING_4PM` ? (
                              <Loader2 className="w-3 h-3 animate-spin text-amber-400 shrink-0" />
                            ) : (
                              <Clock className="w-3 h-3 text-amber-400 shrink-0" />
                            )}
                            <span>Remind Off</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-mono text-xs">
                    No development team members registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
