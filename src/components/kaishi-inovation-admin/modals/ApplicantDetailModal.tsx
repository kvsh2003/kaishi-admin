"use client";

import React from "react";
import { X, Mail, ExternalLink, UserCheck, Briefcase, Building2, Phone, Calendar, FileText } from "lucide-react";

interface ApplicantDetailModalProps {
  selectedApplicant: any;
  setSelectedApplicant: (app: any) => void;
  openEmailModal: (app: any, status: string) => void;
}

export default function ApplicantDetailModal({
  selectedApplicant,
  setSelectedApplicant,
  openEmailModal,
}: ApplicantDetailModalProps) {
  if (!selectedApplicant) return null;

  const formatAppliedDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const st = selectedApplicant.status || "Pending";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/30 backdrop-blur-[1px] overflow-hidden">
      <div className="bg-white border border-zinc-200/90 w-full max-w-4xl max-h-[90vh] shadow-xl rounded-2xl overflow-hidden flex flex-col text-left">
        {/* Header */}
        <div className="bg-[#f8f8f7] px-6 py-4 flex items-center justify-between shrink-0 border-b border-zinc-200/80">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#111111] text-white font-semibold text-sm flex items-center justify-center uppercase shrink-0">
              {selectedApplicant.fullName ? selectedApplicant.fullName.charAt(0) : "A"}
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="font-semibold text-base text-zinc-900">
                  {selectedApplicant.fullName}
                </h3>
                <span
                  className={`px-2.5 py-0.5 text-[11px] font-medium rounded-md border inline-flex items-center gap-1.5 ${
                    st === "Shortlisted" || st === "Hired"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                      : st === "Rejected"
                      ? "bg-rose-50 text-rose-700 border-rose-200/60"
                      : st === "Reviewed"
                      ? "bg-purple-50 text-purple-700 border-purple-200/60"
                      : "bg-amber-50 text-amber-800 border-amber-200/60"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      st === "Shortlisted" || st === "Hired"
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
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                {selectedApplicant.email}
              </p>
            </div>
          </div>

          <button
            onClick={() => setSelectedApplicant(null)}
            className="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-lg hover:bg-zinc-200/60 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Schedule-style Bordered Metadata Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-zinc-200/90 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70 bg-white">
            {/* Phone */}
            <div className="p-3.5 space-y-0.5">
              <div className="font-medium text-zinc-900 text-[13px]">
                {selectedApplicant.phone || "Not provided"}
              </div>
              <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                <Phone className="w-3 h-3" />
                <span>Phone Number</span>
              </div>
            </div>

            {/* Applied Role */}
            <div className="p-3.5 space-y-0.5">
              <div className="font-medium text-zinc-900 text-[13px] truncate" title={selectedApplicant.jobTitle}>
                {selectedApplicant.jobTitle}
              </div>
              <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                <Briefcase className="w-3 h-3" />
                <span>Applied Position</span>
              </div>
            </div>

            {/* Department */}
            <div className="p-3.5 space-y-0.5">
              <div className="font-medium text-zinc-900 text-[13px]">
                {selectedApplicant.department}
              </div>
              <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                <Building2 className="w-3 h-3" />
                <span>Department</span>
              </div>
            </div>

            {/* Experience */}
            <div className="p-3.5 space-y-0.5">
              <div className="font-medium text-zinc-900 text-[13px]">
                {selectedApplicant.experience}
              </div>
              <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                <UserCheck className="w-3 h-3" />
                <span>Work Experience</span>
              </div>
            </div>
          </div>

          {/* Applied Date Banner */}
          {selectedApplicant.createdAt && (
            <div className="px-4 py-2.5 bg-[#f8f8f7] border border-zinc-200/80 rounded-lg flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-zinc-500">
                <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                <span>Submitted Date:</span>
                <span className="font-medium text-zinc-900">
                  {formatAppliedDate(selectedApplicant.createdAt)}
                </span>
              </div>
            </div>
          )}

          {/* Cover Message / Intro Section */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-zinc-800 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-zinc-500" />
              <span>Cover Message / Candidate Introduction</span>
            </h4>
            {selectedApplicant.coverMessage ? (
              <div className="p-4 bg-[#f8f8f7] border border-zinc-200/80 rounded-xl text-zinc-800 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap">
                {selectedApplicant.coverMessage}
              </div>
            ) : (
              <div className="p-6 bg-[#f8f8f7] border border-zinc-200/80 rounded-xl text-zinc-400 text-xs italic text-center">
                No cover letter or introduction message provided by applicant.
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-[#f8f8f7] border-t border-zinc-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {selectedApplicant.cvDriveLink ? (
              <a
                href={selectedApplicant.cvDriveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-200 font-medium text-xs px-4 py-2 rounded-full inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all w-full sm:w-auto"
              >
                <span>View Resume / CV</span>
                <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
              </a>
            ) : (
              <span className="text-xs text-zinc-400 italic">No Drive link attached.</span>
            )}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={() => {
                const currentApp = selectedApplicant;
                setSelectedApplicant(null);
                openEmailModal(currentApp, currentApp.status || "Pending");
              }}
              className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-5 py-2 rounded-full inline-flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer w-full sm:w-auto"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Send Email Notification</span>
            </button>

            <button
              onClick={() => setSelectedApplicant(null)}
              className="px-4 py-2 border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700 font-medium text-xs rounded-full transition-all cursor-pointer w-full sm:w-auto"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
