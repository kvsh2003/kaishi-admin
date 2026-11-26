import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { getAcademyModels } from "@/models/academyModels";
import {
  buildGoogleCalendarTemplateUrl,
  createOrUpdateGoogleCalendarEvent,
  deleteGoogleCalendarEvent,
  isGoogleCalendarConfigured,
} from "@/lib/googleCalendar";
import { sendAcademyClassScheduleEmail } from "@/lib/academyMailer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function format12HourTime(t24: string): string {
  if (!t24 || !t24.includes(":")) return t24 || "";
  const [hStr, mStr] = t24.split(":");
  const h = parseInt(hStr, 10);
  if (isNaN(h)) return t24;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${(mStr || "00").padStart(2, "0")} ${period}`;
}

function buildTimeSlotText(startTime?: string, endTime?: string, fallback?: string): string {
  if (startTime && endTime) {
    return `${format12HourTime(startTime)} – ${format12HourTime(endTime)}`;
  }
  return fallback || "";
}

export async function GET() {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { AcademySchedule } = await getAcademyModels();
    const schedules = await AcademySchedule.find({}).sort({
      classDate: 1,
      startTime: 1,
      createdAt: -1,
    });

    return NextResponse.json({
      success: true,
      schedules,
      googleCalendarConfigured: isGoogleCalendarConfigured(),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    if (!body.title || String(body.title).trim().length < 2) {
      return NextResponse.json(
        { success: false, message: "Session title is required" },
        { status: 400 }
      );
    }

    const { AcademySchedule, AcademyStudent } = await getAcademyModels();

    const title = String(body.title).trim();
    const courseId = String(body.courseId || "").trim();
    const courseName = String(body.courseName || "").trim();
    const country = String(body.country || "Japan").trim();
    const batchId = String(body.batchId || "").trim();
    const batchCode = String(body.batchCode || "").trim();
    const batchName = String(body.batchName || "").trim();
    const instructorName = String(body.instructorName || "").trim();
    const instructorEmail = String(body.instructorEmail || "").trim().toLowerCase();
    const classDate = String(body.classDate || "").trim();
    const startTime = String(body.startTime || "19:00").trim();
    const endTime = String(body.endTime || "21:30").trim();
    const timeSlot = buildTimeSlotText(startTime, endTime, body.timeSlot);
    const mode = body.mode || "Online";
    const notes = String(body.notes || "").trim();
    const status = body.status || "Scheduled";

    const syncToGoogleCalendar = body.syncToGoogleCalendar !== false;
    const autoGenerateMeet = body.autoGenerateMeet !== false;
    const sendEmailNotifications = body.sendEmailNotifications !== false;

    const rawEmails: string[] = Array.isArray(body.attendeeEmails)
      ? body.attendeeEmails
      : [];
    if (instructorEmail && instructorEmail.includes("@")) {
      rawEmails.push(instructorEmail);
    }
    const attendeeEmails = Array.from(
      new Set(
        rawEmails
          .map((e) => String(e || "").trim().toLowerCase())
          .filter((e) => e.includes("@"))
      )
    );

    let meetingLink = String(body.meetingLink || "").trim();
    let googleCalendarEventId = "";
    let googleCalendarHtmlLink = "";
    let googleCalendarSynced = false;
    let googleCalendarError = "";

    const eventDescription = [
      `Kaishi Language Academy — Live Class Session`,
      courseName ? `Course: ${courseName}${courseId ? ` (${courseId})` : ""} • ${country}` : "",
      batchName ? `Batch / Cohort: ${batchName}` : "",
      instructorName ? `Instructor: ${instructorName}` : "",
      timeSlot ? `Time: ${timeSlot} (Asia/Colombo)` : "",
      notes ? `\nSession Notes:\n${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    if (syncToGoogleCalendar && classDate) {
      const gcalRes = await createOrUpdateGoogleCalendarEvent({
        title: `${title}${batchName ? ` (${batchName})` : ""}`,
        description: eventDescription,
        classDate,
        startTime,
        endTime,
        attendeeEmails,
        autoGenerateMeet,
        existingMeetingLink: meetingLink || undefined,
        location: mode === "Physical" ? "Kaishi Language Academy Campus" : "Google Meet / Online Live Stream",
      });

      if (gcalRes.synced) {
        googleCalendarSynced = true;
        googleCalendarEventId = gcalRes.eventId || "";
        googleCalendarHtmlLink = gcalRes.htmlLink || "";
        if (!meetingLink && gcalRes.meetLink) {
          meetingLink = gcalRes.meetLink;
        }
      } else if (gcalRes.error) {
        googleCalendarError = gcalRes.error;
      }
    }

    if (!googleCalendarHtmlLink && classDate) {
      googleCalendarHtmlLink = buildGoogleCalendarTemplateUrl({
        title: `${title}${batchName ? ` (${batchName})` : ""}`,
        description: eventDescription,
        classDate,
        startTime,
        endTime,
        attendeeEmails,
        location: meetingLink || mode,
      });
    }

    let emailSentCount = 0;
    if (sendEmailNotifications && attendeeEmails.length > 0) {
      const studentRecords = await AcademyStudent.find({
        email: { $in: attendeeEmails },
      }).lean();
      const nameByEmail = new Map<string, string>();
      studentRecords.forEach((s: any) => {
        if (s.email) {
          nameByEmail.set(
            String(s.email).toLowerCase(),
            s.fullName || s.name || "Student"
          );
        }
      });
      if (instructorEmail && instructorName) {
        nameByEmail.set(instructorEmail, instructorName);
      }

      await Promise.allSettled(
        attendeeEmails.map(async (email) => {
          await sendAcademyClassScheduleEmail({
            toEmail: email,
            recipientName: nameByEmail.get(email) || "Student",
            title,
            courseName,
            courseId,
            country,
            batchName,
            instructorName,
            classDate,
            startTime,
            endTime,
            timeSlot,
            mode,
            meetingLink,
            googleCalendarLink: googleCalendarHtmlLink,
            googleEventId: googleCalendarEventId,
            notes,
            isUpdate: false,
          });
          emailSentCount++;
        })
      );
    }

    const schedule = await AcademySchedule.create({
      title,
      courseId,
      courseName,
      country,
      batchId,
      batchCode,
      batchName,
      instructorName,
      instructorEmail,
      classDate,
      startTime,
      endTime,
      timeSlot,
      mode,
      meetingLink,
      notes,
      attendeeEmails,
      attendeeCount: attendeeEmails.length,
      googleCalendarEventId,
      googleCalendarHtmlLink,
      googleCalendarSynced,
      emailNotificationSent: emailSentCount > 0,
      status,
    });

    return NextResponse.json({
      success: true,
      schedule,
      googleCalendarSynced,
      googleCalendarError,
      meetingLink,
      emailSentCount,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    if (!body.id) {
      return NextResponse.json(
        { success: false, message: "Schedule ID is required" },
        { status: 400 }
      );
    }

    const { AcademySchedule, AcademyStudent } = await getAcademyModels();
    const existing = await AcademySchedule.findById(body.id);
    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Schedule not found" },
        { status: 404 }
      );
    }

    const title = String(body.title ?? existing.title ?? "").trim();
    const courseId = String(body.courseId ?? existing.courseId ?? "").trim();
    const courseName = String(body.courseName ?? existing.courseName ?? "").trim();
    const country = String(body.country ?? existing.country ?? "Japan").trim();
    const batchId = String(body.batchId ?? existing.batchId ?? "").trim();
    const batchCode = String(body.batchCode ?? existing.batchCode ?? "").trim();
    const batchName = String(body.batchName ?? existing.batchName ?? "").trim();
    const instructorName = String(
      body.instructorName ?? existing.instructorName ?? ""
    ).trim();
    const instructorEmail = String(
      body.instructorEmail ?? existing.instructorEmail ?? ""
    )
      .trim()
      .toLowerCase();
    const classDate = String(body.classDate ?? existing.classDate ?? "").trim();
    const startTime = String(body.startTime ?? existing.startTime ?? "19:00").trim();
    const endTime = String(body.endTime ?? existing.endTime ?? "21:30").trim();
    const timeSlot = buildTimeSlotText(startTime, endTime, body.timeSlot);
    const mode = body.mode || existing.mode || "Online";
    const notes = String(body.notes ?? existing.notes ?? "").trim();
    const status = body.status || existing.status || "Scheduled";

    const syncToGoogleCalendar = body.syncToGoogleCalendar !== false;
    const autoGenerateMeet = body.autoGenerateMeet !== false;
    const sendEmailNotifications = Boolean(body.sendEmailNotifications);

    const rawEmails: string[] = Array.isArray(body.attendeeEmails)
      ? body.attendeeEmails
      : existing.attendeeEmails || [];
    if (instructorEmail && instructorEmail.includes("@")) {
      rawEmails.push(instructorEmail);
    }
    const attendeeEmails = Array.from(
      new Set(
        rawEmails
          .map((e) => String(e || "").trim().toLowerCase())
          .filter((e) => e.includes("@"))
      )
    );

    let meetingLink = String(body.meetingLink ?? existing.meetingLink ?? "").trim();
    let googleCalendarEventId = existing.googleCalendarEventId || "";
    let googleCalendarHtmlLink = existing.googleCalendarHtmlLink || "";
    let googleCalendarSynced = Boolean(existing.googleCalendarSynced);
    let googleCalendarError = "";

    const eventDescription = [
      `Kaishi Language Academy — Live Class Session`,
      courseName ? `Course: ${courseName}${courseId ? ` (${courseId})` : ""} • ${country}` : "",
      batchName ? `Batch / Cohort: ${batchName}` : "",
      instructorName ? `Instructor: ${instructorName}` : "",
      timeSlot ? `Time: ${timeSlot} (Asia/Colombo)` : "",
      notes ? `\nSession Notes:\n${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    if (syncToGoogleCalendar && classDate) {
      const gcalRes = await createOrUpdateGoogleCalendarEvent({
        title: `${title}${batchName ? ` (${batchName})` : ""}`,
        description: eventDescription,
        classDate,
        startTime,
        endTime,
        attendeeEmails,
        autoGenerateMeet,
        existingMeetingLink: meetingLink || undefined,
        location:
          mode === "Physical"
            ? "Kaishi Language Academy Campus"
            : "Google Meet / Online Live Stream",
        existingEventId: googleCalendarEventId || undefined,
      });

      if (gcalRes.synced) {
        googleCalendarSynced = true;
        googleCalendarEventId = gcalRes.eventId || googleCalendarEventId;
        googleCalendarHtmlLink = gcalRes.htmlLink || googleCalendarHtmlLink;
        if (!meetingLink && gcalRes.meetLink) {
          meetingLink = gcalRes.meetLink;
        }
      } else if (gcalRes.error) {
        googleCalendarError = gcalRes.error;
      }
    }

    if (!googleCalendarHtmlLink && classDate) {
      googleCalendarHtmlLink = buildGoogleCalendarTemplateUrl({
        title: `${title}${batchName ? ` (${batchName})` : ""}`,
        description: eventDescription,
        classDate,
        startTime,
        endTime,
        attendeeEmails,
        location: meetingLink || mode,
      });
    }

    let emailSentCount = 0;
    if (sendEmailNotifications && attendeeEmails.length > 0) {
      const studentRecords = await AcademyStudent.find({
        email: { $in: attendeeEmails },
      }).lean();
      const nameByEmail = new Map<string, string>();
      studentRecords.forEach((s: any) => {
        if (s.email) {
          nameByEmail.set(
            String(s.email).toLowerCase(),
            s.fullName || s.name || "Student"
          );
        }
      });
      if (instructorEmail && instructorName) {
        nameByEmail.set(instructorEmail, instructorName);
      }

      await Promise.allSettled(
        attendeeEmails.map(async (email) => {
          await sendAcademyClassScheduleEmail({
            toEmail: email,
            recipientName: nameByEmail.get(email) || "Student",
            title,
            courseName,
            courseId,
            country,
            batchName,
            instructorName,
            classDate,
            startTime,
            endTime,
            timeSlot,
            mode,
            meetingLink,
            googleCalendarLink: googleCalendarHtmlLink,
            googleEventId: googleCalendarEventId,
            notes,
            isUpdate: true,
          });
          emailSentCount++;
        })
      );
    }

    const schedule = await AcademySchedule.findByIdAndUpdate(
      body.id,
      {
        title,
        courseId,
        courseName,
        country,
        batchId,
        batchCode,
        batchName,
        instructorName,
        instructorEmail,
        classDate,
        startTime,
        endTime,
        timeSlot,
        mode,
        meetingLink,
        notes,
        attendeeEmails,
        attendeeCount: attendeeEmails.length,
        googleCalendarEventId,
        googleCalendarHtmlLink,
        googleCalendarSynced,
        emailNotificationSent:
          existing.emailNotificationSent || emailSentCount > 0,
        status,
      },
      { new: true }
    );

    return NextResponse.json({
      success: true,
      schedule,
      googleCalendarSynced,
      googleCalendarError,
      meetingLink,
      emailSentCount,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const id = new URL(req.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Schedule ID is required" },
        { status: 400 }
      );
    }

    const { AcademySchedule } = await getAcademyModels();
    const existing = await AcademySchedule.findById(id);
    if (existing?.googleCalendarEventId) {
      await deleteGoogleCalendarEvent(existing.googleCalendarEventId);
    }
    await AcademySchedule.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Schedule deleted & removed from Google Calendar",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
