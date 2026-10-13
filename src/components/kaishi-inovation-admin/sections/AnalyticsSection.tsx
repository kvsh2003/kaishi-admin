"use client";

import React from "react";
import { Eye, Users, Globe, Loader2, Heart, FolderGit2 } from "lucide-react";

interface AnalyticsSectionProps {
  analyticsLoading: boolean;
  analyticsData: any;
}

export default function AnalyticsSection({
  analyticsLoading,
  analyticsData,
}: AnalyticsSectionProps) {
  if (analyticsLoading) {
    return (
      <div className="bg-white border border-slate-300 p-12 text-center text-slate-500 font-bold uppercase text-xs flex items-center justify-center gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-slate-950" />
        <span>Loading Web Analytics & Visitor IP Insights...</span>
      </div>
    );
  }

  return (
          <div className="space-y-8">
            {/* Top Summary Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-300 p-6 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                    Total Web Views
                  </span>
                  <span className="text-3xl font-black text-slate-950">
                    {analyticsData?.summary?.totalWebViews || 0}
                  </span>
                  <span className="text-[11px] text-emerald-600 font-bold block mt-1">
                    Unique IP Visitor Logs
                  </span>
                </div>
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-950 border border-slate-200">
                  <Globe className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white border border-slate-300 p-6 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                    Total Project Views
                  </span>
                  <span className="text-3xl font-black text-slate-950">
                    {analyticsData?.summary?.totalProjectViews || 0}
                  </span>
                  <span className="text-[11px] text-slate-500 font-bold block mt-1">
                    Project Card Engagements
                  </span>
                </div>
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-950 border border-slate-200">
                  <Eye className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white border border-slate-300 p-6 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                    Total Project Likes
                  </span>
                  <span className="text-3xl font-black text-rose-600">
                    {analyticsData?.summary?.totalProjectLikes || 0}
                  </span>
                  <span className="text-[11px] text-rose-500 font-bold block mt-1">
                    Unique IP Likes Received
                  </span>
                </div>
                <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-600 border border-rose-200">
                  <Heart className="w-6 h-6 fill-rose-600" />
                </div>
              </div>

              <div className="bg-white border border-slate-300 p-6 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                    Published Projects
                  </span>
                  <span className="text-3xl font-black text-slate-950">
                    {analyticsData?.summary?.completedProjects || 0}
                  </span>
                  <span className="text-[11px] text-slate-500 font-bold block mt-1">
                    Live Showcases Active
                  </span>
                </div>
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-950 border border-slate-200">
                  <FolderGit2 className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* PROJECT ANALYTICS TABLE WITH IP ARRAYS */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-black uppercase text-slate-950 flex items-center gap-2">
                  <FolderGit2 className="w-5 h-5 text-slate-900" />
                  <span>Projects Views &amp; Likes Breakdown with Visitor IPs</span>
                </h3>
              </div>

              {analyticsLoading ? (
                <div className="bg-white border border-slate-300 p-12 text-center text-slate-500 font-bold uppercase text-xs">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-700" />
                  <span>Loading Analytics Data...</span>
                </div>
              ) : (
                <div className="bg-white border border-slate-300 shadow-sm overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-900 border-collapse">
                    <thead className="bg-slate-950 text-white uppercase text-[10px] tracking-widest">
                      <tr>
                        <th className="p-4">Project Image &amp; Title</th>
                        <th className="p-4">Total Views</th>
                        <th className="p-4">Viewed IP Addresses</th>
                        <th className="p-4">Total Likes</th>
                        <th className="p-4">Liked IP Addresses</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {analyticsData?.projectAnalytics?.map((p: any) => (
                        <tr key={p.id} className="hover:bg-slate-50 font-medium">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-10 bg-slate-900 overflow-hidden border border-slate-200 shrink-0">
                                <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                              </div>
                              <div>
                                <span className="font-bold text-slate-950 text-sm block">{p.title}</span>
                                <span className="text-slate-500 text-[11px]">{p.subtitle}</span>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="inline-flex items-center gap-1 font-extrabold text-slate-950 text-sm">
                              <Eye className="w-4 h-4 text-slate-500" />
                              {p.viewsCount}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {p.viewIps && p.viewIps.length > 0 ? (
                                p.viewIps.map((ipStr: string, idx: number) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-0.5 bg-slate-100 border border-slate-300 text-[10px] font-mono font-bold text-slate-800"
                                  >
                                    {ipStr}
                                  </span>
                                ))
                              ) : (
                                <span className="text-slate-400 text-[10px] italic">No IPs logged</span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="inline-flex items-center gap-1 font-extrabold text-rose-600 text-sm">
                              <Heart className="w-4 h-4 fill-rose-600 text-rose-600" />
                              {p.likesCount}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {p.likeIps && p.likeIps.length > 0 ? (
                                p.likeIps.map((ipStr: string, idx: number) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-0.5 bg-rose-50 border border-rose-200 text-[10px] font-mono font-bold text-rose-700"
                                  >
                                    {ipStr}
                                  </span>
                                ))
                              ) : (
                                <span className="text-slate-400 text-[10px] italic">No Likes logged</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* WEBSITE VISITORS LOGS TABLE */}
            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-black uppercase text-slate-950 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-slate-900" />
                  <span>Recent Website Unique Visitor IPs Log</span>
                </h3>
              </div>

              <div className="bg-white border border-slate-300 shadow-sm overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-900 border-collapse">
                  <thead className="bg-slate-950 text-white uppercase text-[10px] tracking-widest">
                    <tr>
                      <th className="p-4">Visitor Network IP</th>
                      <th className="p-4">Page Path</th>
                      <th className="p-4">User Agent / Device</th>
                      <th className="p-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {analyticsData?.pageViews?.slice(0, 15).map((pv: any) => (
                      <tr key={pv.id} className="hover:bg-slate-50 font-medium">
                        <td className="p-4">
                          <span className="px-2.5 py-1 bg-slate-950 text-white text-[11px] font-mono font-bold">
                            {pv.ip}
                          </span>
                        </td>
                        <td className="p-4 font-bold text-slate-900">{pv.path}</td>
                        <td className="p-4 text-slate-600 truncate max-w-xs text-[11px]">
                          {pv.userAgent}
                        </td>
                        <td className="p-4 text-slate-500 font-semibold">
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
