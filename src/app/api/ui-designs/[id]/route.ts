import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import UiDesign from "@/models/UiDesign";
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

// GET /api/ui-designs/[id] - Get single UI design
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();
    const item = await UiDesign.findById(id);

    if (!item) {
      return NextResponse.json(
        { error: "UI design not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(item, { status: 200 });
  } catch (error: any) {
    console.error("GET /api/ui-designs/[id] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch UI design" },
      { status: 500 }
    );
  }
}

// PUT /api/ui-designs/[id] - Update UI design
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();

    const existingItem = await UiDesign.findById(id);
    if (!existingItem) {
      return NextResponse.json(
        { error: "UI design not found" },
        { status: 404 }
      );
    }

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

    let tags: string[] = [];
    if (tagsRaw) {
      try {
        tags = JSON.parse(tagsRaw);
      } catch {
        tags = tagsRaw.split(",").map((t) => t.trim()).filter(Boolean);
      }
    }

    let imageUrl = existingItem.image;
    let imagePublicId = existingItem.imagePublicId;

    if (file && typeof file === "object" && file.name) {
      if (existingItem.imagePublicId) {
        try {
          await cloudinary.uploader.destroy(existingItem.imagePublicId);
        } catch (destroyErr) {
          console.error("Failed to delete old Cloudinary image:", destroyErr);
        }
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploadResult = await uploadToCloudinary(buffer, "kaishi-admin/ui-designs");
      imageUrl = uploadResult.secure_url;
      imagePublicId = uploadResult.public_id;
    }

    existingItem.title = title;
    existingItem.subtitle = subtitle;
    existingItem.category = category;
    existingItem.image = imageUrl;
    existingItem.imagePublicId = imagePublicId;
    existingItem.description = description;
    existingItem.link = link;
    existingItem.tags = tags;

    const updatedItem = await existingItem.save();
    return NextResponse.json(updatedItem, { status: 200 });
  } catch (error: any) {
    console.error("PUT /api/ui-designs/[id] Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update UI design" },
      { status: 500 }
    );
  }
}

// DELETE /api/ui-designs/[id] - Delete UI design
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();

    const item = await UiDesign.findById(id);
    if (!item) {
      return NextResponse.json(
        { error: "UI design not found" },
        { status: 404 }
      );
    }

    if (item.imagePublicId) {
      try {
        await cloudinary.uploader.destroy(item.imagePublicId);
      } catch (destroyErr) {
        console.error("Failed to delete Cloudinary image:", destroyErr);
      }
    }

    await UiDesign.findByIdAndDelete(id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("DELETE /api/ui-designs/[id] Error:", error);
    return NextResponse.json(
      { error: "Failed to delete UI design" },
      { status: 500 }
    );
  }
}
