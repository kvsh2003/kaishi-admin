"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Loader2,
  FolderKanban,
  Users,
  GitBranch,
  Calendar,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  UserCheck,
  UserX,
  ListTodo,
  AlertCircle,
  Clock,
  CheckCircle2,
} from "lucide-react";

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

  // Fetch employee sub-tasks from /api/tasks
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

  // Filter Development category employees (including UI/UX) for project assignment
  const devEmployees = employees.filter((emp) => {
    const pos = String(emp.position || emp.role || "").toUpperCase();
    const isUiUx = pos.includes("UI") || pos.includes("UX");
    return emp.category === "DEVELOPMENT" || emp.category !== "NON_DEVELOPMENT" || isUiUx;
  });

  // Helper to split employees into Assigned and Unassigned for a project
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
          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[10px] rounded-md uppercase flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Done</span>
          </span>
        );
      case "Doing":
        return (
          <span className="px-2 py-0.5 bg-blue-100 text-blue-800 border border-blue-300 font-bold text-[10px] rounded-md uppercase flex items-center gap-1 animate-pulse">
            <Clock className="w-3 h-3 text-blue-600" />
            <span>Doing</span>
          </span>
        );
      case "Blocked":
        return (
          <span
            className="px-2 py-0.5 bg-rose-100 text-rose-800 border border-rose-300 font-bold text-[10px] rounded-md uppercase flex items-center gap-1"
            title={blockedReason ? `Reason: ${blockedReason}` : "Blocked"}
          >
            <AlertCircle className="w-3 h-3 text-rose-600" />
            <span>Blocked</span>
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-300 font-bold text-[10px] rounded-md uppercase">
            To Do
          </span>
        );
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "High":
        return (
          <span className="px-1.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[9px] uppercase rounded">
            High
          </span>
        );
      case "Medium":
        return (
          <span className="px-1.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 font-bold text-[9px] uppercase rounded">
            Medium
          </span>
        );
      default:
        return (
          <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 border border-slate-200 font-bold text-[9px] uppercase rounded">
            Low
          </span>
        );
    }
  };

  // Metric stats
  const totalProjects = ongoingProjects.length;
  const assignedEmpSet = new Set<string>();
  ongoingProjects.forEach((p) => {
    (p.assignedEmployees || []).forEach((id: string) => assignedEmpSet.add(id));
  });
  const totalAssignedEmpsCount = assignedEmpSet.size;
  const totalUnassignedEmpsCount = Math.max(0, devEmployees.length - totalAssignedEmpsCount);

  return (
    <div className="space-y-6">
      {/* Top Bar Header */}
      <div>
        <h2 className="text-lg sm:text-xl font-black uppercase text-slate-950 flex items-center gap-2">
          <FolderKanban className="w-5 h-5 text-indigo-600" />
          <span>Ongoing Projects, Epics & Employee Sub-Tasks</span>
        </h2>
        <p className="text-xs text-slate-500 font-medium">
          Manage ongoing projects, inspect assigned vs unassigned employees, view main tasks, and track sub-tasks created by employees.
        </p>
      </div>

      {/* Executive Summary Metric Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-slate-300 rounded-xl shadow-2xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shrink-0">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
              Ongoing Projects
            </div>
            <div className="text-2xl font-black text-slate-950 font-mono mt-0.5">
              {totalProjects}
            </div>
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-300 rounded-xl shadow-2xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
              Assigned Employees
            </div>
            <div className="text-2xl font-black text-slate-950 font-mono mt-0.5">
              {totalAssignedEmpsCount} <span className="text-xs text-slate-400 font-normal">/ {devEmployees.length}</span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-300 rounded-xl shadow-2xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
            <UserX className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
              Unassigned Employees
            </div>
            <div className="text-2xl font-black text-slate-950 font-mono mt-0.5">
              {totalUnassignedEmpsCount}
            </div>
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-300 rounded-xl shadow-2xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-700 shrink-0">
            <ListTodo className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
              Employee Sub-Tasks Logged
            </div>
            <div className="text-2xl font-black text-slate-950 font-mono mt-0.5">
              {employeeSubTasks.length}
            </div>
          </div>
        </div>
      </div>

      {/* Projects List / Table */}
      {loading ? (
        <div className="bg-white border border-slate-300 p-12 rounded-xl text-center text-slate-500 font-bold uppercase text-xs">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-700" />
          <span>Loading Ongoing Projects...</span>
        </div>
      ) : ongoingProjects.length === 0 ? (
        <div className="bg-white border border-slate-300 p-12 rounded-xl text-center space-y-4 shadow-2xs">
          <FolderKanban className="w-12 h-12 text-slate-300 mx-auto" />
          <div>
            <h3 className="text-base font-bold text-slate-950 uppercase">No Ongoing Projects Created Yet</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Create an ongoing project, assign team members, and configure main tasks.
            </p>
          </div>
          <button
            onClick={openAddModal}
            className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Add Ongoing Project</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {ongoingProjects.map((p) => {
            const projId = p.id || p._id;
            const isExpanded = expandedProjectId === projId;
            const { assigned, unassigned } = getEmployeeAssignmentSplit(p.assignedEmployees);

            // Filter sub-tasks belonging to this project (robust fuzzy matching)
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
                className="bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden transition-all"
              >
                {/* Main Summary Row Header */}
                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Title & Scope */}
                    <div className="space-y-1 max-w-md">
                      <div className="flex items-center gap-2">
                        <h3 className="font-black text-slate-950 text-base sm:text-lg tracking-tight uppercase">
                          {p.title}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 text-[10px] font-black uppercase rounded-full border ${
                            p.status === "On track"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : p.status === "At risk"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : p.status === "Completed"
                              ? "bg-blue-50 text-blue-800 border-blue-200"
                              : "bg-slate-100 text-slate-800 border-slate-300"
                          }`}
                        >
                          ● {p.status}
                        </span>
                        {p.githubRepo && (
                          <a
                            href={p.githubRepo}
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-600 hover:text-indigo-900 shrink-0"
                            title="GitHub Repository"
                          >
                            <GitBranch className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 font-medium line-clamp-2">
                        {p.description || "No project overview specified."}
                      </p>
                    </div>

                    {/* Progress & Milestone */}
                    <div className="flex items-center gap-6 text-xs">
                      <div>
                        <div className="text-[10px] text-slate-400 font-extrabold uppercase">Overall Progress</div>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="w-28 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                            <div
                              className={`h-full transition-all duration-300 ${
                                p.progress >= 80
                                  ? "bg-emerald-500"
                                  : p.progress >= 40
                                  ? "bg-blue-500"
                                  : "bg-amber-500"
                              }`}
                              style={{ width: `${p.progress || 0}%` }}
                            />
                          </div>
                          <span className="font-mono font-bold text-slate-950">{p.progress || 0}%</span>
                        </div>
                      </div>

                      <div className="hidden sm:block">
                        <div className="text-[10px] text-slate-400 font-extrabold uppercase">Next Milestone</div>
                        <div className="font-extrabold text-slate-900 mt-0.5">{p.nextMilestone || "V1.0 Release"}</div>
                        {p.milestoneDate && (
                          <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            <span>{p.milestoneDate}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons & Expand Toggle */}
                    <div className="flex items-center gap-2 self-start lg:self-auto shrink-0">
                      <button
                        onClick={() => setExpandedProjectId(isExpanded ? null : projId)}
                        className={`px-3.5 py-2 border rounded-lg text-xs font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                          isExpanded
                            ? "bg-indigo-600 text-white border-indigo-700 shadow-xs"
                            : "bg-slate-100 hover:bg-slate-200 text-slate-900 border-slate-300"
                        }`}
                      >
                        <ListTodo className="w-4 h-4 text-emerald-400" />
                        <span>Tasks & Sub-Tasks</span>
                        <span className="ml-1 px-1.5 py-0.5 bg-white/20 text-white font-mono text-[10px] rounded-md">
                          {(p.mainTasks?.length || 0) + projSubTasks.length}
                        </span>
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>

                      <button
                        onClick={() => openEditModal(p)}
                        className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer"
                        title="Edit Project"
                      >
                        <Edit className="w-4 h-4 text-indigo-600" />
                      </button>

                      <button
                        onClick={() => handleDelete(projId)}
                        className="p-2 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 rounded-lg transition-all cursor-pointer"
                        title="Delete Project"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* TEAM ASSIGNMENT SEPARATION ROW: ASSIGNED vs UNASSIGNED EMPLOYEES */}
                  <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* Column 1: Assigned Team Members */}
                    <div className="p-3 bg-emerald-50/50 border border-emerald-200/80 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Assigned Team Members ({assigned.length})</span>
                        </span>
                      </div>

                      {assigned.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {assigned.map((emp) => (
                            <span
                              key={emp.id || emp._id}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-600 text-white font-bold text-[11px] rounded-md shadow-2xs"
                              title={`${emp.name} (${emp.email}) - ${emp.position || emp.role}`}
                            >
                              <Users className="w-3 h-3 text-emerald-200" />
                              <span>{emp.name}</span>
                              <span className="text-[9px] bg-emerald-700 text-emerald-100 px-1 py-0.2 rounded font-mono">
                                {emp.position || emp.role}
                              </span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div className="text-slate-400 text-xs italic">No team members assigned yet.</div>
                      )}
                    </div>

                    {/* Column 2: Unassigned / Available Employees */}
                    <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                          <UserX className="w-3.5 h-3.5 text-slate-400" />
                          <span>Unassigned / Available Employees ({unassigned.length})</span>
                        </span>
                      </div>

                      {unassigned.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                          {unassigned.map((emp) => (
                            <span
                              key={emp.id || emp._id}
                              className="inline-flex items-center gap-1 px-2 py-0.5 bg-white text-slate-600 border border-slate-300 font-bold text-[10px] rounded-md"
                              title={`Available for assignment: ${emp.email}`}
                            >
                              <span>{emp.name}</span>
                              <span className="text-[9px] text-slate-400 font-normal font-mono">
                                ({emp.position || emp.role})
                              </span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div className="text-emerald-700 text-xs font-bold">All employees are assigned to this project!</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* EXPANDABLE DRAWER: MAIN TASKS & EMPLOYEE SUB-TASKS */}
                {isExpanded && (
                  <div className="bg-slate-50 p-6 border-t border-slate-200 space-y-6 animate-in fade-in duration-200">
                    {/* SECTION A: PROJECT MAIN TASKS / EPICS */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
                          <CheckSquare className="w-4 h-4 text-emerald-600" />
                          <span>1. Project Main Tasks / Epics ({p.mainTasks?.length || 0})</span>
                        </h4>
                        <span className="text-[11px] text-slate-500 font-medium">Configured in Project Settings</span>
                      </div>

                      {p.mainTasks && p.mainTasks.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {p.mainTasks.map((mt: any, idx: number) => {
                            // Find assigned employees for this main task
                            const mtEmpIds: string[] = mt.assignedEmployees || [];
                            const mtAssignedEmps = employees.filter((e) =>
                              mtEmpIds.includes(e.id || e._id)
                            );

                            return (
                              <div
                                key={idx}
                                className="p-3 bg-white border border-slate-200 rounded-xl space-y-2 shadow-2xs"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="font-extrabold text-slate-950 text-xs flex items-center gap-1.5">
                                    <span className="w-5 h-5 rounded bg-emerald-100 text-emerald-800 text-[10px] flex items-center justify-center font-mono">
                                      {idx + 1}
                                    </span>
                                    <span>{mt.title}</span>
                                  </div>
                                  <span className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold rounded">
                                    {mt.status || "In Progress"}
                                  </span>
                                </div>

                                {mt.targetDate && (
                                  <div className="flex items-center gap-1 text-[10px] text-slate-600 font-bold bg-slate-50 px-2 py-1 rounded border border-slate-200 w-fit">
                                    <Calendar className="w-3 h-3 text-emerald-600" />
                                    <span>Target Date: <strong className="text-slate-900 font-mono">{mt.targetDate}</strong></span>
                                  </div>
                                )}

                                <div className="pt-1.5 border-t border-slate-100 text-[10px]">
                                  <span className="text-slate-400 font-bold block uppercase mb-1">
                                    Task Assignees:
                                  </span>
                                  {mtAssignedEmps.length > 0 ? (
                                    <div className="flex flex-wrap gap-1">
                                      {mtAssignedEmps.map((emp) => (
                                        <span
                                          key={emp.id || emp._id}
                                          className="px-2 py-0.5 bg-indigo-50 text-indigo-900 border border-indigo-200 font-bold rounded"
                                        >
                                          {emp.name}
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <span className="text-slate-500 font-semibold italic">
                                      All Project Team Members
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="p-4 bg-white border border-dashed border-slate-300 rounded-xl text-slate-400 text-xs italic text-center">
                          No main tasks / epics created for this project yet.
                        </div>
                      )}
                    </div>

                    {/* SECTION B: EMPLOYEE CREATED SUB-TASKS (FROM TASK BOARD) */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
                          <ListTodo className="w-4 h-4 text-indigo-600" />
                          <span>2. Sub-Tasks Broken Down by Employees ({projSubTasks.length})</span>
                        </h4>
                        <span className="text-[11px] text-slate-500 font-medium">Logged from Employee Portal Task Board</span>
                      </div>

                      {tasksLoading ? (
                        <div className="p-6 bg-white border border-slate-200 rounded-xl text-center text-xs text-slate-500 font-bold">
                          Loading Sub-Tasks...
                        </div>
                      ) : projSubTasks.length === 0 ? (
                        <div className="p-6 bg-white border border-dashed border-slate-300 rounded-xl text-slate-400 text-xs italic text-center">
                          No sub-tasks logged by employees for this project yet.
                        </div>
                      ) : (
                        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead className="bg-slate-900 text-white uppercase text-[10px] tracking-widest font-black">
                                <tr>
                                  <th className="p-3">Sub-Task Title</th>
                                  <th className="p-3">Main Task / Epic</th>
                                  <th className="p-3">Created By (Employee)</th>
                                  <th className="p-3">Priority</th>
                                  <th className="p-3">Status</th>
                                  <th className="p-3">Due Date</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200 font-medium">
                                {projSubTasks.map((st) => (
                                  <tr key={st.id || st._id} className="hover:bg-slate-50">
                                    <td className="p-3 font-bold text-slate-950">
                                      {st.title}
                                    </td>
                                    <td className="p-3 text-slate-600">
                                      {st.mainTaskTitle ? (
                                        <span className="px-2 py-0.5 bg-slate-100 border border-slate-300 font-bold text-[10px] rounded">
                                          {st.mainTaskTitle}
                                        </span>
                                      ) : (
                                        <span className="text-slate-400 text-[10px] italic">General Sub-task</span>
                                      )}
                                    </td>
                                    <td className="p-3 text-indigo-700 font-bold flex items-center gap-1.5">
                                      <Users className="w-3 h-3 text-indigo-500 shrink-0" />
                                      <span>{st.employeeName || st.assignee || "Employee"}</span>
                                    </td>
                                    <td className="p-3">
                                      {getPriorityBadge(st.priority)}
                                    </td>
                                    <td className="p-3">
                                      {getSubTaskStatusBadge(st.status, st.blockedReason)}
                                    </td>
                                    <td className="p-3 font-mono text-slate-600">
                                      {st.dueDate || "No Due Date"}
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
    </div>
  );
}
