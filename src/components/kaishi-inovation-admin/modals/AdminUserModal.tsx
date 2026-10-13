"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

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

  if (!showAdminModal) return null;
  const isEditing = Boolean(editingAdminId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-white border border-slate-300 p-6 sm:p-8 w-full max-w-md shadow-2xl space-y-6">
        <h3 className="text-xl sm:text-2xl font-black uppercase text-slate-950">
          {isEditing ? "Edit Admin User" : "Add New Admin User"}
        </h3>
        <form
          onSubmit={handleSaveAdmin}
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
              onChange={(e) =>
                setAdminForm({ ...adminForm, name: e.target.value })
              }
              placeholder="e.g. John Doe"
              className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-medium text-slate-900"
            />
          </div>

          <div>
            <label className="block font-bold uppercase mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={adminForm.email}
              onChange={(e) =>
                setAdminForm({ ...adminForm, email: e.target.value })
              }
              placeholder="admin@kaishiinnovations.com"
              className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-medium text-slate-900"
            />
          </div>

          <div>
            <label className="block font-bold uppercase mb-1">
              Password {isEditing ? "(Optional)" : "*"}
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required={!isEditing}
                value={adminForm.password}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, password: e.target.value })
                }
                placeholder={
                  isEditing
                    ? "Leave blank to keep current password"
                    : "••••••••••••"
                }
                className="w-full p-3 pr-10 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-medium text-slate-900"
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
              onClick={() => setShowAdminModal(false)}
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
