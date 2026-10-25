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

function calculateWorkDays(startDateStr: string, endDateStr: string): number {
  if (!startDateStr || !endDateStr || startDateStr > endDateStr) return 0;
  let count = 0;
  const [sy, sm, sd] = startDateStr.split("-").map(Number);
  const [ey, em, ed] = endDateStr.split("-").map(Number);
  if (isNaN(sy) || isNaN(sm) || isNaN(sd) || isNaN(ey) || isNaN(em) || isNaN(ed)) return 0;

  const cur = new Date(Date.UTC(sy, sm - 1, sd));
  const end = new Date(Date.UTC(ey, em - 1, ed));
  while (cur <= end) {
    const day = cur.getUTCDay();
    if (day !== 0 && day !== 6) count++;
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return count;
}

function calculateMonthWorkDays(
  startDateStr: string,
  endDateStr: string,
  targetYear: number,
  targetMonth: number
): number {
  if (!startDateStr || !endDateStr || startDateStr > endDateStr) return 0;
  const mStr = String(targetMonth + 1).padStart(2, "0");
  const daysInMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  const monthStartStr = `${targetYear}-${mStr}-01`;
  const monthEndStr = `${targetYear}-${mStr}-${String(daysInMonth).padStart(2, "0")}`;

  const effectiveStart = startDateStr < monthStartStr ? monthStartStr : startDateStr;
  const effectiveEnd = endDateStr > monthEndStr ? monthEndStr : endDateStr;

  if (effectiveStart > effectiveEnd) return 0;
  return calculateWorkDays(effectiveStart, effectiveEnd);
}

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

    // Calculate comprehensive Leave Statistics
    const TOTAL_MONTHLY_QUOTA = 6;
    const now = new Date();
    const colomboYear = parseInt(
      new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Colombo", year: "numeric" }).format(now),
      10
    );
    const colomboMonth = parseInt(
      new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Colombo", month: "numeric" }).format(now),
      10
    ) - 1; // 0-indexed
    const todayColomboDate = parseInt(
      new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Colombo", day: "numeric" }).format(now),
      10
    );

    const daysInMonth = new Date(colomboYear, colomboMonth + 1, 0).getDate();
    let totalWorkDaysInMonth = 0;
    let remainingWorkDaysFromToday = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const dayDate = new Date(Date.UTC(colomboYear, colomboMonth, d));
      const dayOfWeek = dayDate.getUTCDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        totalWorkDaysInMonth++;
        if (d >= todayColomboDate) {
          remainingWorkDaysFromToday++;
        }
      }
    }

    const effectiveQuota = Math.min(TOTAL_MONTHLY_QUOTA, remainingWorkDaysFromToday);

    let approvedDaysThisMonth = 0;
    let totalApprovedDaysAllTime = 0;
    let approvedCount = 0;

    let unexpectedDaysThisMonth = 0;
    let totalUnexpectedDaysAllTime = 0;
    let unexpectedCount = 0;

    let overdueQuotaExceededCount = 0;

    let pendingCount = 0;
    let pendingDaysThisMonth = 0;
    let totalPendingDays = 0;

    let rejectedCount = 0;
    let totalRejectedDays = 0;

    leaveRequests.forEach((req: any) => {
      const isUnexp =
        req.status === "UNEXPECTED" ||
        req.isUnexpected === true ||
        req.leaveType === "UNEXPECTED LEAVE";
      const isExceeded =
        req.isQuotaExceeded === true || req.status === "EXCEEDED_QUOTA";

      if (isExceeded) {
        overdueQuotaExceededCount++;
      }

      const totalDays = calculateWorkDays(req.startDate, req.endDate);
      const monthDays = calculateMonthWorkDays(req.startDate, req.endDate, colomboYear, colomboMonth);

      if (isUnexp) {
        unexpectedCount++;
        totalUnexpectedDaysAllTime += totalDays;
        unexpectedDaysThisMonth += monthDays;
      } else if (req.status === "APPROVED") {
        approvedCount++;
        totalApprovedDaysAllTime += totalDays;
        approvedDaysThisMonth += monthDays;
      } else if (req.status === "PENDING") {
        pendingCount++;
        totalPendingDays += totalDays;
        pendingDaysThisMonth += monthDays;
      } else if (req.status === "REJECTED") {
        rejectedCount++;
        totalRejectedDays += totalDays;
      }
    });

    const usedDaysThisMonth = approvedDaysThisMonth + unexpectedDaysThisMonth;
    const remainingDaysThisMonth = Math.max(0, TOTAL_MONTHLY_QUOTA - usedDaysThisMonth);
    const effectiveRemainingDays = Math.max(0, effectiveQuota - usedDaysThisMonth);

    const currentMonthLabel = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Colombo",
      month: "long",
      year: "numeric",
    }).format(now);

    const leaveStats = {
      baseQuota: TOTAL_MONTHLY_QUOTA,
      effectiveQuota,
      takenDaysThisMonth: approvedDaysThisMonth,
      totalApprovedDaysAllTime,
      approvedCount,
      unexpectedDaysThisMonth,
      totalUnexpectedDaysAllTime,
      unexpectedCount,
      overdueQuotaExceededCount,
      totalOverdueOrUnexpectedDays: totalUnexpectedDaysAllTime,
      usedDaysThisMonth,
      remainingDaysThisMonth,
      effectiveRemainingDays,
      pendingCount,
      pendingDaysThisMonth,
      totalPendingDays,
      rejectedCount,
      totalRejectedDays,
      totalWorkDaysInMonth,
      remainingWorkDaysFromToday,
      currentMonthLabel,
    };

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
        pendingLeavesCount: pendingCount,
        tasksCount: tasks.length,
        leaveStats,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
