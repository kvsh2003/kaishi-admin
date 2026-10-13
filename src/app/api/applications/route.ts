import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Application from "@/models/Application";
import { getAuthUser } from "@/lib/auth";
import { sendCustomApplicantEmail } from "@/lib/mailer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const applications = await Application.find({}).sort({ createdAt: -1 }).lean();

    return NextResponse.json({ success: true, applications });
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
    const body = await req.json();
    const { id, status, customSubject, customMessage, emailSubject, emailMessage } = body;

    if (!id || !status) {
      return NextResponse.json(
        { success: false, message: "ID and status are required" },
        { status: 400 }
      );
    }

    const updatedApp = await Application.findByIdAndUpdate(id, { status }, { new: true });

    const finalSubject =
      customSubject ||
      emailSubject ||
      `Application Status Update: ${updatedApp?.jobTitle} at Kaishi Innovations`;

    let finalMessage = customMessage || emailMessage;

    if (!finalMessage && status !== "Pending") {
      finalMessage = `Thank you for your application for the ${updatedApp?.jobTitle} position. We have updated your application status to ${status}.\n\nWe will be in touch with further updates soon.\n\nBest regards,\nKaishi HR Team`;
    }

    let emailSent = false;
    if (updatedApp && finalMessage) {
      try {
        await sendCustomApplicantEmail({
          toEmail: updatedApp.email,
          applicantName: updatedApp.fullName,
          jobTitle: updatedApp.jobTitle,
          subject: finalSubject,
          emailMessage: finalMessage,
          status: status,
        });
        emailSent = true;
      } catch (mailError: any) {
        console.error("Failed to send custom email to applicant:", mailError);
      }
    }

    return NextResponse.json({ success: true, application: updatedApp, emailSent });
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

    if (id) {
      await Application.findByIdAndDelete(id);
      return NextResponse.json({ success: true, message: "Application deleted successfully" });
    }

    // Check JSON body for bulk/selected deletion
    let body: any = {};
    try {
      body = await req.json();
    } catch (e) {
      // Body might be empty if query params were used
    }

    if (body.deleteAll) {
      await Application.deleteMany({});
      return NextResponse.json({ success: true, message: "All applications deleted successfully" });
    }

    if (Array.isArray(body.ids) && body.ids.length > 0) {
      await Application.deleteMany({ _id: { $in: body.ids } });
      return NextResponse.json({
        success: true,
        message: `${body.ids.length} applications deleted successfully`,
      });
    }

    return NextResponse.json(
      { success: false, message: "Application ID, IDs array, or deleteAll parameter is required" },
      { status: 400 }
    );
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

