import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Attendance from "@/models/Attendance";
import LeaveRequest from "@/models/LeaveRequest";
import Employee from "@/models/Employee";
import { getAuthUser } from "@/lib/auth";
import mongoose from "mongoose";

import { syncUnexpectedLeavesToDatabase } from "@/lib/syncUnexpectedLeaves";

export const dynamic = "force-dynamic";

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
    const employeeId = searchParams.get("employeeId");

    const attendanceQuery: any = {};
    const leaveQuery: any = {};

    let targetEmployees: any[] = [];

    if (employeeId && employeeId !== "ALL") {
      let emp = null;
      if (mongoose.Types.ObjectId.isValid(employeeId)) {
        emp = await Employee.findById(employeeId);
      } else {
        emp = await Employee.findOne({ email: employeeId.toLowerCase() });
      }

      if (emp) {
        targetEmployees = [emp];
        const empIdStr = String(emp._id);
        const empEmail = emp.email.toLowerCase();

        const orConditions: any[] = [
          { employeeId: empIdStr },
          { employeeEmail: empEmail },
          { employeeEmail: new RegExp(`^${empEmail.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')}$`, "i") }
        ];

        if (mongoose.Types.ObjectId.isValid(empIdStr)) {
          orConditions.push({ employeeId: new mongoose.Types.ObjectId(empIdStr) });
        }

        attendanceQuery.$or = orConditions;
        leaveQuery.$or = orConditions;
      } else {
        attendanceQuery.employeeId = employeeId;
        leaveQuery.employeeId = employeeId;
      }
    } else {
      targetEmployees = await Employee.find({});
    }

    // Automatically sync and save any missing unexpected leaves to MongoDB
    if (targetEmployees.length > 0) {
      await syncUnexpectedLeavesToDatabase(targetEmployees);
    }

    const [attendanceRecords, leaveRecords] = await Promise.all([
      Attendance.find(attendanceQuery).sort({ workDate: -1 }),
      LeaveRequest.find(leaveQuery).sort({ startDate: -1 }),
    ]);

    return NextResponse.json({
      success: true,
      attendance: attendanceRecords,
      leaves: leaveRecords,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
