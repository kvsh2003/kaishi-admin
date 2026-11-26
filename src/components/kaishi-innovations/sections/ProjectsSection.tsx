"use client";

import React from "react";
import { Plus, Trash2, Loader2, FolderGit2, ChevronRight, Link2 } from "lucide-react";

interface ProjectsSectionProps {
  projects: any[];
  projectsLoading: boolean;
  openAddProjectModal: () => void;
  openEditProjectModal: (project: any) => void;
  handleDeleteProject: (id: string) => void;
}

export default function ProjectsSection({
  projects,
  projectsLoading,
  openAddProjectModal,
  openEditProjectModal,
  handleDeleteProject,
}: ProjectsSectionProps) {
  return (
    <div className="space-y-5">
      {/* Sub-header tabs bar */}
      <div className="flex items-center justify-between border-b border-zinc-200/80">
        <div className="flex items-center gap-6">
          <span className="border-b-2 border-zinc-900 pb-2.5 text-xs font-semibold text-zinc-900">
            Summary
          </span>
          <span className="pb-2.5 text-xs font-medium text-zinc-400">
            Portfolio Schedule
          </span>
        </div>
      </div>

      {/* Group Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-900">
          Showcase Projects{" "}
          <span className="text-zinc-400 font-normal ml-1">{projects.length}</span>
        </h2>
      </div>

      {projectsLoading ? (
        <div className="bg-white border border-zinc-200/90 rounded-xl p-12 text-center text-zinc-400 font-medium text-xs">
          <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-zinc-600" />
          <span>Loading Projects...</span>
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-[#f8f8f7] border border-zinc-200/80 rounded-xl p-12 text-center space-y-4">
          <FolderGit2 className="w-10 h-10 text-zinc-300 mx-auto" />
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">No Projects Added Yet</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
              Click the &quot;Add Project&quot; button to upload a project image and publish your showcase.
            </p>
          </div>
          <button
            onClick={openAddProjectModal}
            className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-4 py-2 rounded-full inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Project</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {projects.map((p, idx) => {
            const projId = p.id || p._id;
            return (
              <div
                key={projId}
                className="bg-white border border-zinc-200/90 rounded-lg hover:border-zinc-300 transition-all grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-200/70"
              >
                {/* Col 1: Image + Title + Code */}
                <div className="md:col-span-3 p-3.5 flex items-center gap-3.5">
                  <div className="w-16 h-16 bg-[#f4f4f2] overflow-hidden border border-zinc-200/80 rounded-md shrink-0">
                    <img
                      src={p.image}
                      alt={p.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
                    <div>
                      <div className="font-semibold text-zinc-900 text-[13px] truncate">
                        {p.title}
                      </div>
                      <div className="text-zinc-400 text-[11px] truncate">{p.subtitle}</div>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs font-semibold text-zinc-800">
                        PR-{String(idx + 1).padStart(2, "0")}
                      </span>
                      {p.link && (
                        <a
                          href={p.link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-zinc-400 hover:text-zinc-900"
                          title="Open Project URL"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Col 2: Category & Tag */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-[13px] font-medium text-zinc-900">
                      {p.tagLabel || "Portfolio"}
                    </div>
                    <div className="text-[11px] text-zinc-400">Primary Tag</div>
                  </div>
                  <div>
                    <div className="text-[12px] font-medium text-zinc-800 truncate">
                      {p.categories && p.categories.length > 0
                        ? p.categories.join(", ")
                        : "General"}
                    </div>
                    <div className="text-[11px] text-zinc-400">Categories</div>
                  </div>
                </div>

                {/* Col 3: Views, Likes, Date */}
                <div className="md:col-span-3 p-3.5 grid grid-cols-3 gap-2">
                  <div>
                    <div className="text-[13px] font-medium text-zinc-900">
                      {p.viewsCount || 0}
                    </div>
                    <div className="text-[11px] text-zinc-400">Views</div>
                  </div>
                  <div>
                    <div className="text-[13px] font-medium text-zinc-900">
                      {p.likesCount || 0}
                    </div>
                    <div className="text-[11px] text-zinc-400">Likes</div>
                  </div>
                  <div>
                    <div className="text-[12px] font-medium text-zinc-900">
                      {p.date || "-"}
                    </div>
                    <div className="text-[11px] text-zinc-400">Published</div>
                  </div>
                </div>

                {/* Col 4: Status & Edit Button */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[12px] font-medium text-zinc-900">Kaishi Showcase</div>
                      <div className="text-[11px] text-zinc-400">Live Case Study</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDeleteProject(projId)}
                        className="p-1 text-zinc-400 hover:text-rose-600 rounded-full hover:bg-rose-50 transition-all cursor-pointer"
                        title="Delete Project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => openEditProjectModal(p)}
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
                      onClick={() => openEditProjectModal(p)}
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
