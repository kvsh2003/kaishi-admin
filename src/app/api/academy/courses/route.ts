import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import {
  getAcademyModels,
  extractMaxSeatsFromClassType,
  syncCourseSeatCounts,
} from "@/models/academyModels";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const COURSE_CODE_REGEX = /^C\d{3,}$/;

function normalizeCourseCode(raw?: string): string {
  const cleaned = String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
  if (!cleaned) return "";
  if (/^\d+$/.test(cleaned)) {
    const num = parseInt(cleaned, 10);
    if (!isNaN(num) && num > 0) {
      return `C${String(num).padStart(3, "0")}`;
    }
  }
  const m = cleaned.match(/^C(\d+)$/);
  if (m) {
    const num = parseInt(m[1], 10);
    if (!isNaN(num) && num > 0) {
      return `C${String(num).padStart(3, "0")}`;
    }
  }
  return cleaned;
}

function generateNextAvailableCourseCode(existingCourses: any[]): string {
  const used = new Set<string>();
  for (const c of existingCourses || []) {
    const code = normalizeCourseCode(c.courseId || c.id);
    if (code) used.add(code);
  }
  let idx = 1;
  while (idx < 10000) {
    const candidate = `C${String(idx).padStart(3, "0")}`;
    if (!used.has(candidate)) return candidate;
    idx++;
  }
  return `C${String((existingCourses?.length || 0) + 1).padStart(3, "0")}`;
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

    const { AcademyCourse, AcademyStudent } = await getAcademyModels();
    const [coursesDocs, studentsDocs] = await Promise.all([
      AcademyCourse.find({}).sort({ courseId: 1, createdAt: -1 }).lean(),
      AcademyStudent.find({}, "courseId isApproved status").lean(),
    ]);

    const approvedByCourse: Record<string, number> = {};
    const pendingByCourse: Record<string, number> = {};

    for (const s of studentsDocs as any[]) {
      const cid = String(s.courseId || "").trim();
      if (!cid) continue;
      const isApp = Boolean(s.isApproved) || s.status === true;
      if (isApp) {
        approvedByCourse[cid] = (approvedByCourse[cid] || 0) + 1;
      } else {
        pendingByCourse[cid] = (pendingByCourse[cid] || 0) + 1;
      }
    }

    const courses = (coursesDocs as any[]).map((c) => {
      const code = String(c.courseId || c.id || "").trim();
      const maxSeats = extractMaxSeatsFromClassType(c.classType, c.maxSeats);
      const enrolledCount = approvedByCourse[code] || 0;
      const pendingCount = pendingByCourse[code] || 0;
      const remainingSeats = Math.max(0, maxSeats - enrolledCount);

      return {
        ...c,
        maxSeats,
        enrolledCount,
        pendingCount,
        remainingSeats,
      };
    });

    return NextResponse.json({ success: true, courses });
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
        { success: false, message: "Course title is required" },
        { status: 400 }
      );
    }

    const { AcademyCourse } = await getAcademyModels();
    const existingCourses = await AcademyCourse.find({}).lean();

    const rawCode = String(body.courseId || body.id || "").trim();
    const code = rawCode
      ? normalizeCourseCode(rawCode)
      : generateNextAvailableCourseCode(existingCourses as any[]);

    if (!COURSE_CODE_REGEX.test(code)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid Course Code format! Must follow the C001 pattern (e.g. C001, C002, C010).",
        },
        { status: 400 }
      );
    }

    const duplicate = (existingCourses as any[]).find(
      (c) => normalizeCourseCode(c.courseId || c.id) === code
    );
    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          message: `Course Code "${code}" is already used by "${duplicate.title}". Please use the next available code (${generateNextAvailableCourseCode(
            existingCourses as any[]
          )}) or enter a unique C001-format code.`,
        },
        { status: 400 }
      );
    }

    const maxSeats = extractMaxSeatsFromClassType(body.classType, body.maxSeats);
    const classType =
      body.classType || `Group (Max ${maxSeats} Students)`;

    const course = await AcademyCourse.create({
      id: code,
      courseId: code,
      title: String(body.title).trim(),
      country: body.country || "Japan",
      level: body.level || "",
      category: body.category || "weekday",
      categories: body.category ? [body.category] : ["weekday"],
      badge: body.badge || (body.duration ? `${body.duration} Track` : ""),
      duration: body.duration || "",
      fee: body.fee || "",
      paymentPlan: body.paymentPlan || "",
      mode: body.mode || "Online Live Stream",
      classType,
      maxSeats,
      enrolledCount: 0,
      remainingSeats: maxSeats,
      daysTime: body.daysTime || "",
      startDate: body.startDate || "",
      finishDate: body.finishDate || "",
      benefits: Array.isArray(body.benefits) ? body.benefits : [],
      description: body.description || "",
    });

    await syncCourseSeatCounts(code);
    return NextResponse.json({ success: true, course });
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
    const docId = body._id || body.mongoId || body.id;
    if (!docId) {
      return NextResponse.json(
        { success: false, message: "Course ID is required" },
        { status: 400 }
      );
    }

    const { AcademyCourse, AcademyStudent } = await getAcademyModels();
    const existingCourses = await AcademyCourse.find({}).lean();

    let code = "";
    if (body.courseId !== undefined) {
      code = normalizeCourseCode(body.courseId);
      if (!COURSE_CODE_REGEX.test(code)) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid Course Code format! Must follow the C001 pattern (e.g. C001, C002, C010).",
          },
          { status: 400 }
        );
      }

      const duplicate = (existingCourses as any[]).find(
        (c) =>
          String(c._id) !== String(docId) &&
          normalizeCourseCode(c.courseId || c.id) === code
      );
      if (duplicate) {
        return NextResponse.json(
          {
            success: false,
            message: `Course Code "${code}" is already used by "${duplicate.title}". Please choose a unique C001-format code.`,
          },
          { status: 400 }
        );
      }
    }

    const maxSeats = extractMaxSeatsFromClassType(body.classType, body.maxSeats);
    const classType =
      body.classType || `Group (Max ${maxSeats} Students)`;

    const approvedCount = code
      ? await AcademyStudent.countDocuments({
          courseId: code,
          $or: [{ isApproved: true }, { status: true }],
        })
      : 0;
    const remainingSeats = Math.max(0, maxSeats - approvedCount);

    const course = await AcademyCourse.findByIdAndUpdate(
      docId,
      {
        ...(code ? { id: code, courseId: code } : {}),
        title: String(body.title || "").trim(),
        country: body.country || "Japan",
        level: body.level || "",
        category: body.category || "weekday",
        categories: body.category ? [body.category] : ["weekday"],
        badge: body.badge || "",
        duration: body.duration || "",
        fee: body.fee ?? "",
        paymentPlan: body.paymentPlan || "",
        mode: body.mode || "Online Live Stream",
        classType,
        maxSeats,
        enrolledCount: approvedCount,
        remainingSeats,
        daysTime: body.daysTime || "",
        startDate: body.startDate || "",
        finishDate: body.finishDate || "",
        benefits: Array.isArray(body.benefits) ? body.benefits : [],
        description: body.description || "",
      },
      { new: true }
    );
    if (!course) {
      return NextResponse.json(
        { success: false, message: "Course not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, course });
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
        { success: false, message: "Course ID is required" },
        { status: 400 }
      );
    }

    const { AcademyCourse } = await getAcademyModels();
    await AcademyCourse.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Course deleted" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
