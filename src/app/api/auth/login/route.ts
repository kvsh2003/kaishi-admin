import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import Otp from "@/models/Otp";
import { seedAdminUser } from "@/lib/seedAdmin";
import { sendLoginOtpEmail } from "@/lib/mailer";
import bcrypt from "bcryptjs";
import { validateEmail, validatePassword } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    await seedAdminUser();

    const { email, password } = await req.json();

    const emailErr = validateEmail(email);
    if (emailErr) {
      return NextResponse.json(
        { success: false, message: emailErr },
        { status: 400, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      );
    }

    const pwdErr = validatePassword(password, true, 6);
    if (pwdErr) {
      return NextResponse.json(
        { success: false, message: pwdErr },
        { status: 400, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      );
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password" },
        { status: 401, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password" },
        { status: 401, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      );
    }

    // Generate 6-digit OTP code
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Clean up older OTPs for ADMIN_PORTAL and save new OTP
    await (Otp as any).deleteMany({ email: user.email.toLowerCase(), dashboard: "ADMIN_PORTAL" });
    await (Otp as any).create({
      email: user.email.toLowerCase(),
      otp: otpCode,
      purpose: "LOGIN_2FA",
      dashboard: "ADMIN_PORTAL",
      expiresAt,
    });

    // Send OTP via Email
    try {
      await sendLoginOtpEmail({
        name: user.name,
        toEmail: user.email,
        otp: otpCode,
      });
    } catch (emailErr) {
      console.error("Failed to send 2FA OTP email:", emailErr);
      return NextResponse.json(
        {
          success: false,
          message: "Failed to send 2FA verification code to your email. Please check server email credentials or try again.",
        },
        { status: 500, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      );
    }

    return NextResponse.json(
      {
        success: true,
        requireOtp: true,
        email: user.email,
        message: "Password verified! 6-digit security code sent to your official email.",
      },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (error: any) {
    console.error("Login API Error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal server error" },
      { status: 500, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  }
}
