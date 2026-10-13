import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Project from "@/models/Project";
import cloudinary from "@/lib/cloudinary";
import { UploadApiResponse } from "cloudinary";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Helper for Cloudinary upload stream
const uploadToCloudinary = (fileBuffer: Buffer, folder: string): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        quality: "auto:eco", // Automatically compresses image size dramatically (e.g. 3MB -> 100KB-200KB)
        fetch_format: "auto", // Converts to lightweight Next-gen format (WebP/AVIF)
      },
      (error, result) => {
        if (error || !result) {
          return reject(error || new Error("Cloudinary upload failed"));
        }
        resolve(result);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

// GET /api/projects - Get all projects sorted by date descending
export async function GET() {
  try {
    await connectToDatabase();
    const projects = await Project.find({}).sort({ date: -1 });
    return NextResponse.json(projects, { status: 200 });
  } catch (error: any) {
    console.error("GET /api/projects Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

// POST /api/projects - Create a new project
export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const formData = await req.formData();

    const title = formData.get("title") as string;
    const subtitle = formData.get("subtitle") as string;
    const categoriesRaw = formData.get("categories") as string;
    const tagLabel = (formData.get("tagLabel") as string) || "";
    const tagColor = (formData.get("tagColor") as string) || "";
    const description = (formData.get("description") as string) || "";
    const link = (formData.get("link") as string) || "";
    const date = formData.get("date") as string;
    const file = formData.get("image") as File | null;

    if (!title || !subtitle || !date) {
      return NextResponse.json(
        { error: "Title, subtitle, and date are required fields." },
        { status: 400 }
      );
    }

    if (!file) {
      return NextResponse.json(
        { error: "An image file is required." },
        { status: 400 }
      );
    }

    let categories: string[] = [];
    if (categoriesRaw) {
      try {
        categories = JSON.parse(categoriesRaw);
      } catch {
        categories = categoriesRaw.split(",").map((c) => c.trim()).filter(Boolean);
      }
    }

    // Upload to Cloudinary using upload_stream
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const uploadResult = await uploadToCloudinary(buffer, "kaishi-admin/projects");

    const newProject = await Project.create({
      title,
      subtitle,
      categories,
      tagLabel,
      tagColor,
      image: uploadResult.secure_url,
      imagePublicId: uploadResult.public_id,
      description,
      link,
      date,
    });

    return NextResponse.json(newProject, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/projects Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create project" },
      { status: 500 }
    );
  }
}
