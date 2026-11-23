"use client";

import React, { useState } from "react";
import { Loader2, X, AlertCircle } from "lucide-react";
import { validateRequiredText, validateUrl } from "@/lib/validation";

interface UiDesignModalProps {
  showUiDesignModal: boolean;
  setShowUiDesignModal: (show: boolean) => void;
  editingUiDesignId: string | null;
  uiDesignForm: any;
  setUiDesignForm: React.Dispatch<React.SetStateAction<any>>;
  setUiDesignSelectedFile: (file: File | null) => void;
  uiDesignImagePreview: string;
  setUiDesignImagePreview: (url: string) => void;
  handleSaveUiDesign: (e: React.FormEvent) => void;
  uiDesignSubmitting: boolean;
}

export default function UiDesignModal({
  showUiDesignModal,
  setShowUiDesignModal,
  editingUiDesignId,
  uiDesignForm,
  setUiDesignForm,
  setUiDesignSelectedFile,
  uiDesignImagePreview,
  setUiDesignImagePreview,
  handleSaveUiDesign,
  uiDesignSubmitting,
}: UiDesignModalProps) {
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  if (!showUiDesignModal) return null;

  const validateField = (field: string, val: string) => {
    let err: string | null = null;
    if (field === "title") {
      err = validateRequiredText(val, "UI Design Title", 2);
    } else if (field === "subtitle") {
      err = validateRequiredText(val, "Subtitle", 2);
    } else if (field === "link") {
      err = validateUrl(val, false, "Design Link / URL");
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

    const titleErr = validateRequiredText(uiDesignForm.title, "UI Design Title", 2);
    if (titleErr) newErrors.title = titleErr;

    const subErr = validateRequiredText(uiDesignForm.subtitle, "Subtitle", 2);
    if (subErr) newErrors.subtitle = subErr;

    const linkErr = validateUrl(uiDesignForm.link, false, "Design Link / URL");
    if (linkErr) newErrors.link = linkErr;

    if (!editingUiDesignId && !uiDesignImagePreview) {
      newErrors.image = "UI Design preview image is required.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    handleSaveUiDesign(e);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[1px] overflow-y-auto">
      <div className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden my-8">
        <div className="flex items-center justify-between px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80">
          <h3 className="text-sm sm:text-base font-semibold text-zinc-900">
            {editingUiDesignId ? "Edit UI Design Showcase" : "Add New UI Design Showcase"}
          </h3>
          <button
            onClick={() => {
              setErrors({});
              setShowUiDesignModal(false);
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
                value={uiDesignForm.title}
                onChange={(e) => {
                  setUiDesignForm({ ...uiDesignForm, title: e.target.value });
                  if (errors.title) validateField("title", e.target.value);
                }}
                onBlur={(e) => validateField("title", e.target.value)}
                placeholder="e.g. HealthCare Mobile Portal"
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
                value={uiDesignForm.subtitle}
                onChange={(e) => {
                  setUiDesignForm({ ...uiDesignForm, subtitle: e.target.value });
                  if (errors.subtitle) validateField("subtitle", e.target.value);
                }}
                onBlur={(e) => validateField("subtitle", e.target.value)}
                placeholder="e.g. Telemedicine & Appointments App UI"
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
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={uiDesignForm.category}
                onChange={(e) =>
                  setUiDesignForm({ ...uiDesignForm, category: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-medium"
              >
                <option value="Mobile UI">Mobile UI</option>
                <option value="Dashboard UI">Dashboard UI</option>
                <option value="Web UI">Web UI</option>
                <option value="Figma Prototype">Figma Prototype</option>
                <option value="Design System">Design System</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-zinc-700 mb-1">
                Tags (Comma Separated)
              </label>
              <input
                type="text"
                value={uiDesignForm.tagsInput}
                onChange={(e) =>
                  setUiDesignForm({ ...uiDesignForm, tagsInput: e.target.value })
                }
                placeholder="Mobile UI, Figma, iOS / Android"
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-normal"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-zinc-700 mb-1">
              Design Link / URL
            </label>
            <input
              type="text"
              value={uiDesignForm.link}
              onChange={(e) => {
                setUiDesignForm({ ...uiDesignForm, link: e.target.value });
                if (errors.link) validateField("link", e.target.value);
              }}
              onBlur={(e) => validateField("link", e.target.value)}
              placeholder="https://www.figma.com/file/..."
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
              value={uiDesignForm.description}
              onChange={(e) =>
                setUiDesignForm({ ...uiDesignForm, description: e.target.value })
              }
              placeholder="Minimalist patient booking flow, medical records visualizer..."
              className="w-full p-3.5 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-normal resize-none"
            />
          </div>

          <div>
            <label className="block font-medium text-zinc-700 mb-1">
              UI Design Preview Image {!editingUiDesignId && <span className="text-rose-500">*</span>}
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
                  setUiDesignSelectedFile(file);
                  setUiDesignImagePreview(URL.createObjectURL(file));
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
            {uiDesignImagePreview && (
              <div className="mt-3 relative w-full h-40 bg-[#f4f4f2] border border-zinc-200 rounded-lg overflow-hidden">
                <img
                  src={uiDesignImagePreview}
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
                setShowUiDesignModal(false);
              }}
              className="px-4 py-2 border border-zinc-200 rounded-full text-zinc-600 font-medium text-xs cursor-pointer hover:bg-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uiDesignSubmitting}
              className="px-5 py-2 bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs rounded-full shadow-2xs flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {uiDesignSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{uiDesignSubmitting ? "Uploading..." : editingUiDesignId ? "Save & Update UI Design" : "Create UI Design"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
