import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { sendBirthdayWishEmail } from "@/lib/mailer";
import { validateEmail, validateRequiredText } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { toEmail, name, subject, message } = await req.json();

    const emailErr = validateEmail(toEmail, "Employee Email");
    if (emailErr) {
      return NextResponse.json({ success: false, message: emailErr }, { status: 400 });
    }

    const nameErr = validateRequiredText(name, "Employee Name", 2);
    if (nameErr) {
      return NextResponse.json({ success: false, message: nameErr }, { status: 400 });
    }

    const msgErr = validateRequiredText(message, "Birthday Message", 5);
    if (msgErr) {
      return NextResponse.json({ success: false, message: msgErr }, { status: 400 });
    }

    await sendBirthdayWishEmail({
      toEmail: String(toEmail).trim(),
      name: String(name).trim(),
      subject: String(subject || `Happy Birthday, ${name}!`).trim(),
      message: String(message).trim(),
    });

    return NextResponse.json({
      success: true,
      message: `Birthday wish sent to ${name}!`,
    });
  } catch (error: any) {
    console.error("Failed to send birthday wish email:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to send birthday wish" },
      { status: 500 }
    );
  }
}

