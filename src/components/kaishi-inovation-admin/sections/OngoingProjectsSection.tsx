"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Loader2,
  FolderKanban,
  Users,
  Calendar,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  UserCheck,
  UserX,
  ListTodo,
  Link2,
  X,
  Mail,
} from "lucide-react";
import AddProjectTaskModal from "../modals/AddProjectTaskModal";

interface OngoingProjectsSectionProps {
  ongoingProjects: any[];
  loading: boolean;
  employees: any[];
  openAddModal: () => void;
  openEditModal: (project: any) => void;
  handleDelete: (id: string) => void;
}

export default function OngoingProjectsSection({
  ongoingProjects,
  loading,
  employees,
  openAddModal,
  openEditModal,
  handleDelete,
}: OngoingProjectsSectionProps) {
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);
  const [employeeSubTasks, setEmployeeSubTasks] = useState<any[]>([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [localProjects, setLocalProjects] = useState<any[]>(ongoingProjects || []);
  const [addTaskModalProject, setAddTaskModalProject] = useState<any | null>(null);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [viewMembersData, setViewMembersData] = useState<{
    project: any;
    assigned: any[];
  } | null>(null);
  const [deletingTaskKey, setDeletingTaskKey] = useState<string | null>(null);

  const handleDeleteMainTask = async (project: any, taskIndex: number) => {
    const projectId = String(project.id || project._id);
    const taskTitle = project.mainTasks?.[taskIndex]?.title || `Task #${taskIndex + 1}`;
    if (!window.confirm(`Delete "${taskTitle}" from ${project.title}?`)) return;

    const key = `${projectId}_${taskIndex}`;
    setDeletingTaskKey(key);
    try {
      const updatedMainTasks = (project.mainTasks || []).filter(
        (_: any, idx: number) => idx !== taskIndex
      );
      const res = await fetch("/api/ongoing-projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: projectId,
          title: project.title,
          description: project.description || "",
          assignedEmployees: project.assignedEmployees || [],
          mainTasks: updatedMainTasks,
          status: project.status || "On track",
          progress: project.progress ?? 0,
          myRole: project.myRole || "Developer",
          nextMilestone: project.nextMilestone || "V1.0 Release",
          milestoneDate: project.milestoneDate || "",
          githubRepo: project.githubRepo || "",
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const updatedProj = data.project || { ...project, mainTasks: updatedMainTasks };
        setLocalProjects((prev) =>
          prev.map((item) =>
            String(item.id || item._id) === projectId ? updatedProj : item
          )
        );
      }
    } catch (err) {
      console.error("Error deleting project task:", err);
    } finally {
      setDeletingTaskKey(null);
    }
  };

  useEffect(() => {
    setLocalProjects(ongoingProjects || []);
  }, [ongoingProjects]);

  useEffect(() => {
    const fetchSubTasks = async () => {
      setTasksLoading(true);
      try {
        const res = await fetch("/api/tasks");
        const data = await res.json();
        if (data.success) {
          setEmployeeSubTasks(data.tasks || []);
        }
      } catch (err) {
        console.error("Error fetching employee sub-tasks:", err);
      } finally {
        setTasksLoading(false);
      }
    };

    fetchSubTasks();
  }, []);

  const devEmployees = employees.filter((emp) => {
    const pos = String(emp.position || emp.role || "").toUpperCase();
    const isUiUx = pos.includes("UI") || pos.includes("UX");
    return emp.category === "DEVELOPMENT" || emp.category !== "NON_DEVELOPMENT" || isUiUx;
  });

  const getEmployeeAssignmentSplit = (assignedIds: string[]) => {
    if (!assignedIds) assignedIds = [];

    const assigned = devEmployees.filter((emp) => {
      const empId = emp.id || emp._id;
      return assignedIds.includes(empId) || assignedIds.includes(emp.email);
    });

    const unassigned = devEmployees.filter((emp) => {
      const empId = emp.id || emp._id;
      return !assignedIds.includes(empId) && !assignedIds.includes(emp.email);
    });

    return { assigned, unassigned };
  };

  const getSubTaskStatusBadge = (status: string, blockedReason?: string) => {
    switch (status) {
      case "Done":
        return (
          <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-medium text-[11px] rounded-md inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Approved</span>
          </span>
        );
      case "Doing":
        return (
          <span className="px-2.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200/60 font-medium text-[11px] rounded-md inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            <span>Doing</span>
          </span>
        );
      case "Blocked":
        return (
          <span
            className="px-2.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-200/60 font-medium text-[11px] rounded-md inline-flex items-center gap-1.5"
            title={blockedReason ? `Reason: ${blockedReason}` : "Blocked"}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>Blocked</span>
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200/60 font-medium text-[11px] rounded-md inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>To Do</span>
          </span>
        );
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "High":
        return (
          <span className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-200/60 font-medium text-[10px] rounded">
            High
          </span>
        );
      case "Medium":
        return (
          <span className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200/60 font-medium text-[10px] rounded">
            Medium
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 bg-[#f4f4f2] text-zinc-600 border border-zinc-200/80 font-medium text-[10px] rounded">
            Low
          </span>
        );
    }
  };

  const totalProjects = localProjects.length;
  const assignedEmpSet = new Set<string>();
  localProjects.forEach((p) => {
    (p.assignedEmployees || []).forEach((id: string) => assignedEmpSet.add(id));
  });
  const totalAssignedEmpsCount = assignedEmpSet.size;
  const totalUnassignedEmpsCount = Math.max(0, devEmployees.length - totalAssignedEmpsCount);

  return (
    <div className="space-y-5">
      {/* Sub-header tabs bar */}
      <div className="flex items-center justify-between border-b border-zinc-200/80">
        <div className="flex items-center gap-6">
          <span className="border-b-2 border-zinc-900 pb-2.5 text-xs font-semibold text-zinc-900">
            Summary
          </span>
          <span className="pb-2.5 text-xs font-medium text-zinc-400">
            Milestones &amp; Epics
          </span>
        </div>
      </div>

      {/* Executive Summary Metric Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-zinc-200/90 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70 bg-white">
        <div className="p-4">
          <div className="text-2xl font-semibold text-zinc-900">{totalProjects}</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Ongoing Projects</div>
        </div>
        <div className="p-4">
          <div className="text-2xl font-semibold text-zinc-900">
            {totalAssignedEmpsCount}{" "}
            <span className="text-xs text-zinc-400 font-normal">/ {devEmployees.length}</span>
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Assigned Employees</div>
        </div>
        <div className="p-4">
          <div className="text-2xl font-semibold text-zinc-900">{totalUnassignedEmpsCount}</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Unassigned Employees</div>
        </div>
        <div className="p-4">
          <div className="text-2xl font-semibold text-zinc-900">{employeeSubTasks.length}</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Sub-Tasks Logged</div>
        </div>
      </div>

      {/* Group Header */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-zinc-900">
          Active Project Schedules{" "}
          <span className="text-zinc-400 font-normal ml-1">{localProjects.length}</span>
        </h2>
        {localProjects.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setAddTaskModalProject(localProjects[0] || null);
              setIsAddTaskModalOpen(true);
            }}
            className="bg-[#0090ff] hover:bg-[#007ce0] text-white font-medium text-xs px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Task</span>
          </button>
        )}
      </div>

      {/* Projects List */}
      {loading ? (
        <div className="bg-white border border-zinc-200/90 p-12 rounded-xl text-center text-zinc-400 font-medium text-xs">
          <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-zinc-600" />
          <span>Loading Ongoing Projects...</span>
        </div>
      ) : localProjects.length === 0 ? (
        <div className="bg-[#f8f8f7] border border-zinc-200/80 p-12 rounded-xl text-center space-y-4">
          <FolderKanban className="w-10 h-10 text-zinc-300 mx-auto" />
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">No Ongoing Projects Created Yet</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-md mx-auto">
              Create an ongoing project, assign team members, and configure main tasks.
            </p>
          </div>
          <button
            onClick={openAddModal}
            className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-4 py-2 rounded-full inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Ongoing Project</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {localProjects.map((p, idx) => {
            const projId = p.id || p._id;
            const isExpanded = expandedProjectId === projId;
            const { assigned, unassigned } = getEmployeeAssignmentSplit(p.assignedEmployees);

            const projTitleLower = (p.title || p.projectName || "").toLowerCase().trim();
            const projSubTasks = employeeSubTasks.filter((st) => {
              const stProjLower = (st.projectName || "").toLowerCase().trim();
              if (!stProjLower || !projTitleLower) return false;
              return (
                stProjLower === projTitleLower ||
                stProjLower.includes(projTitleLower) ||
                projTitleLower.includes(stProjLower)
              );
            });

            return (
              <div
                key={projId}
                className="bg-white border border-zinc-200/90 rounded-lg hover:border-zinc-300 overflow-hidden transition-all"
              >
                {/* Schedule Row Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-zinc-200/70">
                  {/* Col 1: Title, Scope & Code */}
                  <div className="lg:col-span-3 p-4 flex flex-col justify-between">
                    <div>
                      <div className="text-[13px] font-semibold text-zinc-900">
                        {p.title}
                      </div>
                      <p className="text-[11px] text-zinc-400 line-clamp-2 mt-0.5">
                        {p.description || "No project overview specified."}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-3">
                      <span className="text-xs font-semibold text-zinc-800">
                        OP-{String(idx + 1).padStart(2, "0")}
                      </span>
                      {p.githubRepo && (
                        <a
                          href={p.githubRepo}
                          target="_blank"
                          rel="noreferrer"
                          className="text-zinc-400 hover:text-zinc-900"
                          title="GitHub Repository"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Col 2: Progress, Milestone & Date */}
                  <div className="lg:col-span-3 p-4 grid grid-cols-2 gap-3">
                    <div className="flex flex-col justify-between">
                      <div>
                        <div className="text-[13px] font-medium text-zinc-900">
                          {p.progress || 0}%
                        </div>
                        <div className="text-[11px] text-zinc-400">Progress</div>
                      </div>
                      <div className="pt-2">
                        <div className="text-[12px] font-medium text-zinc-900 truncate">
                          {p.myRole || "Engineering"}
                        </div>
                        <div className="text-[11px] text-zinc-400">Lead Role</div>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between">
                      <div>
                        <div className="text-[13px] font-medium text-zinc-900 truncate">
                          {p.nextMilestone || "V1.0"}
                        </div>
                        <div className="text-[11px] text-zinc-400">Milestone</div>
                      </div>
                      <div className="pt-2">
                        <div className="text-[12px] font-medium text-zinc-900">
                          {p.milestoneDate || "-"}
                        </div>
                        <div className="text-[11px] text-zinc-400">Target Date</div>
                      </div>
                    </div>
                  </div>

                  {/* Col 3: Team Assignment Split */}
                  <div className="lg:col-span-3 p-4 flex flex-col justify-between gap-2 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[12px] font-medium text-zinc-900">
                          {assigned.length} Assigned · {unassigned.length} Available
                        </div>
                        <div className="text-[11px] text-zinc-400">Team Allocation</div>
                      </div>
                      {assigned.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setViewMembersData({ project: p, assigned })}
                          className="px-2.5 py-1 text-[10px] font-semibold bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-800 border border-zinc-200/80 rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          View All
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5 overflow-hidden">
                      {assigned.length > 0 ? (
                        <>
                          {assigned.slice(0, 2).map((emp) => (
                            <span
                              key={emp.id || emp._id}
                              title={emp.name}
                              className="px-2.5 py-0.5 bg-[#f4f4f2] text-zinc-800 border border-zinc-200/80 text-[10px] font-medium rounded-full max-w-[165px] truncate"
                            >
                              {emp.name}
                            </span>
                          ))}
                          {assigned.length > 2 && (
                            <button
                              type="button"
                              onClick={() => setViewMembersData({ project: p, assigned })}
                              className="px-2.5 py-0.5 bg-zinc-900 text-white text-[10px] font-medium rounded-full hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              +{assigned.length - 2} more
                            </button>
                          )}
                        </>
                      ) : (
                        <span className="text-[11px] text-zinc-400">No members assigned</span>
                      )}
                    </div>
                  </div>

                  {/* Col 4: Status Badge & Actions */}
                  <div className="lg:col-span-3 p-4 flex flex-col justify-between gap-3 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[12px] font-semibold text-zinc-900">
                            {(p.mainTasks?.length || 0) + projSubTasks.length} Tasks
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap shrink-0 ${
                              p.status === "On track" || p.status === "Completed"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                                : p.status === "At risk"
                                ? "bg-amber-50 text-amber-800 border-amber-200/60"
                                : "bg-purple-50 text-purple-700 border-purple-200/60"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                p.status === "On track" || p.status === "Completed"
                                  ? "bg-emerald-500"
                                  : p.status === "At risk"
                                  ? "bg-amber-500"
                                  : "bg-purple-500"
                              }`}
                            />
                            <span>{p.status}</span>
                          </span>
                        </div>
                        <div className="text-[11px] text-zinc-400 mt-0.5">Epics &amp; Sub-tasks</div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleDelete(projId)}
                          className="p-1 text-zinc-400 hover:text-rose-600 rounded-full hover:bg-rose-50 transition-all cursor-pointer"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setExpandedProjectId(isExpanded ? null : projId)}
                          className="w-6 h-6 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-500 hover:text-zinc-900 cursor-pointer"
                          title="Toggle Tasks Drawer"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-zinc-100">
                      <button
                        type="button"
                        onClick={() => {
                          setAddTaskModalProject(p);
                          setIsAddTaskModalOpen(true);
                        }}
                        className="px-2.5 py-1 bg-[#0090ff] hover:bg-[#007ce0] text-white text-[11px] font-medium rounded-full cursor-pointer transition-all inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Task</span>
                      </button>
                      <button
                        onClick={() => setExpandedProjectId(isExpanded ? null : projId)}
                        className="px-2.5 py-1 bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-800 border border-zinc-200/80 text-[11px] font-medium rounded-full cursor-pointer transition-all whitespace-nowrap shrink-0"
                      >
                        Tasks
                      </button>
                      <button
                        onClick={() => openEditModal(p)}
                        className="px-3 py-1 bg-[#111111] hover:bg-zinc-800 text-white text-[11px] font-medium rounded-full cursor-pointer transition-all whitespace-nowrap shrink-0"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                </div>

                {/* EXPANDABLE DRAWER: TEAM, MAIN TASKS & EMPLOYEE SUB-TASKS */}
                {isExpanded && (
                  <div className="bg-[#f8f8f7] p-5 border-t border-zinc-200/80 space-y-5">
                    {/* Assigned vs Unassigned Team Members */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="p-3.5 bg-white border border-zinc-200/80 rounded-xl space-y-2">
                        <span className="text-[11px] font-medium text-zinc-500 flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Assigned Team Members ({assigned.length})</span>
                        </span>
                        {assigned.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {assigned.map((emp) => (
                              <span
                                key={emp.id || emp._id}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#f4f4f2] text-zinc-900 border border-zinc-200/80 font-medium text-[11px] rounded-md"
                              >
                                <span>{emp.name}</span>
                                <span className="text-[10px] text-zinc-400">
                                  ({emp.position || emp.role})
                                </span>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="text-zinc-400 text-xs italic">No team members assigned yet.</div>
                        )}
                      </div>

                      <div className="p-3.5 bg-white border border-zinc-200/80 rounded-xl space-y-2">
                        <span className="text-[11px] font-medium text-zinc-500 flex items-center gap-1.5">
                          <UserX className="w-3.5 h-3.5 text-zinc-400" />
                          <span>Unassigned / Available Employees ({unassigned.length})</span>
                        </span>
                        {unassigned.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                            {unassigned.map((emp) => (
                              <span
                                key={emp.id || emp._id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#f8f8f7] text-zinc-500 border border-zinc-200/70 text-[10px] rounded-md"
                              >
                                <span>{emp.name}</span>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="text-emerald-700 text-xs font-medium">All employees are assigned!</div>
                        )}
                      </div>
                    </div>

                    {/* SECTION A: PROJECT MAIN TASKS / EPICS */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-1.5">
                          <CheckSquare className="w-3.5 h-3.5 text-zinc-500" />
                          <span>Project Main Tasks / Epics ({p.mainTasks?.length || 0})</span>
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            setAddTaskModalProject(p);
                            setIsAddTaskModalOpen(true);
                          }}
                          className="px-2.5 py-1 bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-200/90 text-[11px] font-medium rounded-full inline-flex items-center gap-1 cursor-pointer transition-all"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add Task</span>
                        </button>
                      </div>

                      {p.mainTasks && p.mainTasks.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {p.mainTasks.map((mt: any, mIdx: number) => {
                            const mtEmpIds: string[] = mt.assignedEmployees || [];
                            const mtAssignedEmps = employees.filter((e) =>
                              mtEmpIds.includes(e.id || e._id)
                            );

                            return (
                              <div
                                key={mIdx}
                                className="p-3.5 bg-white border border-zinc-200/80 rounded-xl space-y-2"
                              >
                                <div className="flex items-start justify-between gap-2.5">
                                  <div className="font-medium text-zinc-900 text-xs flex items-start gap-2 min-w-0 flex-1">
                                    <span className="w-5 h-5 rounded-md bg-[#f4f4f2] text-zinc-700 text-[10px] flex items-center justify-center font-semibold shrink-0 mt-0.5">
                                      {mIdx + 1}
                                    </span>
                                    <span className="leading-snug break-words min-w-0">{mt.title}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[10px] font-semibold rounded-full whitespace-nowrap shrink-0">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                                      <span>{mt.status || "In Progress"}</span>
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteMainTask(p, mIdx)}
                                      disabled={deletingTaskKey === `${projId}_${mIdx}`}
                                      title="Delete Task"
                                      className="p-1 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                      {deletingTaskKey === `${projId}_${mIdx}` ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                      ) : (
                                        <Trash2 className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  </div>
                                </div>

                                {mt.targetDate && (
                                  <div className="flex items-center gap-1 text-[11px] text-zinc-500">
                                    <Calendar className="w-3 h-3 text-zinc-400" />
                                    <span>Target: <strong className="text-zinc-800 font-medium">{mt.targetDate}</strong></span>
                                  </div>
                                )}

                                <div className="pt-1.5 border-t border-zinc-100 text-[11px]">
                                  <span className="text-zinc-400 block mb-1">Assignees:</span>
                                  {mtAssignedEmps.length > 0 ? (
                                    <div className="flex flex-wrap gap-1">
                                      {mtAssignedEmps.map((emp) => (
                                        <span
                                          key={emp.id || emp._id}
                                          className="px-2 py-0.5 bg-[#f4f4f2] text-zinc-800 border border-zinc-200/80 font-medium text-[10px] rounded"
                                        >
                                          {emp.name}
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <span className="text-zinc-400 italic">All Project Team Members</span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="p-4 bg-white border border-zinc-200/80 rounded-xl text-zinc-400 text-xs text-center">
                          No main tasks / epics created for this project yet.
                        </div>
                      )}
                    </div>

                    {/* SECTION B: EMPLOYEE CREATED SUB-TASKS */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-1.5">
                        <ListTodo className="w-3.5 h-3.5 text-zinc-500" />
                        <span>Sub-Tasks Broken Down by Employees ({projSubTasks.length})</span>
                      </h4>

                      {tasksLoading ? (
                        <div className="p-6 bg-white border border-zinc-200/80 rounded-xl text-center text-xs text-zinc-400">
                          Loading Sub-Tasks...
                        </div>
                      ) : projSubTasks.length === 0 ? (
                        <div className="p-6 bg-white border border-zinc-200/80 rounded-xl text-zinc-400 text-xs text-center">
                          No sub-tasks logged by employees for this project yet.
                        </div>
                      ) : (
                        <div className="bg-white border border-zinc-200/90 rounded-xl overflow-hidden">
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead className="bg-[#f8f8f7] text-zinc-400 font-medium text-[11px] border-b border-zinc-200/80">
                                <tr>
                                  <th className="py-2.5 px-3.5">Sub-Task Title</th>
                                  <th className="py-2.5 px-3.5">Main Task / Epic</th>
                                  <th className="py-2.5 px-3.5">Created By</th>
                                  <th className="py-2.5 px-3.5">Priority</th>
                                  <th className="py-2.5 px-3.5">Status</th>
                                  <th className="py-2.5 px-3.5">Due Date</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-zinc-200/70">
                                {projSubTasks.map((st) => (
                                  <tr key={st.id || st._id} className="hover:bg-[#f8f8f7]/60">
                                    <td className="py-2.5 px-3.5 font-medium text-zinc-900">
                                      {st.title}
                                    </td>
                                    <td className="py-2.5 px-3.5 text-zinc-600">
                                      {st.mainTaskTitle ? (
                                        <span className="px-2 py-0.5 bg-[#f4f4f2] border border-zinc-200/80 font-medium text-[10px] rounded">
                                          {st.mainTaskTitle}
                                        </span>
                                      ) : (
                                        <span className="text-zinc-400 text-[11px]">General</span>
                                      )}
                                    </td>
                                    <td className="py-2.5 px-3.5 text-zinc-800 font-medium flex items-center gap-1.5">
                                      <Users className="w-3 h-3 text-zinc-400 shrink-0" />
                                      <span>{st.employeeName || st.assignee || "Employee"}</span>
                                    </td>
                                    <td className="py-2.5 px-3.5">
                                      {getPriorityBadge(st.priority)}
                                    </td>
                                    <td className="py-2.5 px-3.5">
                                      {getSubTaskStatusBadge(st.status, st.blockedReason)}
                                    </td>
                                    <td className="py-2.5 px-3.5 text-zinc-500">
                                      {st.dueDate || "-"}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Separate Dedicated Modal to Add Project Task */}
      <AddProjectTaskModal
        isOpen={isAddTaskModalOpen}
        onClose={() => setIsAddTaskModalOpen(false)}
        projects={localProjects}
        employees={employees}
        initialProject={addTaskModalProject}
        onMainTaskCreated={(updatedProj) => {
          const updatedId = String(updatedProj.id || updatedProj._id);
          setLocalProjects((prev) =>
            prev.map((item) =>
              String(item.id || item._id) === updatedId ? updatedProj : item
            )
          );
        }}
      />

      {/* View All Assigned Team Members Modal */}
      {viewMembersData && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setViewMembersData(null)}
        >
          <div
            className="bg-white border border-zinc-200/80 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-zinc-200/80 flex items-center justify-between gap-3 bg-[#f8f8f7]">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-zinc-900 truncate">
                  {viewMembersData.project.title}
                </h3>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Assigned Team Members ({viewMembersData.assigned.length})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewMembersData(null)}
                className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 transition-colors cursor-pointer shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-2.5">
              {viewMembersData.assigned.map((emp) => {
                const initial = String(emp.name || "?").trim().charAt(0).toUpperCase();
                return (
                  <div
                    key={emp.id || emp._id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-200/80 bg-[#f8f8f7]/60"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-zinc-900 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                        {initial}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-zinc-900 break-words">
                          {emp.name}
                        </div>
                        <div className="text-[11px] text-zinc-500">
                          {emp.position || emp.role || "Team Member"}
                        </div>
                        {emp.email && (
                          <div className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5 truncate">
                            <Mail className="w-3 h-3 shrink-0" />
                            <span className="truncate">{emp.email}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-5 py-3 border-t border-zinc-200/80 bg-[#f8f8f7] flex justify-end">
              <button
                type="button"
                onClick={() => setViewMembersData(null)}
                className="px-4 py-1.5 text-xs font-medium bg-zinc-900 text-white rounded-full hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
