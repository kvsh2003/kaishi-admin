"use client";

import React from "react";
import { Loader2, Image as ImageIcon, X } from "lucide-react";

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
  if (!showUiDesignModal) return null;
  return (
      
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-white border border-slate-300 p-6 sm:p-8 w-full max-w-2xl shadow-2xl space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="text-xl sm:text-2xl font-black uppercase text-slate-950">
                {editingUiDesignId ? "Edit UI Design Showcase" : "Add New UI Design Showcase"}
              </h3>
              <button
                onClick={() => setShowUiDesignModal(false)}
                className="text-slate-400 hover:text-slate-950 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUiDesign} className="space-y-4 text-left text-xs max-h-[75vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold uppercase mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={uiDesignForm.title}
                    onChange={(e) =>
                      setUiDesignForm({ ...uiDesignForm, title: e.target.value })
                    }
                    placeholder="e.g. HealthCare Mobile Portal"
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
                    value={uiDesignForm.subtitle}
                    onChange={(e) =>
                      setUiDesignForm({ ...uiDesignForm, subtitle: e.target.value })
                    }
                    placeholder="e.g. Telemedicine & Appointments App UI"
                    className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold uppercase mb-1">
                    Category *
                  </label>
                  <select
                    value={uiDesignForm.category}
                    onChange={(e) =>
                      setUiDesignForm({ ...uiDesignForm, category: e.target.value })
                    }
                    className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-bold"
                  >
                    <option value="Mobile UI">Mobile UI</option>
                    <option value="Dashboard UI">Dashboard UI</option>
                    <option value="Web UI">Web UI</option>
                    <option value="Figma Prototype">Figma Prototype</option>
                    <option value="Design System">Design System</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold uppercase mb-1">
                    Tags (Comma Separated)
                  </label>
                  <input
                    type="text"
                    value={uiDesignForm.tagsInput}
                    onChange={(e) =>
                      setUiDesignForm({ ...uiDesignForm, tagsInput: e.target.value })
                    }
                    placeholder="Mobile UI, Figma, iOS / Android"
                    className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">
                  Design Link / URL
                </label>
                <input
                  type="text"
                  value={uiDesignForm.link}
                  onChange={(e) =>
                    setUiDesignForm({ ...uiDesignForm, link: e.target.value })
                  }
                  placeholder="#"
                  className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-medium"
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={uiDesignForm.description}
                  onChange={(e) =>
                    setUiDesignForm({ ...uiDesignForm, description: e.target.value })
                  }
                  placeholder="Minimalist patient booking flow, medical records visualizer..."
                  className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-medium resize-none"
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">
                  UI Design Preview Image {!editingUiDesignId && "*"}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      const file = e.target.files[0];
                      setUiDesignSelectedFile(file);
                      setUiDesignImagePreview(URL.createObjectURL(file));
                    }
                  }}
                  className="w-full p-2 border border-slate-300 bg-slate-50 text-slate-900 text-xs font-semibold"
                />
                {uiDesignImagePreview && (
                  <div className="mt-3 relative w-full h-40 bg-slate-900 border border-slate-300 overflow-hidden">
                    <img
                      src={uiDesignImagePreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowUiDesignModal(false)}
                  className="px-5 py-2.5 border border-slate-300 text-slate-800 font-bold uppercase text-[11px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uiDesignSubmitting}
                  className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 text-white font-bold uppercase text-[11px] shadow-md flex items-center gap-2 disabled:opacity-50"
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
