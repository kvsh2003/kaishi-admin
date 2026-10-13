import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Vacancy from "@/models/Vacancy";
import { getAuthUser } from "@/lib/auth";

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

    if (!title || !department || !description || !detailedDescription) {
      return NextResponse.json(
        { success: false, message: "Required fields missing" },
        { status: 400 }
      );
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
