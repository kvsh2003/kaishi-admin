"use client";

import React, { useState } from "react";
import { Mail, Lock, User, Building2, Briefcase, MapPin, Hash, Phone, CreditCard, Eye, EyeOff, AlertCircle, X } from "lucide-react";
import {
  validateName,
  validateEmail,
  validatePassword,
  validateNIC,
  validatePhone,
  validateAge,
  validateRequiredText,
  validateDate,
} from "@/lib/validation";

interface EmployeeModalProps {
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  editingEmployeeId: string | null;
  employeeForm: any;
  setEmployeeForm: React.Dispatch<React.SetStateAction<any>>;
  handleSaveEmployee: (e: React.FormEvent) => void;
  submitting: boolean;
  errorMsg?: string;
  setErrorMsg?: (msg: string) => void;
}

export default function EmployeeModal({
  showModal,
  setShowModal,
  editingEmployeeId,
  employeeForm,
  setEmployeeForm,
  handleSaveEmployee,
  submitting,
  errorMsg,
  setErrorMsg,
}: EmployeeModalProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const isNonDev = employeeForm.category === "NON_DEVELOPMENT";

  if (!showModal) return null;

  const validateField = (field: string, val: any) => {
    let err: string | null = null;
    switch (field) {
      case "name":
        err = validateName(val, "Full Name", 2);
        break;
      case "email":
        err = validateEmail(val, "Personal / Work Email");
        break;
      case "password":
        if (!isNonDev) {
          err = validatePassword(val, !editingEmployeeId, 6);
        }
        break;
      case "age":
        err = validateAge(val);
        break;
      case "nicNumber":
        err = validateNIC(val);
        break;
      case "mobileNumber":
        err = validatePhone(val, true);
        break;
      case "instituteEmail":
        if (val && String(val).trim()) {
          err = validateEmail(val, "Institute Email");
        }
        break;
      case "address":
        err = validateRequiredText(val, "Residential Address", 5);
        break;
      case "position":
        err = validateRequiredText(val, "Position Title", 2);
        break;
      case "internEndDate":
        if (employeeForm.employmentType === "INTERN") {
          err = validateDate(val, "Calculated Internship End Date", true);
        }
        break;
      default:
        break;
    }

    setFieldErrors((prev) => {
      const next = { ...prev };
      if (err) {
        next[field] = err;
      } else {
        delete next[field];
      }
      return next;
    });

    return err;
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { [key: string]: string } = {};

    const nameErr = validateName(employeeForm.name, "Full Name", 2);
    if (nameErr) errors.name = nameErr;

    const emailErr = validateEmail(employeeForm.email, "Personal / Work Email");
    if (emailErr) errors.email = emailErr;

    if (!isNonDev) {
      const passErr = validatePassword(employeeForm.password, !editingEmployeeId, 6);
      if (passErr) errors.password = passErr;
    }

    const ageErr = validateAge(employeeForm.age);
    if (ageErr) errors.age = ageErr;

    const nicErr = validateNIC(employeeForm.nicNumber);
    if (nicErr) errors.nicNumber = nicErr;

    const phoneErr = validatePhone(employeeForm.mobileNumber, true);
    if (phoneErr) errors.mobileNumber = phoneErr;

    if (employeeForm.instituteEmail && String(employeeForm.instituteEmail).trim()) {
      const instEmailErr = validateEmail(employeeForm.instituteEmail, "Institute Email");
      if (instEmailErr) errors.instituteEmail = instEmailErr;
    }

    const posErr = validateRequiredText(employeeForm.position, "Position Title", 2);
    if (posErr) errors.position = posErr;

    const addrErr = validateRequiredText(employeeForm.address, "Residential Address", 5);
    if (addrErr) errors.address = addrErr;

    if (employeeForm.employmentType === "INTERN") {
      const internDateErr = validateDate(employeeForm.internEndDate, "Internship End Date", true);
      if (internDateErr) errors.internEndDate = internDateErr;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      if (setErrorMsg) {
        setErrorMsg("Please fix the highlighted errors in the form before submitting.");
      }
      return;
    }

    setFieldErrors({});
    if (setErrorMsg) setErrorMsg("");
    handleSaveEmployee(e);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-white border border-slate-300 p-6 sm:p-8 w-full max-w-2xl shadow-2xl space-y-6 my-8">
        <div>
          <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-slate-950">
            {editingEmployeeId ? "Edit Employee Information" : "Register New Employee"}
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-1">
            {editingEmployeeId
              ? "Update employee details, role, position, NIC, and contact numbers."
              : isNonDev
              ? "Adding a new non-development employee will automatically send their registration details email."
              : "Adding a new employee will automatically send their credentials email with login details."}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-300 text-rose-900 font-bold text-xs flex items-center justify-between rounded-xs">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            {setErrorMsg && (
              <button type="button" onClick={() => setErrorMsg("")} className="text-rose-600 hover:text-rose-900">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        <form onSubmit={onSubmit} noValidate className="space-y-4 text-left text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label className="block font-bold uppercase text-slate-800 mb-1">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={employeeForm.name}
                  onChange={(e) => {
                    setEmployeeForm({ ...employeeForm, name: e.target.value });
                    if (fieldErrors.name) validateField("name", e.target.value);
                  }}
                  onBlur={(e) => validateField("name", e.target.value)}
                  placeholder="e.g. Supun Perera"
                  className={`w-full pl-9 pr-3 py-2.5 border outline-none font-medium transition-colors ${
                    fieldErrors.name
                      ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                      : "border-slate-300 bg-slate-50 focus:border-slate-950"
                  }`}
                />
              </div>
              {fieldErrors.name && (
                <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{fieldErrors.name}</span>
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block font-bold uppercase text-slate-800 mb-1">
                Personal / Work Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={employeeForm.email}
                  onChange={(e) => {
                    setEmployeeForm({ ...employeeForm, email: e.target.value });
                    if (fieldErrors.email) validateField("email", e.target.value);
                  }}
                  onBlur={(e) => validateField("email", e.target.value)}
                  placeholder="supun@gmail.com"
                  className={`w-full pl-9 pr-3 py-2.5 border outline-none font-medium transition-colors ${
                    fieldErrors.email
                      ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                      : "border-slate-300 bg-slate-50 focus:border-slate-950"
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{fieldErrors.email}</span>
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className={`block font-bold uppercase ${isNonDev ? "text-slate-400" : "text-slate-800"}`}>
                  {isNonDev
                    ? "Account Password"
                    : editingEmployeeId
                    ? "Password (Leave blank to keep unchanged)"
                    : "Account Password * (min 6 chars)"}
                </label>
                {isNonDev && (
                  <span className="text-[10px] bg-slate-200 text-slate-600 font-bold px-1.5 py-0.5 rounded-xs uppercase tracking-tight">
                    Disabled (Non-Dev)
                  </span>
                )}
              </div>
              <div className="relative">
                <Lock className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${isNonDev ? "text-slate-300" : "text-slate-400"}`} />
                <input
                  type={showPassword ? "text" : "password"}
                  disabled={isNonDev}
                  required={!editingEmployeeId && !isNonDev}
                  value={isNonDev ? "" : employeeForm.password || ""}
                  onChange={(e) => {
                    setEmployeeForm({ ...employeeForm, password: e.target.value });
                    if (fieldErrors.password) validateField("password", e.target.value);
                  }}
                  onBlur={(e) => validateField("password", e.target.value)}
                  placeholder={
                    isNonDev
                      ? "Disabled — Not required for Non-Development staff"
                      : editingEmployeeId
                      ? "•••••••••••• (Leave blank to keep unchanged)"
                      : "Enter temporary password (min 6 chars)"
                  }
                  className={`w-full pl-9 pr-10 py-2.5 border outline-none font-medium transition-colors ${
                    isNonDev
                      ? "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed select-none placeholder:text-slate-400"
                      : fieldErrors.password
                      ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                      : "border-slate-300 bg-slate-50 focus:border-slate-950 text-slate-900"
                  }`}
                />
                {!isNonDev && (
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer p-1"
                    title={showPassword ? "Hide Password" : "Show Password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                )}
              </div>
              {fieldErrors.password && (
                <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{fieldErrors.password}</span>
                </p>
              )}
              {isNonDev && (
                <p className="text-[10px] text-slate-500 font-medium mt-1">
                  Non-Development team members do not have employee dashboard login access.
                </p>
              )}
            </div>

            {/* Age */}
            <div>
              <label className="block font-bold uppercase text-slate-800 mb-1">
                Age * (18 - 100)
              </label>
              <div className="relative">
                <Hash className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="number"
                  required
                  min="18"
                  max="100"
                  value={employeeForm.age}
                  onChange={(e) => {
                    setEmployeeForm({ ...employeeForm, age: e.target.value });
                    if (fieldErrors.age) validateField("age", e.target.value);
                  }}
                  onBlur={(e) => validateField("age", e.target.value)}
                  placeholder="e.g. 26"
                  className={`w-full pl-9 pr-3 py-2.5 border outline-none font-medium transition-colors ${
                    fieldErrors.age
                      ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                      : "border-slate-300 bg-slate-50 focus:border-slate-950"
                  }`}
                />
              </div>
              {fieldErrors.age && (
                <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{fieldErrors.age}</span>
                </p>
              )}
            </div>

            {/* NIC Number */}
            <div>
              <label className="block font-bold uppercase text-slate-800 mb-1">
                National Identity Card (NIC) *
              </label>
              <div className="relative">
                <CreditCard className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={employeeForm.nicNumber || ""}
                  onChange={(e) => {
                    const formatted = e.target.value.trim().toUpperCase();
                    setEmployeeForm({ ...employeeForm, nicNumber: formatted });
                    if (fieldErrors.nicNumber) validateField("nicNumber", formatted);
                  }}
                  onBlur={(e) => validateField("nicNumber", e.target.value)}
                  placeholder="e.g. 199812345678 / 981234567V"
                  className={`w-full pl-9 pr-3 py-2.5 border outline-none font-medium uppercase transition-colors ${
                    fieldErrors.nicNumber
                      ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                      : "border-slate-300 bg-slate-50 focus:border-slate-950"
                  }`}
                />
              </div>
              {fieldErrors.nicNumber && (
                <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{fieldErrors.nicNumber}</span>
                </p>
              )}
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block font-bold uppercase text-slate-800 mb-1">
                Mobile / Contact Phone *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={employeeForm.mobileNumber || ""}
                  onChange={(e) => {
                    setEmployeeForm({ ...employeeForm, mobileNumber: e.target.value });
                    if (fieldErrors.mobileNumber) validateField("mobileNumber", e.target.value);
                  }}
                  onBlur={(e) => validateField("mobileNumber", e.target.value)}
                  placeholder="e.g. +94 77 123 4567 / 0771234567"
                  className={`w-full pl-9 pr-3 py-2.5 border outline-none font-medium transition-colors ${
                    fieldErrors.mobileNumber
                      ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                      : "border-slate-300 bg-slate-50 focus:border-slate-950"
                  }`}
                />
              </div>
              {fieldErrors.mobileNumber && (
                <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{fieldErrors.mobileNumber}</span>
                </p>
              )}
            </div>

            {/* Institute Name */}
            <div>
              <label className="block font-bold uppercase text-slate-800 mb-1">
                Institute / University (Optional)
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={employeeForm.institute || ""}
                  onChange={(e) =>
                    setEmployeeForm({ ...employeeForm, institute: e.target.value })
                  }
                  placeholder="e.g. SLIIT / University of Moratuwa"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-medium"
                />
              </div>
            </div>

            {/* Institute Email */}
            <div>
              <label className="block font-bold uppercase text-slate-800 mb-1">
                Institute Email (Optional)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={employeeForm.instituteEmail || ""}
                  onChange={(e) => {
                    setEmployeeForm({ ...employeeForm, instituteEmail: e.target.value });
                    if (fieldErrors.instituteEmail) validateField("instituteEmail", e.target.value);
                  }}
                  onBlur={(e) => validateField("instituteEmail", e.target.value)}
                  placeholder="student@sliit.lk"
                  className={`w-full pl-9 pr-3 py-2.5 border outline-none font-medium transition-colors ${
                    fieldErrors.instituteEmail
                      ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                      : "border-slate-300 bg-slate-50 focus:border-slate-950"
                  }`}
                />
              </div>
              {fieldErrors.instituteEmail && (
                <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{fieldErrors.instituteEmail}</span>
                </p>
              )}
            </div>

            {/* Employee Track / Category */}
            <div>
              <label className="block font-bold uppercase text-slate-800 mb-1">
                Employee Track / Category *
              </label>
              <select
                value={employeeForm.category || "DEVELOPMENT"}
                onChange={(e) => {
                  const newCat = e.target.value;
                  setEmployeeForm({
                    ...employeeForm,
                    category: newCat,
                    ...(newCat === "NON_DEVELOPMENT" ? { password: "" } : {}),
                  });
                }}
                className="w-full p-2.5 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-bold text-slate-900"
              >
                <option value="DEVELOPMENT">Development Team (Coding, UI/UX, Design & Daily Work Log)</option>
                <option value="NON_DEVELOPMENT">Non-Development Team (HR, Admin, Management, Sales)</option>
              </select>
            </div>

            {/* Employment Type */}
            <div>
              <label className="block font-bold uppercase text-slate-800 mb-1">
                Employment Status *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setEmployeeForm({
                      ...employeeForm,
                      employmentType: "PERMANENT",
                      internDuration: "",
                      internEndDate: "",
                    })
                  }
                  className={`py-2 px-3 text-center border font-bold text-xs uppercase cursor-pointer transition-all ${
                    (employeeForm.employmentType || "PERMANENT") === "PERMANENT"
                      ? "bg-slate-950 text-white border-slate-950 shadow-xs"
                      : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  Permanent Staff
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    const duration = employeeForm.internDuration || "6_MONTHS";
                    if (duration === "12_MONTHS") {
                      now.setMonth(now.getMonth() + 12);
                    } else {
                      now.setMonth(now.getMonth() + 6);
                    }
                    const calcEnd = now.toISOString().split("T")[0];
                    setEmployeeForm({
                      ...employeeForm,
                      employmentType: "INTERN",
                      internDuration: duration,
                      internEndDate: calcEnd,
                    });
                  }}
                  className={`py-2 px-3 text-center border font-bold text-xs uppercase cursor-pointer transition-all ${
                    employeeForm.employmentType === "INTERN"
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                      : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  Internship (Trainee)
                </button>
              </div>
            </div>

            {/* Internship Duration & Auto End Date (Only if INTERN) */}
            {employeeForm.employmentType === "INTERN" && (
              <div className="sm:col-span-2 p-3 bg-emerald-50/80 border border-emerald-300 space-y-3 rounded-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold uppercase text-emerald-950 text-[11px]">
                    Internship Duration & Auto-Calculated End Date
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-200 text-emerald-900 font-mono font-bold text-[10px] uppercase rounded-xs">
                    Auto-Configured
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold uppercase text-emerald-900 mb-1 text-[10px]">
                      Internship Term *
                    </label>
                    <select
                      value={employeeForm.internDuration || "6_MONTHS"}
                      onChange={(e) => {
                        const dur = e.target.value;
                        const now = new Date();
                        if (dur === "12_MONTHS") {
                          now.setMonth(now.getMonth() + 12);
                        } else {
                          now.setMonth(now.getMonth() + 6);
                        }
                        const calcEnd = now.toISOString().split("T")[0];
                        setEmployeeForm({
                          ...employeeForm,
                          internDuration: dur,
                          internEndDate: calcEnd,
                        });
                      }}
                      className="w-full p-2.5 border border-emerald-300 bg-white font-bold text-emerald-950 text-xs outline-none focus:border-emerald-600 cursor-pointer"
                    >
                      <option value="6_MONTHS">6 Months Internship</option>
                      <option value="12_MONTHS">12 Months (1 Year) Internship</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold uppercase text-emerald-900 mb-1 text-[10px]">
                      Calculated Internship End Date *
                    </label>
                    <input
                      type="date"
                      value={employeeForm.internEndDate || ""}
                      onChange={(e) => {
                        setEmployeeForm({ ...employeeForm, internEndDate: e.target.value });
                        if (fieldErrors.internEndDate) validateField("internEndDate", e.target.value);
                      }}
                      onBlur={(e) => validateField("internEndDate", e.target.value)}
                      className={`w-full p-2 border bg-white font-mono font-bold text-xs outline-none ${
                        fieldErrors.internEndDate
                          ? "border-rose-500 text-rose-950 focus:border-rose-600"
                          : "border-emerald-300 text-emerald-950 focus:border-emerald-600"
                      }`}
                    />
                    {fieldErrors.internEndDate && (
                      <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{fieldErrors.internEndDate}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Position */}
            <div>
              <label className="block font-bold uppercase text-slate-800 mb-1">
                Position *
              </label>
              <div className="relative">
                <Briefcase className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none z-10" />
                <select
                  value={
                    [
                      "Full Stack Developer",
                      "Full Stack Developer Intern",
                      "Senior Software Engineer",
                      "Software Engineer",
                      "Software Engineer Intern",
                      "Associate Software Engineer",
                      "Associate Software Engineer Intern",
                      "UI/UX Designer",
                      "UI/UX Designer Intern",
                      "Project Manager",
                      "Project Manager Intern",
                      "QA Engineer",
                      "QA Engineer Intern",
                      "DevOps Engineer",
                      "DevOps Engineer Intern",
                      "HR & Admin Specialist",
                      "HR & Admin Specialist Intern",
                    ].includes(employeeForm.position)
                      ? employeeForm.position
                      : "Others"
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "Others") {
                      setEmployeeForm({ ...employeeForm, position: "", role: "" });
                    } else {
                      const isUiUx = val.toLowerCase().includes("ui") || val.toLowerCase().includes("ux");
                      const isHrAdmin = val.toLowerCase().includes("hr") || val.toLowerCase().includes("admin");
                      setEmployeeForm({
                        ...employeeForm,
                        position: val,
                        role: val,
                        ...(isUiUx ? { category: "DEVELOPMENT" } : {}),
                        ...(isHrAdmin ? { category: "NON_DEVELOPMENT", password: "" } : {}),
                      });
                      if (fieldErrors.position) {
                        setFieldErrors((prev) => {
                          const n = { ...prev };
                          delete n.position;
                          return n;
                        });
                      }
                    }
                  }}
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-bold text-slate-900 cursor-pointer"
                >
                  <option value="Full Stack Developer">Full Stack Developer</option>
                  <option value="Full Stack Developer Intern">Full Stack Developer Intern</option>
                  <option value="Senior Software Engineer">Senior Software Engineer</option>
                  <option value="Software Engineer">Software Engineer</option>
                  <option value="Software Engineer Intern">Software Engineer Intern</option>
                  <option value="Associate Software Engineer">Associate Software Engineer</option>
                  <option value="Associate Software Engineer Intern">Associate Software Engineer Intern</option>
                  <option value="UI/UX Designer">UI/UX Designer</option>
                  <option value="UI/UX Designer Intern">UI/UX Designer Intern</option>
                  <option value="Project Manager">Project Manager</option>
                  <option value="Project Manager Intern">Project Manager Intern</option>
                  <option value="QA Engineer">QA Engineer</option>
                  <option value="QA Engineer Intern">QA Engineer Intern</option>
                  <option value="DevOps Engineer">DevOps Engineer</option>
                  <option value="DevOps Engineer Intern">DevOps Engineer Intern</option>
                  <option value="HR & Admin Specialist">HR & Admin Specialist</option>
                  <option value="HR & Admin Specialist Intern">HR & Admin Specialist Intern</option>
                  <option value="Others">Others (Type Custom Position)</option>
                </select>
              </div>

              {/* Custom Position Input field when Others is chosen */}
              {![
                "Full Stack Developer",
                "Full Stack Developer Intern",
                "Senior Software Engineer",
                "Software Engineer",
                "Software Engineer Intern",
                "Associate Software Engineer",
                "Associate Software Engineer Intern",
                "UI/UX Designer",
                "UI/UX Designer Intern",
                "Project Manager",
                "Project Manager Intern",
                "QA Engineer",
                "QA Engineer Intern",
                "DevOps Engineer",
                "DevOps Engineer Intern",
                "HR & Admin Specialist",
                "HR & Admin Specialist Intern",
              ].includes(employeeForm.position) && (
                <div className="mt-2.5">
                  <input
                    type="text"
                    required
                    value={employeeForm.position}
                    onChange={(e) => {
                      const val = e.target.value;
                      const isUiUx = val.toLowerCase().includes("ui") || val.toLowerCase().includes("ux");
                      setEmployeeForm({
                        ...employeeForm,
                        position: val,
                        role: val,
                        ...(isUiUx ? { category: "DEVELOPMENT" } : {}),
                      });
                      if (fieldErrors.position) validateField("position", val);
                    }}
                    onBlur={(e) => validateField("position", e.target.value)}
                    placeholder="Enter custom position title (e.g. Graphic Designer, Data Analyst)..."
                    className={`w-full p-2.5 border outline-none font-semibold text-xs transition-colors shadow-xs ${
                      fieldErrors.position
                        ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                        : "border-slate-300 bg-white focus:border-slate-950 text-slate-900"
                    }`}
                  />
                  {fieldErrors.position && (
                    <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{fieldErrors.position}</span>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Residential Address */}
          <div>
            <label className="block font-bold uppercase text-slate-800 mb-1">
              Residential Address *
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <textarea
                required
                rows={2}
                value={employeeForm.address}
                onChange={(e) => {
                  setEmployeeForm({ ...employeeForm, address: e.target.value });
                  if (fieldErrors.address) validateField("address", e.target.value);
                }}
                onBlur={(e) => validateField("address", e.target.value)}
                placeholder="No. 123, Main Street, Colombo 03"
                className={`w-full pl-9 pr-3 py-2.5 border outline-none font-medium resize-none transition-colors ${
                  fieldErrors.address
                    ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                    : "border-slate-300 bg-slate-50 focus:border-slate-950"
                }`}
              />
            </div>
            {fieldErrors.address && (
              <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{fieldErrors.address}</span>
              </p>
            )}
          </div>

          {!editingEmployeeId && (
            <div
              className={`p-3 border flex items-center gap-2 rounded-xs ${
                isNonDev
                  ? "bg-sky-50 border-sky-200 text-sky-900"
                  : "bg-emerald-50 border-emerald-200 text-emerald-800"
              }`}
            >
              <span className="text-[11px] font-medium">
                {isNonDev
                  ? "Upon saving, an automated onboarding confirmation email with registration details will be sent to the employee's personal/work email (No portal login credentials needed)."
                  : "Upon saving, an automated welcome email with the raw password will be sent to the employee's personal/work email."}
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="px-5 py-2.5 border border-slate-300 text-slate-800 font-bold uppercase text-[11px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 disabled:bg-slate-600 text-white font-bold uppercase text-[11px] shadow-md cursor-pointer transition-all"
            >
              {submitting ? "Processing..." : editingEmployeeId ? "Update Employee" : "Register & Dispatch Email"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
