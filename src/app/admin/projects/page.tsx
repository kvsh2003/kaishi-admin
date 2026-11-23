"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Image as ImageIcon,
  ExternalLink,
  Calendar,
  Loader2,
  X,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeProvider";

export interface ProjectData {
  id?: string;
  _id?: string;
  title: string;
  subtitle: string;
  categories: string[];
  tagLabel: string;
  tagColor: string;
  image: string;
  imagePublicId?: string;
  description: string;
  link: string;
  date: string;
}

export default function ProjectsAdminPage() {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [categoriesInput, setCategoriesInput] = useState("");
  const [tagLabel, setTagLabel] = useState("");
  const [tagColor, setTagColor] = useState("text-purple-600 bg-purple-50 border border-purple-100");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  // File & Preview State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  // Toast Notification State
  const [toast, setToast] = useState<{
    show: boolean;
    title: string;
    message: string;
    type: "success" | "error";
  }>({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  const showToast = (title: string, message: string, type: "success" | "error" = "success") => {
    setToast({ show: true, title, message, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 4000);
  };

  // Fetch Projects
  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/projects");
      if (!res.ok) throw new Error("Failed to fetch projects");
      const data = await res.json();
      setProjects(data);
    } catch (err: any) {
      showToast("Error", err.message || "Could not load projects", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setTitle("");
    setSubtitle("");
    setCategoriesInput("");
    setTagLabel("");
    setTagColor("text-purple-600 bg-purple-50 border border-purple-100");
    setDescription("");
    setLink("");
    setDate(new Date().toISOString().split("T")[0]);
    setSelectedFile(null);
    setImagePreview("");
    setShowModal(true);
  };

  const openEditModal = (project: ProjectData) => {
    const projId = project.id || project._id || null;
    setEditingId(projId);
    setTitle(project.title || "");
    setSubtitle(project.subtitle || "");
    setCategoriesInput(Array.isArray(project.categories) ? project.categories.join(", ") : "");
    setTagLabel(project.tagLabel || "");
    setTagColor(project.tagColor || "text-purple-600 bg-purple-50 border border-purple-100");
    setDescription(project.description || "");
    setLink(project.link || "");
    setDate(project.date || new Date().toISOString().split("T")[0]);
    setSelectedFile(null);
    setImagePreview(project.image || "");
    setShowModal(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !subtitle.trim() || !date) {
      showToast("Validation Error", "Title, subtitle, and date are required.", "error");
      return;
    }

    if (!editingId && !selectedFile) {
      showToast("Validation Error", "Please select an image file to upload.", "error");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("subtitle", subtitle);

      const categoriesArray = categoriesInput
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);
      formData.append("categories", JSON.stringify(categoriesArray));

      formData.append("tagLabel", tagLabel);
      formData.append("tagColor", tagColor);
      formData.append("description", description);
      formData.append("link", link);
      formData.append("date", date);

      if (selectedFile) {
        formData.append("image", selectedFile);
      }

      const url = editingId ? `/api/projects/${editingId}` : "/api/projects";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        body: formData,
      });

      const responseData = await res.json();

      if (!res.ok) {
        throw new Error(responseData.error || "Operation failed");
      }

      showToast(
        "Success",
        editingId ? "Project updated successfully!" : "Project created successfully!"
      );

      setShowModal(false);
      fetchProjects();
    } catch (err: any) {
      showToast("Submission Error", err.message || "Failed to save project", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, projectTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${projectTitle}"?`)) return;

    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete project");
      }

      showToast("Deleted", "Project has been removed successfully.");
      fetchProjects();
    } catch (err: any) {
      showToast("Delete Error", err.message || "Failed to delete project", "error");
    }
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 p-6 sm:p-10">
      {/* Toast Notification */}
      {toast.show && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center space-x-3 px-4 py-3 rounded-xl shadow-lg border bg-white transition-all duration-300 ${
            toast.type === "success"
              ? "border-emerald-200 text-emerald-700"
              : "border-rose-200 text-rose-700"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <div>
            <div className="font-semibold text-xs text-zinc-900">{toast.title}</div>
            <div className="text-xs text-zinc-500">{toast.message}</div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 pb-4 border-b border-zinc-200/80">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
            Project Portfolio <span className="text-zinc-400 font-normal ml-1">{projects.length}</span>
          </h1>
          <p className="text-zinc-500 text-xs mt-0.5">
            Manage your showcase projects with Cloudinary dynamic image hosting
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <ThemeToggle variant="pill" />
          <button
            onClick={openCreateModal}
            className="flex items-center space-x-1.5 bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs px-4 py-2 rounded-full shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add New Project</span>
          </button>
        </div>
      </div>

      {/* Projects List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-6 h-6 text-zinc-600 animate-spin mb-2" />
          <p className="text-zinc-400 text-xs">Loading projects...</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-[#f8f8f7] border border-zinc-200/80 rounded-xl p-12 text-center max-w-lg mx-auto">
          <ImageIcon className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-zinc-900 mb-1">No Projects Found</h3>
          <p className="text-zinc-500 text-xs mb-5">
            Get started by adding your first showcase project.
          </p>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center space-x-1.5 bg-[#111111] hover:bg-zinc-800 text-white font-medium px-4 py-2 rounded-full text-xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Project</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((project) => {
            const id = project.id || project._id || "";
            return (
              <div
                key={id}
                className="bg-white border border-zinc-200/90 rounded-lg hover:border-zinc-300 transition-all grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-200/70 overflow-hidden"
              >
                {/* Image & Primary Title */}
                <div className="md:col-span-4 p-3.5 flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-md bg-[#f4f4f2] border border-zinc-200/80 overflow-hidden shrink-0">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-[13px] font-semibold text-zinc-900 truncate">{project.title}</h3>
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-zinc-400 hover:text-zinc-900 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-400 truncate">{project.subtitle}</p>
                    <div className="mt-1.5 text-[11px] font-medium text-zinc-700">
                      {project.date}
                    </div>
                  </div>
                </div>

                {/* Categories & Description */}
                <div className="md:col-span-5 p-3.5 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-[12px] text-zinc-800 line-clamp-2">
                      {project.description || "No description provided."}
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">Description</div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {project.categories?.map((cat, idx) => (
                      <span
                        key={idx}
                        className="bg-[#f4f4f2] text-zinc-700 text-[10px] font-medium px-2 py-0.5 rounded border border-zinc-200/80"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Status Tag & Actions */}
                <div className="md:col-span-3 p-3.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[12px] font-medium text-zinc-900">
                        {project.tagLabel || "Published"}
                      </div>
                      <div className="text-[11px] text-zinc-400">Category Tag</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>Approved</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openEditModal(project)}
                        className="px-3 py-1 bg-[#111111] hover:bg-zinc-800 text-white text-[11px] font-medium rounded-full transition-colors cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(id, project.title)}
                        className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors cursor-pointer"
                        title="Delete Project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[1px] overflow-y-auto">
          <div className="bg-white border border-zinc-200 rounded-2xl w-full max-w-2xl overflow-hidden shadow-xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200/80 bg-[#f8f8f7]">
              <h2 className="text-sm font-semibold text-zinc-900">
                {editingId ? "Edit Project" : "Add New Project"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-zinc-400 hover:text-zinc-900 p-1 rounded-lg hover:bg-zinc-200/60 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Remedy"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:bg-white focus:outline-none focus:border-zinc-900 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Subtitle <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Clothing Brand"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:bg-white focus:outline-none focus:border-zinc-900 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Categories (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="Web Development, E-Commerce"
                    value={categoriesInput}
                    onChange={(e) => setCategoriesInput(e.target.value)}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:bg-white focus:outline-none focus:border-zinc-900 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:bg-white focus:outline-none focus:border-zinc-900 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Tag Label</label>
                  <input
                    type="text"
                    placeholder="e.g. Retail"
                    value={tagLabel}
                    onChange={(e) => setTagLabel(e.target.value)}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:bg-white focus:outline-none focus:border-zinc-900 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Tag Color (Tailwind classes)
                  </label>
                  <input
                    type="text"
                    placeholder="text-purple-600 bg-purple-50 border border-purple-100"
                    value={tagColor}
                    onChange={(e) => setTagColor(e.target.value)}
                    className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:bg-white focus:outline-none focus:border-zinc-900 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Project Link</label>
                <input
                  type="url"
                  placeholder="https://example.com"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:bg-white focus:outline-none focus:border-zinc-900 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  placeholder="A stylish and responsive e-commerce platform..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#f8f8f7] border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:bg-white focus:outline-none focus:border-zinc-900 transition-colors resize-none"
                />
              </div>

              {/* Image Input & Preview */}
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Project Image {!editingId && <span className="text-rose-500">*</span>}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full text-xs text-zinc-600 file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-medium file:bg-[#111111] file:text-white hover:file:bg-zinc-800 cursor-pointer bg-[#f8f8f7] rounded-lg border border-zinc-200 p-1.5"
                />

                {imagePreview && (
                  <div className="mt-3 relative w-full h-36 rounded-lg overflow-hidden border border-zinc-200 bg-[#f4f4f2]">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end space-x-2.5 pt-4 border-t border-zinc-200/80">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-900 rounded-full border border-zinc-200 hover:bg-zinc-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center space-x-1.5 px-5 py-2 text-xs font-medium bg-[#111111] hover:bg-zinc-800 text-white rounded-full shadow-2xs transition-all disabled:opacity-50 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{submitting ? "Saving..." : editingId ? "Update Project" : "Create Project"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
