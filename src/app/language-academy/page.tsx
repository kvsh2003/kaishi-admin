"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Edit2,
  ExternalLink,
  Eye,
  Globe,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  LayoutList,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  User,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeProvider";
import { KaishiLoader } from "@/components/KaishiLoader";
import AcademyCourseModal, {
  ALL_COUNTRIES,
  FEATURED_COUNTRIES,
  normalizeCourseCodeFormat,
} from "@/components/kaishi-language-academy/modals/AcademyCourseModal";
import {
  getEffectiveAcademyTabs,
  getEffectiveAllowedDashboards,
} from "@/lib/adminPermissions";

type AcademyTab = "overview" | "courses" | "students" | "batches" | "schedule";
type StudentViewMode = "table" | "grid" | "courses";

const NATIONALITIES = [
  "Sri Lankan",
  "Japanese",
  "Indian",
  "Nepalese",
  "Bangladeshi",
  "Filipino",
  "Vietnamese",
  "Indonesian",
  "Malaysian",
  "Singaporean",
  "British",
  "Australian",
  "Canadian",
  "American",
  "Other",
];

const RESIDENCE_COUNTRIES = [
  "Sri Lanka",
  "Japan",
  "United Arab Emirates",
  "Qatar",
  "Saudi Arabia",
  "Kuwait",
  "Singapore",
  "Malaysia",
  "Maldives",
  "United Kingdom",
  "Australia",
  "Canada",
  "United States",
  "South Korea",
  "Germany",
  "France",
  "Italy",
  "India",
  "Other",
];

const INTAKE_OPTIONS = [
  "Intake 01 (Starts 5 January 2027)",
  "Intake 02 (Starts 5 April 2027)",
  "Intake 03 (Starts 5 July 2027)",
  "Intake 04 (Starts 5 October 2027)",
];

function calcAgeFromDob(dobStr: string): string {
  if (!dobStr) return "";
  const dob = new Date(dobStr);
  if (isNaN(dob.getTime())) return "";
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age >= 0 ? String(age) : "";
}

