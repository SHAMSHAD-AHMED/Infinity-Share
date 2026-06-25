import { useState, useEffect } from "react";
import { LayoutGrid, List, Search, Eye, Download, Trash2, FileText, Image, Film, Archive, FileSpreadsheet, File, Loader2, X, Lock, LockOpen, Share2, Copy, Check } from "lucide-react";
import DashboardLayout from "../layout/DashboardLayout.jsx";
import "./css/MyFiles.css";
import { useAuth } from "@clerk/clerk-react";
import toast from "react-hot-toast";
import axios from "axios";
import { QRCodeSVG } from "qrcode.react";
import { FILES } from "../api/apiEndpoints.js";


const FILE_FILTERS = ["All"];

const TYPE_META = {
  PDF:   { color: "#E24B4A", bg: "rgba(226,75,74,0.12)",   Icon: FileText,        ext: "PDF"  },
  DOCX:  { color: "#4D9DE0", bg: "rgba(77,158,224,0.12)",  Icon: FileText,        ext: "DOC"  },
  IMAGE: { color: "#4CAF79", bg: "rgba(76,175,121,0.12)",  Icon: Image,           ext: "IMG"  },
  VIDEO: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)",  Icon: Film,            ext: "VID"  },
  XLSX:  { color: "#f97316", bg: "rgba(249,115,22,0.12)",  Icon: FileSpreadsheet, ext: "XLS"  },
  ZIP:   { color: "#9B59B6", bg: "rgba(155,89,182,0.12)",  Icon: Archive,         ext: "ZIP"  },
  OTHER: { color: "#888888", bg: "rgba(136,136,136,0.12)", Icon: File,            ext: "FILE" },
};

const getMeta = (type) => TYPE_META[type] || TYPE_META.OTHER;

/* ══════════════════════════════
   FILE TYPE THUMBNAIL
   Renders a proper "document" shape with folded corner,
   file extension badge, and a type icon inside.
══════════════════════════════ */
const FileTypeThumbnail = ({ type, fileName, size = "md" }) => {
  const { color, bg, Icon, ext } = getMeta(type);

  /* Detect a more precise extension from the actual file name */
  const detectedExt = fileName
    ? fileName.split(".").pop().toUpperCase().slice(0, 4)
    : ext;

  const dims = {
    sm: { w: 38, h: 46, fold: 10, iconSize: 14, fontSize: 7,  radius: 4  },
    md: { w: 56, h: 68, fold: 14, iconSize: 20, fontSize: 9,  radius: 6  },
    lg: { w: 72, h: 88, fold: 18, iconSize: 26, fontSize: 11, radius: 7  },
  }[size] ?? dims?.md;

  const { w, h, fold, iconSize, fontSize, radius } = dims;

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0, display: "block" }}
    >
      {/* Drop shadow filter */}
      <defs>
        <filter id={`shadow-${type}`} x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor={color} floodOpacity="0.15" />
        </filter>
      </defs>

      {/* Main document body (with clipped top-right corner for fold) */}
      <path
        d={`M${radius},0 L${w - fold},0 L${w},${fold} L${w},${h - radius} Q${w},${h} ${w - radius},${h} L${radius},${h} Q0,${h} 0,${h - radius} L0,${radius} Q0,0 ${radius},0 Z`}
        fill={bg}
        stroke={color}
        strokeWidth="1"
        filter={`url(#shadow-${type})`}
      />

      {/* Folded corner triangle */}
      <path
        d={`M${w - fold},0 L${w - fold},${fold} L${w},${fold} Z`}
        fill={color}
        opacity="0.35"
      />
      <line
        x1={w - fold}
        y1={0}
        x2={w - fold}
        y2={fold}
        stroke={color}
        strokeWidth="1"
        opacity="0.5"
      />

      {/* Inner lines (mimics document lines) */}
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={fold * 0.6}
          y={h * 0.55 + i * (fontSize + 3)}
          width={w - fold * 1.2 - (i === 2 ? w * 0.2 : 0)}
          height={1.5}
          rx="1"
          fill={color}
          opacity="0.2"
        />
      ))}

      {/* Center icon */}
      <foreignObject
        x={(w - iconSize) / 2}
        y={h * 0.22}
        width={iconSize}
        height={iconSize}
      >
        <div
          xmlns="http://www.w3.org/1999/xhtml"
          style={{
            width: iconSize,
            height: iconSize,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color,
          }}
        >
          <Icon size={iconSize} strokeWidth={1.6} />
        </div>
      </foreignObject>

      {/* Extension badge at bottom */}
      <rect
        x={fold * 0.4}
        y={h - fontSize * 2.4}
        width={w - fold * 0.8}
        height={fontSize * 1.9}
        rx={3}
        fill={color}
        opacity="0.9"
      />
      <text
        x={w / 2}
        y={h - fontSize * 0.85}
        textAnchor="middle"
        fontFamily="'Space Grotesk', 'Inter', sans-serif"
        fontSize={fontSize}
        fontWeight="800"
        fill="#ffffff"
        letterSpacing="0.5"
      >
        {detectedExt}
      </text>
    </svg>
  );
};

