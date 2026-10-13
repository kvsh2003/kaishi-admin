"use client";

import React from "react";
import {
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Loader2,
  Layout,
} from "lucide-react";

interface UiDesignsSectionProps {
  uiDesigns: any[];
  uiDesignsLoading: boolean;
  openAddUiDesignModal: () => void;
  openEditUiDesignModal: (item: any) => void;
  handleDeleteUiDesign: (id: string) => void;
}

export default function UiDesignsSection({
  uiDesigns,
  uiDesignsLoading,
  openAddUiDesignModal,
  openEditUiDesignModal,
  handleDeleteUiDesign,
}: UiDesignsSectionProps) {
  return (
          <div className="space-y-6">
      <div>
        <h2 className="text-lg sm:text-xl font-black uppercase text-slate-950">
          UI / UX Designs Showcase Management
        </h2>
        <p className="text-xs text-slate-500 font-medium">
          Manage UI design concepts, Figma showcases, mobile app portals, and prototype cards.
        </p>
      </div>

            {/* UI Designs Table / Cards */}
            {uiDesignsLoading ? (
              <div className="bg-white border border-slate-300 p-12 text-center text-slate-500 font-bold uppercase text-xs">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-700" />
                <span>Loading UI Designs...</span>
              </div>
            ) : uiDesigns.length === 0 ? (
              <div className="bg-white border border-slate-300 p-12 text-center space-y-4 shadow-xs">
                <Layout className="w-12 h-12 text-slate-300 mx-auto" />
                <div>
                  <h3 className="text-base font-bold text-slate-950 uppercase">No UI Designs Added Yet</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Add items like HealthCare Mobile Portal, Fintech Dashboard, or E-Commerce UI concepts with Figma tags.
                  </p>
                </div>
                <button
                  onClick={openAddUiDesignModal}
                  className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider px-5 py-2 inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4 text-emerald-400" />
                  <span>Add UI Design</span>
                </button>
              </div>
            ) : (
              <div className="bg-white border border-slate-300 shadow-sm overflow-x-auto w-full">
                <table className="w-full min-w-[650px] text-left text-xs text-slate-900 border-collapse">
                  <thead className="bg-slate-950 text-white uppercase text-[10px] tracking-widest">
                    <tr>
                      <th className="p-4 whitespace-nowrap">Preview</th>
                      <th className="p-4 whitespace-nowrap">Title & Subtitle</th>
                      <th className="p-4 whitespace-nowrap">Category</th>
                      <th className="p-4 whitespace-nowrap">Tags</th>
                      <th className="p-4 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {uiDesigns.map((u) => {
                      const uId = u.id || u._id;
                      return (
                        <tr key={uId} className="hover:bg-slate-50 font-medium">
                          <td className="p-4">
                            <div className="w-16 h-12 bg-slate-900 overflow-hidden border border-slate-200 shadow-xs relative rounded-xs">
                              <img
                                src={u.image}
                                alt={u.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-bold text-slate-950 text-sm flex items-center gap-1.5">
                              <span>{u.title}</span>
                              {u.link && u.link !== "#" && (
                                <a
                                  href={u.link}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-indigo-600 hover:text-indigo-800"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              )}
                            </div>
                            <div className="text-slate-500 text-xs font-semibold mt-0.5">{u.subtitle}</div>
                            {u.description && (
                              <div className="text-slate-400 text-[11px] font-normal line-clamp-1 mt-1">
                                {u.description}
                              </div>
                            )}
                          </td>
                          <td className="p-4">
                            <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold uppercase rounded-md">
                              {u.category || "Mobile UI"}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-1">
                              {u.tags && u.tags.length > 0 ? (
                                u.tags.map((tag: string, idx: number) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-semibold"
                                  >
                                    {tag}
                                  </span>
                                ))
                              ) : (
                                <span className="text-slate-400 text-[10px] italic">-</span>
                              )}
                            </div>
                          </td>
                          <td className="p-4 text-right space-x-2 whitespace-nowrap">
                            <button
                              onClick={() => openEditUiDesignModal(u)}
                              className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 text-[10px] font-bold uppercase transition-all inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Edit className="w-3 h-3 text-indigo-600" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => handleDeleteUiDesign(uId)}
                              className="p-1 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 transition-all cursor-pointer inline-flex items-center justify-center align-middle"
                              title="Delete UI Design"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        
  );
}
