"use client";

import React, { useState } from "react";
import { X, FolderGit2, Loader2, Users, Check, CheckSquare, Plus, Trash2, UserCheck, AlertCircle } from "lucide-react";
import Toast, { ToastType } from "../Toast";
import { validateRequiredText, validateUrl, validateDate } from "@/lib/validation";

interface OngoingProjectModalProps {
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  editingProjectId: string | null;
  form: {
    title: string;
    description: string;
    assignedEmployees: string[];
    mainTasks?: {
      _id?: string;
      title: string;
      description?: string;
      status?: string;
      assignedEmployees?: string[];
    }[];
    status: "On track" | "At risk" | "Completed" | "On hold";
    progress: number;
    myRole: string;
    nextMilestone: string;
    milestoneDate: string;
    githubRepo: string;
  };
  setForm: React.Dispatch<React.SetStateAction<any>>;
  handleSave: (e: React.FormEvent) => void;
  submitting: boolean;
  employees: any[];
}

export default function OngoingProjectModal({
  showModal,
  setShowModal,
  editingProjectId,
  form,
  setForm,
  handleSave,
  submitting,
  employees,
}: OngoingProjectModalProps) {
  const [newMainTaskInput, setNewMainTaskInput] = useState("");
  const [newMainTaskTargetDate, setNewMainTaskTargetDate] = useState("");
  const [selectedEmpsForNewTask, setSelectedEmpsForNewTask] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});

  const [toast, setToast] = useState<{ show: boolean; message: string; type: ToastType }>({
    show: false,
    message: "",
    type: "error",
  });

  const showToast = (message: string, type: ToastType = "error") => {
    setToast({ show: true, message, type });
  };

  if (!showModal) return null;

  const validateField = (field: string, val: any) => {
    let err: string | null = null;
    if (field === "title") {
      err = validateRequiredText(val, "Project Name / Title", 3);
    } else if (field === "githubRepo") {
      err = validateUrl(val, false, "GitHub Repository URL");
    } else if (field === "milestoneDate") {
      err = validateDate(val, "Milestone Date", false);
    } else if (field === "progress") {
      const p = Number(val);
      if (isNaN(p) || p < 0 || p > 100) err = "Progress must be a percentage between 0 and 100.";
    }

    setFieldErrors((prev) => {
      const next = { ...prev };
      if (err) next[field] = err;
      else delete next[field];
      return next;
    });
    return err;
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { [key: string]: string } = {};

    const titleErr = validateRequiredText(form.title, "Project Name / Title", 3);
    if (titleErr) errors.title = titleErr;

    const prog = Number(form.progress);
    if (isNaN(prog) || prog < 0 || prog > 100) {
      errors.progress = "Progress must be between 0 and 100.";
    }

    if (form.githubRepo) {
      const gitErr = validateUrl(form.githubRepo, false, "GitHub Repository URL");
      if (gitErr) errors.githubRepo = gitErr;
    }

    if (form.milestoneDate) {
      const dateErr = validateDate(form.milestoneDate, "Milestone Date", false);
      if (dateErr) errors.milestoneDate = dateErr;
    }

    if (!form.assignedEmployees || form.assignedEmployees.length === 0) {
      errors.assignedEmployees = "Please assign at least one team member to this ongoing project.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      showToast("Please resolve all input validation errors before saving.", "error");
      return;
    }

    setFieldErrors({});
    handleSave(e);
  };

  const addMainTask = () => {
    if (!newMainTaskInput.trim()) {
      showToast("Please enter a title for the Main Task.", "warning");
      return;
    }

    if (!newMainTaskTargetDate) {
      showToast("Target Date is compulsory! Please select a Target Date for the Main Task.", "warning");
      return;
    }

    const todayStr = new Date().toISOString().split("T")[0];

    if (newMainTaskTargetDate < todayStr) {
      showToast(`Main Task target date (${newMainTaskTargetDate}) cannot be in the past (must be today ${todayStr} or a future date).`, "warning");
      return;
    }

    if (form.milestoneDate && newMainTaskTargetDate > form.milestoneDate) {
      showToast(`Main Task target date (${newMainTaskTargetDate}) cannot be later than Project target completion date (${form.milestoneDate}).`, "warning");
      return;
    }

    setForm((prev: any) => ({
      ...prev,
      mainTasks: [
        ...(prev.mainTasks || []),
        {
          title: newMainTaskInput.trim(),
          status: "In Progress",
          targetDate: newMainTaskTargetDate,
          assignedEmployees: selectedEmpsForNewTask.length > 0 ? selectedEmpsForNewTask : [],
        },
      ],
    }));
    setNewMainTaskInput("");
    setNewMainTaskTargetDate("");
    setSelectedEmpsForNewTask([]);
  };

  const removeMainTask = (index: number) => {
    setForm((prev: any) => ({
      ...prev,
      mainTasks: (prev.mainTasks || []).filter((_: any, i: number) => i !== index),
    }));
  };

  const toggleTaskEmployeeAssignment = (taskIndex: number, empId: string) => {
    setForm((prev: any) => {
      const updatedTasks = [...(prev.mainTasks || [])];
      const task = updatedTasks[taskIndex];
      const currentAssigned = task.assignedEmployees || [];
      const isAssigned = currentAssigned.includes(empId);
      const newAssigned = isAssigned
        ? currentAssigned.filter((id: string) => id !== empId)
        : [...currentAssigned, empId];

      updatedTasks[taskIndex] = { ...task, assignedEmployees: newAssigned };
      return { ...prev, mainTasks: updatedTasks };
    });
  };

  const toggleEmployee = (empId: string) => {
    setForm((prev: any) => {
      const current = prev.assignedEmployees || [];
      const updated = current.includes(empId)
        ? current.filter((id: string) => id !== empId)
        : [...current, empId];
      return { ...prev, assignedEmployees: updated };
    });
  };

  const devEmployees = employees.filter((emp) => {
    const pos = String(emp.position || emp.role || "").toUpperCase();
    const isUiUx = pos.includes("UI") || pos.includes("UX");
    return emp.category === "DEVELOPMENT" || emp.category !== "NON_DEVELOPMENT" || isUiUx;
  });

  const toggleAllEmployees = () => {
    setForm((prev: any) => {
      const current = prev.assignedEmployees || [];
      if (current.length === devEmployees.length) {
        return { ...prev, assignedEmployees: [] };
      } else {
        return {
          ...prev,
          assignedEmployees: devEmployees.map((emp) => emp.id || emp._id),
        };
      }
    });
  };

  const projectAssignedEmpList = devEmployees.filter((emp) =>
    (form.assignedEmployees || []).includes(emp.id || emp._id)
  );

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-[1px] overflow-hidden">
      <div className="bg-white border border-zinc-200/90 w-full max-w-5xl max-h-[92vh] shadow-xl overflow-hidden flex flex-col rounded-2xl">
        {/* Header */}
        <div className="bg-[#f8f8f7] px-6 py-4 flex items-center justify-between shrink-0 border-b border-zinc-200/80">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#111111] text-white flex items-center justify-center">
              <FolderGit2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm sm:text-base text-zinc-900">
                {editingProjectId ? "Edit Ongoing Project" : "Create New Ongoing Project"}
              </h3>
              <p className="text-xs text-zinc-500">
                Configure project parameters, assign team members, and define main tasks / epics.
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowModal(false)}
            className="text-zinc-400 hover:text-zinc-900 p-1.5 rounded-lg hover:bg-zinc-200/60 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body - Scrollable */}
        <form onSubmit={onSubmit} noValidate className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {/* Top Row: Title, Status, Progress */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6 space-y-1">
              <label className="block font-medium text-zinc-700">
                Project Name / Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Kaishi Mobile & Web App"
                value={form.title}
                onChange={(e) => {
                  setForm({ ...form, title: e.target.value });
                  if (fieldErrors.title) validateField("title", e.target.value);
                }}
                onBlur={(e) => validateField("title", e.target.value)}
                className={`w-full px-3.5 py-2.5 border font-medium outline-none rounded-lg transition-colors ${
                  fieldErrors.title
                    ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                    : "bg-[#f8f8f7] border-zinc-200 text-zinc-900 focus:bg-white focus:border-zinc-900"
                }`}
              />
              {fieldErrors.title && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{fieldErrors.title}</span>
                </p>
              )}
            </div>

            <div className="md:col-span-3 space-y-1">
              <label className="block font-medium text-zinc-700">
                Project Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                className="w-full px-3.5 py-2.5 bg-[#f8f8f7] border border-zinc-200 font-medium text-zinc-900 focus:bg-white focus:border-zinc-900 outline-none rounded-lg"
              >
                <option value="On track">On track</option>
                <option value="At risk">At risk</option>
                <option value="Completed">Completed</option>
                <option value="On hold">On hold</option>
              </select>
            </div>

            <div className="md:col-span-3 space-y-1">
              <label className="block font-medium text-zinc-700">
                Overall Progress (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.progress}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setForm({ ...form, progress: val });
                  if (fieldErrors.progress) validateField("progress", val);
                }}
                onBlur={(e) => validateField("progress", e.target.value)}
                className={`w-full px-3.5 py-2.5 border font-medium outline-none rounded-lg transition-colors ${
                  fieldErrors.progress
                    ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                    : "bg-[#f8f8f7] border-zinc-200 text-zinc-900 focus:bg-white focus:border-zinc-900"
                }`}
              />
              {fieldErrors.progress && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{fieldErrors.progress}</span>
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="block font-medium text-zinc-700">
              Description & Scope
            </label>
            <textarea
              rows={3}
              placeholder="Detailed explanation of the project goals, tech stack, and deliverables..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full p-3.5 bg-[#f8f8f7] border border-zinc-200 font-normal text-zinc-900 focus:bg-white focus:border-zinc-900 outline-none rounded-lg resize-none"
            />
          </div>

          {/* Assign Employees Section */}
          <div className="space-y-3 bg-[#f8f8f7] p-4 border border-zinc-200/80 rounded-xl">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-zinc-500" />
                <span>Assign Team Members to Project</span>
                <span className="bg-zinc-200/80 text-zinc-800 text-[11px] font-medium px-2 py-0.5 rounded-full">
                  {form.assignedEmployees?.length || 0} Selected
                </span>
              </label>
              {devEmployees.length > 0 && (
                <button
                  type="button"
                  onClick={toggleAllEmployees}
                  className="text-xs font-medium text-[#0090ff] hover:underline cursor-pointer"
                >
                  {form.assignedEmployees?.length === devEmployees.length
                    ? "Deselect All"
                    : "Select All Employees"}
                </button>
              )}
            </div>
            {fieldErrors.assignedEmployees && (
              <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{fieldErrors.assignedEmployees}</span>
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-0.5">
              {devEmployees.length === 0 ? (
                <div className="col-span-full text-zinc-400 text-xs italic text-center py-4">
                  No registered development employees found.
                </div>
              ) : (
                devEmployees.map((emp) => {
                  const empId = emp.id || emp._id;
                  const isSelected = form.assignedEmployees?.includes(empId);
                  return (
                    <div
                      key={empId}
                      onClick={() => toggleEmployee(empId)}
                      className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-all ${
                        isSelected
                          ? "bg-[#111111] text-white border-[#111111]"
                          : "bg-white border-zinc-200 hover:border-zinc-300 text-zinc-900"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                            isSelected
                              ? "bg-white text-zinc-900 border-white"
                              : "border-zinc-300 bg-white"
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </div>
                        <div className="truncate">
                          <div className={`text-xs font-medium ${isSelected ? "text-white" : "text-zinc-900"}`}>
                            {emp.name}
                          </div>
                          <div className={`text-[10px] truncate ${isSelected ? "text-zinc-300" : "text-zinc-400"}`}>
                            {emp.position || emp.role}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* EXISTING MAIN TASKS / EPICS LIST (New tasks are added via the dedicated Add Task modal) */}
          {form.mainTasks && form.mainTasks.length > 0 && (
            <div className="space-y-3 bg-[#f8f8f7] p-4 border border-zinc-200/80 rounded-xl">
              <div className="flex items-center justify-between border-b border-zinc-200/70 pb-2.5">
                <label className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-zinc-500" />
                  <span>Current Project Tasks</span>
                  <span className="bg-zinc-200/80 text-zinc-700 text-[11px] font-medium px-2 py-0.5 rounded-full">
                    {form.mainTasks.length} Tasks
                  </span>
                </label>
              </div>

              <div className="space-y-2.5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {form.mainTasks.map((mt: any, idx: number) => {
                    const taskAssignedEmpIds: string[] = mt.assignedEmployees || [];
                    const todayStr = new Date().toISOString().split("T")[0];
                    return (
                      <div
                        key={idx}
                        className="p-3.5 bg-white border border-zinc-200 rounded-lg space-y-2.5 relative"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-col gap-1 flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded bg-[#f4f4f2] text-zinc-700 font-semibold text-[11px] flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <input
                                type="text"
                                value={mt.title || ""}
                                placeholder="Task title..."
                                onChange={(e) => {
                                  const newTitle = e.target.value;
                                  setForm((prev: any) => {
                                    const updated = [...(prev.mainTasks || [])];
                                    updated[idx] = { ...updated[idx], title: newTitle };
                                    return { ...prev, mainTasks: updated };
                                  });
                                }}
                                className="flex-1 min-w-0 px-2 py-1 bg-[#f8f8f7] hover:bg-white focus:bg-white border border-zinc-200/80 focus:border-zinc-400 rounded-md font-medium text-zinc-900 text-xs outline-none transition-colors"
                              />
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[11px] text-zinc-400">Target Date:</span>
                              <input
                                type="date"
                                value={mt.targetDate || ""}
                                min={todayStr}
                                max={form.milestoneDate || undefined}
                                onChange={(e) => {
                                  const newDate = e.target.value;
                                  if (newDate && newDate < todayStr) {
                                    showToast(`Task target date (${newDate}) cannot be in the past.`, "warning");
                                    return;
                                  }
                                  if (newDate && form.milestoneDate && newDate > form.milestoneDate) {
                                    showToast(`Task target date (${newDate}) cannot exceed Project completion date (${form.milestoneDate}).`, "warning");
                                    return;
                                  }
                                  setForm((prev: any) => {
                                    const updated = [...(prev.mainTasks || [])];
                                    updated[idx] = { ...updated[idx], targetDate: newDate };
                                    return { ...prev, mainTasks: updated };
                                  });
                                }}
                                className="px-2 py-0.5 bg-[#f8f8f7] border border-zinc-200 text-xs font-medium text-zinc-900 rounded outline-none"
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeMainTask(idx)}
                            className="p-1 text-zinc-400 hover:text-rose-600 cursor-pointer transition-colors"
                            title="Remove Task"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="pt-2 border-t border-zinc-100">
                          <div className="text-[11px] text-zinc-400 mb-1.5 flex items-center justify-between">
                            <span>Assigned Employees</span>
                            <span className="text-zinc-700 font-medium">
                              {taskAssignedEmpIds.length === 0
                                ? "All Team Members"
                                : `${taskAssignedEmpIds.length} Assigned`}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1">
                            {employees.map((emp) => {
                              const empId = emp.id || emp._id;
                              const isProjectAssigned = (form.assignedEmployees || []).includes(empId);
                              if (!isProjectAssigned) return null;

                              const isTaskAssigned = taskAssignedEmpIds.includes(empId);

                              return (
                                <button
                                  key={empId}
                                  type="button"
                                  onClick={() => toggleTaskEmployeeAssignment(idx, empId)}
                                  className={`px-2 py-0.5 text-[11px] font-medium rounded-full border transition-all cursor-pointer flex items-center gap-1 ${
                                    isTaskAssigned
                                      ? "bg-[#111111] text-white border-[#111111]"
                                      : "bg-[#f8f8f7] text-zinc-600 border-zinc-200 hover:bg-zinc-200/60"
                                  }`}
                                >
                                  {isTaskAssigned && <Check className="w-2.5 h-2.5" />}
                                  <span>{emp.name}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Bottom Grid: Role, Next Milestone, Date, GitHub */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 bg-[#f8f8f7] p-4 border border-zinc-200/80 rounded-xl">
            <div className="space-y-1">
              <label className="block font-medium text-zinc-700">
                Assigned Team Role
              </label>
              <input
                type="text"
                placeholder="e.g. Lead Developer"
                value={form.myRole}
                onChange={(e) => setForm({ ...form, myRole: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-zinc-200 font-normal text-zinc-900 outline-none rounded-lg focus:border-zinc-900"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-medium text-zinc-700">
                Next Milestone
              </label>
              <input
                type="text"
                placeholder="e.g. V1.0 Release"
                value={form.nextMilestone}
                onChange={(e) => setForm({ ...form, nextMilestone: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-zinc-200 font-normal text-zinc-900 outline-none rounded-lg focus:border-zinc-900"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-medium text-zinc-700">
                Target Milestone Date
              </label>
              <input
                type="date"
                min={new Date().toISOString().split("T")[0]}
                value={form.milestoneDate}
                onChange={(e) => {
                  setForm({ ...form, milestoneDate: e.target.value });
                  if (fieldErrors.milestoneDate) validateField("milestoneDate", e.target.value);
                }}
                onBlur={(e) => validateField("milestoneDate", e.target.value)}
                className={`w-full px-3 py-2 bg-white border font-normal text-zinc-900 outline-none rounded-lg focus:border-zinc-900 ${
                  fieldErrors.milestoneDate ? "border-rose-400 bg-rose-50/30 text-rose-950" : "border-zinc-200"
                }`}
              />
              {fieldErrors.milestoneDate && (
                <p className="text-[10px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{fieldErrors.milestoneDate}</span>
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block font-medium text-zinc-700">
                GitHub Repository URL
              </label>
              <input
                type="url"
                placeholder="https://github.com/org/repo"
                value={form.githubRepo}
                onChange={(e) => {
                  setForm({ ...form, githubRepo: e.target.value });
                  if (fieldErrors.githubRepo) validateField("githubRepo", e.target.value);
                }}
                onBlur={(e) => validateField("githubRepo", e.target.value)}
                className={`w-full px-3 py-2 bg-white border font-normal text-zinc-900 outline-none rounded-lg focus:border-zinc-900 ${
                  fieldErrors.githubRepo ? "border-rose-400 bg-rose-50/30 text-rose-950" : "border-zinc-200"
                }`}
              />
              {fieldErrors.githubRepo && (
                <p className="text-[10px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{fieldErrors.githubRepo}</span>
                </p>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-zinc-200/80 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="px-4 py-2 border border-zinc-200 hover:bg-zinc-100 text-zinc-600 text-xs font-medium rounded-full cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium rounded-full flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all shadow-2xs"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving Project...</span>
                </>
              ) : (
                <span>{editingProjectId ? "Update Project" : "Save Project"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />
    </div>
  );
}
