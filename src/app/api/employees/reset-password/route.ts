import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import Employee from "@/models/Employee";
import { getAuthUser } from "@/lib/auth";
import { validatePassword } from "@/lib/validation";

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

    await connectToDatabase();

    const { employeeId, newPassword } = await req.json();

    if (!employeeId) {
      return NextResponse.json(
        { success: false, message: "Employee ID is required" },
        { status: 400 }
      );
    }

    const pwdErr = validatePassword(newPassword, true, 6);
    if (pwdErr) {
      return NextResponse.json(
        { success: false, message: pwdErr },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const updatedEmployee = await Employee.findByIdAndUpdate(
      employeeId,
      { password: hashedPassword },
      { new: true }
    ).select("-password");

    if (!updatedEmployee) {
      return NextResponse.json(
        { success: false, message: "Employee not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Password for ${updatedEmployee.name} reset successfully!`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
