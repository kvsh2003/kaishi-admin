"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  ListTodo,
  CheckCircle2,
  Clock,
  AlertCircle,
  FolderKanban,
  Users,
  Calendar,
  Search,
  RefreshCw,
  Plus,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Edit3,
  Trash2,
  Layers,
  X,
  Tag,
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

interface MainTaskItemType {
  _id?: string;
  title: string;
  description?: string;
  status?: string;
  targetDate?: string;
  assignedEmployees?: string[];
}

interface ProjectType {
  id?: string;
  _id?: string;
  title: string;
  description?: string;
  assignedEmployees: string[];
  mainTasks?: MainTaskItemType[];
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

  // Helper: check if an employee matches an identifier string (id, email, or name)
  const doesEmployeeMatchIdentifier = (emp: EmployeeType, identifier: string) => {
    const str = String(identifier || "").trim().toLowerCase();
    if (!str) return false;
    const empId = String(emp.id || emp._id || "").trim().toLowerCase();
    const empEmail = (emp.email || "").trim().toLowerCase();
    const empName = (emp.name || "").trim().toLowerCase();
    return (
      (Boolean(empId) && str === empId) ||
      (Boolean(empEmail) && str === empEmail) ||
      (Boolean(empName) && str === empName)
    );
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
      (Boolean(empId) && tEmpId === empId) ||
      (Boolean(empEmail) && tEmail === empEmail) ||
      (Boolean(empName) && tName === empName)
    );
  };

  // Helper: check if a task belongs to a project
  const isTaskBelongsToProject = (task: TaskItemType, proj: ProjectType) => {
    const tProj = (task.projectName || "").trim().toLowerCase();
    const pTitle = (proj.title || "").trim().toLowerCase();
    if (!tProj || !pTitle) return false;
    return tProj === pTitle || tProj.includes(pTitle) || pTitle.includes(tProj);
  };

  // Helper: check if a sub-task is linked to a specific main task
  const isSubTaskLinkedToMainTask = (task: TaskItemType, mt: MainTaskItemType, proj: ProjectType) => {
    if (!isTaskBelongsToProject(task, proj)) return false;
    const mtId = String(mt._id || "").trim().toLowerCase();
    const tMainId = String(task.mainTaskId || "").trim().toLowerCase();
    if (mtId && tMainId && mtId === tMainId) return true;

    const mtTitle = (mt.title || "").trim().toLowerCase();
    const tMainTitle = (task.mainTaskTitle || "").trim().toLowerCase();
    if (mtTitle && tMainTitle && mtTitle === tMainTitle) return true;

    return false;
  };

  // Helper: check if employee is assigned to a project directly
  const isEmployeeAssignedToProject = (emp: EmployeeType, proj: ProjectType) => {
    if (Array.isArray(proj.assignedEmployees)) {
      const directMatch = proj.assignedEmployees.some((assigned) =>
        doesEmployeeMatchIdentifier(emp, assigned)
      );
      if (directMatch) return true;
    }

    // Also check if employee is explicitly assigned to any main task inside the project
    if (Array.isArray(proj.mainTasks)) {
      const mainTaskMatch = proj.mainTasks.some(
        (mt) =>
          Array.isArray(mt.assignedEmployees) &&
          mt.assignedEmployees.some((assigned) => doesEmployeeMatchIdentifier(emp, assigned))
      );
      if (mainTaskMatch) return true;
    }

    return false;
  };

  // Helper: check if a Main Task (Epic) is assigned to an employee
  const isMainTaskAssignedToEmployee = (mt: MainTaskItemType, proj: ProjectType, emp: EmployeeType) => {
    // 1. Explicitly listed in mainTask.assignedEmployees
    if (Array.isArray(mt.assignedEmployees) && mt.assignedEmployees.length > 0) {
      const explicitMatch = mt.assignedEmployees.some((assigned) =>
        doesEmployeeMatchIdentifier(emp, assigned)
      );
      if (explicitMatch) return true;
    } else {
      // 2. If mainTask has no specific assignees restriction, it applies to all project members
      if (isEmployeeAssignedToProject(emp, proj)) return true;
    }

    // 3. Employee has a sub-task linked to this main task
    const hasLinkedSubTask = tasks.some(
      (t) => isTaskBelongsToEmployee(t, emp) && isSubTaskLinkedToMainTask(t, mt, proj)
    );
    return hasLinkedSubTask;
  };

  // Helper: get projects assigned to an employee (including via main tasks or sub-tasks)
  const getProjectsForEmployee = (emp: EmployeeType) => {
    return projects.filter(
      (p) =>
        isEmployeeAssignedToProject(emp, p) ||
        tasks.some((t) => isTaskBelongsToEmployee(t, emp) && isTaskBelongsToProject(t, p))
    );
  };

  // Helper: get employees assigned to a project
  const getEmployeesForProject = (proj: ProjectType) => {
    return employees.filter(
      (e) =>
        isEmployeeAssignedToProject(e, proj) ||
        tasks.some((t) => isTaskBelongsToProject(t, proj) && isTaskBelongsToEmployee(t, e))
    );
  };

  // Helper: get all Main Tasks assigned to an employee (respecting project & search filter)
  const getMainTasksForEmployee = (emp: EmployeeType, applyFilters = true) => {
    const result: Array<{
      mainTask: MainTaskItemType;
      project: ProjectType;
      index: number;
      code: string;
      linkedSubTasks: TaskItemType[];
      assignedEmployeesList: EmployeeType[];
    }> = [];

    projects.forEach((proj) => {
      // Check project filter if applying filters
      if (applyFilters && selectedProjectName !== "ALL") {
        const pTitle = (proj.title || "").trim().toLowerCase();
        const sProj = selectedProjectName.trim().toLowerCase();
        if (pTitle !== sProj && !pTitle.includes(sProj) && !sProj.includes(pTitle)) {
          return;
        }
      }

      if (!Array.isArray(proj.mainTasks) || proj.mainTasks.length === 0) return;

      proj.mainTasks.forEach((mt, idx) => {
        if (!isMainTaskAssignedToEmployee(mt, proj, emp)) return;

        const linkedSubTasks = tasks.filter(
          (t) => isTaskBelongsToEmployee(t, emp) && isSubTaskLinkedToMainTask(t, mt, proj)
        );

        // If search query is active, match main task title, description, project title, or any linked sub-task
        if (applyFilters && searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchesMt =
            mt.title?.toLowerCase().includes(q) ||
            mt.description?.toLowerCase().includes(q) ||
            proj.title?.toLowerCase().includes(q) ||
            emp.name?.toLowerCase().includes(q);
          const matchesSub = linkedSubTasks.some((t) => t.title?.toLowerCase().includes(q));
          if (!matchesMt && !matchesSub) return;
        }

        const assignedEmployeesList =
          Array.isArray(mt.assignedEmployees) && mt.assignedEmployees.length > 0
            ? employees.filter((e) =>
                mt.assignedEmployees!.some((assigned) => doesEmployeeMatchIdentifier(e, assigned))
              )
            : getEmployeesForProject(proj);

        result.push({
          mainTask: mt,
          project: proj,
          index: idx + 1,
          code: `MT-${String(idx + 1).padStart(2, "0")}`,
          linkedSubTasks,
          assignedEmployeesList,
        });
      });
    });

    return result;
  };

  // Filter sub-tasks based on global search & filters
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = task.title?.toLowerCase().includes(q);
        const matchesMainTitle = task.mainTaskTitle?.toLowerCase().includes(q);
        const matchesProject = task.projectName?.toLowerCase().includes(q);
        const matchesEmp = task.employeeName?.toLowerCase().includes(q);
        const matchesBlocker = task.blockedReason?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesMainTitle && !matchesProject && !matchesEmp && !matchesBlocker) {
          return false;
        }
      }

      // 2. Employee filter
      if (selectedEmployeeId !== "ALL") {
        const emp = employees.find((e) => String(e.id || e._id) === String(selectedEmployeeId));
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

  // Count total matched main tasks across current filter context
  const matchedMainTasksCount = useMemo(() => {
    if (selectedEmployeeId !== "ALL") {
      const emp = employees.find((e) => String(e.id || e._id) === String(selectedEmployeeId));
      return emp ? getMainTasksForEmployee(emp, true).length : 0;
    }
    let totalMt = 0;
    projects.forEach((p) => {
      if (selectedProjectName !== "ALL") {
        const pTitle = (p.title || "").trim().toLowerCase();
        const sProj = selectedProjectName.trim().toLowerCase();
        if (pTitle !== sProj && !pTitle.includes(sProj) && !sProj.includes(pTitle)) return;
      }
      totalMt += Array.isArray(p.mainTasks) ? p.mainTasks.length : 0;
    });
    return totalMt;
  }, [selectedEmployeeId, selectedProjectName, employees, projects, tasks, searchQuery]);

  const stats = useMemo(() => {
    const targetTasks = isFilterActive ? filteredTasks : tasks;

    const total = targetTasks.length;
    const doing = targetTasks.filter((t) => t.status === "Doing").length;
    const todo = targetTasks.filter((t) => t.status === "To Do").length;
    const blocked = targetTasks.filter((t) => t.status === "Blocked").length;
    const done = targetTasks.filter((t) => t.status === "Done").length;

    const activeProjects = isFilterActive
      ? selectedEmployeeId !== "ALL"
        ? (() => {
            const emp = employees.find((e) => String(e.id || e._id) === String(selectedEmployeeId));
            return emp ? getProjectsForEmployee(emp).length : 0;
          })()
        : new Set(targetTasks.map((t) => (t.projectName || "").trim())).size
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
      mainTasksCount: matchedMainTasksCount,
      activeEmployees: activeEmps.size,
      isFilterActive,
    };
  }, [tasks, filteredTasks, projects, isFilterActive, selectedEmployeeId, employees, matchedMainTasksCount]);

  // Toggle item expanded state
  const toggleExpanded = (id: string) => {
    setExpandedItems((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? true),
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

  // Helper status badge styling (Archipro / Velora Klein pastel dot badges)
  const renderStatusBadge = (status: string, blockedReason?: string) => {
    switch (status) {
      case "Doing":
      case "In Progress":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-purple-50 text-purple-700 border border-purple-200/70 whitespace-nowrap shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
            <span>{status}</span>
          </span>
        );
      case "To Do":
      case "Pending":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200/70 whitespace-nowrap shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
            <span>{status}</span>
          </span>
        );
      case "Blocked":
        return (
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200/70 cursor-help whitespace-nowrap shrink-0"
            title={blockedReason ? `Blocker: ${blockedReason}` : "Blocked Task"}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
            <span>Blocked</span>
          </span>
        );
      case "Done":
      case "Completed":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70 whitespace-nowrap shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            <span>{status}</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200/80 whitespace-nowrap shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 shrink-0" />
            <span>{status || "In Progress"}</span>
          </span>
        );
    }
  };

  // Project status styling (Studio pastel dot badges)
  const renderProjectStatusBadge = (status: string) => {
    switch (status) {
      case "On track":
        return (
          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70 inline-flex items-center gap-1.5 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>On track</span>
          </span>
        );
      case "At risk":
        return (
          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200/70 inline-flex items-center gap-1.5 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>At risk</span>
          </span>
        );
      case "Completed":
        return (
          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-purple-50 text-purple-700 border border-purple-200/70 inline-flex items-center gap-1.5 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            <span>Completed</span>
          </span>
        );
      case "On hold":
        return (
          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200/70 inline-flex items-center gap-1.5 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>On hold</span>
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200/80 shrink-0">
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
      const empId = String(emp.id || emp._id || "").toLowerCase();

      // 1. If a specific employee is selected, ALWAYS show that employee so all their main tasks & sub-tasks are visible
      if (selectedEmployeeId !== "ALL") {
        return empId === selectedEmployeeId.toLowerCase();
      }

      const empMainTasks = getMainTasksForEmployee(emp, true);

      // 2. Project filter
      if (selectedProjectName !== "ALL") {
        const hasTasksInProject = filteredTasks.some((t) => isTaskBelongsToEmployee(t, emp));
        const targetProj = projects.find(
          (p) => (p.title || "").trim().toLowerCase() === selectedProjectName.trim().toLowerCase()
        );
        const isAssigned = targetProj ? isEmployeeAssignedToProject(emp, targetProj) : false;
        if (!hasTasksInProject && !isAssigned && empMainTasks.length === 0) return false;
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
        if (!matchesSelf && !hasMatchingTask && empMainTasks.length === 0) return false;
      }

      // 6. If onlyActiveEmployees checkbox is checked
      if (onlyActiveEmployees) {
        const empTasks = tasks.filter((t) => isTaskBelongsToEmployee(t, emp));
        const empProjects = getProjectsForEmployee(emp);
        if (empTasks.length === 0 && empProjects.length === 0 && empMainTasks.length === 0) return false;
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
        const emp = employees.find((e) => String(e.id || e._id) === String(selectedEmployeeId));
        if (emp) {
          const isAssigned = isEmployeeAssignedToProject(emp, proj);
          const hasMainTask =
            Array.isArray(proj.mainTasks) &&
            proj.mainTasks.some((mt) => isMainTaskAssignedToEmployee(mt, proj, emp));
          const hasTasks = tasks.some(
            (t) => isTaskBelongsToProject(t, proj) && isTaskBelongsToEmployee(t, emp)
          );
          if (!isAssigned && !hasMainTask && !hasTasks) return false;
        }
      }

      // 3. Status filter
      if (statusFilter !== "ALL") {
        const hasMatchingStatus = filteredTasks.some((t) => isTaskBelongsToProject(t, proj));
        if (!hasMatchingStatus && selectedEmployeeId === "ALL") return false;
      }

      // 4. Priority filter
      if (priorityFilter !== "ALL") {
        const hasMatchingPriority = filteredTasks.some((t) => isTaskBelongsToProject(t, proj));
        if (!hasMatchingPriority && selectedEmployeeId === "ALL") return false;
      }

      // 5. Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesProj =
          proj.title?.toLowerCase().includes(q) ||
          proj.description?.toLowerCase().includes(q) ||
          (Array.isArray(proj.mainTasks) &&
            proj.mainTasks.some((mt) => mt.title?.toLowerCase().includes(q)));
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
    tasks,
  ]);

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedEmployeeId("ALL");
    setSelectedProjectName("ALL");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
  };

  return (
    <div className="space-y-5">
      {/* 1. SUB-HEADER TABS & ACTIONS BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200/80 pb-2.5">
        <div className="flex items-center gap-6">
          <button
            onClick={() => setViewMode("employee")}
            className={`text-xs transition-all cursor-pointer pb-2.5 -mb-3 ${
              viewMode === "employee"
                ? "border-b-2 border-zinc-900 font-semibold text-zinc-900"
                : "text-zinc-400 hover:text-zinc-700 font-medium"
            }`}
          >
            Employee Wise
          </button>

          <button
            onClick={() => setViewMode("project")}
            className={`text-xs transition-all cursor-pointer pb-2.5 -mb-3 ${
              viewMode === "project"
                ? "border-b-2 border-zinc-900 font-semibold text-zinc-900"
                : "text-zinc-400 hover:text-zinc-700 font-medium"
            }`}
          >
            Project Wise
          </button>

          <button
            onClick={() => setViewMode("kanban")}
            className={`text-xs transition-all cursor-pointer pb-2.5 -mb-3 ${
              viewMode === "kanban"
                ? "border-b-2 border-zinc-900 font-semibold text-zinc-900"
                : "text-zinc-400 hover:text-zinc-700 font-medium"
            }`}
          >
            Kanban Board
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-4 py-1.5 rounded-full shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Assign New Task</span>
          </button>

          <button
            onClick={handleManualRefresh}
            disabled={refreshing || loading}
            className="bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-700 font-medium text-xs px-3.5 py-1.5 rounded-full border border-zinc-200/80 flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing || loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. STATS KPI SCHEDULE STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border border-zinc-200/90 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70 bg-white">
        <div className="p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xl font-semibold text-zinc-900">{stats.doing}</span>
            <span className="w-2 h-2 rounded-full bg-purple-500" />
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Doing (In Progress)</div>
        </div>

        <div className="p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xl font-semibold text-zinc-900">{stats.todo}</span>
            <span className="w-2 h-2 rounded-full bg-amber-500" />
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">To Do (Pending)</div>
        </div>

        <div className="p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xl font-semibold text-zinc-900">{stats.blocked}</span>
            <span className="w-2 h-2 rounded-full bg-rose-500" />
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Blocked Tasks</div>
        </div>

        <div className="p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xl font-semibold text-zinc-900">{stats.done}</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Approved / Done</div>
        </div>

        <div className="p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xl font-semibold text-zinc-900">{stats.mainTasksCount}</span>
            <span className="w-2 h-2 rounded-full bg-zinc-900" />
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Assigned Main Tasks</div>
        </div>

        <div className="p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xl font-semibold text-zinc-900">{stats.total}</span>
            <span className="w-2 h-2 rounded-full bg-[#0090ff]" />
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Assigned Sub-Tasks</div>
        </div>
      </div>

      {/* 3. STUDIO FILTER SCHEDULE BAR */}
      <div className="bg-white p-4 rounded-xl border border-zinc-200/90 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-900">Filter Schedule</span>
            <span className="text-[11px] text-zinc-400">
              {selectedEmployeeId !== "ALL"
                ? "Showing all assigned Main Tasks & Sub-Tasks for selected employee"
                : "Filter by employee, project, status, or priority"}
            </span>
          </div>

          {viewMode === "employee" && (
            <label className="flex items-center gap-2 text-xs font-medium text-zinc-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyActiveEmployees}
                onChange={(e) => setOnlyActiveEmployees(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#111111] rounded border-zinc-300 cursor-pointer"
              />
              <span>Show only employees with assigned projects/tasks</span>
            </label>
          )}
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search tasks, main tasks, project..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-7 py-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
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
              className={`w-full px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer focus:outline-none ${
                selectedEmployeeId !== "ALL"
                  ? "bg-white border-2 border-zinc-900 text-zinc-900 font-semibold"
                  : "bg-[#f8f8f7] border border-zinc-200/90 text-zinc-800 focus:border-zinc-900 focus:bg-white"
              }`}
            >
              <option value="ALL">All Employees ({employees.length})</option>
              {employees.map((emp) => {
                const subCount = tasks.filter((t) => isTaskBelongsToEmployee(t, emp)).length;
                const mainCount = getMainTasksForEmployee(emp, false).length;
                return (
                  <option key={emp.id || emp._id} value={emp.id || emp._id}>
                    {emp.name} ({emp.position || emp.role}) — {mainCount} Main / {subCount} Sub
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
              className={`w-full px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer focus:outline-none ${
                selectedProjectName !== "ALL"
                  ? "bg-white border-2 border-zinc-900 text-zinc-900 font-semibold"
                  : "bg-[#f8f8f7] border border-zinc-200/90 text-zinc-800 focus:border-zinc-900 focus:bg-white"
              }`}
            >
              <option value="ALL">All Projects ({uniqueProjectNames.length})</option>
              {uniqueProjectNames.map((pName) => {
                const count = tasks.filter(
                  (t) => (t.projectName || "").trim().toLowerCase() === pName.trim().toLowerCase()
                ).length;
                return (
                  <option key={pName} value={pName}>
                    {pName} {count > 0 ? `(${count} sub-tasks)` : ""}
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
              className={`w-full px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer focus:outline-none ${
                statusFilter !== "ALL"
                  ? "bg-white border-2 border-zinc-900 text-zinc-900 font-semibold"
                  : "bg-[#f8f8f7] border border-zinc-200/90 text-zinc-800 focus:border-zinc-900 focus:bg-white"
              }`}
            >
              <option value="ALL">All Statuses</option>
              <option value="Doing">Doing (In Progress)</option>
              <option value="To Do">To Do (Pending)</option>
              <option value="Blocked">Blocked</option>
              <option value="Done">Done (Approved)</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer focus:outline-none ${
                priorityFilter !== "ALL"
                  ? "bg-white border-2 border-zinc-900 text-zinc-900 font-semibold"
                  : "bg-[#f8f8f7] border border-zinc-200/90 text-zinc-800 focus:border-zinc-900 focus:bg-white"
              }`}
            >
              <option value="ALL">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>
        </div>

        {/* Quick Status Filter Pills (Archipro Studio Pill Row) */}
        <div className="flex items-center gap-2 flex-wrap pt-2.5 border-t border-zinc-200/70">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mr-1">
            Status:
          </span>

          <button
            type="button"
            onClick={() => setStatusFilter("ALL")}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
              statusFilter === "ALL"
                ? "bg-[#111111] text-white"
                : "bg-[#f4f4f2] text-zinc-600 hover:bg-zinc-200/80"
            }`}
          >
            All Statuses
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter("Doing")}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              statusFilter === "Doing"
                ? "bg-[#111111] text-white"
                : "bg-purple-50 text-purple-700 border border-purple-200/70 hover:bg-purple-100/70"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                statusFilter === "Doing" ? "bg-purple-400" : "bg-purple-500"
              }`}
            />
            <span>Doing</span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter("To Do")}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              statusFilter === "To Do"
                ? "bg-[#111111] text-white"
                : "bg-amber-50 text-amber-800 border border-amber-200/70 hover:bg-amber-100/70"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                statusFilter === "To Do" ? "bg-amber-400" : "bg-amber-500"
              }`}
            />
            <span>To Do</span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter("Blocked")}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              statusFilter === "Blocked"
                ? "bg-[#111111] text-white"
                : "bg-rose-50 text-rose-700 border border-rose-200/70 hover:bg-rose-100/70"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                statusFilter === "Blocked" ? "bg-rose-400" : "bg-rose-500"
              }`}
            />
            <span>Blocked</span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter("Done")}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              statusFilter === "Done"
                ? "bg-[#111111] text-white"
                : "bg-emerald-50 text-emerald-700 border border-emerald-200/70 hover:bg-emerald-100/70"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                statusFilter === "Done" ? "bg-emerald-400" : "bg-emerald-500"
              }`}
            />
            <span>Done</span>
          </button>
        </div>

        {/* Active Filters Summary Bar (Studio Theme) */}
        {isFilterActive && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bg-[#f8f8f7] border border-zinc-200/90 px-3.5 py-2.5 rounded-lg">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-zinc-900">Active Filters:</span>

              {selectedEmployeeId !== "ALL" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white border border-zinc-300 text-zinc-900 rounded-md font-medium text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />
                  <span>
                    Employee: {employees.find((e) => String(e.id || e._id) === String(selectedEmployeeId))?.name}
                  </span>
                </span>
              )}

              {selectedProjectName !== "ALL" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white border border-zinc-300 text-zinc-900 rounded-md font-medium text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0090ff]" />
                  <span>Project: {selectedProjectName}</span>
                </span>
              )}

              {statusFilter !== "ALL" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white border border-zinc-300 text-zinc-900 rounded-md font-medium text-[11px]">
                  <span>Status: {statusFilter}</span>
                </span>
              )}

              {priorityFilter !== "ALL" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white border border-zinc-300 text-zinc-900 rounded-md font-medium text-[11px]">
                  <span>Priority: {priorityFilter}</span>
                </span>
              )}

              {searchQuery && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white border border-zinc-300 text-zinc-900 rounded-md font-medium text-[11px]">
                  <span>Search: &quot;{searchQuery}&quot;</span>
                </span>
              )}

              <span className="text-zinc-500 font-medium">
                • ({matchedMainTasksCount} main tasks, {filteredTasks.length} sub-tasks matched)
              </span>
            </div>

            <button
              onClick={resetAllFilters}
              className="px-3 py-1 rounded-full bg-[#111111] hover:bg-zinc-800 text-white font-medium text-[11px] cursor-pointer transition-all shrink-0 self-start sm:self-auto"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {/* 4. MAIN CONTENT AREA BASED ON VIEW MODE */}
      {loading ? (
        <div className="p-14 bg-white border border-zinc-200/90 rounded-xl text-center space-y-2.5">
          <RefreshCw className="w-6 h-6 mx-auto text-zinc-700 animate-spin" />
          <div className="text-zinc-700 font-medium text-xs">
            Loading Employee Main Tasks &amp; Sub-Tasks Schedule...
          </div>
        </div>
      ) : (
        <>
          {/* ============================================================ */}
          {/* VIEW MODE 1: EMPLOYEE-WISE VIEW */}
          {/* ============================================================ */}
          {viewMode === "employee" && (
            <div className="space-y-5">
              {displayEmployees.length === 0 ? (
                <div className="p-12 bg-white border border-dashed border-zinc-300 rounded-xl text-center space-y-3">
                  <div className="text-zinc-600 font-medium text-xs">
                    No employees or tasks found matching the current filters.
                  </div>
                  {isFilterActive && (
                    <button
                      onClick={resetAllFilters}
                      className="px-4 py-1.5 bg-[#111111] hover:bg-zinc-800 text-white rounded-full text-xs font-medium transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <span>Reset All Filters</span>
                    </button>
                  )}
                </div>
              ) : (
                displayEmployees.map((emp) => {
                  const empId = String(emp.id || emp._id);
                  const isExpanded = expandedItems[empId] ?? true;

                  // 1. Employee's assigned projects (filtered by selected project if active)
                  const allEmpProjects = getProjectsForEmployee(emp);
                  const empProjects =
                    selectedProjectName !== "ALL"
                      ? allEmpProjects.filter((p) => {
                          const pTitle = (p.title || "").trim().toLowerCase();
                          const sProj = selectedProjectName.trim().toLowerCase();
                          return pTitle === sProj || pTitle.includes(sProj) || sProj.includes(pTitle);
                        })
                      : allEmpProjects;

                  // 2. Employee's assigned Main Tasks / Epics across projects
                  const empMainTasks = getMainTasksForEmployee(emp, true);

                  // 3. Employee's assigned Sub-Tasks
                  const empTasks = filteredTasks.filter((t) => isTaskBelongsToEmployee(t, emp));

                  // Categorize sub-tasks by status
                  const doingTasks = empTasks.filter((t) => t.status === "Doing");
                  const todoTasks = empTasks.filter((t) => t.status === "To Do");
                  const blockedTasks = empTasks.filter((t) => t.status === "Blocked");
                  const doneTasks = empTasks.filter((t) => t.status === "Done");

                  return (
                    <div
                      key={empId}
                      className="bg-white border border-zinc-200/90 rounded-xl overflow-hidden transition-all"
                    >
                      {/* Employee Card Header */}
                      <div className="p-4 sm:p-5 bg-[#f8f8f7] border-b border-zinc-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Square Studio Brand Avatar */}
                          <div className="w-10 h-10 rounded-lg bg-[#111111] text-white font-semibold text-sm flex items-center justify-center shrink-0">
                            {emp.name ? emp.name.charAt(0).toUpperCase() : "E"}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-sm sm:text-base text-zinc-900 truncate">
                                {emp.name}
                              </h3>
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-zinc-200/80 text-zinc-700">
                                {emp.category || "DEVELOPMENT"}
                              </span>
                            </div>
                            <div className="text-xs text-zinc-500 flex items-center gap-2 flex-wrap mt-0.5">
                              <span className="text-zinc-800 font-medium">{emp.position || emp.role}</span>
                              <span>•</span>
                              <span>{emp.email}</span>
                            </div>
                          </div>
                        </div>

                        {/* Summary Badges: Main Tasks, Sub-Tasks & Status Breakdown */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2.5 py-1 bg-white border border-zinc-300 rounded-md text-[11px] font-semibold text-zinc-900 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />
                            <span>Main Tasks: {empMainTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-white border border-zinc-300 rounded-md text-[11px] font-semibold text-zinc-900 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0090ff]" />
                            <span>Sub-Tasks: {empTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-purple-50 border border-purple-200/70 rounded-md text-[11px] font-medium text-purple-700 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                            <span>Doing: {doingTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-amber-50 border border-amber-200/70 rounded-md text-[11px] font-medium text-amber-800 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            <span>To Do: {todoTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-rose-50 border border-rose-200/70 rounded-md text-[11px] font-medium text-rose-700 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                            <span>Blocked: {blockedTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-200/70 rounded-md text-[11px] font-medium text-emerald-700 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span>Done: {doneTasks.length}</span>
                          </span>

                          {/* Expand/Collapse Button */}
                          <button
                            onClick={() => toggleExpanded(empId)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60 transition-all cursor-pointer ml-1"
                            title={isExpanded ? "Collapse" : "Expand"}
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Expandable Body */}
                      {isExpanded && (
                        <div className="p-5 sm:p-6 space-y-6">
                          {/* SECTION A: ASSIGNED PROJECTS */}
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between">
                              <div className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                                <FolderKanban className="w-3.5 h-3.5 text-zinc-500" />
                                <span>Assigned Projects</span>
                                <span className="text-zinc-400 font-normal">{empProjects.length}</span>
                              </div>
                            </div>

                            {empProjects.length > 0 ? (
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {empProjects.map((p) => (
                                  <div
                                    key={p.id || p._id}
                                    className="p-3.5 bg-[#f8f8f7] border border-zinc-200/90 rounded-xl space-y-2.5 hover:border-zinc-300 transition-all"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-semibold text-xs text-zinc-900 truncate">
                                        {p.title}
                                      </span>
                                      {renderProjectStatusBadge(p.status)}
                                    </div>

                                    {/* Progress bar */}
                                    <div className="space-y-1">
                                      <div className="flex justify-between text-[10px] font-medium text-zinc-500">
                                        <span>Completion</span>
                                        <span className="text-zinc-900 font-semibold">{p.progress || 0}%</span>
                                      </div>
                                      <div className="w-full bg-zinc-200/80 h-1.5 rounded-full overflow-hidden">
                                        <div
                                          className="bg-[#111111] h-full rounded-full transition-all duration-300"
                                          style={{ width: `${Math.min(100, Math.max(0, p.progress || 0))}%` }}
                                        />
                                      </div>
                                    </div>

                                    <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-1 border-t border-zinc-200/70">
                                      <span>
                                        Main Tasks:{" "}
                                        <strong className="text-zinc-800">
                                          {Array.isArray(p.mainTasks) ? p.mainTasks.length : 0}
                                        </strong>
                                      </span>
                                      {p.nextMilestone && (
                                        <span className="truncate max-w-[160px]">
                                          Milestone: <strong className="text-zinc-800">{p.nextMilestone}</strong>
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="p-3.5 bg-[#f8f8f7] border border-dashed border-zinc-200 rounded-xl text-zinc-400 text-xs">
                                No ongoing projects currently assigned to {emp.name}.
                              </div>
                            )}
                          </div>

                          {/* SECTION B: ASSIGNED MAIN TASKS / EPICS (ALL) */}
                          <div className="space-y-2.5 pt-4 border-t border-zinc-200/80">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                              <div className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                                <Layers className="w-3.5 h-3.5 text-zinc-500" />
                                <span>Assigned Main Tasks / Epics</span>
                                <span className="text-zinc-400 font-normal">{empMainTasks.length}</span>
                              </div>
                              <span className="text-[11px] text-zinc-400">
                                Project milestones &amp; main deliverables assigned to {emp.name} (with linked sub-tasks)
                              </span>
                            </div>

                            {empMainTasks.length === 0 ? (
                              <div className="p-4 bg-[#f8f8f7] border border-dashed border-zinc-200 rounded-xl text-zinc-400 text-xs">
                                No main tasks / project epics assigned to {emp.name}.
                              </div>
                            ) : (
                              <div className="space-y-2.5">
                                {empMainTasks.map(({ mainTask, project, code, linkedSubTasks, assignedEmployeesList }, idx) => (
                                  <div
                                    key={mainTask._id || `${project.title}-${idx}`}
                                    className="bg-white border border-zinc-200/90 rounded-xl p-3.5 sm:p-4 hover:border-zinc-300 transition-all space-y-3"
                                  >
                                    {/* Studio Schedule Row Grid for Main Task */}
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                                      {/* Code & Main Task Title */}
                                      <div className="md:col-span-5 flex items-start gap-3 min-w-0">
                                        <div className="px-2 py-1 rounded-md bg-[#f4f4f2] border border-zinc-200/80 text-[11px] font-semibold text-zinc-800 shrink-0">
                                          {code}
                                        </div>
                                        <div className="min-w-0">
                                          <div className="font-semibold text-xs sm:text-sm text-zinc-900 leading-snug">
                                            {mainTask.title}
                                          </div>
                                          {mainTask.description && (
                                            <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5">
                                              {mainTask.description}
                                            </p>
                                          )}
                                        </div>
                                      </div>

                                      {/* Project Name */}
                                      <div className="md:col-span-3 min-w-0">
                                        <div className="text-xs font-medium text-zinc-900 truncate">
                                          {project.title}
                                        </div>
                                        <div className="text-[10px] text-zinc-400">Project</div>
                                      </div>

                                      {/* Target Date & Sub-task Count */}
                                      <div className="md:col-span-2">
                                        <div className="text-xs font-medium text-zinc-900">
                                          {mainTask.targetDate || project.milestoneDate || "Ongoing"}
                                        </div>
                                        <div className="text-[10px] text-zinc-400">
                                          Target Date • {linkedSubTasks.length} Sub-Tasks
                                        </div>
                                      </div>

                                      {/* Main Task Status Badge */}
                                      <div className="md:col-span-2 flex md:justify-end items-center gap-2">
                                        {renderStatusBadge(mainTask.status || "In Progress")}
                                      </div>
                                    </div>

                                    {/* Linked Sub-Tasks under this Main Task */}
                                    <div className="pt-2.5 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider mr-1">
                                          Linked Sub-Tasks ({linkedSubTasks.length}):
                                        </span>
                                        {linkedSubTasks.length > 0 ? (
                                          linkedSubTasks.map((sub) => (
                                            <button
                                              key={sub.id || sub._id}
                                              type="button"
                                              onClick={() => setEditingTask(sub)}
                                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#f8f8f7] hover:bg-zinc-200/70 border border-zinc-200/90 text-[11px] font-medium text-zinc-800 transition-all cursor-pointer"
                                              title="Click to edit sub-task"
                                            >
                                              <span
                                                className={`w-1.5 h-1.5 rounded-full ${
                                                  sub.status === "Doing"
                                                    ? "bg-purple-500"
                                                    : sub.status === "To Do"
                                                    ? "bg-amber-500"
                                                    : sub.status === "Blocked"
                                                    ? "bg-rose-500"
                                                    : "bg-emerald-500"
                                                }`}
                                              />
                                              <span className="truncate max-w-[220px]">{sub.title}</span>
                                              <span className="text-[10px] text-zinc-400">({sub.status})</span>
                                            </button>
                                          ))
                                        ) : (
                                          <span className="text-[11px] text-zinc-400">
                                            No sub-tasks logged specifically under this main task yet
                                          </span>
                                        )}
                                      </div>

                                      {/* Assignees Pill List */}
                                      {assignedEmployeesList.length > 0 && (
                                        <div className="flex items-center gap-1 shrink-0">
                                          <span className="text-[10px] text-zinc-400 mr-1">Team:</span>
                                          {assignedEmployeesList.slice(0, 4).map((member) => (
                                            <span
                                              key={member.id || member._id}
                                              className="px-2 py-0.5 rounded bg-[#f4f4f2] text-zinc-700 text-[10px] font-medium border border-zinc-200/80"
                                            >
                                              {member.name}
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* SECTION C: ASSIGNED SUB-TASKS BREAKDOWN (DOING, TO DO, BLOCKED, DONE) */}
                          <div className="space-y-2.5 pt-4 border-t border-zinc-200/80">
                            <div className="flex items-center justify-between">
                              <div className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                                <ListTodo className="w-3.5 h-3.5 text-zinc-500" />
                                <span>Assigned Sub-Tasks Breakdown</span>
                                <span className="text-zinc-400 font-normal">{empTasks.length}</span>
                              </div>
                              <span className="text-[11px] text-zinc-400">
                                Click any sub-task card to edit details or switch status
                              </span>
                            </div>

                            {empTasks.length === 0 ? (
                              <div className="p-6 bg-[#f8f8f7] border border-dashed border-zinc-200 rounded-xl text-center text-zinc-400 text-xs">
                                No sub-tasks matching current filters for {emp.name}.
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                                {/* COLUMN: DOING (IN PROGRESS) */}
                                <div className="bg-[#f8f8f7] border border-zinc-200/90 rounded-xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2">
                                    <div className="flex items-center gap-2 font-semibold text-xs text-zinc-900">
                                      <span className="w-2 h-2 rounded-full bg-purple-500" />
                                      <span>Doing</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200/70 font-semibold text-[10px]">
                                      {doingTasks.length}
                                    </span>
                                  </div>

                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {doingTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-zinc-400">
                                        No tasks in progress
                                      </div>
                                    ) : (
                                      doingTasks.map((t) => (
                                        <TaskCard
                                          key={t.id || t._id}
                                          task={t}
                                          showProject
                                          onEdit={() => setEditingTask(t)}
                                          onQuickStatusChange={handleQuickStatusChange}
                                        />
                                      ))
                                    )}
                                  </div>
                                </div>

                                {/* COLUMN: TO DO */}
                                <div className="bg-[#f8f8f7] border border-zinc-200/90 rounded-xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2">
                                    <div className="flex items-center gap-2 font-semibold text-xs text-zinc-900">
                                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                                      <span>To Do</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/70 font-semibold text-[10px]">
                                      {todoTasks.length}
                                    </span>
                                  </div>

                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {todoTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-zinc-400">
                                        No tasks to do
                                      </div>
                                    ) : (
                                      todoTasks.map((t) => (
                                        <TaskCard
                                          key={t.id || t._id}
                                          task={t}
                                          showProject
                                          onEdit={() => setEditingTask(t)}
                                          onQuickStatusChange={handleQuickStatusChange}
                                        />
                                      ))
                                    )}
                                  </div>
                                </div>

                                {/* COLUMN: BLOCKED */}
                                <div className="bg-[#f8f8f7] border border-zinc-200/90 rounded-xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2">
                                    <div className="flex items-center gap-2 font-semibold text-xs text-zinc-900">
                                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                                      <span>Blocked</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200/70 font-semibold text-[10px]">
                                      {blockedTasks.length}
                                    </span>
                                  </div>

                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {blockedTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-zinc-400">
                                        No blocked tasks
                                      </div>
                                    ) : (
                                      blockedTasks.map((t) => (
                                        <TaskCard
                                          key={t.id || t._id}
                                          task={t}
                                          showProject
                                          onEdit={() => setEditingTask(t)}
                                          onQuickStatusChange={handleQuickStatusChange}
                                        />
                                      ))
                                    )}
                                  </div>
                                </div>

                                {/* COLUMN: DONE */}
                                <div className="bg-[#f8f8f7] border border-zinc-200/90 rounded-xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2">
                                    <div className="flex items-center gap-2 font-semibold text-xs text-zinc-900">
                                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                      <span>Done</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/70 font-semibold text-[10px]">
                                      {doneTasks.length}
                                    </span>
                                  </div>

                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {doneTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-zinc-400">
                                        No completed tasks
                                      </div>
                                    ) : (
                                      doneTasks.map((t) => (
                                        <TaskCard
                                          key={t.id || t._id}
                                          task={t}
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
            <div className="space-y-5">
              {displayProjects.length === 0 ? (
                <div className="p-12 bg-white border border-dashed border-zinc-300 rounded-xl text-center space-y-3">
                  <div className="text-zinc-600 font-medium text-xs">
                    No projects or tasks found matching the current filters.
                  </div>
                  {isFilterActive && (
                    <button
                      onClick={resetAllFilters}
                      className="px-4 py-1.5 bg-[#111111] hover:bg-zinc-800 text-white rounded-full text-xs font-medium transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <span>Reset All Filters</span>
                    </button>
                  )}
                </div>
              ) : (
                displayProjects.map((proj) => {
                  const projId = String(proj.id || proj._id);
                  const isExpanded = expandedItems[projId] ?? true;

                  const selectedEmpObj =
                    selectedEmployeeId !== "ALL"
                      ? employees.find((e) => String(e.id || e._id) === String(selectedEmployeeId))
                      : undefined;

                  // Assigned employees to this project
                  const projEmployees = getEmployeesForProject(proj);

                  // Main tasks (filtered by selected employee if active)
                  const projMainTasks = Array.isArray(proj.mainTasks)
                    ? selectedEmpObj
                      ? proj.mainTasks.filter((mt) => isMainTaskAssignedToEmployee(mt, proj, selectedEmpObj))
                      : proj.mainTasks
                    : [];

                  // Filtered sub-tasks for this project
                  const projTasks = filteredTasks.filter((t) => isTaskBelongsToProject(t, proj));

                  const doingTasks = projTasks.filter((t) => t.status === "Doing");
                  const todoTasks = projTasks.filter((t) => t.status === "To Do");
                  const blockedTasks = projTasks.filter((t) => t.status === "Blocked");
                  const doneTasks = projTasks.filter((t) => t.status === "Done");

                  return (
                    <div
                      key={projId}
                      className="bg-white border border-zinc-200/90 rounded-xl overflow-hidden transition-all"
                    >
                      {/* Project Card Header */}
                      <div className="p-4 sm:p-5 bg-[#f8f8f7] border-b border-zinc-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-[#111111] text-white font-semibold text-sm flex items-center justify-center shrink-0">
                            <FolderKanban className="w-4 h-4" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-sm sm:text-base text-zinc-900 truncate">
                                {proj.title}
                              </h3>
                              {renderProjectStatusBadge(proj.status)}
                            </div>
                            <div className="text-xs text-zinc-500 flex items-center gap-2 flex-wrap mt-0.5">
                              <span>
                                Progress: <strong className="text-zinc-800 font-medium">{proj.progress || 0}%</strong>
                              </span>
                              {proj.nextMilestone && (
                                <>
                                  <span>•</span>
                                  <span>
                                    Milestone: <strong className="text-zinc-800 font-medium">{proj.nextMilestone}</strong>
                                  </span>
                                </>
                              )}
                              {proj.githubRepo && (
                                <>
                                  <span>•</span>
                                  <a
                                    href={proj.githubRepo}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[#0090ff] hover:underline flex items-center gap-1 font-medium"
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
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2.5 py-1 bg-white border border-zinc-300 rounded-md text-[11px] font-semibold text-zinc-900 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />
                            <span>Main Tasks: {projMainTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-purple-50 border border-purple-200/70 rounded-md text-[11px] font-medium text-purple-700 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                            <span>Doing: {doingTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-amber-50 border border-amber-200/70 rounded-md text-[11px] font-medium text-amber-800 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            <span>To Do: {todoTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-rose-50 border border-rose-200/70 rounded-md text-[11px] font-medium text-rose-700 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                            <span>Blocked: {blockedTasks.length}</span>
                          </span>
                          <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-200/70 rounded-md text-[11px] font-medium text-emerald-700 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span>Done: {doneTasks.length}</span>
                          </span>

                          {/* Expand/Collapse Button */}
                          <button
                            onClick={() => toggleExpanded(projId)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60 transition-all cursor-pointer ml-1"
                            title={isExpanded ? "Collapse" : "Expand"}
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Expandable Body */}
                      {isExpanded && (
                        <div className="p-5 sm:p-6 space-y-6">
                          {/* Assigned Team Members Row */}
                          <div className="space-y-2.5">
                            <div className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                              <Users className="w-3.5 h-3.5 text-zinc-500" />
                              <span>Assigned Team Members</span>
                              <span className="text-zinc-400 font-normal">{projEmployees.length}</span>
                            </div>

                            {projEmployees.length > 0 ? (
                              <div className="flex flex-wrap gap-2">
                                {projEmployees.map((emp) => {
                                  const empTasksCount = projTasks.filter((t) =>
                                    isTaskBelongsToEmployee(t, emp)
                                  ).length;
                                  const isSelectedEmp =
                                    selectedEmployeeId !== "ALL" &&
                                    String(emp.id || emp._id) === String(selectedEmployeeId);

                                  return (
                                    <button
                                      type="button"
                                      key={emp.id || emp._id}
                                      onClick={() =>
                                        setSelectedEmployeeId(isSelectedEmp ? "ALL" : String(emp.id || emp._id))
                                      }
                                      className={`px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs font-medium transition-all cursor-pointer border ${
                                        isSelectedEmp
                                          ? "bg-[#111111] text-white border-[#111111]"
                                          : "bg-[#f8f8f7] border-zinc-200/90 text-zinc-800 hover:border-zinc-400"
                                      }`}
                                    >
                                      <div
                                        className={`w-5 h-5 rounded-md text-[10px] flex items-center justify-center font-semibold ${
                                          isSelectedEmp ? "bg-white text-zinc-900" : "bg-[#111111] text-white"
                                        }`}
                                      >
                                        {emp.name.charAt(0).toUpperCase()}
                                      </div>
                                      <span>{emp.name}</span>
                                      <span
                                        className={`px-1.5 py-0.5 text-[10px] rounded font-medium ${
                                          isSelectedEmp
                                            ? "bg-zinc-800 text-zinc-200"
                                            : "bg-white text-zinc-600 border border-zinc-200/80"
                                        }`}
                                      >
                                        {empTasksCount} sub-tasks
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="p-3 bg-[#f8f8f7] border border-dashed border-zinc-200 rounded-xl text-zinc-400 text-xs">
                                No team members explicitly tagged in this project settings.
                              </div>
                            )}
                          </div>

                          {/* High-level Project Main Tasks / Epics */}
                          {projMainTasks.length > 0 && (
                            <div className="space-y-2.5 pt-4 border-t border-zinc-200/80">
                              <div className="flex items-center justify-between">
                                <div className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                                  <Layers className="w-3.5 h-3.5 text-zinc-500" />
                                  <span>
                                    Project Main Tasks / Epics
                                    {selectedEmpObj ? ` (Assigned to ${selectedEmpObj.name})` : ""}
                                  </span>
                                  <span className="text-zinc-400 font-normal">{projMainTasks.length}</span>
                                </div>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {projMainTasks.map((mt, idx) => {
                                  const taskAssignedEmps =
                                    Array.isArray(mt.assignedEmployees) && mt.assignedEmployees.length > 0
                                      ? employees.filter((e) =>
                                          mt.assignedEmployees!.some((a) => doesEmployeeMatchIdentifier(e, a))
                                        )
                                      : projEmployees;

                                  const linkedSubTasks = projTasks.filter((t) =>
                                    isSubTaskLinkedToMainTask(t, mt, proj)
                                  );

                                  return (
                                    <div
                                      key={mt._id || idx}
                                      className="p-3.5 bg-[#f8f8f7] border border-zinc-200/90 rounded-xl space-y-2.5 text-xs"
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <div className="font-semibold text-zinc-900 truncate">
                                          <span className="text-zinc-400 font-mono mr-1.5">
                                            MT-{String(idx + 1).padStart(2, "0")}
                                          </span>
                                          <span>{mt.title}</span>
                                        </div>
                                        {renderStatusBadge(mt.status || "In Progress")}
                                      </div>

                                      <div className="text-[10px] text-zinc-500 pt-1.5 border-t border-zinc-200/70 flex items-center gap-1.5 flex-wrap">
                                        <span className="font-medium text-zinc-400">Assignees:</span>
                                        {taskAssignedEmps.length > 0 ? (
                                          taskAssignedEmps.map((emp) => (
                                            <span
                                              key={emp.id || emp._id}
                                              className="px-1.5 py-0.5 bg-white text-zinc-800 border border-zinc-200/90 rounded font-medium text-[10px]"
                                            >
                                              {emp.name}
                                            </span>
                                          ))
                                        ) : (
                                          <span className="text-zinc-400">All Project Members</span>
                                        )}
                                      </div>

                                      {linkedSubTasks.length > 0 && (
                                        <div className="pt-1.5 border-t border-zinc-200/70 space-y-1">
                                          <span className="text-[10px] font-medium text-zinc-400 block">
                                            Sub-Tasks ({linkedSubTasks.length}):
                                          </span>
                                          <div className="flex flex-wrap gap-1">
                                            {linkedSubTasks.map((st) => (
                                              <button
                                                key={st.id || st._id}
                                                type="button"
                                                onClick={() => setEditingTask(st)}
                                                className="px-2 py-0.5 bg-white border border-zinc-200 rounded text-[10px] font-medium text-zinc-800 hover:border-zinc-400 truncate max-w-full cursor-pointer"
                                              >
                                                {st.title} ({st.status})
                                              </button>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Sub-Tasks Breakdown by Status */}
                          <div className="space-y-2.5 pt-4 border-t border-zinc-200/80">
                            <div className="flex items-center justify-between">
                              <div className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                                <ListTodo className="w-3.5 h-3.5 text-zinc-500" />
                                <span>Project Sub-Tasks Breakdown</span>
                                <span className="text-zinc-400 font-normal">{projTasks.length}</span>
                              </div>
                              <span className="text-[11px] text-zinc-400">
                                Click a sub-task to view / edit status
                              </span>
                            </div>

                            {projTasks.length === 0 ? (
                              <div className="p-6 bg-[#f8f8f7] border border-dashed border-zinc-200 rounded-xl text-center text-zinc-400 text-xs">
                                No sub-tasks logged by employees for {proj.title} yet.
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                                {/* DOING */}
                                <div className="bg-[#f8f8f7] border border-zinc-200/90 rounded-xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2">
                                    <div className="flex items-center gap-2 font-semibold text-xs text-zinc-900">
                                      <span className="w-2 h-2 rounded-full bg-purple-500" />
                                      <span>Doing</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200/70 font-semibold text-[10px]">
                                      {doingTasks.length}
                                    </span>
                                  </div>
                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {doingTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-zinc-400">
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
                                <div className="bg-[#f8f8f7] border border-zinc-200/90 rounded-xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2">
                                    <div className="flex items-center gap-2 font-semibold text-xs text-zinc-900">
                                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                                      <span>To Do</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/70 font-semibold text-[10px]">
                                      {todoTasks.length}
                                    </span>
                                  </div>
                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {todoTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-zinc-400">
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
                                <div className="bg-[#f8f8f7] border border-zinc-200/90 rounded-xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2">
                                    <div className="flex items-center gap-2 font-semibold text-xs text-zinc-900">
                                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                                      <span>Blocked</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200/70 font-semibold text-[10px]">
                                      {blockedTasks.length}
                                    </span>
                                  </div>
                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {blockedTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-zinc-400">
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
                                <div className="bg-[#f8f8f7] border border-zinc-200/90 rounded-xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2">
                                    <div className="flex items-center gap-2 font-semibold text-xs text-zinc-900">
                                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                      <span>Done</span>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/70 font-semibold text-[10px]">
                                      {doneTasks.length}
                                    </span>
                                  </div>
                                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {doneTasks.length === 0 ? (
                                      <div className="p-4 text-center text-[11px] text-zinc-400">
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

              {/* General / Independent Tasks not mapped to any known ongoing project */}
              {(() => {
                const unassignedTasks = filteredTasks.filter(
                  (t) =>
                    !projects.some((p) => p.title.trim().toLowerCase() === (t.projectName || "").trim().toLowerCase())
                );
                if (selectedProjectName !== "ALL" && selectedProjectName !== "General Task") return null;
                if (unassignedTasks.length === 0) return null;

                return (
                  <div className="bg-white border border-zinc-200/90 rounded-xl overflow-hidden">
                    <div className="p-4 sm:p-5 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#111111] text-white flex items-center justify-center font-semibold">
                          <Tag className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-sm sm:text-base text-zinc-900">
                            General &amp; Independent Sub-Tasks ({unassignedTasks.length})
                          </h3>
                          <p className="text-xs text-zinc-500">Tasks logged without a specific ongoing project</p>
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
            <div className="space-y-5">
              {/* If an employee is selected in Kanban view, also show their Assigned Main Tasks strip at top */}
              {selectedEmployeeId !== "ALL" &&
                (() => {
                  const emp = employees.find((e) => String(e.id || e._id) === String(selectedEmployeeId));
                  if (!emp) return null;
                  const empMainTasks = getMainTasksForEmployee(emp, true);
                  return (
                    <div className="bg-white border border-zinc-200/90 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                          <Layers className="w-3.5 h-3.5 text-zinc-500" />
                          <span>
                            {emp.name} — Assigned Main Tasks / Epics ({empMainTasks.length})
                          </span>
                        </div>
                      </div>
                      {empMainTasks.length === 0 ? (
                        <div className="text-xs text-zinc-400">No main tasks assigned to {emp.name}.</div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {empMainTasks.map(({ mainTask, project, code, linkedSubTasks }, idx) => (
                            <div
                              key={mainTask._id || idx}
                              className="p-3 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-zinc-900 truncate">
                                  <span className="text-zinc-400 font-mono mr-1.5">{code}</span>
                                  {mainTask.title}
                                </span>
                                {renderStatusBadge(mainTask.status || "In Progress")}
                              </div>
                              <div className="flex items-center justify-between text-[10px] text-zinc-500">
                                <span className="truncate">{project.title}</span>
                                <span>{linkedSubTasks.length} sub-tasks</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* KANBAN COLUMN 1: TO DO */}
                <div className="bg-[#f8f8f7] border border-zinc-200/90 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      <h3 className="font-semibold text-xs text-zinc-900">To Do</h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/70 text-[11px] font-semibold">
                      {filteredTasks.filter((t) => t.status === "To Do").length}
                    </span>
                  </div>
                  <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
                    {filteredTasks.filter((t) => t.status === "To Do").length === 0 ? (
                      <div className="p-8 text-center text-xs text-zinc-400">No tasks in To Do</div>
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
                <div className="bg-[#f8f8f7] border border-zinc-200/90 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                      <h3 className="font-semibold text-xs text-zinc-900">Doing (In Progress)</h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200/70 text-[11px] font-semibold">
                      {filteredTasks.filter((t) => t.status === "Doing").length}
                    </span>
                  </div>
                  <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
                    {filteredTasks.filter((t) => t.status === "Doing").length === 0 ? (
                      <div className="p-8 text-center text-xs text-zinc-400">No tasks currently in progress</div>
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
                <div className="bg-[#f8f8f7] border border-zinc-200/90 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      <h3 className="font-semibold text-xs text-zinc-900">Blocked</h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200/70 text-[11px] font-semibold">
                      {filteredTasks.filter((t) => t.status === "Blocked").length}
                    </span>
                  </div>
                  <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
                    {filteredTasks.filter((t) => t.status === "Blocked").length === 0 ? (
                      <div className="p-8 text-center text-xs text-zinc-400">No blocked tasks</div>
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
                <div className="bg-[#f8f8f7] border border-zinc-200/90 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      <h3 className="font-semibold text-xs text-zinc-900">Done</h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-semibold">
                      {filteredTasks.filter((t) => t.status === "Done").length}
                    </span>
                  </div>
                  <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
                    {filteredTasks.filter((t) => t.status === "Done").length === 0 ? (
                      <div className="p-8 text-center text-xs text-zinc-400">No completed tasks</div>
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
            </div>
          )}
        </>
      )}

      {/* ============================================================ */}
      {/* 5. EDIT TASK MODAL */}
      {/* ============================================================ */}
      {editingTask && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-zinc-200/90 shadow-xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 text-zinc-900 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#111111] flex items-center justify-center text-white">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Edit Task Details</h3>
                  <p className="text-xs text-zinc-400">{editingTask.projectName || "General Task"}</p>
                </div>
              </div>
              <button
                onClick={() => setEditingTask(null)}
                className="text-zinc-400 hover:text-zinc-900 p-1 rounded-lg hover:bg-zinc-200/60 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveTaskDetails} className="p-6 space-y-4">
              {statusChangeMsg && (
                <div
                  className={`p-3 rounded-lg text-xs font-medium ${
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
                <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  value={editingTask.title}
                  onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                />
              </div>

              {/* Assignee & Project Info */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 bg-[#f8f8f7] rounded-lg border border-zinc-200/90">
                  <span className="block text-[10px] font-medium text-zinc-400">Assignee</span>
                  <strong className="text-zinc-900 font-semibold">{editingTask.employeeName || "Unknown"}</strong>
                  <div className="text-[10px] text-zinc-500 truncate">{editingTask.employeeEmail}</div>
                </div>
                <div className="p-2.5 bg-[#f8f8f7] rounded-lg border border-zinc-200/90">
                  <span className="block text-[10px] font-medium text-zinc-400">Project</span>
                  <strong className="text-zinc-900 font-semibold truncate block">{editingTask.projectName}</strong>
                  {editingTask.mainTaskTitle && (
                    <div className="text-[10px] text-zinc-600 truncate font-medium">
                      Main Task: {editingTask.mainTaskTitle}
                    </div>
                  )}
                </div>
              </div>

              {/* Status & Priority Row */}
              <div className="grid grid-cols-2 gap-3">
                {/* Status Selector */}
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 mb-1">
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
                    className="w-full px-3 py-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                  >
                    <option value="To Do">To Do</option>
                    <option value="Doing">Doing (In Progress)</option>
                    <option value="Blocked">Blocked</option>
                    <option value="Done">Done</option>
                  </select>
                </div>

                {/* Priority Selector */}
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 mb-1">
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
                    className="w-full px-3 py-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                  Due Date
                </label>
                <input
                  type="text"
                  placeholder="e.g. Oct 30 or 2026-10-30"
                  value={editingTask.dueDate || ""}
                  onChange={(e) => setEditingTask({ ...editingTask, dueDate: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                />
              </div>

              {/* Blocked Reason (if Blocked) */}
              {editingTask.status === "Blocked" && (
                <div>
                  <label className="block text-[11px] font-medium text-rose-700 mb-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Roadblock / Reason for Blocked Status *</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Describe what is blocking this task (e.g. waiting for API keys, designer feedback)..."
                    value={editingTask.blockedReason || ""}
                    onChange={(e) => setEditingTask({ ...editingTask, blockedReason: e.target.value })}
                    className="w-full px-3.5 py-2 bg-rose-50/60 border border-rose-200 rounded-lg text-xs font-medium text-rose-950 focus:outline-none focus:border-rose-500"
                  />
                </div>
              )}

              {/* Actions Footer */}
              <div className="pt-4 border-t border-zinc-200/80 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleDeleteTask}
                  disabled={isDeletingTask}
                  className="px-3.5 py-1.5 rounded-full text-rose-600 hover:bg-rose-50 font-medium text-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Task</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingTask(null)}
                    className="px-4 py-1.5 rounded-full border border-zinc-200 text-zinc-600 hover:bg-zinc-100 font-medium text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingTask}
                    className="px-5 py-1.5 rounded-full bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs shadow-2xs transition-all cursor-pointer disabled:opacity-50"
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
        <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-zinc-200/90 shadow-xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 text-zinc-900 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#111111] flex items-center justify-center text-white">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Assign New Task</h3>
                  <p className="text-xs text-zinc-400">Assign a sub-task directly to an employee &amp; project</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-zinc-400 hover:text-zinc-900 p-1 rounded-lg hover:bg-zinc-200/60 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateTask} className="p-6 space-y-4">
              {/* Task Title */}
              <div>
                <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Implement Payment Gateway webhook validation"
                  value={newTaskForm.title}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, title: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                />
              </div>

              {/* Assignee Dropdown */}
              <div>
                <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                  Assign To Employee *
                </label>
                <select
                  required
                  value={newTaskForm.employeeId}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, employeeId: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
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
                <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                  Project *
                </label>
                <select
                  required
                  value={newTaskForm.projectName}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, projectName: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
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
                  <label className="block text-[11px] font-medium text-zinc-600 mb-1">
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
                    className="w-full px-3 py-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                  >
                    <option value="To Do">To Do</option>
                    <option value="Doing">Doing (In Progress)</option>
                    <option value="Blocked">Blocked</option>
                    <option value="Done">Done</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 mb-1">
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
                    className="w-full px-3 py-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                  Due Date (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Tomorrow or Nov 05"
                  value={newTaskForm.dueDate}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, dueDate: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                />
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-zinc-200/80 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-1.5 rounded-full border border-zinc-200 text-zinc-600 hover:bg-zinc-100 font-medium text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingTask}
                  className="px-5 py-1.5 rounded-full bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs shadow-2xs transition-all cursor-pointer disabled:opacity-50"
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
// REUSABLE STUDIO TASK CARD COMPONENT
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
  const getPriorityBadge = (p: string) => {
    switch (p) {
      case "High":
        return "bg-rose-50 text-rose-700 border-rose-200/80";
      case "Medium":
        return "bg-amber-50 text-amber-800 border-amber-200/80";
      default:
        return "bg-zinc-100 text-zinc-600 border-zinc-200/80";
    }
  };

  return (
    <div
      onClick={onEdit}
      className="p-3 rounded-xl border border-zinc-200/90 hover:border-zinc-400 bg-white transition-all cursor-pointer group space-y-2 relative"
    >
      {/* Top Tag Row */}
      <div className="flex items-center justify-between gap-1.5 flex-wrap">
        {showProject && task.projectName && (
          <span className="px-2 py-0.5 bg-[#f4f4f2] text-zinc-700 border border-zinc-200/80 rounded text-[10px] font-medium truncate max-w-[130px]">
            {task.projectName}
          </span>
        )}

        <span
          className={`px-2 py-0.5 rounded text-[10px] font-medium border ${getPriorityBadge(
            task.priority
          )}`}
        >
          {task.priority || "Medium"}
        </span>

        {task.dueDate && (
          <span className="text-[10px] text-zinc-400 flex items-center gap-1 ml-auto">
            <Calendar className="w-2.5 h-2.5 text-zinc-400" />
            <span>{task.dueDate}</span>
          </span>
        )}
      </div>

      {/* Task Title */}
      <h4 className="font-semibold text-xs text-zinc-900 group-hover:text-[#0090ff] transition-colors leading-snug">
        {task.title}
      </h4>

      {/* If Blocked: Roadblock Notice */}
      {task.status === "Blocked" && task.blockedReason && (
        <div className="p-2 bg-rose-50 border border-rose-200/80 rounded-lg text-[10px] font-medium text-rose-900 space-y-0.5">
          <span className="font-semibold text-[10px] text-rose-700 flex items-center gap-1">
            <AlertCircle className="w-3 h-3 text-rose-600 shrink-0" />
            Blocker:
          </span>
          <p className="line-clamp-2">{task.blockedReason}</p>
        </div>
      )}

      {/* Main task / Epic link if available */}
      {task.mainTaskTitle && (
        <div className="text-[10px] text-zinc-500 truncate bg-[#f8f8f7] px-2 py-1 rounded border border-zinc-200/70">
          Main Task: <span className="text-zinc-800 font-semibold">{task.mainTaskTitle}</span>
        </div>
      )}

      {/* Bottom Footer: Assignee + Quick Action controls */}
      <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-2 text-[10px]">
        {showEmployee ? (
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-4 h-4 rounded bg-[#111111] text-white text-[9px] flex items-center justify-center font-semibold shrink-0">
              {task.employeeName ? task.employeeName.charAt(0).toUpperCase() : "E"}
            </div>
            <span className="font-medium text-zinc-700 truncate">{task.employeeName || "Assignee"}</span>
          </div>
        ) : (
          <span className="text-[10px] text-zinc-400 truncate">
            {task.projectName}
          </span>
        )}

        {/* Quick status transition pills */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-1 shrink-0 ml-auto"
        >
          {task.status !== "Doing" && (
            <button
              onClick={() => onQuickStatusChange(task, "Doing")}
              title="Move to Doing"
              className="px-2 py-0.5 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200/70 font-medium text-[10px] cursor-pointer transition-all"
            >
              Doing
            </button>
          )}

          {task.status !== "Done" && (
            <button
              onClick={() => onQuickStatusChange(task, "Done")}
              title="Mark as Done"
              className="px-2 py-0.5 rounded-full bg-[#111111] hover:bg-zinc-800 text-white font-medium text-[10px] cursor-pointer transition-all"
            >
              Done
            </button>
          )}

          {task.status === "Done" && (
            <button
              onClick={() => onQuickStatusChange(task, "To Do")}
              title="Reopen as To Do"
              className="px-2 py-0.5 rounded-full bg-[#f4f4f2] hover:bg-zinc-200 text-zinc-700 border border-zinc-200/80 font-medium text-[10px] cursor-pointer transition-all"
            >
              Reopen
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
