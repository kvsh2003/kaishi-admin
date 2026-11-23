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

  const plainText = typeof window !== "undefined"
    ? new DOMParser().parseFromString(htmlContent, "text/html").body.textContent || ""
    : htmlContent.replace(/<[^>]+>/g, "");
  const wordCount = plainText.trim() ? plainText.trim().split(/\s+/).length : 0;
  const charCount = plainText.length;

  return (
    <div className="border border-zinc-200 bg-white text-zinc-900 font-sans rounded-xl overflow-hidden">
      {/* Top Toolbar & Mode Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 bg-[#f8f8f7] border-b border-zinc-200/80 text-zinc-700 text-xs">
        {/* Formatting Buttons */}
        <div className="flex flex-wrap items-center gap-0.5">
          <button
            type="button"
            onClick={() => handleCommand("bold")}
            className="p-1.5 hover:bg-zinc-200/70 rounded-md cursor-pointer transition-colors"
            title="Bold (Ctrl+B)"
          >
            <Bold className="w-3.5 h-3.5 text-zinc-800" />
          </button>

          <button
            type="button"
            onClick={() => handleCommand("italic")}
            className="p-1.5 hover:bg-zinc-200/70 rounded-md cursor-pointer transition-colors"
            title="Italic (Ctrl+I)"
          >
            <Italic className="w-3.5 h-3.5 text-zinc-800" />
          </button>

          <button
            type="button"
            onClick={() => handleCommand("underline")}
            className="p-1.5 hover:bg-zinc-200/70 rounded-md cursor-pointer transition-colors"
            title="Underline (Ctrl+U)"
          >
            <Underline className="w-3.5 h-3.5 text-zinc-800" />
          </button>

          <div className="w-px h-4 bg-zinc-200 mx-1" />

          <button
            type="button"
            onClick={() => handleCommand("insertUnorderedList")}
            className="p-1.5 hover:bg-zinc-200/70 rounded-md cursor-pointer transition-colors"
            title="Bullet List"
          >
            <List className="w-3.5 h-3.5 text-zinc-800" />
          </button>

          <button
            type="button"
            onClick={() => handleCommand("insertOrderedList")}
            className="p-1.5 hover:bg-zinc-200/70 rounded-md cursor-pointer transition-colors"
            title="Numbered List"
          >
            <ListOrdered className="w-3.5 h-3.5 text-zinc-800" />
          </button>

          <div className="w-px h-4 bg-zinc-200 mx-1" />

          <button
            type="button"
            onClick={() => handleCommand("formatBlock", "<h3>")}
            className="p-1.5 hover:bg-zinc-200/70 rounded-md cursor-pointer transition-colors"
            title="Section Heading"
          >
            <Heading className="w-3.5 h-3.5 text-zinc-800" />
          </button>

          <button
            type="button"
            onClick={() => handleCommand("formatBlock", "<blockquote>")}
            className="p-1.5 hover:bg-zinc-200/70 rounded-md cursor-pointer transition-colors"
            title="Quote Block"
          >
            <Quote className="w-3.5 h-3.5 text-zinc-800" />
          </button>

          <button
            type="button"
            onClick={() => handleCommand("insertParagraph")}
            className="px-2 py-1 hover:bg-zinc-200/70 rounded-md cursor-pointer text-[11px] font-medium text-zinc-700"
            title="New Paragraph"
          >
            Paragraph
          </button>

          <div className="w-px h-4 bg-zinc-200 mx-1" />

          <button
            type="button"
            onClick={() => handleCommand("undo")}
            className="p-1.5 hover:bg-zinc-200/70 rounded-md cursor-pointer transition-colors"
            title="Undo"
          >
            <Undo className="w-3.5 h-3.5 text-zinc-600" />
          </button>

          <button
            type="button"
            onClick={() => handleCommand("redo")}
            className="p-1.5 hover:bg-zinc-200/70 rounded-md cursor-pointer transition-colors"
            title="Redo"
          >
            <Redo className="w-3.5 h-3.5 text-zinc-600" />
          </button>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 bg-zinc-200/60 p-0.5 rounded-lg border border-zinc-200/80">
          <button
            type="button"
            onClick={() => setViewMode("edit")}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-md flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === "edit"
                ? "bg-white text-zinc-900 shadow-2xs"
                : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            <Edit3 className="w-3 h-3" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("split")}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-md flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === "split"
                ? "bg-white text-zinc-900 shadow-2xs"
                : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            <Columns className="w-3 h-3" />
            <span>Split</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("preview")}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-md flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === "preview"
                ? "bg-white text-zinc-900 shadow-2xs"
                : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Editor & Preview Area */}
      <div className={`grid ${viewMode === "split" ? "grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-zinc-200" : "grid-cols-1"}`}>
        {(viewMode === "edit" || viewMode === "split") && (
          <div className="relative flex flex-col bg-white">
            <div className="bg-[#f8f8f7] border-b border-zinc-200/70 px-3 py-1.5 text-[11px] font-medium text-zinc-400 flex items-center justify-between">
              <span>Editor Input</span>
              <span className="text-[10px]">Rich Text</span>
            </div>
            <div
              ref={editorRef}
              contentEditable
              onInput={syncChanges}
              onKeyUp={syncChanges}
              onBlur={syncChanges}
              onPaste={() => setTimeout(syncChanges, 50)}
              className="min-h-[200px] max-h-[340px] overflow-y-auto p-4 text-xs sm:text-sm text-zinc-900 leading-relaxed outline-none focus:bg-zinc-50/30 font-sans prose max-w-none [&_ul]:list-disc [&_ul]:ml-5 [&_ol]:list-decimal [&_ol]:ml-5 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1 [&_blockquote]:border-l-2 [&_blockquote]:border-zinc-300 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-zinc-600"
            />
            {!htmlContent && (
              <div className="pointer-events-none absolute top-11 left-4 text-zinc-400 text-xs italic font-sans">
                {placeholder}
              </div>
            )}
          </div>
        )}

        {(viewMode === "preview" || viewMode === "split") && (
          <div className="bg-[#fcfcfb] flex flex-col">
            <div className="bg-[#f8f8f7] border-b border-zinc-200/70 px-3 py-1.5 text-[11px] font-medium text-zinc-500 flex items-center justify-between">
              <span className="flex items-center gap-1 text-emerald-700">
                <Eye className="w-3 h-3" /> Live Preview
              </span>
              <span className="text-[10px] text-zinc-400">Rendered</span>
            </div>
            <div className="min-h-[200px] max-h-[340px] overflow-y-auto p-4 text-xs sm:text-sm text-zinc-900 leading-relaxed bg-white font-sans">
              {htmlContent ? (
                <div
                  className="prose max-w-none text-zinc-800 text-xs sm:text-sm leading-relaxed font-sans space-y-2 [&_ul]:list-disc [&_ul]:ml-5 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:ml-5 [&_ol]:space-y-1 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-zinc-900 [&_h3]:mt-3 [&_h3]:mb-1 [&_blockquote]:border-l-2 [&_blockquote]:border-emerald-500 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-zinc-600"
                  dangerouslySetInnerHTML={{ __html: htmlContent }}
                />
              ) : (
                <div className="text-zinc-400 text-xs italic text-center py-10">
                  Live preview will render here as you type...
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Footer Statistics Bar */}
      <div className="bg-[#f8f8f7] border-t border-zinc-200/80 px-3 py-1.5 flex items-center justify-between text-[11px] text-zinc-500">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="text-zinc-600 font-medium">Live Sync</span>
        </div>
        <div className="flex items-center gap-3">
          <span>Words: <strong className="text-zinc-900 font-semibold">{wordCount}</strong></span>
          <span>Chars: <strong className="text-zinc-900 font-semibold">{charCount}</strong></span>
        </div>
      </div>
    </div>
  );
}
