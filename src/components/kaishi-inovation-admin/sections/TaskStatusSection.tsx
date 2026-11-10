"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  ListTodo,
  CheckCircle2,
  Clock,
  AlertCircle,
  FolderKanban,
  Users,
  User,
  Calendar,
  Search,
  RefreshCw,
  Plus,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Edit3,
  Trash2,
  Kanban,
  Layers,
  X,
  Tag,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  FolderGit2,
  Flame,
} from "lucide-react";

interface TaskItemType {
  id?: string;
  _id?: string;
  employeeId: string;
  employeeEmail: string;
  employeeName: string;
  projectName: string;
  mainTaskId?: string;
  mainTaskTitle?: string;
  title: string;
  priority: "High" | "Medium" | "Low";
  status: "To Do" | "Doing" | "Blocked" | "Done";
  dueDate?: string;
  assignee?: string;
  avatarBg?: string;
  blockedReason?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ProjectType {
  id?: string;
  _id?: string;
  title: string;
  description?: string;
  assignedEmployees: string[];
  mainTasks?: Array<{
    _id?: string;
    title: string;
    description?: string;
    status?: string;
    targetDate?: string;
    assignedEmployees?: string[];
  }>;
  status: "On track" | "At risk" | "Completed" | "On hold";
  progress: number;
  myRole?: string;
  nextMilestone?: string;
  milestoneDate?: string;
  githubRepo?: string;
}

interface EmployeeType {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: string;
  position: string;
  category?: "DEVELOPMENT" | "NON_DEVELOPMENT";
  githubUsername?: string;
}

interface TaskStatusSectionProps {
  employees?: EmployeeType[];
  ongoingProjects?: ProjectType[];
}

export default function TaskStatusSection({
  employees: propEmployees,
  ongoingProjects: propOngoingProjects,
}: TaskStatusSectionProps) {
  // Data States
  const [tasks, setTasks] = useState<TaskItemType[]>([]);
  const [employees, setEmployees] = useState<EmployeeType[]>(propEmployees || []);
  const [projects, setProjects] = useState<ProjectType[]>(propOngoingProjects || []);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // View Mode: 'employee' | 'project' | 'kanban'
  const [viewMode, setViewMode] = useState<"employee" | "project" | "kanban">("employee");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("ALL");
  const [selectedProjectName, setSelectedProjectName] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL"); // 'ALL' | 'Doing' | 'To Do' | 'Blocked' | 'Done'
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL"); // 'ALL' | 'High' | 'Medium' | 'Low'
  const [onlyActiveEmployees, setOnlyActiveEmployees] = useState(false);

  // Expand/Collapse state
  const [expandedItems, setExpandedItems] = useState<{ [key: string]: boolean }>({});

  // Modals
  const [editingTask, setEditingTask] = useState<TaskItemType | null>(null);
  const [isSavingTask, setIsSavingTask] = useState(false);
  const [isDeletingTask, setIsDeletingTask] = useState(false);
  const [statusChangeMsg, setStatusChangeMsg] = useState<{ text: string; error?: boolean } | null>(null);

  // Quick Add Task Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTaskForm, setNewTaskForm] = useState({
    employeeId: "",
    projectName: "",
    title: "",
    priority: "Medium" as "High" | "Medium" | "Low",
    status: "To Do" as "To Do" | "Doing" | "Blocked" | "Done",
    dueDate: "",
    blockedReason: "",
  });

  // Fetch all tasks, projects, employees
  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [tasksRes, projectsRes, employeesRes] = await Promise.all([
        fetch("/api/tasks"),
        fetch("/api/ongoing-projects"),
        fetch("/api/employees"),
      ]);

      const tasksData = await tasksRes.json();
      const projectsData = await projectsRes.json();
      const employeesData = await employeesRes.json();

      if (tasksData.success && Array.isArray(tasksData.tasks)) {
        setTasks(tasksData.tasks);
      }
      if (projectsData.success && Array.isArray(projectsData.projects)) {
        setProjects(projectsData.projects);
      }
      if (employeesData.success && Array.isArray(employeesData.employees)) {
        setEmployees(employeesData.employees);
      }
    } catch (err) {
      console.error("Error loading task status data:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleManualRefresh = () => {
    setRefreshing(true);
    fetchAllData();
  };

  // Helper: check if employee is assigned to a project
  const isEmployeeAssignedToProject = (emp: EmployeeType, proj: ProjectType) => {
    if (!proj.assignedEmployees || !Array.isArray(proj.assignedEmployees)) return false;
    const empId = String(emp.id || emp._id || "").trim().toLowerCase();
    const empEmail = (emp.email || "").trim().toLowerCase();
    const empName = (emp.name || "").trim().toLowerCase();

    return proj.assignedEmployees.some((assigned) => {
      const str = String(assigned || "").trim().toLowerCase();
      return (
        (empId && str === empId) ||
        (empEmail && str === empEmail) ||
        (empName && str === empName)
      );
    });
  };

  // Helper: get projects assigned to an employee
  const getProjectsForEmployee = (emp: EmployeeType) => {
    return projects.filter((p) => isEmployeeAssignedToProject(emp, p));
  };

  // Helper: get employees assigned to a project
  const getEmployeesForProject = (proj: ProjectType) => {
    return employees.filter((e) => isEmployeeAssignedToProject(e, proj));
  };

  // Helper: check if a task belongs to an employee
  const isTaskBelongsToEmployee = (task: TaskItemType, emp: EmployeeType) => {
    const empId = String(emp.id || emp._id || "").trim().toLowerCase();
    const empEmail = (emp.email || "").trim().toLowerCase();
    const empName = (emp.name || "").trim().toLowerCase();

    const tEmpId = String(task.employeeId || "").trim().toLowerCase();
    const tEmail = (task.employeeEmail || "").trim().toLowerCase();
    const tName = (task.employeeName || "").trim().toLowerCase();

    return (
      (empId && tEmpId === empId) ||
      (empEmail && tEmail === empEmail) ||
      (empName && tName === empName)
    );
  };

  // Helper: check if a task belongs to a project
  const isTaskBelongsToProject = (task: TaskItemType, proj: ProjectType) => {
    const tProj = (task.projectName || "").trim().toLowerCase();
    const pTitle = (proj.title || "").trim().toLowerCase();
    if (!tProj || !pTitle) return false;
    return tProj === pTitle || tProj.includes(pTitle) || pTitle.includes(tProj);
  };

  // Filter tasks based on global search & filters
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = task.title?.toLowerCase().includes(q);
        const matchesProject = task.projectName?.toLowerCase().includes(q);
        const matchesEmp = task.employeeName?.toLowerCase().includes(q);
        const matchesBlocker = task.blockedReason?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesProject && !matchesEmp && !matchesBlocker) {
          return false;
        }
      }

      // 2. Employee filter
      if (selectedEmployeeId !== "ALL") {
        const emp = employees.find((e) => (e.id || e._id) === selectedEmployeeId);
        if (emp && !isTaskBelongsToEmployee(task, emp)) {
          return false;
        }
      }

      // 3. Project filter
      if (selectedProjectName !== "ALL") {
        const tProj = (task.projectName || "").trim().toLowerCase();
        const sProj = selectedProjectName.trim().toLowerCase();
        if (tProj !== sProj && !tProj.includes(sProj) && !sProj.includes(tProj)) {
          return false;
        }
      }

      // 4. Status filter
      if (statusFilter !== "ALL" && task.status !== statusFilter) {
        return false;
      }

      // 5. Priority filter
      if (priorityFilter !== "ALL" && task.priority !== priorityFilter) {
        return false;
      }

      return true;
    });
  }, [tasks, searchQuery, selectedEmployeeId, selectedProjectName, statusFilter, priorityFilter, employees]);

  // Overall statistics counters (Dynamically reflects filter if active)
  const isFilterActive = useMemo(() => {
    return (
      selectedProjectName !== "ALL" ||
      selectedEmployeeId !== "ALL" ||
      statusFilter !== "ALL" ||
      priorityFilter !== "ALL" ||
      Boolean(searchQuery.trim())
    );
  }, [selectedProjectName, selectedEmployeeId, statusFilter, priorityFilter, searchQuery]);

  const stats = useMemo(() => {
    const targetTasks = isFilterActive ? filteredTasks : tasks;

    const total = targetTasks.length;
    const doing = targetTasks.filter((t) => t.status === "Doing").length;
    const todo = targetTasks.filter((t) => t.status === "To Do").length;
    const blocked = targetTasks.filter((t) => t.status === "Blocked").length;
    const done = targetTasks.filter((t) => t.status === "Done").length;

    const activeProjects = isFilterActive
      ? new Set(targetTasks.map((t) => (t.projectName || "").trim())).size
      : projects.filter((p) => p.status !== "Completed").length;

    const activeEmps = new Set<string>();
    targetTasks.forEach((t) => {
      if (t.employeeEmail) activeEmps.add(t.employeeEmail.toLowerCase());
      else if (t.employeeName) activeEmps.add(t.employeeName.toLowerCase());
    });

    return {
      total,
      doing,
      todo,
      blocked,
      done,
      activeProjects,
      activeEmployees: activeEmps.size,
      isFilterActive,
    };
  }, [tasks, filteredTasks, projects, isFilterActive]);

  // Toggle item expanded state
  const toggleExpanded = (id: string) => {
    setExpandedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Quick status update for a task
  const handleQuickStatusChange = async (task: TaskItemType, newStatus: "To Do" | "Doing" | "Blocked" | "Done") => {
    try {
      const taskId = task.id || task._id;
      const res = await fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: taskId,
          status: newStatus,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId || t._id === taskId ? { ...t, status: newStatus } : t))
        );
      }
    } catch (err) {
      console.error("Error updating task status:", err);
    }
  };

  // Save changes from Edit Modal
  const handleSaveTaskDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    setIsSavingTask(true);
    setStatusChangeMsg(null);

    try {
      const taskId = editingTask.id || editingTask._id;
      const res = await fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: taskId,
          title: editingTask.title,
          status: editingTask.status,
          priority: editingTask.priority,
          dueDate: editingTask.dueDate,
          blockedReason: editingTask.blockedReason,
          projectName: editingTask.projectName,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId || t._id === taskId ? { ...t, ...editingTask } : t))
        );
        setStatusChangeMsg({ text: "Task updated successfully!" });
        setTimeout(() => {
          setEditingTask(null);
          setStatusChangeMsg(null);
        }, 1000);
      } else {
        setStatusChangeMsg({ text: data.message || "Failed to update task", error: true });
      }
    } catch (err: any) {
      setStatusChangeMsg({ text: err.message || "Failed to update task", error: true });
    } finally {
      setIsSavingTask(false);
    }
  };

  // Delete task
  const handleDeleteTask = async () => {
    if (!editingTask) return;
    if (!confirm("Are you sure you want to delete this task?")) return;
    setIsDeletingTask(true);

    try {
      const taskId = editingTask.id || editingTask._id;
      const res = await fetch(`/api/tasks?id=${taskId}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (data.success) {
        setTasks((prev) => prev.filter((t) => (t.id || t._id) !== taskId));
        setEditingTask(null);
      } else {
        alert(data.message || "Failed to delete task");
      }
    } catch (err) {
      console.error("Error deleting task:", err);
    } finally {
      setIsDeletingTask(false);
    }
  };

  // Create new task
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskForm.title.trim()) return;
    setIsSavingTask(true);

    try {
      const emp = employees.find((e) => (e.id || e._id) === newTaskForm.employeeId);
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: emp ? emp.id || emp._id : "GENERAL",
          employeeEmail: emp ? emp.email : "",
          employeeName: emp ? emp.name : "Assigned Employee",
          projectName: newTaskForm.projectName || "General Task",
          title: newTaskForm.title.trim(),
          priority: newTaskForm.priority,
          status: newTaskForm.status,
          dueDate: newTaskForm.dueDate,
          blockedReason: newTaskForm.blockedReason,
        }),
      });

      const data = await res.json();
      if (data.success && data.task) {
        setTasks((prev) => [data.task, ...prev]);
        setShowAddModal(false);
        setNewTaskForm({
          employeeId: "",
          projectName: "",
          title: "",
          priority: "Medium",
          status: "To Do",
          dueDate: "",
          blockedReason: "",
        });
      } else {
        alert(data.message || "Failed to create task");
      }
    } catch (err) {
      console.error("Error creating task:", err);
    } finally {
      setIsSavingTask(false);
    }
  };

  // Helper status badge styling
  const renderStatusBadge = (status: string, blockedReason?: string) => {
    switch (status) {
      case "Doing":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-black uppercase bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span>Doing</span>
          </span>
        );
      case "To Do":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-black uppercase bg-amber-50 text-amber-800 border border-amber-200 shadow-2xs">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>To Do</span>
          </span>
        );
      case "Blocked":
        return (
          <span
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-black uppercase bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs cursor-help"
            title={blockedReason ? `Blocker: ${blockedReason}` : "Blocked Task"}
          >
            <AlertCircle className="w-3 h-3 text-rose-600" />
            <span>Blocked</span>
          </span>
        );
      case "Done":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-black uppercase bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Done</span>
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            {status}
          </span>
        );
    }
  };

  // Helper priority badge styling
  const renderPriorityBadge = (priority: string) => {
    switch (priority) {
      case "High":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-rose-100 text-rose-800 border border-rose-300">
            High
          </span>
        );
      case "Medium":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-amber-100 text-amber-800 border border-amber-300">
            Medium
          </span>
        );
      case "Low":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-slate-100 text-slate-700 border border-slate-300">
            Low
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
            {priority}
          </span>
        );
    }
  };

  // Project status styling
  const renderProjectStatusBadge = (status: string) => {
    switch (status) {
      case "On track":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            On track
          </span>
        );
      case "At risk":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping" />
            At risk
          </span>
        );
      case "Completed":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase bg-blue-100 text-blue-800 border border-blue-300 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-blue-600" />
            Completed
          </span>
        );
      case "On hold":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase bg-slate-100 text-slate-700 border border-slate-300">
            On hold
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            {status}
          </span>
        );
    }
  };

  // List of active unique projects from tasks & ongoing projects
  const uniqueProjectNames = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.title) set.add(p.title.trim());
    });
    tasks.forEach((t) => {
      if (t.projectName) set.add(t.projectName.trim());
    });
    return Array.from(set).sort();
  }, [projects, tasks]);

  // Filtered employees list for Employee-wise view
  const displayEmployees = useMemo(() => {
    return employees.filter((emp) => {
      // 1. Employee filter
      if (selectedEmployeeId !== "ALL") {
        const empId = String(emp.id || emp._id || "").toLowerCase();
        if (empId !== selectedEmployeeId.toLowerCase()) return false;
      }

      // 2. Project filter
      if (selectedProjectName !== "ALL") {
        const hasTasksInProject = filteredTasks.some((t) => isTaskBelongsToEmployee(t, emp));
        const targetProj = projects.find(
          (p) => (p.title || "").trim().toLowerCase() === selectedProjectName.trim().toLowerCase()
        );
        const isAssigned = targetProj ? isEmployeeAssignedToProject(emp, targetProj) : false;
        if (!hasTasksInProject && !isAssigned) return false;
      }

      // 3. Status filter
      if (statusFilter !== "ALL") {
        const hasMatchingStatusTask = filteredTasks.some((t) => isTaskBelongsToEmployee(t, emp));
        if (!hasMatchingStatusTask) return false;
      }

      // 4. Priority filter
      if (priorityFilter !== "ALL") {
        const hasMatchingPriorityTask = filteredTasks.some((t) => isTaskBelongsToEmployee(t, emp));
        if (!hasMatchingPriorityTask) return false;
      }

      // 5. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesSelf =
          emp.name?.toLowerCase().includes(q) ||
          emp.email?.toLowerCase().includes(q) ||
          emp.position?.toLowerCase().includes(q) ||
          emp.role?.toLowerCase().includes(q);
        const hasMatchingTask = filteredTasks.some((t) => isTaskBelongsToEmployee(t, emp));
        if (!matchesSelf && !hasMatchingTask) return false;
      }

      // 6. If no filter is active, check onlyActiveEmployees checkbox
      if (!isFilterActive && onlyActiveEmployees) {
        const empTasks = tasks.filter((t) => isTaskBelongsToEmployee(t, emp));
        const empProjects = getProjectsForEmployee(emp);
        if (empTasks.length === 0 && empProjects.length === 0) return false;
      }

      return true;
    });
  }, [
    employees,
    selectedEmployeeId,
    selectedProjectName,
    statusFilter,
    priorityFilter,
    searchQuery,
    isFilterActive,
    onlyActiveEmployees,
    filteredTasks,
    projects,
    tasks,
  ]);

  // Filtered projects list for Project-wise view
  const displayProjects = useMemo(() => {
    return projects.filter((proj) => {
      // 1. Project filter
      if (selectedProjectName !== "ALL") {
        const pTitle = (proj.title || "").trim().toLowerCase();
        const sProj = selectedProjectName.trim().toLowerCase();
        if (pTitle !== sProj && !pTitle.includes(sProj) && !sProj.includes(pTitle)) {
          return false;
        }
      }

      // 2. Employee filter
      if (selectedEmployeeId !== "ALL") {
        const emp = employees.find((e) => (e.id || e._id) === selectedEmployeeId);
        if (emp) {
          const isAssigned = isEmployeeAssignedToProject(emp, proj);
          const hasTasks = filteredTasks.some(
            (t) => isTaskBelongsToProject(t, proj) && isTaskBelongsToEmployee(t, emp)
          );
          if (!isAssigned && !hasTasks) return false;
        }
      }

      // 3. Status filter
      if (statusFilter !== "ALL") {
        const hasMatchingStatus = filteredTasks.some((t) => isTaskBelongsToProject(t, proj));
        if (!hasMatchingStatus) return false;
      }

      // 4. Priority filter
      if (priorityFilter !== "ALL") {
        const hasMatchingPriority = filteredTasks.some((t) => isTaskBelongsToProject(t, proj));
        if (!hasMatchingPriority) return false;
      }

      // 5. Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesProj =
          proj.title?.toLowerCase().includes(q) ||
          proj.description?.toLowerCase().includes(q);
        const hasMatchingTask = filteredTasks.some((t) => isTaskBelongsToProject(t, proj));
        if (!matchesProj && !hasMatchingTask) return false;
      }

      return true;
    });
  }, [
    projects,
    selectedProjectName,
    selectedEmployeeId,
    statusFilter,
    priorityFilter,
    searchQuery,
    employees,
    filteredTasks,
  ]);

  return (
    <div className="space-y-6">
      {/* 1. HERO HEADER BANNER */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl relative overflow-hidden">
        {/* Glow backdrop decorative */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-widest">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Real-Time Work & Task Monitor</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <span>Employee Tasks & Project Assignments</span>
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              Monitor employees&apos; assigned ongoing projects and real-time task statuses (
              <strong className="text-blue-400 font-semibold">Doing</strong>,{" "}
              <strong className="text-amber-400 font-semibold">To Do</strong>,{" "}
              <strong className="text-rose-400 font-semibold">Blocked</strong>, and{" "}
              <strong className="text-emerald-400 font-semibold">Done</strong>). Switch between employee-wise or
              project-wise views seamlessly.
            </p>
          </div>

          {/* Action buttons & mode toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Assign New Task</span>
            </button>

            <button
              onClick={handleManualRefresh}
              disabled={refreshing || loading}
              className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl border border-slate-700 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing || loading ? "animate-spin text-indigo-400" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* 2. STATS KPI BAR */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-6 mt-6 border-t border-slate-800/80">
          {/* DOING (Highlighted) */}
          <div className="p-3.5 bg-blue-950/40 border border-blue-500/30 rounded-2xl relative overflow-hidden group">
            <div className="flex items-center justify-between text-blue-400 text-xs font-extrabold uppercase">
              <span>Doing</span>
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
            </div>
            <div className="mt-1 text-2xl font-black text-white">{stats.doing}</div>
            <div className="text-[10px] text-blue-300 font-medium">In Progress Tasks</div>
          </div>

          {/* TO DO */}
          <div className="p-3.5 bg-amber-950/30 border border-amber-500/30 rounded-2xl group">
            <div className="flex items-center justify-between text-amber-400 text-xs font-extrabold uppercase">
              <span>To Do</span>
              <Clock className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="mt-1 text-2xl font-black text-white">{stats.todo}</div>
            <div className="text-[10px] text-amber-300 font-medium">Pending Tasks</div>
          </div>

          {/* BLOCKED */}
          <div className="p-3.5 bg-rose-950/30 border border-rose-500/30 rounded-2xl group">
            <div className="flex items-center justify-between text-rose-400 text-xs font-extrabold uppercase">
              <span>Blocked</span>
              <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <div className="mt-1 text-2xl font-black text-white">{stats.blocked}</div>
            <div className="text-[10px] text-rose-300 font-medium">Needs Attention</div>
          </div>

          {/* DONE */}
          <div className="p-3.5 bg-emerald-950/30 border border-emerald-500/30 rounded-2xl group">
            <div className="flex items-center justify-between text-emerald-400 text-xs font-extrabold uppercase">
              <span>Done</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="mt-1 text-2xl font-black text-white">{stats.done}</div>
            <div className="text-[10px] text-emerald-300 font-medium">Completed Tasks</div>
          </div>

          {/* ONGOING PROJECTS */}
          <div className="p-3.5 bg-indigo-950/30 border border-indigo-500/30 rounded-2xl group">
            <div className="flex items-center justify-between text-indigo-400 text-xs font-extrabold uppercase">
              <span>Projects</span>
              <FolderKanban className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <div className="mt-1 text-2xl font-black text-white">{stats.activeProjects}</div>
            <div className="text-[10px] text-indigo-300 font-medium">Active Ongoing</div>
          </div>

          {/* TOTAL TASKS */}
          <div className="p-3.5 bg-slate-800/40 border border-slate-700/50 rounded-2xl group">
            <div className="flex items-center justify-between text-slate-300 text-xs font-extrabold uppercase">
              <span>Total Work</span>
              <ListTodo className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="mt-1 text-2xl font-black text-white">{stats.total}</div>
            <div className="text-[10px] text-slate-400 font-medium">Logged Sub-Tasks</div>
          </div>
        </div>
      </div>

      {/* 3. VIEW MODE SWITCHER & ADVANCED FILTER BAR */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          {/* View Mode Switcher Buttons */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl self-start">
            <button
              onClick={() => setViewMode("employee")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === "employee"
                  ? "bg-white text-slate-950 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Users className="w-4 h-4 text-indigo-600" />
              <span>Employee Wise</span>
            </button>

            <button
              onClick={() => setViewMode("project")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === "project"
                  ? "bg-white text-slate-950 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FolderKanban className="w-4 h-4 text-emerald-600" />
              <span>Project Wise</span>
            </button>

            <button
              onClick={() => setViewMode("kanban")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === "kanban"
                  ? "bg-white text-slate-950 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Kanban className="w-4 h-4 text-blue-600" />
              <span>Kanban Board</span>
            </button>
          </div>

          {/* Quick toggle: show only active employees */}
          {viewMode === "employee" && (
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyActiveEmployees}
                onChange={(e) => setOnlyActiveEmployees(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
              />
              <span>Show only employees with assigned projects/tasks</span>
            </label>
          )}
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search tasks, assignee, project..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Employee Filter */}
          <div>
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">👤 All Employees ({employees.length})</option>
              {employees.map((emp) => {
                const count = tasks.filter((t) => isTaskBelongsToEmployee(t, emp)).length;
                return (
                  <option key={emp.id || emp._id} value={emp.id || emp._id}>
                    {emp.name} ({emp.position || emp.role}){count > 0 ? ` (${count})` : ""}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Project Filter */}
          <div>
            <select
              value={selectedProjectName}
              onChange={(e) => setSelectedProjectName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">📁 All Projects ({uniqueProjectNames.length})</option>
              {uniqueProjectNames.map((pName) => {
                const count = tasks.filter(
                  (t) => (t.projectName || "").trim().toLowerCase() === pName.trim().toLowerCase()
                ).length;
                return (
                  <option key={pName} value={pName}>
                    {pName} {count > 0 ? `(${count})` : ""}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">⚡ All Statuses</option>
              <option value="Doing">🔵 Doing (In Progress)</option>
              <option value="To Do">🟡 To Do</option>
              <option value="Blocked">🔴 Blocked</option>
              <option value="Done">🟢 Done</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">🎯 All Priorities</option>
              <option value="High">🔴 High Priority</option>
              <option value="Medium">🟡 Medium Priority</option>
              <option value="Low">⚪ Low Priority</option>
            </select>
          </div>
        </div>

        {/* Quick Status Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-100">
          <span className="text-[11px] font-black uppercase text-slate-400 mr-1">Status:</span>
          <button
            type="button"
            onClick={() => setStatusFilter("ALL")}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              statusFilter === "ALL"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Statuses
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("Doing")}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              statusFilter === "Doing"
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
            <span>Doing</span>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("To Do")}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              statusFilter === "To Do"
                ? "bg-amber-600 text-white shadow-xs"
                : "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
            }`}
          >
            <span>To Do</span>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("Blocked")}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              statusFilter === "Blocked"
                ? "bg-rose-600 text-white shadow-xs"
                : "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
            }`}
          >
            <span>Blocked</span>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("Done")}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              statusFilter === "Done"
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
            }`}
          >
            <span>Done</span>
          </button>
        </div>

        {/* Active Filters Summary if filtered */}
        {isFilterActive && (
          <div className="flex items-center justify-between text-xs font-medium text-slate-700 bg-indigo-50/60 border border-indigo-200/60 px-4 py-2 rounded-xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-indigo-950">Active Filters:</span>
              {selectedProjectName !== "ALL" && (
                <span className="px-2 py-0.5 bg-white border border-indigo-300 text-indigo-800 rounded-md font-bold text-[11px]">
                  Project: {selectedProjectName}
                </span>
              )}
              {selectedEmployeeId !== "ALL" && (
                <span className="px-2 py-0.5 bg-white border border-indigo-300 text-indigo-800 rounded-md font-bold text-[11px]">
                  Employee: {employees.find((e) => (e.id || e._id) === selectedEmployeeId)?.name}
                </span>
              )}
              {statusFilter !== "ALL" && (
                <span className="px-2 py-0.5 bg-white border border-indigo-300 text-indigo-800 rounded-md font-bold text-[11px]">
                  Status: {statusFilter}
                </span>
              )}
              {priorityFilter !== "ALL" && (
                <span className="px-2 py-0.5 bg-white border border-indigo-300 text-indigo-800 rounded-md font-bold text-[11px]">
                  Priority: {priorityFilter}
                </span>
              )}
              {searchQuery && (
                <span className="px-2 py-0.5 bg-white border border-indigo-300 text-indigo-800 rounded-md font-bold text-[11px]">
                  Search: &quot;{searchQuery}&quot;
                </span>
              )}
              <span className="text-slate-500 font-semibold">• ({filteredTasks.length} tasks matched)</span>
            </div>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedEmployeeId("ALL");
                setSelectedProjectName("ALL");
                setStatusFilter("ALL");
                setPriorityFilter("ALL");
              }}
              className="text-indigo-600 font-black hover:underline cursor-pointer uppercase text-[11px] shrink-0 ml-3"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {/* 4. MAIN CONTENT AREA BASED ON VIEW MODE */}
      {loading ? (
        <div className="p-16 bg-white border border-slate-200 rounded-3xl text-center space-y-3 shadow-xs">
          <RefreshCw className="w-8 h-8 mx-auto text-indigo-600 animate-spin" />
          <div className="text-slate-800 font-black text-sm uppercase tracking-wider">
            Loading Employee & Project Tasks...
          </div>
        </div>
      ) : (
        <>
          {/* ============================================================ */}
          {/* VIEW MODE 1: EMPLOYEE-WISE VIEW */}
          {/* ============================================================ */}
          {viewMode === "employee" && (
            <div className="space-y-6">
              {displayEmployees.length === 0 ? (
                <div className="p-12 bg-white border border-dashed border-slate-300 rounded-3xl text-center space-y-3">
                  <div className="text-slate-700 font-bold text-sm">
                    No employees or tasks found matching the current filters.
                  </div>
                  {isFilterActive && (
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedEmployeeId("ALL");
                        setSelectedProjectName("ALL");
                        setStatusFilter("ALL");
                        setPriorityFilter("ALL");
                      }}
                      className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <span>Clear All Filters</span>
                    </button>
                  )}
                </div>
              ) : (
                displayEmployees.map((emp) => {
                  const empId = String(emp.id || emp._id);
                  const isExpanded = expandedItems[empId] ?? true; // Default expanded

                  // Employee's assigned projects (filtered by selected project if active)
                  const allEmpProjects = getProjectsForEmployee(emp);
                  const empProjects =
                    selectedProjectName !== "ALL"
                      ? allEmpProjects.filter((p) => {
                          const pTitle = (p.title || "").trim().toLowerCase();
                          const sProj = selectedProjectName.trim().toLowerCase();
                          return pTitle === sProj || pTitle.includes(sProj) || sProj.includes(pTitle);
                        })
                      : allEmpProjects;

                  // Employee's tasks (taking active filters into account)
                  const empTasks = filteredTasks.filter((t) => isTaskBelongsToEmployee(t, emp));

                  // Categorize tasks
                  const doingTasks = empTasks.filter((t) => t.status === "Doing");
                  const todoTasks = empTasks.filter((t) => t.status === "To Do");
                  const blockedTasks = empTasks.filter((t) => t.status === "Blocked");
                  const doneTasks = empTasks.filter((t) => t.status === "Done");

                  return (
                    <div
                      key={empId}
                      className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs hover:border-slate-300 transition-all"
                    >
                      {/* Employee Card Header */}
                      <div className="p-5 sm:p-6 bg-linear-to-r from-slate-50 to-white border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          {/* Avatar */}
                          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white font-black text-base flex items-center justify-center shadow-md shadow-indigo-600/20 shrink-0">
                            {emp.name ? emp.name.charAt(0).toUpperCase() : "E"}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-black text-base sm:text-lg text-slate-950 truncate">
                                {emp.name}
                              </h3>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                  emp.category === "NON_DEVELOPMENT"
                                    ? "bg-slate-200 text-slate-800"
                                    : "bg-indigo-100 text-indigo-800"
                                }`}
                              >
                                {emp.category || "DEVELOPMENT"}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 font-medium flex items-center gap-2 flex-wrap mt-0.5">
                              <span className="text-slate-800 font-semibold">{emp.position || emp.role}</span>
                              <span>•</span>
                              <span>{emp.email}</span>
                            </div>
                          </div>
                        </div>

                        {/* Status Pills Summary for this employee */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-1 bg-blue-50 border border-blue-200 rounded-lg text-xs font-black text-blue-700 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                            <span>Doing: {doingTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-amber-50 border border-amber-200 rounded-lg text-xs font-black text-amber-800 flex items-center gap-1">
                            <span>To Do: {todoTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-rose-50 border border-rose-200 rounded-lg text-xs font-black text-rose-700 flex items-center gap-1">
                            <span>Blocked: {blockedTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-black text-emerald-800 flex items-center gap-1">
                            <span>Done: {doneTasks.length}</span>
                          </span>

                          {/* Expand/Collapse Button */}
                          <button
                            onClick={() => toggleExpanded(empId)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer ml-1"
                            title={isExpanded ? "Collapse" : "Expand"}
                          >
                            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>

                      {/* Expandable Body */}
                      {isExpanded && (
                        <div className="p-5 sm:p-6 space-y-6">
                          {/* 1. Assigned Projects Sub-row */}
                          <div className="space-y-2">
                            <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                              <FolderKanban className="w-3.5 h-3.5 text-indigo-500" />
                              <span>Assigned Projects ({empProjects.length})</span>
                            </div>

                            {empProjects.length > 0 ? (
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {empProjects.map((p) => (
                                  <div
                                    key={p.id || p._id}
                                    className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 hover:bg-slate-100/70 transition-all"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-extrabold text-xs text-slate-900 truncate">
                                        {p.title}
                                      </span>
                                      {renderProjectStatusBadge(p.status)}
                                    </div>

                                    {/* Progress bar */}
                                    <div className="space-y-1">
                                      <div className="flex justify-between text-[10px] font-bold text-slate-500">
                                        <span>Progress</span>
                                        <span>{p.progress || 0}%</span>
                                      </div>
                                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                                        <div
                                          className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                                          style={{ width: `${Math.min(100, Math.max(0, p.progress || 0))}%` }}
                                        />
                                      </div>
                                    </div>

                                    {p.nextMilestone && (
                                      <div className="text-[10px] text-slate-600 font-medium truncate pt-1 border-t border-slate-200/60">
                                        🎯 Milestone: <strong className="text-slate-800">{p.nextMilestone}</strong>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="p-3 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs italic">
                                No ongoing projects currently assigned to this employee.
                              </div>
                            )}
                          </div>

                          {/* 2. Tasks Categorized Grid (Doing, To Do, Blocked, Done) */}
                          <div className="space-y-2 pt-2 border-t border-slate-100">
                            <div className="flex items-center justify-between">
                              <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <ListTodo className="w-3.5 h-3.5 text-indigo-500" />
                                <span>Task Status Breakdown ({empTasks.length} tasks)</span>
                              </div>
                              <span className="text-[11px] text-slate-500">
                                Click a task to view / edit status
                              </span>
                            </div>

                            {empTasks.length === 0 ? (
                              <div className="p-6 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-slate-400 text-xs italic">
                                No tasks logged or matching current filters for {emp.name}.
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {/* COLUMN: DOING (IN PROGRESS) */}
                                <div className="bg-blue-50/50 border border-blue-200/60 rounded-2xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between text-blue-900 border-b border-blue-200/60 pb-2">
                                    <div className="flex items-center gap-1.5 font-black text-xs uppercase">
                                      <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                                      <span>Doing</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white font-black text-[10px]">
                                      {doingTasks.length}
                                    </span>
                                  </div>

                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {doingTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-blue-400 italic">
                                        No tasks in progress
                                      </div>
                                    ) : (
                                      doingTasks.map((t) => (
                                        <TaskCard
                                          key={t.id || t._id}
                                          task={t}
                                          onEdit={() => setEditingTask(t)}
                                          onQuickStatusChange={handleQuickStatusChange}
                                        />
                                      ))
                                    )}
                                  </div>
                                </div>

                                {/* COLUMN: TO DO */}
                                <div className="bg-amber-50/40 border border-amber-200/60 rounded-2xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between text-amber-900 border-b border-amber-200/60 pb-2">
                                    <div className="flex items-center gap-1.5 font-black text-xs uppercase">
                                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                                      <span>To Do</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full bg-amber-600 text-white font-black text-[10px]">
                                      {todoTasks.length}
                                    </span>
                                  </div>

                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {todoTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-amber-500 italic">
                                        No tasks to do
                                      </div>
                                    ) : (
                                      todoTasks.map((t) => (
                                        <TaskCard
                                          key={t.id || t._id}
                                          task={t}
                                          onEdit={() => setEditingTask(t)}
                                          onQuickStatusChange={handleQuickStatusChange}
                                        />
                                      ))
                                    )}
                                  </div>
                                </div>

                                {/* COLUMN: BLOCKED */}
                                <div className="bg-rose-50/40 border border-rose-200/60 rounded-2xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between text-rose-900 border-b border-rose-200/60 pb-2">
                                    <div className="flex items-center gap-1.5 font-black text-xs uppercase">
                                      <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                                      <span>Blocked</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white font-black text-[10px]">
                                      {blockedTasks.length}
                                    </span>
                                  </div>

                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {blockedTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-rose-400 italic">
                                        No blocked tasks
                                      </div>
                                    ) : (
                                      blockedTasks.map((t) => (
                                        <TaskCard
                                          key={t.id || t._id}
                                          task={t}
                                          onEdit={() => setEditingTask(t)}
                                          onQuickStatusChange={handleQuickStatusChange}
                                        />
                                      ))
                                    )}
                                  </div>
                                </div>

                                {/* COLUMN: DONE */}
                                <div className="bg-emerald-50/40 border border-emerald-200/60 rounded-2xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between text-emerald-900 border-b border-emerald-200/60 pb-2">
                                    <div className="flex items-center gap-1.5 font-black text-xs uppercase">
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                      <span>Done</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white font-black text-[10px]">
                                      {doneTasks.length}
                                    </span>
                                  </div>

                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {doneTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-emerald-500 italic">
                                        No completed tasks
                                      </div>
                                    ) : (
                                      doneTasks.map((t) => (
                                        <TaskCard
                                          key={t.id || t._id}
                                          task={t}
                                          onEdit={() => setEditingTask(t)}
                                          onQuickStatusChange={handleQuickStatusChange}
                                        />
                                      ))
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ============================================================ */}
          {/* VIEW MODE 2: PROJECT-WISE VIEW */}
          {/* ============================================================ */}
          {viewMode === "project" && (
            <div className="space-y-6">
              {displayProjects.length === 0 ? (
                <div className="p-12 bg-white border border-dashed border-slate-300 rounded-3xl text-center space-y-3">
                  <div className="text-slate-700 font-bold text-sm">
                    No projects or tasks found matching the current filters.
                  </div>
                  {isFilterActive && (
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedEmployeeId("ALL");
                        setSelectedProjectName("ALL");
                        setStatusFilter("ALL");
                        setPriorityFilter("ALL");
                      }}
                      className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <span>Clear All Filters</span>
                    </button>
                  )}
                </div>
              ) : (
                displayProjects.map((proj) => {
                  const projId = String(proj.id || proj._id);
                  const isExpanded = expandedItems[projId] ?? true;

                  // Assigned employees to this project
                  const projEmployees = getEmployeesForProject(proj);

                  // Filtered tasks for this project
                  const projTasks = filteredTasks.filter((t) => isTaskBelongsToProject(t, proj));

                  const doingTasks = projTasks.filter((t) => t.status === "Doing");
                  const todoTasks = projTasks.filter((t) => t.status === "To Do");
                  const blockedTasks = projTasks.filter((t) => t.status === "Blocked");
                  const doneTasks = projTasks.filter((t) => t.status === "Done");

                  return (
                    <div
                      key={projId}
                      className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs hover:border-slate-300 transition-all"
                    >
                      {/* Project Card Header */}
                      <div className="p-5 sm:p-6 bg-linear-to-r from-slate-50 to-white border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          {/* Folder Icon */}
                          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white font-black text-base flex items-center justify-center shadow-md shadow-emerald-600/20 shrink-0">
                            <FolderKanban className="w-6 h-6" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-black text-base sm:text-lg text-slate-950 truncate">
                                {proj.title}
                              </h3>
                              {renderProjectStatusBadge(proj.status)}
                            </div>
                            <div className="text-xs text-slate-500 font-medium flex items-center gap-2 flex-wrap mt-0.5">
                              <span>Progress: <strong className="text-slate-800">{proj.progress || 0}%</strong></span>
                              {proj.nextMilestone && (
                                <>
                                  <span>•</span>
                                  <span>Milestone: <strong className="text-slate-800">{proj.nextMilestone}</strong></span>
                                </>
                              )}
                              {proj.githubRepo && (
                                <>
                                  <span>•</span>
                                  <a
                                    href={proj.githubRepo}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-indigo-600 hover:underline flex items-center gap-1 font-bold"
                                  >
                                    <span>Repo</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Status Pills Summary for this project */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-1 bg-blue-50 border border-blue-200 rounded-lg text-xs font-black text-blue-700 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                            <span>Doing: {doingTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-amber-50 border border-amber-200 rounded-lg text-xs font-black text-amber-800 flex items-center gap-1">
                            <span>To Do: {todoTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-rose-50 border border-rose-200 rounded-lg text-xs font-black text-rose-700 flex items-center gap-1">
                            <span>Blocked: {blockedTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-black text-emerald-800 flex items-center gap-1">
                            <span>Done: {doneTasks.length}</span>
                          </span>

                          {/* Expand/Collapse Button */}
                          <button
                            onClick={() => toggleExpanded(projId)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer ml-1"
                            title={isExpanded ? "Collapse" : "Expand"}
                          >
                            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>

                      {/* Expandable Body */}
                      {isExpanded && (
                        <div className="p-5 sm:p-6 space-y-6">
                          {/* Assigned Team Members Row */}
                          <div className="space-y-2">
                            <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-indigo-500" />
                              <span>Assigned Team Members ({projEmployees.length})</span>
                            </div>

                            {projEmployees.length > 0 ? (
                              <div className="flex flex-wrap gap-2">
                                {projEmployees.map((emp) => {
                                  const empTasksCount = projTasks.filter((t) =>
                                    isTaskBelongsToEmployee(t, emp)
                                  ).length;

                                  return (
                                    <div
                                      key={emp.id || emp._id}
                                      className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-2 text-xs font-bold text-slate-800 shadow-2xs"
                                    >
                                      <div className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] flex items-center justify-center font-black">
                                        {emp.name.charAt(0).toUpperCase()}
                                      </div>
                                      <span>{emp.name}</span>
                                      <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] rounded-md font-extrabold">
                                        {empTasksCount} tasks
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="p-3 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs italic">
                                No team members explicitly tagged in this project settings.
                              </div>
                            )}
                          </div>

                          {/* High-level Project Epics/Main Tasks if any */}
                          {proj.mainTasks && proj.mainTasks.length > 0 && (
                            <div className="space-y-2 pt-2 border-t border-slate-100">
                              <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <Layers className="w-3.5 h-3.5 text-emerald-500" />
                                <span>Project Epics / Main Milestones ({proj.mainTasks.length})</span>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                {proj.mainTasks.map((mt, idx) => {
                                  const taskAssignedEmps = employees.filter((e) => {
                                    const eId = String(e.id || e._id || "");
                                    return eId ? (mt.assignedEmployees || []).includes(eId) : false;
                                  });

                                  return (
                                    <div
                                      key={mt._id || idx}
                                      className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs"
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <div className="font-bold text-slate-900 truncate">
                                          <span className="text-slate-400 font-mono mr-1.5">#{idx + 1}</span>
                                          <span>{mt.title}</span>
                                        </div>
                                        <span className="px-2 py-0.5 bg-white border border-slate-200 text-[10px] font-extrabold text-slate-700 rounded shrink-0">
                                          {mt.status || "In Progress"}
                                        </span>
                                      </div>

                                      <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-200/60 flex items-center gap-1.5 flex-wrap">
                                        <span className="font-bold uppercase text-slate-400">Assignees:</span>
                                        {taskAssignedEmps.length > 0 ? (
                                          taskAssignedEmps.map((emp) => (
                                            <span
                                              key={emp.id || emp._id}
                                              className="px-1.5 py-0.2 bg-indigo-50 text-indigo-900 border border-indigo-200 rounded font-semibold text-[9px]"
                                            >
                                              {emp.name}
                                            </span>
                                          ))
                                        ) : (
                                          <span className="italic text-slate-400 font-medium">All Project Members</span>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Sub-Tasks Breakdown by Status */}
                          <div className="space-y-2 pt-2 border-t border-slate-100">
                            <div className="flex items-center justify-between">
                              <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <ListTodo className="w-3.5 h-3.5 text-indigo-500" />
                                <span>Project Tasks Breakdown ({projTasks.length} tasks)</span>
                              </div>
                              <span className="text-[11px] text-slate-500">
                                Click a task to view / edit status
                              </span>
                            </div>

                            {projTasks.length === 0 ? (
                              <div className="p-6 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-slate-400 text-xs italic">
                                No sub-tasks logged by employees for {proj.title} yet.
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {/* DOING */}
                                <div className="bg-blue-50/50 border border-blue-200/60 rounded-2xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between text-blue-900 border-b border-blue-200/60 pb-2">
                                    <div className="flex items-center gap-1.5 font-black text-xs uppercase">
                                      <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                                      <span>Doing</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white font-black text-[10px]">
                                      {doingTasks.length}
                                    </span>
                                  </div>
                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {doingTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-blue-400 italic">
                                        No tasks in progress
                                      </div>
                                    ) : (
                                      doingTasks.map((t) => (
                                        <TaskCard
                                          key={t.id || t._id}
                                          task={t}
                                          showEmployee
                                          onEdit={() => setEditingTask(t)}
                                          onQuickStatusChange={handleQuickStatusChange}
                                        />
                                      ))
                                    )}
                                  </div>
                                </div>

                                {/* TO DO */}
                                <div className="bg-amber-50/40 border border-amber-200/60 rounded-2xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between text-amber-900 border-b border-amber-200/60 pb-2">
                                    <div className="flex items-center gap-1.5 font-black text-xs uppercase">
                                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                                      <span>To Do</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full bg-amber-600 text-white font-black text-[10px]">
                                      {todoTasks.length}
                                    </span>
                                  </div>
                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {todoTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-amber-500 italic">
                                        No tasks to do
                                      </div>
                                    ) : (
                                      todoTasks.map((t) => (
                                        <TaskCard
                                          key={t.id || t._id}
                                          task={t}
                                          showEmployee
                                          onEdit={() => setEditingTask(t)}
                                          onQuickStatusChange={handleQuickStatusChange}
                                        />
                                      ))
                                    )}
                                  </div>
                                </div>

                                {/* BLOCKED */}
                                <div className="bg-rose-50/40 border border-rose-200/60 rounded-2xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between text-rose-900 border-b border-rose-200/60 pb-2">
                                    <div className="flex items-center gap-1.5 font-black text-xs uppercase">
                                      <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                                      <span>Blocked</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white font-black text-[10px]">
                                      {blockedTasks.length}
                                    </span>
                                  </div>
                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {blockedTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-rose-400 italic">
                                        No blocked tasks
                                      </div>
                                    ) : (
                                      blockedTasks.map((t) => (
                                        <TaskCard
                                          key={t.id || t._id}
                                          task={t}
                                          showEmployee
                                          onEdit={() => setEditingTask(t)}
                                          onQuickStatusChange={handleQuickStatusChange}
                                        />
                                      ))
                                    )}
                                  </div>
                                </div>

                                {/* DONE */}
                                <div className="bg-emerald-50/40 border border-emerald-200/60 rounded-2xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between text-emerald-900 border-b border-emerald-200/60 pb-2">
                                    <div className="flex items-center gap-1.5 font-black text-xs uppercase">
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                      <span>Done</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white font-black text-[10px]">
                                      {doneTasks.length}
                                    </span>
                                  </div>
                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {doneTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-emerald-500 italic">
                                        No completed tasks
                                      </div>
                                    ) : (
                                      doneTasks.map((t) => (
                                        <TaskCard
                                          key={t.id || t._id}
                                          task={t}
                                          showEmployee
                                          onEdit={() => setEditingTask(t)}
                                          onQuickStatusChange={handleQuickStatusChange}
                                        />
                                      ))
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {/* Also display any General / Independent Tasks not mapped to any known ongoing project */}
              {(() => {
                const unassignedTasks = filteredTasks.filter(
                  (t) =>
                    !projects.some((p) => p.title.trim().toLowerCase() === (t.projectName || "").trim().toLowerCase())
                );
                if (selectedProjectName !== "ALL" && selectedProjectName !== "General Task") return null;
                if (unassignedTasks.length === 0) return null;

                return (
                  <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
                    <div className="p-5 sm:p-6 bg-slate-100 border-b border-slate-200 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-800 text-white flex items-center justify-center font-bold">
                          <Tag className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-black text-base text-slate-900">
                            General & Independent Tasks ({unassignedTasks.length})
                          </h3>
                          <p className="text-xs text-slate-500">Tasks logged without a specific ongoing project</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-5 sm:p-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {unassignedTasks.map((t) => (
                          <TaskCard
                            key={t.id || t._id}
                            task={t}
                            showEmployee
                            showProject
                            onEdit={() => setEditingTask(t)}
                            onQuickStatusChange={handleQuickStatusChange}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ============================================================ */}
          {/* VIEW MODE 3: FULL KANBAN BOARD VIEW */}
          {/* ============================================================ */}
          {viewMode === "kanban" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* KANBAN COLUMN 1: TO DO */}
              <div className="bg-white border border-slate-200 rounded-3xl p-4 space-y-3 shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-amber-500" />
                    <h3 className="font-black text-xs uppercase tracking-wider text-slate-900">To Do</h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-black">
                    {filteredTasks.filter((t) => t.status === "To Do").length}
                  </span>
                </div>
                <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
                  {filteredTasks.filter((t) => t.status === "To Do").length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400 italic">No tasks in To Do</div>
                  ) : (
                    filteredTasks
                      .filter((t) => t.status === "To Do")
                      .map((t) => (
                        <TaskCard
                          key={t.id || t._id}
                          task={t}
                          showEmployee
                          showProject
                          onEdit={() => setEditingTask(t)}
                          onQuickStatusChange={handleQuickStatusChange}
                        />
                      ))
                  )}
                </div>
              </div>

              {/* KANBAN COLUMN 2: DOING */}
              <div className="bg-white border-2 border-blue-200 rounded-3xl p-4 space-y-3 shadow-md shadow-blue-500/5">
                <div className="flex items-center justify-between pb-3 border-b border-blue-100">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-blue-600 animate-pulse" />
                    <h3 className="font-black text-xs uppercase tracking-wider text-blue-950">Doing (In Progress)</h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-xs font-black">
                    {filteredTasks.filter((t) => t.status === "Doing").length}
                  </span>
                </div>
                <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
                  {filteredTasks.filter((t) => t.status === "Doing").length === 0 ? (
                    <div className="p-8 text-center text-xs text-blue-400 italic">No tasks currently in progress</div>
                  ) : (
                    filteredTasks
                      .filter((t) => t.status === "Doing")
                      .map((t) => (
                        <TaskCard
                          key={t.id || t._id}
                          task={t}
                          showEmployee
                          showProject
                          onEdit={() => setEditingTask(t)}
                          onQuickStatusChange={handleQuickStatusChange}
                        />
                      ))
                  )}
                </div>
              </div>

              {/* KANBAN COLUMN 3: BLOCKED */}
              <div className="bg-white border border-rose-200 rounded-3xl p-4 space-y-3 shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-rose-100">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-600" />
                    <h3 className="font-black text-xs uppercase tracking-wider text-rose-950">Blocked</h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-xs font-black">
                    {filteredTasks.filter((t) => t.status === "Blocked").length}
                  </span>
                </div>
                <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
                  {filteredTasks.filter((t) => t.status === "Blocked").length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400 italic">No blocked tasks</div>
                  ) : (
                    filteredTasks
                      .filter((t) => t.status === "Blocked")
                      .map((t) => (
                        <TaskCard
                          key={t.id || t._id}
                          task={t}
                          showEmployee
                          showProject
                          onEdit={() => setEditingTask(t)}
                          onQuickStatusChange={handleQuickStatusChange}
                        />
                      ))
                  )}
                </div>
              </div>

              {/* KANBAN COLUMN 4: DONE */}
              <div className="bg-white border border-emerald-200 rounded-3xl p-4 space-y-3 shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-600" />
                    <h3 className="font-black text-xs uppercase tracking-wider text-emerald-950">Done</h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-black">
                    {filteredTasks.filter((t) => t.status === "Done").length}
                  </span>
                </div>
                <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
                  {filteredTasks.filter((t) => t.status === "Done").length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400 italic">No completed tasks</div>
                  ) : (
                    filteredTasks
                      .filter((t) => t.status === "Done")
                      .map((t) => (
                        <TaskCard
                          key={t.id || t._id}
                          task={t}
                          showEmployee
                          showProject
                          onEdit={() => setEditingTask(t)}
                          onQuickStatusChange={handleQuickStatusChange}
                        />
                      ))
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ============================================================ */}
      {/* 5. EDIT TASK MODAL */}
      {/* ============================================================ */}
      {editingTask && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm uppercase tracking-wider">Edit Task Details</h3>
                  <p className="text-xs text-slate-400">{editingTask.projectName || "General Task"}</p>
                </div>
              </div>
              <button
                onClick={() => setEditingTask(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveTaskDetails} className="p-6 space-y-4">
              {statusChangeMsg && (
                <div
                  className={`p-3 rounded-xl text-xs font-bold ${
                    statusChangeMsg.error
                      ? "bg-rose-50 text-rose-700 border border-rose-200"
                      : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  }`}
                >
                  {statusChangeMsg.text}
                </div>
              )}

              {/* Task Title */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  value={editingTask.title}
                  onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Assignee & Project Info */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="block text-[10px] font-black uppercase text-slate-400">Assignee</span>
                  <strong className="text-slate-900">{editingTask.employeeName || "Unknown"}</strong>
                  <div className="text-[10px] text-slate-500 truncate">{editingTask.employeeEmail}</div>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="block text-[10px] font-black uppercase text-slate-400">Project</span>
                  <strong className="text-slate-900 truncate block">{editingTask.projectName}</strong>
                  {editingTask.mainTaskTitle && (
                    <div className="text-[10px] text-indigo-600 truncate font-semibold">
                      Epic: {editingTask.mainTaskTitle}
                    </div>
                  )}
                </div>
              </div>

              {/* Status & Priority Row */}
              <div className="grid grid-cols-2 gap-3">
                {/* Status Selector */}
                <div>
                  <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                    Status *
                  </label>
                  <select
                    value={editingTask.status}
                    onChange={(e) =>
                      setEditingTask({
                        ...editingTask,
                        status: e.target.value as any,
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="To Do">🟡 To Do</option>
                    <option value="Doing">🔵 Doing (In Progress)</option>
                    <option value="Blocked">🔴 Blocked</option>
                    <option value="Done">🟢 Done</option>
                  </select>
                </div>

                {/* Priority Selector */}
                <div>
                  <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                    Priority *
                  </label>
                  <select
                    value={editingTask.priority}
                    onChange={(e) =>
                      setEditingTask({
                        ...editingTask,
                        priority: e.target.value as any,
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                  Due Date
                </label>
                <input
                  type="text"
                  placeholder="e.g. Oct 30 or 2026-10-30"
                  value={editingTask.dueDate || ""}
                  onChange={(e) => setEditingTask({ ...editingTask, dueDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Blocked Reason (if Blocked) */}
              {editingTask.status === "Blocked" && (
                <div>
                  <label className="block text-xs font-black uppercase text-rose-700 mb-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Roadblock / Reason for Blocked Status *</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Describe what is blocking this task (e.g. waiting for API keys, designer feedback)..."
                    value={editingTask.blockedReason || ""}
                    onChange={(e) => setEditingTask({ ...editingTask, blockedReason: e.target.value })}
                    className="w-full px-3.5 py-2 bg-rose-50 border border-rose-300 rounded-xl text-xs font-medium text-rose-950 focus:outline-hidden focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              )}

              {/* Actions Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleDeleteTask}
                  disabled={isDeletingTask}
                  className="px-3.5 py-2 rounded-xl text-rose-600 hover:bg-rose-50 font-bold text-xs uppercase transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Task</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingTask(null)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs uppercase cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingTask}
                    className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isSavingTask ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 6. ASSIGN NEW TASK MODAL */}
      {/* ============================================================ */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm uppercase tracking-wider">Assign New Task</h3>
                  <p className="text-xs text-slate-400">Assign a sub-task directly to an employee & project</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateTask} className="p-6 space-y-4">
              {/* Task Title */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Implement Payment Gateway webhook validation"
                  value={newTaskForm.title}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Assignee Dropdown */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                  Assign To Employee *
                </label>
                <select
                  required
                  value={newTaskForm.employeeId}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, employeeId: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Select Employee --</option>
                  {employees.map((emp) => (
                    <option key={emp.id || emp._id} value={emp.id || emp._id}>
                      {emp.name} ({emp.position || emp.role})
                    </option>
                  ))}
                </select>
              </div>

              {/* Project Dropdown */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                  Project *
                </label>
                <select
                  required
                  value={newTaskForm.projectName}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, projectName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Select Project --</option>
                  {uniqueProjectNames.map((pName) => (
                    <option key={pName} value={pName}>
                      {pName}
                    </option>
                  ))}
                  <option value="General Task">General Task (No Project)</option>
                </select>
              </div>

              {/* Status & Priority Row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                    Initial Status
                  </label>
                  <select
                    value={newTaskForm.status}
                    onChange={(e) =>
                      setNewTaskForm({
                        ...newTaskForm,
                        status: e.target.value as any,
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="To Do">🟡 To Do</option>
                    <option value="Doing">🔵 Doing (In Progress)</option>
                    <option value="Blocked">🔴 Blocked</option>
                    <option value="Done">🟢 Done</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={newTaskForm.priority}
                    onChange={(e) =>
                      setNewTaskForm({
                        ...newTaskForm,
                        priority: e.target.value as any,
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                  Due Date (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Tomorrow or Nov 05"
                  value={newTaskForm.dueDate}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, dueDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingTask}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider shadow-md shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSavingTask ? "Assigning..." : "Assign Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// REUSABLE TASK CARD COMPONENT
// =========================================================================
interface TaskCardProps {
  task: TaskItemType;
  showEmployee?: boolean;
  showProject?: boolean;
  onEdit: () => void;
  onQuickStatusChange: (task: TaskItemType, status: "To Do" | "Doing" | "Blocked" | "Done") => void;
}

function TaskCard({
  task,
  showEmployee = false,
  showProject = false,
  onEdit,
  onQuickStatusChange,
}: TaskCardProps) {
  const getStatusBorder = () => {
    switch (task.status) {
      case "Doing":
        return "border-blue-200 hover:border-blue-400 bg-white shadow-sm shadow-blue-500/5";
      case "To Do":
        return "border-amber-200 hover:border-amber-400 bg-white";
      case "Blocked":
        return "border-rose-300 hover:border-rose-400 bg-rose-50/20";
      case "Done":
        return "border-emerald-200 hover:border-emerald-400 bg-white/90";
      default:
        return "border-slate-200 bg-white";
    }
  };

  const getPriorityBadge = (p: string) => {
    switch (p) {
      case "High":
        return "bg-rose-100 text-rose-800 border-rose-300";
      case "Medium":
        return "bg-amber-100 text-amber-800 border-amber-300";
      default:
        return "bg-slate-100 text-slate-700 border-slate-300";
    }
  };

  return (
    <div
      onClick={onEdit}
      className={`p-3 rounded-2xl border ${getStatusBorder()} transition-all cursor-pointer group space-y-2 relative`}
    >
      {/* Top Tag Row */}
      <div className="flex items-center justify-between gap-1.5 flex-wrap">
        {showProject && task.projectName && (
          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded text-[9px] font-black uppercase tracking-wider truncate max-w-[120px]">
            {task.projectName}
          </span>
        )}

        <span
          className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase border ${getPriorityBadge(
            task.priority
          )}`}
        >
          {task.priority || "Medium"}
        </span>

        {task.dueDate && (
          <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1 ml-auto">
            <Calendar className="w-2.5 h-2.5 text-slate-400" />
            <span>{task.dueDate}</span>
          </span>
        )}
      </div>

      {/* Task Title */}
      <h4 className="font-extrabold text-xs text-slate-950 group-hover:text-indigo-600 transition-colors leading-snug">
        {task.title}
      </h4>

      {/* If Blocked: Roadblock Notice */}
      {task.status === "Blocked" && task.blockedReason && (
        <div className="p-2 bg-rose-100/70 border border-rose-200 rounded-xl text-[10px] font-medium text-rose-900 space-y-0.5">
          <span className="font-black uppercase tracking-wider text-[9px] text-rose-700 flex items-center gap-1">
            <AlertCircle className="w-3 h-3 text-rose-600 shrink-0" />
            Blocker:
          </span>
          <p className="line-clamp-2">{task.blockedReason}</p>
        </div>
      )}

      {/* Main task / Epic link if available */}
      {task.mainTaskTitle && (
        <div className="text-[10px] text-slate-500 font-medium truncate">
          Epic: <span className="text-slate-800 font-bold">{task.mainTaskTitle}</span>
        </div>
      )}

      {/* Bottom Footer: Assignee + Quick Action controls */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[10px]">
        {showEmployee ? (
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-4 h-4 rounded-full bg-slate-900 text-white text-[9px] flex items-center justify-center font-bold shrink-0">
              {task.employeeName ? task.employeeName.charAt(0).toUpperCase() : "E"}
            </div>
            <span className="font-bold text-slate-700 truncate">{task.employeeName || "Assignee"}</span>
          </div>
        ) : (
          <span className="text-[9px] text-slate-400 font-mono">
            {task.projectName}
          </span>
        )}

        {/* Quick status transition dropdown or buttons */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-1 shrink-0 ml-auto"
        >
          {task.status !== "Doing" && (
            <button
              onClick={() => onQuickStatusChange(task, "Doing")}
              title="Move to Doing"
              className="px-1.5 py-0.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-black text-[9px] uppercase cursor-pointer transition-all"
            >
              Doing
            </button>
          )}

          {task.status !== "Done" && (
            <button
              onClick={() => onQuickStatusChange(task, "Done")}
              title="Mark as Done"
              className="px-1.5 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-black text-[9px] uppercase cursor-pointer transition-all"
            >
              Done
            </button>
          )}

          {task.status === "Done" && (
            <button
              onClick={() => onQuickStatusChange(task, "To Do")}
              title="Reopen as To Do"
              className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-black text-[9px] uppercase cursor-pointer transition-all"
            >
              Reopen
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
