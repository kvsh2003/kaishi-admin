"use client";

import React from "react";
import { UserPlus, Trash2, Pencil, ChevronRight } from "lucide-react";

interface AdminsSectionProps {
  admins: any[];
  user: any;
  openAddAdminModal?: () => void;
  onEditAdmin?: (admin: any) => void;
  handleDeleteAdmin?: (id: string) => void;
}

export default function AdminsSection({
  admins = [],
  user,
  openAddAdminModal,
  onEditAdmin,
  handleDeleteAdmin,
}: AdminsSectionProps) {
  return (
    <div className="space-y-5">
      {/* Sub-header tabs bar */}
      <div className="flex items-center justify-between border-b border-zinc-200/80">
        <div className="flex items-center gap-6">
          <span className="border-b-2 border-zinc-900 pb-2.5 text-xs font-semibold text-zinc-900">
            Summary
          </span>
          <span className="pb-2.5 text-xs font-medium text-zinc-400">
            Access Roles
          </span>
        </div>
        <div className="pb-2">
          <button
            onClick={() => openAddAdminModal && openAddAdminModal()}
            className="bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-4 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add New Admin</span>
          </button>
        </div>
      </div>

      {/* Group Title */}
      <div className="flex items-center justify-between pt-1">
        <h2 className="text-sm font-semibold text-zinc-900">
          Authorized Administrators <span className="text-zinc-400 font-normal ml-1">{admins.length}</span>
        </h2>
      </div>

      {/* Schedule-style Rows */}
      <div className="space-y-2.5">
        {admins.map((adm) => {
          const initials = adm.name
            ? adm.name
                .trim()
                .split(/\s+/)
                .map((n: string) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()
            : "AD";

          return (
            <div
              key={adm._id}
              className="bg-white border border-zinc-200/90 rounded-lg hover:border-zinc-300 transition-all grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/70"
            >
              {/* Col 1: Identity */}
              <div className="sm:col-span-4 p-3.5 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-md bg-[#f4f4f2] border border-zinc-200/80 flex items-center justify-center font-semibold text-xs text-zinc-800 shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-zinc-900 truncate">
                    {adm.name}
                  </div>
                  <div className="text-[11px] text-zinc-400">Administrator</div>
                </div>
              </div>

              {/* Col 2: Email */}
              <div className="sm:col-span-4 p-3.5 flex flex-col justify-center">
                <div className="text-[13px] font-medium text-zinc-900 truncate">
                  {adm.email}
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">Email Address</div>
              </div>

              {/* Col 3: Created Date */}
              <div className="sm:col-span-2 p-3.5 flex flex-col justify-center">
                <div className="text-[13px] font-medium text-zinc-900">
                  {adm.createdAt ? new Date(adm.createdAt).toLocaleDateString() : "Active"}
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">Created Date</div>
              </div>

              {/* Col 4: Role Badge & Actions */}
              <div className="sm:col-span-2 p-3.5 flex flex-col justify-between gap-2.5 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60 whitespace-nowrap shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>{adm.role}</span>
                  </span>
                  <span className="w-6 h-6 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400 shrink-0">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    onClick={() => onEditAdmin && onEditAdmin(adm)}
                    title="Edit Admin User"
                    className="px-3 py-1 bg-[#111111] hover:bg-zinc-800 text-white text-[11px] font-medium rounded-full transition-all cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <Pencil className="w-3 h-3 shrink-0" />
                    <span>Edit</span>
                  </button>
                  {adm.email !== user?.email ? (
                    <button
                      onClick={() => handleDeleteAdmin && handleDeleteAdmin(adm._id)}
                      title="Delete Admin User"
                      className="w-6 h-6 flex items-center justify-center text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-all cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="w-6 h-6 shrink-0" aria-hidden="true" />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
