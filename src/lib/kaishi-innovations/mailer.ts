import nodemailer from "nodemailer";

let cachedTransporter: nodemailer.Transporter | null = null;

const getTransporter = () => {
  if (cachedTransporter) return cachedTransporter;

  const user = process.env.GMAIL_USER || "kaishiinnovations@gmail.com";
  const pass = (process.env.GMAIL_PASS || "sjzi mhiv wmok ubqg").replace(/\s+/g, "");

  cachedTransporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
    pool: true,
    maxConnections: 5,
    maxMessages: 100,
  });

  return cachedTransporter;
};

/**
 * Standard Unified Email Template Wrapper for Kaishi Innovations & Kaishi Admin
 */
function renderUnifiedEmailTemplate(options: {
  categoryTitle: string; // e.g., "TALENT ACQUISITION", "ONBOARDING CREDENTIALS", "PROJECT MANAGEMENT"
  heading: string;
  badgeLabel?: string;
  badgeBgColor?: string;
  recipientName: string;
  contentHtml: string;
  metaFooter?: string;
  hideFooterDoNotReply?: boolean;
}): string {
  const categoryTitle = options.categoryTitle || "OFFICIAL NOTIFICATION";
  const badgeBg = options.badgeBgColor || "#111111";
  const badgeLabel = options.badgeLabel || "";

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${options.heading}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
      <table border="0" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td align="center" style="padding: 36px 14px;">
            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 620px; background-color: #ffffff; border: 1px solid #e4e4e7; border-radius: 16px; overflow: hidden; box-shadow: 0 8px 24px -6px rgba(15, 23, 42, 0.08);">

              <!-- TOP ACCENT BAR -->
              <tr>
                <td style="height: 4px; background: linear-gradient(90deg, #111111 0%, #0ea5e9 55%, #10b981 100%); font-size: 0; line-height: 0;">&nbsp;</td>
              </tr>

              <!-- HEADER -->
              <tr>
                <td style="background-color: #ffffff; padding: 26px 34px 20px 34px; border-bottom: 1px solid #f1f5f9;">
                  <table border="0" cellpadding="0" cellspacing="0" width="100%">
                    <tr>
                      <td valign="middle">
                        <table border="0" cellpadding="0" cellspacing="0">
                          <tr>
                            <td valign="middle" style="padding-right: 12px;">
                              <div style="width: 34px; height: 34px; border-radius: 9px; background-color: #111111; color: #ffffff; font-weight: 800; font-size: 16px; line-height: 34px; text-align: center; letter-spacing: -0.5px;">
                                K
                              </div>
                            </td>
                            <td valign="middle">
                              <div style="color: #0f172a; font-weight: 700; font-size: 15px; letter-spacing: -0.2px; line-height: 1.2;">
                                Kaishi Innovations
                              </div>
                              <div style="color: #64748b; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1.2px; margin-top: 3px; font-weight: 600;">
                                ${categoryTitle}
                              </div>
                            </td>
                          </tr>
                        </table>
                      </td>
                      ${
                        badgeLabel
                          ? `<td align="right" valign="middle">
                              <span style="background-color: ${badgeBg}14; color: ${badgeBg}; border: 1px solid ${badgeBg}33; font-size: 10px; font-weight: 700; text-transform: uppercase; padding: 5px 12px; border-radius: 999px; letter-spacing: 0.7px; display: inline-block; white-space: nowrap;">
                                ${badgeLabel}
                              </span>
                            </td>`
                          : ""
                      }
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- BODY -->
              <tr>
                <td style="padding: 32px 34px 28px 34px;">
                  <h1 style="color: #0f172a; font-size: 21px; font-weight: 700; margin-top: 0; margin-bottom: 14px; line-height: 1.35; letter-spacing: -0.3px;">
                    ${options.heading}
                  </h1>

                  <p style="font-size: 14.5px; font-weight: 600; color: #1e293b; margin-top: 0; margin-bottom: 18px;">
                    Dear ${options.recipientName},
                  </p>

                  <div style="font-size: 14px; line-height: 1.75; color: #334155;">
                    ${options.contentHtml}
                  </div>
                </td>
              </tr>

              <!-- FOOTER -->
              <tr>
                <td style="background-color: #fafafa; padding: 20px 34px; border-top: 1px solid #f1f5f9; font-size: 11px; color: #64748b; text-align: center; line-height: 1.6;">
                  ${
                    options.hideFooterDoNotReply
                      ? ""
                      : `<div style="background-color: #f4f4f5; border: 1px solid #e4e4e7; border-radius: 999px; padding: 6px 14px; margin-bottom: 12px; color: #52525b; font-weight: 600; font-size: 10.5px; display: inline-block;">
                          Automated notification &bull; Please do not reply to this email
                        </div>`
                  }
                  <div style="font-weight: 700; color: #334155; font-size: 11px; letter-spacing: 0.4px; margin-bottom: 3px;">KAISHI INNOVATIONS INC. &bull; GLOBAL OPERATIONS</div>
                  <div style="color: #94a3b8; font-size: 10.5px;">${options.metaFooter || "Automated System Notification &bull; Confidential Work Document"}</div>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

// 1. Applicant Status Custom Email
interface CustomEmailOptions {
  toEmail: string;
  applicantName: string;
  jobTitle: string;
  subject: string;
  emailMessage: string;
  status: string;
}

export async function sendCustomApplicantEmail(options: CustomEmailOptions) {
  const hrEmail = process.env.GMAIL_USER || "kaishiinnovations@gmail.com";

  let badgeBg = "#090d16";
  if (options.status === "Shortlisted") badgeBg = "#059669";
  else if (options.status === "Rejected") badgeBg = "#e11d48";
  else if (options.status === "Reviewed") badgeBg = "#2563eb";

  let cleanMessage = (options.emailMessage || "").trim();
  // Strip leading "Dear [Name]," salutation to avoid duplication with template header
  cleanMessage = cleanMessage.replace(/^Dear\s+[^,\n]+[,:\s\n]*/i, "").trim();

  const contentHtml = `
    <div style="margin-bottom: 24px; white-space: pre-line;">${cleanMessage}</div>
    
    <table border="0" cellpadding="12" cellspacing="0" width="100%" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 13px; color: #334155;">
      <tr>
        <td width="35%"><strong>Target Position:</strong></td>
        <td><strong>${options.jobTitle}</strong></td>
      </tr>
      <tr>
        <td><strong>Applicant Name:</strong></td>
        <td>${options.applicantName}</td>
      </tr>
      <tr>
        <td><strong>Current Status:</strong></td>
        <td><strong style="color: ${badgeBg};">${options.status}</strong></td>
      </tr>
    </table>
  `;

  const html = renderUnifiedEmailTemplate({
    categoryTitle: "TALENT ACQUISITION",
    heading: `Application Update: ${options.jobTitle}`,
    badgeLabel: options.status,
    badgeBgColor: badgeBg,
    recipientName: options.applicantName,
    contentHtml,
  });

  const mailOptions = {
    from: `"Kaishi Innovations HR" <${hrEmail}>`,
    to: options.toEmail,
    subject: options.subject,
    html,
  };

  const transporter = getTransporter();
  await transporter.sendMail(mailOptions);
}

// 2. Employee Credentials & Welcome Email
interface EmployeeCredentialsEmailOptions {
  toEmail: string;
  name: string;
  rawPassword?: string;
  position: string;
  role?: string;
  category?: string;
  employmentType?: string;
  internDuration?: string;
  internEndDate?: string;
  age?: number | string;
  nicNumber?: string;
  mobileNumber?: string;
  institute?: string;
  instituteEmail?: string;
  address?: string;
  portalUrl?: string;
}

export async function sendEmployeeCredentialsEmail(options: EmployeeCredentialsEmailOptions) {
  const hrEmail = process.env.GMAIL_USER || "kaishiinnovations@gmail.com";
  const portalUrl = options.portalUrl || "https://www.kaishiinnovations.com/employee/login";
  const isNonDev = options.category === "NON_DEVELOPMENT";

  const credentialsCardHtml = isNonDev
    ? `
    <!-- Non-Development Track Notification Banner -->
    <div style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-left: 4px solid #6366f1; border-radius: 8px; padding: 18px 22px; margin: 24px 0;">
      <table border="0" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td width="28" valign="top" style="font-size: 20px; line-height: 1;">📋</td>
          <td style="padding-left: 12px;">
            <div style="font-size: 11px; font-weight: 900; color: #4338ca; text-transform: uppercase; letter-spacing: 1.5px;">
              NON-DEVELOPMENT OPERATIONS TRACK
            </div>
            <div style="font-size: 13px; color: #334155; margin-top: 5px; line-height: 1.6;">
              You have been registered under the <strong>Non-Development Track</strong> (HR, Administration, Management & Operations). Work assignments, internal reporting, and department coordination are conducted directly with management and department leads. (Employee portal dashboard login is not required).
            </div>
          </td>
        </tr>
      </table>
    </div>
  `
    : `
    <!-- Confidential Credentials Card (Development Team) -->
    <div style="background-color: #090d16; color: #ffffff; padding: 26px 28px; border-radius: 10px; margin: 24px 0; border: 1px solid #1e293b; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);">
      <table border="0" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td>
            <div style="font-size: 11px; color: #10b981; font-weight: 900; letter-spacing: 2px; text-transform: uppercase;">
              CONFIDENTIAL PORTAL CREDENTIALS
            </div>
          </td>
          <td align="right">
            <span style="background-color: #1e293b; color: #38bdf8; font-size: 9px; font-weight: 800; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">AUTHORIZED USE ONLY</span>
          </td>
        </tr>
      </table>

      <hr style="border: 0; border-top: 1px solid #1e293b; margin: 16px 0;" />

      <table border="0" cellpadding="8" cellspacing="0" width="100%" style="font-size: 13px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <tr>
          <td width="30%" style="color: #94a3b8; font-weight: 600;">Portal Login URL:</td>
          <td>
            <a href="${portalUrl}" style="color: #38bdf8; text-decoration: underline; font-weight: bold; word-break: break-all;">${portalUrl}</a>
          </td>
        </tr>
        <tr>
          <td style="color: #94a3b8; font-weight: 600;">Registered Email:</td>
          <td style="color: #ffffff; font-family: monospace; font-weight: bold; font-size: 14px;">${options.toEmail}</td>
        </tr>
        <tr>
          <td style="color: #94a3b8; font-weight: 600;">Temporary Password:</td>
          <td>
            <span style="color: #34d399; font-family: monospace; font-weight: 900; font-size: 16px; letter-spacing: 1px; background-color: #132f27; padding: 4px 10px; border-radius: 4px; display: inline-block;">${options.rawPassword || "N/A"}</span>
          </td>
        </tr>
      </table>

      <div style="margin-top: 22px; text-align: center;">
        <a href="${portalUrl}" style="background-color: #10b981; color: #022c22; font-weight: 900; text-decoration: none; padding: 12px 28px; border-radius: 6px; display: inline-block; font-size: 12px; text-transform: uppercase; letter-spacing: 1.5px; box-shadow: 0 2px 8px rgba(16, 185, 129, 0.4);">
          Access Employee Portal &rarr;
        </a>
      </div>
    </div>
  `;

  const guidelinesHtml = isNonDev
    ? `
    <!-- Important Guidelines for Non-Development Staff -->
    <div style="background-color: #f1f5f9; border-radius: 8px; padding: 16px 20px; font-size: 12px; color: #475569; line-height: 1.6; margin-bottom: 20px;">
      <div style="font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px; margin-bottom: 6px;">
        📌 ESSENTIAL ONBOARDING GUIDELINES:
      </div>
      <ul style="margin: 0; padding-left: 18px;">
        <li><strong>Records Verification:</strong> Please review your registered profile details above. If any information (NIC, contact number, or residential address) requires updating, notify HR Administration promptly.</li>
        <li><strong>Operational Coordination:</strong> Project tasks, work assignments, and team schedules are managed directly with your reporting lead or department supervisor.</li>
        <li><strong>Official Communications:</strong> Company announcements and operational notices will be routed to your registered contact email address.</li>
      </ul>
    </div>
  `
    : `
    <!-- Important Guidelines for Development Team -->
    <div style="background-color: #f1f5f9; border-radius: 8px; padding: 16px 20px; font-size: 12px; color: #475569; line-height: 1.6; margin-bottom: 20px;">
      <div style="font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px; margin-bottom: 6px;">
        📌 ESSENTIAL ONBOARDING GUIDELINES:
      </div>
      <ul style="margin: 0; padding-left: 18px;">
        <li><strong>Daily Attendance Check-In:</strong> Open daily between <strong>10:00 AM and 12:00 PM (Noon)</strong> Asia/Colombo standard time. Please ensure you sign in promptly.</li>
        <li><strong>Daily Task &amp; Work Management:</strong> Use the Task Board to track sub-tasks and submit your Daily Work Log before wrapping up your shift.</li>
        <li><strong>Security Best Practice:</strong> For your protection, we strongly recommend changing your password after your initial login under <em>Profile &amp; Security</em>.</li>
      </ul>
    </div>
  `;

  const contentHtml = `
    <!-- Prominent DO NOT REPLY Banner -->
    <div style="background-color: #fef2f2; border: 1.5px solid #ef4444; border-radius: 8px; padding: 14px 18px; margin-bottom: 24px;">
      <table border="0" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td width="26" valign="top" style="font-size: 18px; line-height: 1;">⚠️</td>
          <td style="padding-left: 10px; font-size: 12px; color: #991b1b; line-height: 1.5; font-weight: 700;">
            AUTOMATED SYSTEM NOTIFICATION &bull; PLEASE DO NOT REPLY TO THIS EMAIL<br/>
            <span style="font-weight: 400; color: #b91c1c; font-size: 11px;">
              This email was generated from an unmonitored notification mailbox. Any direct replies to this address will not be read or processed. If you need assistance, please contact Kaishi Operations & HR Administration directly.
            </span>
          </td>
        </tr>
      </table>
    </div>

    <p style="margin-top: 0; font-size: 14px; color: #1e293b; line-height: 1.6;">
      ${
        isNonDev
          ? `Welcome to <strong>Kaishi Innovations</strong>! Your official employee record has been successfully registered in the Kaishi Innovations Operations Directory. Below are your verified profile details and employment parameters:`
          : `Welcome to <strong>Kaishi Innovations</strong>! Your official employee account has been created and provisioned on our operations platform. Below are your confidential credentials to access the <strong>Employee Portal</strong> along with your registered profile details:`
      }
    </p>

    ${credentialsCardHtml}

    <!-- Full Registered Profile Parameters -->
    <div style="font-size: 12px; font-weight: 900; color: #090d16; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px;">
      REGISTERED EMPLOYEE PROFILE &amp; EMPLOYMENT DETAILS
    </div>
    
    <table border="0" cellpadding="10" cellspacing="0" width="100%" style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; margin-bottom: 24px; font-size: 12.5px; color: #334155;">
      <tr>
        <td width="36%" style="border-bottom: 1px solid #e2e8f0;"><strong>Employee Full Name:</strong></td>
        <td style="border-bottom: 1px solid #e2e8f0;"><strong style="color: #0f172a;">${options.name}</strong></td>
      </tr>
      <tr>
        <td style="border-bottom: 1px solid #e2e8f0;"><strong>Official Account Email:</strong></td>
        <td style="border-bottom: 1px solid #e2e8f0; font-family: monospace; color: #0f172a;">${options.toEmail}</td>
      </tr>
      <tr>
        <td style="border-bottom: 1px solid #e2e8f0;"><strong>Age &amp; NIC Number:</strong></td>
        <td style="border-bottom: 1px solid #e2e8f0;">
          ${options.age ? `${options.age} yrs` : "N/A"} &bull; NIC: <span style="font-family: monospace; font-weight: 600;">${options.nicNumber || "N/A"}</span>
        </td>
      </tr>
      <tr>
        <td style="border-bottom: 1px solid #e2e8f0;"><strong>Mobile / Contact Number:</strong></td>
        <td style="border-bottom: 1px solid #e2e8f0;">${options.mobileNumber || "N/A"}</td>
      </tr>
      <tr>
        <td style="border-bottom: 1px solid #e2e8f0;"><strong>Assigned Position:</strong></td>
        <td style="border-bottom: 1px solid #e2e8f0;"><strong style="color: #047857;">${options.position}</strong></td>
      </tr>
      <tr>
        <td style="border-bottom: 1px solid #e2e8f0;"><strong>Designated Role:</strong></td>
        <td style="border-bottom: 1px solid #e2e8f0;">${options.role || options.position}</td>
      </tr>
      <tr>
        <td style="border-bottom: 1px solid #e2e8f0;"><strong>Operational Track:</strong></td>
        <td style="border-bottom: 1px solid #e2e8f0;">
          <span style="background-color: ${options.category === "NON_DEVELOPMENT" ? "#f3e8ff" : "#ecfdf5"}; color: ${options.category === "NON_DEVELOPMENT" ? "#6b21a8" : "#047857"}; border: 1px solid ${options.category === "NON_DEVELOPMENT" ? "#d8b4fe" : "#a7f3d0"}; padding: 2px 8px; border-radius: 4px; font-weight: 800; font-size: 10px; text-transform: uppercase;">
            ${options.category === "NON_DEVELOPMENT" ? "Non-Development Track" : "Development Track"}
          </span>
        </td>
      </tr>
      <tr>
        <td style="border-bottom: 1px solid #e2e8f0;"><strong>Employment Type:</strong></td>
        <td style="border-bottom: 1px solid #e2e8f0;">
          <strong>${options.employmentType === "INTERN" ? "INTERNSHIP (TRAINEE)" : "PERMANENT STAFF"}</strong>
          ${options.employmentType === "INTERN" && options.internDuration ? ` (${options.internDuration === "12_MONTHS" ? "12 Months Duration" : "6 Months Duration"})` : ""}
        </td>
      </tr>
      ${
        options.employmentType === "INTERN" && options.internEndDate
          ? `<tr>
              <td style="border-bottom: 1px solid #e2e8f0;"><strong>Internship Completion Date:</strong></td>
              <td style="border-bottom: 1px solid #e2e8f0; font-family: monospace; color: #6d28d9; font-weight: bold;">${options.internEndDate}</td>
            </tr>`
          : ""
      }
      <tr>
        <td style="border-bottom: 1px solid #e2e8f0;"><strong>Affiliated Institute:</strong></td>
        <td style="border-bottom: 1px solid #e2e8f0;">${options.institute || "N/A"}</td>
      </tr>
      <tr>
        <td style="border-bottom: 1px solid #e2e8f0;"><strong>Institutional Email:</strong></td>
        <td style="border-bottom: 1px solid #e2e8f0; font-family: monospace;">${options.instituteEmail || "N/A"}</td>
      </tr>
      <tr>
        <td><strong>Residential Address:</strong></td>
        <td>${options.address || "N/A"}</td>
      </tr>
    </table>

    ${guidelinesHtml}

    <!-- Final Do Not Reply Notice -->
    <p style="font-size: 11px; color: #dc2626; font-weight: bold; text-align: center; text-transform: uppercase; margin: 16px 0 0 0;">
      🛑 DO NOT REPLY: This mailbox is unmonitored. Inquiries sent in reply to this message cannot be read or processed.
    </p>
  `;

  const html = renderUnifiedEmailTemplate({
    categoryTitle: isNonDev ? "STAFF REGISTRATION &amp; ONBOARDING" : "ONBOARDING &amp; CREDENTIALS",
    heading: isNonDev ? "Official Employee Registration &amp; Onboarding Confirmation" : "Employee Account Activation &amp; Portal Credentials",
    badgeLabel: "DO NOT REPLY",
    badgeBgColor: "#dc2626",
    recipientName: options.name,
    contentHtml,
    metaFooter: isNonDev
      ? "Automated Registration Service &bull; Read-Only Notification &bull; Do Not Reply"
      : "Automated Onboarding Service &bull; Read-Only Notification &bull; Do Not Reply",
  });

  const mailOptions = {
    from: `"Kaishi Onboarding System (DO NOT REPLY)" <${hrEmail}>`,
    to: options.toEmail,
    subject: isNonDev
      ? `[DO NOT REPLY] Welcome to Kaishi Innovations - Employee Registration & Profile Details`
      : `[DO NOT REPLY] Welcome to Kaishi Innovations - Employee Portal Credentials & Onboarding Details`,
    html,
  };

  const transporter = getTransporter();
  await transporter.sendMail(mailOptions);
}

// 3. Attendance Checkout & Duration Email
export async function sendAttendanceCheckoutEmail(options: {
  toEmail: string;
  name: string;
  workDate: string;
  checkInTime: string;
  checkOutTime: string;
  netHoursStr: string;
  breaksCount: number;
}) {
  const hrEmail = process.env.GMAIL_USER || "kaishiinnovations@gmail.com";

  const contentHtml = `
    <p style="margin-top: 0;">Your work schedule and daily check-out duration for <strong>${options.workDate}</strong> have been logged successfully.</p>
    
    <table border="0" cellpadding="12" cellspacing="0" width="100%" style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; margin: 20px 0; font-size: 13px; color: #334155;">
      <tr><td width="40%"><strong>Work Date:</strong></td><td style="font-family: monospace;"><strong>${options.workDate}</strong></td></tr>
      <tr><td><strong>Check-In Time:</strong></td><td style="font-family: monospace;">${options.checkInTime}</td></tr>
      <tr><td><strong>Check-Out Time:</strong></td><td style="font-family: monospace;">${options.checkOutTime}</td></tr>
      <tr><td><strong>Break Sessions Logged:</strong></td><td style="font-family: monospace;">${options.breaksCount} session(s)</td></tr>
      <tr style="background-color: #ecfdf5; border-top: 2px solid #10b981;">
        <td><strong style="color: #047857;">Net Work Duration:</strong></td>
        <td><strong style="font-family: monospace; font-size: 16px; color: #047857;">${options.netHoursStr}</strong></td>
      </tr>
    </table>

    <p style="font-size: 12px; color: #64748b;">Asia/Colombo Standard Work Schedule &bull; Automated Attendance Tracker</p>
  `;

  const html = renderUnifiedEmailTemplate({
    categoryTitle: "ATTENDANCE TRACKER",
    heading: `Daily Attendance Report (${options.workDate})`,
    badgeLabel: options.netHoursStr,
    badgeBgColor: "#047857",
    recipientName: options.name,
    contentHtml,
  });

  const mailOptions = {
    from: `"Kaishi Attendance System" <${hrEmail}>`,
    to: options.toEmail,
    subject: `Daily Work Summary (${options.workDate}): ${options.netHoursStr} Logged`,
    html,
  };

  const transporter = getTransporter();
  await transporter.sendMail(mailOptions);
}

// 4. Project Assignment Email (With Complete Main Tasks & Details Breakdown)
export async function sendProjectAssignmentEmail(options: {
  toEmail: string;
  name: string;
  projectTitle: string;
  description: string;
  role: string;
  nextMilestone: string;
  milestoneDate: string;
  progress: number;
  mainTasks?: Array<{ title: string; status?: string; targetDate?: string; assignedEmployees?: string[] }>;
  githubRepo?: string;
}) {
  const hrEmail = process.env.GMAIL_USER || "kaishiinnovations@gmail.com";

  let mainTasksHtml = "";
  if (options.mainTasks && options.mainTasks.length > 0) {
    mainTasksHtml = `
      <div style="margin-top: 20px;">
        <div style="font-size: 12px; font-weight: 900; color: #090d16; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px;">
          PROJECT MAIN TASKS / EPICS ASSIGNED (${options.mainTasks.length})
        </div>
        <table border="0" cellpadding="10" cellspacing="0" width="100%" style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 12px;">
          ${options.mainTasks
            .map(
              (mt, idx) => `
            <tr style="${idx !== 0 ? "border-top: 1px solid #e2e8f0;" : ""}">
              <td width="30" style="font-weight: bold; color: #059669;">#${idx + 1}</td>
              <td style="font-weight: bold; color: #0f172a;">
                <div>${mt.title}</div>
                ${mt.targetDate ? `<div style="font-size: 10px; color: #64748b; margin-top: 2px;">Target Date: <strong style="color: #0f172a;">${mt.targetDate}</strong></div>` : ""}
              </td>
              <td align="right" style="white-space: nowrap; vertical-align: middle;">
                <span style="display: inline-block; white-space: nowrap; background-color: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 999px; text-transform: uppercase; letter-spacing: 0.4px;">${mt.status || "In Progress"}</span>
              </td>
            </tr>
          `
            )
            .join("")}
        </table>
      </div>
    `;
  } else {
    mainTasksHtml = `<div style="font-size: 12px; color: #94a3b8; font-style: italic; margin-top: 10px;">No main tasks/epics defined yet for this project.</div>`;
  }

  const contentHtml = `
    <p style="margin-top: 0;">You have been assigned to the ongoing project <strong>${options.projectTitle}</strong> with team role <strong>${options.role}</strong>.</p>
    
    <div style="background-color: #090d16; color: #ffffff; padding: 24px; border-radius: 8px; margin: 20px 0;">
      <div style="font-size: 11px; color: #10b981; font-weight: 900; letter-spacing: 1.5px; text-transform: uppercase;">PROJECT OVERVIEW & SCOPE</div>
      <div style="font-size: 20px; font-weight: 900; margin-top: 6px; color: #ffffff;">${options.projectTitle}</div>
      <div style="font-size: 13px; color: #cbd5e1; margin-top: 10px; line-height: 1.6;">${options.description || "No project overview provided."}</div>
      
      <hr style="border: 0; border-top: 1px solid #334155; margin: 18px 0;" />
      
      <table border="0" cellpadding="0" cellspacing="0" width="100%" style="font-size: 12px; color: #94a3b8;">
        <tr>
          <td>Your Assigned Role: <strong style="color: #ffffff;">${options.role}</strong></td>
          <td align="right">Overall Progress: <strong style="color: #38bdf8;">${options.progress}%</strong></td>
        </tr>
        <tr>
          <td style="padding-top: 8px;">Next Milestone: <strong style="color: #38bdf8;">${options.nextMilestone}</strong></td>
          <td align="right" style="padding-top: 8px;">Target Date: <strong style="color: #ffffff;">${options.milestoneDate || "TBD"}</strong></td>
        </tr>
      </table>

      ${
        options.githubRepo
          ? `<div style="margin-top: 14px; pt-14 border-t border-slate-800;"><a href="${options.githubRepo}" style="color: #818cf8; font-size: 12px; text-decoration: underline; font-weight: bold;">Access GitHub Repository Link &rarr;</a></div>`
          : ""
      }
    </div>

    ${mainTasksHtml}

    <p style="font-size: 12px; color: #64748b; margin-top: 24px;">Please log in to your Kaishi Employee Portal to view details and track progress.</p>
  `;

  const html = renderUnifiedEmailTemplate({
    categoryTitle: "PROJECT MANAGEMENT",
    heading: `Assigned to Project: ${options.projectTitle}`,
    badgeLabel: options.role,
    badgeBgColor: "#2563eb",
    recipientName: options.name,
    contentHtml,
  });

  const mailOptions = {
    from: `"Kaishi Project Management" <${hrEmail}>`,
    to: options.toEmail,
    subject: `[Project Assigned] ${options.projectTitle} - Role: ${options.role}`,
    html,
  };

  const transporter = getTransporter();
  await transporter.sendMail(mailOptions);
}

// 5. Leave Request Notification Email
export async function sendLeaveRequestStatusEmail(options: {
  toEmail: string;
  employeeName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  status: "APPROVED" | "REJECTED" | "CANCELLED" | "PENDING" | "UNEXPECTED";
  adminNote?: string;
}) {
  const hrEmail = process.env.GMAIL_USER || "kaishiinnovations@gmail.com";
  const badgeBg =
    options.status === "APPROVED"
      ? "#059669"
      : options.status === "REJECTED"
        ? "#e11d48"
        : options.status === "CANCELLED"
          ? "#64748b"
          : "#d97706";

  const contentHtml = `
    <p style="margin-top: 0;">Your leave application for <strong>${options.leaveType}</strong> from <strong>${options.startDate}</strong> to <strong>${options.endDate}</strong> has been reviewed by Admin Operations.</p>
    
    <table border="0" cellpadding="12" cellspacing="0" width="100%" style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; margin: 20px 0; font-size: 13px; color: #334155;">
      <tr><td width="35%"><strong>Leave Type:</strong></td><td><strong>${options.leaveType}</strong></td></tr>
      <tr><td><strong>Duration:</strong></td><td>${options.startDate} to ${options.endDate}</td></tr>
      <tr><td><strong>Review Status:</strong></td><td><strong style="color: ${badgeBg};">${options.status}</strong></td></tr>
    </table>

    ${
      options.adminNote
        ? `<div style="background-color: #f1f5f9; padding: 16px; border-left: 4px solid #090d16; border-radius: 4px; font-size: 13px; color: #334155; margin-bottom: 20px;">
            <strong>Admin Remark / Note:</strong><br/>${options.adminNote}
          </div>`
        : ""
    }
  `;

  const html = renderUnifiedEmailTemplate({
    categoryTitle: "HR LEAVE PORTAL",
    heading: `Leave Application ${options.status}`,
    badgeLabel: options.status,
    badgeBgColor: badgeBg,
    recipientName: options.employeeName,
    contentHtml,
  });

  const mailOptions = {
    from: `"Kaishi HR Leave Portal" <${hrEmail}>`,
    to: options.toEmail,
    subject: `Leave Request ${options.status}: ${options.leaveType} (${options.startDate} to ${options.endDate})`,
    html,
  };

  const transporter = getTransporter();
  await transporter.sendMail(mailOptions);
}

// 6. Automated Shift Reminders Email (9:00 AM Check-in & 4:00 PM Check-out / Off)
export async function sendShiftReminderEmail(options: {
  type: "MORNING_9AM" | "EVENING_4PM";
  toEmail: string;
  name: string;
}) {
  const senderEmail = process.env.GMAIL_USER || "kaishiinnovations@gmail.com";
  const isMorning = options.type === "MORNING_9AM";

  const heading = isMorning
    ? "Morning Shift Reminder & Attendance Notice"
    : "Shift Wrap-up & Off-Time Check-out Notice";

  const categoryTitle = isMorning
    ? "MORNING SHIFT REMINDER (9:00 AM)"
    : "OFF-TIME SHIFT REMINDER (4:00 PM)";
  const badgeLabel = isMorning ? "9:00 AM SHIFT" : "4:00 PM WRAP-UP";
  const badgeBgColor = isMorning ? "#2563eb" : "#d97706";

  const contentHtml = isMorning
    ? `
      <p style="margin-top: 0;">Good Morning! This is an automated reminder for your upcoming work shift at Kaishi Innovations.</p>
      
      <div style="background-color: #090d16; color: #ffffff; padding: 24px; border-radius: 8px; margin: 20px 0;">
        <div style="font-size: 11px; color: #38bdf8; font-weight: 900; letter-spacing: 1.5px; text-transform: uppercase;">WORK SCHEDULE & ATTENDANCE WINDOW</div>
        <div style="font-size: 18px; font-weight: 900; margin-top: 6px; color: #ffffff;">Check-In Window: 10:00 AM - 12:00 PM</div>
        <div style="font-size: 13px; color: #cbd5e1; margin-top: 8px;">Scheduled Hours: <strong>10:00 AM – 05:00 PM (7h 0m)</strong></div>
      </div>

      <p style="font-size: 13px; color: #334155; line-height: 1.6;">
        Please make sure to log in to the Employee Portal and sign your daily attendance check-in once the window opens at 10:00 AM. Have a productive work day!
      </p>
    `
    : `
      <p style="margin-top: 0;">Good Afternoon! Your work shift for today will wrap up shortly at <strong>5:00 PM</strong>.</p>
      
      <div style="background-color: #090d16; color: #ffffff; padding: 24px; border-radius: 8px; margin: 20px 0;">
        <div style="font-size: 11px; color: #f59e0b; font-weight: 900; letter-spacing: 1.5px; text-transform: uppercase;">SHIFT END & CHECK-OUT REMINDER</div>
        <div style="font-size: 18px; font-weight: 900; margin-top: 6px; color: #ffffff;">Off-Time Schedule: 04:00 PM - 05:00 PM</div>
        <div style="font-size: 13px; color: #cbd5e1; margin-top: 8px;">Scheduled End: <strong>05:00 PM</strong></div>
      </div>

      <p style="font-size: 13px; color: #334155; line-height: 1.6;">
        Please ensure that you log all your daily work commits, update task progress on your task board, and complete your check-out attendance before logging off.
      </p>
    `;

  const html = renderUnifiedEmailTemplate({
    categoryTitle,
    heading,
    badgeLabel,
    badgeBgColor,
    recipientName: options.name,
    contentHtml,
  });

  const mailOptions = {
    from: `"Kaishi Shift Operations" <${senderEmail}>`,
    to: options.toEmail,
    subject: `[Work Shift Reminder] ${heading}`,
    html,
  };

  const transporter = getTransporter();
  await transporter.sendMail(mailOptions);
}

// 7. Login Security 2FA OTP Verification Email
export async function sendLoginOtpEmail(options: {
  name: string;
  toEmail: string;
  otp: string;
}) {
  const contentHtml = `
    <div style="text-align: center; padding: 20px 0;">
      <p style="font-size: 14px; color: #475569; margin-bottom: 20px;">
        Use the following 6-digit security verification code to authenticate your login into Kaishi HQ Admin Portal:
      </p>
      
      <div style="background-color: #0f172a; border: 2px dashed #3b82f6; border-radius: 12px; padding: 20px; display: inline-block; min-width: 240px; margin: 10px 0;">
        <span style="font-family: 'Courier New', Courier, monospace; font-size: 36px; font-weight: 900; letter-spacing: 12px; color: #3b82f6;">${options.otp}</span>
      </div>
      
      <p style="font-size: 12px; color: #64748b; margin-top: 20px;">
        This code is valid for <strong>10 minutes</strong>. Do not share this verification code with anyone.
      </p>
    </div>
  `;

  const html = renderUnifiedEmailTemplate({
    categoryTitle: "Account Security & 2FA",
    heading: "Login Verification Code",
    badgeLabel: "SECURITY OTP",
    badgeBgColor: "#3b82f6",
    recipientName: options.name,
    contentHtml,
  });

  const senderEmail = process.env.GMAIL_USER || "kaishiinnovations@gmail.com";

  const mailOptions = {
    from: `"Kaishi Admin Security" <${senderEmail}>`,
    to: options.toEmail,
    subject: `🔐 Your Login Verification Code: ${options.otp}`,
    html,
  };

  const transporter = getTransporter();
  await transporter.sendMail(mailOptions);
}

// 8. Custom Employee Broadcast / Announcement Email
export interface BroadcastEmailOptions {
  toEmail: string;
  recipientName?: string;
  subject: string;
  heading?: string;
  categoryTitle?: string;
  badgeLabel?: string;
  badgeBgColor?: string;
  message: string;
  isDoNotReply?: boolean;
}

export async function sendBroadcastEmployeeEmail(options: BroadcastEmailOptions) {
  const hrEmail = process.env.GMAIL_USER || "kaishiinnovations@gmail.com";
  const isDoNotReply = options.isDoNotReply !== false;

  let cleanMessage = (options.message || "").trim();

  // 1. Strip leading "Dear [Name]," or "Dear Team," salutation if user included it in the message body
  cleanMessage = cleanMessage.replace(/^Dear\s+[^,\n]+[,:\s\n]*/i, "").trim();

  // 2. Strip leading duplicate of heading or subject if user typed it at the top of message body
  const headingText = (options.heading || options.subject || "").trim();
  if (headingText) {
    const escaped = headingText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`^${escaped}[:\\s\\n-]*`, "i");
    cleanMessage = cleanMessage.replace(regex, "").trim();
  }

  // 3. Subtle, refined DO NOT REPLY note (clean pill instead of harsh red alert box)
  const doNotReplyBannerHtml = isDoNotReply
    ? `
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 11px 14px; margin-top: 22px;">
      <table border="0" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td style="font-size: 11.5px; color: #475569; line-height: 1.5;">
            <strong style="color: #0f172a;">Automated Notification &bull; No-Reply</strong><br/>
            <span style="color: #64748b; font-size: 11px;">
              This message was sent from an unmonitored mailbox. Replies sent to this address are not received.
            </span>
          </td>
        </tr>
      </table>
    </div>
  `
    : "";

  const contentHtml = `
    <div style="background-color: #fafafa; border: 1px solid #f1f5f9; border-left: 3px solid ${options.badgeBgColor || "#111111"}; border-radius: 10px; padding: 18px 20px; font-size: 14px; line-height: 1.8; color: #1e293b; white-space: pre-wrap;">
${cleanMessage}
    </div>
    ${doNotReplyBannerHtml}
  `;

  const heading = options.heading || options.subject;
  const categoryTitle = options.categoryTitle || "INTERNAL COMMUNICATIONS";
  // Keep the category badge name (e.g. "GENERAL MEMO", "PROJECT UPDATE") instead of replacing with "DO NOT REPLY"
  const badgeLabel = options.badgeLabel || "NOTICE";
  const badgeBgColor = options.badgeBgColor || "#090d16";

  const html = renderUnifiedEmailTemplate({
    categoryTitle,
    heading,
    badgeLabel,
    badgeBgColor,
    recipientName: options.recipientName || "Team Member",
    contentHtml,
    hideFooterDoNotReply: isDoNotReply, // Since top banner is already displayed, hide footer duplicate!
    metaFooter: "Kaishi Internal Communications &bull; Confidential Work Document",
  });

  const fromSender = isDoNotReply
    ? `"Kaishi Operations (DO NOT REPLY)" <${hrEmail}>`
    : `"Kaishi Innovations Management" <${hrEmail}>`;

  const finalSubject =
    isDoNotReply && !options.subject.toUpperCase().includes("DO NOT REPLY")
      ? `[DO NOT REPLY] ${options.subject}`
      : options.subject;

  const mailOptions = {
    from: fromSender,
    to: options.toEmail,
    subject: finalSubject,
    html,
  };

  const transporter = getTransporter();
  await transporter.sendMail(mailOptions);
}


