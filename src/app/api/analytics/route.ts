import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import PageView from "@/models/PageView";
import Project from "@/models/Project";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    await connectToDatabase();

    const [totalWebViews, pageViews, projects] = await Promise.all([
      (PageView as any).countDocuments(),
      (PageView as any).find().sort({ createdAt: -1 }).limit(100).lean(),
      (Project as any).find().sort({ date: -1 }).lean(),
    ]);

    let totalProjectViews = 0;
    let totalProjectLikes = 0;

    const projectAnalytics = projects.map((p: any) => {
      const viewsCount = p.viewsCount || 0;
      const likesCount = p.likesCount || 0;
      totalProjectViews += viewsCount;
      totalProjectLikes += likesCount;

      return {
        id: p._id.toString(),
        title: p.title,
        subtitle: p.subtitle,
        image: p.image,
        viewsCount,
        likesCount,
        viewIps: p.viewIps || [],
        likeIps: p.likeIps || [],
      };
    });

    return NextResponse.json(
      {
        success: true,
        summary: {
          totalWebViews,
          totalProjectViews,
          totalProjectLikes,
          completedProjects: projects.length,
        },
        pageViews: pageViews.map((pv: any) => ({
          id: pv._id.toString(),
          ip: pv.ip,
          path: pv.path || "/",
          userAgent: pv.userAgent || "",
          createdAt: pv.createdAt,
        })),
        projectAnalytics,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("GET /api/analytics Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
