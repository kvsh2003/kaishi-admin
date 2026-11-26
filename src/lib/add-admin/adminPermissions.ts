export type AdminDashboardId = "innovations" | "academy" | "admins";

export interface AdminDashboardDef {
  id: AdminDashboardId;
  label: string;
  description: string;
  route: string;
}

export interface AdminFeatureDef {
  id: string;
  label: string;
  group: string;
  dashboard: AdminDashboardId;
  pageId: string;
}

export const ADMIN_DASHBOARDS: AdminDashboardDef[] = [
  {
    id: "innovations",
    label: "Kaishi Innovations",
    description: "Ongoing projects, team directory, attendance, leave requests, hiring & portfolio CMS",
    route: "/dashboard",
  },
  {
    id: "academy",
    label: "Kaishi Language Academy",
    description: "Courses, student directory, batch cohorts, class schedules & Google Meet sync",
    route: "/language-academy",
  },
  {
    id: "admins",
    label: "Add Admin & Access Control",
    description: "Register portal administrators, assign roles & manage workspace permissions",
    route: "/systems?view=admins",
  },
];

export const ALL_DASHBOARD_IDS: AdminDashboardId[] = ADMIN_DASHBOARDS.map((d) => d.id);

export const ADMIN_FEATURES: AdminFeatureDef[] = [
  // 1. Kaishi Innovations Dashboard Features
  { id: "analytics", pageId: "analytics", label: "Activity & Analytics", group: "Overview", dashboard: "innovations" },
  { id: "system-guide", pageId: "system-guide", label: "System Guide", group: "Overview", dashboard: "innovations" },
  { id: "ongoing-projects", pageId: "ongoing-projects", label: "Ongoing Projects", group: "Operations", dashboard: "innovations" },
  { id: "task-status", pageId: "task-status", label: "Studio WIP & Tasks", group: "Operations", dashboard: "innovations" },
  { id: "employees", pageId: "employees", label: "Team Directory", group: "Operations", dashboard: "innovations" },
  { id: "generated-reports", pageId: "generated-reports", label: "Operations Reports", group: "Operations", dashboard: "innovations" },
  { id: "calendar", pageId: "calendar", label: "Time & Attendance", group: "HR & Time", dashboard: "innovations" },
  { id: "leave-requests", pageId: "leave-requests", label: "Leave Requests", group: "HR & Time", dashboard: "innovations" },
  { id: "shift-reminders", pageId: "shift-reminders", label: "Shift Reminders", group: "HR & Time", dashboard: "innovations" },
  { id: "vacancies", pageId: "vacancies", label: "Job Vacancies", group: "Recruitment", dashboard: "innovations" },
  { id: "applications", pageId: "applications", label: "Applications", group: "Recruitment", dashboard: "innovations" },
  { id: "contacts", pageId: "contacts", label: "Client Inquiries", group: "Recruitment", dashboard: "innovations" },
  { id: "projects", pageId: "projects", label: "Projects Showcase", group: "Content", dashboard: "innovations" },
  { id: "ui-designs", pageId: "ui-designs", label: "UI Design Library", group: "Content", dashboard: "innovations" },
  { id: "blogs", pageId: "blogs", label: "Blogs & Articles", group: "Content", dashboard: "innovations" },
  { id: "login-history", pageId: "login-history", label: "Login History", group: "Security", dashboard: "innovations" },

  // 2. Kaishi Language Academy Dashboard Features
  { id: "academy:overview", pageId: "overview", label: "Academy Overview", group: "Language Academy", dashboard: "academy" },
  { id: "academy:courses", pageId: "courses", label: "Courses & Curriculum", group: "Language Academy", dashboard: "academy" },
  { id: "academy:students", pageId: "students", label: "Students Directory", group: "Language Academy", dashboard: "academy" },
  { id: "academy:batches", pageId: "batches", label: "Batches & Cohorts", group: "Language Academy", dashboard: "academy" },
  { id: "academy:schedule", pageId: "schedule", label: "Class Schedule & Google Meet", group: "Language Academy", dashboard: "academy" },

  // 3. Add Admin & Access Control Hub
  { id: "admins", pageId: "admins", label: "Add Admin & Manage Permissions", group: "Access Control", dashboard: "admins" },
];

export const INNOVATIONS_FEATURE_IDS = ADMIN_FEATURES.filter((f) => f.dashboard === "innovations").map((f) => f.id);
export const ACADEMY_FEATURE_IDS = ADMIN_FEATURES.filter((f) => f.dashboard === "academy").map((f) => f.id);
export const ADMINS_FEATURE_IDS = ADMIN_FEATURES.filter((f) => f.dashboard === "admins").map((f) => f.id);

export const ALL_FEATURE_IDS = ADMIN_FEATURES.map((f) => f.id);

export const ROLE_DEFAULT_DASHBOARDS: Record<string, AdminDashboardId[]> = {
  "Super Admin": ["innovations", "academy", "admins"],
  Admin: ["innovations", "academy"],
  "HR Manager": ["innovations"],
};

