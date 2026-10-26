import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Vacancy from "@/models/Vacancy";
import { getAuthUser } from "@/lib/auth";
import { validateRequiredText, validateDate } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    await connectToDatabase();
    const vacancies = await Vacancy.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, vacancies });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const data = await req.json();

    const {
      title,
      department,
      description,
      detailedDescription,
      location,
      type,
      tags,
      requirements,
      createdDate,
      endDate,
    } = data;

    const titleErr = validateRequiredText(title, "Job Title", 2);
    if (titleErr) return NextResponse.json({ success: false, message: titleErr }, { status: 400 });

    const deptErr = validateRequiredText(department, "Department", 2);
    if (deptErr) return NextResponse.json({ success: false, message: deptErr }, { status: 400 });

    const descErr = validateRequiredText(description, "Short Description", 10);
    if (descErr) return NextResponse.json({ success: false, message: descErr }, { status: 400 });

    const detDescErr = validateRequiredText(detailedDescription, "Detailed Description", 20);
    if (detDescErr) return NextResponse.json({ success: false, message: detDescErr }, { status: 400 });

    if (endDate) {
      const dateErr = validateDate(endDate, "Application Deadline", true);
      if (dateErr) return NextResponse.json({ success: false, message: dateErr }, { status: 400 });
    }

    const newVacancy = await Vacancy.create({
      title,
      department,
      description,
      detailedDescription,
      location: location || "100% remote",
      type: type || "Full-time",
      tags: Array.isArray(tags) ? tags : [],
      requirements: Array.isArray(requirements) ? requirements : [requirements].filter(Boolean),
      createdDate: createdDate || new Date().toISOString().split("T")[0],
      endDate: endDate || "2026-12-31",
      status: "Active",
    });

    return NextResponse.json({ success: true, vacancy: newVacancy });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const data = await req.json();
    const { id, status, ...updateFields } = data;

    if (!id) {
      return NextResponse.json({ success: false, message: "ID is required" }, { status: 400 });
    }

    if (updateFields.title) {
      const err = validateRequiredText(updateFields.title, "Job Title", 2);
      if (err) return NextResponse.json({ success: false, message: err }, { status: 400 });
    }
    if (updateFields.department) {
      const err = validateRequiredText(updateFields.department, "Department", 2);
      if (err) return NextResponse.json({ success: false, message: err }, { status: 400 });
    }
    if (updateFields.description) {
      const err = validateRequiredText(updateFields.description, "Short Description", 10);
      if (err) return NextResponse.json({ success: false, message: err }, { status: 400 });
    }
    if (updateFields.endDate) {
      const err = validateDate(updateFields.endDate, "Application Deadline", true);
      if (err) return NextResponse.json({ success: false, message: err }, { status: 400 });
    }

    const updated = await Vacancy.findByIdAndUpdate(
      id,
      { status, ...updateFields },
      { new: true }
    );

    return NextResponse.json({ success: true, vacancy: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, message: "ID is required" }, { status: 400 });
    }

    await Vacancy.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Vacancy deleted" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
