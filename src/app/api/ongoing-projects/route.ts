import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import OngoingProject from "@/models/OngoingProject";
import Employee from "@/models/Employee";
import { getAuthUser } from "@/lib/auth";
import { sendProjectAssignmentEmail } from "@/lib/mailer";
import { validateRequiredText, validateUrl, validateDate } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Helper to notify assigned employees via email
async function notifyAssignedEmployees(project: any) {
  if (!project.assignedEmployees || !Array.isArray(project.assignedEmployees) || project.assignedEmployees.length === 0) {
    return;
  }

  try {
    // Find all assigned employees
    const empDocs = await Employee.find({
      $or: [
        { _id: { $in: project.assignedEmployees } },
        { email: { $in: project.assignedEmployees } },
      ],
    });

    for (const emp of empDocs) {
      if (emp.email) {
        sendProjectAssignmentEmail({
          toEmail: emp.email,
          name: emp.name,
          projectTitle: project.title,
          description: project.description,
          role: project.myRole || "Developer",
          nextMilestone: project.nextMilestone || "V1.0 Release",
          milestoneDate: project.milestoneDate || "",
          progress: project.progress || 0,
          mainTasks: project.mainTasks || [],
          githubRepo: project.githubRepo,
        }).catch((e) => console.error(`Failed to send project assignment email to ${emp.email}:`, e));
      }
    }
  } catch (err) {
    console.error("Error sending project assignment emails:", err);
  }
}

// GET /api/ongoing-projects - Fetch all ongoing projects
export async function GET() {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const projects = await (OngoingProject as any)
      .find({})
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, projects });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// POST /api/ongoing-projects - Create new ongoing project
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
    const {
      title,
      description,
      assignedEmployees,
      mainTasks,
      status,
      progress,
      myRole,
      nextMilestone,
      milestoneDate,
      githubRepo,
    } = await req.json();

    const titleErr = validateRequiredText(title, "Project Title", 3);
    if (titleErr) return NextResponse.json({ success: false, message: titleErr }, { status: 400 });

    const progNum = Number(progress);
    if (isNaN(progNum) || progNum < 0 || progNum > 100) {
      return NextResponse.json({ success: false, message: "Progress must be a percentage between 0 and 100." }, { status: 400 });
    }

    if (githubRepo && githubRepo.trim() !== "") {
      const gitErr = validateUrl(githubRepo, false, "GitHub Repository URL");
      if (gitErr) return NextResponse.json({ success: false, message: gitErr }, { status: 400 });
    }

    if (milestoneDate && milestoneDate.trim() !== "") {
      const dateErr = validateDate(milestoneDate, "Milestone Date", false);
      if (dateErr) return NextResponse.json({ success: false, message: dateErr }, { status: 400 });
    }

    if (!assignedEmployees || !Array.isArray(assignedEmployees) || assignedEmployees.length === 0) {
      return NextResponse.json({ success: false, message: "Please assign at least one team member to the project." }, { status: 400 });
    }

    const newProject = await OngoingProject.create({
      title,
      description: description || "",
      assignedEmployees: Array.isArray(assignedEmployees) ? assignedEmployees : [],
      mainTasks: Array.isArray(mainTasks) ? mainTasks : [],
      status: status || "On track",
      progress: Number(progress) || 0,
      myRole: myRole || "Developer",
      nextMilestone: nextMilestone || "V1.0 Release",
      milestoneDate: milestoneDate || "",
      githubRepo: githubRepo || "",
    });

    // Trigger email notifications
    notifyAssignedEmployees(newProject);

    return NextResponse.json({ success: true, project: newProject });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/ongoing-projects - Update ongoing project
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
    const {
      id,
      title,
      description,
      assignedEmployees,
      mainTasks,
      status,
      progress,
      myRole,
      nextMilestone,
      milestoneDate,
      githubRepo,
    } = await req.json();

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Project ID is required" },
        { status: 400 }
      );
    }

    if (title) {
      const err = validateRequiredText(title, "Project Title", 3);
      if (err) return NextResponse.json({ success: false, message: err }, { status: 400 });
    }

    if (progress !== undefined) {
      const p = Number(progress);
      if (isNaN(p) || p < 0 || p > 100) {
        return NextResponse.json({ success: false, message: "Progress must be between 0 and 100." }, { status: 400 });
      }
    }

    if (githubRepo && githubRepo.trim() !== "") {
      const err = validateUrl(githubRepo, false, "GitHub Repository URL");
      if (err) return NextResponse.json({ success: false, message: err }, { status: 400 });
    }

    if (milestoneDate && milestoneDate.trim() !== "") {
      const err = validateDate(milestoneDate, "Milestone Date", false);
      if (err) return NextResponse.json({ success: false, message: err }, { status: 400 });
    }

    if (assignedEmployees !== undefined) {
      if (!Array.isArray(assignedEmployees) || assignedEmployees.length === 0) {
        return NextResponse.json({ success: false, message: "Please assign at least one team member to the project." }, { status: 400 });
      }
    }

    const updatedProject = await (OngoingProject as any).findByIdAndUpdate(
      id,
      {
        title,
        description: description || "",
        assignedEmployees: Array.isArray(assignedEmployees) ? assignedEmployees : [],
        mainTasks: Array.isArray(mainTasks) ? mainTasks : [],
        status: status || "On track",
        progress: Number(progress) || 0,
        myRole: myRole || "Developer",
        nextMilestone: nextMilestone || "V1.0 Release",
        milestoneDate: milestoneDate || "",
        githubRepo: githubRepo || "",
      },
      { new: true }
    );

    if (!updatedProject) {
      return NextResponse.json(
        { success: false, message: "Project not found" },
        { status: 404 }
      );
    }

    // Trigger email notifications
    notifyAssignedEmployees(updatedProject);

    return NextResponse.json({ success: true, project: updatedProject });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/ongoing-projects - Delete ongoing project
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
        { success: false, message: "Project ID is required" },
        { status: 400 }
      );
    }

    await OngoingProject.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Ongoing project deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
