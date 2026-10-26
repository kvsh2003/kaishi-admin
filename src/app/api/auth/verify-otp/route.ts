import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import Otp from "@/models/Otp";
import { signToken } from "@/lib/auth";
import { validateEmail, validateOTP } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const { email, otp } = await req.json();

    const emailErr = validateEmail(email);
    if (emailErr) {
      return NextResponse.json(
        { success: false, message: emailErr },
        { status: 400, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      );
    }

    const otpErr = validateOTP(otp);
    if (otpErr) {
      return NextResponse.json(
        { success: false, message: otpErr },
        { status: 400, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      );
    }

    const otpRecord = await (Otp as any).findOne({
      email: email.toLowerCase(),
      otp: otp.trim(),
      dashboard: "ADMIN_PORTAL",
    });

    if (!otpRecord) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired 6-digit verification code. Please request a new code." },
        { status: 400, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      );
    }

    if (new Date() > new Date(otpRecord.expiresAt)) {
      await (Otp as any).deleteOne({ _id: otpRecord._id });
      return NextResponse.json(
        { success: false, message: "Verification code has expired. Please try logging in again." },
        { status: 400, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      );
    }

    await (Otp as any).deleteOne({ _id: otpRecord._id });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User account not found" },
        { status: 404, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      );
    }

    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const response = NextResponse.json(
      {
        success: true,
        message: "2FA Verification successful",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      {
        headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
      }
    );

    response.cookies.set("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Verify OTP Error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal server error" },
      { status: 500, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  }
}
