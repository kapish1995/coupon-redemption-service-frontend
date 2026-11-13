import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BadgePercent, Users, Ticket, ReceiptText, LayoutDashboard, LogOut, UserRound, ChevronDown } from "lucide-react";
import { useAuth } from "../auth/AuthContext.jsx";
import { useState } from "react";

const adminLinks = [
  ["/admin/home", "Overview", LayoutDashboard],
  ["/admin/coupons", "Coupons", Ticket],
  ["/admin/users", "Customers", Users],
  ["/admin/redemptions", "Redemptions", ReceiptText],
];
const customerLinks = [
  ["/customer/redeem", "Redeem coupon", BadgePercent],
  ["/customer/redemptions", "My redemptions", ReceiptText],
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const links = user?.role === "Admin" ? adminLinks : customerLinks;
  const signOut = async () => { try { await logout(); } finally { navigate("/login", { replace: true }); } };
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><BadgePercent size={21}/></div><div><b>StyleKart</b><small>COUPON SERVICE</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{links.map(([to, label, Icon]) => <NavLink key={to} to={to} className={({isActive}) => `nav-link ${isActive ? "active" : ""}`}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="secure-note"><span className="secure-dot"/> Secure workspace <small>Role-protected access</small></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <div className="breadcrumb">StyleKart <span>/</span> {user?.role === "Admin" ? "Administration" : "Customer portal"}</div>
        <div className="profile-wrap">
          <button className="profile-button" onClick={() => setMenuOpen((v) => !v)}>
            <span className="avatar"><UserRound size={17}/></span><span className="profile-copy"><b>{user?.name || user?.email || "Account"}</b><small>{user?.role}</small></span><ChevronDown size={15}/>
          </button>
          {menuOpen && <div className="profile-menu"><button onClick={signOut}><LogOut size={16}/> Sign out</button></div>}
        </div>
      </header>
      <div className="content"><Outlet/></div>
      <footer className="footer">StyleKart Coupon Redemption Service <span>·</span> INR <span>·</span> IST (UTC+05:30)</footer>
    </main>
  </div>;
}
