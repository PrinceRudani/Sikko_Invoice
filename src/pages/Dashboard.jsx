import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { canViewInvoice, ROLES } from "../utils/rolePermissions";
import { validatePhoneInput } from "../utils/phoneValidation";
import InvoiceStatusChart from "../components/dashboard/InvoiceStatusChart";

// Reusable Custom Dropdown Component
function CustomDropdown({ options, value, onChange, placeholder }) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const dropRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (!dropRef.current?.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const dropdownHeight = 300; // approximate max-h-72
      
      // Open upward if not enough space below
      if (spaceBelow < dropdownHeight && spaceAbove > spaceBelow) {
        setOpenUp(true);
      } else {
        setOpenUp(false);
      }
    }
  }, [isOpen]);

  return (
    <div className="relative" ref={dropRef}>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2.5 rounded-lg text-sm bg-white text-left font-medium text-gray-700 flex items-center justify-between transition-all border-2"
        style={{
          borderColor: isOpen ? "#4f46e5" : "#e5e7eb",
          boxShadow: isOpen ? "0 0 0 3px rgba(79, 70, 229, 0.1)" : "none",
        }}
      >
        <span className={value ? "text-gray-900 font-semibold" : "text-gray-500"}>{value || placeholder}</span>
        <svg className={`w-5 h-5 text-indigo-600 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path d="M19 9l-7 7-7-7"/>
        </svg>
      </button>
      {isOpen && (
        <div 
          className={`absolute left-0 right-0 w-full bg-white rounded-xl shadow-2xl z-50 max-h-72 overflow-y-auto border border-gray-100 ${openUp ? 'bottom-full mb-2 origin-bottom animate-dropdown-up' : 'top-full mt-2 origin-top animate-dropdown-down'} will-change-transform`}
        >
          <button
            onClick={() => {
              onChange("");
              setIsOpen(false);
            }}
            className="w-full text-left px-4 py-3 text-sm text-gray-600 hover:bg-indigo-50 border-b border-gray-100 font-medium transition-colors"
          >
            {placeholder}
          </button>
          {options.map((opt, idx) => (
            <button
              key={opt}
              onClick={() => {
                onChange(opt);
                setIsOpen(false);
              }}
              className={`w-full text-left px-4 py-3 text-sm font-medium transition-all ${
                value === opt
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-gray-700 hover:bg-indigo-50 hover:text-indigo-700"
              } ${idx < options.length - 1 ? "border-b border-gray-50" : ""}`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 modal-backdrop flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white p-6 rounded-2xl w-full max-w-md shadow-2xl animate-scale-in">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-800">{title}</h2>
          <button onClick={onClose} className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
function AddCustModal({ open, onClose, onSave }) {
  const [f, setF] = useState({ name: "", phone: "", address: "", gst: "" });
  const h = (e) => {
    let value = e.target.value;
    // Apply phone validation if it's a phone field
    if (e.target.name === "phone") {
      value = validatePhoneInput(value);
    }
    setF({ ...f, [e.target.name]: value });
  };
  const inp = "w-full border border-gray-200 px-3 py-2.5 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition-all";
  return (
    <Modal open={open} onClose={onClose} title="Add Customer">
      <div className="space-y-3.5">
        <div><label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Name *</label><input name="name" value={f.name} onChange={h} placeholder="ABC Enterprises" className={inp}/></div>
        <div><label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Phone</label><input name="phone" value={f.phone} onChange={h} placeholder="9876543210" maxLength="10" className={inp}/></div>
        <div><label className="block text-xs font-semibold text-gray-500 uppercase mb-1">GST No.</label><input name="gst" value={f.gst} onChange={h} placeholder="27AAAAA0000A1Z5" className={inp}/></div>
        <div><label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Address</label><textarea name="address" value={f.address} onChange={h} rows={2} placeholder="12, Industrial Area" className={inp + " resize-none"}/></div>
      </div>
      <div className="flex gap-3 mt-5">
        <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 font-medium transition-colors">Cancel</button>
        <button onClick={() => { if (!f.name.trim()) return; onSave(f); setF({ name: "", phone: "", address: "", gst: "" }); }} disabled={!f.name.trim()} className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors">Add Customer</button>
      </div>
    </Modal>
  );
}
function AddProdModal({ open, onClose, onSave }) {
  const [f, setF] = useState({ name: "", hsn: "", price: "", unit: "", category: "" });
  const h = (e) => setF({ ...f, [e.target.name]: e.target.value });
  const inp = "w-full border border-gray-200 px-3 py-2.5 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition-all";
  const units = ["Per Ltr", "Per Kg", "Per Pack", "Per Piece", "Per Bag", "Per Tube", "Per Bottle"];
  const categories = ["Organic Certified", "Sticking Agent", "Bio Fertilizer", "Pesticide", "Fungicide", "Herbicide", "PGR", "Organic Fertilizer", "Chemical Fertilizer", "Soil Conditioner", "Sprayer", "Household"];
  
  return (
    <Modal open={open} onClose={onClose} title="Add Product">
      <div className="space-y-3.5">
        <div><label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Product Name *</label><input name="name" value={f.name} onChange={h} placeholder="Organic Fertilizers" className={inp}/></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div><label className="block text-xs font-semibold text-gray-500 uppercase mb-1">HSN</label><input name="hsn" value={f.hsn} onChange={h} placeholder="3101" className={inp}/></div>
          <div><label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Price *</label><input name="price" value={f.price} onChange={h} type="number" placeholder="1200" className={inp}/></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div><label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Unit</label><CustomDropdown options={units} value={f.unit} onChange={(val) => setF({...f, unit: val})} placeholder="Select unit"/></div>
          <div><label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Category</label><CustomDropdown options={categories} value={f.category} onChange={(val) => setF({...f, category: val})} placeholder="Select category"/></div>
        </div>
      </div>
      <div className="flex gap-3 mt-5">
        <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 font-medium transition-colors">Cancel</button>
        <button onClick={() => { if (!f.name.trim() || !f.price) return; onSave({ ...f, price: parseFloat(f.price) }); setF({ name: "", hsn: "", price: "", unit: "", category: "" }); }} disabled={!f.name.trim() || !f.price} className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors">Add Product</button>
      </div>
    </Modal>
  );
}

/* Arc helper for donut */
function mkArc(cx, cy, r, startPct, endPct) {
  const s = (startPct / 100) * 360 - 90, e = (endPct / 100) * 360 - 90;
  const sr = s * Math.PI / 180, er = e * Math.PI / 180;
  return `M ${cx + r * Math.cos(sr)} ${cy + r * Math.sin(sr)} A ${r} ${r} 0 ${endPct - startPct > 50 ? 1 : 0} 1 ${cx + r * Math.cos(er)} ${cy + r * Math.sin(er)}`;
}

const COLORS = ["bg-yellow-500", "bg-purple-500", "bg-green-500", "bg-red-500", "bg-blue-500"];
const BAR_COLORS = ["bg-yellow-400", "bg-purple-400", "bg-green-400", "bg-red-400", "bg-blue-400"];

export default function Dashboard() {
  const navigate = useNavigate();
  const nav = (k) => navigate(k === "dashboard" ? "/" : `/${k}`);
  const { customers, products, invoices, addCustomer, addProduct } = useAppContext();
  const { user } = useAuth();
  const hideQuickActions = user?.role === ROLES.ACCOUNTANT || user?.role === ROLES.SALES;
  const [addCustOpen, setAddCustOpen] = useState(false);
  const [addProdOpen, setAddProdOpen] = useState(false);

  // ── Top bar state ──
  const [searchQ, setSearchQ] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [showCal, setShowCal] = useState(false);
  const today = new Date();
  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split("T")[0];
  const lastOfMonth  = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split("T")[0];
  const [dateFrom, setDateFrom] = useState(firstOfMonth);
  const [dateTo,   setDateTo]   = useState(lastOfMonth);
  const searchRef = useRef(null);

  // Close panels on outside click
  useEffect(() => {
    const h = (e) => {
      if (!e.target.closest("[data-panel]")) {
        setShowSearch(false); setShowNotif(false); setShowCal(false);
      }
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  // Search results across invoices, customers, products
  const searchResults = searchQ.trim().length < 2 ? [] : [
    ...invoices
      .filter(inv => (inv.invoiceNo||"").toLowerCase().includes(searchQ.toLowerCase()) || (inv.client?.name||"").toLowerCase().includes(searchQ.toLowerCase()))
      .slice(0, 3)
      .map(inv => ({ type: "invoice", icon: "📄", label: inv.invoiceNo, sub: inv.client?.name || "—", amt: `₹${(inv.grandTotal||0).toLocaleString("en-IN")}`, action: () => navigate(`/invoices/edit?id=${inv.id}`) })),
    ...customers
      .filter(c => c.name.toLowerCase().includes(searchQ.toLowerCase()) || c.phone?.includes(searchQ))
      .slice(0, 3)
      .map(c => ({ type: "customer", icon: "👤", label: c.name, sub: c.phone || c.address || "—", action: () => navigate("/customers") })),
    ...products
      .filter(p => p.name.toLowerCase().includes(searchQ.toLowerCase()))
      .slice(0, 3)
      .map(p => ({ type: "product", icon: "📦", label: p.name, sub: p.category || "—", amt: `₹${p.price}`, action: () => navigate("/products") })),
  ];

  // Filter all invoices by viewing permission (Sales users only see their own)
  const viewableInvoices = invoices.filter(inv => canViewInvoice(user, inv));

  // Notifications from recent invoices
  const notifications = viewableInvoices.slice(-8).reverse().map(inv => ({
    id: inv.id,
    icon: inv.status === "CONFIRMED" ? "✅" : inv.status === "CANCELLED" ? "❌" : "📋",
    title: `Invoice ${inv.invoiceNo}`,
    sub: `${inv.client?.name || "—"} · ₹${(inv.grandTotal||0).toLocaleString("en-IN")}`,
    time: inv.date ? new Date(inv.date).toLocaleDateString("en-IN", { day:"numeric", month:"short" }) : "—",
    status: inv.status,
    action: () => navigate(`/invoices/edit?id=${inv.id}`),
  }));

  const fmtDate = (d) => d ? new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" }) : "—";

  // Filter invoices by selected date range (for chart + recent table)
  const filteredInvoices = viewableInvoices.filter(inv => {
    if (!inv.date) return true;
    return inv.date >= dateFrom && inv.date <= dateTo;
  });

  // Real computed data (totals always show ALL viewable invoices, chart uses date-filtered)
  const totalRev = viewableInvoices.reduce((s, inv) => s + (inv.grandTotal || 0), 0);
  const statMap = {};
  viewableInvoices.forEach(inv => { const st = inv.status || "DRAFT"; statMap[st] = (statMap[st] || 0) + 1; });
  const total = viewableInvoices.length || 1;
  const statusData = [
    { l: "Draft", c: statMap["DRAFT"] || 0, cl: "#4f46e5" },
    { l: "Paid", c: statMap["CONFIRMED"] || 0, cl: "#22c55e" },
    { l: "Sent", c: statMap["SENT"] || 0, cl: "#14b8a6" },
    { l: "Overdue", c: statMap["CANCELLED"] || 0, cl: "#ef4444" },
  ].map(x => ({ ...x, p: total > 0 ? Math.round((x.c / total) * 100) : 0 }));

  // Top customers by revenue from real invoices
  const custRev = {};
  viewableInvoices.forEach(inv => {
    const c = inv.client || customers.find(x => x.id === inv.customerId);
    const name = c?.name || "Unknown";
    custRev[name] = (custRev[name] || 0) + (inv.grandTotal || 0);
  });
  const topCusts = Object.entries(custRev).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxCustRev = topCusts[0]?.[1] || 1;

  // Revenue chart — uses date-filtered invoices
  const revByDate = {};
  filteredInvoices.forEach(inv => {
    if (!inv.date) return;
    const d = new Date(inv.date);
    const key = `${d.getMonth() + 1}/${d.getDate()}`;
    revByDate[key] = (revByDate[key] || 0) + (inv.grandTotal || 0);
  });
  const revEntries = Object.entries(revByDate).sort((a, b) => {
    const [am, ad] = a[0].split("/").map(Number), [bm, bd] = b[0].split("/").map(Number);
    return am - bm || ad - bd;
  });

  // Recent invoices — filtered by date range
  const recentInvs = filteredInvoices.slice(-5).reverse();
  const sc = { DRAFT: "bg-orange-50 text-orange-600", CONFIRMED: "bg-green-50 text-green-600", SENT: "bg-blue-50 text-blue-600", CANCELLED: "bg-red-50 text-red-600" };
  const stLabel = { DRAFT: "Draft", CONFIRMED: "Paid", SENT: "Sent", CANCELLED: "Overdue" };

  // Donut arcs
  let cum = 0;
  const arcs = statusData.filter(x => x.p > 0).map(x => { const st = cum; cum += x.p; return { ...x, st, en: cum }; });

  // Revenue SVG points
  const W = 440, H = 200, px = 55, py = 20, cw = W - px * 2, ch = H - py * 2;
  const hasRevData = revEntries.length >= 1;
  const revMax = hasRevData ? Math.max(...revEntries.map(e => e[1]), 1) : 150000;
  const chartEntries = revEntries.length === 1 ? [revEntries[0], revEntries[0]] : revEntries;
  const pts = hasRevData
    ? chartEntries.map((e, i) => ({ x: px + (i / (chartEntries.length - 1)) * cw, y: py + ch - (e[1] / revMax) * ch, l: e[0], v: e[1] }))
    : [{ x: px, y: py + ch, l: "—", v: 0 }, { x: px + cw, y: py + ch, l: "—", v: 0 }];
  const ln = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = `${ln} L${pts[pts.length - 1].x},${H - py} L${pts[0].x},${H - py} Z`;
  const yMax = revMax, yLabels = [yMax, yMax * 0.66, yMax * 0.33, 0].map(v => v >= 1000 ? `₹${Math.round(v / 1000)}K` : `₹${Math.round(v)}`);

  const kpis = [
    { label: "Total Revenue", val: `₹${totalRev.toLocaleString("en-IN")}`, chg: `${viewableInvoices.length} invoices`, ibg: "bg-blue-100", ic: "text-blue-600", sym: "₹" },
    { label: "Total Invoices", val: viewableInvoices.length, chg: "All time", ibg: "bg-green-100", ic: "text-green-600", sym: "📄" },
    { label: "Total Customers", val: customers.length, chg: `${customers.length} registered`, ibg: "bg-purple-100", ic: "text-purple-600", sym: "👥" },
    { label: "Total Products", val: products.length, chg: `${products.length} available`, ibg: "bg-orange-100", ic: "text-orange-600", sym: "📦" },
  ];

  return (
    <div className="min-h-screen p-2 sm:p-4 md:p-6 lg:p-8 bg-gray-50">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4 sm:mb-6 gap-2 sm:gap-3 md:gap-4">
        <div>
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5 line-clamp-2">Welcome back, {user?.name?.split(" ")[0] || "Dev"}! Here's what's happening with your business.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 md:gap-3 w-full sm:w-auto">

          {/* ── SEARCH ── */}
          <div className="relative flex-1 sm:flex-none min-w-[140px]" data-panel="search">
            <div className="relative">
              <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
              <input ref={searchRef} value={searchQ}
                onChange={e => { setSearchQ(e.target.value); setShowSearch(true); setShowNotif(false); setShowCal(false); }}
                onFocus={() => { setShowSearch(true); setShowNotif(false); setShowCal(false); }}
                placeholder="Search..."
                className="pl-9 pr-8 py-2 border border-gray-200 rounded-xl text-sm bg-white w-full sm:w-44 md:w-56 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"/>
              {searchQ && <button onClick={() => { setSearchQ(""); setShowSearch(false); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 text-base leading-none">×</button>}
            </div>
            {showSearch && searchQ.trim().length >= 2 && (
              <div className="absolute top-full mt-1.5 left-0 w-80 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 overflow-hidden">
                {searchResults.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-gray-400">No results for "{searchQ}"</div>
                ) : (
                  <div>
                    {["invoice","customer","product"].map(type => {
                      const grp = searchResults.filter(r => r.type === type);
                      if (!grp.length) return null;
                      const titles = { invoice:"Invoices", customer:"Customers", product:"Products" };
                      return (
                        <div key={type}>
                          <div className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-400 bg-gray-50 border-y border-gray-100">{titles[type]}</div>
                          {grp.map((r, i) => (
                            <button key={i} onClick={() => { r.action(); setShowSearch(false); setSearchQ(""); }}
                              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 transition-colors text-left">
                              <span className="text-base w-6 text-center flex-shrink-0">{r.icon}</span>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-semibold text-gray-800 truncate">{r.label}</div>
                                <div className="text-xs text-gray-400 truncate">{r.sub}</div>
                              </div>
                              {r.amt && <span className="text-xs font-semibold text-gray-600 flex-shrink-0">{r.amt}</span>}
                            </button>
                          ))}
                        </div>
                      );
                    })}
                    <div className="px-4 py-2 border-t border-gray-50 text-xs text-gray-400 text-center">{searchResults.length} result{searchResults.length !== 1 ? "s" : ""} found</div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── NOTIFICATIONS ── */}
          <div className="relative" data-panel="notif">
            <button onClick={() => { setShowNotif(v => !v); setShowSearch(false); setShowCal(false); }}
              className={`relative w-9 h-9 rounded-xl bg-white border flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors ${showNotif ? "border-blue-300 ring-2 ring-blue-100" : "border-gray-200"}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/></svg>
              {notifications.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] text-white flex items-center justify-center font-bold">{Math.min(notifications.length, 9)}</span>}
            </button>
            {showNotif && (
              <div className="absolute top-full mt-1.5 right-0 w-80 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
                  <h4 className="text-sm font-bold text-gray-800">Notifications</h4>
                  <span className="text-[11px] text-gray-400">{notifications.length} invoice{notifications.length !== 1 ? "s" : ""}</span>
                </div>
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-gray-400">No activity yet</div>
                ) : (
                  <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                    {notifications.map(n => (
                      <button key={n.id} onClick={() => { n.action(); setShowNotif(false); }}
                        className="w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left">
                        <span className="text-base mt-0.5 flex-shrink-0">{n.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-gray-800 truncate">{n.title}</div>
                          <div className="text-xs text-gray-400 truncate">{n.sub}</div>
                        </div>
                        <span className="text-[10px] text-gray-300 flex-shrink-0 mt-1">{n.time}</span>
                      </button>
                    ))}
                  </div>
                )}
                <div className="px-4 py-2.5 border-t border-gray-50">
                  <button onClick={() => { navigate("/invoices"); setShowNotif(false); }} className="w-full text-xs text-blue-600 font-semibold hover:underline text-center">View all invoices →</button>
                </div>
              </div>
            )}
          </div>

          {/* ── SETTINGS ── */}
          <button onClick={() => navigate("/settings")} title="Settings"
            className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-indigo-600 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
          </button>

          {/* ── CALENDAR / DATE RANGE ── */}
          <div className="relative" data-panel="cal">
            <button onClick={() => { setShowCal(v => !v); setShowNotif(false); setShowSearch(false); }}
              className={`hidden sm:flex items-center gap-2 border rounded-xl bg-white px-3 py-2 text-xs text-gray-600 font-medium hover:bg-gray-50 transition-colors ${showCal ? "border-blue-300 ring-2 ring-blue-100" : "border-gray-200"}`}>
              <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
              {fmtDate(dateFrom)} – {fmtDate(dateTo)}
              <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7"/></svg>
            </button>
            {showCal && (
              <div className="absolute top-full mt-1.5 right-0 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 p-5 w-72">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-bold text-gray-800">Date Range</h4>
                  <button onClick={() => setShowCal(false)} className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-400 flex items-center justify-center text-base leading-none">×</button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">From</label>
                    <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100"/>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">To</label>
                    <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100"/>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  {[
                    { label: "This Month", from: firstOfMonth, to: lastOfMonth },
                    { label: "Last 30d",  from: new Date(Date.now()-30*86400000).toISOString().split("T")[0], to: new Date().toISOString().split("T")[0] },
                    { label: "This Year", from: `${today.getFullYear()}-01-01`, to: `${today.getFullYear()}-12-31` },
                  ].map(p => (
                    <button key={p.label} onClick={() => { setDateFrom(p.from); setDateTo(p.to); }}
                      className="flex-1 text-[11px] font-medium px-2 py-1.5 rounded-lg border border-gray-200 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-colors text-gray-500">{p.label}</button>
                  ))}
                </div>
                <button onClick={() => setShowCal(false)}
                  className="w-full mt-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors">Apply</button>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4 mb-4 sm:mb-6">
        {kpis.map(k => (
          <div key={k.label} className="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-2 sm:p-3 md:p-4 flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
            <div className={`w-8 sm:w-10 h-8 sm:h-10 rounded-lg sm:rounded-xl ${k.ibg} ${k.ic} flex items-center justify-center text-sm md:text-lg flex-shrink-0`}>{k.sym}</div>
            <div className="min-w-0 w-full">
              <div className="text-[10px] sm:text-[11px] text-gray-500 font-medium truncate">{k.label}</div>
              <div className="text-base sm:text-lg md:text-xl font-bold text-gray-900 truncate">{k.val}</div>
              <div className="text-[9px] sm:text-[11px] text-green-600 font-medium truncate">{k.chg}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Middle Row */}
      <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 mb-4 sm:mb-6">
        {/* Revenue Chart */}
        <div className="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-2.5 sm:p-4 md:p-5 flex-[2] min-w-0">
          <div className="flex items-center justify-between mb-2 sm:mb-3 gap-1 sm:gap-2">
            <h3 className="text-xs sm:text-sm font-bold text-gray-900">Revenue Overview</h3>
            <span className="text-[10px] sm:text-xs border border-gray-200 rounded-lg px-2 sm:px-3 py-1 sm:py-1.5 text-gray-600 bg-white flex-shrink-0">This Month</span>
          </div>
          {!hasRevData ? (
            <div className="flex items-center justify-center h-40 md:h-48 text-gray-400 text-sm text-center px-2">No invoice data yet. Create invoices to see revenue.</div>
          ) : (
            <svg viewBox={`0 0 ${W} ${H + 20}`} className="w-full h-auto">
              <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4f46e5" stopOpacity="0.15"/><stop offset="100%" stopColor="#4f46e5" stopOpacity="0.01"/></linearGradient></defs>
              {yLabels.map((l, i) => { const y = py + (i / 3) * ch; return (<g key={i}><line x1={px} y1={y} x2={W - px} y2={y} stroke="#f1f5f9" strokeWidth="1"/><text x={px - 8} y={y + 4} textAnchor="end" className="text-[10px] fill-gray-400">{l}</text></g>); })}
              <path d={area} fill="url(#ag)"/><path d={ln} fill="none" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              {pts.map((p, i) => (<circle key={i} cx={p.x} cy={p.y} r="3" fill="white" stroke="#4f46e5" strokeWidth="2"/>))}
              {pts.map((p, i) => (<text key={i} x={p.x} y={H - py + 16} textAnchor="middle" className="text-[10px] fill-gray-400">{p.l}</text>))}
            </svg>
          )}
        </div>

        {/* Invoice Status Chart */}
        <InvoiceStatusChart invoices={viewableInvoices} />

        {/* Top Customers by Revenue */}
        <div className="bg-white rounded-xl border border-gray-200 p-3 md:p-5 lg:w-[300px] flex-shrink-0">
          <div className="flex items-center justify-between mb-3 gap-2">
            <h3 className="text-sm font-bold text-gray-900">Top Customers by Revenue</h3>
            {(user?.role === ROLES.ADMIN || user?.role === ROLES.SUPER_ADMIN) && (
              <button onClick={() => nav("customers")} className="text-xs text-blue-600 font-semibold hover:underline">View all</button>
            )}
          </div>
          {topCusts.length === 0 ? (
            <div className="py-8 text-center text-gray-400 text-sm">No revenue data yet</div>
          ) : (
            <div className="space-y-3.5">{topCusts.map(([name, amt], idx) => (
              <div key={name} className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg ${COLORS[idx % 5]} text-white flex items-center justify-center text-xs font-bold flex-shrink-0`}>{name[0]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between"><span className="text-xs font-semibold text-gray-800 truncate">{name}</span><span className="text-xs font-bold text-gray-800 ml-2 flex-shrink-0">₹{amt.toLocaleString("en-IN")}</span></div>
                  <div className="w-full h-1 bg-gray-100 rounded-full mt-1.5"><div className={`h-1 rounded-full ${BAR_COLORS[idx % 5]}`} style={{ width: `${(amt / maxCustRev) * 100}%` }}/></div>
                </div>
              </div>
            ))}</div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="flex flex-col gap-4">
        {/* Recent Invoices */}
        <div className="bg-white rounded-xl border border-gray-200 p-3 md:p-5 min-w-0">
          <div className="flex items-center justify-between mb-3 gap-2">
            <h3 className="text-sm font-bold text-gray-900">Recent Invoices</h3>
            <button onClick={() => nav("invoices")} className="text-xs text-blue-600 font-semibold hover:underline">View all</button>
          </div>
          {recentInvs.length === 0 ? (
            <div className="py-10 text-center text-gray-400 text-sm">
              No invoices yet.
              {!hideQuickActions && (
                <>
                  {" "}
                  <button onClick={() => nav("invoices")} className="text-blue-600 font-semibold">Create one</button>
                </>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto -mx-3 md:-mx-5">
              <div className="inline-block min-w-full px-3 md:px-5">
                <table className="w-full text-xs">
                  <thead><tr className="text-gray-400 border-b border-gray-100">
                    <th className="text-left py-2 pl-1 font-medium">Invoice No.</th><th className="text-left py-2 font-medium">Customer</th><th className="text-left py-2 font-medium hidden sm:table-cell">Date</th><th className="text-right py-2 font-medium">Amount</th><th className="text-left py-2 font-medium">Status</th>
                  </tr></thead>
                  <tbody>{recentInvs.map((inv, i) => {
                    const c = inv.client || customers.find(x => x.id === inv.customerId);
                    const st = inv.status || "DRAFT";
                    return (
                      <tr key={inv.id || i} onClick={() => navigate(`/invoices/edit?id=${inv.id}`)} className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer">
                        <td className="py-2.5 font-semibold text-gray-800 truncate">{inv.invoiceNo || "—"}</td>
                        <td className="py-2.5 text-gray-600 truncate">{c?.name || "—"}</td>
                        <td className="py-2.5 text-gray-500 hidden sm:table-cell whitespace-nowrap">{inv.date ? new Date(inv.date).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" }) : "—"}</td>
                        <td className="py-2.5 font-semibold text-gray-800 text-right">₹{(inv.grandTotal || 0).toLocaleString("en-IN")}</td>
                        <td className="py-2.5"><span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${sc[st] || "bg-gray-100 text-gray-600"}`}>{stLabel[st] || st}</span></td>
                      </tr>
                    );
                  })}</tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <AddCustModal open={addCustOpen} onClose={() => setAddCustOpen(false)} onSave={(d) => { addCustomer(d, user); setAddCustOpen(false); }}/>
      <AddProdModal open={addProdOpen} onClose={() => setAddProdOpen(false)} onSave={(d) => { addProduct(d, user); setAddProdOpen(false); }}/>
    </div>
  );
}