export default function LanguageAcademyDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<AcademyTab>("overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Live MongoDB Data (from kaishi_language_academy)
  const [courses, setCourses] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [countryFilter, setCountryFilter] = useState("ALL");
  const [studentCourseFilter, setStudentCourseFilter] = useState("ALL");
  const [studentBatchFilter, setStudentBatchFilter] = useState("ALL");
  const [studentCountryFilter, setStudentCountryFilter] = useState("ALL");
  const [studentViewMode, setStudentViewMode] = useState<StudentViewMode>("table");
  const [approvalFilter, setApprovalFilter] = useState<"ALL" | "APPROVED" | "PENDING">("ALL");
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [viewingStudent, setViewingStudent] = useState<any | null>(null);
  const [batchStudentAddId, setBatchStudentAddId] = useState("");

  // Batch Filters & View Mode
  const [batchStatusFilter, setBatchStatusFilter] = useState<"ALL" | "Enrolling" | "Ongoing" | "Completed" | "On Hold">("ALL");
  const [batchCourseFilter, setBatchCourseFilter] = useState("ALL");
  const [batchViewMode, setBatchViewMode] = useState<"grid" | "table">("grid");
  const [viewingBatch, setViewingBatch] = useState<any | null>(null);
  const [syncingBatches, setSyncingBatches] = useState(false);

  // Toast
  const [toast, setToast] = useState<{ show: boolean; text: string; type: "success" | "error" }>({
    show: false,
    text: "",
    type: "success",
  });
  const notify = (text: string, type: "success" | "error" = "success") => {
    setToast({ show: true, text, type });
    setTimeout(() => setToast({ show: false, text: "", type: "success" }), 3200);
  };

  // Modals State
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourseObj, setEditingCourseObj] = useState<any | null>(null);

  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [studentForm, setStudentForm] = useState({
    fullName: "",
    email: "",
    contactNumber: "",
    courseId: "",
    batchId: "",
    batchCode: "",
    batchName: "",
    intake: "Intake 01 (Starts 5 January 2027)",
    dateOfBirth: "",
    age: "",
    gender: "",
    nationality: "Sri Lankan",
    countryOfResidence: "Sri Lanka",
    permanentAddress: "",
    driveLink: "",
    notes: "",
    isApproved: false,
    sendWelcomeEmail: true,
  });

  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [editingBatchId, setEditingBatchId] = useState<string | null>(null);
  const [batchCodeError, setBatchCodeError] = useState("");
  const [batchCourseCodeError, setBatchCourseCodeError] = useState("");
  const [batchForm, setBatchForm] = useState({
    batchCode: "",
    name: "",
    courseId: "",
    courseName: "",
    country: "Japan",
    intake: "Intake 01 (Starts 5 January 2027)",
    mode: "Online Live Stream",
    instructorName: "",
    instructorEmail: "",
    startDate: "",
    endDate: "",
    scheduleText: "",
    capacity: "20",
    meetingLink: "",
    whatsappGroupLink: "",
    notes: "",
    status: "Enrolling",
  });

  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [editingScheduleId, setEditingScheduleId] = useState<string | null>(null);
  const [googleCalendarConfigured, setGoogleCalendarConfigured] = useState(false);
  const [scheduleCourseFilter, setScheduleCourseFilter] = useState("ALL");
  const [scheduleStatusFilter, setScheduleStatusFilter] = useState<"ALL" | "Scheduled" | "Completed" | "Cancelled">("ALL");
  const [scheduleViewMode, setScheduleViewMode] = useState<"grid" | "table">("grid");
  const [extraEmailInput, setExtraEmailInput] = useState("");
  const [scheduleStudentFilterMode, setScheduleStudentFilterMode] = useState<"COURSE" | "APPROVED" | "ALL">("COURSE");
  const [scheduleForm, setScheduleForm] = useState({
    title: "",
    courseId: "",
    courseName: "",
    country: "Japan",
    batchId: "",
    batchCode: "",
    batchName: "",
    instructorName: "",
    instructorEmail: "",
    classDate: new Date().toISOString().split("T")[0],
    startTime: "19:00",
    endTime: "21:30",
    timeSlot: "7:00 PM – 9:30 PM",
    mode: "Online",
    meetingLink: "",
    notes: "",
    attendeeEmails: [] as string[],
    syncToGoogleCalendar: true,
    autoGenerateMeet: true,
    sendEmailNotifications: true,
    status: "Scheduled",
  });

  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailRecipients, setEmailRecipients] = useState<{ email: string; name: string }[]>([]);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const loadAllAcademyData = async () => {
    try {
      const [cRes, sRes, bRes, schRes] = await Promise.all([
        fetch("/api/academy/courses", { cache: "no-store" }),
        fetch("/api/academy/students", { cache: "no-store" }),
        fetch("/api/academy/batches", { cache: "no-store" }),
        fetch("/api/academy/schedules", { cache: "no-store" }),
      ]);
      const [cData, sData, bData, schData] = await Promise.all([
        cRes.json(),
        sRes.json(),
        bRes.json(),
        schRes.json(),
      ]);
      if (cData.success) setCourses(cData.courses || []);
      if (sData.success) setStudents(sData.students || []);
      if (bData.success) setBatches(bData.batches || []);
      if (schData.success) {
        setSchedules(schData.schedules || []);
        if (typeof schData.googleCalendarConfigured === "boolean") {
          setGoogleCalendarConfigured(schData.googleCalendarConfigured);
        }
      }
    } catch (err) {
      console.error("Failed loading academy data:", err);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(async (data) => {
        if (!active) return;
        if (data?.success && data?.user) {
          setUser(data.user);
          await loadAllAcademyData();
        } else {
          router.replace("/login");
        }
      })
      .catch(() => {
        if (active) router.replace("/login");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  // Real-time background polling for enrollments & seat counts
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => {
      loadAllAcademyData();
    }, 8000);
    const onFocus = () => loadAllAcademyData();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [user]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAllAcademyData();
    setRefreshing(false);
    notify("Academy data synced from MongoDB");
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore
    }
    router.replace("/login");
  };

  const getCourseTitle = (courseId?: string) => {
    if (!courseId) return "-";
    const found = courses.find((c) => c.courseId === courseId || c.id === courseId);
    return found ? `${found.title} (${courseId})` : courseId;
  };

  // Real-time seat stats per course computed directly from current students & courses state
  const getCourseSeatStats = (c: any) => {
    const code = String(c.courseId || c.id || "").trim();
    const rawMatch = String(c.classType || "").match(/(\d+)/);
    const maxSeats =
      Number(c.maxSeats) > 0
        ? Number(c.maxSeats)
        : rawMatch
        ? parseInt(rawMatch[1], 10)
        : 20;

    let approvedCount = 0;
    let pendingCount = 0;
    for (const s of students) {
      if (String(s.courseId || "").trim() === code) {
        if (Boolean(s.isApproved) || s.status === true) {
          approvedCount++;
        } else {
          pendingCount++;
        }
      }
    }
    const remainingSeats = Math.max(0, maxSeats - approvedCount);
    return { maxSeats, approvedCount, pendingCount, remainingSeats };
  };

  const stats = useMemo(() => {
    const approvedStudents = students.filter((s) => Boolean(s.isApproved)).length;
    const pendingStudents = students.length - approvedStudents;
    const upcomingClasses = schedules.filter((s) => s.status === "Scheduled").length;
    return {
      approvedStudents,
      pendingStudents,
      upcomingClasses,
    };
  }, [students, schedules]);

  // Countries that currently have courses in DB (with course counts)
  const courseCountriesWithCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    courses.forEach((c) => {
      const cnt = String(c.country || "Japan").trim();
      if (cnt) {
        counts[cnt] = (counts[cnt] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [courses]);

  const allWorldCountries = useMemo(() => {
    const set = new Set<string>([...FEATURED_COUNTRIES, ...ALL_COUNTRIES]);
    courses.forEach((c) => {
      if (c.country && String(c.country).trim()) {
        set.add(String(c.country).trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [courses]);

  const availableStudentCountries = useMemo(() => {
    const set = new Set<string>([...FEATURED_COUNTRIES, ...ALL_COUNTRIES]);
    students.forEach((s) => {
      if (s.countryOfResidence && String(s.countryOfResidence).trim()) {
        set.add(String(s.countryOfResidence).trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [students]);

  // Filtered Lists
  const filteredCourses = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return courses.filter((c) => {
      const cCountry = (c.country || "Japan").trim();
      const matchCountry =
        countryFilter === "ALL" || cCountry.toLowerCase() === countryFilter.toLowerCase();
      if (!matchCountry) return false;
      return (
        (c.title || "").toLowerCase().includes(q) ||
        (c.courseId || c.id || "").toLowerCase().includes(q) ||
        cCountry.toLowerCase().includes(q) ||
        (c.level || "").toLowerCase().includes(q) ||
        (c.category || "").toLowerCase().includes(q)
      );
    });
  }, [courses, searchTerm, countryFilter]);

  const filteredStudents = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return students.filter((s) => {
      const approved = Boolean(s.isApproved) || s.status === true;
      const matchApp =
        approvalFilter === "ALL" ||
        (approvalFilter === "APPROVED" ? approved : !approved);
      if (!matchApp) return false;

      if (studentCourseFilter !== "ALL") {
        if (String(s.courseId || "").trim() !== studentCourseFilter) return false;
      }

      if (studentBatchFilter !== "ALL") {
        const sBatchCode = String(s.batchCode || "").trim();
        if (studentBatchFilter === "UNASSIGNED") {
          if (sBatchCode) return false;
        } else if (sBatchCode !== studentBatchFilter) {
          return false;
        }
      }

      if (studentCountryFilter !== "ALL") {
        const stCountry = String(s.countryOfResidence || "Sri Lanka").trim().toLowerCase();
        if (stCountry !== studentCountryFilter.toLowerCase()) return false;
      }

      if (!q) return true;
      const name = (s.fullName || s.name || "").toLowerCase();
      const courseName = getCourseTitle(s.courseId).toLowerCase();
      return (
        name.includes(q) ||
        (s.klaStudentId || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q) ||
        (s.contactNumber || "").toLowerCase().includes(q) ||
        (s.courseId || "").toLowerCase().includes(q) ||
        (s.batchCode || "").toLowerCase().includes(q) ||
        (s.batchName || "").toLowerCase().includes(q) ||
        courseName.includes(q) ||
        (s.intake || "").toLowerCase().includes(q) ||
        (s.nationality || "").toLowerCase().includes(q) ||
        (s.countryOfResidence || "").toLowerCase().includes(q) ||
        (s.permanentAddress || "").toLowerCase().includes(q)
      );
    });
  }, [
    students,
    courses,
    searchTerm,
    approvalFilter,
    studentCourseFilter,
    studentBatchFilter,
    studentCountryFilter,
  ]);

  // Strict Batch-wise student mapping: a student belongs to a batch ONLY when Admin assigns them to that batch
  const getBatchStudents = (b: any) => {
    const bId = String(b._id || "").trim();
    const bCode = String(b.batchCode || "").trim().toUpperCase();
    const bName = String(b.name || "").trim().toLowerCase();

    return students.filter((s) => {
      const sBatchId = String(s.batchId || "").trim();
      const sBatchCode = String(s.batchCode || "").trim().toUpperCase();
      const sBatchName = String(s.batchName || "").trim().toLowerCase();

      if (bId && sBatchId && bId === sBatchId) return true;
      if (bCode && sBatchCode && bCode === sBatchCode) return true;
      if (bName && sBatchName && bName === sBatchName) return true;
      return false;
    });
  };

  // Get all batches created for a specific course
  const getBatchesForCourse = (courseIdVal?: string) => {
    const cid = String(courseIdVal || "").trim().toUpperCase();
    if (!cid) return batches;
    return batches.filter(
      (b) => String(b.courseId || "").trim().toUpperCase() === cid
    );
  };

  // Get students who enrolled in the batch's course (or any course) who are NOT yet assigned to this batch
  const getAssignableStudentsForBatch = (b: any) => {
    const bCode = String(b.batchCode || "").trim().toUpperCase();
    const bCourseId = String(b.courseId || "").trim().toUpperCase();
    return students.filter((s) => {
      const sBatchCode = String(s.batchCode || "").trim().toUpperCase();
      if (bCode && sBatchCode === bCode) return false; // Already in this batch
      const sCourseId = String(s.courseId || "").trim().toUpperCase();
      if (bCourseId && sCourseId === bCourseId) return true;
      return false;
    });
  };

  // Assign or unassign a student to/from a specific batch in real time
  const assignStudentToBatch = async (
    studentObj: any,
    targetBatch: any | null
  ) => {
    const nextBatchCode = targetBatch ? String(targetBatch.batchCode || "") : "";
    const nextBatchId = targetBatch ? String(targetBatch._id || "") : "";
    const nextBatchName = targetBatch ? String(targetBatch.name || "") : "";
    const nextIntake =
      targetBatch?.intake || studentObj.intake || "";

    // Optimistic UI update
    setStudents((prev) =>
      prev.map((item) =>
        item._id === studentObj._id
          ? {
              ...item,
              batchId: nextBatchId,
              batchCode: nextBatchCode,
              batchName: nextBatchName,
              intake: nextIntake,
            }
          : item
      )
    );

    const res = await fetch("/api/academy/students", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        _id: studentObj._id,
        batchId: nextBatchId,
        batchCode: nextBatchCode,
        batchName: nextBatchName,
        intake: nextIntake,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      await loadAllAcademyData();
      notify(
        targetBatch
          ? `${studentObj.fullName || studentObj.name} assigned to ${nextBatchCode} (${nextBatchName})`
          : `${studentObj.fullName || studentObj.name} unassigned from batch`
      );
    } else {
      await loadAllAcademyData();
      notify(data.message || "Failed to update batch assignment", "error");
    }
  };

  const filteredBatches = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return batches.filter((b) => {
      if (batchStatusFilter !== "ALL" && (b.status || "Enrolling") !== batchStatusFilter) {
        return false;
      }
      if (batchCourseFilter !== "ALL") {
        const bCid = String(b.courseId || "").trim();
        const bCName = String(b.courseName || "").trim().toLowerCase();
        const targetCourse = courses.find(
          (c) => (c.courseId || c.id) === batchCourseFilter
        );
        const matchesId = bCid === batchCourseFilter;
        const matchesTitle =
          targetCourse &&
          bCName === String(targetCourse.title || "").trim().toLowerCase();
        if (!matchesId && !matchesTitle) return false;
      }
      if (!q) return true;
      return (
        (b.name || "").toLowerCase().includes(q) ||
        (b.batchCode || "").toLowerCase().includes(q) ||
        (b.courseId || "").toLowerCase().includes(q) ||
        (b.courseName || "").toLowerCase().includes(q) ||
        (b.country || "").toLowerCase().includes(q) ||
        (b.instructorName || "").toLowerCase().includes(q) ||
        (b.scheduleText || "").toLowerCase().includes(q) ||
        (b.intake || "").toLowerCase().includes(q)
      );
    });
  }, [batches, courses, searchTerm, batchStatusFilter, batchCourseFilter]);

  const filteredSchedules = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return schedules.filter((s) => {
      if (scheduleStatusFilter !== "ALL" && (s.status || "Scheduled") !== scheduleStatusFilter) {
        return false;
      }
      if (scheduleCourseFilter !== "ALL") {
        const sCid = String(s.courseId || "").trim();
        const sCName = String(s.courseName || "").trim().toLowerCase();
        const targetCourse = courses.find(
          (c) => (c.courseId || c.id) === scheduleCourseFilter
        );
        const matchesId = sCid === scheduleCourseFilter;
        const matchesTitle =
          targetCourse &&
          (sCName === String(targetCourse.title || "").trim().toLowerCase() ||
            String(s.batchName || "")
              .toLowerCase()
              .includes(String(targetCourse.title || "").trim().toLowerCase()));
        if (!matchesId && !matchesTitle) return false;
      }
      if (!q) return true;
      return (
        (s.title || "").toLowerCase().includes(q) ||
        (s.courseId || "").toLowerCase().includes(q) ||
        (s.courseName || "").toLowerCase().includes(q) ||
        (s.batchName || "").toLowerCase().includes(q) ||
        (s.instructorName || "").toLowerCase().includes(q) ||
        (s.classDate || "").toLowerCase().includes(q) ||
        (s.country || "").toLowerCase().includes(q)
      );
    });
  }, [schedules, courses, searchTerm, scheduleStatusFilter, scheduleCourseFilter]);

  // CRUD Handlers
  const deleteCourse = async (id: string) => {
    if (!window.confirm("Delete this course?")) return;
    const res = await fetch(`/api/academy/courses?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadAllAcademyData();
      notify("Course deleted");
    }
  };

  const saveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const method = editingStudentId ? "PUT" : "POST";
      const courseObj = courses.find(
        (c) => c.courseId === studentForm.courseId || c.id === studentForm.courseId
      );
      const payload = {
        ...studentForm,
        courseTitle: courseObj?.title || studentForm.courseId,
      };
      const res = await fetch("/api/academy/students", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingStudentId ? { _id: editingStudentId, ...payload } : payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStudentModalOpen(false);
        await loadAllAcademyData();
        notify(editingStudentId ? "Student updated" : "Student enrolled");
      } else {
        notify(data.message || "Failed to save student", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleApproveStudent = async (st: any) => {
    const nextApproved = !Boolean(st.isApproved);
    // Optimistically update local student state so seat count changes in real time immediately
    setStudents((prev) =>
      prev.map((item) =>
        item._id === st._id
          ? { ...item, isApproved: nextApproved, status: nextApproved }
          : item
      )
    );
    const res = await fetch("/api/academy/students", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ _id: st._id, isApproved: nextApproved }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      await loadAllAcademyData();
      notify(
        nextApproved
          ? data.emailSent
            ? "Student approved! Approval email sent from kaishilanguageacademy@gmail.com & seat count updated."
            : "Student approved — course seat count updated in real time"
          : "Student set to Pending — course seat released"
      );
    } else {
      await loadAllAcademyData();
      notify(data.message || "Failed to update student approval", "error");
    }
  };

  const deleteStudent = async (id: string) => {
    if (!window.confirm("Delete this student record?")) return;
    const res = await fetch(`/api/academy/students?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadAllAcademyData();
      notify("Student deleted");
    }
  };

  const normalizeBatchCodeFormat = (raw: string): string => {
    const cleaned = String(raw || "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");
    if (!cleaned) return "";
    if (/^\d+$/.test(cleaned)) {
      const n = parseInt(cleaned, 10);
      if (!isNaN(n) && n > 0) return `B${String(n).padStart(3, "0")}`;
    }
    const m = cleaned.match(/^B(\d+)$/);
    if (m) {
      const n = parseInt(m[1], 10);
      if (!isNaN(n) && n > 0) return `B${String(n).padStart(3, "0")}`;
    }
    return cleaned;
  };

  const getNextAvailableBatchCode = (excludeBatchId?: string | null): string => {
    const used = new Set<string>();
    batches.forEach((b) => {
      if (excludeBatchId && String(b._id) === String(excludeBatchId)) return;
      const code = normalizeBatchCodeFormat(b.batchCode || "");
      if (code) used.add(code);
    });
    let idx = 1;
    while (idx < 10000) {
      const candidate = `B${String(idx).padStart(3, "0")}`;
      if (!used.has(candidate)) return candidate;
      idx++;
    }
    return `B${String(batches.length + 1).padStart(3, "0")}`;
  };

  const validateBatchCodeInput = (
    codeVal: string,
    currentEditId?: string | null
  ): string => {
    const norm = normalizeBatchCodeFormat(codeVal);
    if (!norm) {
      return "Batch Code is required (e.g. B001).";
    }
    if (!/^B\d{3,}$/.test(norm)) {
      return "Invalid pattern! Use B followed by 3 digits (e.g. B001, B002, B010).";
    }
    const num = parseInt(norm.slice(1), 10);
    if (isNaN(num) || num <= 0) {
      return "Batch number must be greater than 0 (e.g. B001).";
    }
    const duplicate = batches.find(
      (b) =>
        (!currentEditId || String(b._id) !== String(currentEditId)) &&
        normalizeBatchCodeFormat(b.batchCode || "") === norm
    );
    if (duplicate) {
      return `Code "${norm}" is already used by "${duplicate.name}". Next free: ${getNextAvailableBatchCode(
        currentEditId
      )}`;
    }
    return "";
  };

  const getNextAvailableCourseCode = (excludeCourseDocId?: string | null): string => {
    const used = new Set<string>();
    courses.forEach((c) => {
      if (excludeCourseDocId && String(c._id) === String(excludeCourseDocId)) return;
      const code = normalizeCourseCodeFormat(c.courseId || c.id || "");
      if (code) used.add(code);
    });
    let idx = 1;
    while (idx < 10000) {
      const candidate = `C${String(idx).padStart(3, "0")}`;
      if (!used.has(candidate)) return candidate;
      idx++;
    }
    return `C${String(courses.length + 1).padStart(3, "0")}`;
  };

  const validateBatchCourseCodeInput = (codeVal: string): string => {
    const norm = normalizeCourseCodeFormat(codeVal);
    if (!norm) {
      return "Course Code is required (e.g. C001).";
    }
    if (!/^C\d{3,}$/.test(norm)) {
      return "Invalid Course Code! Use C001 pattern (e.g. C001, C002).";
    }
    const num = parseInt(norm.slice(1), 10);
    if (isNaN(num) || num <= 0) {
      return "Course number must be greater than 0 (e.g. C001).";
    }
    return "";
  };

  const saveBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const formattedCode =
      normalizeBatchCodeFormat(batchForm.batchCode) ||
      getNextAvailableBatchCode(editingBatchId);
    const errMsg = validateBatchCodeInput(formattedCode, editingBatchId);
    if (errMsg) {
      setBatchCodeError(errMsg);
      notify(errMsg, "error");
      return;
    }

    const formattedCourseCode = normalizeCourseCodeFormat(batchForm.courseId);
    const courseErrMsg = validateBatchCourseCodeInput(formattedCourseCode);
    if (courseErrMsg) {
      setBatchCourseCodeError(courseErrMsg);
      notify(courseErrMsg, "error");
      return;
    }

    setBatchCodeError("");
    setBatchCourseCodeError("");
    setSaving(true);
    try {
      const method = editingBatchId ? "PUT" : "POST";
      const payload = {
        ...batchForm,
        batchCode: formattedCode,
        courseId: formattedCourseCode,
      };
      const res = await fetch("/api/academy/batches", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingBatchId ? { id: editingBatchId, ...payload } : payload
        ),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBatchModalOpen(false);
        await loadAllAcademyData();
        notify(
          editingBatchId
            ? `Batch ${formattedCode} updated`
            : `Batch ${formattedCode} created`
        );
      } else {
        setBatchCodeError(data.message || "");
        notify(data.message || "Failed to save batch", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteBatch = async (id: string) => {
    if (!window.confirm("Delete this batch?")) return;
    const res = await fetch(`/api/academy/batches?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadAllAcademyData();
      notify("Batch deleted");
    }
  };

  const getStudentsForCourseOrBatch = (
    courseIdVal?: string,
    batchNameVal?: string,
    approvedOnly = false,
    batchCodeVal?: string
  ) => {
    const cid = String(courseIdVal || "").trim().toLowerCase();
    const bName = String(batchNameVal || "").trim().toLowerCase();
    const bCode = String(batchCodeVal || "").trim().toUpperCase();

    return students.filter((s) => {
      if (!s.email) return false;
      if (approvedOnly && !(Boolean(s.isApproved) || s.status === true)) return false;

      const sBatchCode = String(s.batchCode || "").trim().toUpperCase();
      const sBatchName = String(s.batchName || "").trim().toLowerCase();
      const sCid = String(s.courseId || "").trim().toLowerCase();

      // If a specific batch is selected, prioritize students mapped to that batch
      if (bCode && sBatchCode) {
        return sBatchCode === bCode;
      }
      if (bName && sBatchName) {
        return sBatchName === bName;
      }
      if (!bCode && cid && sCid === cid) return true;
      if (bCode && !sBatchCode && cid && sCid === cid) return false;
      return !cid && !bName && !bCode;
    });
  };

  const openNewScheduleModal = (preselectedBatch?: any, preselectedCourse?: any) => {
    const b = preselectedBatch || batches[0] || null;
    const c =
      preselectedCourse ||
      (b?.courseId
        ? courses.find((item) => (item.courseId || item.id) === b.courseId)
        : courses[0]) ||
      null;

    const cid = b?.courseId || c?.courseId || c?.id || "";
    const cTitle = b?.courseName || c?.title || "";
    const cCountry = b?.country || c?.country || "Japan";
    const bName = b?.name || (cTitle ? `${cTitle} — Cohort 01` : "");
    const bCode = b?.batchCode || "";
    const matchingStudents = getStudentsForCourseOrBatch(cid, bName, false, bCode);
    const defaultEmails = Array.from(
      new Set(
        matchingStudents
          .map((s) => String(s.email || "").trim().toLowerCase())
          .filter((e) => e.includes("@"))
      )
    );

    const todayIso = new Date().toISOString().split("T")[0];
    setEditingScheduleId(null);
    setExtraEmailInput("");
    setScheduleStudentFilterMode(cid ? "COURSE" : "ALL");
    setScheduleForm({
      title: cTitle ? `${cTitle} — Live Class Session` : "Live Language Class Session",
      courseId: cid,
      courseName: cTitle,
      country: cCountry,
      batchId: b?._id || "",
      batchCode: b?.batchCode || "",
      batchName: bName,
      instructorName: b?.instructorName || "KLA Language Faculty",
      instructorEmail: b?.instructorEmail || "",
      classDate: todayIso,
      startTime: "19:00",
      endTime: "21:30",
      timeSlot: b?.scheduleText || c?.daysTime || "7:00 PM – 9:30 PM",
      mode: b?.mode?.toLowerCase().includes("physical") ? "Physical" : "Online",
      meetingLink: b?.meetingLink || "",
      notes: "",
      attendeeEmails: defaultEmails,
      syncToGoogleCalendar: true,
      autoGenerateMeet: true,
      sendEmailNotifications: true,
      status: "Scheduled",
    });
    setScheduleModalOpen(true);
  };

  const openEditScheduleModal = (sch: any) => {
    setEditingScheduleId(sch._id);
    setExtraEmailInput("");
    setScheduleStudentFilterMode(sch.courseId ? "COURSE" : "ALL");
    setScheduleForm({
      title: sch.title || "",
      courseId: sch.courseId || "",
      courseName: sch.courseName || "",
      country: sch.country || "Japan",
      batchId: sch.batchId || "",
      batchCode: sch.batchCode || "",
      batchName: sch.batchName || "",
      instructorName: sch.instructorName || "",
      instructorEmail: sch.instructorEmail || "",
      classDate: sch.classDate || new Date().toISOString().split("T")[0],
      startTime: sch.startTime || "19:00",
      endTime: sch.endTime || "21:30",
      timeSlot: sch.timeSlot || "7:00 PM – 9:30 PM",
      mode: sch.mode || "Online",
      meetingLink: sch.meetingLink || "",
      notes: sch.notes || "",
      attendeeEmails: Array.isArray(sch.attendeeEmails) ? sch.attendeeEmails : [],
      syncToGoogleCalendar: true,
      autoGenerateMeet: !sch.meetingLink,
      sendEmailNotifications: false,
      status: sch.status || "Scheduled",
    });
    setScheduleModalOpen(true);
  };

  const saveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const method = editingScheduleId ? "PUT" : "POST";
      const res = await fetch("/api/academy/schedules", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingScheduleId ? { id: editingScheduleId, ...scheduleForm } : scheduleForm
        ),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setScheduleModalOpen(false);
        await loadAllAcademyData();
        const syncMsg = data.googleCalendarSynced
          ? "Synced to Google Calendar"
          : data.googleCalendarError
          ? `Saved (${data.googleCalendarError})`
          : "Saved";
        const mailMsg =
          data.emailSentCount > 0
            ? ` & sent meeting link to ${data.emailSentCount} student(s)`
            : "";
        notify(
          `${editingScheduleId ? "Class updated" : "Class scheduled"} — ${syncMsg}${mailMsg}!`
        );
      } else {
        notify(data.message || "Failed to save schedule", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteSchedule = async (id: string) => {
    if (!window.confirm("Delete this class session?")) return;
    const res = await fetch(`/api/academy/schedules?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadAllAcademyData();
      notify("Class session deleted");
    }
  };

  const openEmailForRecipients = (
    list: { email: string; name: string }[],
    defaultSubject = "",
    defaultMsg = ""
  ) => {
    setEmailRecipients(list);
    setEmailSubject(defaultSubject);
    setEmailMessage(defaultMsg);
    setEmailModalOpen(true);
  };

  const sendAcademyBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/academy/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipients: emailRecipients,
          subject: emailSubject,
          message: emailMessage,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEmailModalOpen(false);
        notify(data.message || "Email sent!");
      } else {
        notify(data.message || "Failed to send email", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <KaishiLoader fullScreen />;
  }

  const allowedDashboards = getEffectiveAllowedDashboards(
    user?.role,
    user?.allowedDashboards,
    user?.allowedFeatures
  );
  const allowedAcademyTabs = getEffectiveAcademyTabs(
    user?.role,
    user?.allowedFeatures,
    user?.allowedDashboards
  );

  if (user && (!allowedDashboards.includes("academy") || allowedAcademyTabs.length === 0)) {
    router.replace("/systems");
    return <KaishiLoader fullScreen />;
  }

  const allNavItems: { id: AcademyTab; label: string; icon: any; count?: number }[] = [
    { id: "overview", label: "Academy Overview", icon: LayoutDashboard },
    { id: "courses", label: "Courses & Curriculum", icon: BookOpen, count: courses.length },
    { id: "students", label: "Students Directory", icon: Users, count: students.length },
    { id: "batches", label: "Batches & Cohorts", icon: GraduationCap, count: batches.length },
    { id: "schedule", label: "Class Schedule", icon: CalendarDays, count: schedules.length },
  ];

  const navItems = allNavItems.filter((item) => allowedAcademyTabs.includes(item.id));

  if (navItems.length > 0 && !navItems.some((item) => item.id === activeTab)) {
    setTimeout(() => setActiveTab(navItems[0].id), 0);
  }

  const currentTitle =
    navItems.find((item) => item.id === activeTab)?.label || "Academy Overview";

  const openNewStudentEnrollModal = (
    preselectedCourseId?: string,
    preselectedBatch?: any
  ) => {
    const defaultCourse = preselectedBatch?.courseId
      ? courses.find(
          (c) =>
            c.courseId === preselectedBatch.courseId ||
            c.id === preselectedBatch.courseId
        )
      : preselectedCourseId
      ? courses.find(
          (c) => c.courseId === preselectedCourseId || c.id === preselectedCourseId
        )
      : courses[0];

    const cid =
      preselectedBatch?.courseId ||
      defaultCourse?.courseId ||
      defaultCourse?.id ||
      "C001";
    const courseBatches = getBatchesForCourse(cid);
    const chosenBatch = preselectedBatch || courseBatches[0] || null;

    setEditingStudentId(null);
    setStudentForm({
      fullName: "",
      email: "",
      contactNumber: "",
      courseId: cid,
      batchId: chosenBatch?._id || "",
      batchCode: chosenBatch?.batchCode || "",
      batchName: chosenBatch?.name || "",
      intake:
        chosenBatch?.intake ||
        (defaultCourse?.startDate
          ? `Intake 01 (Starts ${defaultCourse.startDate})`
          : "Intake 01 (Starts 5 January 2027)"),
      dateOfBirth: "",
      age: "",
      gender: "",
      nationality: "Sri Lankan",
      countryOfResidence: "Sri Lanka",
      permanentAddress: "",
      driveLink: "",
      notes: "",
      isApproved: false,
      sendWelcomeEmail: true,
    });
    setStudentModalOpen(true);
  };

  const openEditStudentModal = (s: any) => {
    setEditingStudentId(s._id);
    setStudentForm({
      fullName: s.fullName || s.name || "",
      email: s.email || "",
      contactNumber: s.contactNumber || "",
      courseId: s.courseId || courses[0]?.courseId || courses[0]?.id || "C001",
      batchId: s.batchId || "",
      batchCode: s.batchCode || "",
      batchName: s.batchName || "",
      intake: s.intake || "Intake 01 (Starts 5 January 2027)",
      dateOfBirth: s.dateOfBirth || "",
      age: s.age ? String(s.age) : calcAgeFromDob(s.dateOfBirth || ""),
      gender: s.gender || "",
      nationality: s.nationality || "Sri Lankan",
      countryOfResidence: s.countryOfResidence || "Sri Lanka",
      permanentAddress: s.permanentAddress || "",
      driveLink: s.driveLink || s.googleDriveLink || "",
      notes: s.notes || "",
      isApproved: Boolean(s.isApproved) || s.status === true,
      sendWelcomeEmail: false,
    });
    setStudentModalOpen(true);
  };

  const openNewBatchModal = (preselectedCourse?: any) => {
    const c = preselectedCourse || courses[0];
    const nextCode = getNextAvailableBatchCode(null);
    const cid = c ? c.courseId || c.id || "" : "";
    const existingCourseCohorts = cid
      ? batches.filter((b) => String(b.courseId || "").trim() === String(cid).trim())
          .length
      : 0;
    const nextCohortNum = String(existingCourseCohorts + 1).padStart(2, "0");
    const maxSeats = c ? getCourseSeatStats(c).maxSeats : 20;
    setEditingBatchId(null);
    setBatchCodeError("");
    setBatchForm({
      batchCode: nextCode,
      name: c ? `${c.title} — Cohort ${nextCohortNum}` : "",
      courseId: cid,
      courseName: c?.title || "",
      country: c?.country || "Japan",
      intake: c?.startDate
        ? `Intake ${nextCohortNum} (Starts ${c.startDate})`
        : "Intake 01 (Starts 5 January 2027)",
      mode: c?.mode || "Online Live Stream",
      instructorName: "KLA Language Faculty",
      instructorEmail: "kaishilanguageacademy@gmail.com",
      startDate: c?.startDate || "",
      endDate: c?.finishDate || "",
      scheduleText: c?.daysTime || "",
      capacity: String(maxSeats),
      meetingLink: "",
      whatsappGroupLink: "",
      notes: "",
      status: "Enrolling",
    });
    setBatchModalOpen(true);
  };

  const openEditBatchModal = (b: any) => {
    setEditingBatchId(b._id);
    setBatchCodeError("");
    setBatchForm({
      batchCode: normalizeBatchCodeFormat(b.batchCode || "") || getNextAvailableBatchCode(b._id),
      name: b.name || "",
      courseId: b.courseId || "",
      courseName: b.courseName || "",
      country: b.country || "Japan",
      intake: b.intake || "Intake 01 (Starts 5 January 2027)",
      mode: b.mode || "Online Live Stream",
      instructorName: b.instructorName || "",
      instructorEmail: b.instructorEmail || "",
      startDate: b.startDate || "",
      endDate: b.endDate || "",
      scheduleText: b.scheduleText || "",
      capacity: String(b.capacity ?? 20),
      meetingLink: b.meetingLink || "",
      whatsappGroupLink: b.whatsappGroupLink || "",
      notes: b.notes || "",
      status: b.status || "Enrolling",
    });
    setBatchModalOpen(true);
  };

  const syncBatchesFromCourses = async () => {
    setSyncingBatches(true);
    try {
      const res = await fetch("/api/academy/batches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync_from_courses" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await loadAllAcademyData();
        notify(data.message || "Batches synced from courses!");
      } else {
        notify(data.message || "Failed to sync batches", "error");
      }
    } finally {
      setSyncingBatches(false);
    }
  };

  const openAddForCurrentTab = () => {
    if (activeTab === "courses") {
      setEditingCourseObj(null);
      setCourseModalOpen(true);
    } else if (activeTab === "students") {
      openNewStudentEnrollModal();
    } else if (activeTab === "batches") {
      openNewBatchModal();
    } else if (activeTab === "schedule") {
      openNewScheduleModal();
    }
  };

  return (
    <div className="h-[100dvh] overflow-hidden bg-white text-zinc-900 font-sans flex antialiased">
      {/* Toast Notification */}
      {toast.show && (
        <div className="fixed bottom-5 right-5 z-[110] px-4 py-2.5 rounded-full bg-[#111111] text-white text-xs font-medium shadow-lg flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              toast.type === "error" ? "bg-rose-500" : "bg-emerald-500"
            }`}
          />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-[1px] z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-[#f4f4f2] border-r border-zinc-200/80 flex flex-col justify-between transition-all duration-300 ease-in-out md:relative ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        } ${isSidebarCollapsed ? "w-16" : "w-60"}`}
      >
        <div className="flex flex-col flex-1 min-h-0 overflow-hidden p-3">
          {/* Header */}
          <div className="shrink-0 pb-3.5 mb-2 border-b border-zinc-200/80">
            {isSidebarCollapsed ? (
              <div className="flex flex-col items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsSidebarCollapsed(false)}
                  title="Expand Sidebar"
                  className="w-8 h-8 rounded-lg bg-[#0090ff] text-white flex items-center justify-center cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsSidebarCollapsed(false)}
                  className="w-7 h-7 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/60 rounded-md hidden md:flex items-center justify-center cursor-pointer transition-colors"
                  title="Expand Sidebar"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="space-y-2 px-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#0090ff] text-white flex items-center justify-center shrink-0">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-bold tracking-tight text-zinc-900 leading-none truncate">
                        Language Academy
                      </div>
                      <div className="text-[10px] font-medium text-zinc-500 leading-none mt-1 truncate">
                        Kaishi Studio
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setIsSidebarCollapsed(true)}
                      className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60 rounded-md hidden md:flex items-center justify-center cursor-pointer transition-colors"
                      title="Collapse Sidebar"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setIsSidebarOpen(false)}
                      className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/60 rounded-md md:hidden cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] text-zinc-500 truncate leading-tight">
                    {user?.name || "Admin Portal"}
                  </p>
                  <span className="px-1.5 py-0.5 text-[9px] font-semibold bg-zinc-200/80 text-zinc-700 rounded-full shrink-0">
                    System v2
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 min-h-0 overflow-y-auto scrollbar-none space-y-1 pr-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSearchTerm("");
                    setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center transition-all duration-150 cursor-pointer ${
                    isSidebarCollapsed
                      ? "justify-center h-9 rounded-lg"
                      : "justify-between px-2.5 py-2 rounded-lg text-[13px]"
                  } ${
                    isActive
                      ? "bg-[#e6e6e3] text-zinc-950 font-medium"
                      : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200/50 font-normal"
                  }`}
                  title={isSidebarCollapsed ? item.label : undefined}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0 stroke-[1.75]" />
                    {!isSidebarCollapsed && (
                      <span className="truncate text-left">{item.label}</span>
                    )}
                  </div>
                  {!isSidebarCollapsed && item.count !== undefined && (
                    <span className="px-1.5 py-0.5 rounded-full bg-white text-zinc-700 text-[10px] font-semibold">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="shrink-0 p-3 border-t border-zinc-200/80 bg-[#f4f4f2] space-y-2">
          <Link
            href="/systems"
            className={`w-full flex items-center gap-2 rounded-lg text-zinc-700 hover:text-zinc-950 hover:bg-zinc-200/60 text-xs font-medium transition-all ${
              isSidebarCollapsed ? "w-9 h-9 mx-auto justify-center p-0" : "px-2.5 py-2"
            }`}
            title="All Systems"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            {!isSidebarCollapsed && <span>All Systems</span>}
          </Link>

          {isSidebarCollapsed ? (
            <div className="flex justify-center">
              <ThemeToggle variant="icon" />
            </div>
          ) : (
            <ThemeToggle variant="segmented" />
          )}

          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-2.5 rounded-lg text-zinc-600 hover:text-rose-600 hover:bg-rose-50/80 text-[13px] font-medium cursor-pointer transition-all ${
              isSidebarCollapsed ? "w-9 h-9 mx-auto justify-center p-0" : "px-2.5 py-2"
            }`}
            title={isSidebarCollapsed ? "Sign Out" : undefined}
          >
            <LogOut className="w-4 h-4 shrink-0 stroke-[1.75]" />
            {!isSidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto overflow-x-hidden">
        {/* Sticky Header Bar */}
        <header className="bg-white border-b border-zinc-200/80 sticky top-0 z-30 px-3 sm:px-7 py-3 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-1.5 text-zinc-700 hover:bg-zinc-100 rounded-lg md:hidden cursor-pointer shrink-0"
              aria-label="Open Navigation"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 min-w-0 text-xs sm:text-[13px]">
              <span className="text-zinc-400 font-normal hidden sm:inline truncate">
                Kaishi Language Academy
              </span>
              <span className="text-zinc-300 hidden sm:inline">/</span>
              <div className="flex items-center gap-1.5 min-w-0">
                <Layers className="w-4 h-4 text-zinc-700 shrink-0 stroke-[1.75]" />
                <h2 className="font-semibold text-zinc-900 truncate">{currentTitle}</h2>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <ThemeToggle variant="pill" />
            {activeTab !== "overview" && (
              <button
                type="button"
                onClick={openAddForCurrentTab}
                className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-3 sm:px-4 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">
                  {activeTab === "courses"
                    ? "Add Course"
                    : activeTab === "students"
                    ? "Enroll Student"
                    : activeTab === "batches"
                    ? "Add Batch"
                    : "Add Class"}
                </span>
                <span className="sm:hidden">New</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="bg-[#0090ff] hover:bg-[#007ce0] text-white font-medium text-xs px-2.5 sm:px-3.5 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer transition-all shadow-2xs disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${refreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">{refreshing ? "Syncing..." : "Refresh"}</span>
            </button>
          </div>
        </header>

        <main className="px-3 sm:px-6 lg:px-7 py-4 sm:py-6 flex-1 bg-white min-w-0 space-y-5">
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-5">
              {/* KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-zinc-200/90 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70 bg-white">
                <div className="p-4 flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-semibold text-zinc-900 block">
                      {courses.length}
                    </span>
                    <span className="text-[11px] text-zinc-400">Published Courses</span>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-[#f4f4f2] flex items-center justify-center text-zinc-700">
                    <BookOpen className="w-4 h-4" />
                  </div>
                </div>

                <div className="p-4 flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-semibold text-zinc-900 block">
                      {students.length}
                    </span>
                    <span className="text-[11px] text-zinc-400">Enrolled Students</span>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-sky-50 text-[#0090ff] flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                </div>

                <div className="p-4 flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-semibold text-zinc-900 block">
                      {stats.pendingStudents}
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      Pending Approvals ({stats.approvedStudents} approved)
                    </span>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>

                <div className="p-4 flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-semibold text-zinc-900 block">
                      {stats.upcomingClasses}
                    </span>
                    <span className="text-[11px] text-zinc-400">Scheduled Classes</span>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                    <CalendarDays className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-[#f8f8f7] border border-zinc-200/80 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-semibold text-zinc-800">
                  Quick Academy Actions
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("courses");
                      setEditingCourseObj(null);
                      setCourseModalOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-white border border-zinc-200/90 text-xs font-medium text-zinc-800 hover:bg-zinc-100 cursor-pointer inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Course
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("students");
                      setEditingStudentId(null);
                      setStudentModalOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-[#111111] text-white text-xs font-medium hover:bg-zinc-800 cursor-pointer inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Enroll Student
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openEmailForRecipients(
                        students
                          .filter((s) => s.email)
                          .map((s) => ({ email: s.email, name: s.fullName || s.name || "Student" })),
                        "Important Update — Kaishi Language Academy",
                        "We would like to share an important academy schedule update.\n\nBest regards,\nKaishi Language Academy"
                      )
                    }
                    disabled={students.length === 0}
                    className="px-3.5 py-1.5 rounded-full bg-[#0090ff] text-white text-xs font-medium hover:bg-[#007ce0] cursor-pointer inline-flex items-center gap-1 disabled:opacity-50"
                  >
                    <Mail className="w-3.5 h-3.5" /> Broadcast Students ({students.length})
                  </button>
                </div>
              </div>

              {/* Overview Split */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white border border-zinc-200/90 rounded-xl overflow-hidden">
                  <div className="px-4 py-3 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-900">Recent Student Applications</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab("students")}
                      className="text-[11px] font-medium text-[#0090ff] hover:underline cursor-pointer"
                    >
                      View All
                    </button>
                  </div>
                  {students.length === 0 ? (
                    <div className="p-6 text-center text-xs text-zinc-400">
                      No students enrolled yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-zinc-200/70">
                      {students.slice(0, 5).map((st) => (
                        <div key={st._id} className="p-3.5 flex items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <div className="font-semibold text-zinc-900 truncate">
                              {st.fullName || st.name}
                            </div>
                            <div className="text-[11px] text-zinc-400 truncate">
                              {st.klaStudentId ? `${st.klaStudentId} · ` : ""}
                              {getCourseTitle(st.courseId)}
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                              st.isApproved
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-amber-800 border-amber-200"
                            }`}
                          >
                            {st.isApproved ? "Approved" : "Pending"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-zinc-200/90 rounded-xl overflow-hidden">
                  <div className="px-4 py-3 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-900">Active Courses ({courses.length})</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab("courses")}
                      className="text-[11px] font-medium text-[#0090ff] hover:underline cursor-pointer"
                    >
                      View All
                    </button>
                  </div>
                  {courses.length === 0 ? (
                    <div className="p-6 text-center text-xs text-zinc-400">
                      No courses found.
                    </div>
                  ) : (
                    <div className="divide-y divide-zinc-200/70">
                      {courses.slice(0, 5).map((c) => {
                        const seatStats = getCourseSeatStats(c);
                        return (
                          <div key={c._id} className="p-3.5 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <div className="font-semibold text-zinc-900 truncate">
                                {c.title}
                              </div>
                              <div className="text-[11px] text-zinc-400 truncate">
                                {c.courseId || c.id} · {seatStats.remainingSeats}/{seatStats.maxSeats} Seats Left ({seatStats.approvedCount} Approved)
                              </div>
                            </div>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#f4f4f2] text-zinc-800 text-[10px] font-semibold shrink-0">
                              {c.fee || "-"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SEARCH BAR FOR LIST TABS */}
          {activeTab !== "overview" && (
            <div className="bg-[#f8f8f7] p-3.5 border border-zinc-200/80 rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={`Search ${activeTab}...`}
                  className="w-full h-9 pl-8 pr-4 border border-zinc-200 rounded-lg text-xs bg-white focus:border-zinc-900 outline-none"
                />
              </div>

              {activeTab === "courses" && (
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <span className="text-[11px] font-medium text-zinc-500 whitespace-nowrap">
                    Country:
                  </span>
                  <div className="relative inline-flex items-center">
                    <Globe className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                    <select
                      value={countryFilter}
                      onChange={(e) => setCountryFilter(e.target.value)}
                      className="appearance-none h-9 pl-8 pr-8 border border-zinc-200 rounded-lg text-xs bg-white font-medium text-zinc-800 focus:border-zinc-900 outline-none cursor-pointer"
                    >
                      <option value="ALL">All Countries ({courses.length})</option>
                      {courseCountriesWithCounts.length > 0 && (
                        <optgroup label="Available Course Countries">
                          {courseCountriesWithCounts.map(({ name, count }) => (
                            <option key={`avail-${name}`} value={name}>
                              {name} ({count} {count === 1 ? "Course" : "Courses"})
                            </option>
                          ))}
                        </optgroup>
                      )}
                      <optgroup label="All Countries (A–Z)">
                        {allWorldCountries.map((cnt) => (
                          <option key={`world-${cnt}`} value={cnt}>
                            {cnt}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  </div>
                </div>
              )}

              {activeTab === "students" && (
                <div className="flex flex-wrap items-center gap-2">
                  {/* Course Filter Dropdown */}
                  <div className="relative inline-flex items-center">
                    <BookOpen className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                    <select
                      value={studentCourseFilter}
                      onChange={(e) => setStudentCourseFilter(e.target.value)}
                      className="appearance-none h-9 pl-8 pr-8 border border-zinc-200 rounded-lg text-xs bg-white font-medium text-zinc-800 focus:border-zinc-900 outline-none cursor-pointer max-w-[180px]"
                    >
                      <option value="ALL">All Courses</option>
                      {courses.map((c) => {
                        const cid = c.courseId || c.id;
                        return (
                          <option key={c._id || cid} value={cid}>
                            {cid} — {c.title}
                          </option>
                        );
                      })}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  </div>

                  {/* Batch Filter Dropdown */}
                  <div className="relative inline-flex items-center">
                    <GraduationCap className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                    <select
                      value={studentBatchFilter}
                      onChange={(e) => setStudentBatchFilter(e.target.value)}
                      className="appearance-none h-9 pl-8 pr-8 border border-zinc-200 rounded-lg text-xs bg-white font-medium text-zinc-800 focus:border-zinc-900 outline-none cursor-pointer max-w-[200px]"
                    >
                      <option value="ALL">All Batches</option>
                      <option value="UNASSIGNED">Unassigned (No Batch Yet)</option>
                      {batches.map((b) => (
                        <option key={b._id} value={b.batchCode}>
                          {b.batchCode} — {b.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  </div>

                  {/* Country Filter Dropdown */}
                  <div className="relative inline-flex items-center">
                    <Globe className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                    <select
                      value={studentCountryFilter}
                      onChange={(e) => setStudentCountryFilter(e.target.value)}
                      className="appearance-none h-9 pl-8 pr-8 border border-zinc-200 rounded-lg text-xs bg-white font-medium text-zinc-800 focus:border-zinc-900 outline-none cursor-pointer"
                    >
                      <option value="ALL">All Countries</option>
                      {availableStudentCountries.map((cnt) => (
                        <option key={cnt} value={cnt}>
                          {cnt}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  </div>

                  {/* Approval Filter Pills */}
                  <div className="inline-flex h-9 items-center bg-white border border-zinc-200/90 p-0.5 rounded-lg text-[11px]">
                    {(["ALL", "APPROVED", "PENDING"] as const).map((st) => {
                      const count =
                        st === "ALL"
                          ? students.length
                          : st === "APPROVED"
                          ? stats.approvedStudents
                          : stats.pendingStudents;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setApprovalFilter(st)}
                          className={`px-2.5 h-full rounded-md font-medium cursor-pointer transition-all inline-flex items-center gap-1 ${
                            approvalFilter === st
                              ? "bg-[#111111] text-white"
                              : "text-zinc-600 hover:text-zinc-900"
                          }`}
                        >
                          <span>
                            {st === "ALL" ? "All" : st === "APPROVED" ? "Approved" : "Pending"}
                          </span>
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                              approvalFilter === st
                                ? "bg-white/20 text-white"
                                : "bg-zinc-100 text-zinc-600"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* View Mode Switcher: Table / Grid / Grouped by Course */}
                  <div className="inline-flex h-9 items-center bg-white border border-zinc-200/90 p-0.5 rounded-lg text-[11px]">
                    <button
                      type="button"
                      onClick={() => setStudentViewMode("table")}
                      title="Table View"
                      className={`px-2.5 h-full rounded-md font-medium inline-flex items-center gap-1 cursor-pointer transition-all ${
                        studentViewMode === "table"
                          ? "bg-[#111111] text-white"
                          : "text-zinc-600 hover:text-zinc-900"
                      }`}
                    >
                      <LayoutList className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Table</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentViewMode("grid")}
                      title="Grid Card View"
                      className={`px-2.5 h-full rounded-md font-medium inline-flex items-center gap-1 cursor-pointer transition-all ${
                        studentViewMode === "grid"
                          ? "bg-[#111111] text-white"
                          : "text-zinc-600 hover:text-zinc-900"
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Grid</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentViewMode("courses")}
                      title="Grouped by Course View"
                      className={`px-2.5 h-full rounded-md font-medium inline-flex items-center gap-1 cursor-pointer transition-all ${
                        studentViewMode === "courses"
                          ? "bg-[#111111] text-white"
                          : "text-zinc-600 hover:text-zinc-900"
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">By Course</span>
                    </button>
                  </div>

                  {selectedStudentIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const recs = students
                          .filter((s) => selectedStudentIds.includes(s._id) && s.email)
                          .map((s) => ({
                            email: s.email,
                            name: s.fullName || s.name || "Student",
                          }));
                        openEmailForRecipients(
                          recs,
                          "Kaishi Language Academy Update",
                          ""
                        );
                      }}
                      className="h-9 px-3 rounded-lg bg-[#0090ff] text-white text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5" /> Email ({selectedStudentIds.length})
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openNewStudentEnrollModal()}
                    className="h-9 px-3.5 rounded-lg bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Register &amp; Enroll Student</span>
                  </button>
                </div>
              )}

              {activeTab === "batches" && (
                <div className="flex flex-wrap items-center gap-2">
                  {/* Course Filter */}
                  <div className="relative inline-flex items-center">
                    <BookOpen className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                    <select
                      value={batchCourseFilter}
                      onChange={(e) => setBatchCourseFilter(e.target.value)}
                      className="appearance-none h-9 pl-8 pr-8 border border-zinc-200 rounded-lg text-xs bg-white font-medium text-zinc-800 focus:border-zinc-900 outline-none cursor-pointer max-w-[200px]"
                    >
                      <option value="ALL">All Courses</option>
                      {courses.map((c) => {
                        const cid = c.courseId || c.id;
                        return (
                          <option key={c._id || cid} value={cid}>
                            {cid} — {c.title}
                          </option>
                        );
                      })}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  </div>

                  {/* Status Filter Pills */}
                  <div className="inline-flex h-9 items-center bg-white border border-zinc-200/90 p-0.5 rounded-lg text-[11px]">
                    {(["ALL", "Enrolling", "Ongoing", "Completed"] as const).map((st) => {
                      const count =
                        st === "ALL"
                          ? batches.length
                          : batches.filter((b) => (b.status || "Enrolling") === st).length;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setBatchStatusFilter(st)}
                          className={`px-2.5 h-full rounded-md font-medium cursor-pointer transition-all inline-flex items-center gap-1 ${
                            batchStatusFilter === st
                              ? "bg-[#111111] text-white"
                              : "text-zinc-600 hover:text-zinc-900"
                          }`}
                        >
                          <span>{st === "ALL" ? "All" : st}</span>
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                              batchStatusFilter === st
                                ? "bg-white/20 text-white"
                                : "bg-zinc-100 text-zinc-600"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Grid / Table View Switcher */}
                  <div className="inline-flex h-9 items-center bg-white border border-zinc-200/90 p-0.5 rounded-lg text-[11px]">
                    <button
                      type="button"
                      onClick={() => setBatchViewMode("grid")}
                      className={`px-2.5 h-full rounded-md font-medium inline-flex items-center gap-1 cursor-pointer transition-all ${
                        batchViewMode === "grid"
                          ? "bg-[#111111] text-white"
                          : "text-zinc-600 hover:text-zinc-900"
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Grid</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBatchViewMode("table")}
                      className={`px-2.5 h-full rounded-md font-medium inline-flex items-center gap-1 cursor-pointer transition-all ${
                        batchViewMode === "table"
                          ? "bg-[#111111] text-white"
                          : "text-zinc-600 hover:text-zinc-900"
                      }`}
                    >
                      <LayoutList className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Table</span>
                    </button>
                  </div>

                  {/* Sync Batches from Active Courses */}
                  {courses.length > 0 && (
                    <button
                      type="button"
                      disabled={syncingBatches}
                      onClick={syncBatchesFromCourses}
                      className="h-9 px-3 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-800 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      title="Automatically create batch cohorts for any courses without a batch"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingBatches ? "animate-spin" : ""}`} />
                      <span>{syncingBatches ? "Syncing..." : "Sync from Courses"}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openNewBatchModal()}
                    className="h-9 px-3.5 rounded-lg bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Batch</span>
                  </button>
                </div>
              )}

              {activeTab === "schedule" && (
                <div className="flex flex-wrap items-center gap-2">
                  {/* Course Filter */}
                  <div className="relative inline-flex items-center">
                    <BookOpen className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                    <select
                      value={scheduleCourseFilter}
                      onChange={(e) => setScheduleCourseFilter(e.target.value)}
                      className="appearance-none h-9 pl-8 pr-8 border border-zinc-200 rounded-lg text-xs bg-white font-medium text-zinc-800 focus:border-zinc-900 outline-none cursor-pointer max-w-[200px]"
                    >
                      <option value="ALL">All Courses</option>
                      {courses.map((c) => {
                        const cid = c.courseId || c.id;
                        return (
                          <option key={c._id || cid} value={cid}>
                            {cid} — {c.title}
                          </option>
                        );
                      })}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  </div>

                  {/* Schedule Status Filter Pills */}
                  <div className="inline-flex h-9 items-center bg-white border border-zinc-200/90 p-0.5 rounded-lg text-[11px]">
                    {(["ALL", "Scheduled", "Completed", "Cancelled"] as const).map((st) => {
                      const count =
                        st === "ALL"
                          ? schedules.length
                          : schedules.filter((s) => (s.status || "Scheduled") === st).length;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setScheduleStatusFilter(st)}
                          className={`px-2.5 h-full rounded-md font-medium cursor-pointer transition-all inline-flex items-center gap-1 ${
                            scheduleStatusFilter === st
                              ? "bg-[#111111] text-white"
                              : "text-zinc-600 hover:text-zinc-900"
                          }`}
                        >
                          <span>{st === "ALL" ? "All" : st}</span>
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                              scheduleStatusFilter === st
                                ? "bg-white/20 text-white"
                                : "bg-zinc-100 text-zinc-600"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Grid / Table View Switcher */}
                  <div className="inline-flex h-9 items-center bg-white border border-zinc-200/90 p-0.5 rounded-lg text-[11px]">
                    <button
                      type="button"
                      onClick={() => setScheduleViewMode("grid")}
                      className={`px-2.5 h-full rounded-md font-medium inline-flex items-center gap-1 cursor-pointer transition-all ${
                        scheduleViewMode === "grid"
                          ? "bg-[#111111] text-white"
                          : "text-zinc-600 hover:text-zinc-900"
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Grid</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setScheduleViewMode("table")}
                      className={`px-2.5 h-full rounded-md font-medium inline-flex items-center gap-1 cursor-pointer transition-all ${
                        scheduleViewMode === "table"
                          ? "bg-[#111111] text-white"
                          : "text-zinc-600 hover:text-zinc-900"
                      }`}
                    >
                      <LayoutList className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Table</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => openNewScheduleModal()}
                    className="h-9 px-3.5 rounded-lg bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Schedule Class</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: COURSES */}
          {activeTab === "courses" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCourses.length === 0 ? (
                <div className="md:col-span-2 lg:col-span-3 p-10 bg-white border border-zinc-200/90 rounded-xl text-center text-xs text-zinc-400">
                  No courses found.
                </div>
              ) : (
                filteredCourses.map((c) => {
                  const seatStats = getCourseSeatStats(c);
                  const fillPercent = Math.min(
                    100,
                    Math.round((seatStats.approvedCount / Math.max(1, seatStats.maxSeats)) * 100)
                  );
                  return (
                    <div
                      key={c._id}
                      className="bg-white border border-zinc-200/90 rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200/70 text-[10px] font-semibold">
                            {c.courseId || c.id} · {c.country || "Japan"}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                              seatStats.remainingSeats === 0
                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                : seatStats.remainingSeats <= 5
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-emerald-50 text-emerald-700 border-emerald-200/70"
                            }`}
                          >
                            {seatStats.remainingSeats === 0
                              ? "Batch Full (0 Seats Left)"
                              : `${seatStats.remainingSeats} / ${seatStats.maxSeats} Seats Left`}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-zinc-900">{c.title}</h3>
                          <p className="text-[11px] text-zinc-500 mt-0.5">
                            {c.level} · {c.mode}
                          </p>
                        </div>

                        {/* Real-Time Seat Capacity Bar */}
                        <div className="bg-[#f8f8f7] p-2.5 rounded-lg border border-zinc-200/70 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-zinc-700">
                              Enrolled (Approved): <strong>{seatStats.approvedCount}</strong> / {seatStats.maxSeats}
                            </span>
                            {seatStats.pendingCount > 0 && (
                              <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                                +{seatStats.pendingCount} Pending
                              </span>
                            )}
                          </div>
                          <div className="w-full h-1.5 bg-zinc-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                seatStats.remainingSeats === 0
                                  ? "bg-rose-500"
                                  : seatStats.remainingSeats <= 5
                                  ? "bg-amber-500"
                                  : "bg-emerald-500"
                              }`}
                              style={{ width: `${fillPercent}%` }}
                            />
                          </div>
                        </div>

                        <div className="text-[11px] text-zinc-600 bg-[#f8f8f7] p-2.5 rounded-lg border border-zinc-200/70 space-y-1">
                          <div><strong>Schedule:</strong> {c.daysTime || "-"}</div>
                          <div><strong>Start:</strong> {c.startDate || "-"}</div>
                          {c.finishDate && <div><strong>Finish:</strong> {c.finishDate}</div>}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-semibold text-zinc-900">
                            {c.fee || "-"}
                          </div>
                          <div className="text-[10px] text-zinc-400">
                            {c.duration} {c.classType ? `· ${c.classType}` : ""}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={seatStats.remainingSeats === 0}
                            onClick={() => openNewStudentEnrollModal(c.courseId || c.id)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-medium inline-flex items-center gap-1 ${
                              seatStats.remainingSeats === 0
                                ? "bg-zinc-100 text-zinc-400 cursor-not-allowed"
                                : "bg-[#111111] hover:bg-zinc-800 text-white cursor-pointer"
                            }`}
                            title={
                              seatStats.remainingSeats === 0
                                ? "Course batch is full"
                                : "Enroll a student directly into this course"
                            }
                          >
                            <UserPlus className="w-3 h-3" />
                            <span>{seatStats.remainingSeats === 0 ? "Full" : "Enroll"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCourseObj({
                                ...c,
                                maxSeats: seatStats.maxSeats,
                                enrolledCount: seatStats.approvedCount,
                                remainingSeats: seatStats.remainingSeats,
                              });
                              setCourseModalOpen(true);
                            }}
                            className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full cursor-pointer"
                            title="Edit Course"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCourse(c._id)}
                            className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-full cursor-pointer"
                            title="Delete Course"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 3: STUDENTS (TABLE VIEW, GRID VIEW, & GROUPED BY COURSE VIEW) */}
          {activeTab === "students" && (
            <div className="space-y-4">
              {filteredStudents.length === 0 ? (
                <div className="p-12 bg-white border border-zinc-200/90 rounded-xl text-center space-y-3">
                  <p className="text-xs text-zinc-400">
                    No student records match your current search or filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => openNewStudentEnrollModal()}
                    className="px-4 py-2 rounded-lg bg-[#111111] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Register &amp; Enroll New Student</span>
                  </button>
                </div>
              ) : studentViewMode === "table" ? (
                /* 1. TABLE VIEW */
                <div className="bg-white border border-zinc-200/90 rounded-xl overflow-x-auto">
                  <table className="w-full min-w-[960px] text-left text-xs text-zinc-800 border-collapse">
                    <thead className="bg-[#f8f8f7] text-zinc-400 font-medium text-[11px] border-b border-zinc-200/80">
                      <tr>
                        <th className="py-3 px-4 w-10 text-center">
                          <input
                            type="checkbox"
                            checked={
                              filteredStudents.length > 0 &&
                              filteredStudents.every((s) => selectedStudentIds.includes(s._id))
                            }
                            onChange={(e) =>
                              setSelectedStudentIds(
                                e.target.checked ? filteredStudents.map((s) => s._id) : []
                              )
                            }
                          />
                        </th>
                        <th className="py-3 px-4">Student ID &amp; Personal Info</th>
                        <th className="py-3 px-4">Contact &amp; Residence</th>
                        <th className="py-3 px-4">Enrolled Course &amp; Intake</th>
                        <th className="py-3 px-4">Assigned Batch (Admin)</th>
                        <th className="py-3 px-4">Approval Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/70">
                      {filteredStudents.map((s) => {
                        const isApp = Boolean(s.isApproved) || s.status === true;
                        const courseBatches = getBatchesForCourse(s.courseId);
                        return (
                          <tr key={s._id} className="hover:bg-[#f8f8f7]/80 transition-colors">
                            <td className="py-3 px-4 text-center">
                              <input
                                type="checkbox"
                                checked={selectedStudentIds.includes(s._id)}
                                onChange={(e) =>
                                  setSelectedStudentIds((prev) =>
                                    e.target.checked
                                      ? [...prev, s._id]
                                      : prev.filter((id) => id !== s._id)
                                  )
                                }
                              />
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-zinc-900 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                                  {(s.fullName || s.name || "S").charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-semibold text-zinc-900">
                                    {s.fullName || s.name}
                                  </div>
                                  <div className="text-[11px] text-zinc-400">
                                    <span className="font-mono text-zinc-500">
                                      {s.klaStudentId || "KLA-NEW"}
                                    </span>
                                    {s.age ? ` · ${s.age} yrs` : ""}
                                    {s.dateOfBirth ? ` (${s.dateOfBirth})` : ""}
                                    {s.gender ? ` · ${s.gender}` : ""}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="text-zinc-800 font-medium">{s.email}</div>
                              <div className="text-[11px] text-zinc-400">
                                {s.contactNumber || "-"} · {s.countryOfResidence || "Sri Lanka"}
                                {s.nationality ? ` (${s.nationality})` : ""}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-zinc-900">
                                {getCourseTitle(s.courseId)}
                              </div>
                              <div className="text-[11px] text-zinc-400">{s.intake || "-"}</div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="relative inline-flex items-center">
                                <select
                                  value={s.batchCode || ""}
                                  onChange={(e) => {
                                    const code = e.target.value;
                                    const targetB = batches.find(
                                      (b) => b.batchCode === code
                                    );
                                    assignStudentToBatch(s, targetB || null);
                                  }}
                                  className={`appearance-none h-7 pl-2.5 pr-6 rounded-full text-[11px] font-semibold border outline-none cursor-pointer transition-colors ${
                                    s.batchCode
                                      ? "bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100"
                                      : "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
                                  }`}
                                  title="Admin: Choose which Batch Cohort this student is assigned to"
                                >
                                  <option value="">-- Unassigned (Select Batch) --</option>
                                  {courseBatches.length > 0 && (
                                    <optgroup label={`Batches for ${s.courseId || "Course"}`}>
                                      {courseBatches.map((b) => (
                                        <option key={b._id} value={b.batchCode}>
                                          {b.batchCode} — {b.name}
                                        </option>
                                      ))}
                                    </optgroup>
                                  )}
                                  {batches.filter(
                                    (b) =>
                                      !courseBatches.some((cb) => cb._id === b._id)
                                  ).length > 0 && (
                                    <optgroup label="Other Batches">
                                      {batches
                                        .filter(
                                          (b) =>
                                            !courseBatches.some((cb) => cb._id === b._id)
                                        )
                                        .map((b) => (
                                          <option key={b._id} value={b.batchCode}>
                                            {b.batchCode} — {b.name}
                                          </option>
                                        ))}
                                    </optgroup>
                                  )}
                                </select>
                                <ChevronDown className="w-3 h-3 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => toggleApproveStudent(s)}
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border cursor-pointer transition-colors ${
                                  isApp
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                    : "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
                                }`}
                                title="Click to toggle approval & update seat count"
                              >
                                {isApp ? "Approved" : "Pending Approval"}
                              </button>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1">
                                {(s.driveLink || s.googleDriveLink) && (
                                  <a
                                    href={
                                      String(s.driveLink || s.googleDriveLink)
                                        .trim()
                                        .startsWith("http")
                                        ? String(s.driveLink || s.googleDriveLink).trim()
                                        : `https://${String(
                                            s.driveLink || s.googleDriveLink
                                          ).trim()}`
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1.5 text-[#0090ff] hover:bg-sky-50 rounded-full cursor-pointer"
                                    title="Open Student Google Drive Folder / Documents"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setViewingStudent(s)}
                                  className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full cursor-pointer"
                                  title="View Full Student Profile"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openEmailForRecipients(
                                      [{ email: s.email, name: s.fullName || s.name || "Student" }],
                                      `Enrollment Update — ${getCourseTitle(s.courseId)}`,
                                      `Dear ${s.fullName || s.name},\n\nThank you for enrolling in ${getCourseTitle(s.courseId)}.\n\nWarm regards,\nKaishi Language Academy`
                                    )
                                  }
                                  className="p-1.5 text-zinc-500 hover:text-[#0090ff] hover:bg-sky-50 rounded-full cursor-pointer"
                                  title="Send Email"
                                >
                                  <Mail className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditStudentModal(s)}
                                  className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full cursor-pointer"
                                  title="Edit Student & Course Enrollment"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteStudent(s._id)}
                                  className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-full cursor-pointer"
                                  title="Delete Student"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : studentViewMode === "grid" ? (
                /* 2. GRID CARD VIEW */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredStudents.map((s) => {
                    const isApp = Boolean(s.isApproved) || s.status === true;
                    const courseObj = courses.find(
                      (c) => c.courseId === s.courseId || c.id === s.courseId
                    );
                    const seatStats = courseObj ? getCourseSeatStats(courseObj) : null;

                    return (
                      <div
                        key={s._id}
                        className="bg-white border border-zinc-200/90 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-zinc-300 transition-all"
                      >
                        <div className="space-y-3">
                          {/* Top Row: Avatar + Name + Approval Toggle */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-9 h-9 rounded-full bg-zinc-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                                {(s.fullName || s.name || "S").charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <h3 className="text-sm font-semibold text-zinc-900 truncate">
                                  {s.fullName || s.name}
                                </h3>
                                <div className="text-[11px] font-mono text-zinc-400 truncate">
                                  {s.klaStudentId || "KLA-STUDENT"}
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleApproveStudent(s)}
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border cursor-pointer shrink-0 transition-colors ${
                                isApp
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                  : "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
                              }`}
                              title="Click to toggle approval"
                            >
                              {isApp ? "Approved" : "Pending"}
                            </button>
                          </div>

                          {/* Enrolled Course & Batch Assignment Box */}
                          <div className="p-3 rounded-lg bg-[#f8f8f7] border border-zinc-200/80 space-y-2 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                                Enrolled Course
                              </span>
                              {seatStats && (
                                <span className="text-[10px] font-semibold text-emerald-700">
                                  {seatStats.remainingSeats}/{seatStats.maxSeats} Seats Left
                                </span>
                              )}
                            </div>
                            <div className="font-semibold text-zinc-900 truncate">
                              {getCourseTitle(s.courseId)}
                            </div>
                            <div className="pt-1 border-t border-zinc-200/70">
                              <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 block mb-1">
                                Assigned Batch (Admin)
                              </span>
                              <div className="relative">
                                <select
                                  value={s.batchCode || ""}
                                  onChange={(e) => {
                                    const code = e.target.value;
                                    const targetB = batches.find(
                                      (b) => b.batchCode === code
                                    );
                                    assignStudentToBatch(s, targetB || null);
                                  }}
                                  className={`appearance-none w-full h-7 pl-2.5 pr-6 rounded-lg text-[11px] font-semibold border outline-none cursor-pointer ${
                                    s.batchCode
                                      ? "bg-sky-50 text-sky-700 border-sky-200"
                                      : "bg-amber-50 text-amber-800 border-amber-200"
                                  }`}
                                >
                                  <option value="">-- Unassigned (Select Batch) --</option>
                                  {getBatchesForCourse(s.courseId).map((b) => (
                                    <option key={b._id} value={b.batchCode}>
                                      {b.batchCode} — {b.name}
                                    </option>
                                  ))}
                                </select>
                                <ChevronDown className="w-3 h-3 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
                              </div>
                            </div>
                          </div>

                          {/* Personal & Contact Info */}
                          <div className="space-y-1.5 text-xs text-zinc-600">
                            <div className="flex items-center gap-2 truncate">
                              <Mail className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                              <span className="truncate">{s.email}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                              <span>{s.contactNumber || "-"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Globe className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                              <span>
                                {s.countryOfResidence || "Sri Lanka"} ·{" "}
                                {s.nationality || "Sri Lankan"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <User className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                              <span>
                                {s.age ? `${s.age} yrs` : "-"}
                                {s.dateOfBirth ? ` (DOB: ${s.dateOfBirth})` : ""}
                                {s.gender ? ` · ${s.gender}` : ""}
                              </span>
                            </div>
                            {s.permanentAddress && (
                              <div className="flex items-start gap-2">
                                <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                                <span className="line-clamp-1 text-[11px] text-zinc-500">
                                  {s.permanentAddress}
                                </span>
                              </div>
                            )}
                            {(s.driveLink || s.googleDriveLink) && (
                              <div className="flex items-center gap-2 pt-0.5">
                                <ExternalLink className="w-3.5 h-3.5 text-[#0090ff] shrink-0" />
                                <a
                                  href={
                                    String(s.driveLink || s.googleDriveLink)
                                      .trim()
                                      .startsWith("http")
                                      ? String(s.driveLink || s.googleDriveLink).trim()
                                      : `https://${String(
                                          s.driveLink || s.googleDriveLink
                                        ).trim()}`
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] font-semibold text-[#0090ff] hover:underline truncate"
                                >
                                  Open Google Drive Documents
                                </a>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Card Footer Actions */}
                        <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setViewingStudent(s)}
                            className="px-3 py-1.5 rounded-lg bg-[#f8f8f7] hover:bg-zinc-200/70 text-zinc-800 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View Profile</span>
                          </button>

                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                openEmailForRecipients(
                                  [{ email: s.email, name: s.fullName || s.name || "Student" }],
                                  `Enrollment Update — ${getCourseTitle(s.courseId)}`,
                                  `Dear ${s.fullName || s.name},\n\nThank you for enrolling in ${getCourseTitle(s.courseId)}.\n\nWarm regards,\nKaishi Language Academy`
                                )
                              }
                              className="p-1.5 text-zinc-500 hover:text-[#0090ff] hover:bg-sky-50 rounded-full cursor-pointer"
                              title="Send Email"
                            >
                              <Mail className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditStudentModal(s)}
                              className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full cursor-pointer"
                              title="Edit Student"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteStudent(s._id)}
                              className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-full cursor-pointer"
                              title="Delete Student"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* 3. GROUPED BY COURSE VIEW */
                <div className="space-y-4">
                  {courses.map((c) => {
                    const cid = c.courseId || c.id;
                    const courseStudents = filteredStudents.filter(
                      (s) => String(s.courseId || "").trim() === String(cid).trim()
                    );
                    if (studentCourseFilter !== "ALL" && studentCourseFilter !== cid) return null;
                    const seatStats = getCourseSeatStats(c);

                    return (
                      <div
                        key={c._id || cid}
                        className="bg-white border border-zinc-200/90 rounded-xl overflow-hidden"
                      >
                        <div className="px-5 py-3.5 bg-[#f8f8f7] border-b border-zinc-200/80 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[11px] font-semibold">
                              {cid} · {c.country || "Japan"}
                            </span>
                            <h3 className="text-sm font-semibold text-zinc-900">{c.title}</h3>
                            <span className="text-xs text-zinc-500">({c.level})</span>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                seatStats.remainingSeats === 0
                                  ? "bg-rose-50 text-rose-700 border-rose-200"
                                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
                              }`}
                            >
                              {seatStats.approvedCount} / {seatStats.maxSeats} Approved ({seatStats.remainingSeats} Seats Left)
                            </span>
                            <button
                              type="button"
                              disabled={seatStats.remainingSeats === 0}
                              onClick={() => openNewStudentEnrollModal(cid)}
                              className="px-3 py-1 rounded-lg bg-[#111111] disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                            >
                              <UserPlus className="w-3 h-3" />
                              <span>Enroll into {cid}</span>
                            </button>
                          </div>
                        </div>

                        {courseStudents.length === 0 ? (
                          <div className="p-6 text-center text-xs text-zinc-400">
                            No students enrolled in {c.title} matching current filters.
                          </div>
                        ) : (
                          <div className="divide-y divide-zinc-200/70">
                            {courseStudents.map((s) => {
                              const isApp = Boolean(s.isApproved) || s.status === true;
                              return (
                                <div
                                  key={s._id}
                                  className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-[#f8f8f7]/60"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="w-7 h-7 rounded-full bg-zinc-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                      {(s.fullName || s.name || "S").charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                      <div className="font-semibold text-zinc-900">
                                        {s.fullName || s.name}{" "}
                                        <span className="font-mono text-[11px] text-zinc-400 font-normal">
                                          ({s.klaStudentId || "KLA"})
                                        </span>
                                      </div>
                                      <div className="text-[11px] text-zinc-500">
                                        {s.email} · {s.contactNumber || "-"} ·{" "}
                                        {s.countryOfResidence || "Sri Lanka"}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
                                    <div className="relative inline-flex items-center">
                                      <select
                                        value={s.batchCode || ""}
                                        onChange={(e) => {
                                          const code = e.target.value;
                                          const targetB = batches.find(
                                            (b) => b.batchCode === code
                                          );
                                          assignStudentToBatch(s, targetB || null);
                                        }}
                                        className={`appearance-none h-6 pl-2.5 pr-6 rounded-full text-[10px] font-semibold border outline-none cursor-pointer ${
                                          s.batchCode
                                            ? "bg-sky-50 text-sky-700 border-sky-200"
                                            : "bg-amber-50 text-amber-800 border-amber-200"
                                        }`}
                                      >
                                        <option value="">-- Select Batch --</option>
                                        {getBatchesForCourse(s.courseId).map((b) => (
                                          <option key={b._id} value={b.batchCode}>
                                            {b.batchCode} — {b.name}
                                          </option>
                                        ))}
                                      </select>
                                      <ChevronDown className="w-3 h-3 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => toggleApproveStudent(s)}
                                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border cursor-pointer ${
                                        isApp
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                          : "bg-amber-50 text-amber-800 border-amber-200"
                                      }`}
                                    >
                                      {isApp ? "Approved" : "Pending Approval"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setViewingStudent(s)}
                                      className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full cursor-pointer"
                                      title="View Profile"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openEditStudentModal(s)}
                                      className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full cursor-pointer"
                                      title="Edit"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => deleteStudent(s._id)}
                                      className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-full cursor-pointer"
                                      title="Delete"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: BATCHES & COHORTS */}
          {activeTab === "batches" && (
            <div className="space-y-4">
              {/* Batches KPI Summary Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white border border-zinc-200/90 rounded-xl p-4">
                  <span className="text-[11px] text-zinc-400 block">Total Batches &amp; Cohorts</span>
                  <div className="text-xl font-bold text-zinc-900 mt-1">{batches.length}</div>
                  <span className="text-[10px] text-zinc-400">
                    Across {courses.length} active courses
                  </span>
                </div>
                <div className="bg-white border border-zinc-200/90 rounded-xl p-4">
                  <span className="text-[11px] text-zinc-400 block">Enrolling &amp; Ongoing</span>
                  <div className="text-xl font-bold text-emerald-600 mt-1">
                    {
                      batches.filter(
                        (b) =>
                          (b.status || "Enrolling") === "Enrolling" ||
                          b.status === "Ongoing"
                      ).length
                    }
                  </div>
                  <span className="text-[10px] text-zinc-400">Active learning cohorts</span>
                </div>
                <div className="bg-white border border-zinc-200/90 rounded-xl p-4">
                  <span className="text-[11px] text-zinc-400 block">Total Cohort Seat Capacity</span>
                  <div className="text-xl font-bold text-zinc-900 mt-1">
                    {batches.reduce((sum, b) => sum + (Number(b.capacity) || 20), 0)}
                  </div>
                  <span className="text-[10px] text-zinc-400">Combined batch seats</span>
                </div>
                <div className="bg-white border border-zinc-200/90 rounded-xl p-4">
                  <span className="text-[11px] text-zinc-400 block">Enrolled Students (Approved)</span>
                  <div className="text-xl font-bold text-[#0090ff] mt-1">
                    {stats.approvedStudents}
                  </div>
                  <span className="text-[10px] text-zinc-400">
                    +{stats.pendingStudents} pending review
                  </span>
                </div>
              </div>

              {filteredBatches.length === 0 ? (
                <div className="p-12 bg-white border border-zinc-200/90 rounded-xl text-center space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-zinc-900">
                      {batches.length === 0
                        ? "No Batch Cohorts Created Yet"
                        : "No Batches Match Your Current Filter"}
                    </h3>
                    <p className="text-xs text-zinc-400 max-w-md mx-auto">
                      {batches.length === 0
                        ? `You have ${courses.length} active language courses. You can automatically generate cohorts from your courses in one click or create a custom batch.`
                        : "Try clearing your search or switching the course/status filters above."}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    {courses.length > 0 && (
                      <button
                        type="button"
                        disabled={syncingBatches}
                        onClick={syncBatchesFromCourses}
                        className="px-4 py-2 rounded-lg bg-[#0090ff] hover:bg-sky-600 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${syncingBatches ? "animate-spin" : ""}`}
                        />
                        <span>
                          {syncingBatches
                            ? "Generating Cohorts..."
                            : `Auto-Generate ${courses.length} Batches from Courses`}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openNewBatchModal()}
                      className="px-4 py-2 rounded-lg bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create Custom Batch</span>
                    </button>
                  </div>
                </div>
              ) : batchViewMode === "grid" ? (
                /* 1. BATCHES GRID VIEW */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredBatches.map((b, idx) => {
                    const batchStudents = getBatchStudents(b);
                    const approvedCount = batchStudents.filter(
                      (s) => Boolean(s.isApproved) || s.status === true
                    ).length;
                    const pendingCount = batchStudents.length - approvedCount;
                    const capacity = Math.max(1, Number(b.capacity) || 20);
                    const remainingSeats = Math.max(0, capacity - approvedCount);
                    const fillPercent = Math.min(
                      100,
                      Math.round((approvedCount / capacity) * 100)
                    );
                    const code = b.batchCode || `B${String(idx + 1).padStart(3, "0")}`;

                    return (
                      <div
                        key={b._id}
                        className="bg-white border border-zinc-200/90 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-zinc-300 transition-all"
                      >
                        <div className="space-y-3">
                          {/* Top Row: Batch Code + Course ID + Status */}
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5">
                              <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 text-white text-[10px] font-mono font-bold">
                                {code}
                              </span>
                              {b.courseId && (
                                <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-semibold">
                                  {b.courseId} · {b.country || "Japan"}
                                </span>
                              )}
                            </div>

                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                                b.status === "Completed"
                                  ? "bg-zinc-100 text-zinc-700 border-zinc-200"
                                  : b.status === "On Hold"
                                  ? "bg-amber-50 text-amber-800 border-amber-200"
                                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
                              }`}
                            >
                              {b.status || "Enrolling"}
                            </span>
                          </div>

                          {/* Batch Name & Course Name */}
                          <div>
                            <h3 className="text-sm font-semibold text-zinc-900 leading-snug">
                              {b.name}
                            </h3>
                            <p className="text-[11px] text-zinc-500 mt-0.5">
                              {b.courseName || "General Language Program"}
                              {b.intake ? ` · ${b.intake}` : ""}
                            </p>
                          </div>

                          {/* Cohort Seat Capacity & Enrolled Progress Bar */}
                          <div className="p-3 rounded-xl bg-[#f8f8f7] border border-zinc-200/80 space-y-1.5">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-semibold text-zinc-900">
                                Students: {approvedCount} / {capacity} Approved
                              </span>
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                  remainingSeats === 0
                                    ? "bg-rose-50 text-rose-700 border-rose-200"
                                    : "bg-emerald-50 text-emerald-700 border-emerald-200"
                                }`}
                              >
                                {remainingSeats === 0
                                  ? "Batch Full"
                                  : `${remainingSeats} Seats Left`}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-zinc-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full transition-all duration-300 ${
                                  remainingSeats === 0
                                    ? "bg-rose-500"
                                    : remainingSeats <= 5
                                    ? "bg-amber-500"
                                    : "bg-emerald-500"
                                }`}
                                style={{ width: `${fillPercent}%` }}
                              />
                            </div>
                            {pendingCount > 0 && (
                              <div className="text-[10px] text-amber-700 font-medium">
                                +{pendingCount} student(s) pending approval
                              </div>
                            )}
                          </div>

                          {/* Metadata Grid */}
                          <div className="grid grid-cols-2 gap-2 text-xs bg-[#f8f8f7] p-3 rounded-xl border border-zinc-200/70">
                            <div>
                              <span className="text-[10px] text-zinc-400 block">Instructor</span>
                              <span className="font-medium text-zinc-900 truncate block">
                                {b.instructorName || "TBA"}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-zinc-400 block">Mode</span>
                              <span className="font-medium text-zinc-900 truncate block">
                                {b.mode || "Online Live Stream"}
                              </span>
                            </div>
                            <div className="col-span-2">
                              <span className="text-[10px] text-zinc-400 block">Schedule</span>
                              <span className="font-medium text-zinc-900 block">
                                {b.scheduleText || "Schedule TBD"}
                              </span>
                            </div>
                            <div className="col-span-2">
                              <span className="text-[10px] text-zinc-400 block">Duration / Dates</span>
                              <span className="font-medium text-zinc-900 block">
                                {b.startDate || "TBD"} → {b.endDate || "TBD"}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Card Footer Actions */}
                        <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingBatch(b)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#f8f8f7] hover:bg-zinc-200/70 text-zinc-800 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                              title="View Batch Students & Roster"
                            >
                              <Users className="w-3 h-3" />
                              <span>Students ({batchStudents.length})</span>
                            </button>
                            <button
                              type="button"
                              disabled={remainingSeats === 0}
                              onClick={() =>
                                openNewStudentEnrollModal(
                                  b.courseId || courses[0]?.courseId,
                                  b
                                )
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-[#111111] disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                              title="Enroll Student directly into this Batch"
                            >
                              <UserPlus className="w-3 h-3" />
                              <span>Enroll</span>
                            </button>
                          </div>

                          <div className="inline-flex items-center gap-1">
                            {batchStudents.length > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const recs = batchStudents
                                    .filter((s) => s.email)
                                    .map((s) => ({
                                      email: s.email,
                                      name: s.fullName || s.name || "Student",
                                    }));
                                  openEmailForRecipients(
                                    recs,
                                    `Batch Update — ${b.name}`,
                                    `Dear Student,\n\nImportant announcement for ${b.name} (${b.courseName}).\n\nWarm regards,\nKaishi Language Academy`
                                  );
                                }}
                                className="p-1.5 text-zinc-500 hover:text-[#0090ff] hover:bg-sky-50 rounded-full cursor-pointer"
                                title="Email All Students in Batch"
                              >
                                <Mail className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openNewScheduleModal(b)}
                              className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full cursor-pointer"
                              title="Schedule Class for this Batch"
                            >
                              <CalendarDays className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditBatchModal(b)}
                              className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full cursor-pointer"
                              title="Edit Batch"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteBatch(b._id)}
                              className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-full cursor-pointer"
                              title="Delete Batch"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* 2. BATCHES TABLE VIEW */
                <div className="bg-white border border-zinc-200/90 rounded-xl overflow-x-auto">
                  <table className="w-full min-w-[960px] text-left text-xs text-zinc-800 border-collapse">
                    <thead className="bg-[#f8f8f7] text-zinc-400 font-medium text-[11px] border-b border-zinc-200/80">
                      <tr>
                        <th className="py-3 px-4">Batch ID &amp; Cohort Name</th>
                        <th className="py-3 px-4">Linked Course &amp; Intake</th>
                        <th className="py-3 px-4">Instructor</th>
                        <th className="py-3 px-4">Schedule &amp; Dates</th>
                        <th className="py-3 px-4">Students &amp; Seats</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/70">
                      {filteredBatches.map((b, idx) => {
                        const batchStudents = getBatchStudents(b);
                        const approvedCount = batchStudents.filter(
                          (s) => Boolean(s.isApproved) || s.status === true
                        ).length;
                        const capacity = Math.max(1, Number(b.capacity) || 20);
                        const remainingSeats = Math.max(0, capacity - approvedCount);
                        const code = b.batchCode || `B${String(idx + 1).padStart(3, "0")}`;

                        return (
                          <tr key={b._id} className="hover:bg-[#f8f8f7]/80 transition-colors">
                            <td className="py-3 px-4">
                              <div className="font-semibold text-zinc-900">{b.name}</div>
                              <div className="text-[11px] font-mono text-zinc-400">
                                {code} · {b.mode || "Online Live Stream"}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-zinc-900">
                                {b.courseName || "-"} {b.courseId ? `(${b.courseId})` : ""}
                              </div>
                              <div className="text-[11px] text-zinc-400">
                                {b.country || "Japan"} · {b.intake || "-"}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="text-zinc-900 font-medium">
                                {b.instructorName || "TBA"}
                              </div>
                              <div className="text-[11px] text-zinc-400">
                                {b.instructorEmail || "-"}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="text-zinc-800">{b.scheduleText || "-"}</div>
                              <div className="text-[11px] text-zinc-400">
                                {b.startDate || "TBD"} → {b.endDate || "TBD"}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-zinc-900">
                                {approvedCount} / {capacity} Approved
                              </div>
                              <div className="text-[11px] text-emerald-700 font-medium">
                                {remainingSeats === 0
                                  ? "Batch Full"
                                  : `${remainingSeats} Seats Left`}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                                  b.status === "Completed"
                                    ? "bg-zinc-100 text-zinc-700 border-zinc-200"
                                    : b.status === "On Hold"
                                    ? "bg-amber-50 text-amber-800 border-amber-200"
                                    : "bg-emerald-50 text-emerald-700 border-emerald-200"
                                }`}
                              >
                                {b.status || "Enrolling"}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setViewingBatch(b)}
                                  className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full cursor-pointer"
                                  title="View Cohort Roster"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openNewStudentEnrollModal(
                                      b.courseId || courses[0]?.courseId
                                    )
                                  }
                                  className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full cursor-pointer"
                                  title="Enroll Student"
                                >
                                  <UserPlus className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditBatchModal(b)}
                                  className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full cursor-pointer"
                                  title="Edit Batch"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteBatch(b._id)}
                                  className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-full cursor-pointer"
                                  title="Delete Batch"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: SCHEDULE (GOOGLE CALENDAR + GOOGLE MEET + STUDENT EMAIL INVITES) */}
          {activeTab === "schedule" && (
            <div className="space-y-4">
              {/* Schedule KPI Summary Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white border border-zinc-200/90 rounded-xl p-4">
                  <span className="text-[11px] text-zinc-400 block">Total Scheduled Sessions</span>
                  <div className="text-xl font-bold text-zinc-900 mt-1">{schedules.length}</div>
                  <span className="text-[10px] text-zinc-400">
                    {schedules.filter((s) => (s.status || "Scheduled") === "Scheduled").length} upcoming live classes
                  </span>
                </div>
                <div className="bg-white border border-zinc-200/90 rounded-xl p-4">
                  <span className="text-[11px] text-zinc-400 block">Google Calendar Auto-Sync</span>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`text-xl font-bold ${
                        googleCalendarConfigured ? "text-emerald-600" : "text-amber-600"
                      }`}
                    >
                      {googleCalendarConfigured ? "Connected" : "Template Mode"}
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-400">
                    {schedules.filter((s) => Boolean(s.googleCalendarSynced)).length} events synced via API
                  </span>
                </div>
                <div className="bg-white border border-zinc-200/90 rounded-xl p-4">
                  <span className="text-[11px] text-zinc-400 block">Live Meeting Links Active</span>
                  <div className="text-xl font-bold text-[#0090ff] mt-1">
                    {schedules.filter((s) => Boolean(s.meetingLink)).length}
                  </div>
                  <span className="text-[10px] text-zinc-400">Google Meet &amp; Zoom links ready</span>
                </div>
                <div className="bg-white border border-zinc-200/90 rounded-xl p-4">
                  <span className="text-[11px] text-zinc-400 block">Student Invitations Sent</span>
                  <div className="text-xl font-bold text-zinc-900 mt-1">
                    {schedules.reduce(
                      (sum, s) =>
                        sum +
                        (Array.isArray(s.attendeeEmails)
                          ? s.attendeeEmails.length
                          : Number(s.attendeeCount) || 0),
                      0
                    )}
                  </div>
                  <span className="text-[10px] text-zinc-400">Total student calendar &amp; email invites</span>
                </div>
              </div>

              {filteredSchedules.length === 0 ? (
                <div className="p-12 bg-white border border-zinc-200/90 rounded-xl text-center space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-zinc-900">
                      No Class Sessions Scheduled Yet
                    </h3>
                    <p className="text-xs text-zinc-400 max-w-md mx-auto">
                      Schedule a live class session for any course or batch, select student emails, auto-generate a Google Meet link, and sync directly to Google Calendar.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openNewScheduleModal()}
                    className="px-4 py-2 rounded-lg bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Schedule First Class Session</span>
                  </button>
                </div>
              ) : scheduleViewMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredSchedules.map((sch) => {
                    const attendeeList: string[] = Array.isArray(sch.attendeeEmails)
                      ? sch.attendeeEmails
                      : [];
                    const gcalUrl =
                      sch.googleCalendarHtmlLink ||
                      `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
                        sch.title || "KLA Class"
                      )}`;

                    return (
                      <div
                        key={sch._id}
                        className="bg-white border border-zinc-200/90 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-zinc-300 transition-all"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {sch.courseId && (
                                <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-semibold">
                                  {sch.courseId} · {sch.country || "Japan"}
                                </span>
                              )}
                              <span className="px-2.5 py-0.5 rounded-full bg-[#f4f4f2] text-zinc-700 text-[10px] font-semibold">
                                {sch.mode || "Online"}
                              </span>
                              {sch.googleCalendarSynced && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold inline-flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Google Calendar</span>
                                </span>
                              )}
                            </div>

                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                                sch.status === "Completed"
                                  ? "bg-zinc-100 text-zinc-700 border-zinc-200"
                                  : sch.status === "Cancelled"
                                  ? "bg-rose-50 text-rose-700 border-rose-200"
                                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
                              }`}
                            >
                              {sch.status || "Scheduled"}
                            </span>
                          </div>

                          <div>
                            <h3 className="text-sm font-semibold text-zinc-900 leading-snug">
                              {sch.title}
                            </h3>
                            <p className="text-[11px] text-zinc-500 mt-0.5">
                              {sch.batchName || sch.courseName || "General Batch"}
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs bg-[#f8f8f7] p-3 rounded-xl border border-zinc-200/70">
                            <div>
                              <span className="text-[10px] text-zinc-400 block">Class Date</span>
                              <span className="font-semibold text-zinc-900 block">
                                {sch.classDate || "TBD"}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-zinc-400 block">Time (SL Time)</span>
                              <span className="font-semibold text-emerald-700 block">
                                {sch.timeSlot ||
                                  (sch.startTime && sch.endTime
                                    ? `${sch.startTime} – ${sch.endTime}`
                                    : "TBD")}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-zinc-400 block">Instructor</span>
                              <span className="font-medium text-zinc-900 truncate block">
                                {sch.instructorName || "KLA Faculty"}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-zinc-400 block">Invited Students</span>
                              <span className="font-semibold text-zinc-900 block">
                                {attendeeList.length} Student(s)
                              </span>
                            </div>
                            {sch.meetingLink && (
                              <div className="col-span-2 pt-1 border-t border-zinc-200/70">
                                <span className="text-[10px] text-zinc-400 block">
                                  Live Meeting Link (Google Meet / Zoom)
                                </span>
                                <a
                                  href={sch.meetingLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[11px] font-semibold text-[#0090ff] hover:underline truncate block"
                                >
                                  {sch.meetingLink}
                                </a>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {sch.meetingLink && (
                              <a
                                href={sch.meetingLink}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3 py-1.5 rounded-lg bg-[#0090ff] hover:bg-[#007ce0] text-white text-[11px] font-semibold inline-flex items-center gap-1"
                              >
                                <span>Join Meet</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            <a
                              href={gcalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1.5 rounded-lg bg-[#f8f8f7] hover:bg-zinc-200/70 text-zinc-800 text-[11px] font-medium inline-flex items-center gap-1"
                              title="Open in Google Calendar"
                            >
                              <CalendarDays className="w-3 h-3" />
                              <span>Calendar</span>
                            </a>
                          </div>

                          <div className="inline-flex items-center gap-1">
                            {attendeeList.length > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const recs = attendeeList.map((email) => {
                                    const st = students.find(
                                      (s) =>
                                        String(s.email || "").toLowerCase() ===
                                        email.toLowerCase()
                                    );
                                    return {
                                      email,
                                      name: st?.fullName || st?.name || "Student",
                                    };
                                  });
                                  openEmailForRecipients(
                                    recs,
                                    `Class Reminder: ${sch.title} (${sch.classDate})`,
                                    `Dear Student,\n\nReminder for your upcoming class session:\n• Topic: ${sch.title}\n• Batch: ${sch.batchName}\n• Date: ${sch.classDate}\n• Time: ${sch.timeSlot}\n${
                                      sch.meetingLink
                                        ? `• Live Meeting Link: ${sch.meetingLink}\n`
                                        : ""
                                    }\nPlease join 5 minutes early.\n\nWarm regards,\nKaishi Language Academy`
                                  );
                                }}
                                className="p-1.5 text-zinc-500 hover:text-[#0090ff] hover:bg-sky-50 rounded-full cursor-pointer"
                                title="Send Reminder Email to Invited Students"
                              >
                                <Mail className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditScheduleModal(sch)}
                              className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full cursor-pointer"
                              title="Edit Class Schedule"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteSchedule(sch._id)}
                              className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-full cursor-pointer"
                              title="Delete Class Schedule"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white border border-zinc-200/90 rounded-xl overflow-x-auto">
                  <table className="w-full min-w-[960px] text-left text-xs text-zinc-800 border-collapse">
                    <thead className="bg-[#f8f8f7] text-zinc-400 font-medium text-[11px] border-b border-zinc-200/80">
                      <tr>
                        <th className="py-3 px-4">Session Title &amp; Mode</th>
                        <th className="py-3 px-4">Course &amp; Batch</th>
                        <th className="py-3 px-4">Date &amp; Time (SL)</th>
                        <th className="py-3 px-4">Instructor</th>
                        <th className="py-3 px-4">Invited Students</th>
                        <th className="py-3 px-4">Google Calendar &amp; Meet</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/70">
                      {filteredSchedules.map((sch) => {
                        const attendeeList: string[] = Array.isArray(sch.attendeeEmails)
                          ? sch.attendeeEmails
                          : [];
                        return (
                          <tr key={sch._id} className="hover:bg-[#f8f8f7]/80 transition-colors">
                            <td className="py-3 px-4">
                              <div className="font-semibold text-zinc-900">{sch.title}</div>
                              <div className="text-[11px] text-zinc-400">
                                {sch.mode || "Online"} · {sch.status || "Scheduled"}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-zinc-900">
                                {sch.batchName || "-"}
                              </div>
                              <div className="text-[11px] text-zinc-400">
                                {sch.courseName || "-"}{" "}
                                {sch.courseId ? `(${sch.courseId})` : ""}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-zinc-900">
                                {sch.classDate || "TBD"}
                              </div>
                              <div className="text-[11px] text-emerald-700 font-medium">
                                {sch.timeSlot || "-"}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-zinc-900">
                                {sch.instructorName || "TBA"}
                              </div>
                              <div className="text-[11px] text-zinc-400">
                                {sch.instructorEmail || "-"}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-zinc-900">
                                {attendeeList.length} Student(s)
                              </div>
                              {attendeeList.length > 0 && (
                                <div className="text-[10px] text-zinc-400 truncate max-w-[180px]">
                                  {attendeeList.slice(0, 2).join(", ")}
                                  {attendeeList.length > 2
                                    ? ` +${attendeeList.length - 2} more`
                                    : ""}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {sch.meetingLink && (
                                  <a
                                    href={sch.meetingLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-2.5 py-1 rounded-full bg-sky-50 text-[#0090ff] border border-sky-200 text-[10px] font-semibold inline-flex items-center gap-1"
                                  >
                                    <span>Join Meet</span>
                                    <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                )}
                                {sch.googleCalendarHtmlLink && (
                                  <a
                                    href={sch.googleCalendarHtmlLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold inline-flex items-center gap-1"
                                  >
                                    <span>Calendar</span>
                                    <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditScheduleModal(sch)}
                                  className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full cursor-pointer"
                                  title="Edit"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteSchedule(sch._id)}
                                  className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-full cursor-pointer"
                                  title="Delete"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* COURSE MODAL WITH LIVE OUTPUT PREVIEW */}
      <AcademyCourseModal
        isOpen={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        editingCourse={editingCourseObj}
        nextCourseId={getNextAvailableCourseCode(editingCourseObj?._id)}
        existingCourses={courses}
        onSaved={async (msg) => {
          await loadAllAcademyData();
          notify(msg);
        }}
        onError={(msg) => notify(msg, "error")}
      />

      {/* FULL STUDENT REGISTRATION & COURSE ENROLLMENT MODAL */}
      {studentModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-5"
          onClick={() => !saving && setStudentModalOpen(false)}
        >
          <div
            className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-4xl max-h-[92vh] shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-zinc-900">
                  {editingStudentId
                    ? "Edit Student Registration & Course Enrollment"
                    : "Register & Enroll New Student — Kaishi Language Academy"}
                </h3>
                <p className="text-[11px] text-zinc-500">
                  Complete student personal details, contact info, and assign them to an active language course batch.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !saving && setStudentModalOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={saveStudent}
              className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12"
            >
              {/* LEFT: 3-SECTION STUDENT REGISTRATION FORM */}
              <div className="lg:col-span-7 p-5 sm:p-6 space-y-5 text-xs border-b lg:border-b-0 lg:border-r border-zinc-200/80">
                {/* Section 01: Personal Information */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 pb-1.5 border-b border-zinc-200/80">
                    <span className="w-5 h-5 rounded-md bg-zinc-900 text-white text-[10px] font-bold flex items-center justify-center">
                      01
                    </span>
                    <span className="font-semibold text-zinc-900 uppercase tracking-wider text-[11px]">
                      Personal Information
                    </span>
                  </div>

                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">Full Name *</label>
                    <input
                      required
                      placeholder="e.g. Kasun Perera"
                      value={studentForm.fullName}
                      onChange={(e) =>
                        setStudentForm({ ...studentForm, fullName: e.target.value })
                      }
                      className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block font-medium text-zinc-700 mb-1">
                        Date of Birth *
                      </label>
                      <input
                        type="date"
                        required
                        value={studentForm.dateOfBirth}
                        onChange={(e) => {
                          const dob = e.target.value;
                          const autoAge = calcAgeFromDob(dob);
                          setStudentForm({
                            ...studentForm,
                            dateOfBirth: dob,
                            age: autoAge || studentForm.age,
                          });
                        }}
                        className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-zinc-700 mb-1">
                        Age (Auto)
                      </label>
                      <input
                        type="number"
                        min="4"
                        max="100"
                        placeholder="Auto"
                        value={studentForm.age}
                        onChange={(e) =>
                          setStudentForm({ ...studentForm, age: e.target.value })
                        }
                        className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-zinc-700 mb-1">Gender</label>
                      <div className="relative">
                        <select
                          value={studentForm.gender}
                          onChange={(e) =>
                            setStudentForm({ ...studentForm, gender: e.target.value })
                          }
                          className="appearance-none w-full h-9 pl-3 pr-8 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none cursor-pointer"
                        >
                          <option value="">Select...</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Prefer not to say">Prefer not to say</option>
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">
                      Nationality *
                    </label>
                    <div className="relative">
                      <select
                        value={studentForm.nationality}
                        onChange={(e) =>
                          setStudentForm({ ...studentForm, nationality: e.target.value })
                        }
                        className="appearance-none w-full h-9 pl-3 pr-8 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none cursor-pointer"
                      >
                        {NATIONALITIES.map((nat) => (
                          <option key={nat} value={nat}>
                            {nat}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Section 02: Contact & Residence Information */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 pb-1.5 border-b border-zinc-200/80">
                    <span className="w-5 h-5 rounded-md bg-zinc-900 text-white text-[10px] font-bold flex items-center justify-center">
                      02
                    </span>
                    <span className="font-semibold text-zinc-900 uppercase tracking-wider text-[11px]">
                      Contact &amp; Residence Information
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-medium text-zinc-700 mb-1">
                        Email Address *
                      </label>
                      <input
                        required
                        type="email"
                        placeholder="student@example.com"
                        value={studentForm.email}
                        onChange={(e) =>
                          setStudentForm({ ...studentForm, email: e.target.value })
                        }
                        className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-zinc-700 mb-1">
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        required
                        placeholder="07X XXX XXXX"
                        value={studentForm.contactNumber}
                        onChange={(e) =>
                          setStudentForm({ ...studentForm, contactNumber: e.target.value })
                        }
                        className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">
                      Country of Residence *
                    </label>
                    <div className="relative">
                      <select
                        value={studentForm.countryOfResidence}
                        onChange={(e) =>
                          setStudentForm({
                            ...studentForm,
                            countryOfResidence: e.target.value,
                          })
                        }
                        className="appearance-none w-full h-9 pl-3 pr-8 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none cursor-pointer"
                      >
                        {RESIDENCE_COUNTRIES.map((cnt) => (
                          <option key={cnt} value={cnt}>
                            {cnt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">
                      Permanent Residential Address *
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Enter student's permanent address..."
                      value={studentForm.permanentAddress}
                      onChange={(e) =>
                        setStudentForm({
                          ...studentForm,
                          permanentAddress: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none resize-none"
                    />
                  </div>
                </div>

                {/* Section 03: Course Enrollment & Intake */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 pb-1.5 border-b border-zinc-200/80">
                    <span className="w-5 h-5 rounded-md bg-zinc-900 text-white text-[10px] font-bold flex items-center justify-center">
                      03
                    </span>
                    <span className="font-semibold text-zinc-900 uppercase tracking-wider text-[11px]">
                      Course Enrollment &amp; Approval
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block font-medium text-zinc-700 mb-1">
                        Select Language Course *
                      </label>
                      <div className="relative">
                        <select
                          required
                          value={studentForm.courseId}
                          onChange={(e) => {
                            const nextCid = e.target.value;
                            const found = courses.find(
                              (c) => c.courseId === nextCid || c.id === nextCid
                            );
                            const matchingBatches = getBatchesForCourse(nextCid);
                            const firstBatch = matchingBatches[0] || null;
                            setStudentForm({
                              ...studentForm,
                              courseId: nextCid,
                              batchId: firstBatch?._id || "",
                              batchCode: firstBatch?.batchCode || "",
                              batchName: firstBatch?.name || "",
                              intake:
                                firstBatch?.intake ||
                                (found?.startDate
                                  ? `Intake 01 (Starts ${found.startDate})`
                                  : studentForm.intake),
                            });
                          }}
                          className="appearance-none w-full h-9 pl-3 pr-8 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none cursor-pointer font-medium"
                        >
                          <option value="">Select Course...</option>
                          {courses.map((c) => {
                            const cid = c.courseId || c.id;
                            const st = getCourseSeatStats(c);
                            return (
                              <option key={c._id || cid} value={cid}>
                                {cid} — {c.title} ({st.remainingSeats}/{st.maxSeats} Seats Left)
                              </option>
                            );
                          })}
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="block font-medium text-zinc-700 mb-1">
                        Assign to Batch / Cohort (Admin)
                      </label>
                      <div className="relative">
                        <select
                          value={studentForm.batchCode}
                          onChange={(e) => {
                            const bCode = e.target.value;
                            const foundBatch = batches.find(
                              (b) => b.batchCode === bCode
                            );
                            setStudentForm({
                              ...studentForm,
                              batchId: foundBatch?._id || "",
                              batchCode: foundBatch?.batchCode || "",
                              batchName: foundBatch?.name || "",
                              courseId:
                                foundBatch?.courseId || studentForm.courseId,
                              intake:
                                foundBatch?.intake || studentForm.intake,
                            });
                          }}
                          className="appearance-none w-full h-9 pl-3 pr-8 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none cursor-pointer font-medium"
                        >
                          <option value="">-- Unassigned (Assign Later) --</option>
                          {getBatchesForCourse(studentForm.courseId).length > 0 && (
                            <optgroup label={`Batches for ${studentForm.courseId || "Selected Course"}`}>
                              {getBatchesForCourse(studentForm.courseId).map((b) => {
                                const bStudents = getBatchStudents(b);
                                const bApproved = bStudents.filter(
                                  (s) => Boolean(s.isApproved) || s.status === true
                                ).length;
                                const bCap = Math.max(1, Number(b.capacity) || 20);
                                return (
                                  <option key={b._id} value={b.batchCode}>
                                    {b.batchCode} — {b.name} ({Math.max(0, bCap - bApproved)}/{bCap} Seats Left)
                                  </option>
                                );
                              })}
                            </optgroup>
                          )}
                          {batches.filter(
                            (b) =>
                              !getBatchesForCourse(studentForm.courseId).some(
                                (cb) => cb._id === b._id
                              )
                          ).length > 0 && (
                            <optgroup label="Other Batches">
                              {batches
                                .filter(
                                  (b) =>
                                    !getBatchesForCourse(studentForm.courseId).some(
                                      (cb) => cb._id === b._id
                                    )
                                )
                                .map((b) => (
                                  <option key={b._id} value={b.batchCode}>
                                    {b.batchCode} — {b.name}
                                  </option>
                                ))}
                            </optgroup>
                          )}
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="block font-medium text-zinc-700 mb-1">
                        Academic Intake *
                      </label>
                      <input
                        required
                        list="kla-intake-options"
                        placeholder="e.g. Intake 01 (Starts 5 January 2027)"
                        value={studentForm.intake}
                        onChange={(e) =>
                          setStudentForm({ ...studentForm, intake: e.target.value })
                        }
                        className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                      />
                      <datalist id="kla-intake-options">
                        {INTAKE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-medium text-zinc-700 mb-1">
                        Student Documents Google Drive Link (Optional)
                      </label>
                      <input
                        type="url"
                        placeholder="https://drive.google.com/drive/folders/..."
                        value={studentForm.driveLink}
                        onChange={(e) =>
                          setStudentForm({ ...studentForm, driveLink: e.target.value })
                        }
                        className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-medium text-zinc-700 mb-1">
                        Admin Notes / Special Remarks (Optional)
                      </label>
                      <input
                        placeholder="Any notes regarding payment plan, batch preference, etc."
                        value={studentForm.notes}
                        onChange={(e) =>
                          setStudentForm({ ...studentForm, notes: e.target.value })
                        }
                        className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT: SELECTED COURSE SUMMARY & APPROVAL SETTINGS */}
              <div className="lg:col-span-5 p-5 sm:p-6 bg-[#f4f4f2] flex flex-col justify-between gap-4 text-xs">
                <div className="space-y-4">
                  <div className="text-xs font-semibold text-zinc-800">
                    Selected Course &amp; Seat Availability
                  </div>

                  {(() => {
                    const selCourse = courses.find(
                      (c) =>
                        c.courseId === studentForm.courseId ||
                        c.id === studentForm.courseId
                    );
                    if (!selCourse) {
                      return (
                        <div className="p-5 bg-white border border-zinc-200/90 rounded-xl text-zinc-400 text-center">
                          Select a course on the left to preview batch schedule and real-time seat availability.
                        </div>
                      );
                    }
                    const seatStats = getCourseSeatStats(selCourse);
                    const isFull = seatStats.remainingSeats <= 0;
                    const fillPercent = Math.min(
                      100,
                      Math.round(
                        (seatStats.approvedCount / Math.max(1, seatStats.maxSeats)) * 100
                      )
                    );

                    return (
                      <div className="bg-white border border-zinc-200/90 rounded-2xl p-4 space-y-3 shadow-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-600 text-[10px] font-semibold">
                            {selCourse.level || "Course"}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700 text-[10px] font-semibold">
                            {selCourse.country || "Japan"} · ID:{" "}
                            {selCourse.courseId || selCourse.id}
                          </span>
                        </div>

                        <div>
                          <h4 className="text-sm font-bold text-zinc-900">
                            {selCourse.title}
                          </h4>
                          <p className="text-[11px] text-zinc-500 mt-0.5">
                            {selCourse.classType} · {selCourse.mode}
                          </p>
                        </div>

                        {/* Real-Time Seats Box */}
                        <div
                          className={`p-3 rounded-xl border space-y-2 ${
                            isFull
                              ? "bg-rose-50 border-rose-200"
                              : "bg-[#f8f8f7] border-zinc-200/80"
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span
                              className={`font-bold ${
                                isFull ? "text-rose-700" : "text-zinc-900"
                              }`}
                            >
                              {isFull
                                ? "0 Seats Available (Batch Full)"
                                : `Available Seats: ${seatStats.remainingSeats} / ${seatStats.maxSeats}`}
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {seatStats.approvedCount} Approved
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-zinc-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all ${
                                isFull ? "bg-rose-500" : "bg-emerald-500"
                              }`}
                              style={{ width: `${fillPercent}%` }}
                            />
                          </div>
                        </div>

                        <div className="pt-2 border-t border-zinc-100 space-y-1 text-[11px] text-zinc-600">
                          <div>
                            <strong>Fee:</strong>{" "}
                            <span className="text-orange-600 font-bold">
                              {selCourse.fee || "-"}
                            </span>
                          </div>
                          <div>
                            <strong>Schedule:</strong> {selCourse.daysTime || "TBD"}
                          </div>
                          <div>
                            <strong>Starts:</strong> {selCourse.startDate || "TBD"} (
                            {selCourse.duration || "-"})
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Approval & Email Controls */}
                  <div className="bg-white border border-zinc-200/90 rounded-2xl p-4 space-y-3">
                    <label className="flex items-start gap-2.5 text-zinc-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={studentForm.isApproved}
                        onChange={(e) =>
                          setStudentForm({
                            ...studentForm,
                            isApproved: e.target.checked,
                          })
                        }
                        className="mt-0.5"
                      />
                      <div>
                        <span className="font-semibold block">
                          Approve Enrollment Immediately &amp; Reserve Seat
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          Deducts 1 seat in real time and sends the official KLA Approval Email from kaishilanguageacademy@gmail.com.
                        </span>
                      </div>
                    </label>

                    {!editingStudentId && !studentForm.isApproved && (
                      <label className="flex items-start gap-2.5 text-zinc-700 cursor-pointer pt-2 border-t border-zinc-100">
                        <input
                          type="checkbox"
                          checked={studentForm.sendWelcomeEmail}
                          onChange={(e) =>
                            setStudentForm({
                              ...studentForm,
                              sendWelcomeEmail: e.target.checked,
                            })
                          }
                          className="mt-0.5"
                        />
                        <div>
                          <span className="font-medium block">
                            Send Registration Received Email
                          </span>
                          <span className="text-[11px] text-zinc-500">
                            Notifies student that their registration is saved and pending review.
                          </span>
                        </div>
                      </label>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200/80">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setStudentModalOpen(false)}
                    className="px-4 py-2 rounded-full border border-zinc-300 bg-white text-zinc-700 text-xs font-medium hover:bg-zinc-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium cursor-pointer disabled:opacity-50"
                  >
                    {saving
                      ? "Saving..."
                      : editingStudentId
                      ? "Update Student & Enrollment"
                      : studentForm.isApproved
                      ? "Register, Approve & Send KLA Email"
                      : "Register & Enroll Student"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STUDENT PROFILE DETAIL VIEW MODAL (FULL STUDENT + COURSE + BATCH DETAILS) */}
      {viewingStudent &&
        (() => {
          const isApp =
            Boolean(viewingStudent.isApproved) || viewingStudent.status === true;
          const studentCourse = courses.find(
            (c) =>
              (c.courseId || c.id) === viewingStudent.courseId ||
              String(c.courseId || c.id || "")
                .trim()
                .toUpperCase() ===
                String(viewingStudent.courseId || "")
                  .trim()
                  .toUpperCase()
          );
          const studentBatch = batches.find(
            (b) =>
              (viewingStudent.batchId &&
                String(b._id) === String(viewingStudent.batchId)) ||
              (viewingStudent.batchCode &&
                String(b.batchCode || "")
                  .trim()
                  .toUpperCase() ===
                  String(viewingStudent.batchCode || "")
                    .trim()
                    .toUpperCase())
          );
          const courseBatches = getBatchesForCourse(viewingStudent.courseId);
          const seatStats = studentCourse ? getCourseSeatStats(studentCourse) : null;
          const batchStudents = studentBatch ? getBatchStudents(studentBatch) : [];
          const batchApprovedCount = batchStudents.filter(
            (st) => Boolean(st.isApproved) || st.status === true
          ).length;
          const batchCapacity = studentBatch
            ? Math.max(1, Number(studentBatch.capacity) || 20)
            : 20;

          return (
            <div
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-5"
              onClick={() => setViewingStudent(null)}
            >
              <div
                className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-2xl max-h-[92vh] shadow-2xl overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="px-5 sm:px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-zinc-900 text-white text-sm font-bold flex items-center justify-center shrink-0">
                      {(viewingStudent.fullName || viewingStudent.name || "S")
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm sm:text-base font-semibold text-zinc-900 truncate">
                          {viewingStudent.fullName || viewingStudent.name}
                        </h3>
                        <span className="px-2 py-0.5 rounded-full bg-zinc-200/80 text-zinc-800 text-[10px] font-mono font-bold">
                          {viewingStudent.klaStudentId || "KLA-STUDENT"}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                        {viewingStudent.email} · {viewingStudent.contactNumber || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleApproveStudent(viewingStudent);
                        setViewingStudent((prev: any) =>
                          prev
                            ? {
                                ...prev,
                                isApproved: !Boolean(prev.isApproved),
                                status: !Boolean(prev.isApproved),
                              }
                            : null
                        );
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                        isApp
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {isApp ? "Approved" : "Pending Approval"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewingStudent(null)}
                      className="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-full cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Modal Body */}
                <div className="p-5 sm:p-6 space-y-4 text-xs overflow-y-auto flex-1">
                  {/* SECTION 1: ENROLLED COURSE & ASSIGNED BATCH FULL DETAILS */}
                  <div className="p-4 rounded-xl bg-[#f8f8f7] border border-zinc-200/80 space-y-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-zinc-200/70">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 block">
                          01 · Enrolled Language Course
                        </span>
                        <div className="text-sm font-bold text-zinc-900 mt-0.5">
                          {getCourseTitle(viewingStudent.courseId)}
                        </div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">
                          {studentCourse?.level || "Language Track"} ·{" "}
                          {studentCourse?.country || "Japan"} ·{" "}
                          {studentCourse?.mode || "Online Live Stream"}
                        </div>
                      </div>
                      <div className="text-right">
                        {studentCourse?.fee && (
                          <div className="text-xs font-bold text-orange-600">
                            {studentCourse.fee}
                          </div>
                        )}
                        {seatStats && (
                          <div className="text-[10px] font-semibold text-emerald-700 mt-0.5">
                            Course Seats: {seatStats.approvedCount} / {seatStats.maxSeats} Approved (
                            {seatStats.remainingSeats} Left)
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Assigned Batch / Cohort Details & Direct Batch Switcher */}
                    <div className="space-y-2.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 block">
                            02 · Assigned Batch / Cohort (Admin)
                          </span>
                          {studentBatch || viewingStudent.batchCode ? (
                            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                              <span className="px-2 py-0.5 rounded-full bg-zinc-900 text-white text-[10px] font-mono font-bold">
                                {studentBatch?.batchCode || viewingStudent.batchCode}
                              </span>
                              <span className="font-semibold text-zinc-900 text-xs">
                                {studentBatch?.name ||
                                  viewingStudent.batchName ||
                                  "Assigned Cohort"}
                              </span>
                              {studentBatch?.status && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                                  {studentBatch.status}
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="text-xs font-semibold text-amber-700 mt-0.5">
                              Not assigned to a batch cohort yet
                            </div>
                          )}
                        </div>

                        {/* Change Batch Dropdown right inside Profile View */}
                        <div className="relative min-w-[220px]">
                          <select
                            value={
                              studentBatch?.batchCode ||
                              viewingStudent.batchCode ||
                              ""
                            }
                            onChange={async (e) => {
                              const code = e.target.value;
                              const targetB = batches.find(
                                (b) => b.batchCode === code
                              );
                              await assignStudentToBatch(
                                viewingStudent,
                                targetB || null
                              );
                              setViewingStudent((prev: any) =>
                                prev
                                  ? {
                                      ...prev,
                                      batchId: targetB?._id || "",
                                      batchCode: targetB?.batchCode || "",
                                      batchName: targetB?.name || "",
                                      intake:
                                        targetB?.intake || prev.intake || "",
                                    }
                                  : null
                              );
                            }}
                            className={`appearance-none w-full h-8 pl-2.5 pr-7 rounded-lg text-[11px] font-semibold border outline-none cursor-pointer ${
                              studentBatch || viewingStudent.batchCode
                                ? "bg-sky-50 text-sky-700 border-sky-200"
                                : "bg-amber-50 text-amber-800 border-amber-200"
                            }`}
                          >
                            <option value="">-- Unassigned (Select Batch) --</option>
                            {courseBatches.length > 0 && (
                              <optgroup
                                label={`Batches for ${viewingStudent.courseId || "Course"}`}
                              >
                                {courseBatches.map((b) => (
                                  <option key={b._id} value={b.batchCode}>
                                    {b.batchCode} — {b.name}
                                  </option>
                                ))}
                              </optgroup>
                            )}
                            {batches.filter(
                              (b) =>
                                !courseBatches.some((cb) => cb._id === b._id)
                            ).length > 0 && (
                              <optgroup label="Other Batches">
                                {batches
                                  .filter(
                                    (b) =>
                                      !courseBatches.some((cb) => cb._id === b._id)
                                  )
                                  .map((b) => (
                                    <option key={b._id} value={b.batchCode}>
                                      {b.batchCode} — {b.name}
                                    </option>
                                  ))}
                              </optgroup>
                            )}
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
                        </div>
                      </div>

                      {/* Batch Schedule, Instructor, Dates & Links Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-white p-3 rounded-xl border border-zinc-200/80">
                        <div>
                          <span className="text-[10px] text-zinc-400 block">
                            Academic Intake
                          </span>
                          <span className="font-medium text-zinc-900">
                            {studentBatch?.intake || viewingStudent.intake || "-"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 block">
                            Lead Instructor / Sensei
                          </span>
                          <span className="font-medium text-zinc-900">
                            {studentBatch?.instructorName ||
                              "KLA Language Faculty"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 block">
                            Class Schedule (Days &amp; Time)
                          </span>
                          <span className="font-medium text-zinc-900">
                            {studentBatch?.scheduleText ||
                              studentCourse?.daysTime ||
                              "TBD"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 block">
                            Batch Duration &amp; Dates
                          </span>
                          <span className="font-medium text-zinc-900">
                            {studentBatch?.startDate ||
                              studentCourse?.startDate ||
                              "TBD"}
                            {studentBatch?.endDate || studentCourse?.finishDate
                              ? ` → ${
                                  studentBatch?.endDate ||
                                  studentCourse?.finishDate
                                }`
                              : ""}
                          </span>
                        </div>
                        {studentBatch && (
                          <div>
                            <span className="text-[10px] text-zinc-400 block">
                              Batch Cohort Capacity
                            </span>
                            <span className="font-semibold text-emerald-700">
                              {batchApprovedCount} / {batchCapacity} Approved (
                              {Math.max(0, batchCapacity - batchApprovedCount)}{" "}
                              Seats Left)
                            </span>
                          </div>
                        )}
                        {studentCourse?.paymentPlan && (
                          <div>
                            <span className="text-[10px] text-zinc-400 block">
                              Payment Plan
                            </span>
                            <span className="font-medium text-zinc-900">
                              {studentCourse.paymentPlan}
                            </span>
                          </div>
                        )}
                        {studentBatch?.meetingLink && (
                          <div className="sm:col-span-2 pt-1 border-t border-zinc-100">
                            <span className="text-[10px] text-zinc-400 block">
                              Batch Live Class Link (Zoom / Google Meet)
                            </span>
                            <a
                              href={studentBatch.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-semibold text-[#0090ff] hover:underline break-all inline-flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span>{studentBatch.meetingLink}</span>
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: STUDENT PERSONAL, CONTACT & DOCUMENT DETAILS */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 block px-1">
                      03 · Student Personal, Contact &amp; Document Details
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white border border-zinc-200/80 rounded-xl p-4">
                      <div>
                        <span className="text-[10px] text-zinc-400 block">
                          Full Name &amp; Student ID
                        </span>
                        <span className="font-semibold text-zinc-900">
                          {viewingStudent.fullName || viewingStudent.name} (
                          {viewingStudent.klaStudentId || "KLA"})
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-400 block">
                          Date of Birth, Age &amp; Gender
                        </span>
                        <span className="font-medium text-zinc-900">
                          {viewingStudent.dateOfBirth || "-"}{" "}
                          {viewingStudent.age
                            ? `(${viewingStudent.age} yrs)`
                            : ""}{" "}
                          · {viewingStudent.gender || "Not specified"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-400 block">
                          Email Address
                        </span>
                        <span className="font-medium text-zinc-900 break-all">
                          {viewingStudent.email || "-"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-400 block">
                          Phone / WhatsApp Number
                        </span>
                        <span className="font-medium text-zinc-900">
                          {viewingStudent.contactNumber || "-"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-400 block">
                          Country of Residence &amp; Nationality
                        </span>
                        <span className="font-medium text-zinc-900">
                          {viewingStudent.countryOfResidence || "Sri Lanka"} ·{" "}
                          {viewingStudent.nationality || "Sri Lankan"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-400 block">
                          Registration &amp; Approval Timestamp
                        </span>
                        <span className="font-medium text-zinc-900">
                          {viewingStudent.createdAt
                            ? new Date(
                                viewingStudent.createdAt
                              ).toLocaleString()
                            : "-"}
                          {viewingStudent.approvedBy
                            ? ` (Approved by ${viewingStudent.approvedBy})`
                            : ""}
                        </span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-[10px] text-zinc-400 block">
                          Permanent Residential Address
                        </span>
                        <span className="font-medium text-zinc-900">
                          {viewingStudent.permanentAddress || "-"}
                        </span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-[10px] text-zinc-400 block">
                          Student Documents (Google Drive Link)
                        </span>
                        {viewingStudent.driveLink ||
                        viewingStudent.googleDriveLink ? (
                          <a
                            href={
                              String(
                                viewingStudent.driveLink ||
                                  viewingStudent.googleDriveLink
                              )
                                .trim()
                                .startsWith("http")
                                ? String(
                                    viewingStudent.driveLink ||
                                      viewingStudent.googleDriveLink
                                  ).trim()
                                : `https://${String(
                                    viewingStudent.driveLink ||
                                      viewingStudent.googleDriveLink
                                  ).trim()}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 mt-0.5 text-xs font-semibold text-[#0090ff] hover:underline break-all"
                          >
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {viewingStudent.driveLink ||
                                viewingStudent.googleDriveLink}
                            </span>
                          </a>
                        ) : (
                          <span className="text-zinc-400 italic">
                            No Google Drive document link attached
                          </span>
                        )}
                      </div>
                      {viewingStudent.notes && (
                        <div className="sm:col-span-2">
                          <span className="text-[10px] text-zinc-400 block">
                            Admin Notes / Special Remarks
                          </span>
                          <span className="font-medium text-zinc-900">
                            {viewingStudent.notes}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="px-5 sm:px-6 py-3.5 bg-[#f8f8f7] border-t border-zinc-200/80 flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const target = viewingStudent;
                        setViewingStudent(null);
                        openEmailForRecipients(
                          [
                            {
                              email: target.email,
                              name: target.fullName || target.name || "Student",
                            },
                          ],
                          `Enrollment Update — ${getCourseTitle(target.courseId)}`,
                          `Dear ${
                            target.fullName || target.name
                          },\n\nThank you for enrolling in ${getCourseTitle(
                            target.courseId
                          )}${
                            studentBatch
                              ? ` (${studentBatch.batchCode} — ${studentBatch.name})`
                              : ""
                          }.\n\nWarm regards,\nKaishi Language Academy`
                        );
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-[#0090ff] text-white font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Send Email</span>
                    </button>
                    {studentBatch && (
                      <button
                        type="button"
                        onClick={() => {
                          setViewingStudent(null);
                          setViewingBatch(studentBatch);
                        }}
                        className="px-3.5 py-1.5 rounded-full border border-zinc-300 bg-white text-zinc-800 font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>View Batch ({studentBatch.batchCode})</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const target = viewingStudent;
                        setViewingStudent(null);
                        openEditStudentModal(target);
                      }}
                      className="px-3.5 py-1.5 rounded-full border border-zinc-300 bg-white text-zinc-800 font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit Student</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewingStudent(null)}
                      className="px-4 py-1.5 rounded-full bg-[#111111] text-white font-medium cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

      {/* UPGRADED BATCH & COHORT MODAL */}
      {batchModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-5"
          onClick={() => !saving && setBatchModalOpen(false)}
        >
          <div
            className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-2xl max-h-[92vh] shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-zinc-900">
                  {editingBatchId ? "Edit Batch Cohort" : "Create New Language Batch / Cohort"}
                </h3>
                <p className="text-[11px] text-zinc-500">
                  Link this batch to a language course to auto-fill schedule, capacity, and sync enrolled students.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !saving && setBatchModalOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={saveBatch} className="p-5 sm:p-6 space-y-4 text-xs overflow-y-auto">
              {/* Row 1: Linked Course Selector + Course Code (C001) + Batch Code (B001) */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-6">
                  <label className="block font-medium text-zinc-700 mb-1">
                    Select Language Course *
                  </label>
                  <div className="relative">
                    <select
                      required
                      value={
                        courses.some(
                          (c) => (c.courseId || c.id) === batchForm.courseId
                        )
                          ? batchForm.courseId
                          : ""
                      }
                      onChange={(e) => {
                        const cid = normalizeCourseCodeFormat(e.target.value);
                        setBatchCourseCodeError("");
                        const found = courses.find(
                          (c) =>
                            normalizeCourseCodeFormat(c.courseId || c.id || "") ===
                            cid
                        );
                        if (found) {
                          const st = getCourseSeatStats(found);
                          const existingCourseCohorts = batches.filter(
                            (b) =>
                              (!editingBatchId ||
                                String(b._id) !== String(editingBatchId)) &&
                              normalizeCourseCodeFormat(b.courseId || "") === cid
                          ).length;
                          const nextCohortNum = String(
                            existingCourseCohorts + 1
                          ).padStart(2, "0");
                          setBatchForm((prev) => ({
                            ...prev,
                            courseId: cid,
                            courseName: found.title || prev.courseName,
                            country: found.country || "Japan",
                            name: `${found.title} — Cohort ${nextCohortNum}`,
                            intake: found.startDate
                              ? `Intake ${nextCohortNum} (Starts ${found.startDate})`
                              : prev.intake,
                            mode: found.mode || "Online Live Stream",
                            startDate: found.startDate || prev.startDate,
                            endDate: found.finishDate || prev.endDate,
                            scheduleText: found.daysTime || prev.scheduleText,
                            capacity: String(st.maxSeats),
                          }));
                        } else {
                          setBatchForm((prev) => ({ ...prev, courseId: cid }));
                        }
                      }}
                      className="appearance-none w-full h-9 pl-3 pr-8 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none cursor-pointer font-medium"
                    >
                      <option value="" disabled>
                        -- Select a Course --
                      </option>
                      {courses.map((c) => {
                        const cid = normalizeCourseCodeFormat(
                          c.courseId || c.id || ""
                        );
                        return (
                          <option key={c._id || cid} value={cid}>
                            {cid} — {c.title} ({c.country || "Japan"})
                          </option>
                        );
                      })}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  </div>
                </div>

                {/* Course Code (C001) Validated Input */}
                <div className="sm:col-span-3">
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-medium text-zinc-700">
                      Course Code (C001) *
                    </label>
                  </div>
                  <input
                    required
                    placeholder="C001"
                    value={batchForm.courseId}
                    onChange={(e) => {
                      const raw = e.target.value.toUpperCase().replace(/\s+/g, "");
                      setBatchForm((prev) => ({ ...prev, courseId: raw }));
                      const err = raw
                        ? validateBatchCourseCodeInput(raw)
                        : "Course Code is required (e.g. C001).";
                      setBatchCourseCodeError(err);

                      const norm = normalizeCourseCodeFormat(raw);
                      const matched = courses.find(
                        (c) =>
                          normalizeCourseCodeFormat(c.courseId || c.id || "") ===
                          norm
                      );
                      if (matched) {
                        const st = getCourseSeatStats(matched);
                        const existingCourseCohorts = batches.filter(
                          (b) =>
                            (!editingBatchId ||
                              String(b._id) !== String(editingBatchId)) &&
                            normalizeCourseCodeFormat(b.courseId || "") === norm
                        ).length;
                        const nextCohortNum = String(
                          existingCourseCohorts + 1
                        ).padStart(2, "0");
                        setBatchForm((prev) => ({
                          ...prev,
                          courseId: raw,
                          courseName: matched.title || prev.courseName,
                          country: matched.country || "Japan",
                          name: `${matched.title} — Cohort ${nextCohortNum}`,
                          intake: matched.startDate
                            ? `Intake ${nextCohortNum} (Starts ${matched.startDate})`
                            : prev.intake,
                          mode: matched.mode || "Online Live Stream",
                          startDate: matched.startDate || prev.startDate,
                          endDate: matched.finishDate || prev.endDate,
                          scheduleText: matched.daysTime || prev.scheduleText,
                          capacity: String(st.maxSeats),
                        }));
                      }
                    }}
                    onBlur={() => {
                      const norm = normalizeCourseCodeFormat(batchForm.courseId);
                      if (norm) {
                        setBatchForm((prev) => ({ ...prev, courseId: norm }));
                        setBatchCourseCodeError(
                          validateBatchCourseCodeInput(norm)
                        );
                      }
                    }}
                    className={`w-full h-9 px-3 border rounded-lg bg-[#f8f8f7] focus:bg-white outline-none font-mono font-semibold ${
                      batchCourseCodeError
                        ? "border-rose-500 focus:border-rose-600"
                        : "border-zinc-200 focus:border-zinc-900"
                    }`}
                  />
                  {batchCourseCodeError ? (
                    <p className="text-[10px] text-rose-600 font-medium mt-1">
                      {batchCourseCodeError}
                    </p>
                  ) : (
                    <p className="text-[10px] text-zinc-400 mt-1">
                      Format: C001, C002
                    </p>
                  )}
                </div>

                {/* Batch Code (B001) Validated Input */}
                <div className="sm:col-span-3">
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-medium text-zinc-700">
                      Batch Code (B001) *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const autoCode = getNextAvailableBatchCode(editingBatchId);
                        setBatchForm({ ...batchForm, batchCode: autoCode });
                        setBatchCodeError("");
                      }}
                      className="text-[10px] font-semibold text-[#0090ff] hover:underline cursor-pointer"
                      title="Auto-generate next available B001 batch code"
                    >
                      Auto ({getNextAvailableBatchCode(editingBatchId)})
                    </button>
                  </div>
                  <input
                    required
                    placeholder="B001"
                    value={batchForm.batchCode}
                    onChange={(e) => {
                      const raw = e.target.value.toUpperCase().replace(/\s+/g, "");
                      setBatchForm({ ...batchForm, batchCode: raw });
                      if (raw) {
                        setBatchCodeError(
                          validateBatchCodeInput(raw, editingBatchId)
                        );
                      } else {
                        setBatchCodeError("Batch Code is required (e.g. B001).");
                      }
                    }}
                    onBlur={() => {
                      const norm = normalizeBatchCodeFormat(batchForm.batchCode);
                      if (norm) {
                        setBatchForm((prev) => ({ ...prev, batchCode: norm }));
                        setBatchCodeError(
                          validateBatchCodeInput(norm, editingBatchId)
                        );
                      }
                    }}
                    className={`w-full h-9 px-3 border rounded-lg bg-[#f8f8f7] focus:bg-white outline-none font-mono font-semibold ${
                      batchCodeError
                        ? "border-rose-500 focus:border-rose-600"
                        : "border-zinc-200 focus:border-zinc-900"
                    }`}
                  />
                  {batchCodeError ? (
                    <p className="text-[10px] text-rose-600 font-medium mt-1">
                      {batchCodeError}
                    </p>
                  ) : (
                    <p className="text-[10px] text-zinc-400 mt-1">
                      Format: B001, B002
                    </p>
                  )}
                </div>
              </div>

              {/* Row 2: Batch Name + Course Title Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    Batch / Cohort Name *
                  </label>
                  <input
                    required
                    placeholder="e.g. Japanese N5 Regular — Cohort 01"
                    value={batchForm.name}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, name: e.target.value })
                    }
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    Course Title *
                  </label>
                  <div className="relative">
                    <select
                      value={
                        courses.some((c) => c.title === batchForm.courseName)
                          ? batchForm.courseName
                          : "__CUSTOM__"
                      }
                      onChange={(e) => {
                        const selectedTitle = e.target.value;
                        if (selectedTitle === "__CUSTOM__") return;
                        const found = courses.find(
                          (c) => c.title === selectedTitle
                        );
                        if (found) {
                          const cid = normalizeCourseCodeFormat(
                            found.courseId || found.id || ""
                          );
                          const st = getCourseSeatStats(found);
                          const existingCourseCohorts = batches.filter(
                            (b) =>
                              (!editingBatchId ||
                                String(b._id) !== String(editingBatchId)) &&
                              normalizeCourseCodeFormat(b.courseId || "") === cid
                          ).length;
                          const nextCohortNum = String(
                            existingCourseCohorts + 1
                          ).padStart(2, "0");
                          setBatchCourseCodeError("");
                          setBatchForm((prev) => ({
                            ...prev,
                            courseId: cid,
                            courseName: found.title,
                            country: found.country || "Japan",
                            name: `${found.title} — Cohort ${nextCohortNum}`,
                            intake: found.startDate
                              ? `Intake ${nextCohortNum} (Starts ${found.startDate})`
                              : prev.intake,
                            mode: found.mode || "Online Live Stream",
                            startDate: found.startDate || prev.startDate,
                            endDate: found.finishDate || prev.endDate,
                            scheduleText: found.daysTime || prev.scheduleText,
                            capacity: String(st.maxSeats),
                          }));
                        } else {
                          setBatchForm((prev) => ({
                            ...prev,
                            courseName: selectedTitle,
                          }));
                        }
                      }}
                      className="appearance-none w-full h-9 pl-3 pr-8 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none cursor-pointer font-medium"
                    >
                      {courses.map((c) => {
                        const cid = normalizeCourseCodeFormat(
                          c.courseId || c.id || ""
                        );
                        return (
                          <option key={`title-${c._id || cid}`} value={c.title}>
                            {c.title} ({cid} · {c.country || "Japan"})
                          </option>
                        );
                      })}
                      {!courses.some((c) => c.title === batchForm.courseName) &&
                        batchForm.courseName && (
                          <option value="__CUSTOM__">
                            {batchForm.courseName}
                          </option>
                        )}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Row 3: Intake + Mode + Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    Academic Intake
                  </label>
                  <input
                    placeholder="Intake 01 (Starts 5 Jan 2027)"
                    value={batchForm.intake}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, intake: e.target.value })
                    }
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    Delivery Mode
                  </label>
                  <input
                    placeholder="Online Live Stream"
                    value={batchForm.mode}
                    onChange={(e) => setBatchForm({ ...batchForm, mode: e.target.value })}
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    Cohort Status
                  </label>
                  <div className="relative">
                    <select
                      value={batchForm.status}
                      onChange={(e) =>
                        setBatchForm({ ...batchForm, status: e.target.value })
                      }
                      className="appearance-none w-full h-9 pl-3 pr-8 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none cursor-pointer font-medium"
                    >
                      <option value="Enrolling">Enrolling</option>
                      <option value="Ongoing">Ongoing</option>
                      <option value="Completed">Completed</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Row 4: Instructor Name + Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    Lead Instructor / Sensei
                  </label>
                  <input
                    placeholder="e.g. Sensei Tanaka / KLA Faculty"
                    value={batchForm.instructorName}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, instructorName: e.target.value })
                    }
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    Instructor Email
                  </label>
                  <input
                    type="email"
                    placeholder="instructor@kaishilanguageacademy.com"
                    value={batchForm.instructorEmail}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, instructorEmail: e.target.value })
                    }
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                  />
                </div>
              </div>

              {/* Row 5: Schedule + Capacity + Start/End Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-medium text-zinc-700 mb-1">
                    Class Days &amp; Time Schedule
                  </label>
                  <input
                    placeholder="e.g. Tuesday & Friday (7:00 PM – 9:30 PM)"
                    value={batchForm.scheduleText}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, scheduleText: e.target.value })
                    }
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    Max Seat Capacity *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    required
                    placeholder="20"
                    value={batchForm.capacity}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, capacity: e.target.value })
                    }
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    Start Date
                  </label>
                  <input
                    placeholder="e.g. Tuesday, 05 Jan 2027"
                    value={batchForm.startDate}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, startDate: e.target.value })
                    }
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    End / Finish Date
                  </label>
                  <input
                    placeholder="e.g. End of May 2027"
                    value={batchForm.endDate}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, endDate: e.target.value })
                    }
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                  />
                </div>
              </div>

              {/* Row 6: Zoom/Meet Link + WhatsApp Group Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    Live Class Link (Zoom / Google Meet)
                  </label>
                  <input
                    placeholder="https://zoom.us/j/..."
                    value={batchForm.meetingLink}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, meetingLink: e.target.value })
                    }
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    WhatsApp / Discord Group Link
                  </label>
                  <input
                    placeholder="https://chat.whatsapp.com/..."
                    value={batchForm.whatsappGroupLink}
                    onChange={(e) =>
                      setBatchForm({
                        ...batchForm,
                        whatsappGroupLink: e.target.value,
                      })
                    }
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200/80">
                <button
                  type="button"
                  onClick={() => setBatchModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-zinc-300 bg-white text-zinc-700 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-full bg-[#111111] hover:bg-zinc-800 text-white font-medium cursor-pointer disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingBatchId ? "Update Batch" : "Create Batch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BATCH COHORT STUDENT ROSTER & DETAILS MODAL */}
      {viewingBatch && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-5"
          onClick={() => setViewingBatch(null)}
        >
          <div
            className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-2xl max-h-[90vh] shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-zinc-900 text-white text-[10px] font-mono font-bold">
                    {viewingBatch.batchCode || "BATCH"}
                  </span>
                  <h3 className="text-sm sm:text-base font-semibold text-zinc-900">
                    {viewingBatch.name}
                  </h3>
                </div>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  {viewingBatch.courseName || "Language Program"}{" "}
                  {viewingBatch.courseId ? `(${viewingBatch.courseId})` : ""} ·{" "}
                  {viewingBatch.scheduleText || "Schedule TBD"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingBatch(null)}
                className="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const cohortStudents = getBatchStudents(viewingBatch);
              const assignableStudents = getAssignableStudentsForBatch(viewingBatch);
              const approvedCount = cohortStudents.filter(
                (s) => Boolean(s.isApproved) || s.status === true
              ).length;
              const capacity = Math.max(1, Number(viewingBatch.capacity) || 20);
              const remaining = Math.max(0, capacity - approvedCount);

              return (
                <div className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
                  {/* Cohort Summary Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-[#f8f8f7] p-3.5 rounded-xl border border-zinc-200/80">
                    <div>
                      <span className="text-[10px] text-zinc-400 block">Instructor</span>
                      <span className="font-semibold text-zinc-900">
                        {viewingBatch.instructorName || "TBA"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-400 block">Approved / Capacity</span>
                      <span className="font-semibold text-zinc-900">
                        {approvedCount} / {capacity} ({remaining} Left)
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-400 block">Start Date</span>
                      <span className="font-semibold text-zinc-900">
                        {viewingBatch.startDate || "TBD"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-400 block">Status</span>
                      <span className="font-semibold text-emerald-700">
                        {viewingBatch.status || "Enrolling"}
                      </span>
                    </div>
                  </div>

                  {/* Admin Quick-Add Existing Enrolled Course Students into this Batch */}
                  <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200/80 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-zinc-900">
                        Assign Enrolled Course Students to {viewingBatch.batchCode} ({assignableStudents.length} available)
                      </span>
                    </div>
                    {assignableStudents.length === 0 ? (
                      <p className="text-[11px] text-zinc-500">
                        All students enrolled in {viewingBatch.courseId || viewingBatch.courseName} are already assigned to this batch (or no unassigned students found).
                      </p>
                    ) : (
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <div className="relative flex-1">
                          <select
                            value={batchStudentAddId}
                            onChange={(e) => setBatchStudentAddId(e.target.value)}
                            className="appearance-none w-full h-9 pl-3 pr-8 border border-zinc-200 rounded-lg bg-white text-zinc-900 font-medium outline-none cursor-pointer"
                          >
                            <option value="">
                              -- Select a student enrolled in {viewingBatch.courseId} to add to {viewingBatch.batchCode} --
                            </option>
                            {assignableStudents.map((st) => (
                              <option key={st._id} value={st._id}>
                                {st.fullName || st.name} ({st.email})
                                {st.batchCode ? ` [Currently in ${st.batchCode}]` : " [Unassigned]"}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                        </div>
                        <button
                          type="button"
                          disabled={!batchStudentAddId}
                          onClick={async () => {
                            const st = students.find(
                              (item) => item._id === batchStudentAddId
                            );
                            if (st) {
                              await assignStudentToBatch(st, viewingBatch);
                              setBatchStudentAddId("");
                            }
                          }}
                          className="h-9 px-4 rounded-lg bg-[#111111] hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400 text-white font-semibold cursor-pointer shrink-0"
                        >
                          + Add to {viewingBatch.batchCode}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Quick Cohort Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-zinc-900">
                      Assigned Students in {viewingBatch.batchCode} ({cohortStudents.length})
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {cohortStudents.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const target = viewingBatch;
                            setViewingBatch(null);
                            const recs = cohortStudents
                              .filter((s) => s.email)
                              .map((s) => ({
                                email: s.email,
                                name: s.fullName || s.name || "Student",
                              }));
                            openEmailForRecipients(
                              recs,
                              `Batch Announcement — ${target.name}`,
                              `Dear Student,\n\nAnnouncement for ${target.name}.\n\nWarm regards,\nKaishi Language Academy`
                            );
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#0090ff] text-white text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Mail className="w-3 h-3" />
                          <span>Email Cohort ({cohortStudents.length})</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={remaining === 0}
                        onClick={() => {
                          const targetBatch = viewingBatch;
                          const cid = targetBatch.courseId || courses[0]?.courseId;
                          setViewingBatch(null);
                          openNewStudentEnrollModal(cid, targetBatch);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#111111] disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <UserPlus className="w-3 h-3" />
                        <span>+ Register New Student</span>
                      </button>
                    </div>
                  </div>

                  {/* Student Roster List */}
                  {cohortStudents.length === 0 ? (
                    <div className="p-8 bg-[#f8f8f7] border border-zinc-200/80 rounded-xl text-center text-zinc-400">
                      No students assigned to {viewingBatch.batchCode} yet. Use the dropdown above to assign enrolled course students to this batch.
                    </div>
                  ) : (
                    <div className="divide-y divide-zinc-200/70 border border-zinc-200/80 rounded-xl overflow-hidden">
                      {cohortStudents.map((s) => {
                        const isApp = Boolean(s.isApproved) || s.status === true;
                        return (
                          <div
                            key={s._id}
                            className="p-3 bg-white flex items-center justify-between gap-3 hover:bg-[#f8f8f7]/60"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-7 h-7 rounded-full bg-zinc-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                {(s.fullName || s.name || "S").charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-zinc-900 truncate">
                                  {s.fullName || s.name}{" "}
                                  <span className="font-mono text-[10px] text-zinc-400 font-normal">
                                    ({s.klaStudentId || "KLA"})
                                  </span>
                                </div>
                                <div className="text-[11px] text-zinc-500 truncate">
                                  {s.email} · {s.contactNumber || "-"}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleApproveStudent(s)}
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border cursor-pointer ${
                                  isApp
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : "bg-amber-50 text-amber-800 border-amber-200"
                                }`}
                              >
                                {isApp ? "Approved" : "Pending"}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setViewingBatch(null);
                                  setViewingStudent(s);
                                }}
                                className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-full cursor-pointer"
                                title="View Student Profile"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => assignStudentToBatch(s, null)}
                                className="p-1.5 text-zinc-400 hover:text-rose-600 rounded-full cursor-pointer"
                                title="Remove student from this batch"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="px-5 py-3.5 bg-[#f8f8f7] border-t border-zinc-200/80 flex items-center justify-end gap-2 shrink-0 text-xs">
              <button
                type="button"
                onClick={() => {
                  const target = viewingBatch;
                  setViewingBatch(null);
                  openEditBatchModal(target);
                }}
                className="px-3.5 py-1.5 rounded-full border border-zinc-300 bg-white text-zinc-800 font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit Batch</span>
              </button>
              <button
                type="button"
                onClick={() => setViewingBatch(null)}
                className="px-4 py-1.5 rounded-full bg-[#111111] text-white font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL CLASS SCHEDULER MODAL WITH GOOGLE CALENDAR + GOOGLE MEET + STUDENT EMAIL SELECTOR */}
      {scheduleModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-5"
          onClick={() => !saving && setScheduleModalOpen(false)}
        >
          <div
            className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-4xl max-h-[92vh] shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between shrink-0">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm sm:text-base font-semibold text-zinc-900">
                    {editingScheduleId
                      ? "Edit Class Schedule & Google Calendar Event"
                      : "Schedule Live Class — Google Calendar & Meet Auto-Sync"}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      googleCalendarConfigured
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    {googleCalendarConfigured
                      ? "Google Calendar API Connected"
                      : "Email + Calendar Link Mode"}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Select course &amp; batch, choose date and time, pick student emails, and automatically create the Google Calendar event with a live Google Meet link.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !saving && setScheduleModalOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={saveSchedule}
              className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12"
            >
              {/* LEFT COLUMN: CLASS DETAILS, COURSE/BATCH, DATE & TIME, GOOGLE MEET */}
              <div className="lg:col-span-7 p-5 sm:p-6 space-y-4 text-xs border-b lg:border-b-0 lg:border-r border-zinc-200/80">
                {/* 1. Course & Batch Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">
                      Select Course *
                    </label>
                    <div className="relative">
                      <select
                        value={scheduleForm.courseId}
                        onChange={(e) => {
                          const cid = e.target.value;
                          const foundCourse = courses.find(
                            (c) => (c.courseId || c.id) === cid
                          );
                          const matchingBatch = batches.find(
                            (b) => b.courseId === cid
                          );
                          const bName =
                            matchingBatch?.name ||
                            (foundCourse ? `${foundCourse.title} — Cohort 01` : "");
                          const courseStudents = getStudentsForCourseOrBatch(
                            cid,
                            bName,
                            false,
                            matchingBatch?.batchCode || ""
                          );
                          const autoEmails = Array.from(
                            new Set(
                              courseStudents
                                .map((s) => String(s.email || "").trim().toLowerCase())
                                .filter((em) => em.includes("@"))
                            )
                          );
                          setScheduleForm({
                            ...scheduleForm,
                            courseId: cid,
                            courseName: foundCourse?.title || "",
                            country: foundCourse?.country || "Japan",
                            batchId: matchingBatch?._id || "",
                            batchCode: matchingBatch?.batchCode || "",
                            batchName: bName,
                            instructorName:
                              matchingBatch?.instructorName ||
                              scheduleForm.instructorName ||
                              "KLA Language Faculty",
                            instructorEmail:
                              matchingBatch?.instructorEmail ||
                              scheduleForm.instructorEmail,
                            title: foundCourse
                              ? `${foundCourse.title} — Live Class Session`
                              : scheduleForm.title,
                            attendeeEmails: autoEmails,
                          });
                        }}
                        className="appearance-none w-full h-9 pl-3 pr-8 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none cursor-pointer font-medium"
                      >
                        <option value="">All / General Course</option>
                        {courses.map((c) => {
                          const cid = c.courseId || c.id;
                          return (
                            <option key={c._id || cid} value={cid}>
                              {cid} — {c.title} ({c.country || "Japan"})
                            </option>
                          );
                        })}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">
                      Select Batch / Cohort
                    </label>
                    <div className="relative">
                      <select
                        value={scheduleForm.batchName}
                        onChange={(e) => {
                          const bName = e.target.value;
                          const foundBatch = batches.find((b) => b.name === bName);
                          if (foundBatch) {
                            const batchStudents = getStudentsForCourseOrBatch(
                              foundBatch.courseId || scheduleForm.courseId,
                              foundBatch.name,
                              false,
                              foundBatch.batchCode || ""
                            );
                            const autoEmails = Array.from(
                              new Set(
                                batchStudents
                                  .map((s) => String(s.email || "").trim().toLowerCase())
                                  .filter((em) => em.includes("@"))
                              )
                            );
                            setScheduleForm({
                              ...scheduleForm,
                              batchId: foundBatch._id || "",
                              batchCode: foundBatch.batchCode || "",
                              batchName: foundBatch.name,
                              courseId: foundBatch.courseId || scheduleForm.courseId,
                              courseName:
                                foundBatch.courseName || scheduleForm.courseName,
                              country: foundBatch.country || scheduleForm.country,
                              instructorName:
                                foundBatch.instructorName ||
                                scheduleForm.instructorName,
                              instructorEmail:
                                foundBatch.instructorEmail ||
                                scheduleForm.instructorEmail,
                              meetingLink:
                                foundBatch.meetingLink || scheduleForm.meetingLink,
                              attendeeEmails: autoEmails,
                            });
                          } else {
                            setScheduleForm({ ...scheduleForm, batchName: bName });
                          }
                        }}
                        className="appearance-none w-full h-9 pl-3 pr-8 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none cursor-pointer font-medium"
                      >
                        <option value="">Custom / General Batch</option>
                        {batches.map((b) => (
                          <option key={b._id} value={b.name}>
                            {b.batchCode ? `${b.batchCode} — ` : ""}
                            {b.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* 2. Session Title */}
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    Class Session Title / Topic *
                  </label>
                  <input
                    required
                    placeholder="e.g. Japanese N5 Regular — Lesson 04 (Grammar & Kanji)"
                    value={scheduleForm.title}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, title: e.target.value })
                    }
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-medium"
                  />
                </div>

                {/* 3. Date, Start Time, End Time */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">
                      Class Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={scheduleForm.classDate}
                      onChange={(e) =>
                        setScheduleForm({ ...scheduleForm, classDate: e.target.value })
                      }
                      className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">
                      Start Time (SL Time) *
                    </label>
                    <input
                      type="time"
                      required
                      value={scheduleForm.startTime}
                      onChange={(e) =>
                        setScheduleForm({ ...scheduleForm, startTime: e.target.value })
                      }
                      className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">
                      End Time (SL Time) *
                    </label>
                    <input
                      type="time"
                      required
                      value={scheduleForm.endTime}
                      onChange={(e) =>
                        setScheduleForm({ ...scheduleForm, endTime: e.target.value })
                      }
                      className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-medium"
                    />
                  </div>
                </div>

                {/* 4. Instructor Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">
                      Instructor / Sensei Name
                    </label>
                    <input
                      placeholder="e.g. Sensei Tanaka / KLA Faculty"
                      value={scheduleForm.instructorName}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          instructorName: e.target.value,
                        })
                      }
                      className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">
                      Instructor Email (Auto-invited)
                    </label>
                    <input
                      type="email"
                      placeholder="sensei@kaishilanguageacademy.com"
                      value={scheduleForm.instructorEmail}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          instructorEmail: e.target.value,
                        })
                      }
                      className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                    />
                  </div>
                </div>

                {/* 5. Mode, Status & Custom Meeting Link */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">
                      Delivery Mode
                    </label>
                    <select
                      value={scheduleForm.mode}
                      onChange={(e) =>
                        setScheduleForm({ ...scheduleForm, mode: e.target.value })
                      }
                      className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                    >
                      <option value="Online">Online Live Stream</option>
                      <option value="Physical">Physical Classroom</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">
                      Session Status
                    </label>
                    <select
                      value={scheduleForm.status}
                      onChange={(e) =>
                        setScheduleForm({ ...scheduleForm, status: e.target.value })
                      }
                      className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    Meeting Link (Leave blank to Auto-Generate Google Meet Link)
                  </label>
                  <input
                    placeholder="Auto-generated by Google Calendar Meet (or paste custom Zoom/Meet URL)"
                    value={scheduleForm.meetingLink}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, meetingLink: e.target.value })
                    }
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-zinc-700 mb-1">
                    Session Notes / Homework / Instructions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Add lesson topics, preparation notes, or material links..."
                    value={scheduleForm.notes}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, notes: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none resize-none"
                  />
                </div>

                {/* 6. Google Calendar & Email Automation Toggles */}
                <div className="p-3.5 rounded-xl bg-[#f8f8f7] border border-zinc-200/80 space-y-2.5">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={scheduleForm.syncToGoogleCalendar}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          syncToGoogleCalendar: e.target.checked,
                        })
                      }
                      className="mt-0.5 rounded border-zinc-300"
                    />
                    <div>
                      <div className="font-semibold text-zinc-900">
                        Auto-Sync to Google Calendar &amp; Generate Google Meet Link
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        Automatically creates the event on kaishilanguageacademy@gmail.com Google Calendar, attaches a Google Meet room, and invites selected students.
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 cursor-pointer pt-2 border-t border-zinc-200/70">
                    <input
                      type="checkbox"
                      checked={scheduleForm.sendEmailNotifications}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          sendEmailNotifications: e.target.checked,
                        })
                      }
                      className="mt-0.5 rounded border-zinc-300"
                    />
                    <div>
                      <div className="font-semibold text-zinc-900">
                        Send Official KLA Class Schedule &amp; Meeting Link Email ({scheduleForm.attendeeEmails.length} Students)
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        Sends an immediate email from kaishilanguageacademy@gmail.com with the date, time, and direct Join Meeting button.
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* RIGHT COLUMN: STUDENT EMAILS SELECTOR */}
              <div className="lg:col-span-5 p-5 sm:p-6 bg-[#f8f8f7]/60 flex flex-col justify-between gap-4 text-xs">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-900">
                        Invited Student Emails ({scheduleForm.attendeeEmails.length})
                      </div>
                      <p className="text-[11px] text-zinc-500">
                        Select students from this course/batch or add custom emails.
                      </p>
                    </div>
                  </div>

                  {/* Filter Mode Tabs: Course Students / Approved Only / All Academy Students */}
                  <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-lg border border-zinc-200/80 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setScheduleStudentFilterMode("COURSE")}
                      className={`py-1.5 px-2 rounded-md font-medium cursor-pointer transition-all ${
                        scheduleStudentFilterMode === "COURSE"
                          ? "bg-[#111111] text-white"
                          : "text-zinc-600 hover:text-zinc-900"
                      }`}
                    >
                      This Course
                    </button>
                    <button
                      type="button"
                      onClick={() => setScheduleStudentFilterMode("APPROVED")}
                      className={`py-1.5 px-2 rounded-md font-medium cursor-pointer transition-all ${
                        scheduleStudentFilterMode === "APPROVED"
                          ? "bg-[#111111] text-white"
                          : "text-zinc-600 hover:text-zinc-900"
                      }`}
                    >
                      Approved Only
                    </button>
                    <button
                      type="button"
                      onClick={() => setScheduleStudentFilterMode("ALL")}
                      className={`py-1.5 px-2 rounded-md font-medium cursor-pointer transition-all ${
                        scheduleStudentFilterMode === "ALL"
                          ? "bg-[#111111] text-white"
                          : "text-zinc-600 hover:text-zinc-900"
                      }`}
                    >
                      All Students ({students.length})
                    </button>
                  </div>

                  {(() => {
                    const candidateStudents =
                      scheduleStudentFilterMode === "ALL"
                        ? students.filter((s) => Boolean(s.email))
                        : scheduleStudentFilterMode === "APPROVED"
                        ? getStudentsForCourseOrBatch(
                            scheduleForm.courseId,
                            scheduleForm.batchName,
                            true,
                            scheduleForm.batchCode
                          )
                        : getStudentsForCourseOrBatch(
                            scheduleForm.courseId,
                            scheduleForm.batchName,
                            false,
                            scheduleForm.batchCode
                          );

                    const candidateEmails = Array.from(
                      new Set(
                        candidateStudents
                          .map((s) => String(s.email || "").trim().toLowerCase())
                          .filter((e) => e.includes("@"))
                      )
                    );

                    const allSelected =
                      candidateEmails.length > 0 &&
                      candidateEmails.every((em) =>
                        scheduleForm.attendeeEmails.includes(em)
                      );

                    return (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] text-zinc-500">
                            Showing {candidateStudents.length} student(s)
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (allSelected) {
                                  setScheduleForm({
                                    ...scheduleForm,
                                    attendeeEmails: scheduleForm.attendeeEmails.filter(
                                      (em) => !candidateEmails.includes(em)
                                    ),
                                  });
                                } else {
                                  setScheduleForm({
                                    ...scheduleForm,
                                    attendeeEmails: Array.from(
                                      new Set([
                                        ...scheduleForm.attendeeEmails,
                                        ...candidateEmails,
                                      ])
                                    ),
                                  });
                                }
                              }}
                              className="text-[11px] font-semibold text-[#0090ff] hover:underline cursor-pointer"
                            >
                              {allSelected ? "Deselect Visible" : "Select All Visible"}
                            </button>
                            {scheduleForm.attendeeEmails.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setScheduleForm({
                                    ...scheduleForm,
                                    attendeeEmails: [],
                                  })
                                }
                                className="text-[11px] font-medium text-rose-600 hover:underline cursor-pointer"
                              >
                                Clear All
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Student Checkboxes List */}
                        <div className="bg-white border border-zinc-200/90 rounded-xl max-h-60 overflow-y-auto divide-y divide-zinc-100">
                          {candidateStudents.length === 0 ? (
                            <div className="p-6 text-center text-zinc-400 text-[11px]">
                              No students found for this filter. Switch to &ldquo;All Students&rdquo; or add an email manually below.
                            </div>
                          ) : (
                            candidateStudents.map((st) => {
                              const email = String(st.email || "")
                                .trim()
                                .toLowerCase();
                              const isChecked =
                                scheduleForm.attendeeEmails.includes(email);
                              const isApp =
                                Boolean(st.isApproved) || st.status === true;

                              return (
                                <label
                                  key={st._id || email}
                                  className="p-2.5 flex items-center justify-between gap-2 hover:bg-[#f8f8f7] cursor-pointer"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setScheduleForm({
                                            ...scheduleForm,
                                            attendeeEmails: Array.from(
                                              new Set([
                                                ...scheduleForm.attendeeEmails,
                                                email,
                                              ])
                                            ),
                                          });
                                        } else {
                                          setScheduleForm({
                                            ...scheduleForm,
                                            attendeeEmails:
                                              scheduleForm.attendeeEmails.filter(
                                                (item) => item !== email
                                              ),
                                          });
                                        }
                                      }}
                                      className="rounded border-zinc-300"
                                    />
                                    <div className="min-w-0">
                                      <div className="font-semibold text-zinc-900 truncate">
                                        {st.fullName || st.name || "Student"}{" "}
                                        <span className="text-[10px] font-mono text-zinc-400 font-normal">
                                          ({st.courseId || "KLA"})
                                        </span>
                                      </div>
                                      <div className="text-[11px] text-zinc-500 truncate">
                                        {email}
                                      </div>
                                    </div>
                                  </div>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[9px] font-semibold shrink-0 ${
                                      isApp
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : "bg-amber-50 text-amber-800 border border-amber-200"
                                    }`}
                                  >
                                    {isApp ? "Approved" : "Pending"}
                                  </span>
                                </label>
                              );
                            })
                          )}
                        </div>
                      </>
                    );
                  })()}

                  {/* Add Manual Extra Guest Email */}
                  <div className="space-y-1.5 pt-1">
                    <label className="block font-medium text-zinc-700">
                      Add Extra Student / Guest Email Manually
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="email"
                        placeholder="student@gmail.com"
                        value={extraEmailInput}
                        onChange={(e) => setExtraEmailInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            const clean = extraEmailInput.trim().toLowerCase();
                            if (clean && clean.includes("@")) {
                              setScheduleForm({
                                ...scheduleForm,
                                attendeeEmails: Array.from(
                                  new Set([...scheduleForm.attendeeEmails, clean])
                                ),
                              });
                              setExtraEmailInput("");
                            }
                          }
                        }}
                        className="flex-1 h-9 px-3 border border-zinc-200 rounded-lg bg-white focus:border-zinc-900 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const clean = extraEmailInput.trim().toLowerCase();
                          if (clean && clean.includes("@")) {
                            setScheduleForm({
                              ...scheduleForm,
                              attendeeEmails: Array.from(
                                new Set([...scheduleForm.attendeeEmails, clean])
                              ),
                            });
                            setExtraEmailInput("");
                          }
                        }}
                        className="h-9 px-3 rounded-lg bg-[#111111] text-white font-medium cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Selected Emails Pills */}
                  {scheduleForm.attendeeEmails.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pt-1">
                      {scheduleForm.attendeeEmails.map((email) => (
                        <span
                          key={email}
                          className="px-2 py-0.5 rounded-full bg-white border border-zinc-200 text-[10px] font-medium text-zinc-700 inline-flex items-center gap-1"
                        >
                          <span className="truncate max-w-[160px]">{email}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setScheduleForm({
                                ...scheduleForm,
                                attendeeEmails:
                                  scheduleForm.attendeeEmails.filter(
                                    (item) => item !== email
                                  ),
                              })
                            }
                            className="text-zinc-400 hover:text-rose-600 cursor-pointer"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer Submit Buttons */}
                <div className="pt-3 border-t border-zinc-200/80 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setScheduleModalOpen(false)}
                    className="px-4 py-2 rounded-full border border-zinc-300 bg-white text-zinc-700 font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-full bg-[#111111] hover:bg-zinc-800 text-white font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>
                      {saving
                        ? "Scheduling & Syncing..."
                        : editingScheduleId
                        ? "Update Schedule & Sync"
                        : "Save & Send Calendar Invite"}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EMAIL MODAL */}
      {emailModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setEmailModalOpen(false)}>
          <div className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900">Send Academy Email</h3>
                <p className="text-[11px] text-zinc-500">
                  From kaishilanguageacademy@gmail.com · {emailRecipients.length} recipient(s)
                </p>
              </div>
              <button type="button" onClick={() => setEmailModalOpen(false)} className="p-1 text-zinc-400 hover:text-zinc-900 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={sendAcademyBroadcast} className="p-5 space-y-3 text-xs">
              <input required placeholder="Email Subject" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-[#f8f8f7]" />
              <textarea required rows={5} placeholder="Write your message..." value={emailMessage} onChange={(e) => setEmailMessage(e.target.value)} className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-[#f8f8f7] resize-none" />
              <div className="flex justify-end gap-2 pt-2 border-t border-zinc-200/80">
                <button type="button" onClick={() => setEmailModalOpen(false)} className="px-4 py-1.5 rounded-full border border-zinc-200 cursor-pointer">Cancel</button>
                <button type="submit" disabled={saving} className="px-4 py-1.5 rounded-full bg-[#0090ff] text-white font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>{saving ? "Sending..." : "Send Email"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
