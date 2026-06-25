import { useUser } from "@clerk/clerk-react";
import Navbar from "../components/Navbar.jsx";
import SideMenu from "../components/SideMenu.jsx";
import "./css/DashboardLayout.css";

const DashboardLayout = ({ children }) => {
  const { user, isLoaded } = useUser();

  if (!isLoaded) {
    return <div className="dashboard-loading">Loading…</div>;
  }

  if (!user) return null;

  return (
    <div className="dashboard-layout">
      <SideMenu />
      <div className="dashboard-layout-main">
        <Navbar />
        <main className="dashboard-layout-content">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
