
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Upload,
  Download,
  Eye,
  Trash2,
  Star,
  Plus,
  Search,
  RefreshCw,
  FileCheck2,
  AlertCircle,
  CheckCircle2,
  X,
  LoaderCircle,
  FolderOpen,
} from "lucide-react";

import { apiRequest } from "../services/api";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function ResumeManagementPage() {
  const fileInputRef = useRef(null);

  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [resumeTitle, setResumeTitle] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchResumes = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiRequest("/api/resumes");
      const data = await response.json();
      setResumes(data);
    } catch (err) {
      setError(err.message || "Unable to load your resumes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Your PDF must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);

    if (!resumeTitle.trim()) {
      setResumeTitle(file.name.replace(/\.pdf$/i, ""));
    }
  };

  const handleUpload = async (event) => {
    event.preventDefault();

    if (!selectedFile) {
      setError("Please select a PDF file.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    if (resumeTitle.trim()) {
      formData.append("title", resumeTitle.trim());
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      await apiRequest("/api/resumes/upload", {
        method: "POST",
        body: formData,
      });

      setSuccess("Your resume has been uploaded successfully.");
      setSelectedFile(null);
      setResumeTitle("");
      setShowUpload(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchResumes();
    } catch (err) {
      setError(err.message || "Resume upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSetDefault = async (id) => {
    setProcessingId(id);
    setError("");
    setSuccess("");

    try {
      await apiRequest(`/api/resumes/${id}/default`, {
        method: "PUT",
      });

      setSuccess("Default resume updated successfully.");
      await fetchResumes();
    } catch (err) {
      setError(err.message || "Unable to update default resume.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (resume) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${resume.title}"?`
    );

    if (!confirmed) return;

    setProcessingId(resume.id);
    setError("");
    setSuccess("");

    try {
      await apiRequest(`/api/resumes/${resume.id}`, {
        method: "DELETE",
      });

      setSuccess("Resume deleted successfully.");
      await fetchResumes();
    } catch (err) {
      setError(err.message || "Unable to delete resume.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleFileAction = async (id, action) => {
    setProcessingId(id);
    setError("");

    try {
      const response = await apiRequest(
        `/api/resumes/${id}/${action}`
      );

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      if (action === "preview") {
        window.open(objectUrl, "_blank", "noopener,noreferrer");
      } else {
        const resume = resumes.find((item) => item.id === id);
        const link = document.createElement("a");

        link.href = objectUrl;
        link.download = resume?.originalFilename || "resume.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
      }

      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    } catch (err) {
      setError(err.message || `Unable to ${action} resume.`);
    } finally {
      setProcessingId(null);
    }
  };

  const filteredResumes = resumes.filter((resume) => {
    const query = searchQuery.toLowerCase();

    return (
      resume.title?.toLowerCase().includes(query) ||
      resume.originalFilename?.toLowerCase().includes(query)
    );
  });

  const formatFileSize = (bytes) => {
    if (!bytes) return "0 KB";
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  const formatDate = (date) => {
    if (!date) return "Recently added";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-7 pb-10">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-blue-600">
            <FileText size={15} />
            CAREER DOCUMENTS
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            My Resumes
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Manage your resumes in one place. Keep your documents
            organized and ready for your next opportunity.
          </p>
        </div>

        <button
          onClick={() => {
            setShowUpload(!showUpload);
            setError("");
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:-translate-y-0.5 hover:shadow-blue-200"
        >
          <Plus size={18} />
          Upload Resume
        </button>
      </div>

      {/* Feedback messages */}
      <AnimatePresence>
        {(error || success) && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`flex items-start gap-3 rounded-xl border p-4 ${
              error
                ? "border-red-100 bg-red-50 text-red-700"
                : "border-emerald-100 bg-emerald-50 text-emerald-700"
            }`}
          >
            {error ? (
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
            ) : (
              <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            )}

            <p className="flex-1 text-sm font-medium">
              {error || success}
            </p>

            <button
              onClick={() => {
                setError("");
                setSuccess("");
              }}
              aria-label="Dismiss message"
            >
              <X size={17} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload panel */}
      <AnimatePresence>
        {showUpload && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form
              onSubmit={handleUpload}
              className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-7"
            >
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Upload a new resume
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    PDF format only · Maximum file size 5 MB
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowUpload(false)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                  aria-label="Close upload panel"
                >
                  <X size={19} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/40 px-5 py-9 text-center transition hover:border-blue-400 hover:bg-blue-50"
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                  <Upload size={23} />
                </div>

                <p className="text-sm font-bold text-slate-800">
                  {selectedFile
                    ? selectedFile.name
                    : "Choose your resume PDF"}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Click to browse your computer
                </p>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="mt-5">
                <label
                  htmlFor="resumeTitle"
                  className="mb-2 block text-xs font-bold text-slate-700"
                >
                  Resume title
                </label>

                <input
                  id="resumeTitle"
                  type="text"
                  value={resumeTitle}
                  onChange={(event) =>
                    setResumeTitle(event.target.value)
                  }
                  placeholder="e.g. Software Developer Resume"
                  maxLength={100}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>

              {selectedFile && (
                <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                  <FileCheck2 size={21} className="text-blue-600" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-800">
                      {selectedFile.name}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500"
                    aria-label="Remove selected file"
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowUpload(false);
                    setSelectedFile(null);
                    setResumeTitle("");
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={uploading || !selectedFile}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploading ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload size={17} />
                      Upload PDF
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={FileText}
          label="Total resumes"
          value={resumes.length}
          description="Your stored documents"
        />

        <SummaryCard
          icon={Star}
          label="Default resume"
          value={resumes.some((resume) => resume.isDefault) ? "Set" : "Not set"}
          description="Your primary resume"
        />

        <SummaryCard
          icon={FolderOpen}
          label="Available slots"
          value={Math.max(0, 5 - resumes.length)}
          description="Maximum 5 resumes"
        />
      </div>

      {/* Resume collection */}
      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Your documents
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {resumes.length} of 5 resume slots used
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(event.target.value)
                }
                placeholder="Search resumes..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs outline-none transition focus:border-blue-300 focus:bg-white"
              />
            </div>

            <button
              onClick={fetchResumes}
              disabled={loading}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
              title="Refresh resumes"
              aria-label="Refresh resumes"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {loading ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center gap-3">
              <LoaderCircle size={27} className="animate-spin text-blue-600" />
              <p className="text-xs font-medium text-slate-500">
                Loading your resumes...
              </p>
            </div>
          ) : filteredResumes.length === 0 ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center px-4 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                {searchQuery ? (
                  <Search size={27} />
                ) : (
                  <FileText size={28} />
                )}
              </div>

              <h3 className="text-base font-bold text-slate-800">
                {searchQuery
                  ? "No matching resumes"
                  : "Your resume library is empty"}
              </h3>

              <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
                {searchQuery
                  ? "Try another search term."
                  : "Upload your first resume to keep your career documents organized in one place."}
              </p>

              {!searchQuery && (
                <button
                  onClick={() => setShowUpload(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white transition hover:bg-blue-700"
                >
                  <Plus size={16} />
                  Upload your first resume
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {filteredResumes.map((resume, index) => (
                <motion.article
                  key={resume.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-2xl border border-slate-100 p-4 transition hover:border-blue-200 hover:shadow-md sm:p-5"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 text-blue-600">
                      <FileText size={23} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="break-words text-sm font-extrabold text-slate-800">
                          {resume.title}
                        </h3>

                        {resume.isDefault && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-[9px] font-bold text-amber-700">
                            <Star size={10} fill="currentColor" />
                            DEFAULT
                          </span>
                        )}
                      </div>

                      <p className="mt-1 truncate text-[11px] text-slate-500">
                        {resume.originalFilename}
                      </p>

                      <p className="mt-2 text-[10px] text-slate-400">
                        {formatFileSize(resume.fileSize)} · Added{" "}
                        {formatDate(resume.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                    <div className="flex flex-wrap gap-2">
                      <ActionButton
                        icon={Eye}
                        label="Preview"
                        onClick={() =>
                          handleFileAction(resume.id, "preview")
                        }
                        disabled={processingId === resume.id}
                      />

                      <ActionButton
                        icon={Download}
                        label="Download"
                        onClick={() =>
                          handleFileAction(resume.id, "download")
                        }
                        disabled={processingId === resume.id}
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      {!resume.isDefault && (
                        <button
                          onClick={() => handleSetDefault(resume.id)}
                          disabled={processingId === resume.id}
                          title="Set as default"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-amber-50 hover:text-amber-600 disabled:opacity-50"
                        >
                          {processingId === resume.id ? (
                            <LoaderCircle size={16} className="animate-spin" />
                          ) : (
                            <Star size={16} />
                          )}
                        </button>
                      )}

                      <button
                        onClick={() => handleDelete(resume)}
                        disabled={processingId === resume.id}
                        title="Delete resume"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                      >
                        {processingId === resume.id ? (
                          <LoaderCircle size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, description }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-3 text-[10px] text-slate-400">{description}</p>
    </div>
  );
}

function ActionButton({ icon: Icon, label, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
    >
      <Icon size={13} />
      {label}
    </button>
  );
}
