"use client";

import React, { useState } from "react";
import {
  ExternalLink,
  Search,
  Download,
  Trash2,
  ChevronRight,
  Link2,
  LayoutGrid,
  List,
  Table2,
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
  handleSelectAllApps,
  handleSelectApp,
  handleBulkDeleteApplications,
  handleExportToCSV,
  setSelectedApplicant,
  openEmailModal,
  handleDeleteApplication,
}: ApplicationsSectionProps) {
  const [viewMode, setViewMode] = useState<"schedule" | "grid" | "table">("schedule");

  const uniqueExperiences: string[] = Array.from(
    new Set(applications.map((app: any) => app.experience))
  ).filter(Boolean) as string[];

  const renderStatusPill = (st: string) => (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap shrink-0 ${
        st === "Shortlisted"
          ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
          : st === "Rejected"
          ? "bg-rose-50 text-rose-700 border-rose-200/60"
          : st === "Reviewed"
          ? "bg-purple-50 text-purple-700 border-purple-200/60"
          : "bg-amber-50 text-amber-800 border-amber-200/60"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
          st === "Shortlisted"
            ? "bg-emerald-500"
            : st === "Rejected"
            ? "bg-rose-500"
            : st === "Reviewed"
            ? "bg-purple-500"
            : "bg-amber-500"
        }`}
      />
      <span>{st}</span>
    </span>
  );

  return (
    <div className="space-y-5">
      {/* Sub-header tabs & action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200/80 pb-2.5">
        <div className="flex items-center gap-6">
          {["ALL", "Pending", "Reviewed", "Shortlisted", "Rejected"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`text-xs transition-all cursor-pointer pb-1 -mb-3 ${
                statusFilter === st
                  ? "border-b-2 border-zinc-900 font-semibold text-zinc-900"
                  : "text-zinc-400 hover:text-zinc-700 font-medium"
              }`}
            >
              {st === "ALL" ? "Summary" : st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedAppIds.length > 0 && (
            <button
              onClick={handleBulkDeleteApplications}
              className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 font-medium text-xs px-3.5 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Selected ({selectedAppIds.length})</span>
            </button>
          )}

          <button
            onClick={handleExportToCSV}
            className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-4 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV ({filteredApplications.length})</span>
          </button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="bg-[#f8f8f7] border border-zinc-200/80 p-3.5 rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div>
          <label className="block text-[11px] font-medium text-zinc-400 mb-1">
            Search Applicant
          </label>
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Name, email or phone..."
              className="w-full pl-8 pr-3 py-2 border border-zinc-200 bg-white text-zinc-900 focus:border-zinc-900 outline-none rounded-lg"
            />
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-zinc-400 mb-1">
            Job Position
          </label>
          <select
            value={positionFilter}
            onChange={(e) => setPositionFilter(e.target.value)}
            className="w-full px-3 py-2 border border-zinc-200 bg-white text-zinc-900 focus:border-zinc-900 outline-none cursor-pointer font-medium rounded-lg"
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
          <label className="block text-[11px] font-medium text-zinc-400 mb-1">
            Work Experience
          </label>
          <select
            value={experienceFilter}
            onChange={(e) => setExperienceFilter(e.target.value)}
            className="w-full px-3 py-2 border border-zinc-200 bg-white text-zinc-900 focus:border-zinc-900 outline-none cursor-pointer font-medium rounded-lg"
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
          <label className="block text-[11px] font-medium text-zinc-400 mb-1">
            Application Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 border border-zinc-200 bg-white text-zinc-900 focus:border-zinc-900 outline-none cursor-pointer font-medium rounded-lg"
          >
            <option value="ALL">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Section Title, View Switcher & Select All */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-zinc-900">
            Candidate Applications{" "}
            <span className="text-zinc-400 font-normal ml-1">
              {filteredApplications.length}
            </span>
          </h2>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* View Mode Switcher: Schedule Rows | Grid Cards | Table */}
          <div className="inline-flex items-center p-0.5 rounded-full bg-[#f4f4f2] border border-zinc-200/80 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => setViewMode("schedule")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                viewMode === "schedule"
                  ? "bg-[#111111] text-white shadow-2xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
              title="Schedule Rows View"
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Schedule</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#111111] text-white shadow-2xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
              title="Grid Cards View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                viewMode === "table"
                  ? "bg-[#111111] text-white shadow-2xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
              title="Compact Table View"
            >
              <Table2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs text-zinc-500 cursor-pointer">
            <input
              type="checkbox"
              checked={
                filteredApplications.length > 0 &&
                selectedAppIds.length === filteredApplications.length
              }
              onChange={(e) => handleSelectAllApps(e)}
              className="w-3.5 h-3.5 accent-zinc-900 cursor-pointer rounded"
            />
            <span>Select All</span>
          </label>
        </div>
      </div>

      {/* EMPTY STATE */}
      {filteredApplications.length === 0 ? (
        <div className="p-12 bg-[#f8f8f7] border border-zinc-200/80 rounded-xl text-center text-zinc-400 text-xs">
          No job applications matched your filter criteria.
        </div>
      ) : viewMode === "schedule" ? (
        /* VIEW 1: SCHEDULE ROW CARDS */
        <div className="space-y-2.5">
          {filteredApplications.map((app, idx) => {
            const st = app.status || "Pending";
            return (
              <div
                key={app._id}
                className="bg-white border border-zinc-200/90 rounded-lg hover:border-zinc-300 transition-all grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-200/70"
              >
                {/* Col 1: Checkbox + Candidate Name & Code */}
                <div className="md:col-span-3 p-3.5 flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={selectedAppIds.includes(app._id)}
                    onChange={() => handleSelectApp(app._id)}
                    className="w-3.5 h-3.5 mt-1 accent-zinc-900 cursor-pointer rounded shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
                    <div>
                      <div
                        onClick={() => setSelectedApplicant(app)}
                        className="text-[13px] font-semibold text-zinc-900 hover:underline cursor-pointer truncate"
                      >
                        {app.fullName}
                      </div>
                      <div className="text-[11px] text-zinc-400 truncate">
                        {app.department || "General"}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs font-semibold text-zinc-800">
                        AP-{String(idx + 1).padStart(2, "0")}
                      </span>
                      {app.cvDriveLink && (
                        <a
                          href={app.cvDriveLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-zinc-400 hover:text-zinc-900 transition-colors"
                          title="Open Google Drive Resume"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Col 2: Role & Contact */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-[13px] font-medium text-zinc-900 truncate">
                      {app.jobTitle}
                    </div>
                    <div className="text-[11px] text-zinc-400">Applied Position</div>
                  </div>
                  <div>
                    <div className="text-[12px] font-medium text-zinc-800 truncate">
                      {app.email}
                    </div>
                    <div className="text-[11px] text-zinc-400">Email Address</div>
                  </div>
                </div>

                {/* Col 3: Experience, Phone, Resume */}
                <div className="md:col-span-3 p-3.5 grid grid-cols-2 gap-2">
                  <div className="flex flex-col justify-between">
                    <div>
                      <div className="text-[13px] font-medium text-zinc-900">
                        {app.experience || "Entry"}
                      </div>
                      <div className="text-[11px] text-zinc-400">Experience</div>
                    </div>
                    <div className="pt-2">
                      <div className="text-[12px] font-medium text-zinc-900">
                        {app.phone || "-"}
                      </div>
                      <div className="text-[11px] text-zinc-400">Phone</div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between">
                    <div>
                      {app.cvDriveLink ? (
                        <a
                          href={app.cvDriveLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[12px] font-medium text-[#0090ff] hover:underline inline-flex items-center gap-1"
                        >
                          <span>Drive CV</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <div className="text-[12px] text-zinc-400">None</div>
                      )}
                      <div className="text-[11px] text-zinc-400">Resume</div>
                    </div>
                    <div className="pt-2">
                      <div className="text-[12px] font-medium text-zinc-900">
                        {app.createdAt
                          ? new Date(app.createdAt).toLocaleDateString()
                          : "-"}
                      </div>
                      <div className="text-[11px] text-zinc-400">Applied Date</div>
                    </div>
                  </div>
                </div>

                {/* Col 4: Status Badge & Action Button */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={st}
                      onChange={(e) => openEmailModal(app, e.target.value)}
                      className="bg-[#f8f8f7] border border-zinc-200 text-zinc-800 text-[11px] font-medium px-2.5 py-1 rounded-md focus:outline-none focus:border-zinc-900 cursor-pointer"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Reviewed">Reviewed &amp; Email</option>
                      <option value="Shortlisted">Shortlist &amp; Email</option>
                      <option value="Rejected">Reject &amp; Email</option>
                    </select>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDeleteApplication(app._id)}
                        className="p-1 text-zinc-400 hover:text-rose-600 rounded-full hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete Applicant"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setSelectedApplicant(app)}
                        className="w-6 h-6 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-zinc-900 cursor-pointer"
                        title="View Full Details"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    {renderStatusPill(st)}

                    <button
                      onClick={() => setSelectedApplicant(app)}
                      className="px-3.5 py-1 bg-[#111111] hover:bg-zinc-800 text-white text-[11px] font-medium rounded-full transition-all cursor-pointer"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : viewMode === "grid" ? (
        /* VIEW 2: GRID CARDS VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredApplications.map((app, idx) => {
            const st = app.status || "Pending";
            const isSelected = selectedAppIds.includes(app._id);
            return (
              <div
                key={app._id}
                className={`bg-white border rounded-xl p-4 flex flex-col justify-between gap-4 transition-all hover:border-zinc-300 ${
                  isSelected ? "border-zinc-900 ring-1 ring-zinc-900" : "border-zinc-200/90"
                }`}
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleSelectApp(app._id)}
                      className="w-3.5 h-3.5 mt-1 accent-zinc-900 cursor-pointer rounded shrink-0"
                    />
                    <div className="min-w-0">
                      <div
                        onClick={() => setSelectedApplicant(app)}
                        className="text-sm font-semibold text-zinc-900 hover:underline cursor-pointer truncate"
                      >
                        {app.fullName}
                      </div>
                      <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                        AP-{String(idx + 1).padStart(2, "0")} • {app.department || "General"}
                      </div>
                    </div>
                  </div>

                  {renderStatusPill(st)}
                </div>

                {/* Card Details Grid */}
                <div className="grid grid-cols-2 gap-3 p-3 bg-[#f8f8f7] border border-zinc-200/80 rounded-lg text-xs">
                  <div className="col-span-2 min-w-0">
                    <div className="text-[10px] text-zinc-400">Applied Position</div>
                    <div className="font-medium text-zinc-900 truncate">{app.jobTitle}</div>
                  </div>
                  <div className="col-span-2 min-w-0">
                    <div className="text-[10px] text-zinc-400">Email</div>
                    <div className="font-medium text-zinc-800 truncate">{app.email}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-400">Experience</div>
                    <div className="font-medium text-zinc-900">{app.experience || "Entry"}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-400">Phone</div>
                    <div className="font-medium text-zinc-900 truncate">{app.phone || "-"}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-400">Applied Date</div>
                    <div className="font-medium text-zinc-900">
                      {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : "-"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-400">Resume</div>
                    {app.cvDriveLink ? (
                      <a
                        href={app.cvDriveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#0090ff] hover:underline inline-flex items-center gap-1"
                      >
                        <span>Drive CV</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-zinc-400">None</span>
                    )}
                  </div>
                </div>

                {/* Card Footer */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100">
                  <select
                    value={st}
                    onChange={(e) => openEmailModal(app, e.target.value)}
                    className="bg-[#f8f8f7] border border-zinc-200 text-zinc-800 text-[11px] font-medium px-2.5 py-1 rounded-md focus:outline-none focus:border-zinc-900 cursor-pointer"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Reviewed">Reviewed &amp; Email</option>
                    <option value="Shortlisted">Shortlist &amp; Email</option>
                    <option value="Rejected">Reject &amp; Email</option>
                  </select>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleDeleteApplication(app._id)}
                      className="p-1.5 text-zinc-400 hover:text-rose-600 rounded-full hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete Applicant"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setSelectedApplicant(app)}
                      className="px-3.5 py-1 bg-[#111111] hover:bg-zinc-800 text-white text-[11px] font-medium rounded-full transition-all cursor-pointer"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* VIEW 3: COMPACT DATA TABLE VIEW */
        <div className="bg-white border border-zinc-200/90 rounded-xl overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-xs text-zinc-800 border-collapse">
            <thead className="bg-[#f8f8f7] text-zinc-400 font-medium text-[11px] border-b border-zinc-200/80">
              <tr>
                <th className="py-3 px-4 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={
                      filteredApplications.length > 0 &&
                      selectedAppIds.length === filteredApplications.length
                    }
                    onChange={(e) => handleSelectAllApps(e)}
                    className="w-3.5 h-3.5 accent-zinc-900 cursor-pointer rounded"
                  />
                </th>
                <th className="py-3 px-3 whitespace-nowrap">Code</th>
                <th className="py-3 px-4 whitespace-nowrap">Applicant</th>
                <th className="py-3 px-4 whitespace-nowrap">Position</th>
                <th className="py-3 px-4 whitespace-nowrap">Contact</th>
                <th className="py-3 px-4 whitespace-nowrap">Experience</th>
                <th className="py-3 px-4 whitespace-nowrap">Resume</th>
                <th className="py-3 px-4 whitespace-nowrap">Status</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/70">
              {filteredApplications.map((app, idx) => {
                const st = app.status || "Pending";
                const isSelected = selectedAppIds.includes(app._id);
                return (
                  <tr
                    key={app._id}
                    className={`hover:bg-[#f8f8f7] transition-colors ${
                      isSelected ? "bg-emerald-50/30" : ""
                    }`}
                  >
                    <td className="py-3 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectApp(app._id)}
                        className="w-3.5 h-3.5 accent-zinc-900 cursor-pointer rounded"
                      />
                    </td>
                    <td className="py-3 px-3 font-semibold text-zinc-500 whitespace-nowrap">
                      AP-{String(idx + 1).padStart(2, "0")}
                    </td>
                    <td className="py-3 px-4">
                      <div
                        onClick={() => setSelectedApplicant(app)}
                        className="font-semibold text-zinc-900 hover:underline cursor-pointer"
                      >
                        {app.fullName}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {app.department || "General"}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-zinc-900">
                      {app.jobTitle}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-zinc-800">{app.email}</div>
                      <div className="text-[11px] text-zinc-400">{app.phone || "-"}</div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-zinc-900">{app.experience || "Entry"}</div>
                      <div className="text-[11px] text-zinc-400">
                        {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : "-"}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {app.cvDriveLink ? (
                        <a
                          href={app.cvDriveLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0090ff] hover:underline font-medium inline-flex items-center gap-1"
                        >
                          <span>Drive CV</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-zinc-400">None</span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {renderStatusPill(st)}
                        <select
                          value={st}
                          onChange={(e) => openEmailModal(app, e.target.value)}
                          className="bg-[#f8f8f7] border border-zinc-200 text-zinc-800 text-[11px] font-medium px-2 py-1 rounded-md focus:outline-none focus:border-zinc-900 cursor-pointer"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Reviewed">Reviewed</option>
                          <option value="Shortlisted">Shortlist</option>
                          <option value="Rejected">Reject</option>
                        </select>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedApplicant(app)}
                          className="px-3 py-1 bg-[#111111] hover:bg-zinc-800 text-white text-[11px] font-medium rounded-full transition-all cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => handleDeleteApplication(app._id)}
                          className="p-1.5 text-zinc-400 hover:text-rose-600 rounded-full hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Delete Applicant"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
