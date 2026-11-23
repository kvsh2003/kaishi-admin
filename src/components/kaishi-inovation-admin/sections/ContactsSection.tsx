"use client";

import React from "react";
import {
  Search,
  Trash2,
  ChevronRight,
} from "lucide-react";

interface ContactsSectionProps {
  filteredContacts: any[];
  contacts: any[];
  contactSearchQuery: string;
  setContactSearchQuery: (q: string) => void;
  contactServiceFilter: string;
  setContactServiceFilter: (s: string) => void;
  uniqueContactServices: string[];
  setSelectedContact: (contact: any) => void;
  handleUpdateContactStatus: (id: string, status: string) => void;
  handleDeleteContact: (id: string) => void;
}

export default function ContactsSection({
  filteredContacts,
  contacts,
  contactSearchQuery,
  setContactSearchQuery,
  contactServiceFilter,
  setContactServiceFilter,
  uniqueContactServices,
  setSelectedContact,
  handleUpdateContactStatus,
  handleDeleteContact,
}: ContactsSectionProps) {
  return (
    <div className="space-y-5">
      {/* Sub-header tabs bar */}
      <div className="flex items-center justify-between border-b border-zinc-200/80">
        <div className="flex items-center gap-6">
          <span className="border-b-2 border-zinc-900 pb-2.5 text-xs font-semibold text-zinc-900">
            Summary
          </span>
          <span className="pb-2.5 text-xs font-medium text-zinc-400">
            Consultations
          </span>
        </div>
      </div>

      {/* FILTER BAR FOR CONTACTS */}
      <div className="bg-[#f8f8f7] border border-zinc-200/80 p-3.5 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="relative">
          <label className="block text-[11px] font-medium text-zinc-400 mb-1">
            Search Client Name / Email / Details
          </label>
          <div className="relative">
            <input
              type="text"
              value={contactSearchQuery}
              onChange={(e) => setContactSearchQuery(e.target.value)}
              placeholder="Type client name, email or message..."
              className="w-full pl-8 pr-3 py-2 border border-zinc-200 bg-white text-zinc-900 focus:border-zinc-900 rounded-lg outline-none"
            />
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-zinc-400 mb-1">
            Filter by Requested Service
          </label>
          <select
            value={contactServiceFilter}
            onChange={(e) => setContactServiceFilter(e.target.value)}
            className="w-full px-3 py-2 border border-zinc-200 bg-white text-zinc-900 focus:border-zinc-900 rounded-lg outline-none cursor-pointer font-medium"
          >
            <option value="ALL">
              All Requested Services ({uniqueContactServices.length})
            </option>
            {uniqueContactServices.map((srv) => (
              <option key={srv} value={srv}>
                {srv}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Group Title */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-900">
          Client Consultation Inquiries{" "}
          <span className="text-zinc-400 font-normal ml-1">
            {filteredContacts.length}
          </span>
        </h2>
      </div>

      {/* Schedule Row Cards */}
      <div className="space-y-2.5">
        {filteredContacts.map((c, idx) => (
          <div
            key={c._id}
            className="bg-white border border-zinc-200/90 rounded-lg hover:border-zinc-300 transition-all grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-200/70"
          >
            {/* Col 1: Client Name & Code */}
            <div className="md:col-span-3 p-3.5 flex flex-col justify-between">
              <div>
                <div
                  onClick={() => setSelectedContact(c)}
                  className="text-[13px] font-semibold text-zinc-900 hover:underline cursor-pointer"
                >
                  {c.firstName} {c.lastName}
                </div>
                <div className="text-[11px] text-zinc-400">{c.phone || "No phone"}</div>
              </div>
              <div className="text-xs font-semibold text-zinc-800 pt-2">
                INQ-{String(idx + 1).padStart(2, "0")}
              </div>
            </div>

            {/* Col 2: Email & Service */}
            <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
              <div>
                <div className="text-[13px] font-medium text-zinc-900 truncate">
                  {c.email}
                </div>
                <div className="text-[11px] text-zinc-400">Client Email</div>
              </div>
              <div>
                <div className="text-[13px] font-medium text-zinc-900">
                  {c.service}
                </div>
                <div className="text-[11px] text-zinc-400">Requested Service</div>
              </div>
            </div>

            {/* Col 3: Newsletter & Date */}
            <div className="md:col-span-3 p-3.5 grid grid-cols-2 gap-2">
              <div>
                <div className="text-[13px] font-medium text-zinc-900">
                  {c.newsletter ? "Subscribed" : "No"}
                </div>
                <div className="text-[11px] text-zinc-400">Newsletter</div>
              </div>
              <div>
                <div className="text-[13px] font-medium text-zinc-900">
                  {new Date(c.createdAt).toLocaleDateString()}
                </div>
                <div className="text-[11px] text-zinc-400">Date</div>
              </div>
            </div>

            {/* Col 4: Status Badge & Actions */}
            <div className="md:col-span-3 p-3.5 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <select
                  value={c.status}
                  onChange={(e) => handleUpdateContactStatus(c._id, e.target.value)}
                  className="bg-[#f8f8f7] border border-zinc-200 text-zinc-800 text-[11px] font-medium px-2.5 py-1 rounded-md focus:outline-none cursor-pointer"
                >
                  <option value="New">New</option>
                  <option value="Contacted">Mark Contacted</option>
                  <option value="Resolved">Mark Resolved</option>
                </select>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleDeleteContact(c._id)}
                    className="p-1 text-zinc-400 hover:text-rose-600 rounded-full hover:bg-rose-50 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setSelectedContact(c)}
                    className="w-6 h-6 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-zinc-900 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-medium border ${
                    c.status === "New"
                      ? "bg-amber-50 text-amber-800 border-amber-200/60"
                      : c.status === "Contacted"
                      ? "bg-purple-50 text-purple-700 border-purple-200/60"
                      : "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      c.status === "New"
                        ? "bg-amber-500"
                        : c.status === "Contacted"
                        ? "bg-purple-500"
                        : "bg-emerald-500"
                    }`}
                  />
                  <span>{c.status}</span>
                </span>

                <button
                  onClick={() => setSelectedContact(c)}
                  className="px-3.5 py-1 bg-[#111111] hover:bg-zinc-800 text-white text-[11px] font-medium rounded-full transition-all cursor-pointer"
                >
                  Message
                </button>
              </div>
            </div>
          </div>
        ))}

        {filteredContacts.length === 0 && (
          <div className="p-10 bg-[#f8f8f7] border border-zinc-200/80 rounded-xl text-center text-zinc-400 text-xs">
            No client inquiries found matching your filters.
          </div>
        )}
      </div>
    </div>
  );
}
