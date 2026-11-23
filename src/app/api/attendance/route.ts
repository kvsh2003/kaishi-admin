import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Attendance from "@/models/Attendance";
import Employee from "@/models/Employee";
import { getAuthUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// POST /api/attendance - Admin manually add attendance record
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
      workDate,
      status,
      checkInTime,
      checkOutTime,
      approvedSelfStudyMinutes,
      note,
    } = body;

    if (!employeeId || !workDate) {
      return NextResponse.json(
        { success: false, message: "Employee ID and Work Date are required." },
        { status: 400 }
      );
    }

    if (checkInTime && checkOutTime) {
      if (new Date(checkOutTime) <= new Date(checkInTime)) {
        return NextResponse.json(
          { success: false, message: "Check-out time must be later than check-in time." },
          { status: 400 }
        );
      }
    }

    const emp = await Employee.findById(employeeId);
    if (!emp) {
      return NextResponse.json(
        { success: false, message: "Employee not found." },
        { status: 404 }
      );
    }

    // Check if attendance record already exists for this date
    const existing = await Attendance.findOne({
      employeeId: String(emp._id),
      workDate,
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: `Attendance record for ${emp.name} on ${workDate} already exists.` },
        { status: 400 }
      );
    }

    const newRecord = await Attendance.create({
      employeeId: String(emp._id),
      employeeEmail: emp.email.toLowerCase(),
      employeeName: emp.name,
      workDate,
      checkInTime: checkInTime ? new Date(checkInTime) : new Date(),
      checkOutTime: checkOutTime ? new Date(checkOutTime) : null,
      status: status || "COMPLETED",
      approvedSelfStudyMinutes: Number(approvedSelfStudyMinutes) || 0,
      breaks: [],
      auditLog: [
        {
          action: "ADMIN_MANUAL_CREATE",
          performedBy: authUser.name || authUser.email,
          timestamp: new Date(),
          details: note || "Manually created by Admin",
        },
      ],
    });

    return NextResponse.json({
      success: true,
      message: "Attendance record created successfully",
      record: newRecord,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/attendance - Admin update attendance record (all fields editable)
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
    const {
      id,
      employeeId,
      workDate,
      status,
      checkInTime,
      checkOutTime,
      approvedSelfStudyMinutes,
      note,
    } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Attendance record ID is required." },
        { status: 400 }
      );
    }

    const record = await Attendance.findById(id);
    if (!record) {
      return NextResponse.json(
        { success: false, message: "Attendance record not found." },
        { status: 404 }
      );
    }

    // If employeeId is changed, update employee details
    if (employeeId && String(employeeId) !== String(record.employeeId)) {
      const emp = await Employee.findById(employeeId);
      if (emp) {
        record.employeeId = String(emp._id);
        record.employeeEmail = emp.email.toLowerCase();
        record.employeeName = emp.name;
      }
    }

    if (workDate) {
      record.workDate = workDate;
    }

    const effCheckIn =
      checkInTime !== undefined
        ? checkInTime
          ? new Date(checkInTime)
          : null
        : record.checkInTime;
    const effCheckOut =
      checkOutTime !== undefined
        ? checkOutTime
          ? new Date(checkOutTime)
          : null
        : record.checkOutTime;

    if (effCheckIn && effCheckOut && effCheckOut <= effCheckIn) {
      return NextResponse.json(
        { success: false, message: "Check-out time must be later than check-in time." },
        { status: 400 }
      );
    }

    if (status) record.status = status;
    if (checkInTime !== undefined) record.checkInTime = effCheckIn;
    if (checkOutTime !== undefined) record.checkOutTime = effCheckOut;
    if (approvedSelfStudyMinutes !== undefined) {
      record.approvedSelfStudyMinutes = Number(approvedSelfStudyMinutes) || 0;
    }

    record.auditLog.push({
      action: "ADMIN_MANUAL_UPDATE",
      performedBy: authUser.name || authUser.email,
      timestamp: new Date(),
      details: note || "Updated by Admin",
    });

    await record.save();

    return NextResponse.json({
      success: true,
      message: "Attendance record updated successfully",
      record,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/attendance?id=xxx - Admin delete attendance record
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
        { success: false, message: "Attendance record ID is required." },
        { status: 400 }
      );
    }

    const deleted = await Attendance.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Attendance record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Attendance record deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
