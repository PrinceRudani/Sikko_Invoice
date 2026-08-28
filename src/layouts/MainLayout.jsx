// src/layouts/MainLayout.jsx
import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLE_LABELS, ROLES } from "../utils/rolePermissions";

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: "dashboard" },
  { key: "invoices", label: "Invoices", icon: "invoices" },
  { key: "customers", label: "Customers", icon: "customers" },
  { key: "vendors", label: "Vendors", icon: "vendors" },
  { key: "products", label: "Products", icon: "products" },
  { key: "reports", label: "Reports", icon: "reports" },
  { key: "settings", label: "Settings", icon: "settings" },
  { key: "users", label: "Users", icon: "users", adminOnly: true },
];

// Fixed pixel constants used by both mobile top bar and sidebar so the two
// never drift out of sync (this was the root cause of the old layout's
// mismatched offsets between `h-12 sm:h-14` and `top-12 sm:top-14`, etc.)
const TOPBAR_H = "h-14"; // 56px
const SIDEBAR_W_MOBILE = "w-[240px]";
const SIDEBAR_W_DESKTOP = "md:w-[230px]";

function NavIcon({ type, active }) {
  const cls = `w-5 h-5 flex-shrink-0 transition-all duration-300`;
  const color = active ? "white" : "currentColor";
  switch (type) {
    case "dashboard":
      return (<svg className={cls} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>);
    case "invoices":
      return (<svg className={cls} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>);
    case "customers":
      return (<svg className={cls} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>);
    case "vendors":
      return (<svg className={cls} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}><rect x="3" y="7" width="7" height="10" rx="1"/><rect x="14" y="7" width="7" height="10" rx="1"/><path d="M6 17v2h12v-2M9 3v4M15 3v4"/></svg>);
    case "products":
      return (<svg className={cls} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>);
    case "reports":
      return (<svg className={cls} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>);
    case "settings":
      return (<svg className={cls} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>);
    case "users":
      return (<svg className={cls} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>);
    default: return null;
  }
}

