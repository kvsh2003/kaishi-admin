"use client";

import React, { useState } from "react";
import { X, AlertCircle, Tag } from "lucide-react";
import RequirementsInput from "@/components/RequirementsInput";
import RichTextEditor from "@/components/RichTextEditor";
import { validateRequiredText, validateDate } from "@/lib/validation";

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
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  if (!showVacancyModal) return null;

  const validateField = (field: string, val: string) => {
    let err: string | null = null;
    switch (field) {
      case "title":
        err = validateRequiredText(val, "Job Title", 3);
        break;
      case "department":
        err = validateRequiredText(val, "Department", 2);
        break;
      case "endDate":
        err = validateDate(val, "End Date", true);
        break;
      case "location":
        err = validateRequiredText(val, "Location", 2);
        break;
      case "type":
        err = validateRequiredText(val, "Employment Type", 2);
        break;
      case "tagsInput":
        err = validateRequiredText(val, "Custom Tags", 1);
        break;
      case "description":
        err = validateRequiredText(val, "Short Description", 5);
        break;
      default:
        break;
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

    const titleErr = validateRequiredText(vacancyForm.title, "Job Title", 3);
    if (titleErr) newErrors.title = titleErr;

    const depErr = validateRequiredText(vacancyForm.department, "Department", 2);
    if (depErr) newErrors.department = depErr;

    const dateErr = validateDate(vacancyForm.endDate, "End Date", true);
    if (dateErr) newErrors.endDate = dateErr;

    const locErr = validateRequiredText(vacancyForm.location, "Location", 2);
    if (locErr) newErrors.location = locErr;

    const typeErr = validateRequiredText(vacancyForm.type, "Employment Type", 2);
    if (typeErr) newErrors.type = typeErr;

    const tagsErr = validateRequiredText(vacancyForm.tagsInput, "Custom Tags", 1);
    if (tagsErr) newErrors.tagsInput = tagsErr;

    const descErr = validateRequiredText(vacancyForm.description, "Short Description", 5);
    if (descErr) newErrors.description = descErr;

    const plainTextDetails = (vacancyForm.detailedDescription || "").replace(/<[^>]*>/g, "").trim();
    if (!plainTextDetails) {
      newErrors.detailedDescription = "Detailed description & overview cannot be empty.";
    }

    const validReqs = (vacancyForm.requirements || []).filter((r: string) => r && r.trim());
    if (validReqs.length === 0) {
      newErrors.requirements = "Please provide at least one requirement line.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    handleSaveVacancy(e);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/30 backdrop-blur-[1px] overflow-y-auto">
      <div className="bg-white border border-zinc-200/90 w-full max-w-5xl shadow-xl max-h-[92vh] overflow-hidden flex flex-col my-auto rounded-2xl">
        <div className="flex items-center justify-between px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 shrink-0">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-zinc-900">
              {editingVacancyId ? "Edit / Update Job Vacancy" : "Post New Job Vacancy"}
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Create and manage job postings with rich formatting and real-time live preview.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setErrors({});
              setShowVacancyModal(false);
            }}
            className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60 rounded-lg cursor-pointer transition-colors"
            title="Close Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={onSubmit}
          noValidate
          className="p-6 space-y-4 text-left text-xs overflow-y-auto flex-1"
        >
          <div>
            <label className="block font-medium text-zinc-700 mb-1">
              Job Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={vacancyForm.title}
              onChange={(e) => {
                setVacancyForm({ ...vacancyForm, title: e.target.value });
                if (errors.title) validateField("title", e.target.value);
              }}
              onBlur={(e) => validateField("title", e.target.value)}
              placeholder="e.g. Senior Frontend Engineer"
              className={`w-full px-3.5 py-2.5 border rounded-lg outline-none font-medium transition-colors ${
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-zinc-700 mb-1">
                Department <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={vacancyForm.department}
                onChange={(e) => {
                  setVacancyForm({
                    ...vacancyForm,
                    department: e.target.value,
                  });
                  if (errors.department) validateField("department", e.target.value);
                }}
                onBlur={(e) => validateField("department", e.target.value)}
                placeholder="e.g. Development"
                className={`w-full px-3.5 py-2.5 border rounded-lg outline-none transition-colors ${
                  errors.department
                    ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                    : "border-zinc-200 bg-[#f8f8f7] focus:bg-white focus:border-zinc-900"
                }`}
              />
              {errors.department && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.department}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block font-medium text-zinc-700 mb-1">
                End Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={vacancyForm.endDate}
                onChange={(e) => {
                  setVacancyForm({
                    ...vacancyForm,
                    endDate: e.target.value,
                  });
                  if (errors.endDate) validateField("endDate", e.target.value);
                }}
                onBlur={(e) => validateField("endDate", e.target.value)}
                className={`w-full px-3.5 py-2.5 border rounded-lg outline-none transition-colors ${
                  errors.endDate
                    ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                    : "border-zinc-200 bg-[#f8f8f7] focus:bg-white focus:border-zinc-900"
                }`}
              />
              {errors.endDate && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.endDate}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-medium text-zinc-700 mb-1">
                Location <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={vacancyForm.location}
                onChange={(e) => {
                  setVacancyForm({
                    ...vacancyForm,
                    location: e.target.value,
                  });
                  if (errors.location) validateField("location", e.target.value);
                }}
                onBlur={(e) => validateField("location", e.target.value)}
                placeholder="e.g. 100% remote, Colombo"
                className={`w-full px-3.5 py-2.5 border rounded-lg outline-none transition-colors ${
                  errors.location
                    ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                    : "border-zinc-200 bg-[#f8f8f7] focus:bg-white focus:border-zinc-900"
                }`}
              />
              {errors.location && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.location}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block font-medium text-zinc-700 mb-1">
                Employment Type <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={vacancyForm.type}
                onChange={(e) => {
                  setVacancyForm({ ...vacancyForm, type: e.target.value });
                  if (errors.type) validateField("type", e.target.value);
                }}
                onBlur={(e) => validateField("type", e.target.value)}
                placeholder="e.g. Full-time, Part-time"
                className={`w-full px-3.5 py-2.5 border rounded-lg outline-none transition-colors ${
                  errors.type
                    ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                    : "border-zinc-200 bg-[#f8f8f7] focus:bg-white focus:border-zinc-900"
                }`}
              />
              {errors.type && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.type}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block font-medium text-zinc-700 mb-1">
                Status <span className="text-rose-500">*</span>
              </label>
              <select
                value={vacancyForm.status || "Active"}
                onChange={(e) =>
                  setVacancyForm({ ...vacancyForm, status: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 outline-none font-medium text-zinc-900"
              >
                <option value="Active">Active (Visible)</option>
                <option value="Closed">Closed (Hidden)</option>
              </select>
            </div>
          </div>

          {/* CUSTOM TAGS INPUT */}
          <div>
            <label className="block font-medium text-zinc-700 mb-1 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-zinc-400" />
              <span>Custom Tags (Separated by Comma) <span className="text-rose-500">*</span></span>
            </label>
            <input
              type="text"
              required
              value={vacancyForm.tagsInput}
              onChange={(e) => {
                setVacancyForm({
                  ...vacancyForm,
                  tagsInput: e.target.value,
                });
                if (errors.tagsInput) validateField("tagsInput", e.target.value);
              }}
              onBlur={(e) => validateField("tagsInput", e.target.value)}
              placeholder="e.g. Paid, 100% remote, Full-time, Internship"
              className={`w-full px-3.5 py-2.5 border rounded-lg outline-none font-normal transition-colors ${
                errors.tagsInput
                  ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                  : "border-zinc-200 bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 text-zinc-900"
              }`}
            />
            {errors.tagsInput && (
              <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.tagsInput}</span>
              </p>
            )}
            <span className="text-[11px] text-zinc-400 mt-1 block">
              Add tags like: Paid, 100% remote, Full-time, Urgent, Internship (Separate using commas).
            </span>
          </div>

          <div>
            <label className="block font-medium text-zinc-700 mb-1">
              Short Description <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={vacancyForm.description}
              onChange={(e) => {
                setVacancyForm({
                  ...vacancyForm,
                  description: e.target.value,
                });
                if (errors.description) validateField("description", e.target.value);
              }}
              onBlur={(e) => validateField("description", e.target.value)}
              placeholder="We are looking for..."
              className={`w-full px-3.5 py-2.5 border rounded-lg outline-none transition-colors ${
                errors.description
                  ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                  : "border-zinc-200 bg-[#f8f8f7] focus:bg-white focus:border-zinc-900"
              }`}
            />
            {errors.description && (
              <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.description}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block font-medium text-zinc-700 mb-1 flex items-center justify-between">
              <span>Detailed Description & Overview <span className="text-rose-500">*</span></span>
              <span className="text-[11px] text-zinc-400 font-normal">
                Supports Bold, Italic, Underline, Bullet Lists & Spacing
              </span>
            </label>
            <div className={errors.detailedDescription ? "ring-1 ring-rose-400 rounded-xl" : ""}>
              <RichTextEditor
                value={vacancyForm.detailedDescription}
                onChange={(val) => {
                  setVacancyForm({ ...vacancyForm, detailedDescription: val });
                  if (errors.detailedDescription && val.replace(/<[^>]*>/g, "").trim()) {
                    setErrors((prev) => {
                      const n = { ...prev };
                      delete n.detailedDescription;
                      return n;
                    });
                  }
                }}
                placeholder="Enter detailed job description, duties, culture, formatting, bullet points..."
              />
            </div>
            {errors.detailedDescription && (
              <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.detailedDescription}</span>
              </p>
            )}
          </div>

          {/* DYNAMIC LINE-BY-LINE REQUIREMENTS INPUT */}
          <div>
            <RequirementsInput
              requirements={vacancyForm.requirements}
              onChange={(reqs) => {
                setVacancyForm({ ...vacancyForm, requirements: reqs });
                if (errors.requirements && reqs.some((r: string) => r && r.trim())) {
                  setErrors((prev) => {
                    const n = { ...prev };
                    delete n.requirements;
                    return n;
                  });
                }
              }}
            />
            {errors.requirements && (
              <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.requirements}</span>
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-200/80">
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setShowVacancyModal(false);
              }}
              className="px-4 py-2 border border-zinc-200 rounded-full text-zinc-600 font-medium text-xs cursor-pointer hover:bg-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs rounded-full shadow-2xs cursor-pointer transition-all"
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
