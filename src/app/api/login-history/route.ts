import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import LoginHistory from "@/models/LoginHistory";
import { getAuthUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

// GET /api/login-history - Fetch all employee login logs with filter support
export async function GET(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized Admin" },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || "";
    const date = searchParams.get("date") || "";

    let query: any = {};

    if (search.trim()) {
      const q = search.trim();
      query.$or = [
        { employeeName: { $regex: q, $options: "i" } },
        { employeeEmail: { $regex: q, $options: "i" } },
        { role: { $regex: q, $options: "i" } },
        { position: { $regex: q, $options: "i" } },
      ];
    }

    if (role.trim() && role !== "ALL") {
      query.role = { $regex: role.trim(), $options: "i" };
    }

    if (date.trim()) {
      const startOfDay = new Date(`${date}T00:00:00.000Z`);
      const endOfDay = new Date(`${date}T23:59:59.999Z`);
      query.loginAt = { $gte: startOfDay, $lte: endOfDay };
    }

    const history = await LoginHistory.find(query)
      .sort({ loginAt: -1, createdAt: -1 })
      .limit(1000);

    return NextResponse.json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch login history" },
      { status: 500 }
    );
  }
}