export default function MainLayout({ activePage, onNavigate }) {
  const { user, logout, getRoleLabel } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close the mobile drawer automatically when the viewport crosses into
  // the desktop breakpoint, so it can't be left open-but-hidden.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const handleChange = (e) => {
      if (e.matches) setIsMobileMenuOpen(false);
    };
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  // Lock body scroll while the mobile drawer is open, and close on Escape.
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e) => {
      if (e.key === "Escape") setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isMobileMenuOpen]);

  const handleLogout = () => { logout(); navigate("/login"); };
  const displayName = user?.name || "User";
  const userRole = user?.role || "sales";
  const roleLabel = ROLE_LABELS[userRole] || getRoleLabel();

  const roleBadgeColor = {
    admin: "text-indigo-500",
    accountant: "text-emerald-500",
    sales: "text-amber-500",
  }[userRole] || "text-gray-400";

  const handleNavClick = (key) => {
    onNavigate(key);
    setIsMobileMenuOpen(false); // Auto close menu on mobile
  };

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (item.adminOnly && userRole !== ROLES.ADMIN && userRole !== ROLES.SUPER_ADMIN) return false;
    // Accountant: only Dashboard, Invoices, Settings
    if (userRole === ROLES.ACCOUNTANT && !["dashboard", "invoices", "settings"].includes(item.key)) return false;
    // Sales: only invoice-related sections remain visible; customer/product masters are admin-only
    if (userRole === ROLES.SALES && ["customers", "products", "vendors"].includes(item.key)) return false;
    return true;
  });

  return (
    // Single height source of truth (100dvh) for every breakpoint — avoids
    // the old mix of `min-h-[100dvh]` on mobile vs `md:fixed md:inset-0
    // md:h-screen`, which made the two breakpoints behave inconsistently.
    <div className="h-[100dvh] w-full flex flex-col bg-slate-50 overflow-hidden">
      {/* Mobile Top Bar */}
      <header className={`md:hidden flex-none ${TOPBAR_H} bg-white border-b border-gray-200 z-40 flex items-center justify-between px-3 shadow-sm`}>
        <div className="flex items-center gap-2 min-w-0">
          <img src="/sikko.png" alt="Sikko" className="w-7 h-7 object-contain flex-shrink-0" />
          <span className="font-bold text-gray-800 uppercase tracking-widest text-xs truncate">Sikko</span>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen((v) => !v)}
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMobileMenuOpen}
          className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors flex-shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isMobileMenuOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </header>

      {/* Main Layout Row */}
      <div className="flex flex-1 min-h-0 w-full overflow-hidden relative">
        {/* Mobile Menu Backdrop */}
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
          className={`md:hidden fixed inset-x-0 bottom-0 top-14 bg-gray-900/50 backdrop-blur-sm z-40 transition-opacity duration-300
            ${isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        />

        {/* SIDEBAR — static flex child on desktop (md+), slide-in drawer on mobile.
            Using translate-x for the mobile open/close state (instead of the old
            width:0 <-> fixed-width + position:fixed toggling) gives a smooth,
            GPU-accelerated animation and keeps the element's box model stable. */}
        <aside
          className={`
            ${SIDEBAR_W_MOBILE} ${SIDEBAR_W_DESKTOP}
            fixed md:static inset-y-0 left-0 top-14 md:top-0
            z-50 md:z-auto
            flex-shrink-0 flex flex-col
            bg-gradient-to-b from-white via-white to-slate-50
            border-r border-gray-200
            shadow-2xl md:shadow-sm
            transition-transform duration-300 ease-in-out
            ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0
          `}
        >
          {/* Logo */}
          <div className="flex flex-col items-center pt-6 pb-5 px-3 relative flex-shrink-0">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-200/30 to-purple-200/30 rounded-2xl blur-lg" />
              <div className="relative w-14 h-14 rounded-2xl overflow-hidden shadow-lg border-2 border-indigo-100 bg-white p-2 hover:shadow-xl transition-all duration-300">
                <img src="/sikko.png" alt="Sikko Industries" className="w-full h-full object-contain" />
              </div>
            </div>
            <span className="text-[9px] font-extrabold text-indigo-700 mt-3 tracking-[0.2em] uppercase truncate drop-shadow-sm">Sikko</span>
            <span className="text-[7px] font-semibold text-gray-400 tracking-widest uppercase mt-0.5">Industries</span>
          </div>

          {/* Divider */}
          <div className="mx-4 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent flex-shrink-0" />

          {/* Nav — scrolls independently if the list ever grows taller than the viewport */}
          <nav className="px-2.5 py-2 space-y-0.5 overflow-y-auto min-h-0">
            {visibleNavItems.map((item) => {
              const active = activePage === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => handleNavClick(item.key)}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all duration-300 text-left relative btn-press group min-h-10 overflow-hidden
                    ${active
                      ? "bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-300/50 scale-100"
                      : "text-gray-600 hover:text-indigo-600 hover:bg-indigo-50/80"
                    }`}
                  title={item.label}
                >
                  {/* Animated background */}
                  <div className={`absolute inset-0 transition-all duration-300 ${active ? 'opacity-100' : 'opacity-0 group-hover:opacity-5'} bg-gradient-to-r from-indigo-600/10 to-purple-600/10`} />

                  {/* Left accent line */}
                  {active && <span className="absolute left-0 top-0 bottom-0 w-1 bg-white/40 rounded-r-full" />}

                  {/* Icon */}
                  <div className={`flex-shrink-0 transition-all duration-300 ${active ? 'scale-110' : 'group-hover:scale-110'}`}>
                    <NavIcon type={item.icon} active={active} />
                  </div>

                  {/* Label */}
                  <span className="flex-1 min-w-0  truncate font-medium tracking-tight">{item.label}</span>

                  {/* Right indicator for active */}
                  {active && (
                    <div className="flex-shrink-0 w-2 h-2 rounded-full bg-white/60 shadow-sm" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Spacer */}
          <div className="flex-1 min-h-2" />

          {/* Divider */}
          <div className="mx-4 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent flex-shrink-0" />

          {/* User Profile */}
          <div className="p-1.5 pb-2 space-y-1 flex-shrink-0">
            {/* User Card */}
            <div className="group relative">
              <div className="relative rounded-lg overflow-hidden border border-indigo-200/60 group-hover:border-indigo-300 bg-gradient-to-br from-indigo-50 via-white to-purple-50/50 p-2 transition-all duration-300 shadow-sm group-hover:shadow-md">
                <div className="relative flex items-center gap-2">
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md relative">
                      {displayName[0]?.toUpperCase() || "U"}
                      <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 border border-white shadow-sm" />
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-bold text-gray-900 truncate leading-tight">
                      {displayName}
                    </div>
                    <div className={`text-[8px] font-bold uppercase tracking-widest truncate ${roleBadgeColor}`}>
                      ⬡ {roleLabel}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              title="Logout"
              className="w-full group flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-gray-200/80 hover:border-indigo-300 bg-white hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 text-gray-600 hover:text-indigo-600 transition-all duration-300 text-[10px] font-semibold active:scale-95 shadow-sm hover:shadow-md relative overflow-hidden min-h-9"
            >
              <svg className="w-3.5 h-3.5 flex-shrink-0 transition-all duration-300 group-hover:scale-110" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
              </svg>
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* CONTENT — a plain flex sibling of the sidebar now, so no fixed-position
            offset hacks (e.g. `md:pl-[230px]`) are needed to avoid overlap. */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          <div
            key={activePage}
            className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden content-area w-full page-transition pb-[env(safe-area-inset-bottom)]"
          >
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
 