"use client";

import React, { useEffect, useState } from "react";
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Send,
  Calendar,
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
    <div className="space-y-5">
      {/* Sub-header tabs bar */}
      <div className="flex items-center justify-between border-b border-zinc-200/80">
        <div className="flex items-center gap-6">
          <span className="border-b-2 border-zinc-900 pb-2.5 text-xs font-semibold text-zinc-900">
            Summary
          </span>
          <span className="pb-2.5 text-xs font-medium text-zinc-400">
            Shift Schedule ({shiftSchedule.operatingDays})
          </span>
        </div>

        <div className="pb-2">
          <button
            onClick={fetchStatus}
            disabled={loading}
            className="px-4 py-1.5 bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium rounded-full flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Work Status</span>
          </button>
        </div>
      </div>

      {/* STATUS NOTIFICATION ALERT */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs transition-all ${
            statusMessage.isError
              ? "bg-rose-50 border-rose-200 text-rose-700"
              : "bg-emerald-50 border-emerald-200 text-emerald-700"
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.isError ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            )}
            <span className="font-medium">{statusMessage.text}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-zinc-400 hover:text-zinc-900 font-semibold text-sm"
          >
            ×
          </button>
        </div>
      )}

      {/* SHIFT REMINDERS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* CARD 1: MORNING 9:00 AM REMINDER */}
        <div className="bg-white border border-zinc-200/90 p-5 rounded-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#f4f4f2] border border-zinc-200/80 text-zinc-800 rounded-lg flex items-center justify-center">
                <Sun className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-900">Morning Shift Reminder</h3>
                <p className="text-[11px] text-zinc-400">Dispatched at 9:00 AM (Work starts 10:00 AM)</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200/60 text-[11px] font-medium rounded-md inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
              <span>9:00 AM</span>
            </span>
          </div>

          <div className="p-3.5 bg-[#f8f8f7] border border-zinc-200/80 rounded-lg text-xs text-zinc-600 space-y-1">
            <div className="font-medium text-zinc-900 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-zinc-500" />
              <span>Shift Window: 10:00 AM – 05:00 PM (Mon – Fri)</span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Sends an automated morning email to development employees reminding them to prepare for their shift and sign attendance check-in between 10:00 AM – 12:00 PM.
            </p>
          </div>

          <button
            onClick={() => handleSendGroupReminder("MORNING_9AM")}
            disabled={sendingReminder === "MORNING_9AM"}
            className="w-full py-2.5 bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium rounded-full flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs disabled:opacity-50"
          >
            {sendingReminder === "MORNING_9AM" ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Sending 9:00 AM Reminders...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Send 9:00 AM Morning Reminder Now</span>
              </>
            )}
          </button>
        </div>

        {/* CARD 2: EVENING 4:00 PM WRAP-UP */}
        <div className="bg-white border border-zinc-200/90 p-5 rounded-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#f4f4f2] border border-zinc-200/80 text-zinc-800 rounded-lg flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-900">Evening Shift Wrap-Up</h3>
                <p className="text-[11px] text-zinc-400">Dispatched at 4:00 PM (Work ends 5:00 PM)</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200/60 text-[11px] font-medium rounded-md inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              <span>4:00 PM</span>
            </span>
          </div>

          <div className="p-3.5 bg-[#f8f8f7] border border-zinc-200/80 rounded-lg text-xs text-zinc-600 space-y-1">
            <div className="font-medium text-zinc-900 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-zinc-500" />
              <span>Off-Time Wrap-Up: 04:00 PM – 05:00 PM</span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Reminds employees to log daily work commits, record work logs, finish assigned sub-tasks, and complete check-out attendance before 5:00 PM.
            </p>
          </div>

          <button
            onClick={() => handleSendGroupReminder("EVENING_4PM")}
            disabled={sendingReminder === "EVENING_4PM"}
            className="w-full py-2.5 bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium rounded-full flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs disabled:opacity-50"
          >
            {sendingReminder === "EVENING_4PM" ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Sending 4:00 PM Reminders...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Send 4:00 PM Evening Wrap-Up Reminder Now</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* DEVELOPMENT TEAM LIVE WORK STATUS CHECKER */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-zinc-900">
              Development Team Today&apos;s Work Status{" "}
              <span className="text-zinc-400 font-normal ml-1">{devStatusList.length}</span>
            </h2>
            <span className="px-2 py-0.5 bg-[#f4f4f2] text-zinc-600 border border-zinc-200/80 text-[10px] font-medium rounded-md">
              {todayDate || "TODAY"}
            </span>
          </div>

          {!isWeekday && (
            <span className="px-2.5 py-0.5 bg-amber-50 border border-amber-200/60 text-amber-800 text-[11px] font-medium rounded-md">
              Weekend / Non-Working Day
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          {devStatusList.length > 0 ? (
            devStatusList.map((emp) => (
              <div
                key={emp.id}
                className="bg-white border border-zinc-200/90 rounded-lg hover:border-zinc-300 transition-all grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-200/70"
              >
                {/* Col 1: Employee */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-between">
                  <div>
                    <div className="font-semibold text-zinc-900 text-[13px]">{emp.name}</div>
                    <div className="text-[11px] text-zinc-400 truncate">{emp.email}</div>
                  </div>
                  <div className="text-[11px] font-medium text-zinc-700 pt-1.5">
                    {emp.position || "Developer"}
                  </div>
                </div>

                {/* Col 2: Check-In */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-center">
                  {emp.isCheckedIn ? (
                    <div className="text-[13px] font-medium text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {emp.checkInTime
                          ? new Date(emp.checkInTime).toLocaleTimeString("en-US", {
                              timeZone: "Asia/Colombo",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "Checked-In"}
                      </span>
                    </div>
                  ) : (
                    <div className="text-[13px] font-medium text-rose-600 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Not Checked In</span>
                    </div>
                  )}
                  <div className="text-[11px] text-zinc-400 mt-0.5">Attendance Check-In</div>
                </div>

                {/* Col 3: Logs & Commits */}
                <div className="md:col-span-3 p-3.5 grid grid-cols-2 gap-2 items-center">
                  <div>
                    <div className="text-[13px] font-medium text-zinc-900">
                      {emp.workLogsCount}
                    </div>
                    <div className="text-[11px] text-zinc-400">Work Logs Today</div>
                  </div>
                  <div>
                    <div className="text-[13px] font-medium text-zinc-900">
                      {emp.commitsCount}
                    </div>
                    <div className="text-[11px] text-zinc-400">Commits Today</div>
                  </div>
                </div>

                {/* Col 4: Status Badge & Remind Buttons */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-zinc-400">Status</span>
                    {emp.checkOutTime ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 text-zinc-600 border border-zinc-200 whitespace-nowrap shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 shrink-0" />
                        <span>Shift Completed</span>
                      </span>
                    ) : emp.isWorkingNow ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60 whitespace-nowrap shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        <span>Active Now</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200/60 whitespace-nowrap shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                        <span>In Review</span>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleSendIndividualReminder(emp.id, emp.name, "MORNING_9AM")}
                      disabled={sendingIndividual === `${emp.id}_MORNING_9AM`}
                      className="w-full px-2.5 py-1.5 bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-800 border border-zinc-200/80 rounded-full text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      title="Send Morning 9:00 AM Shift Reminder Email"
                    >
                      {sendingIndividual === `${emp.id}_MORNING_9AM` ? (
                        <Loader2 className="w-3 h-3 animate-spin shrink-0" />
                      ) : (
                        <Sun className="w-3 h-3 shrink-0" />
                      )}
                      <span>Remind On</span>
                    </button>

                    <button
                      onClick={() => handleSendIndividualReminder(emp.id, emp.name, "EVENING_4PM")}
                      disabled={sendingIndividual === `${emp.id}_EVENING_4PM`}
                      className="w-full px-2.5 py-1.5 bg-[#111111] hover:bg-zinc-800 text-white rounded-full text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      title="Send Evening 4:00 PM Wrap-Up Reminder Email"
                    >
                      {sendingIndividual === `${emp.id}_EVENING_4PM` ? (
                        <Loader2 className="w-3 h-3 animate-spin shrink-0" />
                      ) : (
                        <Clock className="w-3 h-3 shrink-0" />
                      )}
                      <span>Remind Off</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 bg-[#f8f8f7] border border-zinc-200/80 rounded-xl text-center text-zinc-400 text-xs">
              No development team members registered yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
