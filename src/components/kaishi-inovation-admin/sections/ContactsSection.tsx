"use client";

import React from "react";
import {
  Search,
  Mail,
  Phone,
  MessageSquare,
  Eye,
  Trash2,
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
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg sm:text-xl font-black uppercase text-slate-950">
                  Client Consultation Inquiries
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  Showing {filteredContacts.length} of {contacts.length} client
                  inquiries from Kaishi Website Contact Form
                </p>
              </div>
            </div>

            {/* FILTER BAR FOR CONTACTS */}
            <div className="bg-white border border-slate-300 p-4 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
              <div className="relative">
                <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">
                  Search Client Name / Email / Phone / Details
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={contactSearchQuery}
                    onChange={(e) => setContactSearchQuery(e.target.value)}
                    placeholder="Type client name, email or message..."
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 bg-slate-50 text-slate-950 focus:border-slate-950 outline-none"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">
                  Filter by Requested Service
                </label>
                <div className="relative">
                  <select
                    value={contactServiceFilter}
                    onChange={(e) => setContactServiceFilter(e.target.value)}
                    className="w-full p-2 border border-slate-300 bg-slate-50 text-slate-950 focus:border-slate-950 outline-none cursor-pointer font-bold"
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
            </div>

            {/* Contacts Submissions Table */}
            <div className="bg-white border border-slate-300 shadow-sm overflow-x-auto w-full">
              <table className="w-full min-w-[760px] text-left text-xs text-slate-900 border-collapse">
                <thead className="bg-slate-950 text-white uppercase text-[10px] tracking-widest">
                  <tr>
                    <th className="p-4 whitespace-nowrap">Client Name & Phone</th>
                    <th className="p-4 whitespace-nowrap">Email</th>
                    <th className="p-4 whitespace-nowrap">Requested Service</th>
                    <th className="p-4 whitespace-nowrap">Newsletter</th>
                    <th className="p-4 whitespace-nowrap">Date</th>
                    <th className="p-4 whitespace-nowrap">Status</th>
                    <th className="p-4 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredContacts.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50 font-medium">
                      <td className="p-4">
                        <div className="font-bold text-slate-950 text-sm">
                          {c.firstName} {c.lastName}
                        </div>
                        {c.phone && (
                          <div className="text-indigo-700 text-[11px] font-bold mt-0.5 flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            <span>{c.phone}</span>
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-slate-800 font-semibold">
                        {c.email}
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 bg-slate-100 border border-slate-300 font-bold uppercase text-[10px]">
                          {c.service}
                        </span>
                      </td>
                      <td className="p-4">
                        {c.newsletter ? (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold text-[10px] uppercase">
                            Yes
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[10px]">No</span>
                        )}
                      </td>
                      <td className="p-4 text-slate-600">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${
                            c.status === "New"
                              ? "bg-amber-100 text-amber-800 border border-amber-300"
                              : c.status === "Contacted"
                                ? "bg-blue-100 text-blue-800 border border-blue-300"
                                : "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => setSelectedContact(c)}
                          className="px-3 py-1 bg-slate-950 text-white hover:bg-slate-800 text-[10px] font-bold uppercase transition-all inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View Message</span>
                        </button>

                        <select
                          value={c.status}
                          onChange={(e) =>
                            handleUpdateContactStatus(c._id, e.target.value)
                          }
                          className="bg-slate-50 border border-slate-300 text-slate-950 text-[11px] font-bold p-1 focus:outline-none cursor-pointer"
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Mark Contacted</option>
                          <option value="Resolved">Mark Resolved</option>
                        </select>

                        <button
                          onClick={() => handleDeleteContact(c._id)}
                          className="p-1 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredContacts.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-8 text-center text-slate-500 uppercase font-bold"
                      >
                        No client inquiries found matching your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        
  );
}
