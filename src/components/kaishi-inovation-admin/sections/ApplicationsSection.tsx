"use client";

import React from "react";
import {
  ExternalLink,
  Search,
  Download,
  Trash2,
  Eye,
  Phone,
  Briefcase,
  Calendar,
} from "lucide-react";

interface ApplicationsSectionProps {
  filteredApplications: any[];
  applications: any[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  positionFilter: string;
  setPositionFilter: (p: string) => void;
  experienceFilter: string;
  setExperienceFilter: (e: string) => void;
  statusFilter: string;
  setStatusFilter: (s: string) => void;
  uniquePositions: string[];
  selectedAppIds: string[];
  setSelectedAppIds: React.Dispatch<React.SetStateAction<string[]>>;
  handleSelectAllApps: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSelectApp: (id: string) => void;
  handleBulkDeleteApplications: () => void;
  handleExportSelectedToCSV: () => void;
  handleExportToCSV: () => void;
  setSelectedApplicant: (applicant: any) => void;
  openEmailModal: (applicant: any, status: string) => void;
  handleDeleteApplication: (id: string) => void;
}

export default function ApplicationsSection({
  filteredApplications,
  applications,
  searchQuery,
  setSearchQuery,
  positionFilter,
  setPositionFilter,
  experienceFilter,
  setExperienceFilter,
  statusFilter,
  setStatusFilter,
  uniquePositions,
  selectedAppIds,
  setSelectedAppIds,
  handleSelectAllApps,
  handleSelectApp,
  handleBulkDeleteApplications,
  handleExportSelectedToCSV,
  handleExportToCSV,
  setSelectedApplicant,
  openEmailModal,
  handleDeleteApplication,
}: ApplicationsSectionProps) {
  const uniqueExperiences: string[] = Array.from(
    new Set(applications.map((app: any) => app.experience))
  ).filter(Boolean) as string[];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black uppercase text-slate-950 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-600" />
            <span>Received Job Applications</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Showing <span className="font-bold text-slate-950">{filteredApplications.length}</span> of{" "}
            <span className="font-bold text-slate-950">{applications.length}</span> total applications
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedAppIds.length > 0 && (
            <button
              onClick={handleBulkDeleteApplications}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-md transition-all"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Selected ({selectedAppIds.length})</span>
            </button>
          )}

          {applications.length > 0 && (
            <button
              onClick={handleBulkDeleteApplications}
              className="bg-rose-950 hover:bg-rose-900 text-rose-100 border border-rose-800 font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
            >
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span>Delete All ({applications.length})</span>
            </button>
          )}

          <button
            onClick={handleExportToCSV}
            className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-md transition-all"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Download Filtered ({filteredApplications.length})</span>
          </button>