/* ── Small icon-only fallback (used in legacy spots if needed) ── */
/* ── Action buttons ── */
const ActionBtns = ({ onDownload, onDelete, onSee }) => (
  <>
    <button className="mf-icon-action" title="See" onClick={e => { e.stopPropagation(); onSee(); }}>
      <Eye size={12} strokeWidth={2} />
    </button>
    <button className="mf-icon-action" title="Download" onClick={e => { e.stopPropagation(); onDownload(); }}>
      <Download size={12} strokeWidth={2} />
    </button>
    <button className="mf-icon-action danger" title="Delete" onClick={e => { e.stopPropagation(); onDelete(); }}>
      <Trash2 size={12} strokeWidth={2} />
    </button>
  </>
);

/* ── Copy button with checkmark feedback ── */
const CopyButton = ({ text, onCopy }) => {
  const [copied, setCopied] = useState(false);
  const handleClick = () => {
    onCopy(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button className={`mf-copy-btn${copied ? " copied" : ""}`} onClick={handleClick} title="Copy link">
      {copied ? <Check size={14} strokeWidth={2.5} /> : <Copy size={14} strokeWidth={2} />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
};

/* ══════════════════════════════
   MAIN COMPONENT
══════════════════════════════ */
const MyFiles = () => {
  const { getToken } = useAuth();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewFile, setPreviewFile] = useState(null);

  const formatSize = (bytes) => {
    if (!bytes) return "0 MB";
    const mb = bytes / (1024 * 1024);
    return mb.toFixed(2) + " MB";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleDownload = async (file) => {
    try {
      const token = await getToken();
      const response = await axios.get(FILES.DOWNLOAD(file.id), {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });

      const contentType = response.headers['content-type'] || 'application/octet-stream';
      const blob = new Blob([response.data], { type: contentType });
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => window.URL.revokeObjectURL(url), 10000);
      toast.success(`Downloading ${file.name}`);
    } catch (error) {
      if (error.response?.data instanceof Blob) {
        const text = await error.response.data.text();
        console.error('Download failed:', error.response.status, text);
        toast.error(`Download failed (${error.response.status}): ${text}`);
      } else {
        console.error('Download error:', error);
        toast.error(`Download failed: ${error.response?.status ?? error.message}`);
      }
    }
  };
  const handleToggleShare = async (file) => {
    try {
      const token = await getToken();
      const currentStatus = file.isPublic ?? file.shared ?? false;
      const newStatus = !currentStatus;

      await axios.patch(FILES.TOGGLE_PUBLIC(file.id),
        { shared: newStatus, isPublic: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setFiles(files.map(f => f.id === file.id ? { ...f, shared: newStatus, isPublic: newStatus } : f));
      toast.success(newStatus ? "File is now public" : "File is now private");
    } catch (error) {
      console.error('Toggle share error:', error);
      toast.error("Failed to update file status");
    }
  };

  const handleSee = async (file) => {
    try {
      const token = await getToken();
      const response = await axios.get(FILES.DOWNLOAD(file.id), {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });

      const contentType = response.headers['content-type'] || 'application/octet-stream';
      const fileBlob = new Blob([response.data], { type: contentType });
      const url = window.URL.createObjectURL(fileBlob);

      let textContent = null;
      if (contentType.startsWith('text/') || contentType === 'application/json') {
        textContent = await response.data.text();
      }

      setPreviewFile({
        ...file,
        url,
        mimeType: contentType,
        textContent
      });
    } catch (error) {
      console.error('Preview error:', error);
      toast.error("Failed to preview file");
    }
  };

  const closePreview = () => {
    if (previewFile && previewFile.url) {
      window.URL.revokeObjectURL(previewFile.url);
    }
    setPreviewFile(null);
  };

  const handleShare = (file) => {
    const shareUrl = `${window.location.origin}/file/${file.id}`;
    setShareModal({ url: shareUrl, fileName: file.name });
  };

  const copyToClipboard = (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text)
        .then(() => toast.success("Link copied to clipboard!"))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  };

  const fallbackCopy = (text) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    try {
      document.execCommand("copy");
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Failed to copy link");
    }
    document.body.removeChild(textarea);
  };

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const token = await getToken();
        const response = await axios.get(FILES.MY_FILES, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setFiles(response.data);
      } catch (error) {
        console.error('Error fetching files:', error);
        toast.error("Error fetching the files from server: " + error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFiles();
  }, [getToken]);

  const [viewMode, setViewMode] = useState("grid");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [shareModal, setShareModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!deleteModal) return;
    setDeleting(true);
    try {
      const token = await getToken();
      await axios.delete(FILES.DELETE(deleteModal.id), {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFiles(prev => prev.filter(f => f.id !== deleteModal.id));
      toast.success("File deleted successfully");
      setDeleteModal(null);
    } catch (error) {
      console.error('Delete error:', error);
      toast.error("Failed to delete file");
    } finally {
      setDeleting(false);
    }
  };

  const filtered = files.filter((f) => {
    const isPublic = f.isPublic ?? f.shared ?? false;
    const searchMatch = (f.name || "").toLowerCase().includes(search.toLowerCase());

    if (filter === "All") return searchMatch;
    if (filter === "Shared") return isPublic && searchMatch;
    if (filter === "Images") return f.type === "IMAGE" && searchMatch;
    if (filter === "Videos") return f.type === "VIDEO" && searchMatch;
    if (filter === "Documents") {
      return ["PDF", "DOCX", "XLSX", "ZIP"].includes(f.type) && searchMatch;
    }

    return searchMatch;
  });

  return (
    <DashboardLayout>
      {/* ── Header ── */}
      <div className="mf-header">
        <div>
          <h1 className="mf-title">My Files ({filtered.length})</h1>
          <p className="mf-subtitle">{filtered.length} of {files.length} files · 4.2 GB used</p>
        </div>
      </div>

      {/* ── Toolbar ── */}
      <div className="mf-toolbar">
        <div className="mf-filters">
          {FILE_FILTERS.map((t) => (
            <button
              key={t}
              className={`mf-filter-btn${filter === t ? " active" : ""}`}
              onClick={() => setFilter(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="mf-toolbar-right">
          <div className="mf-search-wrap">
            <Search className="mf-search-icon" size={13} strokeWidth={2} />
            <input
              className="mf-search"
              placeholder="Search files…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="mf-view-toggle">
            <button
              className={`mf-view-btn${viewMode === "grid" ? " active" : ""}`}
              onClick={() => setViewMode("grid")}
              title="Grid view"
            >
              <LayoutGrid size={15} strokeWidth={1.8} />
            </button>
            <button
              className={`mf-view-btn${viewMode === "list" ? " active" : ""}`}
              onClick={() => setViewMode("list")}
              title="List view"
            >
              <List size={15} strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Loading/Empty state ── */}
      {loading ? (
        <div className="mf-empty">
          <Loader2 className="animate-spin" size={40} color="#f97316" />
          <p className="mf-empty-title">Loading files...</p>
        </div>
      ) : filtered.length === 0 && (
        <div className="mf-empty">
          <div className="mf-empty-icon">
            <File size={52} strokeWidth={1} color="#f97316" />
          </div>
          <p className="mf-empty-title">No files found</p>
          <p className="mf-empty-sub">Try a different filter or search term.</p>
        </div>
      )}

      {/* ══ GRID VIEW ══ */}
      {!loading && filtered.length > 0 && viewMode === "grid" && (
        <div className="mf-grid">
          {filtered.map((f) => (
            <div className="mf-card" key={f.id} onDoubleClick={() => handleToggleShare(f)}>
              {(f.isPublic ?? f.shared) && (
                <button
                  className="mf-share-top-btn"
                  title="Share"
                  onClick={e => { e.stopPropagation(); handleShare(f); }}
                >
                  <Share2 size={14} strokeWidth={2} />
                </button>
              )}

              {/* ── Prominent file thumbnail ── */}
              <div className="mf-card-thumb">
                <FileTypeThumbnail type={f.type} fileName={f.name} size="md" />
              </div>

              <div className="mf-card-info">
                <p className="mf-card-name" title={f.name}>{f.name}</p>
                <p className="mf-card-meta">{formatSize(f.size)} · {formatDate(f.uploadedAt || f.date)}</p>
              </div>

              <div className="mf-card-footer">
                <span
                  className={`badge ${(f.isPublic ?? f.shared) ? "badge-green-solid" : "badge-gray"} cursor-pointer flex items-center gap-1`}
                  onClick={(e) => { e.stopPropagation(); handleToggleShare(f); }}
                  title="Click or double-click card to toggle Private/Public"
                >
                  {(f.isPublic ?? f.shared) ? <LockOpen size={12} /> : <Lock size={12} color="#22c55e" />}
                  {(f.isPublic ?? f.shared) ? "Public" : "Private"}
                </span>
                <div className="mf-card-actions">
                  <ActionBtns
                    onDownload={() => handleDownload(f)}
                    onDelete={() => setDeleteModal({ id: f.id, name: f.name, type: f.type })}
                    onSee={() => handleSee(f)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ══ LIST VIEW ══ */}
      {!loading && filtered.length > 0 && viewMode === "list" && (
        <div className="mf-list">
          <div className="mf-list-header">
            <span>Name</span>
            <span>Size</span>
            <span>Status</span>
            <span>Date</span>
            <span>Actions</span>
          </div>

          {filtered.map((f) => (
            <div className="mf-list-row" key={f.id} onDoubleClick={() => handleToggleShare(f)}>
              {/* Name with thumbnail */}
              <div className="mf-list-name">
                <FileTypeThumbnail type={f.type} fileName={f.name} size="sm" />
                <span className="mf-list-name-text" title={f.name}>{f.name}</span>
              </div>

              {/* Size */}
              <span className="mf-list-cell">{formatSize(f.size)}</span>

              {/* Status */}
              <span className="flex items-center gap-2">
                <span
                  className={`badge ${(f.isPublic ?? f.shared) ? "badge-green-solid" : "badge-gray"} cursor-pointer flex items-center gap-1`}
                  onClick={(e) => { e.stopPropagation(); handleToggleShare(f); }}
                  title="Click or double-click row to toggle Private/Public"
                >
                  {(f.isPublic ?? f.shared) ? <LockOpen size={12} /> : <Lock size={12} color="#22c55e" />}
                  {(f.isPublic ?? f.shared) ? "Public" : "Private"}
                </span>
                {(f.isPublic ?? f.shared) && (
                  <button
                    className="mf-icon-action"
                    title="Share"
                    onClick={e => { e.stopPropagation(); handleShare(f); }}
                  >
                    <Share2 size={12} strokeWidth={2} />
                  </button>
                )}
              </span>

              {/* Date */}
              <span className="mf-list-cell">{formatDate(f.uploadedAt || f.date)}</span>

              {/* Actions */}
              <div className="mf-list-actions">
                <ActionBtns
                  onDownload={() => handleDownload(f)}
                  onDelete={() => setDeleteModal({ id: f.id, name: f.name, type: f.type })}
                  onSee={() => handleSee(f)}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Preview Modal ── */}
      {previewFile && (
        <div className="mf-modal-overlay" onClick={closePreview}>
          <div className="mf-modal-content" onClick={e => e.stopPropagation()}>
            <div className="mf-modal-header">
              <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                <FileTypeThumbnail type={previewFile.type} fileName={previewFile.name} size="sm" />
                <h2 className="mf-modal-title">{previewFile.name}</h2>
              </div>
              <button className="mf-modal-close" onClick={closePreview}>
                <X size={18} />
              </button>
            </div>
            <div className="mf-modal-body">
              {previewFile.mimeType?.startsWith('image/') ? (
                <img src={previewFile.url} alt={previewFile.name} className="mf-preview-img" />
              ) : previewFile.mimeType?.startsWith('video/') ? (
                <video src={previewFile.url} controls className="mf-preview-video" />
              ) : previewFile.mimeType === 'application/pdf' ? (
                <iframe src={previewFile.url} title={previewFile.name} className="mf-preview-pdf" />
              ) : previewFile.textContent !== null ? (
                <div className="mf-preview-text">
                  <pre>{previewFile.textContent}</pre>
                </div>
              ) : (
                <div className="mf-preview-fallback">
                  <FileTypeThumbnail type={previewFile.type} fileName={previewFile.name} size="lg" />
                  <p>Preview not available for this file type.</p>
                  <button className="mf-filter-btn active" style={{ marginTop: '20px' }} onClick={() => handleDownload(previewFile)}>
                    Download to View
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Share Modal ── */}
      {shareModal && (
        <div className="mf-modal-overlay" onClick={() => setShareModal(null)}>
          <div className="mf-share-modal" onClick={e => e.stopPropagation()}>
            <div className="mf-modal-header">
              <h2 className="mf-modal-title">
                <Share2 size={16} style={{ marginRight: 8, color: "#f97316", flexShrink: 0 }} />
                Share File
              </h2>
              <button className="mf-modal-close" onClick={() => setShareModal(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="mf-share-body">
              <p className="mf-share-filename">{shareModal.fileName}</p>

              <div className="mf-qr-wrap">
                <QRCodeSVG
                  value={shareModal.url}
                  size={180}
                  bgColor="#ffffff"
                  fgColor="#111827"
                  level="M"
                  includeMargin={true}
                />
              </div>

              <p className="mf-share-hint">Scan to open · or copy the link below</p>

              <div className="mf-share-link-row">
                <span className="mf-share-link-text">{shareModal.url}</span>
                <CopyButton text={shareModal.url} onCopy={copyToClipboard} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ── */}
      {deleteModal && (
        <div className="mf-modal-overlay" onClick={() => !deleting && setDeleteModal(null)}>
          <div className="mf-delete-modal" onClick={e => e.stopPropagation()}>
            <div className="mf-delete-body">
              <div className="mf-delete-icon">
                <Trash2 size={20} strokeWidth={2} />
              </div>
              <p className="mf-delete-heading">Are you sure you want to delete this file?</p>
              <p className="mf-delete-filename">"{deleteModal.name}"</p>
              <div className="mf-delete-actions">
                <button className="mf-delete-no-btn" onClick={() => setDeleteModal(null)} disabled={deleting}>
                  No
                </button>
                <button className="mf-delete-yes-btn" onClick={confirmDelete} disabled={deleting}>
                  {deleting ? <><Loader2 size={13} className="mf-spin" /> Deleting…</> : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default MyFiles;