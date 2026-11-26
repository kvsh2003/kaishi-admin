import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import {
  getAcademyModels,
  extractMaxSeatsFromClassType,
  syncCourseSeatCounts,
} from "@/models/academyModels";
import {
  sendAcademyEnrollmentEmail,
  sendAcademyApprovalEmail,
} from "@/lib/academyMailer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { AcademyStudent } = await getAcademyModels();
    const students = await AcademyStudent.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, students });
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
    const fullName = String(body.fullName || body.name || "").trim();
    if (!fullName || !body.email) {
      return NextResponse.json(
        { success: false, message: "Student name and email are required" },
        { status: 400 }
      );
    }

    const { AcademyCourse, AcademyBatch, AcademyStudent } =
      await getAcademyModels();
    const targetCourseId = String(body.courseId || "").trim();
    const targetBatchCode = String(body.batchCode || "").trim();
    const targetBatchId = String(body.batchId || "").trim();

    let matchedCourse: any = null;
    let matchedBatch: any = null;

    if (targetCourseId) {
      matchedCourse = await AcademyCourse.findOne({
        $or: [{ courseId: targetCourseId }, { id: targetCourseId }],
      }).lean();
    }

    if (targetBatchId || targetBatchCode) {
      matchedBatch = await AcademyBatch.findOne({
        $or: [
          ...(targetBatchId ? [{ _id: targetBatchId }] : []),
          ...(targetBatchCode ? [{ batchCode: targetBatchCode }] : []),
        ],
      }).lean();
    }

    const effectiveBatchCode =
      matchedBatch?.batchCode || targetBatchCode || "";
    const effectiveBatchId = matchedBatch?._id
      ? String(matchedBatch._id)
      : targetBatchId;
    const effectiveBatchName =
      matchedBatch?.name || String(body.batchName || "").trim();

    if (Boolean(body.isApproved)) {
      if (effectiveBatchCode && matchedBatch) {
        const batchCap = Math.max(1, Number(matchedBatch.capacity) || 20);
        const batchApprovedCount = await AcademyStudent.countDocuments({
          batchCode: effectiveBatchCode,
          $or: [{ isApproved: true }, { status: true }],
        });
        if (batchApprovedCount >= batchCap) {
          return NextResponse.json(
            {
              success: false,
              message: `Cannot approve enrollment: Batch "${matchedBatch.batchCode} — ${matchedBatch.name}" is already full (${batchCap}/${batchCap} seats taken). Please assign this student to another batch!`,
            },
            { status: 400 }
          );
        }
      } else if (matchedCourse) {
        const maxSeats = extractMaxSeatsFromClassType(
          matchedCourse.classType,
          matchedCourse.maxSeats
        );
        const approvedCount = await AcademyStudent.countDocuments({
          courseId: targetCourseId,
          $or: [{ isApproved: true }, { status: true }],
        });
        if (approvedCount >= maxSeats) {
          return NextResponse.json(
            {
              success: false,
              message: `Cannot approve enrollment: Course "${matchedCourse.title}" is already full (${maxSeats}/${maxSeats} seats taken).`,
            },
            { status: 400 }
          );
        }
      }
    }

    const klaStudentId =
      body.klaStudentId ||
      `KLA-${new Date().getFullYear()}-${Math.floor(
        1000 + Math.random() * 9000
      )}`;

    const isApproved = Boolean(body.isApproved);
    const approvedBy = isApproved ? authUser.name || authUser.email : null;
    const student = await AcademyStudent.create({
      klaStudentId,
      courseId: targetCourseId || matchedBatch?.courseId || "",
      batchId: effectiveBatchId,
      batchCode: effectiveBatchCode,
      batchName: effectiveBatchName,
      fullName,
      dateOfBirth: body.dateOfBirth || "",
      age: Number(body.age) || 0,
      gender: body.gender || "",
      nationality: body.nationality || "Sri Lankan",
      email: String(body.email).trim(),
      contactNumber: body.contactNumber || body.phone || "",
      countryOfResidence: body.countryOfResidence || "Sri Lanka",
      permanentAddress: body.permanentAddress || "",
      driveLink: body.driveLink ? String(body.driveLink).trim() : "",
      intake: body.intake || matchedBatch?.intake || "",
      notes: body.notes || "",
      status: isApproved,
      isApproved,
      approvedBy,
      approvedAt: isApproved ? new Date() : null,
    });

    if (student.courseId) {
      await syncCourseSeatCounts(String(student.courseId));
    }

    let emailSent = false;
    if (isApproved && student.email) {
      try {
        await sendAcademyApprovalEmail({
          toEmail: student.email,
          studentName: student.fullName,
          klaStudentId: student.klaStudentId,
          courseId: student.courseId,
          courseTitle:
            matchedCourse?.title ||
            matchedBatch?.courseName ||
            body.courseTitle ||
            student.courseId ||
            "Language Program",
          batchCode: effectiveBatchCode,
          batchName: effectiveBatchName,
          country: matchedCourse?.country || matchedBatch?.country || "Japan",
          level: matchedCourse?.level || "",
          classType: matchedCourse?.classType || "",
          intake: student.intake || "",
          daysTime:
            matchedBatch?.scheduleText || matchedCourse?.daysTime || "",
          startDate:
            matchedBatch?.startDate || matchedCourse?.startDate || "",
          duration: matchedCourse?.duration || "",
          mode: matchedBatch?.mode || matchedCourse?.mode || "",
          fee: matchedCourse?.fee ? String(matchedCourse.fee) : "",
          paymentPlan: matchedCourse?.paymentPlan || "",
          approvedBy: approvedBy || "KLA Admin",
        });
        emailSent = true;
        await AcademyStudent.updateOne(
          { _id: student._id },
          { $set: { emailSentToStudent: true } }
        );
      } catch (err) {
        console.error("Academy approval email error:", err);
      }
    } else if (body.sendWelcomeEmail !== false && student.email) {
      try {
        await sendAcademyEnrollmentEmail({
          toEmail: student.email,
          studentName: student.fullName,
          courseName:
            matchedCourse?.title ||
            matchedBatch?.courseName ||
            body.courseTitle ||
            student.courseId ||
            "Language Program",
          batchName: effectiveBatchName || student.intake || "",
          paymentStatus: isApproved ? "Approved" : "Pending Review",
        });
        emailSent = true;
      } catch (err) {
        console.error("Academy enrollment email error:", err);
      }
    }

    return NextResponse.json({ success: true, student, emailSent });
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
    const docId = body._id || body.id;
    if (!docId) {
      return NextResponse.json(
        { success: false, message: "Student ID is required" },
        { status: 400 }
      );
    }

    const { AcademyCourse, AcademyBatch, AcademyStudent } =
      await getAcademyModels();
    const previousStudent = (await AcademyStudent.findById(
      docId
    ).lean()) as any;
    if (!previousStudent) {
      return NextResponse.json(
        { success: false, message: "Student not found" },
        { status: 404 }
      );
    }

    const wasApproved =
      Boolean(previousStudent.isApproved) || previousStudent.status === true;
    const nextCourseId = String(
      body.courseId !== undefined
        ? body.courseId
        : previousStudent.courseId || ""
    ).trim();
    const nextBatchCode = String(
      body.batchCode !== undefined
        ? body.batchCode
        : previousStudent.batchCode || ""
    ).trim();
    const nextBatchId = String(
      body.batchId !== undefined ? body.batchId : previousStudent.batchId || ""
    ).trim();

    const willBeApproved =
      body.isApproved !== undefined ? Boolean(body.isApproved) : wasApproved;
    const newlyApproved = willBeApproved && !wasApproved;

    let matchedCourse: any = null;
    let matchedBatch: any = null;

    if (nextCourseId) {
      matchedCourse = await AcademyCourse.findOne({
        $or: [{ courseId: nextCourseId }, { id: nextCourseId }],
      }).lean();
    }

    if (nextBatchId || nextBatchCode) {
      matchedBatch = await AcademyBatch.findOne({
        $or: [
          ...(nextBatchId ? [{ _id: nextBatchId }] : []),
          ...(nextBatchCode ? [{ batchCode: nextBatchCode }] : []),
        ],
      }).lean();
    }

    const effectiveBatchCode =
      matchedBatch?.batchCode || nextBatchCode || "";
    const effectiveBatchId = matchedBatch?._id
      ? String(matchedBatch._id)
      : nextBatchId;
    const effectiveBatchName =
      matchedBatch?.name ||
      (body.batchName !== undefined
        ? String(body.batchName).trim()
        : effectiveBatchCode
        ? previousStudent.batchName || ""
        : "");

    if (
      willBeApproved &&
      (newlyApproved ||
        effectiveBatchCode !== String(previousStudent.batchCode || "") ||
        nextCourseId !== String(previousStudent.courseId || ""))
    ) {
      if (effectiveBatchCode && matchedBatch) {
        const batchCap = Math.max(1, Number(matchedBatch.capacity) || 20);
        const batchApprovedCount = await AcademyStudent.countDocuments({
          _id: { $ne: previousStudent._id },
          batchCode: effectiveBatchCode,
          $or: [{ isApproved: true }, { status: true }],
        });
        if (batchApprovedCount >= batchCap) {
          return NextResponse.json(
            {
              success: false,
              message: `Cannot approve: Batch "${matchedBatch.batchCode} — ${matchedBatch.name}" has reached its maximum seat limit (${batchCap}/${batchCap} seats full). Please select another batch!`,
            },
            { status: 400 }
          );
        }
      } else if (matchedCourse && !effectiveBatchCode) {
        const maxSeats = extractMaxSeatsFromClassType(
          matchedCourse.classType,
          matchedCourse.maxSeats
        );
        const approvedCount = await AcademyStudent.countDocuments({
          _id: { $ne: previousStudent._id },
          courseId: nextCourseId,
          $or: [{ isApproved: true }, { status: true }],
        });
        if (approvedCount >= maxSeats) {
          return NextResponse.json(
            {
              success: false,
              message: `Cannot approve: Course "${matchedCourse.title}" has reached its maximum seat limit (${maxSeats}/${maxSeats} seats full).`,
            },
            { status: 400 }
          );
        }
      }
    }

    const updatePayload: any = {};

    if (body.fullName !== undefined || body.name !== undefined) {
      updatePayload.fullName = String(body.fullName || body.name || "").trim();
    }
    if (body.email !== undefined)
      updatePayload.email = String(body.email).trim();
    if (body.contactNumber !== undefined || body.phone !== undefined) {
      updatePayload.contactNumber = body.contactNumber ?? body.phone ?? "";
    }
    if (body.courseId !== undefined) updatePayload.courseId = body.courseId;
    if (body.batchId !== undefined || body.batchCode !== undefined) {
      updatePayload.batchId = effectiveBatchCode ? effectiveBatchId : "";
      updatePayload.batchCode = effectiveBatchCode;
      updatePayload.batchName = effectiveBatchCode ? effectiveBatchName : "";
    }
    if (body.dateOfBirth !== undefined)
      updatePayload.dateOfBirth = body.dateOfBirth;
    if (body.age !== undefined) updatePayload.age = Number(body.age) || 0;
    if (body.gender !== undefined) updatePayload.gender = body.gender;
    if (body.nationality !== undefined)
      updatePayload.nationality = body.nationality;
    if (body.countryOfResidence !== undefined)
      updatePayload.countryOfResidence = body.countryOfResidence;
    if (body.permanentAddress !== undefined)
      updatePayload.permanentAddress = body.permanentAddress;
    if (body.driveLink !== undefined)
      updatePayload.driveLink = String(body.driveLink || "").trim();
    if (body.intake !== undefined) {
      updatePayload.intake = body.intake;
    } else if (matchedBatch?.intake && body.batchCode !== undefined) {
      updatePayload.intake = matchedBatch.intake;
    }
    if (body.notes !== undefined) updatePayload.notes = body.notes;

    const approvedBy = authUser.name || authUser.email || "KLA Admin";
    if (body.isApproved !== undefined) {
      const approved = Boolean(body.isApproved);
      updatePayload.isApproved = approved;
      updatePayload.status = approved;
      updatePayload.approvedBy = approved ? approvedBy : null;
      updatePayload.approvedAt = approved ? new Date() : null;
    }

    const student = await AcademyStudent.findByIdAndUpdate(
      docId,
      updatePayload,
      { new: true }
    );
    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student not found" },
        { status: 404 }
      );
    }

    const prevCourseId = previousStudent?.courseId
      ? String(previousStudent.courseId)
      : "";
    const currCourseId = student?.courseId ? String(student.courseId) : "";
    if (prevCourseId && prevCourseId !== currCourseId) {
      await syncCourseSeatCounts(prevCourseId);
    }
    if (currCourseId) {
      await syncCourseSeatCounts(currCourseId);
    }

    let emailSent = false;
    if (newlyApproved && student.email) {
      try {
        await sendAcademyApprovalEmail({
          toEmail: student.email,
          studentName: student.fullName || student.name || "Student",
          klaStudentId: student.klaStudentId || "",
          courseId: currCourseId,
          courseTitle:
            matchedCourse?.title ||
            matchedBatch?.courseName ||
            currCourseId ||
            "Language Program",
          batchCode: student.batchCode || effectiveBatchCode,
          batchName: student.batchName || effectiveBatchName,
          country: matchedCourse?.country || matchedBatch?.country || "Japan",
          level: matchedCourse?.level || "",
          classType: matchedCourse?.classType || "",
          intake: student.intake || "",
          daysTime:
            matchedBatch?.scheduleText || matchedCourse?.daysTime || "",
          startDate:
            matchedBatch?.startDate || matchedCourse?.startDate || "",
          duration: matchedCourse?.duration || "",
          mode: matchedBatch?.mode || matchedCourse?.mode || "",
          fee: matchedCourse?.fee ? String(matchedCourse.fee) : "",
          paymentPlan: matchedCourse?.paymentPlan || "",
          approvedBy,
        });
        emailSent = true;
        await AcademyStudent.updateOne(
          { _id: student._id },
          { $set: { emailSentToStudent: true } }
        );
      } catch (err) {
        console.error("Failed to send KLA approval email:", err);
      }
    }

    return NextResponse.json({ success: true, student, emailSent });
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
        { success: false, message: "Student ID is required" },
        { status: 400 }
      );
    }

    const { AcademyStudent } = await getAcademyModels();
    const deleted = await AcademyStudent.findByIdAndDelete(id);
    if (deleted?.courseId) {
      await syncCourseSeatCounts(String(deleted.courseId));
    }
    return NextResponse.json({ success: true, message: "Student deleted" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
