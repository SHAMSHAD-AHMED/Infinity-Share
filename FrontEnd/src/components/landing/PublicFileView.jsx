import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { FILES } from "../../api/apiEndpoints.js";

/* ── helpers ──────────────────────────────────────────────────────────────── */
const formatSize = (bytes) => {
  if (!bytes) return "—";
  if (bytes < 1024)        return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true,
  });
};

const isImage   = (type = "") => type.startsWith("image/");
const isVideo   = (type = "") => type.startsWith("video/");
const isAudio   = (type = "") => type.startsWith("audio/");
const isPdf     = (type = "") => type === "application/pdf";
const isText    = (type = "") => type.startsWith("text/");

/* ── component ────────────────────────────────────────────────────────────── */
const PublicFileView = () => {
  const { fileId } = useParams();
  const [file, setFile]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
  const downloadUrl = `${BASE}/api/v1/files/public-download/${fileId}`;

  useEffect(() => {
    const fetchFile = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"}/api/v1/files/public/${fileId}`
        );
        setFile(data);
      } catch (err) {
        const status = err?.response?.status;
        if (status === 404 || status === 400) {
          setError("This file doesn't exist or is no longer available.");
        } else if (status === 403) {
          setError("This file is private and cannot be accessed.");
        } else {
          setError("Failed to load file. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchFile();
  }, [fileId]);

  /* ── loading ── */
  if (loading) return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.spinner} />
        <p style={{ color: "#6b7280", marginTop: 16 }}>Loading file…</p>
      </div>
    </div>
  );

  /* ── error ── */
  if (error) return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🔒</div>
        <h2 style={{ color: "#f1f5f9", margin: "0 0 8px" }}>File Unavailable</h2>
        <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 24 }}>{error}</p>
        <Link to="/" style={styles.btnPrimary}>Go to InfinityShare</Link>
      </div>
    </div>
  );

  /* ── preview ── */
  const renderPreview = () => {
    const t = file.type || "";
    if (isImage(t)) return (
      <img
        src={downloadUrl}
        alt={file.name}
        style={{ maxWidth: "100%", maxHeight: 420, borderRadius: 10, objectFit: "contain" }}
      />
    );
    if (isVideo(t)) return (
      <video controls style={{ maxWidth: "100%", borderRadius: 10 }}>
        <source src={downloadUrl} type={t} />
        Your browser does not support video playback.
      </video>
    );
    if (isAudio(t)) return (
      <audio controls style={{ width: "100%" }}>
        <source src={downloadUrl} type={t} />
        Your browser does not support audio playback.
      </audio>
    );
    if (isPdf(t)) return (
      <iframe
        src={downloadUrl}
        title={file.name}
        style={{ width: "100%", height: 500, border: "none", borderRadius: 10 }}
      />
    );
    if (isText(t)) return (
      <iframe
        src={downloadUrl}
        title={file.name}
        style={{ width: "100%", height: 400, border: "none", borderRadius: 10, background: "#0f172a", color: "#f1f5f9" }}
      />
    );
    /* generic — no preview */
    return (
      <div style={styles.noPreview}>
        <div style={{ fontSize: 56 }}>📄</div>
        <p style={{ color: "#6b7280", marginTop: 8, fontSize: 13 }}>No preview available for this file type</p>
      </div>
    );
  };

  return (
    <div style={styles.page}>
      {/* Nav bar */}
      <nav style={styles.nav}>
        <Link to="/" style={styles.logo}>∞ InfinityShare</Link>
      </nav>

      <div style={styles.container}>
        {/* File info card */}
        <div style={styles.card}>
          {/* Header */}
          <div style={styles.fileHeader}>
            <div style={styles.fileIcon}>{getFileEmoji(file.type)}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1 style={styles.fileName} title={file.name}>{file.name}</h1>
              <div style={styles.metaRow}>
                <span style={styles.metaBadge}>{file.type || "Unknown type"}</span>
                <span style={styles.metaText}>{formatSize(file.size)}</span>
                <span style={styles.metaText}>Uploaded {formatDate(file.uploadedAt)}</span>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div style={styles.previewBox}>
            {renderPreview()}
          </div>

          {/* Actions */}
          <div style={styles.actions}>
            <a
              href={downloadUrl}
              download={file.name}
              target="_blank"
              rel="noreferrer"
              style={styles.btnPrimary}
            >
              ⬇ Download File
            </a>
            <button
              style={styles.btnSecondary}
              onClick={() => {
                navigator.clipboard.writeText(window.location.href)
                  .then(() => {
                    const btn = document.getElementById("copy-btn");
                    if (btn) { btn.textContent = "✅ Link Copied!"; setTimeout(() => { btn.textContent = "🔗 Copy Share Link"; }, 2000); }
                  });
              }}
              id="copy-btn"
            >
              🔗 Copy Share Link
            </button>
          </div>
        </div>

        {/* Footer */}
        <p style={{ color: "#374151", fontSize: 12, textAlign: "center", marginTop: 20 }}>
          Shared via{" "}
          <Link to="/" style={{ color: "#3b82f6", textDecoration: "none" }}>InfinityShare</Link>
        </p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
};

