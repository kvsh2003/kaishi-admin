import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import OngoingProject from "@/models/OngoingProject";
import Employee from "@/models/Employee";
import { getAuthUser } from "@/lib/auth";
import { sendProjectAssignmentEmail, sendTaskAssignmentEmail } from "@/lib/mailer";
import { validateRequiredText, validateUrl, validateDate } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Helper to notify project-assigned employees via email (with ONLY their own assigned tasks)
async function notifyAssignedEmployees(project: any, onlyIdentifiers?: string[]) {
  const allIdentifiers = new Set<string>();
  const sourceList = Array.isArray(onlyIdentifiers)
    ? onlyIdentifiers
    : Array.isArray(project.assignedEmployees)
    ? project.assignedEmployees
    : [];

  sourceList.forEach((idOrEmail: string) => {
    const val = String(idOrEmail || "").trim();
    if (val) allIdentifiers.add(val);
  });

  if (allIdentifiers.size === 0) {
    return;
  }

  try {
    const objectIds: string[] = [];
    const emails: string[] = [];
    const names: string[] = [];

    allIdentifiers.forEach((val) => {
      if (mongoose.Types.ObjectId.isValid(val) && /^[0-9a-fA-F]{24}$/.test(val)) {
        objectIds.push(val);
      } else if (val.includes("@")) {
        emails.push(val.toLowerCase());
      } else {
        names.push(val);
      }
    });

    const orConditions: any[] = [];
    if (objectIds.length > 0) orConditions.push({ _id: { $in: objectIds } });
    if (emails.length > 0) orConditions.push({ email: { $in: emails } });
    if (names.length > 0) orConditions.push({ name: { $in: names } });

    if (orConditions.length === 0) return;

    const empDocs = await Employee.find({ $or: orConditions });

    // Deduplicate by lowercase email so every employee gets exactly one email
    const uniqueEmps = new Map<string, any>();
    empDocs.forEach((emp) => {
      if (emp.email) {
        uniqueEmps.set(emp.email.toLowerCase(), emp);
      }
    });

    await Promise.allSettled(
      Array.from(uniqueEmps.values()).map((emp) => {
        const empIdStr = String(emp._id);
        const empEmailLower = String(emp.email || "").toLowerCase();
        const empNameLower = String(emp.name || "").toLowerCase();

        const empOnlyTasks = (Array.isArray(project.mainTasks) ? project.mainTasks : []).filter(
          (mt: any) => {
            if (!Array.isArray(mt?.assignedEmployees) || mt.assignedEmployees.length === 0) {
              return false;
            }
            return mt.assignedEmployees.some((val: any) => {
              const s = String(val || "").trim();
              return (
                s === empIdStr ||
                s.toLowerCase() === empEmailLower ||
                s.toLowerCase() === empNameLower
              );
            });
          }
        );

        return sendProjectAssignmentEmail({
          toEmail: emp.email,
          name: emp.name,
          projectTitle: project.title,
          description: project.description,
          role: project.myRole || "Developer",
          nextMilestone: project.nextMilestone || "V1.0 Release",
          milestoneDate: project.milestoneDate || "",
          progress: project.progress || 0,
          mainTasks: empOnlyTasks,
          githubRepo: project.githubRepo,
        }).catch((e) =>
          console.error(`Failed to send project assignment email to ${emp.email}:`, e)
        );
      })
    );
  } catch (err) {
    console.error("Error sending project assignment emails:", err);
  }
}

