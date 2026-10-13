"use client";

import React from "react";
import { BookOpen } from "lucide-react";

export default function BlogsSection() {
  return (
    <div className="space-y-6">
      <h2 className="text-lg sm:text-xl font-black uppercase text-slate-950">
        Blogs & Articles Page
      </h2>
      <div className="bg-white border border-slate-300 p-8 text-center space-y-4">
        <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
        <p className="text-sm font-bold text-slate-700 uppercase">
          Blog publishing and CMS features coming soon in next release
        </p>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Manage blog posts, article tags, authors, and SEO metadata directly from this dashboard module.
        </p>
      </div>
    </div>
  );
}
