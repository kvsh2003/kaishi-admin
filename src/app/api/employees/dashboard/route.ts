import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Employee from "@/models/Employee";
import Attendance from "@/models/Attendance";
import OngoingProject from "@/models/OngoingProject";
import LeaveRequest from "@/models/LeaveRequest";
import TaskItem from "@/models/TaskItem";
import { getAuthUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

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
    const employeeId = searchParams.get("employeeId") || searchParams.get("id");
    const email = searchParams.get("email");

    if (!employeeId && !email) {
      return NextResponse.json(
        { success: false, message: "employeeId or email parameter is required" },
        { status: 400 }
      );
    }

    let employee = null;
    if (employeeId) {
      employee = await Employee.findById(employeeId).select("-password");
    }
    if (!employee && email) {
      employee = await Employee.findOne({ email: email.toLowerCase() }).select("-password");
    }

    if (!employee) {
      return NextResponse.json(
        { success: false, message: "Employee not found" },
        { status: 404 }
      );
    }

    const empIdStr = String(employee._id);
    const empEmail = employee.email || "";
    const empName = employee.name || "";
    const emailRegex = new RegExp(`^${empEmail.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&")}$`, "i");

    const empQueryFilter = {
      $or: [
        { employeeId: empIdStr },
        { employeeId: employee._id },
        { employeeEmail: emailRegex },
      ],
    };

    // Fetch attendance history
    const attendanceRecords = await Attendance.find(empQueryFilter).sort({ workDate: -1 });

    // Fetch assigned projects
    const assignedProjects = await OngoingProject.find({
      assignedEmployees: {
        $in: [empIdStr, empEmail, empName, String(employee._id)],
      },
    }).sort({ updatedAt: -1 });

    // Auto-sync any missing unexpected leaves to database
    const { syncUnexpectedLeavesToDatabase } = await import("@/lib/syncUnexpectedLeaves");
    await syncUnexpectedLeavesToDatabase([employee]);

    // Fetch leave requests
    const leaveRequests = await LeaveRequest.find(empQueryFilter).sort({ createdAt: -1 });

    // Fetch employee tasks from TaskItem model
    const tasks = await TaskItem.find(empQueryFilter).sort({ createdAt: -1 });

    // Fetch work logs
    const WorkLog = (await import("@/models/WorkLog")).default;
    const workLogs = await WorkLog.find(empQueryFilter).sort({ createdAt: -1 });

    // Fetch commit logs
    const CommitLog = (await import("@/models/CommitLog")).default;
    const commitLogs = await CommitLog.find(empQueryFilter).sort({ createdAt: -1 });

    // Calculate Summary statistics
    const totalDaysWorked = attendanceRecords.filter(
      (rec) => rec.status === "COMPLETED" || rec.checkInTime
    ).length;

    let totalCreditedMinutes = 0;
    attendanceRecords.forEach((rec) => {
      let netMs = 0;
      if (rec.checkInTime && rec.checkOutTime) {
        let grossMs = new Date(rec.checkOutTime).getTime() - new Date(rec.checkInTime).getTime();
        let breakMs = 0;
        if (rec.breaks && Array.isArray(rec.breaks)) {
          rec.breaks.forEach((b: any) => {
            if (b.startTime && b.endTime) {
              breakMs += new Date(b.endTime).getTime() - new Date(b.startTime).getTime();
            }
          });
        }
        netMs = Math.max(0, grossMs - breakMs);
      }
      const selfStudyMs = (rec.approvedSelfStudyMinutes || 0) * 60 * 1000;
      totalCreditedMinutes += Math.round((netMs + selfStudyMs) / (60 * 1000));
    });

    const totalHoursCredited = (totalCreditedMinutes / 60).toFixed(1);

    return NextResponse.json({
      success: true,
      employee,
      attendance: attendanceRecords,
      projects: assignedProjects,
      leaveRequests,
      tasks,
      workLogs,
      commitLogs,
      stats: {
        totalDaysWorked,
        totalHoursCredited,
        activeProjectsCount: assignedProjects.length,
        pendingLeavesCount: leaveRequests.filter((l) => l.status === "PENDING").length,
        tasksCount: tasks.length,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
