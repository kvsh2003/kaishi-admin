import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import LeaveRequest from "@/models/LeaveRequest";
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
      pLeave.adminNote = (pLeave.adminNote ? pLeave.adminNote + " | " : "") + "Auto-approved via Quota Refund / Re-evaluation";
      await pLeave.save();
      updatedLeaves.push(pLeave);

      activeLeaves.push(pLeave);
    }
  }

  return updatedLeaves;
}

// PUT /api/leave-requests - Accept (APPROVE), Reject (REJECT), or Cancel (CANCEL) leave request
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
    const id = body.id;
    let action = body.action;
    const adminNote = body.adminNote || "";

    if (!action && body.status) {
      if (body.status === "APPROVED") action = "APPROVE";
      else if (body.status === "REJECTED") action = "REJECT";
      else if (body.status === "CANCELLED") action = "CANCEL";
      else if (body.status === "PENDING") action = "PENDING";
    }

    if (!id || !action || !["APPROVE", "REJECT", "CANCEL", "PENDING"].includes(action)) {
      return NextResponse.json(
        { success: false, message: "Invalid request. Valid id and action ('APPROVE' | 'REJECT' | 'CANCEL' | 'PENDING') or status are required." },
        { status: 400 }
      );
    }

    let newStatus = "APPROVED";
    if (action === "REJECT") newStatus = "REJECTED";
    if (action === "CANCEL") newStatus = "CANCELLED";
    if (action === "PENDING") newStatus = "PENDING";

    const updatedLeave = await (LeaveRequest as any).findByIdAndUpdate(
      id,
      {
        status: newStatus,
        adminNote: adminNote || "",
        reviewedAt: new Date(),
      },
      { new: true }
    );

    if (!updatedLeave) {
      return NextResponse.json(
        { success: false, message: "Leave request not found" },
        { status: 404 }
      );
    }

    let autoApprovedLeaves: any[] = [];
    if (newStatus === "CANCELLED" || newStatus === "REJECTED") {
      autoApprovedLeaves = await autoReevaluatePendingLeaves(
        updatedLeave.employeeId,
        updatedLeave.employeeEmail
      );
    }

    // Trigger email notification to employee
    if (updatedLeave.employeeEmail) {
      sendLeaveRequestStatusEmail({
        toEmail: updatedLeave.employeeEmail,
        employeeName: updatedLeave.employeeName || "Employee",
        leaveType: updatedLeave.leaveType,
        startDate: updatedLeave.startDate,
        endDate: updatedLeave.endDate,
        status: newStatus as any,
        adminNote: adminNote || "",
      }).catch((err) => console.error("Failed to send leave status email:", err));
    }

    return NextResponse.json({
      success: true,
      message: `Leave request status updated to ${newStatus.toLowerCase()} successfully`,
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
