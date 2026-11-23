"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  X,
  Mail,
  Send,
  Users,
  FolderKanban,
  Briefcase,
  Search,
  CheckSquare,
  Square,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Eye,
  Edit3,
  Sparkles,
  ShieldAlert,
} from "lucide-react";

interface Employee {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  position: string;
  role?: string;
  category?: "DEVELOPMENT" | "NON_DEVELOPMENT";
  employmentType?: "PERMANENT" | "INTERN";
  institute?: string;
  mobileNumber?: string;
}

interface OngoingProject {
  id?: string;
  _id?: string;
  title: string;
  assignedEmployees?: string[];
  status?: string;
}

interface BroadcastEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  ongoingProjects?: OngoingProject[];
  initialSelectedEmployees?: Employee[];
}

const EMAIL_CATEGORIES = [
  { label: "OFFICIAL ANNOUNCEMENT", color: "#059669", bg: "#ecfdf5", border: "#a7f3d0" },
  { label: "PROJECT UPDATE", color: "#0284c7", bg: "#f0f9ff", border: "#bae6fd" },
  { label: "URGENT NOTICE", color: "#e11d48", bg: "#fff1f2", border: "#fecdd3" },
  { label: "MEETING / BRIEFING", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
  { label: "POLICY & COMPLIANCE", color: "#d97706", bg: "#fffbeb", border: "#fde68a" },
  { label: "GENERAL MEMO", color: "#334155", bg: "#f8fafc", border: "#cbd5e1" },
];

const TEMPLATES = [
  {
    name: "Project Sync",
    category: "PROJECT UPDATE",
    subject: "Upcoming Project Milestone Sync & Status Review",
    message: `Please be informed that we will be conducting an upcoming milestone sync to review project deliverables, sub-task allocations, and upcoming deadlines.\n\nPlease ensure your daily task boards and repository commits are up to date prior to the session.\n\nBest regards,\nKaishi Operations & Engineering Lead`,
  },
  {
    name: "Attendance Notice",
    category: "POLICY & COMPLIANCE",
    subject: "Mandatory Reminder: Daily Attendance Check-In (10:00 AM - 12:00 PM)",
    message: `This is a standard reminder that daily attendance check-ins on the Employee Portal must be completed promptly between 10:00 AM and 12:00 PM (Noon) Asia/Colombo time.\n\nFailing to check in during the allocated window will flag the date as missing or leave. If you encounter any technical issues, notify administration immediately.\n\nBest regards,\nKaishi Operations Administration`,
  },
  {
    name: "Urgent Meeting",
    category: "URGENT NOTICE",
    subject: "Urgent: Mandatory All-Hands Briefing",
    message: `Please join the urgent all-hands briefing scheduled for today. All assigned project members are required to attend on time.\n\nMeeting link and details will be shared on our official communication channels.\n\nThank you for your prompt attention.\nKaishi Management`,
  },
  {
    name: "General Announcement",
    category: "OFFICIAL ANNOUNCEMENT",
    subject: "Important Company Announcement & Operations Update",
    message: `We would like to share an important company update regarding our upcoming development roadmap, project allocations, and platform improvements.\n\nPlease review your project assignments on the Employee Portal.\n\nBest regards,\nKaishi Innovations Management`,
  },
];

export default function BroadcastEmailModal({
  isOpen,
  onClose,
  employees = [],
  ongoingProjects = [],
  initialSelectedEmployees = [],
}: BroadcastEmailModalProps) {
  // Selected Employees (by email for robust deduplication)
  const [selectedEmails, setSelectedEmails] = useState<Set<string>>(() => {
    return new Set(initialSelectedEmployees.map((e) => e.email.toLowerCase()));
  });

  // Sync selected employees whenever the modal opens with pre-selected table/row employees
  useEffect(() => {
    if (isOpen) {
      setSelectedEmails(
        new Set(
          (initialSelectedEmployees || [])
            .map((e) => e?.email?.toLowerCase())
            .filter(Boolean) as string[]
        )
      );
      setResultMsg(null);
    }
  }, [isOpen, initialSelectedEmployees]);

  // Custom External Emails
  const [customEmails, setCustomEmails] = useState<string[]>([]);
  const [customEmailInput, setCustomEmailInput] = useState("");
  const [customEmailError, setCustomEmailError] = useState<string | null>(null);

  // Filters
  const [selectedProject, setSelectedProject] = useState<string>("ALL");
  const [selectedPosition, setSelectedPosition] = useState<string>("ALL");
  const [selectedTrack, setSelectedTrack] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [searchKeyword, setSearchKeyword] = useState<string>("");

  // Email Content
  const [subject, setSubject] = useState("");
  const [heading, setHeading] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("OFFICIAL ANNOUNCEMENT");
  const [isDoNotReply, setIsDoNotReply] = useState(true);

  // View Mode: Compose or Preview
  const [viewMode, setViewMode] = useState<"compose" | "preview">("compose");

  // State: Sending
  const [sending, setSending] = useState(false);
  const [resultMsg, setResultMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Unique Positions list
  const positionsList = useMemo(() => {
    const set = new Set<string>();
    employees.forEach((emp) => {
      const pos = emp.position || emp.role;
      if (pos) set.add(pos.trim());
    });
    return Array.from(set).sort();
  }, [employees]);

  // Filtered Employees
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const empId = (emp.id || emp._id || "").toString();
      const empEmail = emp.email.toLowerCase();

      // 1. Project Filter
      if (selectedProject !== "ALL") {
        const proj = ongoingProjects.find(
          (p) => (p.id || p._id || "").toString() === selectedProject || p.title === selectedProject
        );
        if (proj) {
          const assigned = proj.assignedEmployees || [];
          const isAssigned = assigned.some((a) => {
            const aStr = String(a).toLowerCase();
            return aStr === empId.toLowerCase() || aStr === empEmail;
          });
          if (!isAssigned) return false;
        }
      }

      // 2. Position Filter
      if (selectedPosition !== "ALL") {
        const pos = (emp.position || emp.role || "").trim();
        if (pos !== selectedPosition) return false;
      }

      // 3. Track Filter
      if (selectedTrack !== "ALL") {
        const isUiUx =
          String(emp.position || emp.role || "").toUpperCase().includes("UI") ||
          String(emp.position || emp.role || "").toUpperCase().includes("UX");
        if (selectedTrack === "NON_DEVELOPMENT") {
          if (emp.category !== "NON_DEVELOPMENT" || isUiUx) return false;
        } else if (selectedTrack === "DEVELOPMENT") {
          if (emp.category === "NON_DEVELOPMENT" && !isUiUx) return false;
        }
      }

      // 4. Employment Type Filter
      if (selectedType !== "ALL") {
        if (emp.employmentType !== selectedType) return false;
      }

      // 5. Search Keyword
      if (searchKeyword.trim()) {
        const q = searchKeyword.toLowerCase().trim();
        const match =
          emp.name.toLowerCase().includes(q) ||
          emp.email.toLowerCase().includes(q) ||
          (emp.position || "").toLowerCase().includes(q) ||
          (emp.institute || "").toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [employees, ongoingProjects, selectedProject, selectedPosition, selectedTrack, selectedType, searchKeyword]);

  // Toggle Single Employee
  const toggleEmployee = (email: string) => {
    const lower = email.toLowerCase();
    setSelectedEmails((prev) => {
      const next = new Set(prev);
      if (next.has(lower)) {
        next.delete(lower);
      } else {
        next.add(lower);
      }
      return next;
    });
  };

  // Select All Filtered
  const selectAllFiltered = () => {
    setSelectedEmails((prev) => {
      const next = new Set(prev);
      filteredEmployees.forEach((emp) => next.add(emp.email.toLowerCase()));
      return next;
    });
  };

  // Deselect All Filtered
  const deselectAllFiltered = () => {
    setSelectedEmails((prev) => {
      const next = new Set(prev);
      filteredEmployees.forEach((emp) => next.delete(emp.email.toLowerCase()));
      return next;
    });
  };

  // Clear All Selected completely
  const clearAllSelected = () => {
    setSelectedEmails(new Set());
    setCustomEmails([]);
  };

  // Add Custom Email
  const handleAddCustomEmail = () => {
    setCustomEmailError(null);
    const email = customEmailInput.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return;

    if (!emailRegex.test(email)) {
      setCustomEmailError("Please enter a valid email address.");
      return;
    }

    if (customEmails.includes(email) || selectedEmails.has(email)) {
      setCustomEmailError("This email address is already added.");
      return;
    }

    setCustomEmails((prev) => [...prev, email]);
    setCustomEmailInput("");
  };

  const removeCustomEmail = (email: string) => {
    setCustomEmails((prev) => prev.filter((e) => e !== email));
  };

  // Combined Recipients List
  const totalRecipientCount = selectedEmails.size + customEmails.length;

  const currentCategoryObj = EMAIL_CATEGORIES.find((c) => c.label === category) || EMAIL_CATEGORIES[0];

  // Clean preview message to prevent duplicate headings or salutations
  const cleanPreviewMessage = useMemo(() => {
    let clean = (message || "").trim();
    clean = clean.replace(/^Dear\s+[^,\n]+[,:\s\n]*/i, "").trim();
    const headingText = (heading || subject || "").trim();
    if (headingText) {
      const escaped = headingText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(`^${escaped}[:\\s\\n-]*`, "i");
      clean = clean.replace(regex, "").trim();
    }
    return clean;
  }, [message, heading, subject]);

  // Apply Template
  const applyTemplate = (t: (typeof TEMPLATES)[0]) => {
    setCategory(t.category);
    setSubject(t.subject);
    setHeading(t.subject);
    setMessage(t.message);
  };

  // Handle Send
  const handleSendBroadcast = async () => {
    if (totalRecipientCount === 0) {
      setResultMsg({ type: "error", text: "Please select at least one recipient." });
      return;
    }
    if (!subject.trim()) {
      setResultMsg({ type: "error", text: "Please enter an email subject." });
      return;
    }
    if (!message.trim()) {
      setResultMsg({ type: "error", text: "Please enter an email message body." });
      return;
    }

    // Build recipient list
    const recipientsMap = new Map<string, { email: string; name?: string }>();

    // Add selected employees with names
    employees.forEach((emp) => {
      const lower = emp.email.toLowerCase();
      if (selectedEmails.has(lower)) {
        recipientsMap.set(lower, { email: lower, name: emp.name });
      }
    });

    // Add custom emails
    customEmails.forEach((email) => {
      recipientsMap.set(email, { email });
    });

    const recipients = Array.from(recipientsMap.values());

    setSending(true);
    setResultMsg(null);

    try {
      const res = await fetch("/api/employees/broadcast-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipients,
          subject: subject.trim(),
          heading: (heading || subject).trim(),
          message: message.trim(),
          categoryTitle: category,
          badgeLabel: currentCategoryObj.label,
          badgeBgColor: currentCategoryObj.color,
          isDoNotReply,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setResultMsg({
          type: "success",
          text: `Success! Sent custom email to ${data.sentCount} recipient(s).`,
        });
        setTimeout(() => {
          onClose();
        }, 2500);
      } else {
        setResultMsg({
          type: "error",
          text: data.message || "Failed to send broadcast email.",
        });
      }
    } catch (err: any) {
      setResultMsg({
        type: "error",
        text: err.message || "Network error while sending email.",
      });
    } finally {
      setSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/30 backdrop-blur-[1px] overflow-y-auto">
      <div className="relative w-full max-w-6xl max-h-[92vh] bg-white border border-zinc-200/90 rounded-2xl shadow-xl flex flex-col overflow-hidden my-auto">
        {/* HEADER BAR */}
        <div className="bg-[#f8f8f7] text-zinc-900 px-5 sm:px-6 py-4 flex items-center justify-between border-b border-zinc-200/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#111111] flex items-center justify-center text-white">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-semibold text-zinc-900">
                  Send Custom / Broadcast Email
                </h2>
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-medium text-[10px] px-2 py-0.5 rounded-md">
                  Team Communications
                </span>
              </div>
              <p className="text-xs text-zinc-500">
                Filter employees by assigned project, position, or select individually &amp; add custom emails to send simultaneously.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-900 p-1.5 rounded-lg hover:bg-zinc-200/60 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* STATUS MESSAGE BANNER */}
        {resultMsg && (
          <div
            className={`px-6 py-3 text-xs font-medium flex items-center justify-between ${
              resultMsg.type === "success"
                ? "bg-emerald-50 border-b border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-b border-rose-200 text-rose-800"
            }`}
          >
            <div className="flex items-center gap-2">
              {resultMsg.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{resultMsg.text}</span>
            </div>
            <button
              onClick={() => setResultMsg(null)}
              className="text-zinc-400 hover:text-zinc-700 cursor-pointer text-xs"
            >
              &times;
            </button>
          </div>
        )}

        {/* MAIN BODY: 2 COLUMN LAYOUT (RECIPIENT FILTER ON LEFT, COMPOSE ON RIGHT) */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-zinc-200/80">
          
          {/* ================= LEFT COLUMN: RECIPIENT SELECTION & FILTERS (5 Cols) ================= */}
          <div className="lg:col-span-5 p-4 sm:p-5 bg-[#f8f8f7] flex flex-col space-y-4 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-zinc-900 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Target Recipients &amp; Filters</span>
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 bg-[#111111] text-white rounded-full">
                  {totalRecipientCount} Selected
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">
                Filter employees below and check boxes to select recipients.
              </p>
            </div>

            {/* FILTERS PANEL */}
            <div className="bg-white p-3.5 border border-zinc-200/90 rounded-xl space-y-2.5">
              {/* Filter 1: Assigned Project */}
              <div>
                <label className="block text-[11px] font-medium text-zinc-600 mb-1 flex items-center gap-1">
                  <FolderKanban className="w-3 h-3 text-zinc-400" />
                  <span>Filter by Assigned Project</span>
                </label>
                <select
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="w-full p-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                >
                  <option value="ALL">All Projects ({ongoingProjects.length} active)</option>
                  {ongoingProjects.map((p) => {
                    const id = (p.id || p._id || "").toString();
                    return (
                      <option key={id} value={id}>
                        {p.title} ({p.assignedEmployees?.length || 0} members)
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Filter 2: Position */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 mb-1 flex items-center gap-1">
                    <Briefcase className="w-3 h-3 text-zinc-400" />
                    <span>Position / Role</span>
                  </label>
                  <select
                    value={selectedPosition}
                    onChange={(e) => setSelectedPosition(e.target.value)}
                    className="w-full p-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                  >
                    <option value="ALL">All Positions</option>
                    {positionsList.map((pos) => (
                      <option key={pos} value={pos}>
                        {pos}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filter 3: Track */}
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                    Track &amp; Type
                  </label>
                  <select
                    value={selectedTrack}
                    onChange={(e) => setSelectedTrack(e.target.value)}
                    className="w-full p-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                  >
                    <option value="ALL">All Tracks</option>
                    <option value="DEVELOPMENT">Development Track</option>
                    <option value="NON_DEVELOPMENT">Non-Development Track</option>
                  </select>
                </div>
              </div>

              {/* Search Keyword */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="Search by name, email, or university..."
                  className="w-full pl-8 pr-3 py-1.5 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                />
              </div>

              {/* Quick Select Buttons */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100">
                <div className="text-[11px] text-zinc-500 font-medium">
                  Matches: <span className="text-zinc-900 font-semibold">{filteredEmployees.length}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={selectAllFiltered}
                    className="text-[10px] font-medium px-2.5 py-1 rounded-full bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-800 border border-zinc-200/80 cursor-pointer"
                  >
                    Select All ({filteredEmployees.length})
                  </button>
                  <button
                    type="button"
                    onClick={deselectAllFiltered}
                    className="text-[10px] font-medium px-2.5 py-1 rounded-full bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-600 border border-zinc-200/80 cursor-pointer"
                  >
                    Deselect
                  </button>
                  {totalRecipientCount > 0 && (
                    <button
                      type="button"
                      onClick={clearAllSelected}
                      className="text-[10px] font-medium px-2.5 py-1 rounded-full text-rose-600 hover:bg-rose-50 border border-rose-200/70 cursor-pointer"
                      title="Clear all selected"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* SCROLLABLE EMPLOYEES CHECKLIST */}
            <div className="flex-1 min-h-[220px] max-h-[300px] overflow-y-auto border border-zinc-200/90 rounded-xl bg-white divide-y divide-zinc-100">
              {filteredEmployees.length === 0 ? (
                <div className="p-6 text-center text-xs text-zinc-400">
                  No employees match the current filters.
                </div>
              ) : (
                filteredEmployees.map((emp) => {
                  const lower = emp.email.toLowerCase();
                  const isChecked = selectedEmails.has(lower);
                  return (
                    <div
                      key={emp.id || emp._id || emp.email}
                      onClick={() => toggleEmployee(emp.email)}
                      className={`p-2.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        isChecked ? "bg-emerald-50/50 hover:bg-emerald-50" : "hover:bg-[#f8f8f7]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <button
                          type="button"
                          className="text-emerald-700 shrink-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleEmployee(emp.email);
                          }}
                        >
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Square className="w-4 h-4 text-zinc-300" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-zinc-900 truncate flex items-center gap-1.5">
                            <span>{emp.name}</span>
                            {emp.employmentType === "INTERN" && (
                              <span className="text-[9px] font-semibold px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-200/70 rounded-full">
                                Intern
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-zinc-400 truncate">
                            {emp.email}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-medium text-zinc-500 block truncate max-w-[120px]">
                          {emp.position || emp.role}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* CUSTOM EMAIL INPUT SECTION */}
            <div className="bg-white p-3.5 border border-zinc-200/90 rounded-xl space-y-2">
              <label className="block text-[11px] font-medium text-zinc-700 flex items-center justify-between">
                <span>Add Custom External Email</span>
                <span className="text-zinc-400 font-normal">Press Enter to add</span>
              </label>

              <div className="flex items-center gap-1.5">
                <input
                  type="email"
                  value={customEmailInput}
                  onChange={(e) => setCustomEmailInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCustomEmail();
                    }
                  }}
                  placeholder="e.g. mentor@domain.com"
                  className="flex-1 p-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                />
                <button
                  type="button"
                  onClick={handleAddCustomEmail}
                  className="px-3.5 py-2 bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs rounded-full cursor-pointer shrink-0 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>

              {customEmailError && (
                <div className="text-[11px] text-rose-600 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{customEmailError}</span>
                </div>
              )}

              {/* Custom Emails Tags */}
              {customEmails.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1.5">
                  {customEmails.map((cEmail) => (
                    <span
                      key={cEmail}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-sky-50 text-sky-800 border border-sky-200/70 text-[10px] font-medium rounded-full"
                    >
                      <span>{cEmail}</span>
                      <button
                        type="button"
                        onClick={() => removeCustomEmail(cEmail)}
                        className="text-sky-600 hover:text-rose-600 cursor-pointer"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* SELECTED RECIPIENTS PREVIEW CHIPS */}
            {totalRecipientCount > 0 && (
              <div className="bg-white p-3 border border-zinc-200/90 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-medium text-zinc-700">
                  <span>Selected List ({totalRecipientCount})</span>
                  <span className="text-emerald-700 font-semibold">Ready to Receive</span>
                </div>
                <div className="max-h-20 overflow-y-auto flex flex-wrap gap-1">
                  {Array.from(selectedEmails).map((e) => (
                    <span
                      key={e}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-800 text-[10px] font-medium border border-emerald-200/70 rounded-full"
                    >
                      <span className="truncate max-w-[140px]">{e}</span>
                      <button
                        type="button"
                        onClick={() => toggleEmployee(e)}
                        className="text-emerald-700 hover:text-rose-700 font-semibold cursor-pointer"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                  {customEmails.map((e) => (
                    <span
                      key={e}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-sky-50 text-sky-800 text-[10px] font-medium border border-sky-200/70 rounded-full"
                    >
                      <span className="truncate max-w-[140px]">{e}</span>
                      <button
                        type="button"
                        onClick={() => removeCustomEmail(e)}
                        className="text-sky-700 hover:text-rose-700 font-semibold cursor-pointer"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ================= RIGHT COLUMN: EMAIL COMPOSER & PREVIEW (7 Cols) ================= */}
          <div className="lg:col-span-7 p-4 sm:p-6 bg-white flex flex-col space-y-4 overflow-y-auto">
            {/* Top Toolbar: View Mode & Quick Templates */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-zinc-200/80">
              <div className="flex items-center gap-1 bg-[#f4f4f2] p-1 border border-zinc-200/80 rounded-full">
                <button
                  type="button"
                  onClick={() => setViewMode("compose")}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer flex items-center gap-1.5 ${
                    viewMode === "compose"
                      ? "bg-[#111111] text-white shadow-2xs"
                      : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Compose</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("preview")}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer flex items-center gap-1.5 ${
                    viewMode === "preview"
                      ? "bg-[#111111] text-white shadow-2xs"
                      : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Email Preview</span>
                </button>
              </div>

              {/* Quick Template Presets */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-medium text-zinc-400 flex items-center gap-1 mr-1">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>Presets:</span>
                </span>
                {TEMPLATES.map((tmpl) => (
                  <button
                    key={tmpl.name}
                    type="button"
                    onClick={() => applyTemplate(tmpl)}
                    className="px-2.5 py-0.5 bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-700 text-[10px] font-medium border border-zinc-200/80 rounded-full cursor-pointer transition-colors"
                  >
                    {tmpl.name}
                  </button>
                ))}
              </div>
            </div>

            {viewMode === "compose" ? (
              <div className="space-y-4">
                {/* Category Selector */}
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 mb-1.5">
                    Email Category / Header Badge
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {EMAIL_CATEGORIES.map((cat) => {
                      const isSelected = category === cat.label;
                      return (
                        <button
                          key={cat.label}
                          type="button"
                          onClick={() => setCategory(cat.label)}
                          className={`px-3 py-1 text-[10px] font-semibold border rounded-full cursor-pointer transition-all ${
                            isSelected
                              ? "ring-2 ring-zinc-900 shadow-2xs text-white"
                              : "text-zinc-700 hover:bg-zinc-100"
                          }`}
                          style={{
                            backgroundColor: isSelected ? cat.color : cat.bg,
                            borderColor: cat.border,
                            color: isSelected ? "#ffffff" : cat.color,
                          }}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                    Email Subject Line <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Sprint Review & Architecture Sync Meeting"
                    className="w-full p-2.5 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                  />
                </div>

                {/* Heading (Optional Title inside email body) */}
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 mb-1 flex items-center justify-between">
                    <span>Email Body Heading (Optional)</span>
                    <span className="text-[10px] text-zinc-400 font-normal">Defaults to Subject if blank</span>
                  </label>
                  <input
                    type="text"
                    value={heading}
                    onChange={(e) => setHeading(e.target.value)}
                    placeholder="Defaults to subject line above..."
                    className="w-full p-2 bg-[#f8f8f7] border border-zinc-200/90 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white"
                  />
                </div>

                {/* Message Body */}
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 mb-1 flex items-center justify-between">
                    <span>Message Body <span className="text-rose-500">*</span></span>
                    <span className="text-[10px] text-zinc-400">
                      {message.length} characters
                    </span>
                  </label>
                  <textarea
                    required
                    rows={8}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your official announcement, task notice, or instructions here. Line breaks are preserved..."
                    className="w-full p-3 bg-[#f8f8f7] border border-zinc-200/90 rounded-xl text-xs text-zinc-900 focus:outline-none focus:border-zinc-900 focus:bg-white leading-relaxed"
                  />
                </div>

                {/* DO NOT REPLY Checkbox */}
                <div className="p-3.5 bg-rose-50/60 border border-rose-200/80 rounded-xl">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isDoNotReply}
                      onChange={(e) => setIsDoNotReply(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-rose-600 rounded border-zinc-300 cursor-pointer"
                    />
                    <div className="text-xs">
                      <span className="font-semibold text-rose-900 flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                        <span>Mark as &quot;DO NOT REPLY&quot; Automated Notification (Recommended)</span>
                      </span>
                      <p className="text-[11px] text-rose-700 mt-0.5 leading-normal">
                        Email will prominently feature red &quot;DO NOT REPLY&quot; warning banners, unmonitored mailbox disclaimers, and subject tag.
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            ) : (
              /* LIVE PREVIEW OF EMAIL */
              <div className="space-y-4">
                <div className="text-xs text-zinc-500">
                  This is an exact preview of the email template that each selected recipient will receive in their inbox:
                </div>

                {/* Email Mock Container */}
                <div className="border border-zinc-200/90 rounded-xl bg-[#f3f4f6] p-4 sm:p-6">
                  <div className="max-w-xl mx-auto bg-white border border-zinc-200/90 rounded-2xl overflow-hidden shadow-sm">
                    {/* Top Gradient Accent Bar */}
                    <div
                      className="h-1 w-full"
                      style={{
                        background: "linear-gradient(90deg, #111111 0%, #0ea5e9 55%, #10b981 100%)",
                      }}
                    />

                    {/* Header */}
                    <div className="bg-white px-6 py-5 border-b border-zinc-100 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#111111] text-white font-bold text-sm flex items-center justify-center shrink-0">
                          K
                        </div>
                        <div className="min-w-0">
                          <div className="text-zinc-900 font-semibold text-sm tracking-tight leading-tight">
                            Kaishi Innovations
                          </div>
                          <div className="text-zinc-400 text-[10px] font-semibold uppercase tracking-wider mt-0.5 truncate">
                            {category}
                          </div>
                        </div>
                      </div>
                      <span
                        className="text-[10px] font-semibold uppercase px-3 py-1 rounded-full tracking-wider shrink-0"
                        style={{
                          backgroundColor: `${currentCategoryObj.color}18`,
                          color: currentCategoryObj.color,
                          border: `1px solid ${currentCategoryObj.color}35`,
                        }}
                      >
                        {currentCategoryObj.label}
                      </span>
                    </div>

                    {/* Body */}
                    <div className="p-6 space-y-4">
                      <h1 className="text-lg font-bold text-zinc-900 leading-snug tracking-tight">
                        {heading || subject || "Your Email Subject Here"}
                      </h1>

                      <p className="text-xs font-semibold text-zinc-700">
                        Dear Team Member,
                      </p>

                      <div
                        className="text-xs leading-relaxed text-zinc-700 whitespace-pre-line bg-[#fafafa] border border-zinc-100 rounded-xl p-4"
                        style={{ borderLeft: `3px solid ${currentCategoryObj.color}` }}
                      >
                        {cleanPreviewMessage || "Your message body content will appear here..."}
                      </div>

                      {isDoNotReply && (
                        <div className="bg-[#f8fafc] border border-zinc-200/80 rounded-xl px-3.5 py-2.5 text-[11px] text-zinc-500 leading-snug">
                          <strong className="text-zinc-800">Automated Notification &bull; No-Reply</strong>
                          <p className="text-[10px] text-zinc-500 mt-0.5 mb-0">
                            This message was sent from an unmonitored mailbox. Replies sent to this address are not received.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="bg-[#fafafa] px-6 py-4 border-t border-zinc-100 text-center text-[10px] text-zinc-500">
                      <strong className="text-zinc-700 tracking-wide">KAISHI INNOVATIONS INC. &bull; GLOBAL OPERATIONS</strong>
                      <div className="text-[9.5px] text-zinc-400 mt-0.5">
                        Kaishi Internal Communications &bull; Confidential Work Document
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="bg-[#f8f8f7] px-6 py-3.5 border-t border-zinc-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-zinc-500 flex items-center gap-1.5">
            <span className="font-semibold text-zinc-900">
              {totalRecipientCount}
            </span>
            <span>Total Recipient(s) will receive this email</span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={sending}
              className="px-4 py-2 border border-zinc-200 rounded-full text-zinc-600 hover:bg-zinc-100 font-medium text-xs cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSendBroadcast}
              disabled={sending || totalRecipientCount === 0 || !subject.trim() || !message.trim()}
              className="px-5 py-2 bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs rounded-full flex items-center gap-1.5 cursor-pointer shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {sending ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                  <span>Sending ({totalRecipientCount})...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Email ({totalRecipientCount})</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
