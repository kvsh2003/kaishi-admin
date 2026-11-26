import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { getAcademyModels, extractMaxSeatsFromClassType } from "@/models/academyModels";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const BATCH_CODE_REGEX = /^B\d{3,}$/;

function normalizeBatchCode(raw?: string): string {
  const cleaned = String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
  if (!cleaned) return "";
  // If user enters only digits (e.g. "1", "02", "15"), normalize to B001, B002, B015
  if (/^\d+$/.test(cleaned)) {
    const num = parseInt(cleaned, 10);
    if (!isNaN(num) && num > 0) {
      return `B${String(num).padStart(3, "0")}`;
    }
  }
  // If user enters "B1" or "B12", normalize to B001 or B012
  const m = cleaned.match(/^B(\d+)$/);
  if (m) {
    const num = parseInt(m[1], 10);
    if (!isNaN(num) && num > 0) {
      return `B${String(num).padStart(3, "0")}`;
    }
  }
  return cleaned;
}

function generateNextAvailableBatchCode(existingBatches: any[]): string {
  const usedCodes = new Set<string>();
  for (const b of existingBatches || []) {
    const code = normalizeBatchCode(b.batchCode);
    if (code) usedCodes.add(code);
  }
  let idx = 1;
  while (idx < 10000) {
    const candidate = `B${String(idx).padStart(3, "0")}`;
    if (!usedCodes.has(candidate)) {
      return candidate;
    }
    idx++;
  }
  return `B${String((existingBatches?.length || 0) + 1).padStart(3, "0")}`;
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

    const { AcademyBatch } = await getAcademyModels();
    const batches = await AcademyBatch.find({}).sort({
      batchCode: 1,
      createdAt: -1,
    });
    return NextResponse.json({ success: true, batches });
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

    // Auto-generate cohorts from existing active courses
    if (body.action === "sync_from_courses") {
      const { AcademyBatch, AcademyCourse } = await getAcademyModels();
      const [courses, existingBatches] = await Promise.all([
        AcademyCourse.find({}).sort({ courseId: 1 }).lean(),
        AcademyBatch.find({}).lean(),
      ]);

      const existingByCourseId = new Set(
        (existingBatches as any[])
          .map((b) => String(b.courseId || "").trim())
          .filter(Boolean)
      );

      const simulatedBatches = [...(existingBatches as any[])];
      let createdCount = 0;

      for (const c of courses as any[]) {
        const cid = String(c.courseId || c.id || "").trim();
        if (!cid || existingByCourseId.has(cid)) continue;

        const batchCode = generateNextAvailableBatchCode(simulatedBatches);
        simulatedBatches.push({ batchCode });

        const maxSeats = extractMaxSeatsFromClassType(c.classType, c.maxSeats);
        const courseCohortsCount =
          (existingBatches as any[]).filter(
            (b) => String(b.courseId || "").trim() === cid
          ).length + 1;

        await AcademyBatch.create({
          batchCode,
          name: `${c.title} — Cohort ${String(courseCohortsCount).padStart(2, "0")}`,
          courseId: cid,
          courseName: c.title || cid,
          country: c.country || "Japan",
          intake: c.startDate ? `Intake 01 (Starts ${c.startDate})` : "Intake 01",
          mode: c.mode || "Online Live Stream",
          instructorName: "KLA Language Faculty",
          instructorEmail: "kaishilanguageacademy@gmail.com",
          startDate: c.startDate || "",
          endDate: c.finishDate || "",
          scheduleText: c.daysTime || "",
          capacity: maxSeats,
          meetingLink: "",
          whatsappGroupLink: "",
          notes: `${c.level || ""} • ${c.duration || ""}`.trim(),
          status: "Enrolling",
        });
        createdCount++;
      }

      const batches = await AcademyBatch.find({}).sort({
        batchCode: 1,
        createdAt: -1,
      });
      return NextResponse.json({
        success: true,
        createdCount,
        batches,
        message:
          createdCount > 0
            ? `Synced ${createdCount} new batch cohort(s) from active courses.`
            : "All courses already have batch cohorts created.",
      });
    }

    if (!body.name || String(body.name).trim().length < 2) {
      return NextResponse.json(
        { success: false, message: "Batch name is required" },
        { status: 400 }
      );
    }

    const { AcademyBatch } = await getAcademyModels();
    const existingBatches = await AcademyBatch.find({}).lean();

    const rawCode = String(body.batchCode || "").trim();
    const batchCode = rawCode
      ? normalizeBatchCode(rawCode)
      : generateNextAvailableBatchCode(existingBatches as any[]);

    if (!BATCH_CODE_REGEX.test(batchCode)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid Batch Code format! Must follow the B001 pattern (e.g. B001, B002, B010).",
        },
        { status: 400 }
      );
    }

    const duplicate = (existingBatches as any[]).find(
      (b) => normalizeBatchCode(b.batchCode) === batchCode
    );
    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          message: `Batch Code "${batchCode}" is already in use by "${duplicate.name}". Please use the next available code (${generateNextAvailableBatchCode(
            existingBatches as any[]
          )}) or enter a unique B001-format code.`,
        },
        { status: 400 }
      );
    }

    const batch = await AcademyBatch.create({
      batchCode,
      name: String(body.name).trim(),
      courseId: body.courseId || "",
      courseName: body.courseName || "",
      country: body.country || "Japan",
      intake: body.intake || "",
      mode: body.mode || "Online Live Stream",
      instructorName: body.instructorName || "",
      instructorEmail: body.instructorEmail || "",
      startDate: body.startDate || "",
      endDate: body.endDate || "",
      scheduleText: body.scheduleText || "",
      capacity: Number(body.capacity) || 20,
      meetingLink: body.meetingLink || "",
      whatsappGroupLink: body.whatsappGroupLink || "",
      notes: body.notes || "",
      status: body.status || "Enrolling",
    });
    return NextResponse.json({ success: true, batch });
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
    const docId = body.id || body._id;
    if (!docId) {
      return NextResponse.json(
        { success: false, message: "Batch ID is required" },
        { status: 400 }
      );
    }

    const { AcademyBatch } = await getAcademyModels();
    const existingBatches = await AcademyBatch.find({}).lean();

    let normalizedCode = "";
    if (body.batchCode !== undefined) {
      normalizedCode = normalizeBatchCode(body.batchCode);
      if (!BATCH_CODE_REGEX.test(normalizedCode)) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid Batch Code format! Must follow the B001 pattern (e.g. B001, B002, B010).",
          },
          { status: 400 }
        );
      }

      const duplicate = (existingBatches as any[]).find(
        (b) =>
          String(b._id) !== String(docId) &&
          normalizeBatchCode(b.batchCode) === normalizedCode
      );
      if (duplicate) {
        return NextResponse.json(
          {
            success: false,
            message: `Batch Code "${normalizedCode}" is already used by "${duplicate.name}". Please choose a unique B001-format code.`,
          },
          { status: 400 }
        );
      }
    }

    const batch = await AcademyBatch.findByIdAndUpdate(
      docId,
      {
        ...(normalizedCode ? { batchCode: normalizedCode } : {}),
        name: String(body.name || "").trim(),
        courseId: body.courseId ?? "",
        courseName: body.courseName || "",
        country: body.country || "Japan",
        intake: body.intake || "",
        mode: body.mode || "Online Live Stream",
        instructorName: body.instructorName || "",
        instructorEmail: body.instructorEmail || "",
        startDate: body.startDate || "",
        endDate: body.endDate || "",
        scheduleText: body.scheduleText || "",
        capacity: Number(body.capacity) || 20,
        meetingLink: body.meetingLink || "",
        whatsappGroupLink: body.whatsappGroupLink || "",
        notes: body.notes || "",
        status: body.status || "Enrolling",
      },
      { new: true }
    );
    if (!batch) {
      return NextResponse.json(
        { success: false, message: "Batch not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, batch });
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
        { success: false, message: "Batch ID is required" },
        { status: 400 }
      );
    }

    const { AcademyBatch } = await getAcademyModels();
    await AcademyBatch.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Batch deleted" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