// 8. Individual Project Task Assignment / Update Email (Sent ONLY to employees assigned to that task)
export async function sendTaskAssignmentEmail(options: {
  toEmail: string;
  name: string;
  projectTitle: string;
  taskTitle: string;
  targetDate?: string;
  status?: string;
  assignedMemberNames?: string[];
  githubRepo?: string;
  isUpdate?: boolean;
}) {
  const hrEmail = process.env.EMAIL_USER || "kaishiinnovations@gmail.com";
  const isUpdate = Boolean(options.isUpdate);
  const deadlineText = options.targetDate ? options.targetDate : "Not specified";
  const statusText = options.status || "In Progress";
  const assigneesText =
    options.assignedMemberNames && options.assignedMemberNames.length > 0
      ? options.assignedMemberNames.join(", ")
      : options.name;

  const contentHtml = `
    <p style="margin-top: 0;">
      ${
        isUpdate
          ? `A project task assigned to you has been <strong>updated</strong> on the <strong>Kaishi Admin Operations Portal</strong>.`
          : `You have been <strong>assigned a new task</strong> on the <strong>Kaishi Admin Operations Portal</strong>.`
      }
      Please review the task details and deadline below:
    </p>

    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 3px solid #0ea5e9; border-radius: 10px; padding: 18px 20px; margin: 18px 0;">
      <table border="0" cellpadding="0" cellspacing="0" width="100%" style="font-size: 13px; color: #334155;">
        <tr>
          <td style="padding: 5px 0; color: #64748b; width: 130px; font-weight: 600;">Project:</td>
          <td style="padding: 5px 0; color: #0f172a; font-weight: 700;">${options.projectTitle}</td>
        </tr>
        <tr>
          <td style="padding: 5px 0; color: #64748b; font-weight: 600;">Task Topic:</td>
          <td style="padding: 5px 0; color: #0f172a; font-weight: 700;">${options.taskTitle}</td>
        </tr>
        <tr>
          <td style="padding: 5px 0; color: #64748b; font-weight: 600;">Deadline:</td>
          <td style="padding: 5px 0; color: #0284c7; font-weight: 700;">${deadlineText}</td>
        </tr>
        <tr>
          <td style="padding: 5px 0; color: #64748b; font-weight: 600;">Status:</td>
          <td style="padding: 5px 0; color: #059669; font-weight: 700;">${statusText}</td>
        </tr>
        <tr>
          <td style="padding: 5px 0; color: #64748b; font-weight: 600;">Assigned To:</td>
          <td style="padding: 5px 0; color: #0f172a;">${assigneesText}</td>
        </tr>
        ${
          options.githubRepo
            ? `<tr>
                <td style="padding: 5px 0; color: #64748b; font-weight: 600;">Repository:</td>
                <td style="padding: 5px 0;"><a href="${options.githubRepo}" style="color: #0284c7; text-decoration: none;">${options.githubRepo}</a></td>
              </tr>`
            : ""
        }
      </table>
    </div>

    <p style="margin-bottom: 0; font-size: 13px; color: #475569;">
      Please log in to your Employee Portal to view and update your progress on this task.
    </p>
  `;

  const html = renderUnifiedEmailTemplate({
    categoryTitle: "TASK ASSIGNMENT",
    heading: isUpdate ? `Task Updated: ${options.taskTitle}` : `New Task: ${options.taskTitle}`,
    badgeLabel: isUpdate ? "TASK UPDATED" : "TASK ASSIGNED",
    badgeBgColor: "#0ea5e9",
    recipientName: options.name,
    contentHtml,
    metaFooter: "Kaishi Project & Task Management &bull; Automated Notification",
  });

  const mailOptions = {
    from: `"Kaishi Operations (DO NOT REPLY)" <${hrEmail}>`,
    to: options.toEmail,
    subject: `[DO NOT REPLY] ${isUpdate ? "Task Updated" : "Task Assigned"}: ${options.taskTitle} — ${options.projectTitle}`,
    html,
  };

  const transporter = getTransporter();
  await transporter.sendMail(mailOptions);
}


