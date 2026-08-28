// src/components/invoice/VendorSearch.jsx
import { useState, useRef, useEffect } from "react";
import { useAppContext } from "../../context/AppContext";
import { validatePhoneInput } from "../../utils/phoneValidation";

export default function VendorSearch({ value, onChange, disabled }) {
  const { vendors, addVendor } = useAppContext();

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newVendor, setNewVendor] = useState({ name: "", phone: "", address: "", email: "", paymentTerms: "", leadTime: "" });

  const containerRef = useRef(null);
  const searchRef = useRef(null);

  const normalizedQuery = query.toLowerCase();
  const filtered = vendors.filter((v) =>
    String(v.name || "").toLowerCase().includes(normalizedQuery) ||
    String(v.address || "").toLowerCase().includes(normalizedQuery) ||
    String(v.phone || "").toLowerCase().includes(normalizedQuery)
  );

  useEffect(() => {
    const handler = (e) => {
      if (!containerRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const frame = window.requestAnimationFrame(() => {
      searchRef.current?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  const handleSelect = (vendor) => {
    onChange(vendor);
    setOpen(false);
    setQuery("");
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange(null);
    setQuery("");
  };

  const handleAddVendor = () => {
    if (!newVendor.name.trim()) return;
    const created = { ...newVendor, id: `v${Date.now()}` };
    addVendor(created);
    onChange(created);
    setNewVendor({ name: "", phone: "", address: "", email: "", paymentTerms: "", leadTime: "" });
    setShowAddModal(false);
    setOpen(false);
  };

  return (
    <>
      <div className="relative" ref={containerRef}>
        {/* Trigger */}
        <div
          onClick={() => !disabled && setOpen(true)}
          className={`flex items-center justify-between w-full border rounded-lg px-3 py-2.5 cursor-pointer bg-white transition-all
            ${disabled ? "bg-gray-50 text-gray-500 cursor-not-allowed border-gray-200" : open ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300 hover:border-gray-400"}`}
        >
          <span className={`text-sm truncate ${value ? "text-gray-800 font-medium" : "text-gray-400"}`}>
            {value ? `${value.name} (${value.paymentTerms || "N/A"})` : "Search supplier name or type to filter..."}
          </span>
          <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
            {value && !disabled && (
              <button onClick={handleClear}
                className="w-5 h-5 rounded-full bg-gray-200 hover:bg-red-100 hover:text-red-500 text-gray-500 text-xs flex items-center justify-center transition-colors">
                ×
              </button>
            )}
            <svg className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* Dropdown */}
        {open && !disabled && (
          <div className="absolute left-0 right-0 z-50 mt-1 bg-white border border-gray-200 rounded-xl shadow-2xl overflow-hidden origin-top animate-dropdown-down will-change-transform">
            {/* Search */}
            <div className="p-2 border-b border-gray-100 bg-gray-50">
              <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-200 transition-all">
                <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                </svg>
                <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search supplier..." className="text-sm outline-none w-full bg-transparent" />
                {query && (
                  <button onClick={() => setQuery("")} className="text-gray-400 hover:text-gray-600 text-base leading-none">×</button>
                )}
              </div>
            </div>

            {/* List */}
            <ul className="max-h-56 overflow-y-auto divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <li className="px-4 py-8 text-center">
                  <div className="text-2xl mb-1">🔍</div>
                  <div className="text-sm text-gray-400">No vendors found for "{query}"</div>
                </li>
              ) : (
                filtered.map((v) => (
                  <li key={v.id} onClick={() => handleSelect(v)}
                    className={`px-4 py-3 hover:bg-blue-50 cursor-pointer flex items-start gap-3 transition-colors ${value?.id === v.id ? "bg-blue-50" : ""}`}>
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-50 to-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5 text-sm border border-indigo-100">
                      🚚
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-gray-800 truncate">{v.name}</div>
                      <div className="text-xs text-gray-500 truncate mt-0.5">{v.address || v.email}</div>
                    </div>
                    {value?.id === v.id && (
                      <svg className="w-4 h-4 text-blue-500 ml-auto flex-shrink-0 mt-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414L8.414 15 3.293 9.879a1 1 0 011.414-1.414L8.414 12.172l6.879-6.879a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </li>
                ))
              )}
            </ul>

            {/* Add New Supplier */}
            <div onClick={() => { setOpen(false); setShowAddModal(true); }}
              className="px-4 py-3 text-sm text-blue-600 font-semibold hover:bg-blue-50 cursor-pointer flex items-center gap-2 border-t border-gray-100 transition-colors">
              <span className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center font-bold leading-none flex-shrink-0">+</span>
              Add New Supplier
            </div>
          </div>
        )}
      </div>

      {/* Add New Supplier Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-800">Add New Supplier</h3>
              <button onClick={() => setShowAddModal(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500">×</button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Supplier Name <span className="text-red-500">*</span>
                </label>
                <input value={newVendor.name}
                  onChange={(e) => setNewVendor((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Sahana Industries"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Phone</label>
                  <input value={newVendor.phone}
                    onChange={(e) => setNewVendor((p) => ({ ...p, phone: validatePhoneInput(e.target.value) }))}
                    placeholder="e.g. 9876543210"
                    maxLength="10"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Email</label>
                  <input value={newVendor.email}
                    onChange={(e) => setNewVendor((p) => ({ ...p, email: e.target.value }))}
                    placeholder="e.g. info@sahana.com"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Payment Terms</label>
                  <input value={newVendor.paymentTerms}
                    onChange={(e) => setNewVendor((p) => ({ ...p, paymentTerms: e.target.value }))}
                    placeholder="e.g. 90 Days"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Lead Time (Days)</label>
                  <input value={newVendor.leadTime}
                    onChange={(e) => setNewVendor((p) => ({ ...p, leadTime: e.target.value }))}
                    placeholder="e.g. 7"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Address</label>
                <textarea value={newVendor.address}
                  onChange={(e) => setNewVendor((p) => ({ ...p, address: e.target.value }))}
                  placeholder="e.g. 55-A, Ambica Estate, Sanand"
                  rows={2}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none resize-none" />
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <button onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 font-medium">
                Cancel
              </button>
              <button onClick={handleAddVendor} disabled={!newVendor.name.trim()}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg">
                Add Supplier
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
