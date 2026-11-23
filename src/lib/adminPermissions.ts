export interface AdminFeatureDef {
  id: string;
  label: string;
  group: string;
}

export const ADMIN_FEATURES: AdminFeatureDef[] = [
  { id: "analytics", label: "Activity & Analytics", group: "Overview" },
  { id: "system-guide", label: "System Guide", group: "Overview" },
  { id: "ongoing-projects", label: "Ongoing Projects", group: "Operations" },
  { id: "task-status", label: "Studio WIP & Tasks", group: "Operations" },
  { id: "employees", label: "Team Directory", group: "Operations" },
  { id: "generated-reports", label: "Operations Reports", group: "Operations" },
  { id: "calendar", label: "Time & Attendance", group: "HR & Time" },
  { id: "leave-requests", label: "Leave Requests", group: "HR & Time" },
  { id: "shift-reminders", label: "Shift Reminders", group: "HR & Time" },
  { id: "vacancies", label: "Job Vacancies", group: "Recruitment" },
  { id: "applications", label: "Applications", group: "Recruitment" },
  { id: "contacts", label: "Client Inquiries", group: "Recruitment" },
  { id: "projects", label: "Projects Showcase", group: "Content" },
  { id: "ui-designs", label: "UI Design Library", group: "Content" },
  { id: "blogs", label: "Blogs & Articles", group: "Content" },
  { id: "admins", label: "Admin Users", group: "Security" },
  { id: "login-history", label: "Login History", group: "Security" },
];

export const ALL_FEATURE_IDS = ADMIN_FEATURES.map((f) => f.id);

export const ROLE_DEFAULT_FEATURES: Record<string, string[]> = {
  "Super Admin": ALL_FEATURE_IDS,
  Admin: [
    "analytics",
    "system-guide",
    "ongoing-projects",
    "task-status",
    "employees",
    "generated-reports",
    "calendar",
    "leave-requests",
    "shift-reminders",
    "vacancies",
    "applications",
    "contacts",
    "projects",
    "ui-designs",
    "blogs",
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

export function getEffectiveAllowedFeatures(
  role?: string,
  allowedFeatures?: string[] | null
): string[] {
  if (Array.isArray(allowedFeatures) && allowedFeatures.length > 0) {
    return allowedFeatures.includes("system-guide")
      ? allowedFeatures
      : [...allowedFeatures, "system-guide"];
  }
  if (role && ROLE_DEFAULT_FEATURES[role]) {
    return ROLE_DEFAULT_FEATURES[role];
  }
  return ALL_FEATURE_IDS;
}

