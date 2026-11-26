"use client";

import React from "react";
import {
  Plus,
  Trash2,
  Loader2,
  Layout,
  ChevronRight,
  Link2,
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
    <div className="space-y-5">
      {/* Sub-header tabs bar */}
      <div className="flex items-center justify-between border-b border-zinc-200/80">
        <div className="flex items-center gap-6">
          <span className="border-b-2 border-zinc-900 pb-2.5 text-xs font-semibold text-zinc-900">
            Summary
          </span>
          <span className="pb-2.5 text-xs font-medium text-zinc-400">
            Design Library
          </span>
        </div>
      </div>

      {/* Group Title */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-900">
          UI / UX Design Library{" "}
          <span className="text-zinc-400 font-normal ml-1">{uiDesigns.length}</span>
        </h2>
      </div>

      {uiDesignsLoading ? (
        <div className="bg-white border border-zinc-200/90 rounded-xl p-12 text-center text-zinc-400 font-medium text-xs">
          <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-zinc-600" />
          <span>Loading UI Designs...</span>
        </div>
      ) : uiDesigns.length === 0 ? (
        <div className="bg-[#f8f8f7] border border-zinc-200/80 rounded-xl p-12 text-center space-y-4">
          <Layout className="w-10 h-10 text-zinc-300 mx-auto" />
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">No UI Designs Added Yet</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
              Add items like HealthCare Mobile Portal, Fintech Dashboard, or E-Commerce UI concepts.
            </p>
          </div>
          <button
            onClick={openAddUiDesignModal}
            className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-4 py-2 rounded-full inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add UI Design</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {uiDesigns.map((u, idx) => {
            const uId = u.id || u._id;
            return (
              <div
                key={uId}
                className="bg-white border border-zinc-200/90 rounded-lg hover:border-zinc-300 transition-all grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-200/70"
              >
                {/* Col 1: Preview Image + Title + Code */}
                <div className="md:col-span-3 p-3.5 flex items-center gap-3.5">
                  <div className="w-16 h-16 bg-[#f4f4f2] overflow-hidden border border-zinc-200/80 rounded-md shrink-0">
                    <img
                      src={u.image || u.imageUrl}
                      alt={u.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
                    <div>
                      <div className="font-semibold text-zinc-900 text-[13px] truncate">
                        {u.title}
                      </div>
                      <div className="text-zinc-400 text-[11px] truncate">{u.subtitle}</div>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs font-semibold text-zinc-800">
                        UI-{String(idx + 1).padStart(2, "0")}
                      </span>
                      {u.link && u.link !== "#" && (
                        <a
                          href={u.link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-zinc-400 hover:text-zinc-900"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Col 2: Category & Tags */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-[13px] font-medium text-zinc-900">
                      {u.category || "Mobile UI"}
                    </div>
                    <div className="text-[11px] text-zinc-400">Category</div>
                  </div>
                  <div>
                    <div className="text-[12px] font-medium text-zinc-800 truncate">
                      {u.tags && u.tags.length > 0 ? u.tags.join(", ") : "-"}
                    </div>
                    <div className="text-[11px] text-zinc-400">Design Tags</div>
                  </div>
                </div>

                {/* Col 3: Description */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-between">
                  <div className="text-[12px] text-zinc-700 line-clamp-2">
                    {u.description || "Interactive UI concept"}
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1">Specification</div>
                </div>

                {/* Col 4: Status & Actions */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[12px] font-medium text-zinc-900">Kaishi Design</div>
                      <div className="text-[11px] text-zinc-400">UI System</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDeleteUiDesign(uId)}
                        className="p-1 text-zinc-400 hover:text-rose-600 rounded-full hover:bg-rose-50 transition-all cursor-pointer"
                        title="Delete UI Design"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => openEditUiDesignModal(u)}
                        className="w-6 h-6 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-zinc-900 cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>Approved</span>
                    </span>

                    <button
                      onClick={() => openEditUiDesignModal(u)}
                      className="px-3.5 py-1 bg-[#111111] hover:bg-zinc-800 text-white text-[11px] font-medium rounded-full transition-all cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
