import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import TaskItem from "@/models/TaskItem";
import Employee from "@/models/Employee";
import { getAuthUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// GET /api/tasks - Admin endpoint to fetch tasks for all employees or specific employee/project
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
    const projectName = searchParams.get("projectName");
    const status = searchParams.get("status");
    const search = searchParams.get("search");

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

    if (projectName && projectName !== "ALL") {
      query.projectName = new RegExp(`^${projectName.trim().replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&")}$`, "i");
    }

    if (status && status !== "ALL") {
      query.status = status;
    }

    if (search && search.trim()) {
      const sRegex = new RegExp(search.trim().replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&"), "i");
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { title: sRegex },
          { employeeName: sRegex },
          { employeeEmail: sRegex },
          { projectName: sRegex },
          { blockedReason: sRegex },
        ],
      });
    }

    const tasks = await TaskItem.find(query).sort({ createdAt: -1 });

    // Summary counts for quick dashboards
    const allTasksForCounts = await TaskItem.find({}).select("status");
    const counts = {
      total: allTasksForCounts.length,
      doing: allTasksForCounts.filter((t: any) => t.status === "Doing").length,
      todo: allTasksForCounts.filter((t: any) => t.status === "To Do").length,
      blocked: allTasksForCounts.filter((t: any) => t.status === "Blocked").length,
      done: allTasksForCounts.filter((t: any) => t.status === "Done").length,
    };

    return NextResponse.json({
      success: true,
      tasks,
      counts,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/tasks - Admin endpoint to update task status or details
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
    const { id, taskId, status, priority, title, dueDate, blockedReason, projectName } = body;
    const targetId = id || taskId;

    if (!targetId) {
      return NextResponse.json(
        { success: false, message: "Task ID is required" },
        { status: 400 }
      );
    }

    const updateFields: any = {};
    if (status) {
      updateFields.status = status;
      if (status === "Done") {
        updateFields.assignee = "✓";
        updateFields.avatarBg = "bg-emerald-600";
      } else if (status === "Doing") {
        updateFields.avatarBg = "bg-blue-600";
      }
    }
    if (priority) updateFields.priority = priority;
    if (title !== undefined) updateFields.title = title.trim();
    if (dueDate !== undefined) updateFields.dueDate = dueDate;
    if (blockedReason !== undefined) updateFields.blockedReason = blockedReason;
    if (projectName !== undefined) updateFields.projectName = projectName;

    const updated = await TaskItem.findByIdAndUpdate(targetId, updateFields, {
      new: true,
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Task not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Task updated successfully",
      task: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// POST /api/tasks - Admin endpoint to assign a new task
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
      employeeEmail,
      employeeName,
      projectName,
      mainTaskId,
      mainTaskTitle,
      title,
      priority,
      status,
      dueDate,
      blockedReason,
    } = body;

    if (!title || !title.trim()) {
      return NextResponse.json(
        { success: false, message: "Task title is required" },
        { status: 400 }
      );
    }

    let finalEmpName = employeeName || "";
    let finalEmpEmail = employeeEmail || "";
    if (employeeId && (!finalEmpName || !finalEmpEmail)) {
      const emp = await Employee.findById(employeeId);
      if (emp) {
        finalEmpName = emp.name;
        finalEmpEmail = emp.email;
      }
    }

    const newTask = await TaskItem.create({
      employeeId: employeeId || "ADMIN_ASSIGNED",
      employeeEmail: (finalEmpEmail || "").toLowerCase(),
      employeeName: finalEmpName || "Assigned Employee",
      projectName: projectName || "General Task",
      mainTaskId: mainTaskId || "",
      mainTaskTitle: mainTaskTitle || "",
      title: title.trim(),
      priority: priority || "Medium",
      status: status || "To Do",
      dueDate: dueDate || "",
      assignee: status === "Done" ? "✓" : finalEmpName ? finalEmpName.charAt(0).toUpperCase() : "A",
      avatarBg: status === "Done" ? "bg-emerald-600" : "bg-blue-600",
      blockedReason: blockedReason || "",
    });

    return NextResponse.json({
      success: true,
      message: "Task created successfully",
      task: newTask,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/tasks - Admin endpoint to delete a task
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
    let id = searchParams.get("id");

    if (!id) {
      try {
        const body = await req.json();
        id = body?.id || body?.taskId;
      } catch (e) {
        // Body might be empty
      }
    }

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Task ID is required" },
        { status: 400 }
      );
    }

    await TaskItem.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
