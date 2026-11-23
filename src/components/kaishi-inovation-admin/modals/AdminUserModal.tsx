"use client";

import React, { useState } from "react";
import { Eye, EyeOff, AlertCircle, X } from "lucide-react";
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[1px]">
      <div className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
        <div className="px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-900">
            {isEditing ? "Edit Admin User" : "Add New Admin User"}
          </h3>
          <button
            type="button"
            onClick={() => {
              setErrors({});
              setShowAdminModal(false);
            }}
            className="p-1 text-zinc-400 hover:text-zinc-900 rounded-md hover:bg-zinc-200/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={onSubmit}
          noValidate
          className="p-6 space-y-4 text-left text-xs"
        >
          <div>
            <label className="block font-medium text-zinc-700 mb-1">
              Full Name <span className="text-rose-500">*</span>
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
              className={`w-full px-3.5 py-2.5 border rounded-lg outline-none font-normal transition-colors ${
                errors.name
                  ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                  : "border-zinc-200 bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 text-zinc-900"
              }`}
            />
            {errors.name && (
              <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block font-medium text-zinc-700 mb-1">
              Email Address <span className="text-rose-500">*</span>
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
              className={`w-full px-3.5 py-2.5 border rounded-lg outline-none font-normal transition-colors ${
                errors.email
                  ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                  : "border-zinc-200 bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 text-zinc-900"
              }`}
            />
            {errors.email && (
              <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.email}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block font-medium text-zinc-700 mb-1">
              Password {isEditing ? <span className="text-zinc-400">(Optional — min 6 chars)</span> : <span className="text-rose-500">* (min 6 chars)</span>}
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
                className={`w-full px-3.5 py-2.5 pr-9 border rounded-lg outline-none font-normal transition-colors ${
                  errors.password
                    ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                    : "border-zinc-200 bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 text-zinc-900"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900 transition-colors p-1"
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.password}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block font-medium text-zinc-700 mb-1">Role <span className="text-rose-500">*</span></label>
            <select
              value={adminForm.role}
              onChange={(e) =>
                setAdminForm({ ...adminForm, role: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-medium text-zinc-900"
            >
              <option value="Admin">Admin</option>
              <option value="HR Manager">HR Manager</option>
              <option value="Super Admin">Super Admin</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-200/80">
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setShowAdminModal(false);
              }}
              className="px-4 py-2 border border-zinc-200 rounded-full text-zinc-600 font-medium text-xs hover:bg-zinc-100 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs rounded-full shadow-2xs transition-all cursor-pointer"
            >
              {isEditing ? "Update User" : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
