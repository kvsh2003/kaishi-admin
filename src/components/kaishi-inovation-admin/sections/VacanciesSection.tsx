"use client";

import React from "react";
import { Edit, Trash2, ChevronRight } from "lucide-react";

interface VacanciesSectionProps {
  vacancies: any[];
  openEditVacancyModal: (vacancy: any) => void;
  handleToggleVacancyStatus?: (id: string, currentStatus: string) => void;
  handleDeleteVacancy: (id: string) => void;
}

export default function VacanciesSection({
  vacancies,
  openEditVacancyModal,
  handleToggleVacancyStatus,
  handleDeleteVacancy,
}: VacanciesSectionProps) {
  return (
    <div className="space-y-5">
      {/* Sub-header tabs bar */}
      <div className="flex items-center justify-between border-b border-zinc-200/80">
        <div className="flex items-center gap-6">
          <span className="border-b-2 border-zinc-900 pb-2.5 text-xs font-semibold text-zinc-900">
            Summary
          </span>
          <span className="pb-2.5 text-xs font-medium text-zinc-400">
            Openings Schedule
          </span>
        </div>
      </div>

      {/* Section Title */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-900">
          Careers &amp; Job Vacancies{" "}
          <span className="text-zinc-400 font-normal ml-1">{vacancies.length}</span>
        </h2>
      </div>

      {/* Schedule Row Cards */}
      <div className="space-y-2.5">
        {vacancies.map((v, idx) => (
          <div
            key={v._id}
            className="bg-white border border-zinc-200/90 rounded-lg hover:border-zinc-300 transition-all grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-200/70"
          >
            {/* Col 1: Code & Role Title */}
            <div className="md:col-span-3 p-3.5 flex flex-col justify-between">
              <div>
                <div className="text-[13px] font-semibold text-zinc-900">
                  {v.title}
                </div>
                <div className="text-[11px] text-zinc-400">{v.department}</div>
              </div>
              <div className="text-xs font-semibold text-zinc-800 pt-2">
                VC-{String(idx + 1).padStart(2, "0")}
              </div>
            </div>

            {/* Col 2: Location & Type */}
            <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
              <div>
                <div className="text-[13px] font-medium text-zinc-900">{v.location}</div>
                <div className="text-[11px] text-zinc-400">Location</div>
              </div>
              <div>
                <div className="text-[13px] font-medium text-zinc-900">{v.type}</div>
                <div className="text-[11px] text-zinc-400">Employment Type</div>
              </div>
            </div>

            {/* Col 3: Tags & Deadline */}
            <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
              <div>
                <div className="text-[13px] font-medium text-zinc-900">{v.endDate || "-"}</div>
                <div className="text-[11px] text-zinc-400">Closing Date</div>
              </div>
              <div>
                <div className="flex flex-wrap gap-1">
                  {v.tags && v.tags.length > 0 ? (
                    v.tags.map((tg: string, i: number) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 bg-[#f4f4f2] border border-zinc-200/80 rounded text-[10px] font-medium text-zinc-700"
                      >
                        {tg}
                      </span>
                    ))
                  ) : (
                    <span className="text-zinc-400 text-[11px]">-</span>
                  )}
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">Tags</div>
              </div>
            </div>

            {/* Col 4: Status Badge & Actions */}
            <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[12px] font-medium text-zinc-900">Kaishi Careers</div>
                  <div className="text-[11px] text-zinc-400">{v.department}</div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleDeleteVacancy(v._id)}
                    className="p-1 text-zinc-400 hover:text-rose-600 rounded-full hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Delete Vacancy"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => openEditVacancyModal(v)}
                    className="w-6 h-6 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-zinc-900 cursor-pointer"
                    title="Edit Vacancy"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-medium border ${
                    v.status === "Active"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                      : "bg-amber-50 text-amber-800 border-amber-200/60"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      v.status === "Active" ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  <span>{v.status === "Active" ? "Approved" : "Closed"}</span>
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleToggleVacancyStatus && handleToggleVacancyStatus(v._id, v.status)}
                    className="px-2.5 py-1 bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-700 border border-zinc-200/80 text-[11px] font-medium rounded-full transition-all cursor-pointer"
                  >
                    {v.status === "Active" ? "Close" : "Activate"}
                  </button>
                  <button
                    onClick={() => openEditVacancyModal(v)}
                    className="px-3.5 py-1 bg-[#111111] hover:bg-zinc-800 text-white text-[11px] font-medium rounded-full transition-all inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {vacancies.length === 0 && (
          <div className="bg-[#f8f8f7] border border-zinc-200/80 rounded-xl p-10 text-center text-zinc-400 text-xs">
            No vacancies found. Click &quot;Add Vacancy&quot; in the top right to post a job.
          </div>
        )}
      </div>
    </div>
  );
}
