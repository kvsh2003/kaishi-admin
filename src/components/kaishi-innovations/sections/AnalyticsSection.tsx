"use client";

import React from "react";
import { Eye, Globe, Loader2, Heart, FolderGit2, ChevronRight } from "lucide-react";
import UpcomingBirthdaysWidget from "./UpcomingBirthdaysWidget";

interface AnalyticsSectionProps {
  analyticsLoading: boolean;
  analyticsData: any;
  employees?: any[];
}

export default function AnalyticsSection({
  analyticsLoading,
  analyticsData,
  employees = [],
}: AnalyticsSectionProps) {
  if (analyticsLoading) {
    return (
      <div className="bg-white border border-zinc-200/90 rounded-xl p-12 text-center text-zinc-400 font-medium text-xs flex items-center justify-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-zinc-700" />
        <span>Loading Web Analytics & Visitor IP Insights...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sub-header tabs bar (Matches "Summary   Financial") */}
      <div className="flex items-center justify-between border-b border-zinc-200/80">
        <div className="flex items-center gap-6">
          <span className="border-b-2 border-zinc-900 pb-2.5 text-xs font-semibold text-zinc-900">
            Summary
          </span>
          <span className="pb-2.5 text-xs font-medium text-zinc-400">
            Visitor Telemetry
          </span>
        </div>
        <div className="pb-2 flex items-center gap-2 text-xs text-zinc-400">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-[11px] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Live Telemetry</span>
          </span>
        </div>
      </div>

      {/* Top Summary Metrics Schedule Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-zinc-200/90 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70 bg-white">
        <div className="p-4 flex items-center justify-between">
          <div>
            <span className="text-2xl font-semibold text-zinc-900 block">
              {analyticsData?.summary?.totalWebViews || 0}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-0.5">
              Total Web Views (Unique IPs)
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#f4f4f2] flex items-center justify-center text-zinc-700 border border-zinc-200/80">
            <Globe className="w-4 h-4" />
          </div>
        </div>

        <div className="p-4 flex items-center justify-between">
          <div>
            <span className="text-2xl font-semibold text-zinc-900 block">
              {analyticsData?.summary?.totalProjectViews || 0}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-0.5">
              Total Project Card Views
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#f4f4f2] flex items-center justify-center text-zinc-700 border border-zinc-200/80">
            <Eye className="w-4 h-4" />
          </div>
        </div>

        <div className="p-4 flex items-center justify-between">
          <div>
            <span className="text-2xl font-semibold text-zinc-900 block">
              {analyticsData?.summary?.totalProjectLikes || 0}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-0.5">
              Total Project Likes
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-rose-50 flex items-center justify-center text-rose-500 border border-rose-200/60">
            <Heart className="w-4 h-4 fill-rose-500" />
          </div>
        </div>

        <div className="p-4 flex items-center justify-between">
          <div>
            <span className="text-2xl font-semibold text-zinc-900 block">
              {analyticsData?.summary?.completedProjects || 0}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-0.5">
              Published Showcase Projects
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#f4f4f2] flex items-center justify-center text-zinc-700 border border-zinc-200/80">
            <FolderGit2 className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Upcoming Employee Birthdays */}
      <UpcomingBirthdaysWidget employees={employees} />

      {/* PROJECT ANALYTICS SCHEDULE ROWS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-900">
            Projects Views &amp; Likes Schedule{" "}
            <span className="text-zinc-400 font-normal ml-1">
              {analyticsData?.projectAnalytics?.length || 0}
            </span>
          </h3>
        </div>

        <div className="space-y-2.5">
          {analyticsData?.projectAnalytics?.map((p: any) => (
            <div
              key={p.id}
              className="bg-white border border-zinc-200/90 rounded-lg hover:border-zinc-300 transition-all grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-200/70"
            >
              {/* Col 1: Thumbnail + Title */}
              <div className="md:col-span-3 p-3.5 flex items-center gap-3.5">
                <div className="w-14 h-14 bg-[#f4f4f2] rounded-md overflow-hidden border border-zinc-200/80 shrink-0">
                  <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0">
                  <span className="font-semibold text-zinc-900 text-[13px] block truncate">
                    {p.title}
                  </span>
                  <span className="text-zinc-400 text-[11px] block truncate">
                    {p.subtitle}
                  </span>
                  <span className="text-zinc-800 text-[11px] font-medium block mt-1">
                    PRJ-{String(p.id).slice(-3).toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Col 2: Views & Likes Metrics */}
              <div className="md:col-span-2 p-3.5 grid grid-cols-2 gap-2">
                <div>
                  <div className="text-[13px] font-medium text-zinc-900">
                    {p.viewsCount || 0}
                  </div>
                  <div className="text-[11px] text-zinc-400">Total Views</div>
                </div>
                <div>
                  <div className="text-[13px] font-medium text-zinc-900">
                    {p.likesCount || 0}
                  </div>
                  <div className="text-[11px] text-zinc-400">Total Likes</div>
                </div>
              </div>

              {/* Col 3: Viewed IPs */}
              <div className="md:col-span-3 p-3.5 flex flex-col justify-between">
                <div className="flex flex-wrap gap-1 max-h-14 overflow-y-auto">
                  {p.viewIps && p.viewIps.length > 0 ? (
                    p.viewIps.map((ipStr: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-[#f4f4f2] border border-zinc-200/80 rounded text-[10px] font-mono text-zinc-700"
                      >
                        {ipStr}
                      </span>
                    ))
                  ) : (
                    <span className="text-zinc-400 text-xs">-</span>
                  )}
                </div>
                <div className="text-[11px] text-zinc-400 mt-1">Viewed IP Addresses</div>
              </div>

              {/* Col 4: Liked IPs */}
              <div className="md:col-span-2 p-3.5 flex flex-col justify-between">
                <div className="flex flex-wrap gap-1 max-h-14 overflow-y-auto">
                  {p.likeIps && p.likeIps.length > 0 ? (
                    p.likeIps.map((ipStr: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-rose-50 border border-rose-200/60 rounded text-[10px] font-mono text-rose-700"
                      >
                        {ipStr}
                      </span>
                    ))
                  ) : (
                    <span className="text-zinc-400 text-xs">-</span>
                  )}
                </div>
                <div className="text-[11px] text-zinc-400 mt-1">Liked IP Addresses</div>
              </div>

              {/* Col 5: Status & Action */}
              <div className="md:col-span-2 p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[12px] font-medium text-zinc-900">Portfolio</div>
                    <div className="text-[11px] text-zinc-400">Active Item</div>
                  </div>
                  <span className="w-6 h-6 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Approved</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* WEBSITE VISITORS LOGS TABLE */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-900">
            Recent Website Visitor Logs{" "}
            <span className="text-zinc-400 font-normal ml-1">
              {analyticsData?.pageViews?.slice(0, 15).length || 0}
            </span>
          </h3>
        </div>

        <div className="bg-white border border-zinc-200/90 rounded-lg overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-800 border-collapse">
            <thead className="bg-[#f8f8f7] text-zinc-400 font-medium text-[11px] border-b border-zinc-200/80">
              <tr>
                <th className="py-3 px-4">Visitor Network IP</th>
                <th className="py-3 px-4">Page Path</th>
                <th className="py-3 px-4">User Agent / Device</th>
                <th className="py-3 px-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/70">
              {analyticsData?.pageViews?.slice(0, 15).map((pv: any) => (
                <tr key={pv.id} className="hover:bg-[#f8f8f7]/60 transition-colors">
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-1 bg-[#f4f4f2] border border-zinc-200/80 text-zinc-800 rounded-md text-[11px] font-mono font-medium">
                      {pv.ip}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-medium text-zinc-900">{pv.path}</td>
                  <td className="py-3 px-4 text-zinc-500 truncate max-w-xs text-[11px]">
                    {pv.userAgent}
                  </td>
                  <td className="py-3 px-4 text-zinc-400">
                    {new Date(pv.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