/* ── emoji helper ─────────────────────────────────────────────────────────── */
const getFileEmoji = (type = "") => {
  if (type.startsWith("image/"))       return "🖼️";
  if (type.startsWith("video/"))       return "🎬";
  if (type.startsWith("audio/"))       return "🎵";
  if (type === "application/pdf")      return "📕";
  if (type.includes("zip") || type.includes("rar") || type.includes("tar")) return "🗜️";
  if (type.includes("word") || type.includes("document")) return "📝";
  if (type.includes("sheet") || type.includes("excel"))   return "📊";
  if (type.includes("presentation") || type.includes("powerpoint")) return "📊";
  return "📄";
};

/* ── styles ───────────────────────────────────────────────────────────────── */
const styles = {
  page: {
    minHeight: "100vh",
    background: "#030712",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  nav: {
    width: "100%",
    padding: "16px 32px",
    borderBottom: "1px solid #111827",
    display: "flex",
    alignItems: "center",
  },
  logo: {
    color: "#f1f5f9",
    textDecoration: "none",
    fontWeight: 700,
    fontSize: 18,
    letterSpacing: "-0.02em",
  },
  container: {
    width: "100%",
    maxWidth: 720,
    padding: "40px 16px",
  },
  card: {
    background: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: 16,
    padding: "32px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 0,
  },
  fileHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: 16,
    width: "100%",
    marginBottom: 24,
  },
  fileIcon: {
    fontSize: 40,
    lineHeight: 1,
    flexShrink: 0,
  },
  fileName: {
    color: "#f1f5f9",
    fontSize: 20,
    fontWeight: 700,
    margin: "0 0 8px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  metaRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
  metaBadge: {
    background: "#1e293b",
    color: "#94a3b8",
    fontSize: 11,
    padding: "2px 8px",
    borderRadius: 20,
    border: "1px solid #334155",
  },
  metaText: {
    color: "#64748b",
    fontSize: 12,
  },
  previewBox: {
    width: "100%",
    background: "#020617",
    borderRadius: 10,
    padding: 16,
    marginBottom: 24,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: 120,
    border: "1px solid #1e293b",
  },
  noPreview: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "32px 0",
  },
  actions: {
    display: "flex",
    gap: 12,
    width: "100%",
    flexWrap: "wrap",
  },
  btnPrimary: {
    flex: 1,
    minWidth: 160,
    padding: "12px 20px",
    background: "linear-gradient(90deg, #3b82f6, #6366f1)",
    color: "#fff",
    border: "none",
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    textDecoration: "none",
    textAlign: "center",
    display: "inline-block",
  },
  btnSecondary: {
    flex: 1,
    minWidth: 160,
    padding: "12px 20px",
    background: "transparent",
    color: "#94a3b8",
    border: "1px solid #334155",
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    textAlign: "center",
  },
  spinner: {
    width: 36,
    height: 36,
    border: "3px solid #1e293b",
    borderTopColor: "#3b82f6",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
    margin: "0 auto",
  },
};

export default PublicFileView;
