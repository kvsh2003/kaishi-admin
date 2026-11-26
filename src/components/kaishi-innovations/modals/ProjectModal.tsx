"use client";

import React, { useState } from "react";
import { Loader2, X, AlertCircle } from "lucide-react";
import { validateRequiredText, validateDate, validateUrl } from "@/lib/validation";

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
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  if (!showProjectModal) return null;

  const validateField = (field: string, val: string) => {
    let err: string | null = null;
    if (field === "title") {
      err = validateRequiredText(val, "Project Title", 2);
    } else if (field === "subtitle") {
      err = validateRequiredText(val, "Subtitle", 2);
    } else if (field === "date") {
      err = validateDate(val, "Project Date", true);
    } else if (field === "link") {
      err = validateUrl(val, false, "Project Link / URL");
    }

    setErrors((prev) => {
      const next = { ...prev };
      if (err) next[field] = err;
      else delete next[field];
      return next;
    });
    return err;
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    const titleErr = validateRequiredText(projectForm.title, "Project Title", 2);
    if (titleErr) newErrors.title = titleErr;

    const subErr = validateRequiredText(projectForm.subtitle, "Subtitle", 2);
    if (subErr) newErrors.subtitle = subErr;

    const dateErr = validateDate(projectForm.date, "Project Date", true);
    if (dateErr) newErrors.date = dateErr;

    const linkErr = validateUrl(projectForm.link, false, "Project Link / URL");
    if (linkErr) newErrors.link = linkErr;

    if (!editingProjectId && !projectImagePreview) {
      newErrors.image = "Project cover image is required.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    handleSaveProject(e);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[1px] overflow-y-auto">
      <div className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden my-8">
        <div className="flex items-center justify-between px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80">
          <h3 className="text-sm sm:text-base font-semibold text-zinc-900">
            {editingProjectId ? "Edit Project Details" : "Add New Showcase Project"}
          </h3>
          <button
            onClick={() => {
              setErrors({});
              setShowProjectModal(false);
            }}
            className="text-zinc-400 hover:text-zinc-900 p-1 rounded-lg hover:bg-zinc-200/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} noValidate className="p-6 space-y-4 text-left text-xs max-h-[78vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-zinc-700 mb-1">
                Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={projectForm.title}
                onChange={(e) => {
                  setProjectForm({ ...projectForm, title: e.target.value });
                  if (errors.title) validateField("title", e.target.value);
                }}
                onBlur={(e) => validateField("title", e.target.value)}
                placeholder="e.g. Remedy"
                className={`w-full px-3.5 py-2.5 border rounded-lg outline-none font-normal transition-colors ${
                  errors.title
                    ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                    : "border-zinc-200 bg-[#f8f8f7] focus:bg-white focus:border-zinc-900"
                }`}
              />
              {errors.title && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.title}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block font-medium text-zinc-700 mb-1">
                Subtitle <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={projectForm.subtitle}
                onChange={(e) => {
                  setProjectForm({ ...projectForm, subtitle: e.target.value });
                  if (errors.subtitle) validateField("subtitle", e.target.value);
                }}
                onBlur={(e) => validateField("subtitle", e.target.value)}
                placeholder="e.g. Clothing Brand"
                className={`w-full px-3.5 py-2.5 border rounded-lg outline-none font-normal transition-colors ${
                  errors.subtitle
                    ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                    : "border-zinc-200 bg-[#f8f8f7] focus:bg-white focus:border-zinc-900"
                }`}
              />
              {errors.subtitle && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.subtitle}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-zinc-700 mb-1">
                Categories (Comma Separated)
              </label>
              <input
                type="text"
                value={projectForm.categoriesInput}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, categoriesInput: e.target.value })
                }
                placeholder="Web Development, E-Commerce"
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-normal"
              />
            </div>

            <div>
              <label className="block font-medium text-zinc-700 mb-1">
                Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={projectForm.date}
                onChange={(e) => {
                  setProjectForm({ ...projectForm, date: e.target.value });
                  if (errors.date) validateField("date", e.target.value);
                }}
                onBlur={(e) => validateField("date", e.target.value)}
                className={`w-full px-3.5 py-2.5 border rounded-lg outline-none font-normal transition-colors ${
                  errors.date
                    ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                    : "border-zinc-200 bg-[#f8f8f7] focus:bg-white focus:border-zinc-900"
                }`}
              />
              {errors.date && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.date}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-zinc-700 mb-1">
                Tag Label
              </label>
              <input
                type="text"
                value={projectForm.tagLabel}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, tagLabel: e.target.value })
                }
                placeholder="e.g. Retail"
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-normal"
              />
            </div>

            <div>
              <label className="block font-medium text-zinc-700 mb-1">
                Tag Color (Tailwind Classes)
              </label>
              <input
                type="text"
                value={projectForm.tagColor}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, tagColor: e.target.value })
                }
                placeholder="text-purple-600 bg-purple-50 border border-purple-100"
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-mono text-[11px]"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-zinc-700 mb-1">
              Project Link / URL
            </label>
            <input
              type="url"
              value={projectForm.link}
              onChange={(e) => {
                setProjectForm({ ...projectForm, link: e.target.value });
                if (errors.link) validateField("link", e.target.value);
              }}
              onBlur={(e) => validateField("link", e.target.value)}
              placeholder="https://remedy-nu.vercel.app/"
              className={`w-full px-3.5 py-2.5 border rounded-lg outline-none font-normal transition-colors ${
                errors.link
                  ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                  : "border-zinc-200 bg-[#f8f8f7] focus:bg-white focus:border-zinc-900"
              }`}
            />
            {errors.link && (
              <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.link}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block font-medium text-zinc-700 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={projectForm.description}
              onChange={(e) =>
                setProjectForm({ ...projectForm, description: e.target.value })
              }
              placeholder="A stylish and responsive e-commerce platform..."
              className="w-full p-3.5 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-normal resize-none"
            />
          </div>

          <div>
            <label className="block font-medium text-zinc-700 mb-1">
              Project Cover Image {!editingProjectId && <span className="text-rose-500">*</span>}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  const file = e.target.files[0];
                  if (!file.type.startsWith("image/")) {
                    setErrors((prev) => ({ ...prev, image: "Selected file must be an image (PNG, JPG, WEBP, etc.)" }));
                    return;
                  }
                  if (file.size > 10 * 1024 * 1024) {
                    setErrors((prev) => ({ ...prev, image: "Image size must be less than 10MB" }));
                    return;
                  }
                  setErrors((prev) => {
                    const n = { ...prev };
                    delete n.image;
                    return n;
                  });
                  setProjectSelectedFile(file);
                  setProjectImagePreview(URL.createObjectURL(file));
                }
              }}
              className="w-full p-1.5 border border-zinc-200 rounded-lg bg-[#f8f8f7] text-zinc-700 text-xs file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-medium file:bg-[#111111] file:text-white hover:file:bg-zinc-800 cursor-pointer"
            />
            {errors.image && (
              <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.image}</span>
              </p>
            )}
            {projectImagePreview && (
              <div className="mt-3 relative w-full h-40 bg-[#f4f4f2] border border-zinc-200 rounded-lg overflow-hidden">
                <img
                  src={projectImagePreview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-200/80">
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setShowProjectModal(false);
              }}
              className="px-4 py-2 border border-zinc-200 rounded-full text-zinc-600 font-medium text-xs cursor-pointer hover:bg-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={projectSubmitting}
              className="px-5 py-2 bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs rounded-full shadow-2xs flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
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