export const ROLE_DEFAULT_FEATURES: Record<string, string[]> = {
  "Super Admin": ALL_FEATURE_IDS,
  Admin: [
    ...INNOVATIONS_FEATURE_IDS.filter((id) => id !== "login-history"),
    ...ACADEMY_FEATURE_IDS,
  ],
  "HR Manager": [
    "analytics",
    "system-guide",
    "employees",
    "generated-reports",
    "calendar",
    "leave-requests",
    "shift-reminders",
    "vacancies",
    "applications",
    "contacts",
  ],
};

/**
 * Normalizes legacy feature arrays (e.g., "language-academy" shorthand or missing academy:* items)
 * into explicit feature IDs.
 */
export function normalizeAllowedFeatures(
  role?: string,
  allowedFeatures?: string[] | null,
  allowedDashboards?: string[] | null
): string[] {
  if (!Array.isArray(allowedFeatures) || allowedFeatures.length === 0) {
    return ROLE_DEFAULT_FEATURES[role || "Admin"] || ALL_FEATURE_IDS;
  }

  const set = new Set<string>();
  for (const raw of allowedFeatures) {
    if (typeof raw !== "string") continue;
    if (raw === "language-academy") {
      ACADEMY_FEATURE_IDS.forEach((id) => set.add(id));
    } else if (ALL_FEATURE_IDS.includes(raw)) {
      set.add(raw);
    }
  }

  // If legacy user had no academy:* features explicitly saved yet, but has "academy" in allowedDashboards
  // or is Super Admin / Admin with legacy feature list (before academy:* was introduced), backfill academy features
  const hasAnyAcademyFeature = ACADEMY_FEATURE_IDS.some((id) => set.has(id));
  const explicitlyHasAcademyDashboard =
    Array.isArray(allowedDashboards) && allowedDashboards.includes("academy");
  const isLegacyWithoutDashboards =
    !Array.isArray(allowedDashboards) || allowedDashboards.length === 0;

  if (!hasAnyAcademyFeature) {
    if (
      explicitlyHasAcademyDashboard ||
      (isLegacyWithoutDashboards && (role === "Super Admin" || role === "Admin"))
    ) {
      ACADEMY_FEATURE_IDS.forEach((id) => set.add(id));
    }
  }

  if (
    Array.isArray(allowedDashboards) &&
    allowedDashboards.includes("admins") &&
    !set.has("admins")
  ) {
    set.add("admins");
  }

  return Array.from(set);
}

export function getEffectiveAllowedDashboards(
  role?: string,
  allowedDashboards?: string[] | null,
  allowedFeatures?: string[] | null
): AdminDashboardId[] {
  if (role === "Super Admin") {
    return ["innovations", "academy", "admins"];
  }

  const features = normalizeAllowedFeatures(role, allowedFeatures, allowedDashboards);
  const derived = new Set<AdminDashboardId>();

  if (Array.isArray(allowedDashboards) && allowedDashboards.length > 0) {
    for (const d of allowedDashboards) {
      if (d === "innovations" || d === "academy" || d === "admins") {
        derived.add(d);
      }
    }
  }

  // Also ensure any dashboard that has at least 1 enabled feature is included
  if (INNOVATIONS_FEATURE_IDS.some((id) => features.includes(id))) {
    derived.add("innovations");
  }
  if (ACADEMY_FEATURE_IDS.some((id) => features.includes(id))) {
    derived.add("academy");
  }
  if (features.includes("admins")) {
    derived.add("admins");
  }

  if (derived.size === 0) {
    return ROLE_DEFAULT_DASHBOARDS[role || "Admin"] || ["innovations"];
  }

  return Array.from(derived);
}

export function getEffectiveAllowedFeatures(
  role?: string,
  allowedFeatures?: string[] | null,
  allowedDashboards?: string[] | null
): string[] {
  if (role === "Super Admin") {
    return ALL_FEATURE_IDS;
  }

  const normalized = normalizeAllowedFeatures(role, allowedFeatures, allowedDashboards);
  const dashboards =
    Array.isArray(allowedDashboards) && allowedDashboards.length > 0
      ? allowedDashboards
      : null;

  // Filter out features belonging to dashboards that were explicitly unchecked
  const filtered = dashboards
    ? normalized.filter((fid) => {
        const def = ADMIN_FEATURES.find((f) => f.id === fid);
        return def ? dashboards.includes(def.dashboard) : true;
      })
    : normalized;

  // If user has access to Kaishi Innovations, always include system-guide for onboarding reference
  const hasInnovations =
    !dashboards || dashboards.includes("innovations") || INNOVATIONS_FEATURE_IDS.some((id) => filtered.includes(id));

  if (hasInnovations && !filtered.includes("system-guide")) {
    return [...filtered, "system-guide"];
  }

  return filtered;
}

export function getEffectiveAcademyTabs(
  role?: string,
  allowedFeatures?: string[] | null,
  allowedDashboards?: string[] | null
): string[] {
  const effective = getEffectiveAllowedFeatures(role, allowedFeatures, allowedDashboards);
  const tabs = ADMIN_FEATURES.filter(
    (f) => f.dashboard === "academy" && effective.includes(f.id)
  ).map((f) => f.pageId);
  return tabs;
}
