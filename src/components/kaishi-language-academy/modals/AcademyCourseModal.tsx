"use client";

import React, { useEffect, useState } from "react";
import {
  Calendar,
  ChevronDown,
  Clock,
  Eye,
  Hourglass,
  Monitor,
  Plus,
  Trash2,
  X,
} from "lucide-react";

export const FEATURED_COUNTRIES = [
  "Japan",
  "Sri Lanka",
  "South Korea",
  "China",
  "Germany",
  "France",
  "United Kingdom",
  "United States",
  "Australia",
  "Canada",
  "Italy",
  "Spain",
  "Russia",
  "India",
  "Singapore",
  "Malaysia",
  "United Arab Emirates",
];

export const ALL_COUNTRIES = [
  "Afghanistan",
  "Albania",
  "Algeria",
  "Argentina",
  "Armenia",
  "Australia",
  "Austria",
  "Azerbaijan",
  "Bahrain",
  "Bangladesh",
  "Belarus",
  "Belgium",
  "Bhutan",
  "Bolivia",
  "Bosnia and Herzegovina",
  "Brazil",
  "Brunei",
  "Bulgaria",
  "Cambodia",
  "Cameroon",
  "Canada",
  "Chile",
  "China",
  "Colombia",
  "Costa Rica",
  "Croatia",
  "Cuba",
  "Cyprus",
  "Czech Republic",
  "Denmark",
  "Dominican Republic",
  "Ecuador",
  "Egypt",
  "Estonia",
  "Ethiopia",
  "Fiji",
  "Finland",
  "France",
  "Georgia",
  "Germany",
  "Ghana",
  "Greece",
  "Guatemala",
  "Hungary",
  "Iceland",
  "India",
  "Indonesia",
  "Iran",
  "Iraq",
  "Ireland",
  "Israel",
  "Italy",
  "Jamaica",
  "Japan",
  "Jordan",
  "Kazakhstan",
  "Kenya",
  "Kuwait",
  "Kyrgyzstan",
  "Laos",
  "Latvia",
  "Lebanon",
  "Lithuania",
  "Luxembourg",
  "Malaysia",
  "Maldives",
  "Malta",
  "Mauritius",
  "Mexico",
  "Moldova",
  "Monaco",
  "Mongolia",
  "Morocco",
  "Myanmar",
  "Nepal",
  "Netherlands",
  "New Zealand",
  "Nigeria",
  "North Korea",
  "Norway",
  "Oman",
  "Pakistan",
  "Palestine",
  "Panama",
  "Paraguay",
  "Peru",
  "Philippines",
  "Poland",
  "Portugal",
  "Qatar",
  "Romania",
  "Russia",
  "Saudi Arabia",
  "Senegal",
  "Serbia",
  "Singapore",
  "Slovakia",
  "Slovenia",
  "South Africa",
  "South Korea",
  "Spain",
  "Sri Lanka",
  "Sudan",
  "Sweden",
  "Switzerland",
  "Syria",
  "Taiwan",
  "Tajikistan",
  "Tanzania",
  "Thailand",
  "Tunisia",
  "Turkey",
  "Uganda",
  "Ukraine",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Uruguay",
  "Uzbekistan",
  "Venezuela",
  "Vietnam",
  "Yemen",
  "Zambia",
  "Zimbabwe",
];

const KNOWN_COUNTRY_SET = new Set([
  ...FEATURED_COUNTRIES,
  ...ALL_COUNTRIES,
]);

interface AcademyCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCourse: any | null;
  nextCourseId: string;
  existingCourses?: any[];
  onSaved: (msg: string) => void;
  onError: (msg: string) => void;
}

export function normalizeCourseCodeFormat(raw: string): string {
  const cleaned = String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
  if (!cleaned) return "";
  if (/^\d+$/.test(cleaned)) {
    const n = parseInt(cleaned, 10);
    if (!isNaN(n) && n > 0) return `C${String(n).padStart(3, "0")}`;
  }
  const m = cleaned.match(/^C(\d+)$/);
  if (m) {
    const n = parseInt(m[1], 10);
    if (!isNaN(n) && n > 0) return `C${String(n).padStart(3, "0")}`;
  }
  return cleaned;
}

function parseNumberFromLkr(val: any): string {
  if (typeof val === "number" && !isNaN(val)) return String(val);
  if (!val) return "";
  const digits = String(val).replace(/[^\d]/g, "");
  return digits;
}

