// src/pages/Vendors.jsx
import { useState, useEffect } from "react";
import { useAppContext } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { canManageCustomers, getDenialReason } from "../utils/rolePermissions";
import PermissionToast from "../components/PermissionToast";
import { validatePhoneInput } from "../utils/phoneValidation";

const AVATAR_COLORS = ["#6366f1", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#14b8a6", "#f97316", "#3b82f6"];
function getColor(name) { return AVATAR_COLORS[(name || "").charCodeAt(0) % AVATAR_COLORS.length]; }
function formatINR(n) { return `₹${(n || 0).toLocaleString("en-IN")}`; }

// ── Vendor Modal ──────────────────────────────────────────
function VendorModal({ open, onClose, onSave, initial = null, existingVendors = [] }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    gst: "",
    paymentTerms: "",
    leadTime: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (initial) {
      setForm({
        name: initial.name || "",
        phone: initial.phone || "",
        email: initial.email || "",
        address: initial.address || "",
        gst: initial.gst || "",
        paymentTerms: initial.paymentTerms || "",
        leadTime: initial.leadTime || "",
      });
      setError("");
    } else {
      setForm({
        name: "",
        phone: "",
        email: "",
        address: "",
        gst: "",
        paymentTerms: "",
        leadTime: "",
      });
      setError("");
    }
  }, [initial, open]);

  if (!open) return null;

  const h = (e) => {
    let value = e.target.value;
    if (e.target.name === "phone") {
      value = validatePhoneInput(value);
    }
    if (e.target.name === "leadTime") {
      value = value.replace(/[^0-9]/g, "");
    }
    setForm({ ...form, [e.target.name]: value });
  };

  const ic = "w-full border border-gray-200 px-3.5 py-2.5 rounded-xl text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none bg-gray-50/50 placeholder:text-gray-300";

  const handleSave = () => {
    if (!form.name.trim()) return;

    const isDuplicate = existingVendors.some(
      (v) =>
        String(v.name).toLowerCase().trim() === String(form.name).toLowerCase().trim() &&
        v.id !== initial?.id
    );

    if (isDuplicate) {
      setError("A vendor with this name already exists. Choose a different name.");
      return;
    }

    setError("");
    onSave(form);
  };

  return (
    <div
      className="fixed inset-0 modal-backdrop flex items-center justify-center z-50 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white p-7 rounded-2xl w-full max-w-md shadow-2xl border border-gray-100 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">
            {initial ? "Edit Vendor" : "New Vendor"}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-400 text-lg transition-colors"
          >
            ×
          </button>
        </div>
        <div className="space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              Vendor Name <span className="text-red-400">*</span>
            </label>
            <input
              name="name"
              value={form.name}
              onChange={h}
              placeholder="e.g. ABC Raw Materials"
              className={ic}
            />
            {error && <div className="mt-1.5 text-xs text-red-500 font-medium">{error}</div>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Phone
              </label>
              <input
                name="phone"
                value={form.phone || ""}
                onChange={h}
                placeholder="9876543210"
                maxLength="10"
                className={ic}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Email
              </label>
              <input
                name="email"
                value={form.email || ""}
                onChange={h}
                placeholder="mail@vendor.com"
                className={ic}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              GST Number
            </label>
            <input
              name="gst"
              value={form.gst || ""}
              onChange={h}
              placeholder="GSTIN..."
              className={ic}
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              Office Address
            </label>
            <textarea
              name="address"
              value={form.address || ""}
              onChange={h}
              rows={2}
              placeholder="Full address..."
              className={ic + " resize-none"}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Payment Terms
              </label>
              <input
                name="paymentTerms"
                value={form.paymentTerms || ""}
                onChange={h}
                placeholder="e.g. Net 30, COD"
                className={ic}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Lead Time (days)
              </label>
              <input
                name="leadTime"
                value={form.leadTime || ""}
                onChange={h}
                placeholder="e.g. 7, 14, 30"
                type="number"
                className={ic}
              />
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-500 hover:bg-gray-50 font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!form.name.trim()}
            className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-30 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            {initial ? "Save Changes" : "Add Vendor"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Delete Confirm ──────────────────────────────────────────
function DeleteConfirm({ open, name, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 modal-backdrop flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white p-7 rounded-2xl w-full max-w-sm shadow-2xl border border-gray-100 text-center animate-scale-in">
        <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-7 h-7 text-red-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </div>
        <h3 className="text-base font-bold text-gray-900 mb-1">Delete Vendor?</h3>
        <p className="text-sm text-gray-400 mb-6">
          Remove <span className="font-semibold text-gray-600">"{name}"</span>{" "}
          permanently?
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-500 hover:bg-gray-50 font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ── View Profile Modal ──────────────────────────────────────
function ViewModal({ open, vendor, onClose, purchaseOrders }) {
  if (!open || !vendor) return null;

  const vendorPOs = purchaseOrders.filter(
    (po) => po.vendorId === vendor.id
  );
  const totalSpent = vendorPOs.reduce((s, po) => s + (po.grandTotal || 0), 0);

  return (
    <div
      className="fixed inset-0 modal-backdrop flex items-center justify-center z-50 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white p-7 rounded-2xl w-full max-w-lg shadow-2xl border border-gray-100 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">Vendor Profile</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-400 text-lg transition-colors"
          >
            ×
          </button>
        </div>

        {/* Profile Header */}
        <div className="flex items-center gap-4 mb-6 p-4 rounded-xl bg-gray-50/80 border border-gray-100">
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center text-white text-xl font-bold flex-shrink-0"
            style={{ background: getColor(vendor.name) }}
          >
            {vendor.name[0]}
          </div>
          <div>
            <div className="text-lg font-bold text-gray-900">{vendor.name}</div>
            <div className="text-sm text-gray-400">{vendor.email || "No email"}</div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {[
            {
              label: "Phone",
              value: vendor.phone || "—",
              icon: "📞",
            },
            {
              label: "GST",
              value: vendor.gst || "—",
              icon: "🏢",
            },
            {
              label: "Total Spent",
              value: totalSpent > 0 ? formatINR(totalSpent) : "—",
              icon: "₹",
            },
            {
              label: "POs",
              value: vendorPOs.length,
              icon: "📋",
            },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl p-3.5 border border-gray-100">
              <div className="text-[10px] font-medium text-gray-400 uppercase tracking-wider mb-1">
                {s.icon} {s.label}
              </div>
              <div className="text-sm font-bold text-gray-800">{s.value}</div>
            </div>
          ))}
        </div>

        {/* Vendor-Specific Info */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {[
            {
              label: "Payment Terms",
              value: vendor.paymentTerms || "—",
              icon: "💳",
            },
            {
              label: "Lead Time",
              value: vendor.leadTime ? `${vendor.leadTime} days` : "—",
              icon: "⏱️",
            },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl p-3.5 border border-gray-100">
              <div className="text-[10px] font-medium text-gray-400 uppercase tracking-wider mb-1">
                {s.icon} {s.label}
              </div>
              <div className="text-sm font-bold text-gray-800">{s.value}</div>
            </div>
          ))}
        </div>

        {/* Address */}
        <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-100 mb-5">
          <div className="text-[10px] font-medium text-gray-400 uppercase tracking-wider mb-1">
            📍 Address
          </div>
          <div className="text-sm text-gray-700">{vendor.address || "No address provided"}</div>
        </div>

        <button
          onClick={onClose}
          className="w-full px-4 py-2.5 bg-gray-900 hover:bg-black text-white text-sm font-semibold rounded-xl transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}

const PER_PAGE = 12;

export default function Vendors() {
  const { vendors, purchaseOrders, addVendor, updateVendor, deleteVendor } = useAppContext();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [permToast, setPermToast] = useState(null);

  const canManage = canManageCustomers(user); // Reusing same permission for vendors

  // Spending mapping
  const vendorSpendMap = {};
  purchaseOrders.forEach((po) => {
    const id = po.vendorId;
    if (id) vendorSpendMap[id] = (vendorSpendMap[id] || 0) + (po.grandTotal || 0);
  });

  const filtered = vendors.filter((v) => {
    const q = String(search).toLowerCase();
    return (
      String(v.name).toLowerCase().includes(q) ||
      String(v.phone).includes(search) ||
      String(v.email).toLowerCase().includes(q) ||
      String(v.address).toLowerCase().includes(q)
    );
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE) || 1;
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  // Stats
  const totalSpent = Object.values(vendorSpendMap).reduce((a, b) => a + b, 0);
  const activeVendors = vendors.filter((v) => vendorSpendMap[v.id] > 0).length;
  const gstRegisteredVendors = vendors.filter((v) => (v.gst || "").trim().length > 0).length;

  const EditIcon = () => (
    <svg
      className="w-[14px] h-[14px]"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      viewBox="0 0 24 24"
    >
      <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  );
  const TrashIcon = () => (
    <svg
      className="w-[14px] h-[14px]"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      viewBox="0 0 24 24"
    >
      <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
  const ViewIcon = () => (
    <svg
      className="w-[14px] h-[14px]"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  );

  return (
    <div className="min-h-screen p-5 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Vendors</h1>
          <p className="text-[13px] text-gray-400 mt-0.5">Supplier directory & purchase records</p>
        </div>
        {canManage && (
          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200 transition-all active:scale-95"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Vendor
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: "Total Vendors",
            value: vendors.length,
            sub: "registered",
            icon: "🏭",
            gradient: "from-blue-50/60 to-indigo-50/40",
            border: "border-blue-200/30",
            accent: "text-blue-600",
          },
          {
            label: "Active Suppliers",
            value: activeVendors,
            sub: "with POs",
            icon: "◎",
            gradient: "from-emerald-50/60 to-teal-50/40",
            border: "border-emerald-200/30",
            accent: "text-emerald-600",
          },
          {
            label: "Total Spent",
            value: formatINR(totalSpent),
            sub: "all vendors",
            icon: "₹",
            gradient: "from-amber-50/60 to-orange-50/40",
            border: "border-amber-200/30",
            accent: "text-amber-600",
          },
          {
            label: "GST Registered",
            value: gstRegisteredVendors,
            sub: "tax compliant",
            icon: "✓",
            gradient: "from-green-50/60 to-emerald-50/40",
            border: "border-green-200/30",
            accent: "text-green-600",
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className={`bg-gradient-to-br ${kpi.gradient} rounded-2xl p-5 border ${kpi.border} shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 backdrop-blur-sm`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {kpi.label}
              </span>
              <span
                className={`w-10 h-10 rounded-lg bg-white/70 flex items-center justify-center text-lg font-bold ${kpi.accent} shadow-sm`}
              >
                {kpi.icon}
              </span>
            </div>
            <div
              className={`text-2xl font-bold bg-gradient-to-r ${
                kpi.accent === "text-blue-600"
                  ? "from-blue-900 to-blue-600"
                  : kpi.accent === "text-emerald-600"
                  ? "from-emerald-900 to-emerald-600"
                  : kpi.accent === "text-amber-600"
                  ? "from-amber-900 to-amber-600"
                  : "from-green-900 to-green-600"
              } bg-clip-text text-transparent`}
            >
              {kpi.value}
            </div>
            <div className="text-xs text-slate-500 mt-1.5 font-medium">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="flex flex-wrap items-center gap-2.5 mb-4">
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search vendors..."
            className="pl-9 pr-8 py-2 border border-gray-200 rounded-xl text-sm bg-white w-52 md:w-64 focus:outline-none focus:ring-2 focus:ring-indigo-100 placeholder:text-gray-300"
          />
          {search && (
            <button
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-gray-500 text-[10px] transition-colors"
            >
              ×
            </button>
          )}
        </div>
        {search && (
          <button
            onClick={() => {
              setSearch("");
              setPage(1);
            }}
            className="text-xs text-gray-400 hover:text-gray-600 underline underline-offset-2 transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/60 overflow-hidden shadow-sm backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-slate-50/80 to-slate-50/40 border-b border-slate-200/50">
                <th className="pl-5 pr-2 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.12em]">
                  #
                </th>
                <th className="px-3 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.12em]">
                  Vendor
                </th>
                <th className="px-3 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.12em]">
                  Phone
                </th>
                <th className="px-3 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.12em] hidden lg:table-cell">
                  Payment Terms
                </th>
                <th className="px-3 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.12em] hidden xl:table-cell">
                  Lead Time
                </th>
                <th className="px-3 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.12em]">
                  Total Spent
                </th>
                <th className="px-3 py-3.5 text-center text-[11px] font-semibold text-slate-500 uppercase tracking-[0.12em]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-20 text-center text-slate-300 text-sm">
                    {search ? `No results for "${search}"` : "No vendors yet"}
                  </td>
                </tr>
              ) : (
                paginated.map((v, i) => {
                  const spent = vendorSpendMap[v.id] || 0;
                  const poCount = purchaseOrders.filter((po) => po.vendorId === v.id).length;
                  return (
                    <tr
                      key={v.id}
                      className="group transition-all duration-200 hover:bg-gradient-to-r hover:from-blue-50/40 hover:to-indigo-50/20 border-b border-slate-100/50"
                    >
                      <td className="pl-5 py-3.5 text-slate-400 text-xs font-medium">
                        {(page - 1) * PER_PAGE + i + 1}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm"
                            style={{ background: getColor(v.name) }}
                          >
                            {v.name[0]}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900">{v.name}</div>
                            <div className="text-[11px] text-slate-400">{v.email || "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-slate-600 text-[13px]">{v.phone || "—"}</td>
                      <td className="px-3 py-3.5 text-slate-600 text-[13px] hidden lg:table-cell">
                        {v.paymentTerms || "—"}
                      </td>
                      <td className="px-3 py-3.5 text-slate-600 text-[13px] hidden xl:table-cell">
                        {v.leadTime ? `${v.leadTime} days` : "—"}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="font-semibold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                          {spent > 0 ? formatINR(spent) : "—"}
                        </div>
                        {poCount > 0 && (
                          <span className="bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 px-2 py-0.5 rounded-full text-[10px] font-semibold mt-0.5 inline-block border border-blue-200/50">
                            {poCount} PO{poCount > 1 ? "s" : ""}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setViewTarget(v)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 hover:bg-blue-100/60 text-slate-400 hover:text-blue-600 hover:shadow-sm"
                            title="View"
                          >
                            <ViewIcon />
                          </button>
                          <button
                            onClick={() => {
                              if (!canManage) {
                                setPermToast({
                                  type: "denied",
                                  message: getDenialReason("manage_customers", user),
                                });
                                return;
                              }
                              setEditTarget(v);
                            }}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 ${
                              canManage
                                ? "hover:bg-indigo-100/60 text-slate-400 hover:text-indigo-600 hover:shadow-sm"
                                : "text-slate-200 cursor-not-allowed"
                            }`}
                            title="Edit"
                          >
                            <EditIcon />
                          </button>
                          <button
                            onClick={() => {
                              if (!canManage) {
                                setPermToast({
                                  type: "denied",
                                  message: getDenialReason("manage_customers", user),
                                });
                                return;
                              }
                              setDeleteTarget(v);
                            }}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 ${
                              canManage
                                ? "hover:bg-red-100/60 text-slate-400 hover:text-red-500 hover:shadow-sm"
                                : "text-slate-200 cursor-not-allowed"
                            }`}
                            title="Delete"
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > PER_PAGE && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-50 text-xs text-gray-400">
            <span>
              Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of{" "}
              {filtered.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 font-medium text-gray-500"
              >
                Previous
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-xs font-semibold ${
                    page === p ? "bg-indigo-600 text-white" : "text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  {p}
                </button>
              ))}
              {totalPages > 5 && <span className="px-1 text-gray-300">…</span>}
              {totalPages > 5 && (
                <button
                  onClick={() => setPage(totalPages)}
                  className={`w-8 h-8 rounded-lg text-xs font-semibold ${
                    page === totalPages ? "bg-indigo-600 text-white" : "text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  {totalPages}
                </button>
              )}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 font-medium text-gray-500"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <VendorModal
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSave={(d) => {
          addVendor(d, user);
          setIsAddOpen(false);
        }}
        existingVendors={vendors}
      />
      <VendorModal
        open={!!editTarget}
        initial={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={(d) => {
          updateVendor(editTarget.id, d, user);
          setEditTarget(null);
        }}
        existingVendors={vendors}
      />
      <DeleteConfirm
        open={!!deleteTarget}
        name={deleteTarget?.name}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteVendor(deleteTarget.id, user);
          setDeleteTarget(null);
        }}
      />
      <ViewModal
        open={!!viewTarget}
        vendor={viewTarget}
        onClose={() => setViewTarget(null)}
        purchaseOrders={purchaseOrders}
      />
      {permToast && (
        <PermissionToast
          type={permToast.type}
          message={permToast.message}
          onClose={() => setPermToast(null)}
        />
      )}
    </div>
  );
}
