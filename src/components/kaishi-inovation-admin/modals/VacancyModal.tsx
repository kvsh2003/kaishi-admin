"use client";

import React from "react";
import { X, Plus, Trash2, AlertCircle, Tag } from "lucide-react";
import RequirementsInput from "@/components/RequirementsInput";
import RichTextEditor from "@/components/RichTextEditor";

interface VacancyModalProps {
  showVacancyModal: boolean;
  setShowVacancyModal: (show: boolean) => void;
  editingVacancyId: string | null;
  vacancyForm: any;
  setVacancyForm: React.Dispatch<React.SetStateAction<any>>;
  handleSaveVacancy: (e: React.FormEvent) => void;
}

export default function VacancyModal({
  showVacancyModal,
  setShowVacancyModal,
  editingVacancyId,
  vacancyForm,
  setVacancyForm,
  handleSaveVacancy,
}: VacancyModalProps) {
  if (!showVacancyModal) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-white border border-slate-300 p-6 sm:p-8 w-full max-w-6xl shadow-2xl space-y-6 max-h-[94vh] overflow-y-auto my-auto rounded-none">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-slate-950">
              {editingVacancyId ? "Edit / Update Job Vacancy" : "Post New Job Vacancy"}
            </h3>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">
              Create and manage job postings with rich formatting and real-time live preview for candidates.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowVacancyModal(false)}
            className="p-1.5 text-slate-400 hover:text-slate-950 hover:bg-slate-100 rounded-none cursor-pointer transition-colors"
            title="Close Modal"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        <form
          onSubmit={handleSaveVacancy}
          className="space-y-5 text-left text-xs"
        >
              <div>
                <label className="block font-bold uppercase mb-1">
                  Job Title *
                </label>
                <input
                  type="text"
                  required
                  value={vacancyForm.title}
                  onChange={(e) =>
                    setVacancyForm({ ...vacancyForm, title: e.target.value })
                  }
                  placeholder="e.g. Senior Frontend Engineer"
                  className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold uppercase mb-1">
                    Department *
                  </label>
                  <input
                    type="text"
                    required
                    value={vacancyForm.department}
                    onChange={(e) =>
                      setVacancyForm({
                        ...vacancyForm,
                        department: e.target.value,
                      })
                    }
                    placeholder="e.g. Development"
                    className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">
                    End Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={vacancyForm.endDate}
                    onChange={(e) =>
                      setVacancyForm({
                        ...vacancyForm,
                        endDate: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold uppercase mb-1">
                    Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={vacancyForm.location}
                    onChange={(e) =>
                      setVacancyForm({
                        ...vacancyForm,
                        location: e.target.value,
                      })
                    }
                    placeholder="e.g. 100% remote, Colombo"
                    className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">
                    Employment Type *
                  </label>
                  <input
                    type="text"
                    required
                    value={vacancyForm.type}
                    onChange={(e) =>
                      setVacancyForm({ ...vacancyForm, type: e.target.value })
                    }
                    placeholder="e.g. Full-time, Part-time"
                    className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">
                    Status *
                  </label>
                  <select
                    value={vacancyForm.status || "Active"}
                    onChange={(e) =>
                      setVacancyForm({ ...vacancyForm, status: e.target.value })
                    }
                    className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-bold text-slate-900"
                  >
                    <option value="Active">Active (Visible)</option>
                    <option value="Closed">Closed (Hidden)</option>
                  </select>
                </div>
              </div>

              {/* CUSTOM TAGS INPUT */}
              <div>
                <label className="block font-bold uppercase mb-1 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-slate-600" />
                  <span>Custom Tags (Separated by Comma) *</span>
                </label>
                <input
                  type="text"
                  required
                  value={vacancyForm.tagsInput}
                  onChange={(e) =>
                    setVacancyForm({
                      ...vacancyForm,
                      tagsInput: e.target.value,
                    })
                  }
                  placeholder="e.g. Paid, 100% remote, Full-time, Internship"
                  className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none font-semibold text-slate-900"
                />
                <span className="text-[10px] text-slate-500 font-semibold mt-1 block">
                  Add tags like: Paid, 100% remote, Full-time, Urgent,
                  Internship (Separate using commas).
                </span>
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">
                  Short Description *
                </label>
                <input
                  type="text"
                  required
                  value={vacancyForm.description}
                  onChange={(e) =>
                    setVacancyForm({
                      ...vacancyForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="We are looking for..."
                  className="w-full p-3 border border-slate-300 bg-slate-50 focus:border-slate-950 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1 flex items-center justify-between">
                  <span>Detailed Description & Overview *</span>
                  <span className="text-[10px] text-slate-500 font-normal lowercase">
                    Supports Bold, Italic, Underline, Bullet Lists & Spacing
                  </span>
                </label>
                <RichTextEditor
                  value={vacancyForm.detailedDescription}
                  onChange={(val) =>
                    setVacancyForm({ ...vacancyForm, detailedDescription: val })
                  }
                  placeholder="Enter detailed job description, duties, culture, formatting, bullet points..."
                />
              </div>

              {/* DYNAMIC LINE-BY-LINE REQUIREMENTS INPUT */}
              <RequirementsInput
                requirements={vacancyForm.requirements}
                onChange={(reqs) =>
                  setVacancyForm({ ...vacancyForm, requirements: reqs })
                }
              />

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowVacancyModal(false)}
                  className="px-5 py-2.5 border border-slate-300 text-slate-800 font-bold uppercase text-[11px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 text-white font-bold uppercase text-[11px] shadow-md"
                >
                  {editingVacancyId
                    ? "Save & Update Vacancy"
                    : "Create Vacancy"}
                </button>
              </div>
            </form>
          </div>
        </div>
      
  );
}