// Helper to resolve Employee records from an array of IDs/emails/names and send task-specific email ONLY to those assignees
async function notifyTaskAssignees(
  project: any,
  task: any,
  isUpdate: boolean
) {
  const rawAssignees: string[] = Array.isArray(task?.assignedEmployees)
    ? task.assignedEmployees.map((v: any) => String(v || "").trim()).filter(Boolean)
    : [];

  if (rawAssignees.length === 0) return;

  try {
    const objectIds: string[] = [];
    const emails: string[] = [];
    const names: string[] = [];

    rawAssignees.forEach((val) => {
      if (mongoose.Types.ObjectId.isValid(val) && /^[0-9a-fA-F]{24}$/.test(val)) {
        objectIds.push(val);
      } else if (val.includes("@")) {
        emails.push(val.toLowerCase());
      } else {
        names.push(val);
      }
    });

    const queryOr: any[] = [];
    if (objectIds.length > 0) queryOr.push({ _id: { $in: objectIds } });
    if (emails.length > 0) queryOr.push({ email: { $in: emails } });
    if (names.length > 0) queryOr.push({ name: { $in: names } });
    if (queryOr.length === 0) return;

    const matchedEmployees = await Employee.find({ $or: queryOr }).select("name email");
    const validEmployees = matchedEmployees.filter((emp: any) => emp && emp.email);
    if (validEmployees.length === 0) return;

    const assignedMemberNames = validEmployees.map((e: any) => e.name).filter(Boolean);

    await Promise.all(
      validEmployees.map((emp: any) =>
        sendTaskAssignmentEmail({
          toEmail: emp.email,
          name: emp.name,
          projectTitle: project.title,
          taskTitle: task.title || "Untitled Task",
          targetDate: task.targetDate || "",
          status: task.status || "In Progress",
          assignedMemberNames,
          githubRepo: project.githubRepo,
          isUpdate,
        }).catch((e) =>
          console.error(`Failed to send task assignment email to ${emp.email}:`, e)
        )
      )
    );
  } catch (err) {
    console.error("Error sending task assignment emails:", err);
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

    // Trigger email notifications to all assigned employees
    await notifyAssignedEmployees(newProject);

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

    const prevProject: any = await (OngoingProject as any).findById(id).lean();
    if (!prevProject) {
      return NextResponse.json(
        { success: false, message: "Project not found" },
        { status: 404 }
      );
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

    // Check if project-level fields changed (excluding mainTasks-only changes)
    const normalizeIds = (arr: any[]) =>
      (Array.isArray(arr) ? arr : []).map((x) => String(x)).sort().join(",");

    const normStr = (v: any) => String(v || "").trim();

    const projectMetaChanged =
      normStr(prevProject.title) !== normStr(updatedProject.title) ||
      normStr(prevProject.description) !== normStr(updatedProject.description) ||
      normStr(prevProject.status || "On track") !== normStr(updatedProject.status || "On track") ||
      normStr(prevProject.nextMilestone || "V1.0 Release") !==
        normStr(updatedProject.nextMilestone || "V1.0 Release") ||
      normStr(prevProject.milestoneDate) !== normStr(updatedProject.milestoneDate) ||
      normStr(prevProject.githubRepo) !== normStr(updatedProject.githubRepo);

    const prevEmpSet = new Set(
      (Array.isArray(prevProject.assignedEmployees) ? prevProject.assignedEmployees : []).map(
        (x: any) => String(x).trim()
      )
    );
    const addedAssignees = (
      Array.isArray(updatedProject.assignedEmployees) ? updatedProject.assignedEmployees : []
    )
      .map((x: any) => String(x).trim())
      .filter((id: string) => id && !prevEmpSet.has(id));

    if (addedAssignees.length > 0) {
      // Only email newly assigned person(s), never everyone already on the project
      await notifyAssignedEmployees(updatedProject, addedAssignees);
    } else if (projectMetaChanged) {
      await notifyAssignedEmployees(updatedProject);
    }

    // Check for newly added or updated main tasks and email ONLY that task's assignees
    const prevTasks: any[] = Array.isArray(prevProject.mainTasks) ? prevProject.mainTasks : [];
    const nextTasks: any[] = Array.isArray(updatedProject.mainTasks) ? updatedProject.mainTasks : [];

    for (let i = 0; i < nextTasks.length; i++) {
      const nextTask = nextTasks[i];
      const nextId = nextTask?._id ? String(nextTask._id) : null;
      const prevTask = nextId
        ? prevTasks.find((pt: any) => pt?._id && String(pt._id) === nextId)
        : prevTasks[i];

      if (!prevTask) {
        // Brand new task added
        await notifyTaskAssignees(updatedProject, nextTask, false);
      } else {
        // Check if this specific task changed
        const taskChanged =
          (prevTask.title || "") !== (nextTask.title || "") ||
          (prevTask.targetDate || "") !== (nextTask.targetDate || "") ||
          (prevTask.status || "In Progress") !== (nextTask.status || "In Progress") ||
          normalizeIds(prevTask.assignedEmployees) !==
            normalizeIds(nextTask.assignedEmployees);

        if (taskChanged) {
          await notifyTaskAssignees(updatedProject, nextTask, true);
        }
      }
    }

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
