import { useState, useEffect, useCallback } from "react";
import DashboardLayout from "../layout/DashboardLayout.jsx";
import { useAuth } from "@clerk/clerk-react";
import { TRANSACTIONS } from "../api/apiEndpoints.js";
import axios from "axios";

/* ── helpers ──────────────────────────────────────────────────────────────── */
const formatDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const formatTime = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
};

const statusColor = (s = "") => {
  const v = s.toUpperCase();
  if (v === "SUCCESS") return { bg: "#052e16", color: "#4ade80", border: "#166534" };
  if (v === "FAILED")  return { bg: "#2d0a0a", color: "#f87171", border: "#7f1d1d" };
  return                       { bg: "#1c1a07", color: "#facc15", border: "#713f12" };
};

const planLabel = (p = "") => {
  const v = p.toUpperCase();
  if (v === "PRO")     return { label: "Pro",     color: "#60a5fa" };
  if (v === "ULTIMATE") return { label: "Ultimate", color: "#a78bfa" };
  return                       { label: p || "—",  color: "#9ca3af" };
};

/* ── component ────────────────────────────────────────────────────────────── */
const Transaction = () => {
  const { getToken } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getToken();
      const { data } = await axios.get(TRANSACTIONS.LIST, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTransactions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load transactions.");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">Transactions</h1>
        <p className="page-subtitle">Your complete payment history</p>
      </div>

      {/* States */}
      {loading && (
        <div style={{ textAlign: "center", padding: "60px 0", color: "#6b7280" }}>
          <div style={{
            width: 32, height: 32, border: "3px solid #374151",
            borderTopColor: "#3b82f6", borderRadius: "50%",
            animation: "txSpin 0.7s linear infinite",
            margin: "0 auto 12px",
          }} />
          Loading transactions…
        </div>
      )}

      {!loading && error && (
        <div style={{
          background: "#2d0a0a", border: "1px solid #7f1d1d",
          borderRadius: 10, padding: "14px 18px", color: "#f87171", fontSize: 13,
        }}>
          {error}
        </div>
      )}

      {!loading && !error && transactions.length === 0 && (
        <div style={{ textAlign: "center", padding: "80px 0", color: "#4b5563" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🧾</div>
          <p style={{ fontSize: 15, color: "#6b7280" }}>No transactions yet.</p>
          <p style={{ fontSize: 13, color: "#4b5563", marginTop: 4 }}>
            Your payment history will appear here after your first purchase.
          </p>
        </div>
      )}

      {!loading && !error && transactions.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {transactions.map((tx, i) => {
            const sc = statusColor(tx.status);
            const pl = planLabel(tx.planId);

            return (
              <div
                key={tx.id ?? i}
                style={{
                  background: "#0f172a",
                  border: "1px solid #1e293b",
                  borderRadius: 12,
                  padding: "16px 20px",
                  display: "grid",
                  gridTemplateColumns: "1.6fr 1fr 1fr 1.4fr 1fr 1.8fr",
                  alignItems: "center",
                  gap: 12,
                  fontSize: 13,
                }}
              >
                {/* Date & Time */}
                <div>
                  <p style={{ color: "#f1f5f9", fontWeight: 600, marginBottom: 2 }}>
                    {formatDate(tx.transactionDate)}
                  </p>
                  <p style={{ color: "#64748b", fontSize: 12 }}>
                    {formatTime(tx.transactionDate)}
                  </p>
                </div>

                {/* Plan */}
                <div>
                  <p style={{ color: "#94a3b8", fontSize: 11, marginBottom: 2 }}>PLAN</p>
                  <p style={{ color: pl.color, fontWeight: 700, fontSize: 14 }}>
                    {pl.label}
                  </p>
                </div>

                {/* Amount */}
                <div>
                  <p style={{ color: "#94a3b8", fontSize: 11, marginBottom: 2 }}>AMOUNT</p>
                  <p style={{ color: "#f1f5f9", fontWeight: 600 }}>
                    ₹{(tx.amount ?? 0).toLocaleString("en-IN")}
                  </p>
                </div>

                {/* Credits Added */}
                <div>
                  <p style={{ color: "#94a3b8", fontSize: 11, marginBottom: 2 }}>CREDITS ADDED</p>
                  <p style={{ color: "#fbbf24", fontWeight: 600 }}>
                    {tx.creditsAdded > 0
                      ? `+${tx.creditsAdded.toLocaleString("en-IN")} 🪙`
                      : "—"}
                  </p>
                </div>

                {/* Status */}
                <div>
                  <p style={{ color: "#94a3b8", fontSize: 11, marginBottom: 2 }}>STATUS</p>
                  <span style={{
                    display: "inline-block",
                    padding: "3px 10px",
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.04em",
                    background: sc.bg,
                    color: sc.color,
                    border: `1px solid ${sc.border}`,
                  }}>
                    {(tx.status ?? "—").toUpperCase()}
                  </span>
                </div>

                {/* Payment ID */}
                <div style={{ minWidth: 0 }}>
                  <p style={{ color: "#94a3b8", fontSize: 11, marginBottom: 2 }}>PAYMENT ID</p>
                  <p style={{
                    color: "#475569",
                    fontSize: 11,
                    fontFamily: "monospace",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                    title={tx.paymentId ?? "—"}
                  >
                    {tx.paymentId ?? "—"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>{`@keyframes txSpin { to { transform: rotate(360deg); } }`}</style>
    </DashboardLayout>
  );
};

export default Transaction;