          <button
            onClick={handleExportToCSV}
            className="bg-white hover:bg-slate-100 text-slate-950 border border-slate-300 font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Download All ({applications.length})</span>
          </button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white border border-slate-300 p-4 rounded-xl shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-semibold">
        <div>
          <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">
            Search Applicant / Email / Phone
          </label>
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type name, email or phone..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 bg-slate-50 text-slate-950 focus:bg-white focus:border-slate-950 outline-none rounded-lg font-medium"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div>
          <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">
            Filter by Job Position
          </label>
          <select
            value={positionFilter}
            onChange={(e) => setPositionFilter(e.target.value)}
            className="w-full p-2 border border-slate-300 bg-slate-50 text-slate-950 focus:bg-white focus:border-slate-950 outline-none cursor-pointer font-bold rounded-lg"
          >
            <option value="ALL">All Job Positions ({uniquePositions.length})</option>
            {uniquePositions.map((pos) => (
              <option key={pos} value={pos}>
                {pos}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">
            Filter by Work Experience
          </label>
          <select
            value={experienceFilter}
            onChange={(e) => setExperienceFilter(e.target.value)}
            className="w-full p-2 border border-slate-300 bg-slate-50 text-slate-950 focus:bg-white focus:border-slate-950 outline-none cursor-pointer font-bold rounded-lg"
          >
            <option value="ALL">All Experience Levels</option>
            {uniqueExperiences.map((exp) => (
              <option key={exp} value={exp}>
                {exp}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">
            Filter by CV / Application Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full p-2 border border-slate-300 bg-slate-50 text-slate-950 focus:bg-white focus:border-slate-950 outline-none cursor-pointer font-bold rounded-lg"
          >
            <option value="ALL">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-white border border-slate-300 shadow-sm rounded-xl overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full min-w-[850px] text-left text-xs text-slate-900 border-collapse">
            <thead className="bg-slate-950 text-white uppercase text-[10px] tracking-widest font-black">
              <tr>
                <th className="p-4 w-12 text-center align-middle whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={
                      filteredApplications.length > 0 &&
                      selectedAppIds.length === filteredApplications.length
                    }
                    onChange={(e) => handleSelectAllApps(e)}
                    className="w-4 h-4 accent-indigo-600 cursor-pointer rounded"
                    title="Select / Deselect All Filtered"
                  />
                </th>
                <th className="p-4 align-middle whitespace-nowrap">Applicant Name & Contact</th>
                <th className="p-4 align-middle whitespace-nowrap">Applied Role & Dept</th>
                <th className="p-4 align-middle whitespace-nowrap">Experience Level</th>
                <th className="p-4 align-middle whitespace-nowrap">Google Drive Resume</th>
                <th className="p-4 align-middle whitespace-nowrap">Current Status</th>
                <th className="p-4 text-right align-middle whitespace-nowrap">Actions & Notify</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-medium">
              {filteredApplications.map((app) => (
                <tr key={app._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-4 text-center align-middle">
                    <input
                      type="checkbox"
                      checked={selectedAppIds.includes(app._id)}
                      onChange={() => handleSelectApp(app._id)}
                      className="w-4 h-4 accent-indigo-600 cursor-pointer rounded"
                    />
                  </td>

                  <td className="p-4 align-middle min-w-[220px]">
                    <div className="font-extrabold text-slate-950 text-sm">
                      {app.fullName}
                    </div>
                    <div className="text-slate-500 text-[11px] font-mono">
                      {app.email}
                    </div>
                    {app.phone && (
                      <div className="text-indigo-700 text-[11px] font-bold mt-0.5 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-indigo-500 shrink-0" />
                        <span>{app.phone}</span>
                      </div>
                    )}
                  </td>

                  <td className="p-4 align-middle min-w-[200px]">
                    <div className="font-extrabold text-slate-950">{app.jobTitle}</div>
                    <div className="text-slate-500 text-[11px] font-semibold">
                      {app.department || "General"}
                    </div>
                  </td>

                  <td className="p-4 align-middle whitespace-nowrap">
                    <span className="inline-block px-3 py-1 bg-slate-100 text-slate-800 border border-slate-300 font-bold text-[11px] rounded-md shadow-2xs">
                      {app.experience || "No experience"}
                    </span>
                  </td>

                  <td className="p-4 align-middle whitespace-nowrap">
                    {app.cvDriveLink ? (
                      <a
                        href={app.cvDriveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-950 hover:text-white text-slate-900 px-3 py-1.5 border border-slate-300 font-bold text-[11px] uppercase rounded-md transition-all shadow-2xs cursor-pointer"
                      >
                        <span>Open Drive</span>
                        <ExternalLink className="w-3 h-3 text-indigo-600" />
                      </a>
                    ) : (
                      <span className="text-slate-400 text-xs italic">No Link</span>
                    )}
                  </td>

                  <td className="p-4 align-middle whitespace-nowrap">
                    <span
                      className={`inline-block px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full border ${
                        app.status === "Pending"
                          ? "bg-amber-100 text-amber-800 border-amber-300"
                          : app.status === "Shortlisted"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                          : app.status === "Rejected"
                          ? "bg-rose-100 text-rose-800 border-rose-300"
                          : "bg-slate-100 text-slate-800 border-slate-300"
                      }`}
                    >
                      ● {app.status || "Pending"}
                    </span>
                  </td>

                  <td className="p-4 text-right align-middle whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedApplicant(app)}
                        className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-white text-[11px] font-bold uppercase rounded-md transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Full Details</span>
                      </button>

                      <select
                        value={app.status || "Pending"}
                        onChange={(e) => openEmailModal(app, e.target.value)}
                        className="bg-white border border-slate-300 text-slate-950 text-[11px] font-bold px-2.5 py-1.5 rounded-md focus:outline-none focus:border-slate-950 cursor-pointer shadow-2xs"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Reviewed">Reviewed & Email</option>
                        <option value="Shortlisted">Shortlist & Email</option>
                        <option value="Rejected">Reject & Email</option>
                      </select>

                      <button
                        onClick={() => handleDeleteApplication(app._id)}
                        className="p-1.5 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 rounded-md transition-all cursor-pointer inline-flex items-center justify-center shrink-0"
                        title="Delete Applicant"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredApplications.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="p-12 text-center text-slate-400 font-bold uppercase tracking-wider text-xs"
                  >
                    No job applications matched your filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
