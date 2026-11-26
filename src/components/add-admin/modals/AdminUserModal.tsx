"use client";

import React, { useState } from "react";
import {
  Eye,
  EyeOff,
  AlertCircle,
  X,
  Check,
  ShieldCheck,
  Building2,
  GraduationCap,
  UserPlus,
  Layers,
} from "lucide-react";
import { validateName, validateEmail, validatePassword } from "@/lib/validation";
import {
  ADMIN_DASHBOARDS,
  ADMIN_FEATURES,
  ACADEMY_FEATURE_IDS,
  ALL_FEATURE_IDS,
  INNOVATIONS_FEATURE_IDS,
  ROLE_DEFAULT_DASHBOARDS,
  ROLE_DEFAULT_FEATURES,
  AdminDashboardId,
} from "@/lib/adminPermissions";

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
  const [activeDashboardTab, setActiveDashboardTab] = useState<AdminDashboardId>("innovations");

  if (!showAdminModal) return null;
  const isEditing = Boolean(editingAdminId);

  const selectedDashboards: string[] = Array.isArray(adminForm.allowedDashboards)
    ? adminForm.allowedDashboards
    : ROLE_DEFAULT_DASHBOARDS[adminForm.role] || ["innovations", "academy"];

  const selectedFeatures: string[] = Array.isArray(adminForm.allowedFeatures)
    ? adminForm.allowedFeatures
    : ROLE_DEFAULT_FEATURES[adminForm.role] || ALL_FEATURE_IDS;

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

  const toggleDashboardAccess = (dashId: AdminDashboardId) => {
    const isCurrentlyEnabled = selectedDashboards.includes(dashId);
    const dashFeatureIds = ADMIN_FEATURES.filter((f) => f.dashboard === dashId).map((f) => f.id);

    let nextDashboards: string[];
    let nextFeatures: string[];

    if (isCurrentlyEnabled) {
      nextDashboards = selectedDashboards.filter((d) => d !== dashId);
      nextFeatures = selectedFeatures.filter((fid) => !dashFeatureIds.includes(fid));
    } else {
      nextDashboards = [...selectedDashboards, dashId];
      // When enabling a dashboard, auto-select its default features for the current role (or all features of that dashboard)
      const roleDefaultsForDash = (ROLE_DEFAULT_FEATURES[adminForm.role] || ALL_FEATURE_IDS).filter(
        (fid) => dashFeatureIds.includes(fid)
      );
      const featuresToAdd =
        roleDefaultsForDash.length > 0 ? roleDefaultsForDash : dashFeatureIds;
      nextFeatures = Array.from(new Set([...selectedFeatures, ...featuresToAdd]));
      setActiveDashboardTab(dashId);
    }

    setAdminForm({
      ...adminForm,
      allowedDashboards: nextDashboards,
      allowedFeatures: nextFeatures,
    });

    if (nextDashboards.length > 0 && errors.access) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.access;
        return copy;
      });
    }
  };

  const toggleFeatureAccess = (featureId: string, dashId: AdminDashboardId) => {
    const isChecked = selectedFeatures.includes(featureId);
    const nextFeatures = isChecked
      ? selectedFeatures.filter((id) => id !== featureId)
      : [...selectedFeatures, featureId];

    const dashFeatureIds = ADMIN_FEATURES.filter((f) => f.dashboard === dashId).map((f) => f.id);
    const hasAnyFeatureInDash = dashFeatureIds.some((id) => nextFeatures.includes(id));

    let nextDashboards = [...selectedDashboards];
    if (hasAnyFeatureInDash && !nextDashboards.includes(dashId)) {
      nextDashboards.push(dashId);
    } else if (!hasAnyFeatureInDash && nextDashboards.includes(dashId)) {
      nextDashboards = nextDashboards.filter((d) => d !== dashId);
    }

    setAdminForm({
      ...adminForm,
      allowedDashboards: nextDashboards,
      allowedFeatures: nextFeatures,
    });

    if (nextFeatures.length > 0 && errors.access) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.access;
        return copy;
      });
    }
  };

  const toggleAllFeaturesForDashboard = (dashId: AdminDashboardId) => {
    const dashFeatureIds = ADMIN_FEATURES.filter((f) => f.dashboard === dashId).map((f) => f.id);
    const allSelected = dashFeatureIds.every((id) => selectedFeatures.includes(id));

    let nextFeatures: string[];
    let nextDashboards = [...selectedDashboards];

    if (allSelected) {
      nextFeatures = selectedFeatures.filter((id) => !dashFeatureIds.includes(id));
      nextDashboards = nextDashboards.filter((d) => d !== dashId);
    } else {
      nextFeatures = Array.from(new Set([...selectedFeatures, ...dashFeatureIds]));
      if (!nextDashboards.includes(dashId)) {
        nextDashboards.push(dashId);
      }
    }

    setAdminForm({
      ...adminForm,
      allowedDashboards: nextDashboards,
      allowedFeatures: nextFeatures,
    });
  };

  const applyRolePreset = (roleName: string) => {
    const defaultDashboards = ROLE_DEFAULT_DASHBOARDS[roleName] || ["innovations"];
    const defaultFeatures = ROLE_DEFAULT_FEATURES[roleName] || ALL_FEATURE_IDS;
    setAdminForm({
      ...adminForm,
      role: roleName,
      allowedDashboards: [...defaultDashboards],
      allowedFeatures: [...defaultFeatures],
    });
    if (defaultDashboards.length > 0) {
      setActiveDashboardTab(defaultDashboards[0]);
    }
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

    if (selectedDashboards.length === 0 || selectedFeatures.length === 0) {
      newErrors.access =
        "Please select at least 1 Dashboard and 1 Feature/Page that this admin can access.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    handleSaveAdmin(e);
  };

  const getDashboardIcon = (id: AdminDashboardId) => {
    if (id === "innovations") return Building2;
    if (id === "academy") return GraduationCap;
    return UserPlus;
  };

  const getDashboardFeatureStats = (dashId: AdminDashboardId) => {
    const dashFeatures = ADMIN_FEATURES.filter((f) => f.dashboard === dashId);
    const enabledCount = dashFeatures.filter((f) => selectedFeatures.includes(f.id)).length;
    return {
      total: dashFeatures.length,
      enabled: enabledCount,
      features: dashFeatures,
    };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[1px]">
      <div className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-2xl max-h-[92vh] shadow-xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">
              {isEditing ? "Edit Admin User & Access Permissions" : "Register New Admin & Assign Access"}
            </h3>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              Select which dashboards and specific feature pages this administrator can access.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setErrors({});
              setShowAdminModal(false);
            }}
            className="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-lg hover:bg-zinc-200/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={onSubmit}
          noValidate
          className="p-6 space-y-5 text-left text-xs overflow-y-auto flex-1"
        >
          {/* 01. Account Credentials & Role */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                placeholder="e.g. Kasun Perera"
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
                Password{" "}
                {isEditing ? (
                  <span className="text-zinc-400">(Optional — min 6 chars)</span>
                ) : (
                  <span className="text-rose-500">* (min 6 chars)</span>
                )}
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
                    isEditing ? "Leave blank to keep current password" : "••••••••••••"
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
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
              <label className="block font-medium text-zinc-700 mb-1">
                Role Template <span className="text-rose-500">*</span>
              </label>
              <select
                value={adminForm.role}
                onChange={(e) => applyRolePreset(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-medium text-zinc-900"
              >
                <option value="Admin">Admin</option>
                <option value="HR Manager">HR Manager</option>
                <option value="Super Admin">Super Admin</option>
              </select>
            </div>
          </div>

          {/* 02. Step 1: Select Accessible Dashboards / Workspaces */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#0090ff]" />
                <span className="font-semibold text-zinc-900">
                  01 · Select Accessible Dashboards (Workspaces)
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#f4f4f2] border border-zinc-200/80 text-[10px] font-semibold text-zinc-700">
                  {selectedDashboards.length} / {ADMIN_DASHBOARDS.length} Dashboards
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const allSelected =
                    selectedDashboards.length === ADMIN_DASHBOARDS.length &&
                    selectedFeatures.length === ALL_FEATURE_IDS.length;
                  setAdminForm({
                    ...adminForm,
                    allowedDashboards: allSelected
                      ? []
                      : ADMIN_DASHBOARDS.map((d) => d.id),
                    allowedFeatures: allSelected ? [] : [...ALL_FEATURE_IDS],
                  });
                }}
                className="px-2.5 py-0.5 text-[10px] font-medium rounded-full bg-[#f4f4f2] border border-zinc-200 text-zinc-700 hover:text-zinc-900 cursor-pointer"
              >
                {selectedDashboards.length === ADMIN_DASHBOARDS.length &&
                selectedFeatures.length === ALL_FEATURE_IDS.length
                  ? "Unselect All Dashboards"
                  : "Enable All Dashboards"}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {ADMIN_DASHBOARDS.map((dash) => {
                const Icon = getDashboardIcon(dash.id);
                const isEnabled = selectedDashboards.includes(dash.id);
                const stats = getDashboardFeatureStats(dash.id);

                return (
                  <div
                    key={dash.id}
                    onClick={() => setActiveDashboardTab(dash.id)}
                    className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 transition-all cursor-pointer ${
                      isEnabled
                        ? "bg-white border-zinc-900 shadow-2xs"
                        : "bg-[#f8f8f7] border-zinc-200/80 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            dash.id === "academy"
                              ? "bg-[#0090ff] text-white"
                              : dash.id === "admins"
                              ? "bg-purple-600 text-white"
                              : "bg-[#111111] text-white"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-zinc-900 truncate">
                            {dash.label}
                          </div>
                          <div className="text-[10px] text-zinc-500">
                            {stats.enabled} / {stats.total} pages
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleDashboardAccess(dash.id);
                        }}
                        title={isEnabled ? "Disable Dashboard" : "Enable Dashboard"}
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-all cursor-pointer ${
                          isEnabled
                            ? "bg-[#111111] border-[#111111] text-white"
                            : "bg-white border-zinc-300 text-transparent"
                        }`}
                      >
                        <Check className="w-3 h-3" />
                      </button>
                    </div>

                    <p className="text-[10.5px] text-zinc-500 leading-snug line-clamp-2">
                      {dash.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 03. Step 2: Select Specific Features / Pages per Dashboard */}
          <div className="bg-[#f8f8f7] border border-zinc-200/80 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-zinc-700" />
                <span className="font-semibold text-zinc-900">
                  02 · Accessible Pages &amp; Features inside Each Dashboard
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white border border-zinc-200/80 text-[10px] font-semibold text-zinc-700">
                  {selectedFeatures.length} / {ADMIN_FEATURES.length} Total Pages
                </span>
              </div>

              <button
                type="button"
                onClick={() => applyRolePreset(adminForm.role)}
                className="px-2.5 py-0.5 text-[10px] font-medium rounded-full bg-white border border-zinc-200 text-zinc-600 hover:text-zinc-900 cursor-pointer transition-colors"
              >
                Reset to {adminForm.role} Default
              </button>
            </div>

            {/* Dashboard Filter Tabs inside Feature Selector */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 pb-2.5">
              <div className="inline-flex flex-wrap items-center gap-1 bg-white p-1 rounded-full border border-zinc-200/80">
                {ADMIN_DASHBOARDS.map((dash) => {
                  const stats = getDashboardFeatureStats(dash.id);
                  const isActive = activeDashboardTab === dash.id;
                  return (
                    <button
                      key={dash.id}
                      type="button"
                      onClick={() => setActiveDashboardTab(dash.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                        isActive
                          ? "bg-[#111111] text-white font-semibold"
                          : "text-zinc-600 hover:text-zinc-900"
                      }`}
                    >
                      <span>{dash.label}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                          isActive ? "bg-white/20 text-white" : "bg-[#f4f4f2] text-zinc-600"
                        }`}
                      >
                        {stats.enabled}/{stats.total}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => toggleAllFeaturesForDashboard(activeDashboardTab)}
                className="px-2.5 py-1 text-[10px] font-semibold rounded-full bg-white border border-zinc-200 text-zinc-700 hover:text-zinc-900 cursor-pointer"
              >
                {(() => {
                  const st = getDashboardFeatureStats(activeDashboardTab);
                  return st.enabled === st.total
                    ? "Unselect All in This Dashboard"
                    : "Select All in This Dashboard";
                })()}
              </button>
            </div>

            {/* Feature Checkboxes for the Active Dashboard Tab */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-0.5">
              {getDashboardFeatureStats(activeDashboardTab).features.map((feat) => {
                const isChecked = selectedFeatures.includes(feat.id);
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => toggleFeatureAccess(feat.id, feat.dashboard)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-left transition-all cursor-pointer ${
                      isChecked
                        ? "bg-white border-zinc-900 text-zinc-900 font-medium shadow-2xs"
                        : "bg-transparent border-zinc-200/70 text-zinc-500 hover:bg-white/60"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[11px]">{feat.label}</div>
                      <div className="text-[9.5px] text-zinc-400">{feat.group}</div>
                    </div>
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                        isChecked
                          ? "bg-[#111111] border-[#111111] text-white"
                          : "border-zinc-300 bg-white"
                      }`}
                    >
                      {isChecked && <Check className="w-2.5 h-2.5" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {errors.access && (
              <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 pt-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.access}</span>
              </p>
            )}
          </div>

          {/* Footer Submit Actions */}
          <div className="flex items-center justify-between gap-2.5 pt-3 border-t border-zinc-200/80">
            <span className="text-[11px] text-zinc-500">
              Saves <strong className="text-zinc-800">{selectedDashboards.length}</strong> dashboards
              &amp; <strong className="text-zinc-800">{selectedFeatures.length}</strong> pages to
              MongoDB
            </span>

            <div className="flex items-center gap-2">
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
                {isEditing ? "Save Permissions" : "Create Admin"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
