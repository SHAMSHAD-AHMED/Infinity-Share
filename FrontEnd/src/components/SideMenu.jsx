import { NavLink } from "react-router-dom";
import { useUser, useClerk } from "@clerk/clerk-react";
import { useEffect, useRef } from "react";
import {
  LayoutDashboard,
  Upload,
  FolderOpen,
  ArrowLeftRight,
  CreditCard,
  LogOut,
} from "lucide-react";

import "./css/SideMenu.css";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/upload", icon: Upload, label: "Upload" },
  { to: "/my-files", icon: FolderOpen, label: "My Files" },
  { to: "/subscription", icon: CreditCard, label: "Subscription" },
  { to: "/transaction", icon: ArrowLeftRight, label: "Transactions" },
];

const SideMenu = () => {
  const { user } = useUser();
  const { signOut } = useClerk();
  const menuRef = useRef(null);

  useEffect(() => {
    const menu = menuRef.current;

    if (!menu) return;

    const moveGlow = (e) => {
      const rect = menu.getBoundingClientRect();

      menu.style.setProperty(
        "--cursor-x",
        `${e.clientX - rect.left}px`
      );

      menu.style.setProperty(
        "--cursor-y",
        `${e.clientY - rect.top}px`
      );
    };

    menu.addEventListener("mousemove", moveGlow);

    return () => {
      menu.removeEventListener("mousemove", moveGlow);
    };
  }, []);

  const handleSignOut = async () => {
    await signOut({ redirectUrl: "/" });
  };

  return (
    <aside ref={menuRef} className="sidemenu">

      {/* LOGO */}
      <NavLink to="/dashboard" className="sidemenu-logo">
        <img
          src="/logo.png"
          alt="InfinityShare"
          className="sidemenu-logo-icon"
        />

        <span className="sidemenu-logo-text">
          Infinity Share
        </span>
      </NavLink>

      {/* NAVIGATION */}
      <nav className="sidemenu-nav">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidemenu-link${isActive ? " active" : ""}`
            }
          >
            <Icon
              className="sidemenu-link-icon"
              size={18}
              strokeWidth={1.9}
            />

            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* USER */}
      {user && (
        <div className="sidemenu-user">
          <img
            src={user.imageUrl}
            alt="User Avatar"
            className="sidemenu-avatar"
          />

          <div className="sidemenu-user-info">
            <p className="sidemenu-user-name">
              {user.fullName || user.username || "User"}
            </p>

            <p className="sidemenu-user-plan">
              Free Plan
            </p>
          </div>

          <button
            className="sidemenu-logout-btn"
            onClick={handleSignOut}
            title="Sign out"
          >
            <LogOut size={15} strokeWidth={1.8} />
          </button>
        </div>
      )}
    </aside>
  );
};

export default SideMenu;