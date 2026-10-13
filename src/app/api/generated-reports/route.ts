import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Report from "@/models/Report";
import { verifyAdminRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const { user: authUser, errorResponse } = await verifyAdminRequest(req);
    if (errorResponse || !authUser) {
      return errorResponse || NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const { searchParams } = new URL(req.url);

    const search = searchParams.get("search") || "";
    const reportType = searchParams.get("type");
    const status = searchParams.get("status");
    const employee = searchParams.get("employee") || searchParams.get("employeeId");

    let filter: any = {};

    if (reportType && reportType !== "ALL" && reportType.trim() !== "") {
      filter.reportType = reportType;
    }

    if (status && status !== "ALL" && status.trim() !== "") {
      filter.status = status;
    }

    if (employee && employee !== "ALL" && employee.trim() !== "") {
      const empReg = new RegExp(employee.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { employeeId: employee },
        { employeeEmail: empReg },
        { employeeName: empReg },
      ];
    }

    if (search) {
      const searchRegex = new RegExp(search, "i");
      const searchConditions = [
        { employeeName: searchRegex },
        { employeeEmail: searchRegex },
        { reportTitle: searchRegex },
        { periodIdentifier: searchRegex },
      ];
      if (filter.$or) {
        filter = {
          $and: [
            { $or: filter.$or },
            { $or: searchConditions },
          ],
          ...(filter.reportType ? { reportType: filter.reportType } : {}),
          ...(filter.status ? { status: filter.status } : {}),
        };
      } else {
        filter.$or = searchConditions;
      }
    }

    const rawReports = await (Report as any).find(filter).sort({ updatedAt: -1, createdAt: -1 }).lean();

    const reports = rawReports.map((r: any) => ({
      ...r,
      id: r._id.toString(),
      reportId: r._id.toString(),
      time: r.updatedAt ? new Date(r.updatedAt).toISOString() : r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
    }));

    return NextResponse.json(
      {
        success: true,
        count: reports.length,
        reports,
      },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (error: any) {
    console.error("Error fetching generated reports:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch reports" },
      { status: 500, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { user: authUser, errorResponse } = await verifyAdminRequest(req);
    if (errorResponse || !authUser) {
      return errorResponse || NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const body = await req.json();

    const { reportId, status, ctoDecision, comments } = body;

    if (!reportId) {
      return NextResponse.json({ success: false, message: "Report ID is required" }, { status: 400 });
    }

    const report = await (Report as any).findById(reportId);
    if (!report) {
      return NextResponse.json({ success: false, message: "Report not found" }, { status: 404 });
    }

    const newStatus = status || (ctoDecision === "APPROVED" ? "APPROVED" : ctoDecision === "CHANGES_REQUESTED" ? "CHANGES_REQUESTED" : report.status);

    report.status = newStatus;
    report.ctoDecision = ctoDecision || (newStatus === "APPROVED" ? "APPROVED" : "CHANGES_REQUESTED");
    report.ctoComments = comments !== undefined ? comments : report.ctoComments;
    report.approvedBy = authUser.name || "Admin Operations";
    if (newStatus === "APPROVED") {
      report.approvedAt = new Date();
    }

    await report.save();

    return NextResponse.json(
      {
        success: true,
        message: `Report status updated to ${newStatus}`,
        report: {
          ...report.toObject(),
          id: report._id.toString(),
          reportId: report._id.toString(),
        },
      },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (error: any) {
    console.error("Error updating report status:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to update report" },
      { status: 500, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  }
}
