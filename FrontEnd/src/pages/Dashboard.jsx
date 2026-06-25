import { useEffect, useRef, useState, useCallback, useContext } from "react";
import { useAuth } from "@clerk/clerk-react";
import DashboardLayout from "../layout/DashboardLayout.jsx";
import {
  Upload, X, FileText, Image, Film, Archive,
  FileSpreadsheet, File, Loader2, Lock, LockOpen,
  CheckCircle2, AlertCircle, PartyPopper,
} from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import { FILES } from "../api/apiEndpoints.js";
import { UserCreditContext } from "../context/UserCreditContext.jsx";
import "./css/Dashboard.css";

/* ══════════════════════════════
   CONSTANTS & HELPERS
══════════════════════════════ */
const MAX_FILES = 5;

const getFileMeta = (file) => {
  if (file.type.startsWith("image/"))                               return { Icon: Image,           color: "#4CAF79" };
  if (file.type.startsWith("video/"))                               return { Icon: Film,            color: "#f59e0b" };
  if (file.type === "application/pdf")                              return { Icon: FileText,        color: "#E24B4A" };
  if (file.type.includes("word"))                                   return { Icon: FileText,        color: "#4D9DE0" };
  if (file.type.includes("sheet") || file.type.includes("excel"))  return { Icon: FileSpreadsheet, color: "#D4A017" };
  if (file.type.includes("zip")   || file.type.includes("compressed")) return { Icon: Archive,     color: "#9B59B6" };
  return { Icon: File, color: "#888" };
};

const TYPE_META = {
  PDF:   { color: "#E24B4A", bg: "rgba(226,75,74,0.12)",   Icon: FileText        },
  DOCX:  { color: "#4D9DE0", bg: "rgba(77,158,224,0.12)",  Icon: FileText        },
  IMAGE: { color: "#4CAF79", bg: "rgba(76,175,121,0.12)",  Icon: Image           },
  VIDEO: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)",  Icon: Film            },
  XLSX:  { color: "#f97316", bg: "rgba(249,115,22,0.12)",  Icon: FileSpreadsheet },
  ZIP:   { color: "#9B59B6", bg: "rgba(155,89,182,0.12)",  Icon: Archive         },
  OTHER: { color: "#888888", bg: "rgba(136,136,136,0.12)", Icon: File            },
};
const getMeta = (type) => TYPE_META[type] || TYPE_META.OTHER;

const formatSize = (bytes) => {
  if (!bytes) return "0 B";
  if (bytes < 1024)        return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
};

const formatDate = (dateString) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
  });
};

/* ── Small file-type icon for the table ── */
const TableIcon = ({ type }) => {
  const { color, bg, Icon } = getMeta(type);
  return (
    <span className="db-tbl-icon" style={{ background: bg, color }}>
      <Icon size={11} strokeWidth={1.8} />
    </span>
  );
};

/* ── Status badge for upload queue ── */
const StatusBadge = ({ status, progress }) => {
  if (status === "uploading") return (
    <span className="db-badge uploading">
      <Loader2 size={11} className="db-spin-icon" /> {progress}%
    </span>
  );
  if (status === "done")  return <span className="db-badge done"><CheckCircle2 size={11} /> Done</span>;
  if (status === "error") return <span className="db-badge error"><AlertCircle  size={11} /> Failed</span>;
  return null;
};

/* ── Success popup ── */
const SuccessPopup = ({ count, onClose }) => (
  <div className="mf-modal-overlay" onClick={onClose}>
    <div className="db-popup" onClick={e => e.stopPropagation()}>
      <div className="db-popup-icon"><PartyPopper size={30} strokeWidth={1.5} /></div>
      <h3 className="db-popup-title">Upload Complete!</h3>
      <p className="db-popup-sub">{count} file{count !== 1 ? "s" : ""} uploaded successfully.</p>
      <button className="db-upload-btn" style={{ marginTop: 4 }} onClick={onClose}>Done</button>
    </div>
  </div>
);

