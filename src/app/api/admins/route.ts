import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { getAuthUser } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { validateName, validateEmail, validatePassword } from "@/lib/validation";
import { ALL_FEATURE_IDS, ROLE_DEFAULT_FEATURES } from "@/lib/adminPermissions";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function normalizeRole(role: string): "Super Admin" | "Admin" | "HR Manager" | null {
  if (!role || typeof role !== "string") return null;
  const clean = role.trim().toLowerCase().replace(/_/g, " ");
  if (clean === "super admin" || clean === "superadmin") return "Super Admin";
  if (clean === "admin") return "Admin";
  if (clean === "hr manager" || clean === "hrmanager" || clean === "hr") return "HR Manager";
  return null;
}

export async function GET() {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const admins = await User.find({}, "-password").sort({ createdAt: -1 });

    // Backfill allowedFeatures & theme in DB for legacy user documents missing them
    for (const adm of admins) {
      let changed = false;
      if (!Array.isArray(adm.allowedFeatures) || adm.allowedFeatures.length === 0) {
        adm.allowedFeatures = ROLE_DEFAULT_FEATURES[adm.role] || ALL_FEATURE_IDS;
        changed = true;
      }
      if (!adm.theme) {
        adm.theme = "light";
        changed = true;
      }
      if (changed) {
        await adm.save();
      }
    }

    return NextResponse.json({ success: true, admins });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const { name, email, password, role, allowedFeatures } = await req.json();

    const nameErr = validateName(name, "Full Name");
    if (nameErr) return NextResponse.json({ success: false, message: nameErr }, { status: 400 });

    const emailErr = validateEmail(email);
    if (emailErr) return NextResponse.json({ success: false, message: emailErr }, { status: 400 });

    const pwdErr = validatePassword(password, true, 6);
    if (pwdErr) return NextResponse.json({ success: false, message: pwdErr }, { status: 400 });

    const normalizedRole = normalizeRole(role);
    if (!normalizedRole) {
      return NextResponse.json({ success: false, message: "Role must be Super Admin, Admin, or HR Manager." }, { status: 400 });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json(
        { success: false, message: "User with this email already exists" },
        { status: 400 }
      );
    }

    const sanitizedFeatures = Array.isArray(allowedFeatures)
      ? allowedFeatures.filter((f: any) => typeof f === "string" && ALL_FEATURE_IDS.includes(f))
      : ROLE_DEFAULT_FEATURES[normalizedRole] || ALL_FEATURE_IDS;

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: normalizedRole,
      allowedFeatures: sanitizedFeatures.length > 0 ? sanitizedFeatures : ROLE_DEFAULT_FEATURES[normalizedRole],
    });

    return NextResponse.json({
      success: true,
      admin: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        allowedFeatures: newUser.allowedFeatures,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const { id, name, email, password, role, allowedFeatures } = await req.json();

    if (!id) {
      return NextResponse.json({ success: false, message: "Admin ID is required" }, { status: 400 });
    }

    const nameErr = validateName(name, "Full Name");
    if (nameErr) return NextResponse.json({ success: false, message: nameErr }, { status: 400 });

    const emailErr = validateEmail(email);
    if (emailErr) return NextResponse.json({ success: false, message: emailErr }, { status: 400 });

    if (password && password.trim() !== "") {
      const pwdErr = validatePassword(password, true, 6);
      if (pwdErr) return NextResponse.json({ success: false, message: pwdErr }, { status: 400 });
    }

    const normalizedRole = normalizeRole(role);
    if (!normalizedRole) {
      return NextResponse.json({ success: false, message: "Role must be Super Admin, Admin, or HR Manager." }, { status: 400 });
    }

    const existingUser = await User.findById(id);
    if (!existingUser) {
      return NextResponse.json({ success: false, message: "Admin user not found" }, { status: 404 });
    }

    if (email.toLowerCase() !== existingUser.email) {
      const emailTaken = await User.findOne({ email: email.toLowerCase() });
      if (emailTaken) {
        return NextResponse.json(
          { success: false, message: "Email is already in use by another user" },
          { status: 400 }
        );
      }
    }

    existingUser.name = name;
    existingUser.email = email.toLowerCase();
    existingUser.role = normalizedRole;
    if (Array.isArray(allowedFeatures)) {
      const sanitizedFeatures = allowedFeatures.filter(
        (f: any) => typeof f === "string" && ALL_FEATURE_IDS.includes(f)
      );
      existingUser.allowedFeatures = sanitizedFeatures;
      existingUser.markModified("allowedFeatures");
    } else if (!Array.isArray(existingUser.allowedFeatures) || existingUser.allowedFeatures.length === 0) {
      existingUser.allowedFeatures = ROLE_DEFAULT_FEATURES[normalizedRole] || ALL_FEATURE_IDS;
      existingUser.markModified("allowedFeatures");
    }

    if (password && password.trim() !== "") {
      existingUser.password = await bcrypt.hash(password, 10);
    }

    await existingUser.save();

    return NextResponse.json({
      success: true,
      message: "Admin user updated successfully",
      admin: {
        id: existingUser._id,
        name: existingUser.name,
        email: existingUser.email,
        role: existingUser.role,
        allowedFeatures: existingUser.allowedFeatures,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, message: "ID required" }, { status: 400 });
    }

    const targetUser = await User.findById(id);
    if (!targetUser) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    if (targetUser.email.toLowerCase() === authUser.email.toLowerCase()) {
      return NextResponse.json({ success: false, message: "You cannot delete your own account" }, { status: 400 });
    }

    await User.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Admin user removed" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