function parsePaymentPlanNumbers(planStr?: string) {
  if (!planStr) {
    return { hasInstallment: false, regFee: "", monthlyFee: "", months: "" };
  }
  const regMatch = planStr.match(/Reg:\s*LKR\s*([\d,]+)/i);
  const multMatch = planStr.match(/\+\s*LKR\s*([\d,]+)\s*[×x*]\s*(\d+)/i);
  if (regMatch || multMatch) {
    return {
      hasInstallment: true,
      regFee: regMatch ? regMatch[1].replace(/,/g, "") : "",
      monthlyFee: multMatch ? multMatch[1].replace(/,/g, "") : "",
      months: multMatch ? multMatch[2] : "",
    };
  }
  return { hasInstallment: false, regFee: "", monthlyFee: "", months: "" };
}

export default function AcademyCourseModal({
  isOpen,
  onClose,
  editingCourse,
  nextCourseId,
  existingCourses = [],
  onSaved,
  onError,
}: AcademyCourseModalProps) {
  const [saving, setSaving] = useState(false);
  const [mobileTab, setMobileTab] = useState<"form" | "preview">("form");

  const [courseId, setCourseId] = useState("");
  const [courseCodeError, setCourseCodeError] = useState("");
  const [title, setTitle] = useState("");
  const [countrySelect, setCountrySelect] = useState("Japan");
  const [customCountry, setCustomCountry] = useState("");
  const [level, setLevel] = useState("JLPT N5 Regular");
  const [category, setCategory] = useState("weekday");
  const [badge, setBadge] = useState("");
  const [classTypeBase, setClassTypeBase] = useState("Group");
  const [maxSeats, setMaxSeats] = useState("20");
  const [mode, setMode] = useState("Online Live Stream");
  const [duration, setDuration] = useState("5 Months");
  const [startDate, setStartDate] = useState("");
  const [finishDate, setFinishDate] = useState("");
  const [daysTime, setDaysTime] = useState("");

  // Numeric Fee & Installment Builder
  const [feeAmount, setFeeAmount] = useState("");
  const [hasInstallment, setHasInstallment] = useState(true);
  const [regFee, setRegFee] = useState("");
  const [monthlyFee, setMonthlyFee] = useState("");
  const [installmentMonths, setInstallmentMonths] = useState("");

  // Benefits list
  const [benefits, setBenefits] = useState<string[]>([]);
  const [newBenefit, setNewBenefit] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setMobileTab("form");
    if (editingCourse) {
      setCourseId(editingCourse.courseId || editingCourse.id || "");
      setTitle(editingCourse.title || "");
      const existingCountry = (editingCourse.country || "Japan").trim();
      const matchedKnown = Array.from(KNOWN_COUNTRY_SET).find(
        (c) => c.toLowerCase() === existingCountry.toLowerCase()
      );
      if (matchedKnown) {
        setCountrySelect(matchedKnown);
        setCustomCountry("");
      } else if (existingCountry) {
        setCountrySelect("__OTHER__");
        setCustomCountry(existingCountry);
      } else {
        setCountrySelect("Japan");
        setCustomCountry("");
      }
      setLevel(editingCourse.level || "");
      setCategory(editingCourse.category || "weekday");
      setBadge(editingCourse.badge || "");
      const rawClassType = String(editingCourse.classType || "Group (Max 20 Students)");
      const seatMatch = rawClassType.match(/(\d+)/);
      const parsedSeats =
        Number(editingCourse.maxSeats) > 0
          ? Number(editingCourse.maxSeats)
          : seatMatch
          ? parseInt(seatMatch[1], 10)
          : 20;
      const cleanedBase = rawClassType
        .replace(/\s*\((?:Max\s*)?\d+\s*(?:Students?|Seats?)[^)]*\)/i, "")
        .trim();
      setClassTypeBase(cleanedBase || "Group");
      setMaxSeats(String(parsedSeats));
      setMode(editingCourse.mode || "Online Live Stream");
      setDuration(editingCourse.duration || "");
      setStartDate(editingCourse.startDate || "");
      setFinishDate(editingCourse.finishDate || "");
      setDaysTime(editingCourse.daysTime || "");
      setFeeAmount(parseNumberFromLkr(editingCourse.fee));
      const parsed = parsePaymentPlanNumbers(editingCourse.paymentPlan);
      setHasInstallment(parsed.hasInstallment);
      setRegFee(parsed.regFee);
      setMonthlyFee(parsed.monthlyFee);
      setInstallmentMonths(parsed.months);
      setBenefits(Array.isArray(editingCourse.benefits) ? editingCourse.benefits : []);
    } else {
      setCourseId(nextCourseId);
      setTitle("");
      setCountrySelect("Japan");
      setCustomCountry("");
      setLevel("JLPT N5 Regular");
      setCategory("weekday");
      setBadge("5 Months Track");
      setClassTypeBase("Group");
      setMaxSeats("20");
      setMode("Online Live Stream");
      setDuration("5 Months");
      setStartDate("");
      setFinishDate("");
      setDaysTime("");
      setFeeAmount("28000");
      setHasInstallment(true);
      setRegFee("5000");
      setMonthlyFee("4600");
      setInstallmentMonths("5");
      setBenefits([
        "Printed & Digital Notes",
        "Weekly Homework & Grammar Practice",
        "Vocabulary Lists & Monthly Mock Tests",
        "Final Examination & Certificate of Completion",
      ]);
    }
    setNewBenefit("");
    setCourseCodeError("");
  }, [isOpen, editingCourse, nextCourseId]);

  if (!isOpen) return null;

  const validateCourseCode = (rawVal: string): string => {
    const norm = normalizeCourseCodeFormat(rawVal);
    if (!norm) return "Course Code is required (e.g. C001).";
    if (!/^C\d{3,}$/.test(norm)) {
      return "Invalid pattern! Use C followed by 3 digits (e.g. C001, C002).";
    }
    const num = parseInt(norm.slice(1), 10);
    if (isNaN(num) || num <= 0) {
      return "Course number must be greater than 0 (e.g. C001).";
    }
    const duplicate = (existingCourses || []).find(
      (c) =>
        (!editingCourse?._id || String(c._id) !== String(editingCourse._id)) &&
        normalizeCourseCodeFormat(c.courseId || c.id || "") === norm
    );
    if (duplicate) {
      return `Code "${norm}" is already used by "${duplicate.title}". Next free: ${nextCourseId}`;
    }
    return "";
  };

  const country =
    countrySelect === "__OTHER__" ? customCountry.trim() : countrySelect;

  const maxSeatsNum = Math.max(1, parseInt(maxSeats, 10) || 20);
  const enrolledCount = Number(editingCourse?.enrolledCount) || 0;
  const remainingSeats = Math.max(0, maxSeatsNum - enrolledCount);
  const classType = `${classTypeBase.trim() || "Group"} (Max ${maxSeatsNum} Students)`;

  const formattedFee = feeAmount
    ? `LKR ${Number(feeAmount).toLocaleString()}`
    : "LKR 0";

  const generatedPaymentPlan = (() => {
    if (!feeAmount) return "";
    const fullStr = `Full: LKR ${Number(feeAmount).toLocaleString()}`;
    if (!hasInstallment) return fullStr;
    const parts: string[] = [];
    if (regFee) parts.push(`Reg: LKR ${Number(regFee).toLocaleString()}`);
    if (monthlyFee && installmentMonths) {
      parts.push(
        `LKR ${Number(monthlyFee).toLocaleString()} × ${installmentMonths} Months`
      );
    } else if (monthlyFee) {
      parts.push(`LKR ${Number(monthlyFee).toLocaleString()} / Month`);
    }
    return parts.length > 0 ? `${fullStr} OR ${parts.join(" + ")}` : fullStr;
  })();

  const handleAddBenefit = () => {
    const trimmed = newBenefit.trim();
    if (!trimmed) return;
    setBenefits((prev) => [...prev, trimmed]);
    setNewBenefit("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formattedCode = normalizeCourseCodeFormat(courseId) || nextCourseId;
    const codeErr = validateCourseCode(formattedCode);
    if (codeErr) {
      setCourseCodeError(codeErr);
      onError(codeErr);
      return;
    }
    setCourseCodeError("");
    if (!title.trim()) {
      onError("Course title is required");
      return;
    }
    if (countrySelect === "__OTHER__" && !customCountry.trim()) {
      onError("Please enter the custom country name");
      return;
    }
    if (!country.trim()) {
      onError("Please select or enter a country");
      return;
    }
    if (!feeAmount || Number(feeAmount) < 0) {
      onError("Please enter a valid numeric course fee");
      return;
    }

    setSaving(true);
    try {
      const method = editingCourse ? "PUT" : "POST";
      const payload = {
        ...(editingCourse ? { _id: editingCourse._id } : {}),
        courseId: formattedCode,
        title: title.trim(),
        country: country.trim() || "Japan",
        level: level.trim(),
        category: category.trim() || "weekday",
        badge: badge.trim() || (duration ? `${duration} Track` : ""),
        classType: classType.trim(),
        maxSeats: maxSeatsNum,
        mode: mode.trim(),
        duration: duration.trim(),
        startDate: startDate.trim(),
        finishDate: finishDate.trim(),
        daysTime: daysTime.trim(),
        fee: formattedFee,
        paymentPlan: generatedPaymentPlan,
        benefits,
      };

      const res = await fetch("/api/academy/courses", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onSaved(editingCourse ? "Course updated successfully" : "Course created successfully");
        onClose();
      } else {
        onError(data.message || "Failed to save course");
      }
    } catch {
      onError("Network error while saving course");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-5"
      onClick={() => !saving && onClose()}
    >
      <div
        className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-5xl max-h-[92vh] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-zinc-900">
              {editingCourse ? `Edit Course — ${editingCourse.title}` : "Add New Language Course"}
            </h3>
            <p className="text-[11px] text-zinc-500">
              Configure course details, numeric fee &amp; installment plan, and preview the live output card.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex lg:hidden bg-white border border-zinc-200/90 p-0.5 rounded-full text-[11px]">
              <button
                type="button"
                onClick={() => setMobileTab("form")}
                className={`px-3 py-1 rounded-full font-medium cursor-pointer ${
                  mobileTab === "form" ? "bg-[#111111] text-white" : "text-zinc-600"
                }`}
              >
                Form
              </button>
              <button
                type="button"
                onClick={() => setMobileTab("preview")}
                className={`px-3 py-1 rounded-full font-medium inline-flex items-center gap-1 cursor-pointer ${
                  mobileTab === "preview" ? "bg-[#111111] text-white" : "text-zinc-600"
                }`}
              >
                <Eye className="w-3 h-3" /> Preview
              </button>
            </div>
            <button
              type="button"
              onClick={() => !saving && onClose()}
              className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60 rounded-full cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body: Split Form + Live Course Card Preview */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT: FORM */}
          <div
            className={`lg:col-span-7 p-5 sm:p-6 space-y-4 text-xs border-b lg:border-b-0 lg:border-r border-zinc-200/80 ${
              mobileTab === "preview" ? "hidden lg:block" : "block"
            }`}
          >
            {/* Row 1: ID + Title */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-medium text-zinc-700">
                    Course Code (C001) *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setCourseId(nextCourseId);
                      setCourseCodeError("");
                    }}
                    className="text-[10px] font-semibold text-[#0090ff] hover:underline cursor-pointer"
                    title="Auto-generate next available C001 course code"
                  >
                    Auto ({nextCourseId})
                  </button>
                </div>
                <input
                  required
                  value={courseId}
                  onChange={(e) => {
                    const raw = e.target.value.toUpperCase().replace(/\s+/g, "");
                    setCourseId(raw);
                    setCourseCodeError(raw ? validateCourseCode(raw) : "Course Code is required (e.g. C001).");
                  }}
                  onBlur={() => {
                    const norm = normalizeCourseCodeFormat(courseId);
                    if (norm) {
                      setCourseId(norm);
                      setCourseCodeError(validateCourseCode(norm));
                    }
                  }}
                  placeholder="C001"
                  className={`w-full h-9 px-3 border rounded-lg bg-[#f8f8f7] focus:bg-white outline-none font-mono font-semibold ${
                    courseCodeError
                      ? "border-rose-500 focus:border-rose-600"
                      : "border-zinc-200 focus:border-zinc-900"
                  }`}
                />
                {courseCodeError ? (
                  <p className="text-[10px] text-rose-600 font-medium mt-1">
                    {courseCodeError}
                  </p>
                ) : (
                  <p className="text-[10px] text-zinc-400 mt-1">
                    Format: C001, C002 (or type 1, 2)
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium text-zinc-700 mb-1">Course Title *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Japanese N5 (Regular)"
                  className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                />
              </div>
            </div>

            {/* Row 2: Level + Country + Category */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
              <div>
                <label className="block font-medium text-zinc-700 mb-1">Level Badge *</label>
                <input
                  required
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  placeholder="JLPT N5 Regular"
                  className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-zinc-700 mb-1">Country *</label>
                <div className="relative">
                  <select
                    value={countrySelect}
                    onChange={(e) => setCountrySelect(e.target.value)}
                    className="appearance-none w-full h-9 pl-3 pr-8 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none cursor-pointer"
                  >
                    <optgroup label="Featured Countries">
                      {FEATURED_COUNTRIES.map((c) => (
                        <option key={`feat-${c}`} value={c}>
                          {c}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="All Countries (A–Z)">
                      {ALL_COUNTRIES.filter((c) => !FEATURED_COUNTRIES.includes(c)).map((c) => (
                        <option key={`all-${c}`} value={c}>
                          {c}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Custom">
                      <option value="__OTHER__">Other (Type Manually...)</option>
                    </optgroup>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                </div>
                {countrySelect === "__OTHER__" && (
                  <input
                    required
                    value={customCountry}
                    onChange={(e) => setCustomCountry(e.target.value)}
                    placeholder="Type country name..."
                    className="mt-2 w-full h-9 px-3 border border-zinc-300 rounded-lg bg-white focus:border-zinc-900 outline-none"
                  />
                )}
              </div>
              <div>
                <label className="block font-medium text-zinc-700 mb-1">Category</label>
                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="appearance-none w-full h-9 pl-3 pr-8 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none cursor-pointer"
                  >
                    <option value="weekday">Weekday</option>
                    <option value="weekend">Weekend</option>
                    <option value="intensive">Intensive</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Row 3: Class Type + Max Seats + Mode + Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block font-medium text-zinc-700 mb-1">Class Type</label>
                <input
                  value={classTypeBase}
                  onChange={(e) => setClassTypeBase(e.target.value)}
                  placeholder="Group"
                  className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-zinc-700 mb-1">Total Seats *</label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  required
                  value={maxSeats}
                  onChange={(e) => setMaxSeats(e.target.value)}
                  placeholder="20"
                  className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-semibold"
                />
              </div>
              <div>
                <label className="block font-medium text-zinc-700 mb-1">Delivery Mode</label>
                <input
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  placeholder="Online Live Stream"
                  className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-zinc-700 mb-1">Duration *</label>
                <input
                  required
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="5 Months"
                  className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                />
              </div>
            </div>

            {/* Row 4: Schedule Dates & Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-zinc-700 mb-1">Start Date *</label>
                <input
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  placeholder="Tuesday, 05 Jan 2027"
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-zinc-700 mb-1">Finish Date</label>
                <input
                  value={finishDate}
                  onChange={(e) => setFinishDate(e.target.value)}
                  placeholder="End of May 2027"
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-zinc-700 mb-1">Class Days &amp; Time *</label>
              <input
                required
                value={daysTime}
                onChange={(e) => setDaysTime(e.target.value)}
                placeholder="Tuesday & Friday (7:00 PM – 9:30 PM)"
                className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
              />
            </div>

            {/* Numeric Fee & Installment Plan Builder */}
            <div className="bg-[#f8f8f7] border border-zinc-200/90 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-zinc-900">
                  Course Fee &amp; Payment Plan (Numeric LKR)
                </span>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasInstallment}
                    onChange={(e) => setHasInstallment(e.target.checked)}
                  />
                  <span>Include Installment Plan</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[11px] text-zinc-500 mb-1">Full Fee (LKR) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={feeAmount}
                    onChange={(e) => setFeeAmount(e.target.value)}
                    placeholder="28000"
                    className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-white focus:border-zinc-900 outline-none font-semibold"
                  />
                </div>

                {hasInstallment && (
                  <>
                    <div>
                      <label className="block text-[11px] text-zinc-500 mb-1">Reg. Fee (LKR)</label>
                      <input
                        type="number"
                        min="0"
                        value={regFee}
                        onChange={(e) => setRegFee(e.target.value)}
                        placeholder="5000"
                        className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-white focus:border-zinc-900 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 mb-1">Monthly (LKR)</label>
                      <input
                        type="number"
                        min="0"
                        value={monthlyFee}
                        onChange={(e) => setMonthlyFee(e.target.value)}
                        placeholder="4600"
                        className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-white focus:border-zinc-900 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 mb-1">Months</label>
                      <input
                        type="number"
                        min="1"
                        max="36"
                        value={installmentMonths}
                        onChange={(e) => setInstallmentMonths(e.target.value)}
                        placeholder="5"
                        className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-white focus:border-zinc-900 outline-none"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="text-[11px] text-zinc-600 bg-white border border-zinc-200/80 rounded-lg px-3 py-2">
                <span className="text-zinc-400 mr-1.5">Generated Plan:</span>
                <strong className="text-zinc-900">{generatedPaymentPlan || "-"}</strong>
              </div>
            </div>

            {/* Course Benefits */}
            <div className="space-y-2">
              <label className="block font-medium text-zinc-700">Course Benefits ({benefits.length})</label>
              <div className="flex items-center gap-2">
                <input
                  value={newBenefit}
                  onChange={(e) => setNewBenefit(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddBenefit();
                    }
                  }}
                  placeholder="e.g. Printed & Digital Notes"
                  className="flex-1 px-3 py-2 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddBenefit}
                  className="px-3.5 py-2 rounded-lg bg-[#111111] text-white font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              {benefits.length > 0 && (
                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                  {benefits.map((b, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#f8f8f7] border border-zinc-200/70"
                    >
                      <span className="text-[11px] text-zinc-800 truncate">{b}</span>
                      <button
                        type="button"
                        onClick={() => setBenefits((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-zinc-400 hover:text-rose-600 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: LIVE PUBLIC COURSE OUTPUT PREVIEW */}
          <div
            className={`lg:col-span-5 p-5 sm:p-6 bg-[#f4f4f2] flex flex-col justify-between gap-4 ${
              mobileTab === "form" ? "hidden lg:flex" : "flex"
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-700 inline-flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-[#0090ff]" />
                  Live Course Card Preview
                </span>
                <span className="text-[10px] text-zinc-400">Public Output View</span>
              </div>

              {/* Exact Public Course Output Card Replica */}
              <div className="bg-white border border-zinc-200/90 rounded-2xl p-5 shadow-sm space-y-4 text-left">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-[11px] font-semibold">
                    {level || "Course Level"}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-[11px] font-semibold">
                    {country || "Japan"} &bull; ID: {courseId || "C001"}
                  </span>
                </div>

                <div>
                  <h4 className="text-lg font-bold text-zinc-900 leading-snug">
                    {title || "Japanese N5 (Regular)"}
                  </h4>
                  <div className="flex items-center justify-between gap-2 mt-1 flex-wrap">
                    <p className="text-xs text-zinc-500">
                      {classType || "Group (Max 20 Students)"}
                    </p>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        remainingSeats === 0
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : "bg-zinc-100 text-zinc-700 border-zinc-200"
                      }`}
                    >
                      {remainingSeats === 0
                        ? "Seats Full"
                        : `Total Seats: ${maxSeatsNum}`}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-100 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                      FEE
                    </span>
                    <span className="text-xl font-extrabold text-orange-600">
                      {formattedFee}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 leading-snug">
                    {generatedPaymentPlan || "Full payment"}
                  </p>
                </div>

                <div className="pt-3 border-t border-zinc-100 space-y-2.5 text-xs text-zinc-700">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-orange-500 shrink-0" />
                    <span>
                      Starts: <strong className="text-zinc-900">{startDate || "TBD"}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-orange-500 shrink-0" />
                    <span>{daysTime || "Schedule TBD"}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Monitor className="w-4 h-4 text-orange-500 shrink-0" />
                    <span>{mode || "Online Live Stream"}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Hourglass className="w-4 h-4 text-orange-500 shrink-0" />
                    <span>Duration: {duration || "-"}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#f8f8f7] border border-zinc-200/80 text-[11px] text-zinc-600 leading-relaxed">
                  <strong className="text-zinc-900">Approval Pending Process:</strong> Once you
                  submit this form, an admin or teacher will contact you to verify your details
                  and approve your registration.
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200/80">
              <button
                type="button"
                disabled={saving}
                onClick={onClose}
                className="px-4 py-2 rounded-full border border-zinc-300 bg-white text-zinc-700 text-xs font-medium hover:bg-zinc-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium cursor-pointer disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingCourse
                  ? "Update Course"
                  : "Publish Course"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

