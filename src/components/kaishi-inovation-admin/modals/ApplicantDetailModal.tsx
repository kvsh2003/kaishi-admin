"use client";

import React from "react";
import { X, Mail, ExternalLink, UserCheck, Briefcase, Building2, Phone, Calendar, FileText, CheckCircle2, Shield } from "lucide-react";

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md overflow-hidden">
      <div className="bg-white border border-slate-300 w-full max-w-6xl max-h-[92vh] shadow-2xl rounded-2xl overflow-hidden flex flex-col text-left">
        {/* Header */}
        <div className="bg-slate-950 text-white p-6 sm:px-8 flex items-center justify-between shrink-0 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500 text-slate-950 font-black text-xl flex items-center justify-center uppercase shrink-0 shadow-lg">
              {selectedApplicant.fullName ? selectedApplicant.fullName.charAt(0) : "A"}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h3 className="font-black uppercase text-xl sm:text-2xl tracking-tight text-white">
                  {selectedApplicant.fullName}
                </h3>
                <span
                  className={`px-3 py-0.5 text-xs font-black uppercase rounded-full border ${
                    selectedApplicant.status === "Shortlisted" || selectedApplicant.status === "Hired"
                      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                      : selectedApplicant.status === "Rejected"
                      ? "bg-rose-500/20 text-rose-400 border-rose-500/30"
                      : "bg-amber-500/20 text-amber-400 border-amber-500/30"
                  }`}
                >
                  ● {selectedApplicant.status || "Pending"}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                {selectedApplicant.email}
              </p>
            </div>
          </div>

          <button
            onClick={() => setSelectedApplicant(null)}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 cursor-pointer transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          {/* Metadata Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Phone */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-indigo-600" />
                <span>Phone Number</span>
              </div>
              <div className="font-extrabold text-indigo-700 text-sm font-mono">
                {selectedApplicant.phone || "Not provided"}
              </div>
            </div>

            {/* Applied Role */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
                <span>Applied Position</span>
              </div>
              <div className="font-black text-slate-950 text-sm truncate" title={selectedApplicant.jobTitle}>
                {selectedApplicant.jobTitle}
              </div>
            </div>

            {/* Department */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                <span>Department</span>
              </div>
              <div className="font-bold text-slate-900 text-sm">
                {selectedApplicant.department}
              </div>
            </div>

            {/* Experience */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>Work Experience</span>
              </div>
              <div className="font-bold text-slate-900 text-sm">
                {selectedApplicant.experience}
              </div>
            </div>
          </div>

          {/* Applied Date Banner */}
          {selectedApplicant.createdAt && (
            <div className="p-3.5 bg-slate-100 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-600 font-semibold">
                <Calendar className="w-4 h-4 text-slate-500" />
                <span>Application Submitted Date:</span>
                <span className="font-mono font-bold text-slate-950">
                  {formatAppliedDate(selectedApplicant.createdAt)}
                </span>
              </div>
            </div>
          )}

          {/* Cover Message / Intro Section */}
          <div className="space-y-2 bg-slate-50/80 p-6 border border-slate-200 rounded-xl">
            <h4 className="text-xs font-black uppercase text-slate-900 flex items-center gap-2 tracking-wider">
              <FileText className="w-4 h-4 text-indigo-600" />
              <span>Cover Message / Candidate Introduction</span>
            </h4>
            {selectedApplicant.coverMessage ? (
              <div className="p-5 bg-white border border-slate-200 rounded-xl text-slate-800 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-medium">
                {selectedApplicant.coverMessage}
              </div>
            ) : (
              <div className="p-6 bg-white border border-slate-200/80 rounded-xl text-slate-400 text-xs italic text-center">
                No cover letter or introduction message provided by applicant.
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 sm:px-8 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {selectedApplicant.cvDriveLink ? (
              <a
                href={selectedApplicant.cvDriveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all w-full sm:w-auto"
              >
                <span>View Resume / CV on Google Drive</span>
                <ExternalLink className="w-4 h-4 text-emerald-400" />
              </a>
            ) : (
              <span className="text-xs text-slate-400 italic">No Drive link attached.</span>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => {
                const currentApp = selectedApplicant;
                setSelectedApplicant(null);
                openEmailModal(currentApp, currentApp.status || "Pending");
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-xl inline-flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer w-full sm:w-auto"
            >
              <Mail className="w-4 h-4 text-indigo-200" />
              <span>Send Custom Email Notification</span>
            </button>

            <button
              onClick={() => setSelectedApplicant(null)}
              className="px-5 py-3 border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs uppercase rounded-xl transition-all cursor-pointer w-full sm:w-auto"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
