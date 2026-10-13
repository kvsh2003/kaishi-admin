"use client";

import React from "react";
import { Plus, Edit, Trash2, ExternalLink, Loader2, FolderGit2, Eye, Heart } from "lucide-react";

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
          <div className="space-y-6">
      <div>
        <h2 className="text-lg sm:text-xl font-black uppercase text-slate-950">
          Projects Showcase Management
        </h2>
        <p className="text-xs text-slate-500 font-medium">
          Manage featured portfolio case studies and enterprise client projects for Kaishi Innovations website.
        </p>
      </div>

            {/* Projects Table / Grid */}
            {projectsLoading ? (
              <div className="bg-white border border-slate-300 p-12 text-center text-slate-500 font-bold uppercase text-xs">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-700" />
                <span>Loading Projects...</span>
              </div>
            ) : projects.length === 0 ? (
              <div className="bg-white border border-slate-300 p-12 text-center space-y-4 shadow-xs">
                <FolderGit2 className="w-12 h-12 text-slate-300 mx-auto" />
                <div>
                  <h3 className="text-base font-bold text-slate-950 uppercase">No Projects Added Yet</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Click the "Add New Project" button above to upload a project image to Cloudinary and publish your showcase.
                  </p>
                </div>
                <button
                  onClick={openAddProjectModal}
                  className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider px-5 py-2 inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4 text-emerald-400" />
                  <span>Add Project</span>
                </button>
              </div>
            ) : (
              <div className="bg-white border border-slate-300 shadow-sm overflow-x-auto w-full">
                <table className="w-full min-w-[760px] text-left text-xs text-slate-900 border-collapse">
                  <thead className="bg-slate-950 text-white uppercase text-[10px] tracking-widest">
                    <tr>
                      <th className="p-4 whitespace-nowrap">Image</th>
                      <th className="p-4 whitespace-nowrap">Project Title & Subtitle</th>
                      <th className="p-4 whitespace-nowrap">Categories</th>
                      <th className="p-4 whitespace-nowrap">Tag</th>
                      <th className="p-4 whitespace-nowrap">Views / Likes</th>
                      <th className="p-4 whitespace-nowrap">Date</th>
                      <th className="p-4 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {projects.map((p) => {
                      const projId = p.id || p._id;
                      return (
                        <tr key={projId} className="hover:bg-slate-50 font-medium">
                          <td className="p-4">
                            <div className="w-16 h-12 bg-slate-900 overflow-hidden border border-slate-200 shadow-xs relative rounded-xs">
                              <img
                                src={p.image}
                                alt={p.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-bold text-slate-950 text-sm flex items-center gap-1.5">
                              <span>{p.title}</span>
                              {p.link && (
                                <a
                                  href={p.link}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-indigo-600 hover:text-indigo-800"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              )}
                            </div>
                            <div className="text-slate-500 text-xs font-semibold mt-0.5">{p.subtitle}</div>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-1">
                              {p.categories && p.categories.length > 0 ? (
                                p.categories.map((c: string, idx: number) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold uppercase"
                                  >
                                    {c}
                                  </span>
                                ))
                              ) : (
                                <span className="text-slate-400 text-[10px] italic">None</span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            {p.tagLabel ? (
                              <span
                                className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${
                                  p.tagColor || "text-purple-600 bg-purple-50 border-purple-100"
                                }`}
                              >
                                {p.tagLabel}
                              </span>
                            ) : (
                              <span className="text-slate-400 text-[10px] italic">-</span>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <span className="inline-flex items-center gap-1 font-bold text-slate-950 text-xs">
                                <Eye className="w-3.5 h-3.5 text-slate-500" />
                                {p.viewsCount || 0}
                              </span>
                              <span className="inline-flex items-center gap-1 font-bold text-rose-600 text-xs">
                                <Heart className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
                                {p.likesCount || 0}
                              </span>
                            </div>
                          </td>
                          <td className="p-4 text-slate-700 font-semibold">{p.date}</td>
                          <td className="p-4 text-right space-x-2 whitespace-nowrap">
                            <button
                              onClick={() => openEditProjectModal(p)}
                              className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 text-[10px] font-bold uppercase transition-all inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Edit className="w-3 h-3 text-indigo-600" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => handleDeleteProject(projId)}
                              className="p-1 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 transition-all cursor-pointer inline-flex items-center justify-center align-middle"
                              title="Delete Project"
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
