import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import {
  getEffectiveAllowedDashboards,
  getEffectiveAllowedFeatures,
} from "@/lib/adminPermissions";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ success: false, user: null }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const dbUser = await User.findById(user.userId)
      .select("theme role allowedDashboards allowedFeatures")
      .lean();
    const typedDbUser = dbUser as {
      theme?: string;
      role?: string;
      allowedDashboards?: string[];
      allowedFeatures?: string[];
    } | null;
    const rawTheme = typedDbUser?.theme;
    const theme = rawTheme === "dark" || rawTheme === "system" ? rawTheme : "light";
    const effectiveRole = typedDbUser?.role || user.role;
    const effectiveFeatures = getEffectiveAllowedFeatures(
      effectiveRole,
      typedDbUser?.allowedFeatures,
      typedDbUser?.allowedDashboards
    );
    const effectiveDashboards = getEffectiveAllowedDashboards(
      effectiveRole,
      typedDbUser?.allowedDashboards,
      effectiveFeatures
    );

    return NextResponse.json({
      success: true,
      user: {
        ...user,
        role: effectiveRole,
        theme,
        allowedDashboards: effectiveDashboards,
        allowedFeatures: effectiveFeatures,
      },
    });
  } catch {
    return NextResponse.json({
      success: true,
      user: { ...user, theme: "light" },
    });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const theme = body?.theme;
    if (theme !== "light" && theme !== "dark" && theme !== "system") {
      return NextResponse.json(
        { success: false, message: "Invalid theme value" },
        { status: 400 }
      );
    }

    await connectToDatabase();
    await User.findByIdAndUpdate(user.userId, { theme });

    return NextResponse.json({ success: true, theme });
  } catch (error) {
    console.error("Failed to update user theme:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save theme preference" },
      { status: 500 }
    );
  }
}
