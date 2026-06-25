import { Coins, Loader2 } from "lucide-react";
import "./css/CreditDisplay.css";

const CreditDisplay = ({ credits = 0, loading = false }) => {
  return (
    <div className="credit-display" title="Your credit balance">
      <span className="credit-icon-wrap">
        {loading
          ? <Loader2 size={14} strokeWidth={2} className="credit-spinner" />
          : <Coins   size={14} strokeWidth={2} />
        }
      </span>
      <span className="credit-label">Credits</span>
      <span className="credit-value">
        {loading ? "—" : credits.toLocaleString()}
      </span>
    </div>
  );
};

export default CreditDisplay;
