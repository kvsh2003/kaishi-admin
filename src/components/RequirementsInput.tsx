"use client";

import React from "react";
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
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="block font-medium text-zinc-700 text-xs">
          Requirements List
        </label>
        <button
          type="button"
          onClick={handleAddLine}
          className="inline-flex items-center gap-1 bg-[#111111] hover:bg-zinc-800 text-white text-[11px] font-medium px-3 py-1 rounded-full transition-all cursor-pointer shadow-2xs"
        >
          <Plus className="w-3 h-3" />
          <span>Add Line</span>
        </button>
      </div>

      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
        {requirements.map((req, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <span className="text-[11px] font-medium text-zinc-400 w-5 text-right">
              {idx + 1}.
            </span>
            <input
              type="text"
              value={req}
              onChange={(e) => handleChangeText(idx, e.target.value)}
              placeholder={`Requirement line ${idx + 1}`}
              className="flex-1 px-3 py-2 border border-zinc-200 rounded-lg bg-[#f8f8f7] focus:bg-white focus:border-zinc-900 text-xs text-zinc-900 outline-none font-normal transition-colors"
            />
            {requirements.length > 1 && (
              <button
                type="button"
                onClick={() => handleRemoveLine(idx)}
                className="p-1.5 text-zinc-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
                title="Remove line"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
