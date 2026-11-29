"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Plus,
  Layers,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Users,
} from "lucide-react";

interface AddProjectTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: any[];
  employees: any[];
  initialProject?: any | null;
  onMainTaskCreated?: (updatedProject: any) => void;
}

export default function AddProjectTaskModal({
  isOpen,
  onClose,
  projects,
  employees,
  initialProject = null,
  onMainTaskCreated,
}: AddProjectTaskModalProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Helper to resolve employees already assigned to a given project
  const getProjectAssignedEmployees = (proj: any) => {
    if (!proj || !Array.isArray(proj.assignedEmployees)) return [];
    const assignedSet = new Set(
      proj.assignedEmployees.map((v: string) => String(v || "").trim().toLowerCase())
    );
    return employees.filter((emp) => {
      const empId = String(emp.id || emp._id || "").trim().toLowerCase();
      const empEmail = String(emp.email || "").trim().toLowerCase();
      const empName = String(emp.name || "").trim().toLowerCase();
      return (
        (empId && assignedSet.has(empId)) ||
        (empEmail && assignedSet.has(empEmail)) ||
        (empName && assignedSet.has(empName))
      );
    });
  };

  // Initialize state when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setFeedback(null);
    const targetProj = initialProject || projects[0] || null;
    const pId = targetProj ? String(targetProj.id || targetProj._id || "") : "";
    setSelectedProjectId(pId);
    setTitle("");
    setTargetDate("");
    setSelectedAssignees([]);
  }, [isOpen, initialProject, projects]);

  if (!isOpen) return null;

  const activeProject = projects.find(
    (p) => String(p.id || p._id) === String(selectedProjectId)
  );
  const projectTeamMembers = getProjectAssignedEmployees(activeProject);

  const todayStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
  const projectDueDate = activeProject?.milestoneDate
    ? String(activeProject.milestoneDate).trim()
    : "";

  const toggleAssignee = (empId: string) => {
    setSelectedAssignees((prev) =>
      prev.includes(empId) ? prev.filter((id) => id !== empId) : [...prev, empId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!activeProject) {
      setFeedback({ type: "error", text: "Please select an ongoing project." });
      return;
    }
    if (!title.trim()) {
      setFeedback({ type: "error", text: "Please enter a task title." });
      return;
    }
    if (projectTeamMembers.length > 0 && selectedAssignees.length === 0) {
      setFeedback({
        type: "error",
        text: "Please select at least one assigned team member for this task.",
      });
      return;
    }
    if (!targetDate) {
      setFeedback({
        type: "error",
        text: "Please select a deadline for this task.",
      });
      return;
    }
    if (targetDate < todayStr) {
      setFeedback({
        type: "error",
        text: `Task deadline (${targetDate}) cannot be in the past.`,
      });
      return;
    }
    if (projectDueDate && targetDate > projectDueDate) {
      setFeedback({
        type: "error",
        text: `Task deadline (${targetDate}) must be on or before the main project due date (${projectDueDate}).`,
      });
      return;
    }

    setSaving(true);
    try {
      const updatedMainTasks = [
        ...(Array.isArray(activeProject.mainTasks) ? activeProject.mainTasks : []),
        {
          title: title.trim(),
          description: "",
          status: "In Progress",
          targetDate: targetDate || "",
          assignedEmployees: selectedAssignees,
        },
      ];

      const res = await fetch("/api/ongoing-projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeProject.id || activeProject._id,
          title: activeProject.title,
          description: activeProject.description || "",
          assignedEmployees: activeProject.assignedEmployees || [],
          mainTasks: updatedMainTasks,
          status: activeProject.status || "On track",
          progress: activeProject.progress ?? 0,
          myRole: activeProject.myRole || "Developer",
          nextMilestone: activeProject.nextMilestone || "V1.0 Release",
          milestoneDate: activeProject.milestoneDate || "",
          githubRepo: activeProject.githubRepo || "",
        }),
      });

      const data = await res.json();
      if (data.success && data.project) {
        setFeedback({ type: "success", text: "Task added successfully!" });
        if (onMainTaskCreated) onMainTaskCreated(data.project);
        setTimeout(() => {
          onClose();
        }, 650);
      } else {
        setFeedback({ type: "error", text: data.message || "Failed to add task." });
      }
    } catch (err: any) {
      setFeedback({ type: "error", text: err.message || "Network error while saving task." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px] z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-zinc-200/90 rounded-2xl max-w-md w-full shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#111111] text-white flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-zinc-900">Add Task</h3>
              <p className="text-[11px] text-zinc-400">
                Assign a task from project team members
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-900 p-1 rounded-lg hover:bg-zinc-200/60 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto text-xs">
          {feedback && (
            <div
              className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 border ${
                feedback.type === "success"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200/70"
                  : "bg-rose-50 text-rose-700 border-rose-200/70"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* 1. Select Project */}
          <div>
            <label className="block text-[11px] font-medium text-zinc-600 mb-1">
              Project *
            </label>
            <select
              value={selectedProjectId}
              onChange={(e) => {
                setSelectedProjectId(e.target.value);
                setSelectedAssignees([]);
              }}
              className="w-full px-3 py-2.5 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white cursor-pointer"
            >
              {projects.map((p) => (
                <option key={p.id || p._id} value={p.id || p._id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Task Title */}
          <div>
            <label className="block text-[11px] font-medium text-zinc-600 mb-1">
              Task Title *
            </label>
            <input
              type="text"
              required
              placeholder="Enter task title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
            />
          </div>

          {/* 3. Select Assignee(s) from Project's Assigned Team Members ONLY */}
          <div>
            <label className="block text-[11px] font-medium text-zinc-600 mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-zinc-400" />
                <span>Assign To (Project Members Only) *</span>
              </span>
              <span className="text-[10px] text-zinc-400">
                {selectedAssignees.length} selected
              </span>
            </label>

            {projectTeamMembers.length === 0 ? (
              <div className="p-3.5 bg-[#f8f8f7] border border-dashed border-zinc-200 rounded-xl text-zinc-400 text-[11px] text-center">
                No team members are assigned to this project yet.
              </div>
            ) : (
              <div className="max-h-44 overflow-y-auto border border-zinc-200/90 rounded-xl bg-[#f8f8f7] p-2 space-y-1">
                {projectTeamMembers.map((emp) => {
                  const empId = String(emp.id || emp._id);
                  const isChecked = selectedAssignees.includes(empId);
                  return (
                    <label
                      key={empId}
                      className={`flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer transition-colors ${
                        isChecked
                          ? "bg-white border border-zinc-300 shadow-2xs"
                          : "hover:bg-white/60 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleAssignee(empId)}
                          className="w-3.5 h-3.5 accent-[#111111] rounded cursor-pointer shrink-0"
                        />
                        <span className="font-medium text-zinc-900 truncate">{emp.name}</span>
                      </div>
                      <span className="text-[10px] text-zinc-400 shrink-0 ml-2">
                        {emp.position || emp.role}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4. Deadline */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="text-[11px] font-medium text-zinc-600 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                <span>
                  Deadline <span className="text-rose-500">*</span>
                </span>
              </label>
              {projectDueDate && (
                <span className="text-[10px] font-medium text-zinc-400">
                  Max (Project Due): {projectDueDate}
                </span>
              )}
            </div>
            <input
              type="date"
              required
              min={todayStr}
              max={projectDueDate || undefined}
              value={targetDate}
              onChange={(e) => {
                const val = e.target.value;
                setTargetDate(val);
                if (val && val < todayStr) {
                  setFeedback({
                    type: "error",
                    text: `Task deadline (${val}) cannot be in the past.`,
                  });
                } else if (val && projectDueDate && val > projectDueDate) {
                  setFeedback({
                    type: "error",
                    text: `Task deadline (${val}) must be on or before the main project due date (${projectDueDate}).`,
                  });
                } else {
                  setFeedback(null);
                }
              }}
              className="w-full px-3.5 py-2.5 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
            />
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-zinc-200/80 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-full border border-zinc-200 text-zinc-600 hover:bg-zinc-100 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-1.5 rounded-full bg-[#111111] hover:bg-zinc-800 text-white font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              <span>{saving ? "Saving..." : "Add Task"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
