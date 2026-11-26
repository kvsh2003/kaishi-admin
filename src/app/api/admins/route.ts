import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { getAuthUser } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { validateName, validateEmail, validatePassword } from "@/lib/validation";
import {
  ADMIN_FEATURES,
  ALL_DASHBOARD_IDS,
  ALL_FEATURE_IDS,
  ROLE_DEFAULT_DASHBOARDS,
  ROLE_DEFAULT_FEATURES,
  getEffectiveAllowedDashboards,
  getEffectiveAllowedFeatures,
} from "@/lib/adminPermissions";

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

function sanitizePermissions(
  role: "Super Admin" | "Admin" | "HR Manager",
  rawDashboards?: any,
  rawFeatures?: any
) {
  const validDashboards = Array.isArray(rawDashboards)
    ? rawDashboards.filter(
        (d: any) => typeof d === "string" && (ALL_DASHBOARD_IDS as string[]).includes(d)
      )
    : [];

  const validFeatures = Array.isArray(rawFeatures)
    ? rawFeatures.filter((f: any) => typeof f === "string" && ALL_FEATURE_IDS.includes(f))
    : [];

  // Derive dashboards from selected features as well so they stay 100% consistent in MongoDB
  const dashboardSet = new Set<string>(validDashboards);
  for (const fid of validFeatures) {
    const def = ADMIN_FEATURES.find((f) => f.id === fid);
    if (def) {
      dashboardSet.add(def.dashboard);
    }
  }

  const finalDashboards =
    dashboardSet.size > 0
      ? Array.from(dashboardSet)
      : ROLE_DEFAULT_DASHBOARDS[role] || ["innovations"];

  // Keep only features belonging to the enabled dashboards
  const filteredFeatures = validFeatures.filter((fid: string) => {
    const def = ADMIN_FEATURES.find((f) => f.id === fid);
    return def ? finalDashboards.includes(def.dashboard) : false;
  });

  const finalFeatures =
    filteredFeatures.length > 0
      ? filteredFeatures
      : (ROLE_DEFAULT_FEATURES[role] || ALL_FEATURE_IDS).filter((fid) => {
          const def = ADMIN_FEATURES.find((f) => f.id === fid);
          return def ? finalDashboards.includes(def.dashboard) : true;
        });

  return {
    allowedDashboards: finalDashboards,
    allowedFeatures: finalFeatures,
  };
}

export async function GET() {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const admins = await User.find({}, "-password").sort({ createdAt: -1 });

    // Backfill allowedDashboards, allowedFeatures & theme in DB for legacy user documents
    for (const adm of admins) {
      let changed = false;
      const effFeatures = getEffectiveAllowedFeatures(
        adm.role,
        adm.allowedFeatures,
        adm.allowedDashboards
      );
      const effDashboards = getEffectiveAllowedDashboards(
        adm.role,
        adm.allowedDashboards,
        effFeatures
      );

      if (
        !Array.isArray(adm.allowedFeatures) ||
        adm.allowedFeatures.length === 0 ||
        adm.allowedFeatures.includes("language-academy")
      ) {
        adm.allowedFeatures = effFeatures;
        adm.markModified("allowedFeatures");
        changed = true;
      }

      if (!Array.isArray(adm.allowedDashboards) || adm.allowedDashboards.length === 0) {
        adm.allowedDashboards = effDashboards;
        adm.markModified("allowedDashboards");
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
    const { name, email, password, role, allowedDashboards, allowedFeatures } = await req.json();

    const nameErr = validateName(name, "Full Name");
    if (nameErr) return NextResponse.json({ success: false, message: nameErr }, { status: 400 });

    const emailErr = validateEmail(email);
    if (emailErr) return NextResponse.json({ success: false, message: emailErr }, { status: 400 });

    const pwdErr = validatePassword(password, true, 6);
    if (pwdErr) return NextResponse.json({ success: false, message: pwdErr }, { status: 400 });

    const normalizedRole = normalizeRole(role);
    if (!normalizedRole) {
      return NextResponse.json(
        { success: false, message: "Role must be Super Admin, Admin, or HR Manager." },
        { status: 400 }
      );
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json(
        { success: false, message: "User with this email already exists" },
        { status: 400 }
      );
    }

    const { allowedDashboards: cleanDashboards, allowedFeatures: cleanFeatures } =
      sanitizePermissions(normalizedRole, allowedDashboards, allowedFeatures);

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: normalizedRole,
      allowedDashboards: cleanDashboards,
      allowedFeatures: cleanFeatures,
    });

    return NextResponse.json({
      success: true,
      admin: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        allowedDashboards: newUser.allowedDashboards,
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
    const { id, name, email, password, role, allowedDashboards, allowedFeatures } =
      await req.json();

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
      return NextResponse.json(
        { success: false, message: "Role must be Super Admin, Admin, or HR Manager." },
        { status: 400 }
      );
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

    const { allowedDashboards: cleanDashboards, allowedFeatures: cleanFeatures } =
      sanitizePermissions(normalizedRole, allowedDashboards, allowedFeatures);

    existingUser.name = name;
    existingUser.email = email.toLowerCase();
    existingUser.role = normalizedRole;
    existingUser.allowedDashboards = cleanDashboards;
    existingUser.allowedFeatures = cleanFeatures;
    existingUser.markModified("allowedDashboards");
    existingUser.markModified("allowedFeatures");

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
        allowedDashboards: existingUser.allowedDashboards,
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
      return NextResponse.json(
        { success: false, message: "You cannot delete your own account" },
        { status: 400 }
      );
    }

    await User.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Admin user removed" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
