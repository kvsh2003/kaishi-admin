import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import LeaveRequest from "@/models/LeaveRequest";
import Employee from "@/models/Employee";
import { getAuthUser } from "@/lib/auth";
import { sendLeaveRequestStatusEmail } from "@/lib/mailer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// GET /api/leave-requests - Fetch all leave requests for admin
export async function GET(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const employeeId = searchParams.get("employeeId");

    const query: any = {};
    if (status && status !== "ALL") {
      if (status === "APPROVED") {
        query.$or = [{ status: "APPROVED" }, { status: "UNEXPECTED" }, { isUnexpected: true }];
      } else if (status === "UNEXPECTED") {
        query.$or = [{ status: "UNEXPECTED" }, { isUnexpected: true }, { leaveType: "UNEXPECTED LEAVE" }];
      } else if (status === "PENDING") {
        query.status = "PENDING";
        query.isUnexpected = { $ne: true };
        query.leaveType = { $ne: "UNEXPECTED LEAVE" };
      } else {
        query.status = status;
      }
    }
    if (employeeId) {
      query.employeeId = employeeId;
    }

    const leaveRequests = await LeaveRequest.find(query).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, leaveRequests });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// POST /api/leave-requests - Admin manually create a leave record
export async function POST(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const body = await req.json();
    const {
      employeeId,
      leaveType,
      startDate,
      endDate,
      reason,
      status,
      adminNote,
      driveUrl,
      isUnexpected,
      isQuotaExceeded,
    } = body;

    if (!employeeId || !startDate) {
      return NextResponse.json(
        { success: false, message: "Employee and Start Date are required." },
        { status: 400 }
      );
    }

    const emp = await Employee.findById(employeeId);
    if (!emp) {
      return NextResponse.json(
        { success: false, message: "Employee not found." },
        { status: 404 }
      );
    }

    const effectiveEndDate = endDate || startDate;
    if (effectiveEndDate < startDate) {
      return NextResponse.json(
        { success: false, message: "End Date cannot be earlier than Start Date." },
        { status: 400 }
      );
    }

    const effectiveStatus = status || "APPROVED";
    const unexpectedFlag =
      isUnexpected !== undefined
        ? Boolean(isUnexpected)
        : effectiveStatus === "UNEXPECTED" || leaveType === "UNEXPECTED LEAVE";

    const created = await (LeaveRequest as any).create({
      employeeId: String(emp._id),
      employeeEmail: emp.email.toLowerCase(),
      employeeName: emp.name,
      leaveType: leaveType || (unexpectedFlag ? "UNEXPECTED LEAVE" : "NORMAL"),
      startDate,
      endDate: effectiveEndDate,
      reason: reason || (unexpectedFlag ? "Unexpected Absence" : "Assigned by Admin"),
      status: effectiveStatus,
      adminNote: adminNote || "",
      driveUrl: driveUrl || "",
      isUnexpected: unexpectedFlag,
      isQuotaExceeded: Boolean(isQuotaExceeded),
      appliedAt: new Date(),
      reviewedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      message: "Leave record created successfully",
      leaveRequest: created,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// Helper function to auto-reevaluate pending leaves for an employee
async function autoReevaluatePendingLeaves(empId: string, empEmail: string) {
  const pendingLeaves = await (LeaveRequest as any).find({
    $or: [
      ...(empId ? [{ employeeId: empId }] : []),
      ...(empEmail ? [{ employeeEmail: empEmail }] : []),
    ],
    status: "PENDING",
  }).sort({ createdAt: 1 });

  if (!pendingLeaves || pendingLeaves.length === 0) return [];

  const activeLeaves = await (LeaveRequest as any).find({
    $or: [
      ...(empId ? [{ employeeId: empId }] : []),
      ...(empEmail ? [{ employeeEmail: empEmail }] : []),
    ],
    status: { $nin: ["REJECTED", "CANCELLED"] },
  });

  const updatedLeaves = [];

  for (const pLeave of pendingLeaves) {
    const start = new Date(pLeave.startDate);
    const targetMonth = start.getMonth();
    const targetYear = start.getFullYear();

    let monthUsedDays = 0;
    activeLeaves.forEach((l: any) => {
      const lId = l.id || l._id?.toString();
      const pId = pLeave.id || pLeave._id?.toString();
      if (lId === pId) return;
      if (l.status !== "APPROVED") return;

      const lStart = new Date(l.startDate);
      if (lStart.getMonth() === targetMonth && lStart.getFullYear() === targetYear) {
        const lEnd = new Date(l.endDate);
        const diff = lEnd.getTime() - lStart.getTime();
        const days = Math.max(1, Math.ceil(diff / (1000 * 3600 * 24)) + 1);
        monthUsedDays += days;
      }
    });

    const pEnd = new Date(pLeave.endDate);
    const pDiff = pEnd.getTime() - start.getTime();
    const pRequestedDays = Math.max(1, Math.ceil(pDiff / (1000 * 3600 * 24)) + 1);

    const monthlyQuota = 6;
    const remainingQuota = Math.max(0, monthlyQuota - monthUsedDays);

    if (pRequestedDays <= remainingQuota) {
      pLeave.status = "APPROVED";
      pLeave.isQuotaExceeded = false;
      pLeave.reviewedAt = new Date();
      pLeave.adminNote =
        (pLeave.adminNote ? pLeave.adminNote + " | " : "") +
        "Auto-approved via Quota Refund / Re-evaluation";
      await pLeave.save();
      updatedLeaves.push(pLeave);

      activeLeaves.push(pLeave);
    }
  }

  return updatedLeaves;
}

// PUT /api/leave-requests - Update leave status OR edit all leave details (type, dates, reason, employee, status, flags)
export async function PUT(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const body = await req.json();
    const id = String(body.id || "");
    let action = body.action;
    const adminNote = body.adminNote;

    // Resolve status from action or direct status field
    let newStatus = body.status;
    if (action) {
      if (action === "APPROVE") newStatus = "APPROVED";
      else if (action === "REJECT") newStatus = "REJECTED";
      else if (action === "CANCEL") newStatus = "CANCELLED";
      else if (action === "PENDING") newStatus = "PENDING";
      else if (action === "UNEXPECTED") newStatus = "UNEXPECTED";
    }

    // Handle virtual unexpected leave IDs generated on the calendar (e.g. "unexp_<empId>_<YYYY-MM-DD>")
    if (id.startsWith("unexp_")) {
      const parts = id.split("_");
      const fallbackEmpId = body.employeeId || parts[1];
      const fallbackDate = body.startDate || parts[2];

      const emp = fallbackEmpId ? await Employee.findById(fallbackEmpId) : null;
      if (!emp) {
        return NextResponse.json(
          { success: false, message: "Employee not found for this leave record." },
          { status: 404 }
        );
      }

      const effStatus = newStatus || "APPROVED";
      const effUnexpected =
        body.isUnexpected !== undefined
          ? Boolean(body.isUnexpected)
          : effStatus === "UNEXPECTED" || body.leaveType === "UNEXPECTED LEAVE";

      const upserted = await (LeaveRequest as any).findOneAndUpdate(
        {
          employeeId: String(emp._id),
          startDate: fallbackDate,
        },
        {
          employeeId: String(emp._id),
          employeeEmail: emp.email.toLowerCase(),
          employeeName: emp.name,
          leaveType: body.leaveType || (effUnexpected ? "UNEXPECTED LEAVE" : "NORMAL"),
          startDate: body.startDate || fallbackDate,
          endDate: body.endDate || body.startDate || fallbackDate,
          reason: body.reason ?? "Updated by Admin",
          status: effStatus,
          adminNote: adminNote ?? "",
          driveUrl: body.driveUrl ?? "",
          isUnexpected: effUnexpected,
          isQuotaExceeded: Boolean(body.isQuotaExceeded),
          reviewedAt: new Date(),
        },
        { new: true, upsert: true }
      );

      return NextResponse.json({
        success: true,
        message: "Leave record saved successfully",
        leaveRequest: upserted,
      });
    }

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Leave request ID is required." },
        { status: 400 }
      );
    }

    const existingLeave = await (LeaveRequest as any).findById(id);
    if (!existingLeave) {
      return NextResponse.json(
        { success: false, message: "Leave request not found" },
        { status: 404 }
      );
    }

    // Update employee if changed
    if (body.employeeId && String(body.employeeId) !== String(existingLeave.employeeId)) {
      const emp = await Employee.findById(body.employeeId);
      if (emp) {
        existingLeave.employeeId = String(emp._id);
        existingLeave.employeeEmail = emp.email.toLowerCase();
        existingLeave.employeeName = emp.name;
      }
    }

    if (body.leaveType !== undefined) existingLeave.leaveType = body.leaveType;
    if (body.startDate !== undefined) existingLeave.startDate = body.startDate;
    if (body.endDate !== undefined) existingLeave.endDate = body.endDate;
    if (body.reason !== undefined) existingLeave.reason = body.reason;
    if (body.driveUrl !== undefined) existingLeave.driveUrl = body.driveUrl;
    if (adminNote !== undefined) existingLeave.adminNote = adminNote;
    if (newStatus) existingLeave.status = newStatus;

    if (body.isUnexpected !== undefined) {
      existingLeave.isUnexpected = Boolean(body.isUnexpected);
    } else if (newStatus) {
      existingLeave.isUnexpected =
        newStatus === "UNEXPECTED" || existingLeave.leaveType === "UNEXPECTED LEAVE";
    }

    if (body.isQuotaExceeded !== undefined) {
      existingLeave.isQuotaExceeded = Boolean(body.isQuotaExceeded);
    }

    existingLeave.reviewedAt = new Date();
    const updatedLeave = await existingLeave.save();

    let autoApprovedLeaves: any[] = [];
    if (updatedLeave.status === "CANCELLED" || updatedLeave.status === "REJECTED") {
      autoApprovedLeaves = await autoReevaluatePendingLeaves(
        updatedLeave.employeeId,
        updatedLeave.employeeEmail
      );
    }

    // Trigger email notification if status was changed via action
    if (action && updatedLeave.employeeEmail) {
      sendLeaveRequestStatusEmail({
        toEmail: updatedLeave.employeeEmail,
        employeeName: updatedLeave.employeeName || "Employee",
        leaveType: updatedLeave.leaveType,
        startDate: updatedLeave.startDate,
        endDate: updatedLeave.endDate,
        status: updatedLeave.status as any,
        adminNote: adminNote || "",
      }).catch((err) => console.error("Failed to send leave status email:", err));
    }

    return NextResponse.json({
      success: true,
      message: "Leave request updated successfully",
      leaveRequest: updatedLeave,
      autoApprovedLeavesCount: autoApprovedLeaves.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/leave-requests?id=xxx - Admin delete leave request
export async function DELETE(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Leave request ID is required." },
        { status: 400 }
      );
    }

    if (id.startsWith("unexp_")) {
      return NextResponse.json({
        success: true,
        message: "Virtual unexpected leave cleared",
      });
    }

    const deleted = await (LeaveRequest as any).findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Leave request not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Leave request deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
