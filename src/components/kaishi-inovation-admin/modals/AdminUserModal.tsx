"use client";

import React, { useState } from "react";
import { Eye, EyeOff, AlertCircle } from "lucide-react";
import { validateName, validateEmail, validatePassword } from "@/lib/validation";

interface AdminUserModalProps {
  showAdminModal: boolean;
  setShowAdminModal: (show: boolean) => void;
  editingAdminId?: string | null;
  adminForm: any;
  setAdminForm: React.Dispatch<React.SetStateAction<any>>;
  handleSaveAdmin: (e: React.FormEvent) => void;
}

export default function AdminUserModal({
  showAdminModal,
  setShowAdminModal,
  editingAdminId,
  adminForm,
  setAdminForm,
  handleSaveAdmin,
}: AdminUserModalProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  if (!showAdminModal) return null;
  const isEditing = Boolean(editingAdminId);

  const validateField = (field: string, value: string) => {
    let err: string | null = null;
    if (field === "name") {
      err = validateName(value, "Full Name", 2);
    } else if (field === "email") {
      err = validateEmail(value, "Email Address");
    } else if (field === "password") {
      err = validatePassword(value, !isEditing, 6);
    }
    setErrors((prev) => {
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
    const nameErr = validateName(adminForm.name, "Full Name", 2);
    const emailErr = validateEmail(adminForm.email, "Email Address");
    const passErr = validatePassword(adminForm.password, !isEditing, 6);

    const newErrors: { [key: string]: string } = {};
    if (nameErr) newErrors.name = nameErr;
    if (emailErr) newErrors.email = emailErr;
    if (passErr) newErrors.password = passErr;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    handleSaveAdmin(e);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-white border border-slate-300 p-6 sm:p-8 w-full max-w-md shadow-2xl space-y-6">
        <h3 className="text-xl sm:text-2xl font-black uppercase text-slate-950">
          {isEditing ? "Edit Admin User" : "Add New Admin User"}
        </h3>
        <form
          onSubmit={onSubmit}
          noValidate
          className="space-y-4 text-left text-xs"
        >
          <div>
            <label className="block font-bold uppercase mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={adminForm.name}
              onChange={(e) => {
                setAdminForm({ ...adminForm, name: e.target.value });
                if (errors.name) validateField("name", e.target.value);
              }}
              onBlur={(e) => validateField("name", e.target.value)}
              placeholder="e.g. John Doe"
              className={`w-full p-3 border outline-none font-medium transition-colors ${
                errors.name
                  ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                  : "border-slate-300 bg-slate-50 focus:border-slate-950 text-slate-900"
              }`}
            />
            {errors.name && (
              <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block font-bold uppercase mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={adminForm.email}
              onChange={(e) => {
                setAdminForm({ ...adminForm, email: e.target.value });
                if (errors.email) validateField("email", e.target.value);
              }}
              onBlur={(e) => validateField("email", e.target.value)}
              placeholder="admin@kaishiinnovations.com"
              className={`w-full p-3 border outline-none font-medium transition-colors ${
                errors.email
                  ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                  : "border-slate-300 bg-slate-50 focus:border-slate-950 text-slate-900"
              }`}
            />
            {errors.email && (
              <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.email}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block font-bold uppercase mb-1">
              Password {isEditing ? "(Optional — min 6 chars)" : "* (min 6 chars)"}
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required={!isEditing}
                value={adminForm.password}
                onChange={(e) => {
                  setAdminForm({ ...adminForm, password: e.target.value });
                  if (errors.password) validateField("password", e.target.value);
                }}
                onBlur={(e) => validateField("password", e.target.value)}
                placeholder={
                  isEditing
                    ? "Leave blank to keep current password"
                    : "••••••••••••"
                }
                className={`w-full p-3 pr-10 border outline-none font-medium transition-colors ${
                  errors.password
                    ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                    : "border-slate-300 bg-slate-50 focus:border-slate-950 text-slate-900"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-950 transition-colors p-1"
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4 text-slate-600" />
                ) : (
                  <Eye className="w-4 h-4 text-slate-600" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.password}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block font-bold uppercase mb-1">Role *</label>
            <select
              value={adminForm.role}
              onChange={(e) =>
                setAdminForm({ ...adminForm, role: e.target.value })
              }
              className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-bold text-slate-900"
            >
              <option value="Admin">Admin</option>
              <option value="HR Manager">HR Manager</option>
              <option value="Super Admin">Super Admin</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setShowAdminModal(false);
              }}
              className="px-5 py-2.5 border border-slate-300 text-slate-800 font-bold uppercase text-[11px] hover:bg-slate-100 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 text-white font-bold uppercase text-[11px] shadow-md transition-all cursor-pointer"
            >
              {isEditing ? "Update User" : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
