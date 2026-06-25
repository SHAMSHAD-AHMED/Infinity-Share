import { useRef, useState, useCallback, useContext } from "react";
import {
  Upload, UploadCloud, X, FileText, Image, Film, Archive,
  FileSpreadsheet, File, CheckCircle2, AlertCircle,
  Loader2, Lock, Globe, PartyPopper
} from "lucide-react";
import { useAuth } from "@clerk/clerk-react";
import { UserCreditContext } from "../context/UserCreditContext.jsx";
import axios from "axios";
import toast from "react-hot-toast";
import { FILES } from "../api/apiEndpoints.js";
import "./css/FileUpload.css";

/* ─────────────────────────────
   Helpers
───────────────────────────────*/
const MAX_FILES = 5;

const getFileMeta = (file) => {
  if (file.type.startsWith("image/"))                          return { Icon: Image,           color: "#4CAF79" };
  if (file.type.startsWith("video/"))                          return { Icon: Film,            color: "#f59e0b" };
  if (file.type === "application/pdf")                         return { Icon: FileText,        color: "#E24B4A" };
  if (file.type.includes("word"))                              return { Icon: FileText,        color: "#4D9DE0" };
  if (file.type.includes("sheet") || file.type.includes("excel")) return { Icon: FileSpreadsheet, color: "#D4A017" };
  if (file.type.includes("zip")   || file.type.includes("compressed")) return { Icon: Archive, color: "#9B59B6" };
  return { Icon: File, color: "#888" };
};

const formatSize = (bytes) => {
  if (bytes < 1024)          return bytes + " B";
  if (bytes < 1024 * 1024)   return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
};

/* ─────────────────────────────
   Status badge
───────────────────────────────*/
const StatusBadge = ({ status, progress }) => {
  if (status === "uploading") return (
    <span className="fu-badge uploading">
      <Loader2 size={11} className="fu-spin" /> {progress}%
    </span>
  );
  if (status === "done")  return <span className="fu-badge done"><CheckCircle2 size={11} /> Done</span>;
  if (status === "error") return <span className="fu-badge error"><AlertCircle  size={11} /> Failed</span>;
  return <span className="fu-badge idle">Queued</span>;
};

/* ─────────────────────────────
   Success popup
───────────────────────────────*/
const SuccessPopup = ({ count, onClose }) => (
  <div className="fu-popup-overlay" onClick={onClose}>
    <div className="fu-popup" onClick={e => e.stopPropagation()}>
      <div className="fu-popup-icon">
        <PartyPopper size={32} strokeWidth={1.5} />
      </div>
      <h3 className="fu-popup-title">Upload Complete!</h3>
      <p className="fu-popup-sub">
        {count} file{count !== 1 ? "s" : ""} uploaded successfully.
      </p>
      <button className="fu-popup-btn" onClick={onClose}>
        Done
      </button>
    </div>
  </div>
);

