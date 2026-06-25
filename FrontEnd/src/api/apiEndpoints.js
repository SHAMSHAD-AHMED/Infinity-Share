/**
 * API Endpoints — InfinityShare
 * Central source of truth for all backend API URLs.
 *
 * Base URL is read from the environment variable VITE_API_BASE_URL.
 * Fallback: http://localhost:8080
 *
 * Usage:
 *   import { FILES, USER } from "../api/apiEndpoints";
 *   axios.get(FILES.MY_FILES)
 *   axios.get(FILES.DOWNLOAD(file.id))
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const V1 = `${BASE_URL}/api/v1`;

/* ─────────────────────────────────────────
   FILES
───────────────────────────────────────── */
export const FILES = {
  /** GET — fetch all files belonging to the current user */
  MY_FILES: `${V1}/files/my`,

  /** GET — download / preview a file by ID (requires auth — owner only for private files) */
  DOWNLOAD: (fileId) => `${V1}/files/download/${fileId}`,

  /** GET — download a public file without auth */
  PUBLIC_DOWNLOAD: (fileId) => `${V1}/files/public-download/${fileId}`,

  /** DELETE — permanently delete a file by ID */
  DELETE: (fileId) => `${V1}/files/${fileId}`,

  /** PATCH — toggle public/private visibility of a file */
  TOGGLE_PUBLIC: (fileId) => `${V1}/files/${fileId}/toggle-public`,

  /** POST — upload a new file */
  UPLOAD: `${V1}/files/upload`,

  /** GET — fetch a single file's metadata by ID */
  GET_BY_ID: (fileId) => `${V1}/files/${fileId}`,

};

/* ─────────────────────────────────────────
   USER / CREDITS
───────────────────────────────────────── */
export const USER = {
  /** GET — fetch the current user's credit balance */
  CREDITS: `${V1}/users/credits`,

  /** GET — fetch the current user's profile */
  PROFILE: `${V1}/user/profile`,

  /** PATCH — update the current user's profile */
  UPDATE_PROFILE: `${V1}/user/profile`,
};

/* ─────────────────────────────────────────
   PAYMENTS
───────────────────────────────────────── */
export const PAYMENTS = {
  /** POST — verify Razorpay payment */
  VERIFY: `${V1}/payments/verify-payment`,

  /** POST — create Razorpay order */
  CREATE_ORDER: `${V1}/payments/create-order`,

  /** GET — fetch payment status */
  STATUS: (paymentId) => `${V1}/payments/status/${paymentId}`,
};

/* ─────────────────────────────────────────
   SUBSCRIPTION / BILLING
───────────────────────────────────────── */
export const SUBSCRIPTION = {
  /** GET — fetch available plans */
  PLANS: `${V1}/subscription/plans`,

  /** GET — fetch the current user's active subscription */
  CURRENT: `${V1}/subscription/current`,

  /** POST — create / upgrade a subscription */
  SUBSCRIBE: `${V1}/subscription/subscribe`,

  /** POST — cancel the current subscription */
  CANCEL: `${V1}/subscription/cancel`,

  /** GET — fetch billing / payment history */
  BILLING_HISTORY: `${V1}/subscription/billing-history`,
};

/* ─────────────────────────────────────────
   TRANSACTIONS
───────────────────────────────────────── */
export const TRANSACTIONS = {
  /** GET — fetch all transactions for the current user */
  LIST: `${V1}/transactions`,

  /** GET — fetch a single transaction by ID */
  GET_BY_ID: (txId) => `${V1}/transactions/${txId}`,
};

/* ─────────────────────────────────────────
   SHARED / PUBLIC FILES
───────────────────────────────────────── */
export const SHARE = {
  /** GET — fetch a publicly shared file by ID (no auth required) */
  PUBLIC_FILE: (fileId) => `${V1}/share/${fileId}`,
};
