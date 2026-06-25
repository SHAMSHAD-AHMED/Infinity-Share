import { useState, useRef, useContext, useEffect, useCallback } from "react";
import DashboardLayout from "../layout/DashboardLayout.jsx";
import { useAuth, useUser } from "@clerk/clerk-react";
import { UserCreditContext } from "../context/UserCreditContext.jsx";
import { SUBSCRIPTION, PAYMENTS } from "../api/apiEndpoints.js";
import axios from "axios";
import "./css/Subscription.css";

const PLANS = [
  {
    name: "Pro",
    price: 500,
    period: "per month",
    description: "For individuals with daily needs",
    features: [
      "500 files upload",
      "Advanced file sharing",
      "30-day file retention",
      "Priority email support",
      "File analytics",
    ],
    cta: "Go Pro",
    highlighted: false,
  },
  {
    name: "Ultimate",
    price: 2000,
    period: "per month",
    description: "For business and production",
    features: [
      "20000 file upload",
      "Unlimited file sharing",
      "Unlimited file retention",
      "24/7 priority support",
      "Advanced analytics",
      "API access",
    ],
    cta: "Get Ultimate",
    highlighted: false,
  },
];

const CheckIcon = () => (
  <span className="pc-check">
    <svg viewBox="0 0 12 12" className="pc-check-svg">
      <polyline points="2,6 5,9 10,3" />
    </svg>
  </span>
);

