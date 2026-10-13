"use client";

import React from "react";
import { Loader2, X } from "lucide-react";

interface ProjectModalProps {
  showProjectModal: boolean;
  setShowProjectModal: (show: boolean) => void;
  editingProjectId: string | null;
  projectForm: any;
  setProjectForm: React.Dispatch<React.SetStateAction<any>>;
  setProjectSelectedFile: (file: File | null) => void;
  projectImagePreview: string;
  setProjectImagePreview: (url: string) => void;
  handleSaveProject: (e: React.FormEvent) => void;
  projectSubmitting: boolean;
}

export default function ProjectModal({
  showProjectModal,
  setShowProjectModal,
  editingProjectId,
  projectForm,
  setProjectForm,
  setProjectSelectedFile,
  projectImagePreview,
  setProjectImagePreview,
  handleSaveProject,
  projectSubmitting,
}: ProjectModalProps) {
  if (!showProjectModal) return null;
  return (
      
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-white border border-slate-300 p-6 sm:p-8 w-full max-w-2xl shadow-2xl space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="text-xl sm:text-2xl font-black uppercase text-slate-950">
                {editingProjectId ? "Edit Project Details" : "Add New Showcase Project"}
              </h3>
              <button
                onClick={() => setShowProjectModal(false)}
                className="text-slate-400 hover:text-slate-950 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-4 text-left text-xs max-h-[75vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold uppercase mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={projectForm.title}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, title: e.target.value })
                    }
                    placeholder="e.g. Remedy"
                    className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase mb-1">
                    Subtitle *
                  </label>
                  <input
                    type="text"
                    required
                    value={projectForm.subtitle}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, subtitle: e.target.value })
                    }
                    placeholder="e.g. Clothing Brand"
                    className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold uppercase mb-1">
                    Categories (Comma Separated)
                  </label>
                  <input
                    type="text"
                    value={projectForm.categoriesInput}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, categoriesInput: e.target.value })
                    }
                    placeholder="Web Development, E-Commerce"
                    className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={projectForm.date}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, date: e.target.value })
                    }
                    className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold uppercase mb-1">
                    Tag Label
                  </label>
                  <input
                    type="text"
                    value={projectForm.tagLabel}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, tagLabel: e.target.value })
                    }
                    placeholder="e.g. Retail"
                    className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase mb-1">
                    Tag Color (Tailwind Classes)
                  </label>
                  <input
                    type="text"
                    value={projectForm.tagColor}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, tagColor: e.target.value })
                    }
                    placeholder="text-purple-600 bg-purple-50 border border-purple-100"
                    className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-mono text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">
                  Project Link / URL
                </label>
                <input
                  type="url"
                  value={projectForm.link}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, link: e.target.value })
                  }
                  placeholder="https://remedy-nu.vercel.app/"
                  className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-medium"
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={projectForm.description}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, description: e.target.value })
                  }
                  placeholder="A stylish and responsive e-commerce platform..."
                  className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-medium resize-none"
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">
                  Project Cover Image {!editingProjectId && "*"}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      const file = e.target.files[0];
                      setProjectSelectedFile(file);
                      setProjectImagePreview(URL.createObjectURL(file));
                    }
                  }}
                  className="w-full p-2 border border-slate-300 bg-slate-50 text-slate-900 text-xs font-semibold"
                />
                {projectImagePreview && (
                  <div className="mt-3 relative w-full h-40 bg-slate-900 border border-slate-300 overflow-hidden">
                    <img
                      src={projectImagePreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="px-5 py-2.5 border border-slate-300 text-slate-800 font-bold uppercase text-[11px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={projectSubmitting}
                  className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 text-white font-bold uppercase text-[11px] shadow-md flex items-center gap-2 disabled:opacity-50"
                >
                  {projectSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{projectSubmitting ? "Uploading..." : editingProjectId ? "Save & Update Project" : "Create Project"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      
  );
}
