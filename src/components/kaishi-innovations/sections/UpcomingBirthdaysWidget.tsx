"use client";

import React, { useMemo, useState } from "react";
import { Cake, Loader2, Send, X } from "lucide-react";

interface UpcomingBirthdaysWidgetProps {
  employees: any[];
}

export default function UpcomingBirthdaysWidget({
  employees,
}: UpcomingBirthdaysWidgetProps) {
  const [birthdayModalEmp, setBirthdayModalEmp] = useState<any | null>(null);
  const [wishSubject, setWishSubject] = useState("");
  const [wishMessage, setWishMessage] = useState("");
  const [sendingWish, setSendingWish] = useState(false);
  const [wishFeedback, setWishFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const upcomingBirthdays = useMemo(() => {
    const todayStr = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Colombo",
    });
    const [ty, tm, td] = todayStr.split("-").map(Number);
    const todayUtc = Date.UTC(ty, tm - 1, td);

    return (employees || [])
      .filter(
        (emp) =>
          typeof emp.birthday === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(emp.birthday)
      )
      .map((emp) => {
        const [by, bm, bd] = emp.birthday.split("-").map(Number);
        let nextYear = ty;
        let nextUtc = Date.UTC(nextYear, bm - 1, bd);
        if (nextUtc < todayUtc) {
          nextYear += 1;
          nextUtc = Date.UTC(nextYear, bm - 1, bd);
        }
        const daysUntil = Math.round((nextUtc - todayUtc) / (1000 * 60 * 60 * 24));
        const turningAge = nextYear - by;
        const formattedDate = new Date(
          Date.UTC(nextYear, bm - 1, bd)
        ).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          timeZone: "UTC",
        });
        return {
          emp,
          daysUntil,
          turningAge,
          formattedDate,
        };
      })
      .sort((a, b) => a.daysUntil - b.daysUntil);
  }, [employees]);

  const openBirthdayWishModal = (emp: any) => {
    setBirthdayModalEmp(emp);
    setWishSubject(`Happy Birthday, ${emp.name}!`);
    setWishMessage(
      `Wishing you a wonderful birthday filled with joy, good health, and continued success!\n\nThank you for your amazing contributions to Kaishi Innovations. Have a fantastic day celebrating!`
    );
    setWishFeedback(null);
  };

  const handleSendBirthdayWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthdayModalEmp || sendingWish) return;
    setSendingWish(true);
    setWishFeedback(null);
    try {
      const res = await fetch("/api/employees/birthday-wish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toEmail: birthdayModalEmp.email,
          name: birthdayModalEmp.name,
          subject: wishSubject,
          message: wishMessage,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setWishFeedback({
          type: "success",
          text: data.message || "Birthday wish sent!",
        });
        setTimeout(() => {
          setBirthdayModalEmp(null);
          setWishFeedback(null);
        }, 1200);
      } else {
        setWishFeedback({
          type: "error",
          text: data.message || "Failed to send birthday wish.",
        });
      }
    } catch {
      setWishFeedback({
        type: "error",
        text: "Network error sending birthday wish.",
      });
    } finally {
      setSendingWish(false);
    }
  };

  return (
    <>
      <div className="bg-white border border-zinc-200/90 rounded-xl overflow-hidden">
        <div className="px-4 py-3 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cake className="w-4 h-4 text-pink-500" />
            <h3 className="text-xs font-semibold text-zinc-900">
              Upcoming Employee Birthdays
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-white border border-zinc-200/80 text-[10px] font-semibold text-zinc-700">
              {upcomingBirthdays.length}
            </span>
          </div>
          <span className="text-[11px] text-zinc-400">
            Click any birthday to send wishes via email
          </span>
        </div>

        {upcomingBirthdays.length === 0 ? (
          <div className="p-4 text-xs text-zinc-400 text-center">
            No employee birthdays recorded yet. Add a birthday in an employee&apos;s profile to track upcoming celebrations.
          </div>
        ) : (
          <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {upcomingBirthdays.map(
              ({ emp, daysUntil, turningAge, formattedDate }) => {
                const isToday = daysUntil === 0;
                const isTomorrow = daysUntil === 1;
                return (
                  <button
                    key={emp.id || emp._id}
                    type="button"
                    onClick={() => openBirthdayWishModal(emp)}
                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                      isToday
                        ? "bg-rose-50/60 border-rose-200 hover:border-rose-300"
                        : "bg-[#f8f8f7]/70 border-zinc-200/80 hover:bg-white hover:border-zinc-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-[#111111] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                        {String(emp.name || "?").trim().charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-zinc-900 truncate">
                          {emp.name}
                        </div>
                        <div className="text-[10px] text-zinc-500 truncate">
                          {formattedDate}{" "}
                          {turningAge > 0 ? `• Turning ${turningAge}` : ""}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap shrink-0 border ${
                        isToday
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : isTomorrow
                          ? "bg-amber-50 text-amber-800 border-amber-200"
                          : "bg-white text-zinc-700 border-zinc-200/80"
                      }`}
                    >
                      {isToday
                        ? "Today!"
                        : isTomorrow
                        ? "Tomorrow"
                        : `In ${daysUntil}d`}
                    </span>
                  </button>
                );
              }
            )}
          </div>
        )}
      </div>

      {/* Send Birthday Wish Modal */}
      {birthdayModalEmp && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => !sendingWish && setBirthdayModalEmp(null)}
        >
          <div
            className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#111111] text-white flex items-center justify-center shrink-0">
                  <Cake className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-zinc-900 truncate">
                    Send Birthday Wish
                  </h3>
                  <p className="text-[11px] text-zinc-500 truncate">
                    To: {birthdayModalEmp.name} ({birthdayModalEmp.email})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !sendingWish && setBirthdayModalEmp(null)}
                className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSendBirthdayWish}
              className="p-5 space-y-3.5 text-xs"
            >
              {wishFeedback && (
                <div
                  className={`p-2.5 rounded-lg border text-xs font-medium ${
                    wishFeedback.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                      : "bg-rose-50 border-rose-200 text-rose-700"
                  }`}
                >
                  {wishFeedback.text}
                </div>
              )}

              <div>
                <label className="block font-medium text-zinc-700 mb-1">
                  Email Subject
                </label>
                <input
                  type="text"
                  required
                  value={wishSubject}
                  onChange={(e) => setWishSubject(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none text-zinc-900"
                />
              </div>

              <div>
                <label className="block font-medium text-zinc-700 mb-1">
                  Birthday Message
                </label>
                <textarea
                  rows={5}
                  required
                  value={wishMessage}
                  onChange={(e) => setWishMessage(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none text-zinc-900 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-200/80">
                <button
                  type="button"
                  disabled={sendingWish}
                  onClick={() => setBirthdayModalEmp(null)}
                  className="px-4 py-2 rounded-full border border-zinc-200 text-zinc-600 hover:bg-zinc-100 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingWish}
                  className="px-4 py-2 rounded-full bg-[#111111] hover:bg-zinc-800 text-white font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {sendingWish ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Birthday Wish</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

