import Attendance from "@/models/Attendance";
import LeaveRequest from "@/models/LeaveRequest";
import Employee from "@/models/Employee";

interface LeaveItem {
  empId: string;
  empEmail: string;
  startDate: string;
  endDate: string;
}

// In-memory cache to throttle repeated unexpected leaves sync operations for the same employee
const lastSyncMap = new Map<string, number>();
const SYNC_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes cooldown per employee

export async function syncUnexpectedLeavesToDatabase(employeeList: any[], force = false) {
  try {
    if (!employeeList || employeeList.length === 0) return;

    const nowMs = Date.now();
    const targetEmployees = force
      ? employeeList
      : employeeList.filter((emp) => {
          const key = String(emp?._id || emp?.id || emp?.email || "");
          if (!key) return true;
          const last = lastSyncMap.get(key) || 0;
          return nowMs - last > SYNC_COOLDOWN_MS;
        });

    if (targetEmployees.length === 0) return;

    targetEmployees.forEach((emp) => {
      const key = String(emp?._id || emp?.id || emp?.email || "");
      if (key) lastSyncMap.set(key, nowMs);
    });

    const now = new Date();
    const todayStr = now.toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
    const colomboHour = parseInt(
      new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Colombo",
        hour: "2-digit",
        hour12: false,
      }).format(now),
      10
    );

    // If current time in Colombo is 17:00 (5 PM) or later, today is included as a work day to sync.
    // Otherwise, check past working days up to yesterday.
    let syncCutoffDateStr = todayStr;
    if (colomboHour < 17) {
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      syncCutoffDateStr = yesterday.toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
    }

    const empIds: string[] = [];
    const empEmails: string[] = [];
    targetEmployees.forEach((emp) => {
      if (emp?._id || emp?.id) empIds.push(String(emp._id || emp.id));
      if (emp?.email) empEmails.push(String(emp.email).toLowerCase());
    });

    const queryConditions: any[] = [];
    if (empIds.length > 0) queryConditions.push({ employeeId: { $in: empIds } });
    if (empEmails.length > 0) queryConditions.push({ employeeEmail: { $in: empEmails } });

    if (queryConditions.length === 0) return;

    // Fast bulk fetch existing records upfront
    const [allAttendances, allLeaves] = await Promise.all([
      (Attendance as any).find({ $or: queryConditions }, "employeeId employeeEmail workDate").lean(),
      (LeaveRequest as any).find({ $or: queryConditions }, "employeeId employeeEmail startDate endDate").lean(),
    ]);

    const attSet = new Set<string>();
    allAttendances.forEach((a: any) => {
      if (a.workDate) {
        if (a.employeeId) attSet.add(`${a.employeeId}_${a.workDate}`);
        if (a.employeeEmail) attSet.add(`${a.employeeEmail.toLowerCase()}_${a.workDate}`);
      }
    });

    const leaveListByEmp: LeaveItem[] = allLeaves.map((l: any) => ({
      empId: l.employeeId ? String(l.employeeId) : "",
      empEmail: l.employeeEmail ? String(l.employeeEmail).toLowerCase() : "",
      startDate: l.startDate,
      endDate: l.endDate,
    }));

    const leavesToCreate: any[] = [];

    for (const emp of targetEmployees) {
      if (!emp) continue;
      const empIdStr = String(emp._id || emp.id || "");
      const empEmail = String(emp.email || "").toLowerCase();
      const empName = emp.name || "Employee";

      let regDateInput = emp.createdAt || emp.joinedDate || emp.created_at;
      if (!regDateInput && (empIdStr || empEmail)) {
        try {
          const dbEmp = await (Employee as any).findOne({
            $or: [
              ...(empIdStr && empIdStr !== "undefined" ? [{ _id: empIdStr }] : []),
              ...(empEmail ? [{ email: empEmail }] : []),
            ],
          }, "createdAt created_at joinedDate").lean();
          if (dbEmp) {
            regDateInput = dbEmp.createdAt || dbEmp.joinedDate || dbEmp.created_at;
          }
        } catch (e) {
          console.error("Error looking up employee reg date:", e);
        }
      }

      let regDateStr = "";
      let regHour = 0;

      if (regDateInput) {
        try {
          const dObj = new Date(regDateInput);
          regDateStr = dObj.toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
          regHour = parseInt(
            new Intl.DateTimeFormat("en-US", {
              timeZone: "Asia/Colombo",
              hour: "2-digit",
              hour12: false,
            }).format(dObj),
            10
          );
        } catch {
          regDateStr = "";
        }
      }

      if (!regDateStr) {
        const d30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        regDateStr = d30.toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
        regHour = 0;
      }

      // Cleanup unexpected leaves strictly BEFORE registration date
      const cleanupConditions: any[] = [];
      if (empIdStr && empIdStr !== "undefined") cleanupConditions.push({ employeeId: empIdStr });
      if (empEmail) cleanupConditions.push({ employeeEmail: empEmail });

      if (cleanupConditions.length > 0 && regDateStr) {
        await (LeaveRequest as any).deleteMany({
          $or: cleanupConditions,
          status: "UNEXPECTED",
          startDate: { $lt: regDateStr },
        });
      }

      const dateParts = regDateStr.split("-").map(Number);
      if (dateParts.length !== 3 || dateParts.some(isNaN)) continue;

      const [y, m, d] = dateParts;
      // Rule: If registered at or after 10:00 AM (regHour >= 10), required attendance starts NEXT day (d + 1).
      // If registered before 10:00 AM (e.g. 6:00 AM), required attendance starts SAME day (d).
      const startOffsetDays = regHour >= 10 ? 1 : 0;
      const startSyncDate = new Date(y, m - 1, d + startOffsetDays);
      const endDate = new Date(syncCutoffDateStr);

      if (isNaN(startSyncDate.getTime()) || startSyncDate > endDate) continue;

      const curr = new Date(startSyncDate);
      while (curr <= endDate) {
        const dateStr = curr.toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
        const dayOfWeek = curr.getDay(); // 0 = Sun, 6 = Sat
        const isWorkingDay = dayOfWeek !== 0 && dayOfWeek !== 6;

        if (isWorkingDay) {
          const hasAtt =
            (empIdStr && attSet.has(`${empIdStr}_${dateStr}`)) ||
            (empEmail && attSet.has(`${empEmail}_${dateStr}`));

          const hasLeave = leaveListByEmp.some(
            (l: LeaveItem) =>
              ((empIdStr && l.empId === empIdStr) || (empEmail && l.empEmail === empEmail)) &&
              dateStr >= l.startDate &&
              dateStr <= l.endDate
          );

          if (!hasAtt && !hasLeave) {
            leavesToCreate.push({
              employeeId: empIdStr,
              employeeEmail: empEmail,
              employeeName: empName,
              leaveType: "UNEXPECTED LEAVE",
              startDate: dateStr,
              endDate: dateStr,
              reason: "Unexcused Absence (No attendance marked & no leave requested)",
              status: "UNEXPECTED",
              isUnexpected: true,
              adminNote: "Automatically saved to database as unexpected leave due to unexcused absence",
              appliedAt: new Date(`${dateStr}T00:00:00.000Z`),
            });
            if (empIdStr) attSet.add(`${empIdStr}_${dateStr}`);
            if (empEmail) attSet.add(`${empEmail}_${dateStr}`);
          }
        }
        curr.setDate(curr.getDate() + 1);
      }
    }

    if (leavesToCreate.length > 0) {
      await LeaveRequest.insertMany(leavesToCreate);
    }
  } catch (err) {
    console.error("Error auto-syncing unexpected leaves to database:", err);
  }
}
