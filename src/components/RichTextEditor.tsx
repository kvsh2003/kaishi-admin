"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Heading,
  Quote,
  Undo,
  Redo,
  Eye,
  Edit3,
  Columns,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Write detailed job description here...",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<"edit" | "preview" | "split">("split");
  const [htmlContent, setHtmlContent] = useState(value || "");

  // Sync value from props into editorRef on initial mount or when value changes externally
  useEffect(() => {
    setHtmlContent(value || "");
    if (editorRef.current && document.activeElement !== editorRef.current) {
      if (editorRef.current.innerHTML !== (value || "")) {
        editorRef.current.innerHTML = value || "";
      }
    }
  }, [value]);

  const syncChanges = () => {
    if (!editorRef.current) return;
    const content = editorRef.current.innerHTML;
    setHtmlContent(content);
    onChange(content);
  };

  const handleCommand = (command: string, valueArgument: string | undefined = undefined) => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    document.execCommand(command, false, valueArgument);
    syncChanges();
  };

  // Calculate statistics
  const plainText = typeof window !== "undefined"
    ? new DOMParser().parseFromString(htmlContent, "text/html").body.textContent || ""
    : htmlContent.replace(/<[^>]+>/g, "");
  const wordCount = plainText.trim() ? plainText.trim().split(/\s+/).length : 0;
  const charCount = plainText.length;

  return (
    <div className="border border-slate-300 bg-white shadow-xs text-slate-950 font-sans rounded-none overflow-hidden">
      {/* Top Toolbar & Mode Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 bg-slate-100 border-b border-slate-300 text-slate-800 text-xs">
        {/* Formatting Buttons */}
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => handleCommand("bold")}
            className="p-1.5 hover:bg-slate-200 rounded-none cursor-pointer border border-transparent hover:border-slate-300 transition-colors"
            title="Bold (Ctrl+B)"
          >
            <Bold className="w-4 h-4 text-slate-950" />
          </button>

          <button
            type="button"
            onClick={() => handleCommand("italic")}
            className="p-1.5 hover:bg-slate-200 rounded-none cursor-pointer border border-transparent hover:border-slate-300 transition-colors"
            title="Italic (Ctrl+I)"
          >
            <Italic className="w-4 h-4 text-slate-950" />
          </button>

          <button
            type="button"
            onClick={() => handleCommand("underline")}
            className="p-1.5 hover:bg-slate-200 rounded-none cursor-pointer border border-transparent hover:border-slate-300 transition-colors"
            title="Underline (Ctrl+U)"
          >
            <Underline className="w-4 h-4 text-slate-950" />
          </button>

          <div className="w-px h-5 bg-slate-300 mx-1" />

          <button
            type="button"
            onClick={() => handleCommand("insertUnorderedList")}
            className="p-1.5 hover:bg-slate-200 rounded-none cursor-pointer border border-transparent hover:border-slate-300 transition-colors"
            title="Bullet List"
          >
            <List className="w-4 h-4 text-slate-950" />
          </button>

          <button
            type="button"
            onClick={() => handleCommand("insertOrderedList")}
            className="p-1.5 hover:bg-slate-200 rounded-none cursor-pointer border border-transparent hover:border-slate-300 transition-colors"
            title="Numbered List"
          >
            <ListOrdered className="w-4 h-4 text-slate-950" />
          </button>

          <div className="w-px h-5 bg-slate-300 mx-1" />

          <button
            type="button"
            onClick={() => handleCommand("formatBlock", "<h3>")}
            className="p-1.5 hover:bg-slate-200 rounded-none cursor-pointer border border-transparent hover:border-slate-300 transition-colors"
            title="Section Heading"
          >
            <Heading className="w-4 h-4 text-slate-950" />
          </button>

          <button
            type="button"
            onClick={() => handleCommand("formatBlock", "<blockquote>")}
            className="p-1.5 hover:bg-slate-200 rounded-none cursor-pointer border border-transparent hover:border-slate-300 transition-colors"
            title="Quote Block"
          >
            <Quote className="w-4 h-4 text-slate-950" />
          </button>

          <button
            type="button"
            onClick={() => handleCommand("insertParagraph")}
            className="p-1.5 hover:bg-slate-200 rounded-none cursor-pointer border border-transparent hover:border-slate-300 text-[10px] uppercase font-black tracking-wider text-slate-900"
            title="New Paragraph"
          >
            Paragraph
          </button>

          <div className="w-px h-5 bg-slate-300 mx-1" />

          <button
            type="button"
            onClick={() => handleCommand("undo")}
            className="p-1.5 hover:bg-slate-200 rounded-none cursor-pointer border border-transparent hover:border-slate-300 transition-colors"
            title="Undo"
          >
            <Undo className="w-4 h-4 text-slate-700" />
          </button>

          <button
            type="button"
            onClick={() => handleCommand("redo")}
            className="p-1.5 hover:bg-slate-200 rounded-none cursor-pointer border border-transparent hover:border-slate-300 transition-colors"
            title="Redo"
          >
            <Redo className="w-4 h-4 text-slate-700" />
          </button>
        </div>

        {/* View Mode Switcher (Edit / Live Preview / Split) */}
        <div className="flex items-center gap-1 bg-slate-200/90 p-1 rounded-none border border-slate-300">
          <button
            type="button"
            onClick={() => setViewMode("edit")}
            className={`px-2.5 py-1 text-[10px] font-extrabold uppercase flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === "edit"
                ? "bg-slate-950 text-white shadow-xs"
                : "text-slate-700 hover:text-slate-950 hover:bg-slate-300/60"
            }`}
          >
            <Edit3 className="w-3 h-3" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("split")}
            className={`px-2.5 py-1 text-[10px] font-extrabold uppercase flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === "split"
                ? "bg-slate-950 text-white shadow-xs"
                : "text-slate-700 hover:text-slate-950 hover:bg-slate-300/60"
            }`}
          >
            <Columns className="w-3 h-3" />
            <span>Split View</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("preview")}
            className={`px-2.5 py-1 text-[10px] font-extrabold uppercase flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === "preview"
                ? "bg-slate-950 text-white shadow-xs"
                : "text-slate-700 hover:text-slate-950 hover:bg-slate-300/60"
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>Live Preview</span>
          </button>
        </div>
      </div>

      {/* Editor & Preview Area */}
      <div className={`grid ${viewMode === "split" ? "grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-300" : "grid-cols-1"}`}>
        {/* Content Editable Input Area */}
        {(viewMode === "edit" || viewMode === "split") && (
          <div className="relative flex flex-col bg-white">
            <div className="bg-slate-50 border-b border-slate-200 px-3 py-1 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span>Editor Input</span>
              <span className="text-[9px] text-slate-400 font-mono">HTML / Rich Text</span>
            </div>
            <div
              ref={editorRef}
              contentEditable
              onInput={syncChanges}
              onKeyUp={syncChanges}
              onBlur={syncChanges}
              onPaste={() => setTimeout(syncChanges, 50)}
              className="min-h-[220px] max-h-[360px] overflow-y-auto p-4 text-sm text-slate-900 leading-relaxed outline-none focus:bg-slate-50/50 font-sans prose max-w-none [&_ul]:list-disc [&_ul]:ml-5 [&_ol]:list-decimal [&_ol]:ml-5 [&_h3]:text-base [&_h3]:font-black [&_h3]:mt-3 [&_h3]:mb-1 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-400 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-slate-600"
            />
            {!htmlContent && (
              <div className="pointer-events-none absolute top-10 left-4 text-slate-400 text-sm italic font-sans">
                {placeholder}
              </div>
            )}
          </div>
        )}

        {/* Real-time Live Preview Pane */}
        {(viewMode === "preview" || viewMode === "split") && (
          <div className="bg-slate-50/60 flex flex-col">
            <div className="bg-slate-200/80 border-b border-slate-300 px-3 py-1 text-[10px] font-extrabold text-slate-700 uppercase tracking-wider flex items-center justify-between">
              <span className="flex items-center gap-1 text-emerald-700">
                <Eye className="w-3 h-3" /> Real-time Live Candidate Preview
              </span>
              <span className="text-[9px] text-slate-500 font-mono">Rendered Output</span>
            </div>
            <div className="min-h-[220px] max-h-[360px] overflow-y-auto p-4 text-sm text-slate-900 leading-relaxed bg-white/80 font-sans">
              {htmlContent ? (
                <div
                  className="prose max-w-none text-slate-900 text-sm leading-relaxed font-sans space-y-2 [&_ul]:list-disc [&_ul]:ml-5 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:ml-5 [&_ol]:space-y-1 [&_h3]:text-base [&_h3]:font-black [&_h3]:text-slate-950 [&_h3]:mt-3 [&_h3]:mb-1 [&_blockquote]:border-l-4 [&_blockquote]:border-emerald-500 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-slate-700 [&_blockquote]:bg-slate-50 [&_blockquote]:py-1"
                  dangerouslySetInnerHTML={{ __html: htmlContent }}
                />
              ) : (
                <div className="text-slate-400 text-xs italic text-center py-10">
                  Live preview will render here as you type...
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Footer Statistics Bar */}
      <div className="bg-slate-100 border-t border-slate-300 px-3 py-1.5 flex items-center justify-between text-[11px] font-bold text-slate-600 font-mono">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-slate-800 uppercase tracking-wider text-[10px]">Real-time Live Sync Active</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Words: <strong className="text-slate-950">{wordCount}</strong></span>
          <span>Chars: <strong className="text-slate-950">{charCount}</strong></span>
        </div>
      </div>
    </div>
  );
}
