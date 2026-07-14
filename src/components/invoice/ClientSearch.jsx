// src/components/invoice/ClientSearch.jsx
import { useState, useRef, useEffect } from "react";
import { useAppContext } from "../../context/AppContext";
import { validatePhoneInput } from "../../utils/phoneValidation";

export default function ClientSearch({ value, onChange }) {
  const { customers, addCustomer } = useAppContext();

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClient, setNewClient] = useState({ name: "", phone: "", address: "", gst: "" });

  const containerRef = useRef(null);
  const searchRef = useRef(null);

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase()) ||
    c.address?.toLowerCase().includes(query.toLowerCase())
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

  const handleSelect = (customer) => {
    onChange(customer);
    setOpen(false);
    setQuery("");
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange(null);
    setQuery("");
  };

  const handleAddClient = () => {
    if (!newClient.name.trim()) return;
    const created = { ...newClient, id: `c${Date.now()}` };
    addCustomer(created);
    onChange(created);
    setNewClient({ name: "", phone: "", address: "", gst: "" });
    setShowAddModal(false);
    setOpen(false);
  };

  return (
    <>
      <div className="relative" ref={containerRef}>
        {/* Trigger */}
        <div
          onClick={() => setOpen(true)}
          className={`flex items-center justify-between w-full border rounded-lg px-3 py-2.5 cursor-pointer bg-white transition-all
            ${open ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300 hover:border-gray-400"}`}
        >
          <span className={`text-sm truncate ${value ? "text-gray-800 font-medium" : "text-gray-400"}`}>
            {value ? value.name : "Search client name or type to filter..."}
          </span>
          <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
            {value && (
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
        {open && (
          <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-2xl overflow-hidden origin-top animate-dropdown-down will-change-transform">
            {/* Search */}
            <div className="p-2 border-b border-gray-100 bg-gray-50">
              <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-200 transition-all">
                <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                </svg>
                <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search..." className="text-sm outline-none w-full bg-transparent" />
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
                  <div className="text-sm text-gray-400">No clients found for "{query}"</div>
                </li>
              ) : (
                filtered.map((c) => (
                  <li key={c.id} onClick={() => handleSelect(c)}
                    className={`px-4 py-3 hover:bg-blue-50 cursor-pointer flex items-start gap-3 transition-colors ${value?.id === c.id ? "bg-blue-50" : ""}`}>
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center flex-shrink-0 mt-0.5 text-sm border border-indigo-100">
                      🏢
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-gray-800 truncate">{c.name}</div>
                      <div className="text-xs text-gray-500 truncate mt-0.5">{c.address}</div>
                    </div>
                    {value?.id === c.id && (
                      <svg className="w-4 h-4 text-blue-500 ml-auto flex-shrink-0 mt-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414L8.414 15 3.293 9.879a1 1 0 011.414-1.414L8.414 12.172l6.879-6.879a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </li>
                ))
              )}
            </ul>

            {/* Add New Client */}
            <div onClick={() => { setOpen(false); setShowAddModal(true); }}
              className="px-4 py-3 text-sm text-blue-600 font-semibold hover:bg-blue-50 cursor-pointer flex items-center gap-2 border-t border-gray-100 transition-colors">
              <span className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center font-bold leading-none flex-shrink-0">+</span>
              Add New Client
            </div>
          </div>
        )}
      </div>

      {/* Add New Client Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-800">Add New Client</h3>
              <button onClick={() => setShowAddModal(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500">×</button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Client Name <span className="text-red-500">*</span>
                </label>
                <input value={newClient.name}
                  onChange={(e) => setNewClient((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. ABC Enterprises"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Phone</label>
                <input value={newClient.phone}
                  onChange={(e) => setNewClient((p) => ({ ...p, phone: validatePhoneInput(e.target.value) }))}
                  placeholder="e.g. 9876543210"
                  maxLength="10"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">GST No.</label>
                <input value={newClient.gst}
                  onChange={(e) => setNewClient((p) => ({ ...p, gst: e.target.value }))}
                  placeholder="e.g. 27AAAAA0000A1Z5"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Address</label>
                <textarea value={newClient.address}
                  onChange={(e) => setNewClient((p) => ({ ...p, address: e.target.value }))}
                  placeholder="e.g. 12, Industrial Area, Delhi - 110001"
                  rows={2}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none resize-none" />
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <button onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 font-medium">
                Cancel
              </button>
              <button onClick={handleAddClient} disabled={!newClient.name.trim()}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg">
                Add Client
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}