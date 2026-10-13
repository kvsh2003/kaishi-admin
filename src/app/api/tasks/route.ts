import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import TaskItem from "@/models/TaskItem";
import Employee from "@/models/Employee";
import { getAuthUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// GET /api/tasks - Admin endpoint to fetch tasks for all employees or specific employee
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

    const query: any = {};

    if (employeeId && employeeId !== "ALL") {
      const emp = await Employee.findById(employeeId);
      if (emp) {
        query.$or = [
          { employeeId: String(emp._id) },
          { employeeEmail: emp.email.toLowerCase() },
        ];
      } else {
        query.employeeId = employeeId;
      }
    }

    const tasks = await TaskItem.find(query).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      tasks,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
