import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import UiDesign from "@/models/UiDesign";
import cloudinary from "@/lib/cloudinary";
import { UploadApiResponse } from "cloudinary";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Helper for Cloudinary upload stream with auto optimization
const uploadToCloudinary = (fileBuffer: Buffer, folder: string): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        quality: "auto:eco",
        fetch_format: "auto",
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

// GET /api/ui-designs - Get all UI designs sorted by newest
export async function GET() {
  try {
    await connectToDatabase();
    const uiDesigns = await UiDesign.find({}).sort({ createdAt: -1 });
    return NextResponse.json(uiDesigns, { status: 200 });
  } catch (error: any) {
    console.error("GET /api/ui-designs Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch UI designs" },
      { status: 500 }
    );
  }
}

// POST /api/ui-designs - Create a new UI design item
export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const formData = await req.formData();

    const title = formData.get("title") as string;
    const subtitle = formData.get("subtitle") as string;
    const category = (formData.get("category") as string) || "Mobile UI";
    const description = (formData.get("description") as string) || "";
    const link = (formData.get("link") as string) || "#";
    const tagsRaw = formData.get("tags") as string;
    const file = formData.get("image") as File | null;

    if (!title || !subtitle) {
      return NextResponse.json(
        { error: "Title and subtitle are required fields." },
        { status: 400 }
      );
    }

    if (!file) {
      return NextResponse.json(
        { error: "An image file is required." },
        { status: 400 }
      );
    }

    let tags: string[] = [];
    if (tagsRaw) {
      try {
        tags = JSON.parse(tagsRaw);
      } catch {
        tags = tagsRaw.split(",").map((t) => t.trim()).filter(Boolean);
      }
    }

    // Upload to Cloudinary
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const uploadResult = await uploadToCloudinary(buffer, "kaishi-admin/ui-designs");

    const newUiDesign = await UiDesign.create({
      title,
      subtitle,
      category,
      image: uploadResult.secure_url,
      imagePublicId: uploadResult.public_id,
      description,
      link,
      tags,
    });

    return NextResponse.json(newUiDesign, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/ui-designs Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create UI design" },
      { status: 500 }
    );
  }
}
