import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { sendAcademyCustomEmail } from "@/lib/academyMailer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { recipients, subject, message, badgeLabel } = await req.json();
    if (!Array.isArray(recipients) || recipients.length === 0) {
      return NextResponse.json({ success: false, message: "Please select at least one recipient" }, { status: 400 });
    }
    if (!subject || !message) {
      return NextResponse.json({ success: false, message: "Subject and message are required" }, { status: 400 });
    }

    let sentCount = 0;
    await Promise.all(
      recipients.map(async (r: { email: string; name?: string }) => {
        if (!r?.email) return;
        await sendAcademyCustomEmail({
          toEmail: r.email,
          recipientName: r.name || "Student",
          subject,
          message,
          badgeLabel: badgeLabel || "ACADEMY NOTICE",
        });
        sentCount++;
      })
    );

    return NextResponse.json({
      success: true,
      message: `Sent ${sentCount} email(s) via kaishilanguageacademy@gmail.com`,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

