import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { sendBroadcastEmployeeEmail } from "@/lib/mailer";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      recipients,
      subject,
      heading,
      message,
      categoryTitle,
      badgeLabel,
      badgeBgColor,
      isDoNotReply = true,
    } = body;

    if (!Array.isArray(recipients) || recipients.length === 0) {
      return NextResponse.json(
        { success: false, message: "At least one recipient email is required." },
        { status: 400 }
      );
    }

    if (!subject || typeof subject !== "string" || !subject.trim()) {
      return NextResponse.json(
        { success: false, message: "Email subject is required." },
        { status: 400 }
      );
    }

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { success: false, message: "Email message body is required." },
        { status: 400 }
      );
    }

    // Deduplicate and validate recipient emails
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const seenEmails = new Set<string>();
    const validRecipients: Array<{ email: string; name?: string }> = [];

    for (const r of recipients) {
      const email = String(r.email || r).trim().toLowerCase();
      if (email && emailRegex.test(email) && !seenEmails.has(email)) {
        seenEmails.add(email);
        validRecipients.push({
          email,
          name: typeof r === "object" && r.name ? String(r.name).trim() : undefined,
        });
      }
    }

    if (validRecipients.length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid email addresses provided." },
        { status: 400 }
      );
    }

    let sentCount = 0;
    let failedCount = 0;
    const failedEmails: string[] = [];

    // Send in chunks of 5 parallel requests to maintain connection pool stability
    const chunkSize = 5;
    for (let i = 0; i < validRecipients.length; i += chunkSize) {
      const chunk = validRecipients.slice(i, i + chunkSize);
      const results = await Promise.allSettled(
        chunk.map((rec) =>
          sendBroadcastEmployeeEmail({
            toEmail: rec.email,
            recipientName: rec.name,
            subject: subject.trim(),
            heading: heading?.trim() || subject.trim(),
            categoryTitle: categoryTitle?.trim() || "INTERNAL COMMUNICATIONS",
            badgeLabel: badgeLabel?.trim(),
            badgeBgColor: badgeBgColor?.trim(),
            message: message.trim(),
            isDoNotReply: isDoNotReply !== false,
          })
        )
      );

      results.forEach((res, index) => {
        if (res.status === "fulfilled") {
          sentCount++;
        } else {
          failedCount++;
          failedEmails.push(chunk[index].email);
          console.error(`Failed to send email to ${chunk[index].email}:`, res.reason);
        }
      });
    }

    return NextResponse.json({
      success: true,
      message:
        failedCount === 0
          ? `Successfully sent email to all ${sentCount} recipient(s).`
          : `Sent to ${sentCount} recipient(s), but failed for ${failedCount} recipient(s).`,
      sentCount,
      failedCount,
      totalRecipients: validRecipients.length,
      failedEmails,
    });
  } catch (error: any) {
    console.error("Error in broadcast-email route:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
