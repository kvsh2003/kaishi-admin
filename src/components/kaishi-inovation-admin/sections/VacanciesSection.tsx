"use client";

import React from "react";
import { Edit, Trash2 } from "lucide-react";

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
          <div className="space-y-6">
            <h2 className="text-lg sm:text-xl font-black uppercase text-slate-950">
              Careers Management
            </h2>
            <div className="bg-white border border-slate-300 shadow-sm overflow-x-auto w-full">
              <table className="w-full min-w-[760px] text-left text-xs text-slate-900 border-collapse">
                <thead className="bg-slate-950 text-white uppercase text-[10px] tracking-widest">
                  <tr>
                    <th className="p-4 whitespace-nowrap">Title</th>
                    <th className="p-4 whitespace-nowrap">Department</th>
                    <th className="p-4 whitespace-nowrap">Location / Type</th>
                    <th className="p-4 whitespace-nowrap">Custom Tags</th>
                    <th className="p-4 whitespace-nowrap">End Date</th>
                    <th className="p-4 whitespace-nowrap">Status</th>
                    <th className="p-4 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {vacancies.map((v) => (
                    <tr key={v._id} className="hover:bg-slate-50 font-medium">
                      <td className="p-4 font-bold text-sm text-slate-950">
                        {v.title}
                      </td>
                      <td className="p-4">{v.department}</td>
                      <td className="p-4">
                        {v.location} &bull; {v.type}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {v.tags && v.tags.length > 0 ? (
                            v.tags.map((tg: string, i: number) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 bg-slate-100 border border-slate-300 text-[10px] font-bold uppercase text-slate-800"
                              >
                                {tg}
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-400 text-[10px] italic">
                              No tags
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">{v.endDate}</td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${
                            v.status === "Active"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                              : "bg-rose-100 text-rose-800 border border-rose-300"
                          }`}
                        >
                          {v.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => openEditVacancyModal(v)}
                          className="px-3 py-1 bg-indigo-50 hover:bg-indigo-950 hover:text-white border border-indigo-200 text-indigo-900 text-[10px] font-bold uppercase transition-all inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit className="w-3 h-3" />
                          <span>Edit</span>
                        </button>

                        <button
                          onClick={() => handleToggleVacancyStatus && handleToggleVacancyStatus(v._id, v.status)}
                          className={`px-3 py-1 text-[10px] font-bold uppercase transition-all cursor-pointer ${
                            v.status === "Active"
                              ? "bg-amber-50 hover:bg-amber-600 hover:text-white border border-amber-300 text-amber-900"
                              : "bg-emerald-50 hover:bg-emerald-600 hover:text-white border border-emerald-300 text-emerald-900"
                          }`}
                        >
                          {v.status === "Active" ? "Close Role" : "Activate Role"}
                        </button>

                        <button
                          onClick={() => handleDeleteVacancy(v._id)}
                          className="px-3 py-1 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 text-[10px] font-bold uppercase transition-all cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {vacancies.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-8 text-center text-slate-500 uppercase font-bold"
                      >
                        No vacancies found. Click "Add Vacancy" to post a job.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        
  );
}
