"use client";

import React from "react";
import { X, Mail } from "lucide-react";

interface ContactDetailModalProps {
  selectedContact: any;
  setSelectedContact: (contact: any) => void;
  handleUpdateContactStatus: (id: string, status: string) => void;
  handleDeleteContact: (id: string) => void;
}

export default function ContactDetailModal({
  selectedContact,
  setSelectedContact,
  handleUpdateContactStatus,
}: ContactDetailModalProps) {
  if (!selectedContact) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[1px]">
      <div className="bg-white border border-zinc-200/90 rounded-2xl w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto relative text-left">
        <div className="px-6 py-4 bg-[#f8f8f7] border-b border-zinc-200/80 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium text-zinc-400 block">
              Client Consultation Inquiry
            </span>
            <h3 className="text-base font-semibold text-zinc-900">
              {selectedContact.firstName} {selectedContact.lastName}
            </h3>
          </div>
          <button
            onClick={() => setSelectedContact(null)}
            className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60 rounded-lg transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-zinc-200/90 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70 bg-white text-xs">
            <div className="p-3.5">
              <span className="font-medium text-zinc-900 text-[13px] block truncate">
                {selectedContact.email}
              </span>
              <span className="text-[11px] text-zinc-400 block mt-0.5">
                Email Address
              </span>
            </div>
            <div className="p-3.5">
              <span className="font-medium text-zinc-900 text-[13px] block">
                {selectedContact.phone || "N/A"}
              </span>
              <span className="text-[11px] text-zinc-400 block mt-0.5">
                Phone Number
              </span>
            </div>
            <div className="p-3.5">
              <span className="font-medium text-zinc-900 text-[13px] block">
                {selectedContact.service}
              </span>
              <span className="text-[11px] text-zinc-400 block mt-0.5">
                Requested Service
              </span>
            </div>
            <div className="p-3.5">
              <span className="font-medium text-zinc-900 text-[13px] block">
                {new Date(selectedContact.createdAt).toLocaleDateString()}
              </span>
              <span className="text-[11px] text-zinc-400 block mt-0.5">
                Submitted Date
              </span>
            </div>
          </div>

          <div className="text-xs space-y-1.5">
            <span className="font-medium text-zinc-500 block">
              Project Requirements / Message
            </span>
            <div className="p-4 bg-[#f8f8f7] border border-zinc-200/80 rounded-xl font-normal leading-relaxed text-zinc-800 whitespace-pre-wrap text-[13px]">
              {selectedContact.message}
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-200/80 flex flex-wrap items-center justify-between gap-3">
            <a
              href={`mailto:${selectedContact.email}`}
              className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-4 py-2 rounded-full inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Reply via Email</span>
            </a>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  handleUpdateContactStatus(selectedContact._id, "Contacted");
                  setSelectedContact(null);
                }}
                className="bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-amber-800 font-medium text-xs px-3.5 py-1.5 rounded-full transition-all cursor-pointer"
              >
                Mark Contacted
              </button>
              <button
                onClick={() => {
                  handleUpdateContactStatus(selectedContact._id, "Resolved");
                  setSelectedContact(null);
                }}
                className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 text-emerald-800 font-medium text-xs px-3.5 py-1.5 rounded-full transition-all cursor-pointer"
              >
                Mark Resolved
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
