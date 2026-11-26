import nodemailer from "nodemailer";

const ACADEMY_GMAIL =
  process.env.ACADEMY_GMAIL || "kaishilanguageacademy@gmail.com";
const ACADEMY_PASS =
  process.env.ACADEMY_GOOGLE_PASSWORD || "fwtx khjv ekuo jvwf";

function getAcademyTransporter() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: ACADEMY_GMAIL,
      pass: ACADEMY_PASS,
    },
  });
}

function renderAcademyEmailTemplate(options: {
  categoryTitle: string;
  heading: string;
  badgeLabel: string;
  badgeColor?: string;
  recipientName: string;
  contentHtml: string;
  schemaJsonLd?: string;
}) {
  const badgeColor = options.badgeColor || "#0090ff";
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${options.heading}</title>
      ${
        options.schemaJsonLd
          ? `<script type="application/ld+json">${options.schemaJsonLd}</script>`
          : ""
      }
    </head>
    <body style="margin:0;padding:0;background-color:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Inter','Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <table border="0" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td align="center" style="padding:36px 14px;">
            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:620px;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:16px;overflow:hidden;box-shadow:0 8px 24px -6px rgba(15,23,42,0.08);">
              <tr>
                <td style="height:4px;background:linear-gradient(90deg,#0090ff 0%,#6366f1 55%,#10b981 100%);font-size:0;line-height:0;">&nbsp;</td>
              </tr>
              <tr>
                <td style="padding:24px 32px 18px 32px;border-bottom:1px solid #f1f5f9;">
                  <table border="0" cellpadding="0" cellspacing="0" width="100%">
                    <tr>
                      <td valign="middle">
                        <div style="color:#0f172a;font-weight:700;font-size:15px;">Kaishi Language Academy</div>
                        <div style="color:#64748b;font-size:10.5px;text-transform:uppercase;letter-spacing:1.2px;margin-top:3px;font-weight:600;">
                          ${options.categoryTitle}
                        </div>
                      </td>
                      <td align="right" valign="middle">
                        <span style="background-color:${badgeColor}14;color:${badgeColor};border:1px solid ${badgeColor}33;font-size:10px;font-weight:700;text-transform:uppercase;padding:5px 12px;border-radius:999px;letter-spacing:0.7px;display:inline-block;">
                          ${options.badgeLabel}
                        </span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="padding:30px 32px;">
                  <h1 style="color:#0f172a;font-size:20px;font-weight:700;margin-top:0;margin-bottom:14px;line-height:1.35;">
                    ${options.heading}
                  </h1>
                  <p style="font-size:14px;font-weight:600;color:#1e293b;margin-top:0;margin-bottom:16px;">
                    Dear ${options.recipientName},
                  </p>
                  <div style="font-size:14px;line-height:1.75;color:#334155;">
                    ${options.contentHtml}
                  </div>
                </td>
              </tr>
              <tr>
                <td style="background-color:#fafafa;padding:18px 32px;border-top:1px solid #f1f5f9;text-align:center;font-size:11px;color:#64748b;">
                  <div style="font-weight:700;color:#334155;margin-bottom:3px;">KAISHI LANGUAGE ACADEMY</div>
                  <div style="color:#94a3b8;font-size:10.5px;">${ACADEMY_GMAIL} &bull; Student &amp; Academic Operations</div>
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

export async function sendAcademyEnrollmentEmail(options: {
  toEmail: string;
  studentName: string;
  courseName: string;
  batchName?: string;
  paymentStatus?: string;
}) {
  const html = renderAcademyEmailTemplate({
    categoryTitle: "STUDENT ENROLLMENT",
    heading: `Welcome to ${options.courseName || "Kaishi Language Academy"}!`,
    badgeLabel: "ENROLLED",
    badgeColor: "#10b981",
    recipientName: options.studentName,
    contentHtml: `
      <p style="margin-top:0;">Congratulations! Your enrollment at <strong>Kaishi Language Academy</strong> has been confirmed.</p>
      <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-left:3px solid #0090ff;border-radius:10px;padding:16px 18px;margin:16px 0;">
        <div><strong>Course:</strong> ${options.courseName || "General Program"}</div>
        ${options.batchName ? `<div style="margin-top:6px;"><strong>Batch:</strong> ${options.batchName}</div>` : ""}
        <div style="margin-top:6px;"><strong>Payment Status:</strong> ${options.paymentStatus || "Pending"}</div>
      </div>
      <p style="margin-bottom:0;">We are excited to support your language learning journey!</p>
    `,
  });

  const transporter = getAcademyTransporter();
  await transporter.sendMail({
    from: `"Kaishi Language Academy" <${ACADEMY_GMAIL}>`,
    to: options.toEmail,
    subject: `Welcome to Kaishi Language Academy — ${options.courseName || "Enrollment Confirmed"}`,
    html,
  });
}

export async function sendAcademyApprovalEmail(options: {
  toEmail: string;
  studentName: string;
  klaStudentId: string;
  courseId: string;
  courseTitle: string;
  batchCode?: string;
  batchName?: string;
  country?: string;
  level?: string;
  classType?: string;
  intake?: string;
  daysTime?: string;
  startDate?: string;
  duration?: string;
  mode?: string;
  fee?: string;
  paymentPlan?: string;
  approvedBy?: string;
}) {
  const approvedAtStr = new Date().toLocaleString("en-US", {
    timeZone: "Asia/Colombo",
  });

  const html = renderAcademyEmailTemplate({
    categoryTitle: "ENROLLMENT APPROVED",
    heading: `Course Registration Approved — ${options.courseTitle}`,
    badgeLabel: "APPROVED",
    badgeColor: "#10b981",
    recipientName: options.studentName,
    contentHtml: `
      <p style="margin-top:0;">
        We are pleased to inform you that your course enrollment at <strong>Kaishi Language Academy</strong> has been reviewed and <strong>officially approved</strong> by our administration team.
      </p>

      <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #10b981;border-radius:10px;padding:16px 18px;margin:18px 0;font-size:13px;">
        <tr>
          <td style="padding:5px 0;color:#64748b;width:42%;">Student ID</td>
          <td style="padding:5px 0;color:#0f172a;font-weight:700;font-family:monospace;">${options.klaStudentId || "-"}</td>
        </tr>
        <tr>
          <td style="padding:5px 0;color:#64748b;">Approval Status</td>
          <td style="padding:5px 0;color:#059669;font-weight:700;">Approved &amp; Seat Reserved</td>
        </tr>
        <tr>
          <td style="padding:5px 0;color:#64748b;">Course</td>
          <td style="padding:5px 0;color:#0f172a;font-weight:700;">${options.courseTitle} (${options.courseId})</td>
        </tr>
        ${
          options.batchName || options.batchCode
            ? `<tr>
                <td style="padding:5px 0;color:#64748b;">Assigned Batch / Cohort</td>
                <td style="padding:5px 0;color:#0090ff;font-weight:700;">${
                  options.batchCode ? `[${options.batchCode}] ` : ""
                }${options.batchName || options.batchCode}</td>
              </tr>`
            : ""
        }
        ${options.country ? `<tr><td style="padding:5px 0;color:#64748b;">Country</td><td style="padding:5px 0;color:#0f172a;">${options.country}</td></tr>` : ""}
        ${options.level ? `<tr><td style="padding:5px 0;color:#64748b;">Level &amp; Batch Type</td><td style="padding:5px 0;color:#0f172a;">${options.level}${options.classType ? ` &bull; ${options.classType}` : ""}</td></tr>` : ""}
        ${options.intake ? `<tr><td style="padding:5px 0;color:#64748b;">Academic Intake</td><td style="padding:5px 0;color:#0f172a;">${options.intake}</td></tr>` : ""}
        ${options.daysTime ? `<tr><td style="padding:5px 0;color:#64748b;">Class Schedule</td><td style="padding:5px 0;color:#0f172a;">${options.daysTime}</td></tr>` : ""}
        ${options.startDate ? `<tr><td style="padding:5px 0;color:#64748b;">Start Date</td><td style="padding:5px 0;color:#0f172a;">${options.startDate}${options.duration ? ` (${options.duration})` : ""}</td></tr>` : ""}
        ${options.mode ? `<tr><td style="padding:5px 0;color:#64748b;">Delivery Mode</td><td style="padding:5px 0;color:#0f172a;">${options.mode}</td></tr>` : ""}
        ${options.fee ? `<tr><td style="padding:5px 0;color:#64748b;">Course Fee</td><td style="padding:5px 0;color:#0f172a;font-weight:700;">${options.fee}${options.paymentPlan ? ` (${options.paymentPlan})` : ""}</td></tr>` : ""}
        <tr>
          <td style="padding:5px 0;color:#64748b;">Approved By</td>
          <td style="padding:5px 0;color:#0f172a;">${options.approvedBy || "KLA Administration"} &bull; ${approvedAtStr}</td>
        </tr>
      </table>

      <p style="margin-bottom:0;">
        Your seat in this batch is now officially reserved. Our academic team will share your class onboarding materials and live session links prior to commencement. Welcome aboard!
      </p>
    `,
  });

  const transporter = getAcademyTransporter();
  await transporter.sendMail({
    from: `"Kaishi Language Academy" <${ACADEMY_GMAIL}>`,
    to: options.toEmail,
    cc: ACADEMY_GMAIL,
    subject: `Enrollment Approved (${options.klaStudentId || options.courseId}) — ${options.courseTitle}`,
    html,
  });
}

export async function sendAcademyCustomEmail(options: {
  toEmail: string;
  recipientName: string;
  subject: string;
  message: string;
  badgeLabel?: string;
}) {
  const html = renderAcademyEmailTemplate({
    categoryTitle: "ACADEMY ANNOUNCEMENT",
    heading: options.subject,
    badgeLabel: options.badgeLabel || "NOTICE",
    badgeColor: "#0090ff",
    recipientName: options.recipientName,
    contentHtml: `
      <div style="background-color:#fafafa;border:1px solid #f1f5f9;border-left:3px solid #0090ff;border-radius:10px;padding:18px 20px;white-space:pre-wrap;">
${options.message}
      </div>
    `,
  });

  const transporter = getAcademyTransporter();
  await transporter.sendMail({
    from: `"Kaishi Language Academy" <${ACADEMY_GMAIL}>`,
    to: options.toEmail,
    subject: options.subject,
    html,
  });
}

function escapeIcsText(str: string): string {
  return String(str || "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function toUtcIcsTimestamp(dateStr: string, timeStr: string): string {
  // Convert Asia/Colombo (UTC+05:30) YYYY-MM-DD + HH:mm to UTC YYYYMMDDTHHMMSSZ
  const cleanDate = (dateStr || "").trim();
  const cleanTime = (timeStr || "19:00").trim();
  const [hh = "19", mm = "00"] = cleanTime.split(":");
  const isoColombo = `${cleanDate}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00+05:30`;
  const d = new Date(isoColombo);
  if (isNaN(d.getTime())) {
    return new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function buildClassScheduleIcsContent(options: {
  uid: string;
  title: string;
  description: string;
  classDate: string;
  startTime: string;
  endTime: string;
  location: string;
  organizerEmail: string;
  attendeeEmail: string;
  attendeeName: string;
}): string {
  const dtStamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
  const dtStart = toUtcIcsTimestamp(options.classDate, options.startTime || "19:00");
  const dtEnd = toUtcIcsTimestamp(options.classDate, options.endTime || "21:30");

  const lines = [
    "BEGIN:VCALENDAR",
    "PRODID:-//Kaishi Language Academy//Class Scheduler//EN",
    "VERSION:2.0",
    "CALSCALE:GREGORIAN",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:${options.uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(options.title)}`,
    `DESCRIPTION:${escapeIcsText(options.description)}`,
    `LOCATION:${escapeIcsText(options.location)}`,
    `ORGANIZER;CN="Kaishi Language Academy":mailto:${options.organizerEmail}`,
    `ATTENDEE;CUTYPE=INDIVIDUAL;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE;CN="${escapeIcsText(
      options.attendeeName
    )}";X-NUM-GUESTS=0:mailto:${options.attendeeEmail}`,
    "STATUS:CONFIRMED",
    "SEQUENCE:0",
    "BEGIN:VALARM",
    "TRIGGER:-PT30M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Kaishi Language Academy Class starts in 30 minutes",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}

export async function sendAcademyClassScheduleEmail(options: {
  toEmail: string;
  recipientName: string;
  title: string;
  courseName?: string;
  courseId?: string;
  country?: string;
  batchName?: string;
  instructorName?: string;
  classDate: string;
  startTime?: string;
  endTime?: string;
  timeSlot: string;
  mode?: string;
  meetingLink?: string;
  googleCalendarLink?: string;
  googleEventId?: string;
  notes?: string;
  isUpdate?: boolean;
}) {
  const isUpdate = Boolean(options.isUpdate);
  const heading = isUpdate
    ? `Updated Class Schedule — ${options.title}`
    : `New Class Scheduled — ${options.title}`;

  const addToPersonalGoogleCalUrl = (() => {
    const cleanDate = (options.classDate || "").replace(/-/g, "");
    const cleanStart = (options.startTime || "19:00").replace(/:/g, "") + "00";
    const cleanEnd = (options.endTime || "21:30").replace(/:/g, "") + "00";
    const details = [
      `Kaishi Language Academy — Live Class Session`,
      options.courseName ? `Course: ${options.courseName}${options.courseId ? ` (${options.courseId})` : ""}` : "",
      options.batchName ? `Batch: ${options.batchName}` : "",
      options.instructorName ? `Instructor: ${options.instructorName}` : "",
      options.meetingLink ? `Join Live Class: ${options.meetingLink}` : "",
      options.notes ? `Notes: ${options.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `${options.title}${options.batchName ? ` (${options.batchName})` : ""}`,
      details,
      location: options.meetingLink || options.mode || "Online Live Stream",
      ctz: "Asia/Colombo",
    });
    if (cleanDate.length === 8) {
      params.set("dates", `${cleanDate}T${cleanStart}/${cleanDate}T${cleanEnd}`);
    }
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  })();

  const startIsoColombo = `${options.classDate}T${String(
    (options.startTime || "19:00").split(":")[0] || "19"
  ).padStart(2, "0")}:${String(
    (options.startTime || "19:00").split(":")[1] || "00"
  ).padStart(2, "0")}:00+05:30`;
  const endIsoColombo = `${options.classDate}T${String(
    (options.endTime || "21:30").split(":")[0] || "21"
  ).padStart(2, "0")}:${String(
    (options.endTime || "21:30").split(":")[1] || "30"
  ).padStart(2, "0")}:00+05:30`;

  const schemaJsonLd = JSON.stringify({
    "@context": "http://schema.org",
    "@type": "EventReservation",
    reservationNumber:
      options.googleEventId || `KLA-${options.classDate}-${Date.now()}`,
    reservationStatus: "http://schema.org/ReservationConfirmed",
    underName: {
      "@type": "Person",
      name: options.recipientName || "Student",
      email: options.toEmail,
    },
    reservationFor: {
      "@type": "Event",
      name: `${options.title}${options.batchName ? ` (${options.batchName})` : ""}`,
      startDate: startIsoColombo,
      endDate: endIsoColombo,
      location: {
        "@type": "Place",
        name: options.meetingLink || "Kaishi Language Academy Online Live Stream",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Colombo",
          addressCountry: "LK",
        },
      },
      organizer: {
        "@type": "Organization",
        name: "Kaishi Language Academy",
        email: ACADEMY_GMAIL,
      },
    },
  });

  const html = renderAcademyEmailTemplate({
    categoryTitle: "CLASS SCHEDULE & LIVE SESSION",
    heading,
    badgeLabel: isUpdate ? "SCHEDULE UPDATED" : "CLASS SCHEDULED",
    badgeColor: "#0090ff",
    recipientName: options.recipientName || "Student",
    schemaJsonLd,
    contentHtml: `
      <p style="margin-top:0;">
        ${
          isUpdate
            ? "Your upcoming class session schedule at <strong>Kaishi Language Academy</strong> has been updated."
            : "A new class session has been scheduled for your course batch at <strong>Kaishi Language Academy</strong>."
        }
        This session has been automatically added to your Google Calendar invitation list.
      </p>

      <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #0090ff;border-radius:10px;padding:16px 18px;margin:18px 0;font-size:13px;">
        <tr>
          <td style="padding:5px 0;color:#64748b;width:38%;">Session Topic</td>
          <td style="padding:5px 0;color:#0f172a;font-weight:700;">${options.title}</td>
        </tr>
        ${
          options.courseName
            ? `<tr>
                <td style="padding:5px 0;color:#64748b;">Course</td>
                <td style="padding:5px 0;color:#0f172a;font-weight:700;">${options.courseName}${
                options.courseId ? ` (${options.courseId})` : ""
              }${options.country ? ` &bull; ${options.country}` : ""}</td>
              </tr>`
            : ""
        }
        ${
          options.batchName
            ? `<tr>
                <td style="padding:5px 0;color:#64748b;">Batch / Cohort</td>
                <td style="padding:5px 0;color:#0f172a;font-weight:600;">${options.batchName}</td>
              </tr>`
            : ""
        }
        <tr>
          <td style="padding:5px 0;color:#64748b;">Date</td>
          <td style="padding:5px 0;color:#0f172a;font-weight:700;">${options.classDate || "TBA"}</td>
        </tr>
        <tr>
          <td style="padding:5px 0;color:#64748b;">Time (Sri Lanka Time)</td>
          <td style="padding:5px 0;color:#059669;font-weight:700;">${options.timeSlot || "TBA"}</td>
        </tr>
        <tr>
          <td style="padding:5px 0;color:#64748b;">Instructor</td>
          <td style="padding:5px 0;color:#0f172a;">${options.instructorName || "KLA Language Faculty"}</td>
        </tr>
        <tr>
          <td style="padding:5px 0;color:#64748b;">Delivery Mode</td>
          <td style="padding:5px 0;color:#0f172a;">${options.mode || "Online Live Stream"}</td>
        </tr>
        ${
          options.notes
            ? `<tr>
                <td style="padding:5px 0;color:#64748b;">Session Notes</td>
                <td style="padding:5px 0;color:#334155;">${options.notes}</td>
              </tr>`
            : ""
        }
      </table>

      <div style="margin:22px 0;text-align:center;">
        ${
          options.meetingLink
            ? `<a href="${options.meetingLink}" target="_blank" style="display:inline-block;background-color:#0090ff;color:#ffffff;font-weight:700;font-size:13px;text-decoration:none;padding:11px 22px;border-radius:999px;margin:4px 6px;">
                Join Live Class Meeting &rarr;
              </a>`
            : ""
        }
        <a href="${addToPersonalGoogleCalUrl}" target="_blank" style="display:inline-block;background-color:#111111;color:#ffffff;font-weight:700;font-size:13px;text-decoration:none;padding:11px 22px;border-radius:999px;margin:4px 6px;">
          + Save to My Google Calendar
        </a>
      </div>

      ${
        options.meetingLink
          ? `<div style="background-color:#f8fafc;border:1px dashed #cbd5e1;border-radius:8px;padding:10px 14px;font-size:12px;color:#475569;margin-bottom:14px;">
              <strong>Direct Meeting Link:</strong> <a href="${options.meetingLink}" style="color:#0090ff;word-break:break-all;">${options.meetingLink}</a>
            </div>`
          : ""
      }

      <p style="margin-bottom:0;font-size:13px;color:#475569;">
        An interactive calendar invite (<strong>.ics</strong>) is also attached to this email so that Gmail, Google Calendar, Apple Calendar, and Outlook automatically display the event card at the top of your inbox and save it to your calendar.
      </p>
    `,
  });

  const icsDescription = [
    `Kaishi Language Academy — Live Class Session`,
    options.courseName ? `Course: ${options.courseName}${options.courseId ? ` (${options.courseId})` : ""}` : "",
    options.batchName ? `Batch: ${options.batchName}` : "",
    options.instructorName ? `Instructor: ${options.instructorName}` : "",
    options.meetingLink ? `Join Live Class: ${options.meetingLink}` : "",
    options.notes ? `Notes: ${options.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const icsContent = options.classDate
    ? buildClassScheduleIcsContent({
        uid:
          options.googleEventId ||
          `kla-${options.classDate}-${(options.startTime || "1900").replace(":", "")}@kaishilanguageacademy.com`,
        title: `${options.title}${options.batchName ? ` (${options.batchName})` : ""}`,
        description: icsDescription,
        classDate: options.classDate,
        startTime: options.startTime || "19:00",
        endTime: options.endTime || "21:30",
        location: options.meetingLink || options.mode || "Online Live Stream",
        organizerEmail: ACADEMY_GMAIL,
        attendeeEmail: options.toEmail,
        attendeeName: options.recipientName || "Student",
      })
    : "";

  const transporter = getAcademyTransporter();
  await transporter.sendMail({
    from: `"Kaishi Language Academy" <${ACADEMY_GMAIL}>`,
    to: options.toEmail,
    subject: `${isUpdate ? "[Updated] " : ""}Class Schedule: ${options.title} (${options.classDate} • ${options.timeSlot})`,
    html,
    ...(icsContent
      ? {
          icalEvent: {
            filename: "kla-class-schedule.ics",
            method: "request",
            content: icsContent,
          },
        }
      : {}),
  });
}

