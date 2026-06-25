import { UserButton } from "@clerk/clerk-react";
import { useLocation } from "react-router-dom";
import CreditDisplay from "./CreditDisplay.jsx";
import { useUserCredit } from "../context/UserCreditContext.jsx";
import "./css/Navbar.css";

const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/upload": "Upload File",
  "/my-files": "My Files",
  "/transaction": "Transactions",
  "/subscription": "Subscription",
};

const Navbar = () => {
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] ?? "Dashboard";
  const { credits, loading } = useUserCredit();

  return (
    <header className="navbar">
      <span className="navbar-title">{pageTitle}</span>

      <div className="navbar-actions">
        <CreditDisplay credits={credits} loading={loading} />

        <div className="navbar-user">
          <UserButton />
        </div>
      </div>
    </header>
  );
};

export default Navbar;