/* ═══════════════════════════════════
   MAIN FileUpload COMPONENT
═══════════════════════════════════*/
const FileUpload = () => {
  const { getToken }                = useAuth();
  const { credits, refetchCredits } = useContext(UserCreditContext);
  const inputRef                    = useRef(null);

  const [dragging,   setDragging]   = useState(false);
  const [queue,      setQueue]      = useState([]);
  const [isPublic,   setIsPublic]   = useState(false);
  const [uploading,  setUploading]  = useState(false);
  const [showPopup,  setShowPopup]  = useState(false);
  const [doneCount,  setDoneCount]  = useState(0);

  /* ── Add files ── */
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

  /* ── Drag handlers ── */
  const onDragOver  = (e) => { e.preventDefault(); setDragging(true);  };
  const onDragLeave = (e) => { e.preventDefault(); setDragging(false); };
  const onDrop      = (e) => {
    e.preventDefault(); setDragging(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  /* ── Helpers ── */
  const updateItem = (id, patch) =>
    setQueue(prev => prev.map(q => q.id === id ? { ...q, ...patch } : q));

  const removeItem = (id) =>
    setQueue(prev => prev.filter(q => q.id !== id));

  const clearDone = () =>
    setQueue(prev => prev.filter(q => q.status !== "done"));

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
      fd.append("isPublic", String(isPublic));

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
    setUploading(false);

    if (successCount > 0) {
      setDoneCount(successCount);
      setShowPopup(true);
    }
  };

  const pendingCount = queue.filter(q => q.status === "idle" || q.status === "error").length;
  const completedCount = queue.filter(q => q.status === "done").length;
  const isDisabled   = uploading || pendingCount === 0 || credits <= 0;

  return (
    <>
      <div className="fu-layout">

        {/* ── LEFT ── */}
        <div className="fu-left">

          {/* Drop zone */}
          <div
            className={`fu-dropzone${dragging ? " dragging" : ""}`}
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
            <div className={`fu-dropzone-icon${dragging ? " active" : ""}`}>
              <Upload size={32} strokeWidth={1.5} />
            </div>
            <p className="fu-dropzone-title">
              {dragging ? "Release to add files" : "Drag and drop files here"}
            </p>
            <p className="fu-dropzone-hint">or click to browse · max {MAX_FILES} files</p>
          </div>

          {/* Queue */}
          {queue.length > 0 && (
            <div className="card fu-queue-card">
              <div className="fu-queue-header">
                <span className="fu-queue-label">
                  Files <span className="fu-queue-count">{queue.length}/{MAX_FILES}</span>
                </span>
                {completedCount > 0 && (
                  <button className="fu-clear-btn" onClick={clearDone}>Clear done</button>
                )}
              </div>

              <div className="fu-queue-list">
                {queue.map(({ id, file, status, progress, error }) => {
                  const { Icon, color } = getFileMeta(file);
                  return (
                    <div className="fu-item" key={id}>
                      <div className="fu-item-row">
                        <div className="fu-item-left">
                          <span className="fu-item-icon" style={{ color }}>
                            <Icon size={20} strokeWidth={1.8} />
                          </span>
                          <div className="fu-item-info">
                            <p className="fu-item-name">{file.name}</p>
                            <p className="fu-item-size">{formatSize(file.size)}</p>
                          </div>
                        </div>
                        <div className="fu-item-right">
                          <StatusBadge status={status} progress={progress} />
                          {status !== "uploading" && (
                            <button className="fu-remove-btn" onClick={() => removeItem(id)} title="Remove">
                              <X size={12} strokeWidth={2.5} />
                            </button>
                          )}
                        </div>
                      </div>

                      {(status === "uploading" || status === "done") && (
                        <div className="fu-progress-track">
                          <div
                            className={`fu-progress-fill${status === "done" ? " done" : ""}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      )}

                      {status === "error" && error && (
                        <p className="fu-error-msg">{error}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT ── */}
        <div className="fu-right">
          <div className="card fu-settings">
            <p className="fu-settings-title">Settings</p>

            {/* Visibility */}
            <div>
              <p className="label">Visibility</p>
              <div className="fu-vis-row">
                <button
                  className={`fu-vis-btn${!isPublic ? " active" : ""}`}
                  onClick={() => setIsPublic(false)}
                >
                  <Lock size={13} strokeWidth={2} /> Private
                </button>
                <button
                  className={`fu-vis-btn${isPublic ? " active" : ""}`}
                  onClick={() => setIsPublic(true)}
                >
                  <Globe size={13} strokeWidth={2} /> Public
                </button>
              </div>
              <p className="fu-vis-hint">
                {isPublic ? "Anyone with the link can view." : "Only you can access."}
              </p>
            </div>

            <div className="divider" />

            {/* Stats */}
            <div className="fu-stats">
              {[
                { label: "Credits",   value: credits,        color: credits <= 0 ? "#e24b4a" : "var(--gold)" },
                { label: "Selected",  value: `${queue.length}/${MAX_FILES}` },
                { label: "Pending",   value: pendingCount },
                { label: "Done",      value: completedCount, color: completedCount > 0 ? "var(--green)" : undefined },
              ].map(({ label, value, color }) => (
                <div className="fu-stat-row" key={label}>
                  <span className="text-muted text-sm">{label}</span>
                  <span className="fw-6 text-sm" style={color ? { color } : {}}>{value}</span>
                </div>
              ))}
            </div>

            <div className="divider" />

            {credits <= 0 && (
              <p className="fu-no-credits">⚠ No credits left. Upgrade your plan.</p>
            )}

            <button
              className="btn btn-primary w-full"
              onClick={handleUpload}
              disabled={isDisabled}
              style={isDisabled ? { opacity: 0.5, cursor: "not-allowed" } : {}}
            >
              {uploading
                ? <><Loader2 size={14} className="fu-spin" /> Uploading…</>
                : <><Upload size={14} /> Upload {pendingCount > 0 ? `${pendingCount} File${pendingCount !== 1 ? "s" : ""}` : "Files"}</>
              }
            </button>
          </div>
        </div>
      </div>

      {/* ── Success popup ── */}
      {showPopup && (
        <SuccessPopup
          count={doneCount}
          onClose={() => { setShowPopup(false); clearDone(); }}
        />
      )}
    </>
  );
};

export default FileUpload;
