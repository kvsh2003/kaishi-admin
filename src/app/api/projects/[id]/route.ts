import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Project from "@/models/Project";
import cloudinary from "@/lib/cloudinary";
import { UploadApiResponse } from "cloudinary";
import { validateRequiredText, validateUrl, validateDate } from "@/lib/validation";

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

// GET /api/projects/[id] - Get a single project
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();
    const project = await Project.findById(id);

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(project, { status: 200 });
  } catch (error: any) {
    console.error("GET /api/projects/[id] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch project" },
      { status: 500 }
    );
  }
}

// PUT /api/projects/[id] - Update a project
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();

    const existingProject = await Project.findById(id);
    if (!existingProject) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    const formData = await req.formData();
    const title = formData.get("title") as string;
    const subtitle = formData.get("subtitle") as string;
    const categoriesRaw = formData.get("categories") as string;
    const tagLabel = (formData.get("tagLabel") as string) || "";
    const tagColor = (formData.get("tagColor") as string) || "";
    const description = (formData.get("description") as string) || "";
    let link = (formData.get("link") as string) || "";
    if (link && link.trim() !== "" && link.trim() !== "#" && !/^https?:\/\//i.test(link.trim())) {
      link = `https://${link.trim()}`;
    }
    const date = (formData.get("date") as string) || existingProject.date;
    const rawFile = formData.get("image") || formData.get("file");
    const file =
      rawFile && typeof rawFile === "object" && "size" in rawFile && (rawFile as File).size > 0
        ? (rawFile as File)
        : null;

    const titleErr = validateRequiredText(title, "Title", 2);
    if (titleErr) return NextResponse.json({ error: titleErr }, { status: 400 });

    const subErr = validateRequiredText(subtitle, "Subtitle", 2);
    if (subErr) return NextResponse.json({ error: subErr }, { status: 400 });

    const dateErr = validateDate(date, "Project Date", true);
    if (dateErr) return NextResponse.json({ error: dateErr }, { status: 400 });

    if (link && link.trim() !== "") {
      const linkErr = validateUrl(link, false, "Project Link");
      if (linkErr) return NextResponse.json({ error: linkErr }, { status: 400 });
    }

    if (file && typeof file === "object" && file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Image size must be under 10MB." }, { status: 400 });
    }

    let categories: string[] = [];
    if (categoriesRaw) {
      try {
        categories = JSON.parse(categoriesRaw);
      } catch {
        categories = categoriesRaw.split(",").map((c) => c.trim()).filter(Boolean);
      }
    }
    if (!Array.isArray(categories)) {
      categories = [categories];
    }

    let imageUrl = existingProject.image;
    let imagePublicId = existingProject.imagePublicId;

    // Handle new image upload if provided
    if (file && typeof file === "object" && file.name) {
      // Destroy old Cloudinary image if it exists
      if (existingProject.imagePublicId) {
        try {
          await cloudinary.uploader.destroy(existingProject.imagePublicId);
        } catch (destroyErr) {
          console.error("Failed to delete old image from Cloudinary:", destroyErr);
        }
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploadResult = await uploadToCloudinary(buffer, "kaishi-admin/projects");
      imageUrl = uploadResult.secure_url;
      imagePublicId = uploadResult.public_id;
    }

    existingProject.title = title;
    existingProject.subtitle = subtitle;
    existingProject.categories = categories;
    existingProject.tagLabel = tagLabel;
    existingProject.tagColor = tagColor;
    existingProject.image = imageUrl;
    existingProject.imagePublicId = imagePublicId;
    existingProject.description = description;
    existingProject.link = link;
    existingProject.date = date;

    const updatedProject = await existingProject.save();
    return NextResponse.json(updatedProject, { status: 200 });
  } catch (error: any) {
    console.error("PUT /api/projects/[id] Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update project" },
      { status: 500 }
    );
  }
}

// DELETE /api/projects/[id] - Delete a project
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();

    const project = await Project.findById(id);
    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    // Delete image from Cloudinary if public ID exists
    if (project.imagePublicId) {
      try {
        await cloudinary.uploader.destroy(project.imagePublicId);
      } catch (destroyErr) {
        console.error("Failed to delete image from Cloudinary:", destroyErr);
      }
    }

    await Project.findByIdAndDelete(id);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("DELETE /api/projects/[id] Error:", error);
    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 }
    );
  }
}
