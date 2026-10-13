import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Employee from "@/models/Employee";
import Attendance from "@/models/Attendance";
import WorkLog from "@/models/WorkLog";
import CommitLog from "@/models/CommitLog";
import { sendShiftReminderEmail } from "@/lib/mailer";
import { verifyAdminRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
};

function getColomboTodayDate(): string {
  const options: Intl.DateTimeFormatOptions = {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  };
  const formatter = new Intl.DateTimeFormat("en-CA", options);
  return formatter.format(new Date());
}

function isColomboWeekday(date: Date = new Date()): boolean {
  const dayStr = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Colombo", weekday: "short" }).format(date);
  return !["Sat", "Sun"].includes(dayStr);
}

// POST /api/reminders - Dispatch Morning or Evening Shift Reminders
export async function POST(req: NextRequest) {
  try {
    const { user, errorResponse } = await verifyAdminRequest(req);
    if (errorResponse) return errorResponse;

    await connectToDatabase();
    const body = await req.json().catch(() => ({}));
    const type = body.type === "EVENING_4PM" ? "EVENING_4PM" : "MORNING_9AM";
    const targetEmployeeId = body.employeeId;
    const overrideWeekend = Boolean(body.overrideWeekend);

    if (!isColomboWeekday() && !overrideWeekend) {
      return NextResponse.json({
        success: false,
        isWeekend: true,
        message: "Shift Reminders are active on Weekdays (Monday to Friday) only. Today is a weekend.",
        sentCount: 0,
      });
    }

    let employees = [];
    if (targetEmployeeId) {
      const emp = await (Employee.findById as any)(targetEmployeeId);
      if (emp) employees = [emp];
    } else {
      employees = await (Employee.find as any)({});
    }

    if (!employees || employees.length === 0) {
      return NextResponse.json({
        success: false,
        message: "No employees found to send reminder emails.",
        sentCount: 0,
      });
    }

    const results = [];
    for (const emp of employees) {
      if (emp.email) {
        try {
          await sendShiftReminderEmail({
            type,
            toEmail: emp.email,
            name: emp.name || "Team Member",
          });
          results.push({ name: emp.name, email: emp.email, status: "SUCCESS" });
        } catch (err: any) {
          console.error(`Failed to send ${type} reminder to ${emp.email}:`, err);
          results.push({ name: emp.name, email: emp.email, status: "FAILED", error: err.message });
        }
      }
    }

    const successCount = results.filter((r) => r.status === "SUCCESS").length;

    return NextResponse.json({
      success: true,
      message: `Successfully dispatched ${type} reminder emails to ${successCount} employee(s).`,
      type,
      totalEmployees: employees.length,
      successCount,
      details: results,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// GET /api/reminders - Check employee work status or trigger manual dispatch
export async function GET(req: NextRequest) {
  const { user, errorResponse } = await verifyAdminRequest(req);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const action = searchParams.get("action");
  const typeParam = searchParams.get("type");
  const type = typeParam === "EVENING_4PM" ? "EVENING_4PM" : "MORNING_9AM";

  try {
    await connectToDatabase();
    const todayStr = getColomboTodayDate();
    const isWeekday = isColomboWeekday();

    // 1. ACTION = checkStatus -> Manual check of development employees work status today
    if (action === "checkStatus") {
      const employees = await (Employee.find as any)({}).lean();
      const attendances = await (Attendance.find as any)({ workDate: todayStr }).lean();
      const workLogs = await (WorkLog.find as any)({ workDate: todayStr }).lean();
      const commits = await (CommitLog.find as any)({ workDate: todayStr }).lean();

      const devStatusList = employees.map((emp: any) => {
        const empId = emp._id?.toString() || emp.id;
        const empEmail = (emp.email || "").toLowerCase();

        const att = attendances.find(
          (a: any) => a.employeeId === empId || (a.employeeEmail && a.employeeEmail.toLowerCase() === empEmail)
        );
        const empLogs = workLogs.filter(
          (w: any) => w.employeeId === empId || (w.employeeEmail && w.employeeEmail.toLowerCase() === empEmail)
        );
        const empCommits = commits.filter(
          (c: any) => c.employeeId === empId || (c.employeeEmail && c.employeeEmail.toLowerCase() === empEmail)
        );

        return {
          id: empId,
          name: emp.name,
          email: emp.email,
          position: emp.position || emp.role || "Developer",
          department: emp.category || emp.department || "Development",
          isCheckedIn: Boolean(att && att.checkInTime),
          checkInTime: att?.checkInTime || null,
          checkOutTime: att?.checkOutTime || null,
          workLogsCount: empLogs.length,
          commitsCount: empCommits.length,
          isWorkingNow: Boolean(att && att.checkInTime && !att.checkOutTime),
        };
      });

      return NextResponse.json({
        success: true,
        todayDate: todayStr,
        isWeekday,
        isWeekend: !isWeekday,
        shiftSchedule: {
          morningReminder: "09:00 AM (Work starts 10:00 AM)",
          eveningReminder: "04:00 PM (Work ends 05:00 PM)",
          checkInWindow: "10:00 AM - 12:00 PM",
          operatingDays: "Weekdays Only (Monday to Friday)",
        },
        devStatusList,
      });
    }

    // 2. DEFAULT GET -> Manual test dispatch of shift reminder emails
    const employees = await (Employee.find as any)({});

    if (!employees || employees.length === 0) {
      return NextResponse.json({
        success: false,
        message: "No employees found in database.",
        sentCount: 0,
      });
    }

    const results = [];
    for (const emp of employees) {
      if (emp.email) {
        try {
          await sendShiftReminderEmail({
            type,
            toEmail: emp.email,
            name: emp.name || "Team Member",
          });
          results.push({ name: emp.name, email: emp.email, status: "SUCCESS" });
        } catch (err: any) {
          console.error(`Failed to send ${type} reminder to ${emp.email}:`, err);
          results.push({ name: emp.name, email: emp.email, status: "FAILED", error: err.message });
        }
      }
    }

    const successCount = results.filter((r) => r.status === "SUCCESS").length;

    return NextResponse.json({
      success: true,
      message: `Dispatched ${type} reminder emails to ${successCount} employee(s).`,
      type,
      totalEmployees: employees.length,
      successCount,
      details: results,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
