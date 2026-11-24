import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import mongoose from "mongoose";
import Employee from "@/models/Employee";
import { verifyAdminRequest, getAuthUser } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { sendEmployeeCredentialsEmail } from "@/lib/mailer";
import {
  validateName,
  validateEmail,
  validatePassword,
  validateNIC,
  validatePhone,
  validateAge,
  validateRequiredText,
} from "@/lib/validation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
};

// GET /api/employees - Fetch all employees
export async function GET(req: NextRequest) {
  try {
    const { user, errorResponse } = await verifyAdminRequest(req);
    if (errorResponse) return errorResponse;

    await connectToDatabase();
    const employees = await (Employee as any).find({}, "-password").sort({ createdAt: -1 });

    return NextResponse.json({ success: true, employees }, { headers: NO_CACHE_HEADERS });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

// POST /api/employees - Create a new employee and email credentials
export async function POST(req: NextRequest) {
  try {
    const { user: authUser, errorResponse } = await verifyAdminRequest(req);
    if (errorResponse) return errorResponse;

    await connectToDatabase();
    const {
      name,
      email,
      password,
      age,
      birthday,
      nicNumber,
      mobileNumber,
      institute,
      instituteEmail,
      role,
      category,
      position,
      address,
      employmentType,
      internDuration,
      internStartDate,
      internEndDate,
    } = await req.json();

    const finalPos = (position || role || "").trim();
    const finalRole = (role || position || "").trim();

    const isUiUxRole = String(finalPos || finalRole || "").toUpperCase().includes("UI") ||
                       String(finalPos || finalRole || "").toUpperCase().includes("UX");
    const finalCategory = isUiUxRole ? "DEVELOPMENT" : (category === "NON_DEVELOPMENT" ? "NON_DEVELOPMENT" : "DEVELOPMENT");
    const isNonDev = finalCategory === "NON_DEVELOPMENT";

    const nameErr = validateName(name, "Full Name");
    if (nameErr) return NextResponse.json({ success: false, message: nameErr }, { status: 400 });

    const emailErr = validateEmail(email);
    if (emailErr) return NextResponse.json({ success: false, message: emailErr }, { status: 400 });

    if (!isNonDev) {
      const pwdErr = validatePassword(password, true, 6);
      if (pwdErr) return NextResponse.json({ success: false, message: pwdErr }, { status: 400 });
    }

    const ageErr = validateAge(age);
    if (ageErr) return NextResponse.json({ success: false, message: ageErr }, { status: 400 });

    if (nicNumber) {
      const nicErr = validateNIC(nicNumber, false);
      if (nicErr) return NextResponse.json({ success: false, message: nicErr }, { status: 400 });
    }

    if (mobileNumber) {
      const phoneErr = validatePhone(mobileNumber, false);
      if (phoneErr) return NextResponse.json({ success: false, message: phoneErr }, { status: 400 });
    }

    if (instituteEmail && instituteEmail.trim() !== "") {
      const instErr = validateEmail(instituteEmail);
      if (instErr) return NextResponse.json({ success: false, message: `Institute email invalid: ${instErr}` }, { status: 400 });
    }

    const posErr = validateRequiredText(finalPos, "Position", 2);
    if (posErr) return NextResponse.json({ success: false, message: posErr }, { status: 400 });

    const addrErr = validateRequiredText(address, "Residential Address", 5);
    if (addrErr) return NextResponse.json({ success: false, message: addrErr }, { status: 400 });

    const existing = await (Employee as any).findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json(
        { success: false, message: "An employee with this email already exists" },
        { status: 400 }
      );
    }

    const finalType = employmentType === "INTERN" ? "INTERN" : "PERMANENT";
    let finalDuration = "";
    let finalStartDate = "";
    let finalEndDate = "";

    if (finalType === "INTERN") {
      finalDuration = internDuration === "12_MONTHS" ? "12_MONTHS" : "6_MONTHS";
      finalStartDate =
        internStartDate ||
        new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
      if (internEndDate) {
        finalEndDate = internEndDate;
      } else {
        const [y, m, d] = finalStartDate.split("-").map(Number);
        const monthsToAdd = finalDuration === "12_MONTHS" ? 12 : 6;
        const endDate = new Date(y, m - 1 + monthsToAdd, d);
        const endY = endDate.getFullYear();
        const endM = String(endDate.getMonth() + 1).padStart(2, "0");
        const endD = String(endDate.getDate()).padStart(2, "0");
        finalEndDate = `${endY}-${endM}-${endD}`;
      }
    }

    let hashedPassword = "";
    if (password && typeof password === "string" && password.trim() !== "") {
      hashedPassword = await bcrypt.hash(password.trim(), 10);
    } else if (!isNonDev && password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    const newEmployee = await Employee.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      age: Number(age),
      birthday: birthday || "",
      nicNumber: nicNumber || "",
      mobileNumber: mobileNumber || "",
      institute: institute || "",
      instituteEmail: (instituteEmail || "").toLowerCase(),
      role: finalRole,
      category: finalCategory,
      position: finalPos,
      address,
      employmentType: finalType,
      internDuration: finalDuration,
      internStartDate: finalStartDate,
      internEndDate: finalEndDate,
    });

    // Send credentials to employee email in background without blocking response
    sendEmployeeCredentialsEmail({
      toEmail: newEmployee.email,
      name: newEmployee.name,
      rawPassword: password,
      position: newEmployee.position,
      role: newEmployee.role,
      category: newEmployee.category,
      employmentType: newEmployee.employmentType,
      internDuration: newEmployee.internDuration,
      internEndDate: newEmployee.internEndDate,
      age: newEmployee.age,
      nicNumber: newEmployee.nicNumber,
      mobileNumber: newEmployee.mobileNumber,
      institute: newEmployee.institute,
      instituteEmail: newEmployee.instituteEmail,
      address: newEmployee.address,
    }).catch((emailErr) => {
      console.error("Failed to send credentials email to employee:", emailErr);
    });

    return NextResponse.json({
      success: true,
      employee: {
        id: newEmployee._id,
        name: newEmployee.name,
        email: newEmployee.email,
        age: newEmployee.age,
        nicNumber: newEmployee.nicNumber,
        mobileNumber: newEmployee.mobileNumber,
        institute: newEmployee.institute,
        instituteEmail: newEmployee.instituteEmail,
        role: newEmployee.role,
        category: newEmployee.category,
        position: newEmployee.position,
        address: newEmployee.address,
        employmentType: newEmployee.employmentType,
        internDuration: newEmployee.internDuration,
        internStartDate: newEmployee.internStartDate,
        internEndDate: newEmployee.internEndDate,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/employees - Update an employee record
export async function PUT(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const body = await req.json();
    const {
      id,
      name,
      email,
      password,
      age,
      birthday,
      nicNumber,
      mobileNumber,
      institute,
      instituteEmail,
      role,
      category,
      position,
      address,
      employmentType,
      internDuration,
      internStartDate,
      internEndDate,
    } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Employee ID is required for update" },
        { status: 400 }
      );
    }

    if (name !== undefined) {
      const err = validateName(name, "Full Name");
      if (err) return NextResponse.json({ success: false, message: err }, { status: 400 });
    }
    if (email !== undefined) {
      const err = validateEmail(email);
      if (err) return NextResponse.json({ success: false, message: err }, { status: 400 });
    }
    if (age !== undefined && age !== "") {
      const err = validateAge(age);
      if (err) return NextResponse.json({ success: false, message: err }, { status: 400 });
    }
    if (nicNumber !== undefined && nicNumber !== "") {
      const err = validateNIC(nicNumber, false);
      if (err) return NextResponse.json({ success: false, message: err }, { status: 400 });
    }
    if (mobileNumber !== undefined && mobileNumber !== "") {
      const err = validatePhone(mobileNumber, false);
      if (err) return NextResponse.json({ success: false, message: err }, { status: 400 });
    }
    if (instituteEmail !== undefined && instituteEmail.trim() !== "") {
      const err = validateEmail(instituteEmail);
      if (err) return NextResponse.json({ success: false, message: `Institute email invalid: ${err}` }, { status: 400 });
    }
    if (address !== undefined && address !== "") {
      const err = validateRequiredText(address, "Residential Address", 5);
      if (err) return NextResponse.json({ success: false, message: err }, { status: 400 });
    }
    if (password && typeof password === "string" && password.trim() !== "") {
      const err = validatePassword(password, true, 6);
      if (err) return NextResponse.json({ success: false, message: err }, { status: 400 });
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email.toLowerCase();
    if (age !== undefined && age !== "") updateData.age = Number(age);
    if (birthday !== undefined) updateData.birthday = birthday;
    if (nicNumber !== undefined) updateData.nicNumber = nicNumber;
    if (mobileNumber !== undefined) updateData.mobileNumber = mobileNumber;
    if (institute !== undefined) updateData.institute = institute;
    if (instituteEmail !== undefined) updateData.instituteEmail = instituteEmail.toLowerCase();
    if (position !== undefined) {
      updateData.position = position;
      updateData.role = role || position;
    } else if (role !== undefined) {
      updateData.role = role;
      updateData.position = role;
    }

    const checkPos = (position !== undefined ? position : "") || "";
    const checkRole = (role !== undefined ? role : "") || "";
    if (String(checkPos || checkRole).toUpperCase().includes("UI") || String(checkPos || checkRole).toUpperCase().includes("UX")) {
      updateData.category = "DEVELOPMENT";
    } else if (category !== undefined) {
      updateData.category = category;
    }
    if (address !== undefined) updateData.address = address;

    if (employmentType !== undefined) {
      updateData.employmentType = employmentType === "INTERN" ? "INTERN" : "PERMANENT";
      if (updateData.employmentType === "INTERN") {
        updateData.internDuration = internDuration === "12_MONTHS" ? "12_MONTHS" : "6_MONTHS";
        const baseStart =
          internStartDate ||
          new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
        updateData.internStartDate = baseStart;
        if (internEndDate) {
          updateData.internEndDate = internEndDate;
        } else {
          const [y, m, d] = baseStart.split("-").map(Number);
          const monthsToAdd = updateData.internDuration === "12_MONTHS" ? 12 : 6;
          const endDate = new Date(y, m - 1 + monthsToAdd, d);
          updateData.internEndDate = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, "0")}-${String(endDate.getDate()).padStart(2, "0")}`;
        }
      } else {
        updateData.internDuration = "";
        updateData.internStartDate = "";
        updateData.internEndDate = "";
      }
    }

    // Only hash & update password if a new non-empty password is provided
    if (password && typeof password === "string" && password.trim() !== "") {
      updateData.password = await bcrypt.hash(password.trim(), 10);
    }

    // Force clear model cache in dev mode before executing query
    if (process.env.NODE_ENV === "development" && (mongoose.models as any).Employee) {
      delete (mongoose.models as any).Employee;
    }

    const updatedEmployee = await (Employee as any).findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedEmployee) {
      return NextResponse.json(
        { success: false, message: `Employee with ID '${id}' not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Employee updated successfully",
      employee: updatedEmployee,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to update employee record" },
      { status: 500 }
    );
  }
}

// DELETE /api/employees - Delete an employee record
export async function DELETE(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Employee ID is required" },
        { status: 400 }
      );
    }

    await (Employee as any).findByIdAndDelete(id);
    return NextResponse.json({
      success: true,
      message: "Employee record deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
