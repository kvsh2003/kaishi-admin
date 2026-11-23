"use client";

import React from "react";
import { BookOpen } from "lucide-react";

export default function BlogsSection() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-zinc-200/80">
        <div className="flex items-center gap-6">
          <span className="border-b-2 border-zinc-900 pb-2.5 text-xs font-semibold text-zinc-900">
            Summary
          </span>
          <span className="pb-2.5 text-xs font-medium text-zinc-400">
            Editorial
          </span>
        </div>
      </div>

      <h2 className="text-sm font-semibold text-zinc-900">
        Blogs &amp; Articles <span className="text-zinc-400 font-normal ml-1">0</span>
      </h2>

      <div className="bg-[#f8f8f7] border border-zinc-200/80 rounded-xl p-12 text-center space-y-3">
        <BookOpen className="w-9 h-9 text-zinc-300 mx-auto" />
        <p className="text-sm font-semibold text-zinc-800">
          Blog publishing and CMS features coming soon
        </p>
        <p className="text-xs text-zinc-500 max-w-md mx-auto">
          Manage blog posts, article tags, authors, and SEO metadata directly from this dashboard module.
        </p>
      </div>
    </div>
  );
}
