"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

interface RequirementsInputProps {
  requirements: string[];
  onChange: (reqs: string[]) => void;
}

export default function RequirementsInput({
  requirements,
  onChange,
}: RequirementsInputProps) {
  const handleAddLine = () => {
    onChange([...requirements, ""]);
  };

  const handleRemoveLine = (index: number) => {
    const updated = requirements.filter((_, i) => i !== index);
    onChange(updated.length === 0 ? [""] : updated);
  };

  const handleChangeText = (index: number, text: string) => {
    const updated = [...requirements];
    updated[index] = text;
    onChange(updated);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block font-bold uppercase text-slate-950 text-xs">
          Requirements List
        </label>
        <button
          type="button"
          onClick={handleAddLine}
          className="inline-flex items-center gap-1 bg-slate-950 hover:bg-slate-800 text-white text-[10px] font-bold uppercase px-2.5 py-1 transition-all cursor-pointer shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Line</span>
        </button>
      </div>

      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
        {requirements.map((req, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 w-5 text-right">
              {idx + 1}.
            </span>
            <input
              type="text"
              value={req}
              onChange={(e) => handleChangeText(idx, e.target.value)}
              placeholder={`Requirement line ${idx + 1}`}
              className="flex-1 p-2.5 border border-slate-300 bg-slate-50 focus:border-slate-950 text-xs text-slate-950 outline-none font-medium"
            />
            {requirements.length > 1 && (
              <button
                type="button"
                onClick={() => handleRemoveLine(idx)}
                className="p-2 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                title="Remove line"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