// 9. Employee Birthday Wish Email (Vibrant, Colorful, Festive Celebration Layout — No Duplicate Headings)
export async function sendBirthdayWishEmail(options: {
  toEmail: string;
  name: string;
  subject: string;
  message: string;
}) {
  const hrEmail = process.env.EMAIL_USER || "kaishiinnovations@gmail.com";
  const displayHeading = options.subject || `Happy Birthday, ${options.name}!`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${displayHeading}</title>
      <style>
        @keyframes bdayFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes bdayGlow {
          0%, 100% { opacity: 0.85; }
          50% { opacity: 1; }
        }
        .bday-float { animation: bdayFloat 3s ease-in-out infinite; }
        .bday-glow { animation: bdayGlow 2.4s ease-in-out infinite; }
      </style>
    </head>
    <body style="margin: 0; padding: 0; background: linear-gradient(180deg, #fdf2f8 0%, #eff6ff 100%); background-color: #fdf2f8; font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
      <table border="0" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td align="center" style="padding: 36px 14px;">
            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #ffffff; border: 1px solid #f5d0fe; border-radius: 24px; overflow: hidden; box-shadow: 0 18px 45px -12px rgba(236, 72, 153, 0.22);">

              <!-- VIBRANT RAINBOW TOP STRIP -->
              <tr>
                <td style="height: 6px; background: linear-gradient(90deg, #ec4899 0%, #8b5cf6 28%, #0ea5e9 56%, #10b981 80%, #f59e0b 100%); font-size: 0; line-height: 0;">&nbsp;</td>
              </tr>

              <!-- FESTIVE COLORFUL HERO BANNER -->
              <tr>
                <td align="center" style="background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 52%, #0ea5e9 100%); padding: 36px 28px 32px 28px; color: #ffffff;">
                  <div class="bday-float" style="display: inline-block; width: 64px; height: 64px; line-height: 64px; border-radius: 999px; background-color: rgba(255, 255, 255, 0.22); border: 2px solid rgba(255, 255, 255, 0.55); font-size: 32px; margin-bottom: 14px;">
                    &#127874;
                  </div>
                  <div style="font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: #fef08a; margin-bottom: 8px;">
                    &#10024; KAISHI INNOVATIONS CELEBRATION &#10024;
                  </div>
                  <h1 style="margin: 0; font-size: 26px; font-weight: 800; line-height: 1.25; color: #ffffff; letter-spacing: -0.4px;">
                    ${displayHeading}
                  </h1>
                  <div class="bday-glow" style="margin-top: 14px; font-size: 18px; letter-spacing: 6px;">
                    &#127880; &#127881; &#127882; &#127873;
                  </div>
                </td>
              </tr>

              <!-- MESSAGE BODY (NO DUPLICATE HEADING!) -->
              <tr>
                <td style="padding: 32px 32px 28px 32px;">
                  <div style="background: linear-gradient(135deg, #fff1f2 0%, #fdf4ff 50%, #f0f9ff 100%); border: 1px solid #fbcfe8; border-radius: 16px; padding: 24px 26px;">
                    <div style="font-size: 15px; line-height: 1.8; color: #1e293b; white-space: pre-wrap; font-weight: 500;">
${options.message}
                    </div>
                  </div>

                  <!-- COLORFUL TEAM WISHES PILLS -->
                  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-top: 22px;">
                    <tr>
                      <td align="center">
                        <span style="display: inline-block; padding: 6px 14px; margin: 3px; border-radius: 999px; background-color: #fdf2f8; color: #be185d; border: 1px solid #fbcfe8; font-size: 11px; font-weight: 700;">&#127881; Joy &amp; Happiness</span>
                        <span style="display: inline-block; padding: 6px 14px; margin: 3px; border-radius: 999px; background-color: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; font-size: 11px; font-weight: 700;">&#128640; Continued Success</span>
                        <span style="display: inline-block; padding: 6px 14px; margin: 3px; border-radius: 999px; background-color: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; font-size: 11px; font-weight: 700;">&#10024; Best Year Ahead</span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- FOOTER -->
              <tr>
                <td align="center" style="background-color: #fafafa; padding: 20px 28px; border-top: 1px solid #f1f5f9;">
                  <div style="font-size: 12.5px; font-weight: 700; color: #0f172a; margin-bottom: 4px;">
                    Warmest Wishes from the Kaishi Innovations Team
                  </div>
                  <div style="font-size: 10.5px; color: #94a3b8;">
                    Kaishi Innovations Inc. &bull; Celebrating Our People
                  </div>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"Kaishi Innovations Team" <${hrEmail}>`,
    to: options.toEmail,
    subject: displayHeading,
    html,
  };

  const transporter = getTransporter();
  await transporter.sendMail(mailOptions);
}