/* ══════════════════════════════
   DASHBOARD
══════════════════════════════ */
const Dashboard = () => {
  const { getToken }                = useAuth();
  const { credits, refetchCredits } = useContext(UserCreditContext);
  const inputRef                    = useRef(null);

  /* ── Upload state ── */
  const [dragging,  setDragging]  = useState(false);
  const [queue,     setQueue]     = useState([]);
  const [uploading, setUploading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [doneCount, setDoneCount] = useState(0);

  /* ── Files state ── */
  const [files,       setFiles]       = useState([]);
  const [filesLoading, setFilesLoading] = useState(true);

  /* ── Modals ── */

  /* ── Fetch recent files ── */
  const fetchFiles = useCallback(async () => {
    try {
      const token = await getToken();
      const { data } = await axios.get(FILES.MY_FILES, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFiles(data);
    } catch (err) {
      console.error("Error fetching files:", err);
    } finally {
      setFilesLoading(false);
    }
  }, [getToken]);

  useEffect(() => { fetchFiles(); }, [fetchFiles]);

  /* ── Add files to queue ── */
  const addFiles = useCallback((fileList) => {
    const incoming = Array.from(fileList);
    setQueue(prev => {
      if (prev.length + incoming.length > MAX_FILES) {
        toast.error(`Max ${MAX_FILES} files per upload.`);
        return prev;
      }
      return [
        ...prev,
        ...incoming.map(file => ({
          id: crypto.randomUUID(), file,
          status: "idle", progress: 0, error: null,
        })),
      ];
    });
  }, []);

  const onDragOver  = (e) => { e.preventDefault(); setDragging(true);  };
  const onDragLeave = (e) => { e.preventDefault(); setDragging(false); };
  const onDrop      = (e) => {
    e.preventDefault(); setDragging(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const updateItem = (id, patch) =>
    setQueue(prev => prev.map(q => q.id === id ? { ...q, ...patch } : q));

  const removeItem = (id) =>
    setQueue(prev => prev.filter(q => q.id !== id));

  /* ── Upload ── */
  const handleUpload = async () => {
    const pending = queue.filter(q => q.status === "idle" || q.status === "error");
    if (!pending.length) { toast("No files queued."); return; }
    if (credits <= 0)    { toast.error("No credits left. Please upgrade your plan."); return; }
    if (pending.length > credits) {
      toast.error(`Only ${credits} credit(s) remaining.`); return;
    }

    setUploading(true);
    const token = await getToken();
    let successCount = 0;

    for (const item of pending) {
      updateItem(item.id, { status: "uploading", progress: 0 });
      const fd = new FormData();
      fd.append("files",    item.file);
      fd.append("isPublic", "false");

      try {
        await axios.post(FILES.UPLOAD, fd, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
          onUploadProgress: (e) =>
            updateItem(item.id, { progress: Math.round((e.loaded * 100) / e.total) }),
        });
        updateItem(item.id, { status: "done", progress: 100 });
        successCount++;
      } catch (err) {
        const msg = err?.response?.data?.message || "Upload failed.";
        updateItem(item.id, { status: "error", error: msg });
        toast.error(`${item.file.name}: ${msg}`);
      }
    }

    await refetchCredits();
    await fetchFiles();
    setUploading(false);

    if (successCount > 0) {
      setDoneCount(successCount);
      setShowPopup(true);
    }
  };

  /* ── File actions ── */
  const handleToggleShare = async (file) => {
    try {
      const token = await getToken();
      const newStatus = !(file.isPublic ?? file.shared ?? false);
      await axios.patch(
        FILES.TOGGLE_PUBLIC(file.id),
        { shared: newStatus, isPublic: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setFiles(prev =>
        prev.map(f => f.id === file.id ? { ...f, shared: newStatus, isPublic: newStatus } : f)
      );
      toast.success(newStatus ? "File is now public" : "File is now private");
    } catch {
      toast.error("Failed to update file status");
    }
  };

  const pendingCount = queue.filter(q => q.status === "idle" || q.status === "error").length;
  const isDisabled   = uploading || pendingCount === 0 || credits <= 0;

  /* ── Recent files (latest 10) ── */
  const recentFiles = [...files]
    .sort((a, b) => new Date(b.uploadedAt || b.date || 0) - new Date(a.uploadedAt || a.date || 0))
    .slice(0, 10);

  return (
    <DashboardLayout>
      {/* ── Page title ── */}
      <div className="db-page-header">
        <h1 className="db-page-title">My Drive</h1>
        <p className="db-page-sub">Upload, manage, and share your files securely</p>
      </div>

      {/* ══ TWO-COLUMN LAYOUT ══ */}
      <div className="db-layout">

        {/* ── LEFT: Upload panel ── */}
        <div className="db-left">
          <div className="db-section-label">
            <Upload size={14} strokeWidth={2.5} />
            Upload Files
            <span className="db-credits-pill">{credits} of {MAX_FILES} files remaining</span>
          </div>

          {/* Drop zone */}
          <div
            className={`db-dropzone${dragging ? " dragging" : ""}`}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input
              ref={inputRef} type="file" multiple
              style={{ display: "none" }}
              onChange={e => { if (e.target.files.length) addFiles(e.target.files); e.target.value = ""; }}
            />
            <div className={`db-dropzone-icon${dragging ? " active" : ""}`}>
              <Upload size={32} strokeWidth={1.5} />
            </div>
            <p className="db-dropzone-title">
              {dragging ? "Release to add files" : "Drag and drop files here"}
            </p>
            <p className="db-dropzone-hint">or click to browse</p>
          </div>

          {/* Selected files list */}
          {queue.length > 0 && (
            <div className="db-queue">
              <p className="db-queue-label">Selected Files ({queue.length})</p>
              <div className="db-queue-list">
                {queue.map(({ id, file, status, progress, error }) => {
                  const { Icon, color } = getFileMeta(file);
                  return (
                    <div className="db-queue-item" key={id}>
                      <div className="db-queue-item-row">
                        <span className="db-queue-file-icon" style={{ color }}>
                          <Icon size={18} strokeWidth={1.8} />
                        </span>
                        <div className="db-queue-info">
                          <p className="db-queue-name">{file.name}</p>
                          <p className="db-queue-size">{formatSize(file.size)}</p>
                        </div>
                        <div className="db-queue-right">
                          <StatusBadge status={status} progress={progress} />
                          {status !== "uploading" && (
                            <button className="db-queue-remove" onClick={() => removeItem(id)} title="Remove">
                              <X size={13} strokeWidth={2.5} />
                            </button>
                          )}
                        </div>
                      </div>
                      {(status === "uploading" || status === "done") && (
                        <div className="db-progress-track">
                          <div
                            className={`db-progress-fill${status === "done" ? " done" : ""}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      )}
                      {status === "error" && error && (
                        <p className="db-queue-error">{error}</p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Upload button */}
              <button
                className="db-upload-btn"
                onClick={handleUpload}
                disabled={isDisabled}
              >
                {uploading
                  ? <><Loader2 size={15} className="db-spin-icon" /> Uploading…</>
                  : <><Upload size={15} /> Upload {pendingCount > 0 ? `${pendingCount} File${pendingCount !== 1 ? "s" : ""}` : "Files"}</>
                }
              </button>

              {credits <= 0 && (
                <p className="db-no-credits">⚠ No credits left. Upgrade your plan.</p>
              )}
            </div>
          )}

          {/* Upload button when no files selected yet */}
          {queue.length === 0 && (
            <button
              className="db-upload-btn"
              onClick={() => inputRef.current?.click()}
            >
              <Upload size={15} /> Select Files to Upload
            </button>
          )}
        </div>

        {/* ── RIGHT: Recent files table ── */}
        <div className="db-right">
          <div className="db-section-label" style={{ marginBottom: 0 }}>
            Recent Files ({recentFiles.length})
          </div>

          <div className="db-table-wrap">
            <table className="db-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Size</th>
                  <th>Uploaded By</th>
                  <th>Modified</th>
                  <th>Sharing</th>
                </tr>
              </thead>
              <tbody>
                {filesLoading ? (
                  <tr>
                    <td colSpan={5} className="db-tbl-loading">
                      <Loader2 size={20} className="db-spin-icon" color="#7c3aed" />
                      Loading…
                    </td>
                  </tr>
                ) : recentFiles.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="db-tbl-empty">
                      No files yet. Upload your first file!
                    </td>
                  </tr>
                ) : (
                  recentFiles.map((f) => {
                    const isPublic = f.isPublic ?? f.shared ?? false;
                    return (
                      <tr key={f.id} className="db-tbl-row">
                        {/* Name */}
                        <td className="db-tbl-name-cell">
                          <TableIcon type={f.type} />
                          <span className="db-tbl-name" title={f.name}>{f.name}</span>
                        </td>
                        {/* Size */}
                        <td className="db-tbl-cell">{formatSize(f.size)}</td>
                        {/* Uploaded by */}
                        <td className="db-tbl-cell">You</td>
                        {/* Modified */}
                        <td className="db-tbl-cell">{formatDate(f.uploadedAt || f.date)}</td>
                        {/* Sharing */}
                        <td className="db-tbl-cell">
                          <span
                            className={`db-sharing-badge${isPublic ? " public" : ""}`}
                            onClick={() => handleToggleShare(f)}
                            title="Click to toggle"
                          >
                            {isPublic
                              ? <><LockOpen size={11} /> Public</>
                              : <><Lock size={11} /> Private</>
                            }
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Success popup ── */}
      {showPopup && (
        <SuccessPopup
          count={doneCount}
          onClose={() => { setShowPopup(false); setQueue(prev => prev.filter(q => q.status !== "done")); }}
        />
      )}
    </DashboardLayout>
  );
};

export default Dashboard;
