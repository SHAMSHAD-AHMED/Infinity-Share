import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import axios from "axios";
import { USER } from "../api/apiEndpoints.js";

// eslint-disable-next-line react-refresh/only-export-components
export const UserCreditContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useUserCredit = () => {
  const ctx = useContext(UserCreditContext);
  if (!ctx) throw new Error("useUserCredit must be used inside <UserCreditProvider>");
  return ctx;
};

const POLL_INTERVAL_MS = 30_000; // re-fetch every 30 seconds

export const UserCreditProvider = ({ children }) => {
  const { getToken, isSignedIn } = useAuth();
  const [credits, setCredits] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const fetchUserCredits = useCallback(async () => {
    if (!isSignedIn) return;
    setLoading(true);
    setError(null);
    try {
      const token    = await getToken();
      const response = await axios.get(USER.CREDITS, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const value =
        typeof response.data === "number"
          ? response.data
          : response.data?.credits ?? response.data?.balance ?? 0;
      setCredits(value);
    } catch (err) {
      console.error("Failed to fetch user credits:", err);
      setError(err?.response?.data?.message || "Failed to load credits");
    } finally {
      setLoading(false);
    }
  }, [getToken, isSignedIn]);

  // Fetch immediately when signed in
  useEffect(() => {
    fetchUserCredits();
  }, [fetchUserCredits]);

  // Poll every 30 seconds
  useEffect(() => {
    if (!isSignedIn) return;
    const timer = setInterval(fetchUserCredits, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isSignedIn, fetchUserCredits]);

  // Re-fetch when the user comes back to the tab
  useEffect(() => {
    const handleFocus = () => fetchUserCredits();
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [fetchUserCredits]);

  return (
    <UserCreditContext.Provider value={{ credits, loading, error, refetchCredits: fetchUserCredits }}>
      {children}
    </UserCreditContext.Provider>
  );
};