const Subscription = () => {
  const [currentPlan, setCurrentPlan] = useState(null);
  const [billingHistory, setBillingHistory] = useState([]);
  const [processingPlan, setProcessingPlan] = useState(null);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [successModal, setSuccessModal] = useState(null);

  const { getToken } = useAuth();
  const { user } = useUser();
  const razorpayScriptRef = useRef(null);
  const { refetchCredits } = useContext(UserCreditContext);

  // ── Load Razorpay SDK ──────────────────────────────────────────────────────
  useEffect(() => {
    if (window.Razorpay) {
      setRazorpayLoaded(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setRazorpayLoaded(true);
    script.onerror = () =>
      setMessage({ text: "Failed to load payment gateway. Please refresh.", type: "error" });
    document.body.appendChild(script);
    razorpayScriptRef.current = script;

    return () => {
      if (razorpayScriptRef.current && document.body.contains(razorpayScriptRef.current)) {
        document.body.removeChild(razorpayScriptRef.current);
      }
    };
  }, []);

  // ── Fetch current subscription ─────────────────────────────────────────────
  const fetchCurrentSubscription = useCallback(async () => {
    try {
      const token = await getToken();
      const { data } = await axios.get(SUBSCRIPTION.CURRENT, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCurrentPlan(data);
    } catch {
      setCurrentPlan(null);
    }
  }, [getToken]);

  // ── Fetch billing history ──────────────────────────────────────────────────
  const fetchBillingHistory = useCallback(async () => {
    try {
      const token = await getToken();
      const { data } = await axios.get(SUBSCRIPTION.BILLING_HISTORY, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBillingHistory(Array.isArray(data) ? data : data?.history ?? []);
    } catch {
      setBillingHistory([]);
    }
  }, [getToken]);

  useEffect(() => {
    fetchCurrentSubscription();
    fetchBillingHistory();
  }, [fetchCurrentSubscription, fetchBillingHistory]);

  // ── Handle subscribe button ────────────────────────────────────────────────
  const handleSubscribe = async (plan) => {
    if (!razorpayLoaded) {
      setMessage({ text: "Payment gateway is still loading, please wait...", type: "error" });
      return;
    }

    setProcessingPlan(plan.name);
    setMessage({ text: "", type: "" });

    try {
      const token = await getToken();
      const amount = plan.price;

      // Step 1 — create order on backend
      const { data: orderData } = await axios.post(
        PAYMENTS.CREATE_ORDER,
        {
          planId: plan.name.toLowerCase(),
          period: "monthly",
          amount,
          currency: "INR",
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const { orderId, razorpayKeyId } = orderData;

      if (!orderId || !razorpayKeyId) {
        throw new Error("Invalid order response from server");
      }

      // Step 2 — open Razorpay checkout
      const options = {
        key: razorpayKeyId,
        amount: amount * 100, // paise
        currency: "INR",
        name: "Infinity Share",
        description: `${plan.name} Plan — monthly`,
        order_id: orderId,
        prefill: {
          name: user?.fullName || "",
          email: user?.primaryEmailAddress?.emailAddress || "",
        },
        theme: { color: "#3B82F6" },
        // UPI QR as a dedicated top block + all default methods below
        config: {
          display: {
            blocks: {
              upi_qr: {
                name: "Scan & Pay — UPI QR",
                instruments: [
                  { method: "upi", flow: "qr" },
                ],
              },
              upi_apps: {
                name: "UPI Apps & ID",
                instruments: [
                  { method: "upi", flow: "intent" },   // opens GPay / PhonePe / Paytm
                  { method: "upi", flow: "collect" },  // enter VPA manually
                ],
              },
            },
            sequence: ["block.upi_qr", "block.upi_apps"],
            preferences: { show_default_blocks: true }, // card, netbanking, wallet still shown
          },
        },

        // Step 3 — verify payment after success
        handler: async (razorpayResponse) => {
          try {
            await axios.post(
              PAYMENTS.VERIFY,
              {
                razorpay_order_id: razorpayResponse.razorpay_order_id,
                razorpay_payment_id: razorpayResponse.razorpay_payment_id,
                razorpay_signature: razorpayResponse.razorpay_signature,
                planId: plan.name.toLowerCase(),
                period: "monthly",
              },
              { headers: { Authorization: `Bearer ${token}` } }
            );

            setSuccessModal({
              planName: plan.name,
              credits: plan.name.toLowerCase() === "pro" ? 500 : 20000,
              amount: plan.price,
            });

            // Refresh subscription, credits, and billing history
            await Promise.all([
              fetchCurrentSubscription(),
              fetchBillingHistory(),
              refetchCredits(),
            ]);
          } catch (err) {
            setMessage({
              text: err.response?.data?.message || "Payment verification failed. Contact support.",
              type: "error",
            });
          } finally {
            setProcessingPlan(null);
          }
        },

        modal: {
          ondismiss: () => setProcessingPlan(null),
        },
      };

      const rzp = new window.Razorpay(options);

      rzp.on("payment.failed", (resp) => {
        setMessage({
          text: resp.error?.description || "Payment failed. Please try again.",
          type: "error",
        });
        setProcessingPlan(null);
      });

      rzp.open();
    } catch (err) {
      console.error("Subscription error:", err);
      setMessage({
        text: err.response?.data?.message || err.message || "Failed to initiate payment.",
        type: "error",
      });
      setProcessingPlan(null);
    }
  };

  // ── Derived plan list with current-plan state ──────────────────────────────
  const displayPlans = PLANS.map((plan) => {
    const isActive =
      currentPlan?.name?.toLowerCase() === plan.name.toLowerCase() ||
      currentPlan?.plan?.toLowerCase() === plan.name.toLowerCase();
    return {
      ...plan,
      isActive,
      cta: isActive ? "Current Plan" : plan.cta,
    };
  });

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">Subscription</h1>
        <p className="page-subtitle">Manage your plan and billing</p>
      </div>

      {/* Current plan banner — only shown when a paid plan is active */}
      {currentPlan && (
        <div className="tip-card subscription-banner">
          <div>
            <p className="subscription-banner-title">
              Current Plan: {currentPlan.plan ?? currentPlan.name}
            </p>
            <p className="subscription-banner-sub">
              {currentPlan.credits ?? ""} credits remaining
            </p>
          </div>
          <span className="badge badge-green">Active</span>
        </div>
      )}

      {/* Alert message */}
      {message.text && (
        <div
          className={`alert alert-${message.type === "success" ? "success" : "danger"}`}
          style={{ marginBottom: 20 }}
        >
          {message.text}
        </div>
      )}

      {/* Plan cards */}
      <div className="pricing-grid" style={{ maxWidth: "100%" }}>
        {displayPlans.map((plan) => {
          const isProcessing = processingPlan === plan.name;
          const disabled = plan.isActive || processingPlan !== null;

          return (
            <div
              key={plan.name}
              className={`pricing-card${plan.highlighted ? " pricing-card--hot" : ""}`}
            >
              {plan.highlighted && <div className="pricing-badge">Most Popular</div>}

              <div className="pc-name">{plan.name}</div>
              <div className="pc-desc">{plan.description}</div>

              <div className="pc-price">
                <span className={`pc-currency${plan.highlighted ? " pc-currency--accent" : ""}`}>
                  ₹
                </span>
                <span className={`pc-amount${plan.highlighted ? " pc-amount--accent" : ""}`}>
                  {plan.price.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="pc-period">{plan.period}</div>

              <div className="pc-divider" />

              <ul className="pc-features">
                {plan.features.map((f) => (
                  <li key={f}>
                    <CheckIcon />
                    {f}
                  </li>
                ))}
              </ul>

              <button
                className={`pc-cta${plan.highlighted ? " pc-cta--solid" : " pc-cta--outline"}`}
                disabled={disabled}
                style={disabled ? { opacity: 0.45, cursor: "default" } : {}}
                onClick={() => !disabled && handleSubscribe(plan)}
              >
                {isProcessing ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        border: "2px solid currentColor",
                        borderTopColor: "transparent",
                        borderRadius: "50%",
                        display: "inline-block",
                        animation: "spin 0.7s linear infinite",
                      }}
                    />
                    Processing...
                  </span>
                ) : (
                  plan.cta
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Billing history — only shown when there are transactions */}
      {billingHistory.length > 0 && (
        <div className="card subscription-billing-history">
          <p className="subscription-billing-history-title">Billing History</p>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ color: "#6b7280", textAlign: "left" }}>
                <th style={{ padding: "8px 12px" }}>Date</th>
                <th style={{ padding: "8px 12px" }}>Plan</th>
                <th style={{ padding: "8px 12px" }}>Amount</th>
                <th style={{ padding: "8px 12px" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {billingHistory.map((item, i) => (
                <tr key={item.id ?? i} style={{ borderTop: "1px solid #1f2937" }}>
                  <td style={{ padding: "8px 12px", color: "#9ca3af" }}>
                    {item.date ? new Date(item.date).toLocaleDateString("en-IN") : "—"}
                  </td>
                  <td style={{ padding: "8px 12px", color: "#f3f4f6" }}>{item.plan ?? "—"}</td>
                  <td style={{ padding: "8px 12px", color: "#f3f4f6" }}>
                    {item.amount ? `₹${item.amount.toLocaleString("en-IN")}` : "—"}
                  </td>
                  <td style={{ padding: "8px 12px" }}>
                    <span
                      className={`badge ${item.status === "SUCCESS" || item.status === "success" || item.status === "paid" ? "badge-green" : "badge-orange"}`}
                    >
                      {item.status ?? "—"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {/* Spinner keyframe */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }

        .success-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.65);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          animation: fadeIn 0.2s ease;
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

        .success-modal {
          background: #111827;
          border: 1px solid #1f2937;
          border-radius: 16px;
          padding: 40px 36px 32px;
          max-width: 420px;
          width: 90%;
          text-align: center;
          animation: slideUp 0.25s ease;
          position: relative;
        }
        @keyframes slideUp {
          from { transform: translateY(24px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }

        .success-modal-icon {
          font-size: 56px;
          line-height: 1;
          margin-bottom: 16px;
        }
        .success-modal-title {
          font-size: 22px;
          font-weight: 700;
          color: #f9fafb;
          margin: 0 0 8px;
        }
        .success-modal-plan {
          font-size: 28px;
          font-weight: 800;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin: 0 0 6px;
        }
        .success-modal-sub {
          font-size: 13px;
          color: #6b7280;
          margin: 0 0 24px;
        }
        .success-modal-credits {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #1f2937;
          border-radius: 10px;
          padding: 10px 20px;
          font-size: 14px;
          color: #d1d5db;
          margin-bottom: 28px;
        }
        .success-modal-credits strong {
          color: #f9fafb;
          font-size: 18px;
        }
        .success-modal-btn {
          width: 100%;
          padding: 12px;
          border-radius: 10px;
          border: none;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6);
          color: #fff;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: opacity 0.15s;
        }
        .success-modal-btn:hover { opacity: 0.88; }
      `}</style>

      {/* Purchase success modal */}
      {successModal && (
        <div className="success-modal-overlay" onClick={() => setSuccessModal(null)}>
          <div className="success-modal" onClick={(e) => e.stopPropagation()}>
            <div className="success-modal-icon">🎉</div>
            <p className="success-modal-title">Payment Successful!</p>
            <p className="success-modal-plan">{successModal.planName} Plan</p>
            <p className="success-modal-sub">
              ₹{successModal.amount.toLocaleString("en-IN")} charged · monthly billing
            </p>
            <div className="success-modal-credits">
              <span>🪙</span>
              <span><strong>{successModal.credits.toLocaleString("en-IN")}</strong> credits added to your account</span>
            </div>
            <button className="success-modal-btn" onClick={() => setSuccessModal(null)}>
              Start Using {successModal.planName}
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Subscription;
