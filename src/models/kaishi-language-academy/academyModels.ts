import { Schema } from "mongoose";
import { connectAcademyDatabase } from "@/lib/academyDb";

export function extractMaxSeatsFromClassType(classType?: string, maxSeatsVal?: any): number {
  const num = Number(maxSeatsVal);
  if (!isNaN(num) && num > 0) return num;
  if (classType) {
    const match = String(classType).match(/(\d+)/);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
  }
  return 20;
}

const CourseSchema = new Schema(
  {
    id: { type: String, default: "" },
    courseId: { type: String, default: "" },
    title: { type: String, required: true },
    country: { type: String, default: "Japan" },
    level: { type: String, default: "" },
    category: { type: String, default: "weekday" },
    categories: { type: [String], default: ["weekday"] },
    badge: { type: String, default: "" },
    duration: { type: String, default: "" },
    fee: { type: Schema.Types.Mixed, default: "" },
    paymentPlan: { type: String, default: "" },
    mode: { type: String, default: "Online Live Stream" },
    classType: { type: String, default: "Group (Max 20 Students)" },
    maxSeats: { type: Number, default: 20 },
    enrolledCount: { type: Number, default: 0 },
    remainingSeats: { type: Number, default: 20 },
    daysTime: { type: String, default: "" },
    startDate: { type: String, default: "" },
    finishDate: { type: String, default: "" },
    benefits: { type: [String], default: [] },
    description: { type: String, default: "" },
  },
  { timestamps: true, strict: false }
);

const StudentSchema = new Schema(
  {
    klaStudentId: { type: String, default: "" },
    courseId: { type: String, default: "" },
    batchId: { type: String, default: "" },
    batchCode: { type: String, default: "" },
    batchName: { type: String, default: "" },
    fullName: { type: String, default: "" },
    name: { type: String, default: "" },
    dateOfBirth: { type: String, default: "" },
    age: { type: Number, default: 0 },
    gender: { type: String, default: "" },
    nationality: { type: String, default: "Sri Lankan" },
    email: { type: String, required: true },
    contactNumber: { type: String, default: "" },
    countryOfResidence: { type: String, default: "Sri Lanka" },
    permanentAddress: { type: String, default: "" },
    driveLink: { type: String, default: "" },
    intake: { type: String, default: "" },
    notes: { type: String, default: "" },
    status: { type: Schema.Types.Mixed, default: false },
    isApproved: { type: Boolean, default: false },
    approvedBy: { type: String, default: null },
    approvedAt: { type: Date, default: null },
    emailSentToAdmin: { type: Boolean, default: false },
    emailSentToStudent: { type: Boolean, default: false },
  },
  { timestamps: true, strict: false }
);

const BatchSchema = new Schema(
  {
    batchCode: { type: String, default: "" },
    name: { type: String, required: true },
    courseId: { type: String, default: "" },
    courseName: { type: String, default: "" },
    country: { type: String, default: "Japan" },
    intake: { type: String, default: "" },
    mode: { type: String, default: "Online Live Stream" },
    instructorName: { type: String, default: "" },
    instructorEmail: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    scheduleText: { type: String, default: "" },
    capacity: { type: Number, default: 20 },
    meetingLink: { type: String, default: "" },
    whatsappGroupLink: { type: String, default: "" },
    notes: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Enrolling", "Ongoing", "Completed", "On Hold"],
      default: "Enrolling",
    },
  },
  { timestamps: true, strict: false }
);

const ScheduleSchema = new Schema(
  {
    title: { type: String, required: true },
    courseId: { type: String, default: "" },
    courseName: { type: String, default: "" },
    country: { type: String, default: "Japan" },
    batchId: { type: String, default: "" },
    batchCode: { type: String, default: "" },
    batchName: { type: String, default: "" },
    instructorName: { type: String, default: "" },
    instructorEmail: { type: String, default: "" },
    classDate: { type: String, default: "" }, // YYYY-MM-DD
    startTime: { type: String, default: "19:00" }, // HH:mm
    endTime: { type: String, default: "21:30" }, // HH:mm
    timeSlot: { type: String, default: "" },
    mode: { type: String, enum: ["Online", "Physical", "Hybrid"], default: "Online" },
    meetingLink: { type: String, default: "" },
    notes: { type: String, default: "" },
    attendeeEmails: { type: [String], default: [] },
    attendeeCount: { type: Number, default: 0 },
    googleCalendarEventId: { type: String, default: "" },
    googleCalendarHtmlLink: { type: String, default: "" },
    googleCalendarSynced: { type: Boolean, default: false },
    emailNotificationSent: { type: Boolean, default: false },
    status: { type: String, enum: ["Scheduled", "Completed", "Cancelled"], default: "Scheduled" },
  },
  { timestamps: true, strict: false }
);

export async function getAcademyModels() {
  const conn = await connectAcademyDatabase();
  return {
    AcademyCourse:
      conn.models.AcademyCourse ||
      conn.model("AcademyCourse", CourseSchema, "courses"),
    AcademyStudent:
      conn.models.AcademyStudent ||
      conn.model("AcademyStudent", StudentSchema, "students"),
    AcademyBatch:
      conn.models.AcademyBatch ||
      conn.model("AcademyBatch", BatchSchema, "batches"),
    AcademySchedule:
      conn.models.AcademySchedule ||
      conn.model("AcademySchedule", ScheduleSchema, "schedules"),
  };
}

export async function syncCourseSeatCounts(targetCourseId?: string) {
  try {
    const { AcademyCourse, AcademyStudent } = await getAcademyModels();
    const filter = targetCourseId
      ? { $or: [{ courseId: targetCourseId }, { id: targetCourseId }] }
      : {};
    const courses = await AcademyCourse.find(filter);

    for (const c of courses) {
      const code = String(c.courseId || c.id || "").trim();
      if (!code) continue;
      const maxSeats = extractMaxSeatsFromClassType(c.classType, c.maxSeats);
      const approvedCount = await AcademyStudent.countDocuments({
        courseId: code,
        $or: [{ isApproved: true }, { status: true }],
      });
      const remainingSeats = Math.max(0, maxSeats - approvedCount);

      await AcademyCourse.updateOne(
        { _id: c._id },
        {
          $set: {
            maxSeats,
            enrolledCount: approvedCount,
            remainingSeats,
          },
        }
      );
    }
  } catch (err) {
    console.error("Failed to sync course seat counts:", err);
  }
}
