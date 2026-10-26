import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import UiDesign from "@/models/UiDesign";
import cloudinary from "@/lib/cloudinary";
import { UploadApiResponse } from "cloudinary";
import { validateRequiredText, validateUrl } from "@/lib/validation";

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
    let link = (formData.get("link") as string) || "#";
    if (link && link.trim() !== "" && link.trim() !== "#" && !/^https?:\/\//i.test(link.trim())) {
      link = `https://${link.trim()}`;
    }
    const tagsRaw = formData.get("tags") as string;
    const rawFile = formData.get("image") || formData.get("file");
    const file =
      rawFile && typeof rawFile === "object" && "size" in rawFile && (rawFile as File).size > 0
        ? (rawFile as File)
        : null;

    const titleErr = validateRequiredText(title, "Design Title", 2);
    if (titleErr) return NextResponse.json({ error: titleErr }, { status: 400 });

    const subErr = validateRequiredText(subtitle, "Subtitle", 2);
    if (subErr) return NextResponse.json({ error: subErr }, { status: 400 });

    if (link && link.trim() !== "" && link !== "#") {
      const linkErr = validateUrl(link, false, "Design Link");
      if (linkErr) return NextResponse.json({ error: linkErr }, { status: 400 });
    }

    if (!file) {
      return NextResponse.json(
        { error: "An image file is required." },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Image file size must be under 10MB." }, { status: 400 });
    }

    let tags: string[] = [];
    if (tagsRaw) {
      try {
        tags = JSON.parse(tagsRaw);
      } catch {
        tags = tagsRaw.split(",").map((t) => t.trim()).filter(Boolean);
      }
    }
    if (!Array.isArray(tags)) {
      tags = [tags];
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
