"use client";

import React from "react";
import { UserPlus, ShieldCheck, Trash2, Pencil } from "lucide-react";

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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black uppercase text-slate-950">
            User & Admin Roles Page
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Manage administrative users, access privileges, and user accounts.
          </p>
        </div>
        <button
          onClick={() => openAddAdminModal && openAddAdminModal()}
          className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 flex items-center gap-2 cursor-pointer shadow-md transition-all self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4 text-emerald-400" />
          <span>Add New Admin</span>
        </button>
      </div>

      <div className="bg-white border border-slate-300 shadow-sm overflow-x-auto w-full">
        <table className="w-full min-w-[650px] text-left text-xs text-slate-900 border-collapse">
          <thead className="bg-slate-950 text-white uppercase text-[10px] tracking-widest">
            <tr>
              <th className="p-4 whitespace-nowrap">Name</th>
              <th className="p-4 whitespace-nowrap">Email</th>
              <th className="p-4 whitespace-nowrap">Role</th>
              <th className="p-4 whitespace-nowrap">Created Date</th>
              <th className="p-4 text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {admins.map((adm) => (
              <tr key={adm._id} className="hover:bg-slate-50 font-medium">
                <td className="p-4 font-bold text-slate-950 text-sm">
                  {adm.name}
                </td>
                <td className="p-4">{adm.email}</td>
                <td className="p-4">
                  <span className="px-3 py-1 bg-slate-100 border border-slate-300 font-extrabold uppercase text-[10px]">
                    {adm.role}
                  </span>
                </td>
                <td className="p-4">
                  {adm.createdAt ? new Date(adm.createdAt).toLocaleDateString() : "N/A"}
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEditAdmin && onEditAdmin(adm)}
                      title="Edit Admin User"
                      className="p-1.5 bg-slate-100 hover:bg-slate-950 hover:text-white text-slate-800 border border-slate-300 transition-all cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {adm.email !== user?.email && (
                      <button
                        onClick={() => handleDeleteAdmin && handleDeleteAdmin(adm._id)}
                        title="Delete Admin User"
                        className="p-1.5 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
