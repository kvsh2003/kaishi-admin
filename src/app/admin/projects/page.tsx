"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Image as ImageIcon,
  ExternalLink,
  Calendar,
  Tag,
  Loader2,
  X,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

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
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 sm:p-10">
      {/* Toast Notification */}
      {toast.show && (
        <div
          className={`fixed top-6 right-6 z-50 flex items-center space-x-3 px-5 py-3.5 rounded-xl shadow-2xl border transition-all duration-300 transform translate-y-0 ${
            toast.type === "success"
              ? "bg-slate-800 border-emerald-500/30 text-emerald-400"
              : "bg-slate-800 border-rose-500/30 text-rose-400"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <div>
            <div className="font-semibold text-sm text-slate-100">{toast.title}</div>
            <div className="text-xs opacity-90">{toast.message}</div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Project Portfolio</h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage your showcase projects with Cloudinary dynamic image hosting
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-4 py-2.5 rounded-xl shadow-lg shadow-blue-500/20 transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Project</span>
        </button>
      </div>

      {/* Projects List / Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
          <p className="text-slate-400 text-sm">Loading projects...</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-12 text-center max-w-lg mx-auto">
          <ImageIcon className="w-12 h-12 text-slate-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-1">No Projects Found</h3>
          <p className="text-slate-400 text-sm mb-6">
            Get started by adding your first showcase project.
          </p>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded-xl text-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create Project</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            const id = project.id || project._id || "";
            return (
              <div
                key={id}
                className="bg-slate-800/50 border border-slate-700/60 rounded-2xl overflow-hidden shadow-lg hover:border-slate-600 transition-all duration-300 flex flex-col"
              >
                {/* Image Container */}
                <div className="relative h-48 w-full bg-slate-950 overflow-hidden group">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {project.tagLabel && (
                    <span
                      className={`absolute top-3 right-3 px-2.5 py-1 text-xs font-semibold rounded-full border shadow-sm ${
                        project.tagColor || "bg-purple-50 text-purple-600 border-purple-100"
                      }`}
                    >
                      {project.tagLabel}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="text-lg font-bold text-white truncate">{project.title}</h3>
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-slate-400 hover:text-blue-400 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                    <p className="text-xs font-medium text-blue-400 mb-3">{project.subtitle}</p>

                    <p className="text-slate-300 text-xs line-clamp-2 mb-4 leading-relaxed">
                      {project.description || "No description provided."}
                    </p>

                    {/* Categories */}
                    {project.categories && project.categories.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {project.categories.map((cat, idx) => (
                          <span
                            key={idx}
                            className="bg-slate-700/60 text-slate-300 text-[10px] px-2 py-0.5 rounded-md border border-slate-600/40"
                          >
                            {cat}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer Meta & Actions */}
                  <div className="pt-3 border-t border-slate-700/50 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {project.date}
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => openEditModal(project)}
                        className="p-1.5 text-slate-400 hover:text-white bg-slate-700/40 hover:bg-slate-700 rounded-lg transition-colors"
                        title="Edit Project"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(id, project.title)}
                        className="p-1.5 text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg transition-colors"
                        title="Delete Project"
                      >
                        <Trash2 className="w-4 h-4" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
              <h2 className="text-lg font-semibold text-white">
                {editingId ? "Edit Project" : "Add New Project"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Remedy"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Subtitle <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Clothing Brand"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Categories (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="Web Development, E-Commerce"
                    value={categoriesInput}
                    onChange={(e) => setCategoriesInput(e.target.value)}
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Tag Label</label>
                  <input
                    type="text"
                    placeholder="e.g. Retail"
                    value={tagLabel}
                    onChange={(e) => setTagLabel(e.target.value)}
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Tag Color (Tailwind classes)
                  </label>
                  <input
                    type="text"
                    placeholder="text-purple-600 bg-purple-50 border border-purple-100"
                    value={tagColor}
                    onChange={(e) => setTagColor(e.target.value)}
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Project Link</label>
                <input
                  type="url"
                  placeholder="https://example.com"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
                <textarea
                  rows={3}
                  placeholder="A stylish and responsive e-commerce platform..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors resize-none"
                />
              </div>

              {/* Image Input & Preview */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Project Image {!editingId && <span className="text-rose-500">*</span>}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer bg-slate-800/80 rounded-xl border border-slate-700"
                />

                {imagePreview && (
                  <div className="mt-3 relative w-full h-36 rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center space-x-2 px-5 py-2 text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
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
