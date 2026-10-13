"use client";

import React from "react";
import { X, Mail, Phone, MessageSquare, Trash2 } from "lucide-react";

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
  handleDeleteContact,
}: ContactDetailModalProps) {
  if (!selectedContact) return null;
  return (
      
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white border border-slate-300 p-6 sm:p-8 w-full max-w-2xl shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto relative text-left">
            <button
              onClick={() => setSelectedContact(null)}
              className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2 text-slate-500 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                Client Consultation Inquiry
              </span>
              <h3 className="text-xl sm:text-2xl font-black uppercase text-slate-950 mt-1">
                {selectedContact.firstName} {selectedContact.lastName}
              </h3>
              <p className="text-xs text-slate-600 font-medium">
                {selectedContact.email}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-4 border-t border-slate-200">
              <div>
                <span className="font-bold text-slate-400 block uppercase">
                  Phone Number
                </span>
                <span className="font-bold text-indigo-700 text-sm">
                  {selectedContact.phone || "N/A"}
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase">
                  Requested Service
                </span>
                <span className="font-bold text-slate-950 text-sm">
                  {selectedContact.service}
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase">
                  Newsletter Subscription
                </span>
                <span className="font-bold text-slate-950 text-sm">
                  {selectedContact.newsletter ? "Yes" : "No"}
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase">
                  Submission Date
                </span>
                <span className="font-bold text-slate-950 text-sm">
                  {new Date(selectedContact.createdAt).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 text-xs">
              <span className="font-bold text-slate-400 block uppercase mb-1">
                Project Requirements / Message
              </span>
              <div className="p-4 bg-slate-50 border border-slate-200 font-normal leading-relaxed text-slate-900 whitespace-pre-wrap text-sm">
                {selectedContact.message}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <a
                href={`mailto:${selectedContact.email}`}
                className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs uppercase px-5 py-2.5 inline-flex items-center gap-2 cursor-pointer shadow-md"
              >
                <Mail className="w-4 h-4" />
                <span>Reply via Email</span>
              </a>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleUpdateContactStatus(selectedContact._id, "Contacted");
                    setSelectedContact(null);
                  }}
                  className="bg-blue-50 hover:bg-blue-600 hover:text-white border border-blue-200 text-blue-800 font-bold text-xs uppercase px-4 py-2.5 transition-all cursor-pointer"
                >
                  Mark Contacted
                </button>
                <button
                  onClick={() => {
                    handleUpdateContactStatus(selectedContact._id, "Resolved");
                    setSelectedContact(null);
                  }}
                  className="bg-emerald-50 hover:bg-emerald-600 hover:text-white border border-emerald-200 text-emerald-800 font-bold text-xs uppercase px-4 py-2.5 transition-all cursor-pointer"
                >
                  Mark Resolved
                </button>
              </div>
            </div>
          </div>
        </div>
      
  );
}
