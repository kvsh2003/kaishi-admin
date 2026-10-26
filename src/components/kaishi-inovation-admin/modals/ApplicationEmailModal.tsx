"use client";

import React, { useState, useEffect } from "react";
import { X, Send, AlertCircle } from "lucide-react";
import { validateRequiredText } from "@/lib/validation";

export function generateDefaultApplicationEmailMessage(applicant: any, status: string) {
  if (!applicant) return "";

  const isUiUx = /ui\s*\/?\s*ux|user\s*experience|user\s*interface|design/i.test(
    `${applicant.jobTitle || ""} ${applicant.department || ""}`
  );

  let defaultMsg = `Dear ${applicant.fullName},\n\n`;

  if (status === "Shortlisted") {
    defaultMsg += `Congratulations! We have reviewed your profile for the ${applicant.jobTitle} position at Kaishi Innovation and would like to invite you for an initial interview.\n\n`;
    if (isUiUx) {
      defaultMsg += `As this is a UI/UX Design position, please make sure to attach and email any completed projects, design portfolio links, or Figma samples to kaishiinnovations@gmail.com if you haven't already.\n\n`;
    }
    defaultMsg += `Please reply to this email with your availability over the coming days.\n\nBest regards,\nKaishi HR Team`;
  } else if (status === "Rejected") {
    defaultMsg += `Thank you for taking the time to apply for the ${applicant.jobTitle} position at Kaishi Innovation.\n\nAfter careful review, we regret to inform you that we will not be moving forward with your application at this time. We will keep your CV on file for future matching opportunities.\n\nWe wish you all the best in your job search.\n\nBest regards,\nKaishi HR Team`;
  } else if (status === "Reviewed") {
    defaultMsg += `Thank you for your application for the ${applicant.jobTitle} position at Kaishi Innovation. We have updated your application status to Reviewed.\n\n`;
    if (isUiUx) {
      defaultMsg += `⚠️ MANDATORY REQUIREMENT FOR UI/UX APPLICANTS:\nIf you have any completed UI/UX design projects, case studies, or portfolio work, please attach them and send an email directly to kaishiinnovations@gmail.com. Applications without submitted project samples or design portfolio work will unfortunately be rejected during final screening.\n\n`;
    }
    defaultMsg += `Our talent acquisition team is currently evaluating your details and will be in touch with further updates soon.\n\nBest regards,\nKaishi HR Team`;
  } else {
    defaultMsg += `Thank you for your application for the ${applicant.jobTitle} position. We have updated your application status to ${status}.\n\nWe will be in touch with further updates soon.\n\nBest regards,\nKaishi HR Team`;
  }

  return defaultMsg;
}

interface ApplicationEmailModalProps {
  showEmailModal: boolean;
  emailApplicant: any;
  setShowEmailModal: (show: boolean) => void;
  emailSubject: string;
  setEmailSubject: (s: string) => void;
  emailStatus: string;
  setEmailStatus: (s: string) => void;
  emailMessage: string;
  setEmailMessage: (m: string) => void;
  handleSendStatusEmail: (e: React.FormEvent) => void;
  sendingEmail: boolean;
}

export default function ApplicationEmailModal({
  showEmailModal,
  emailApplicant,
  setShowEmailModal,
  emailSubject,
  setEmailSubject,
  emailStatus,
  setEmailStatus,
  emailMessage,
  setEmailMessage,
  handleSendStatusEmail,
  sendingEmail,
}: ApplicationEmailModalProps) {
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (showEmailModal) {
      setFieldErrors({});
    }
  }, [showEmailModal]);

  if (!showEmailModal || !emailApplicant) return null;

  const validateField = (field: string, val: string) => {
    let err: string | null = null;
    if (field === "subject") {
      err = validateRequiredText(val, "Email Subject", 3);
    } else if (field === "message") {
      err = validateRequiredText(val, "Email Body Message", 10);
    }

    setFieldErrors((prev) => {
      const next = { ...prev };
      if (err) next[field] = err;
      else delete next[field];
      return next;
    });
    return err;
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { [key: string]: string } = {};

    const subjectErr = validateRequiredText(emailSubject, "Email Subject", 3);
    if (subjectErr) errors.subject = subjectErr;

    const msgErr = validateRequiredText(emailMessage, "Email Body Message", 10);
    if (msgErr) errors.message = msgErr;

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    handleSendStatusEmail(e);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-white border border-slate-300 p-6 sm:p-8 w-full max-w-3xl shadow-2xl space-y-6 relative text-left rounded-2xl">
        <button
          onClick={() => setShowEmailModal(false)}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2 text-slate-500 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
            Email Notification & Status Update
          </span>
          <h3 className="text-xl sm:text-2xl font-black uppercase text-slate-950 mt-1">
            Send Email to {emailApplicant.fullName}
          </h3>
          <p className="text-xs text-slate-600 font-medium">
            To:{" "}
            <span className="underline font-bold text-slate-900">
              {emailApplicant.email}
            </span>
          </p>
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-4 text-xs">
          <div>
            <label className="block font-bold uppercase mb-1">
              Update Status To *
            </label>
            <select
              value={emailStatus}
              onChange={(e) => {
                const newStatus = e.target.value;
                setEmailStatus(newStatus);
                setEmailMessage(
                  generateDefaultApplicationEmailMessage(emailApplicant, newStatus)
                );
              }}
              className="w-full p-3 border border-slate-300 bg-slate-50 font-bold text-slate-950 focus:border-slate-950 outline-none cursor-pointer rounded-lg"
            >
              <option value="Pending">Pending</option>
              <option value="Reviewed">Reviewed</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div>
            <label className="block font-bold uppercase mb-1">
              Email Subject *
            </label>
            <input
              type="text"
              required
              value={emailSubject}
              onChange={(e) => {
                setEmailSubject(e.target.value);
                if (fieldErrors.subject) validateField("subject", e.target.value);
              }}
              onBlur={(e) => validateField("subject", e.target.value)}
              className={`w-full p-3 border text-slate-950 outline-none font-semibold rounded-lg transition-colors ${
                fieldErrors.subject
                  ? "border-rose-500 bg-rose-50/30 focus:border-rose-600"
                  : "border-slate-300 bg-slate-50 focus:border-slate-950 focus:bg-white"
              }`}
            />
            {fieldErrors.subject && (
              <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{fieldErrors.subject}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block font-bold uppercase mb-1">
              Email Body Message *
            </label>
            <textarea
              rows={6}
              required
              value={emailMessage}
              onChange={(e) => {
                setEmailMessage(e.target.value);
                if (fieldErrors.message) validateField("message", e.target.value);
              }}
              onBlur={(e) => validateField("message", e.target.value)}
              className={`w-full p-3 border text-slate-950 outline-none resize-none font-medium leading-relaxed rounded-lg transition-colors ${
                fieldErrors.message
                  ? "border-rose-500 bg-rose-50/30 focus:border-rose-600"
                  : "border-slate-300 bg-slate-50 focus:border-slate-950 focus:bg-white"
              }`}
            />
            {fieldErrors.message && (
              <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{fieldErrors.message}</span>
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setShowEmailModal(false)}
              className="px-5 py-2.5 border border-slate-300 text-slate-800 font-bold uppercase text-[11px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sendingEmail}
              className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 disabled:bg-slate-700 text-white font-bold uppercase text-[11px] shadow-md inline-flex items-center gap-2 cursor-pointer"
            >
              {sendingEmail ? (
                <span>Sending Email...</span>
              ) : (
                <>
                  <span>Update & Send Email</span>
                  <Send className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
