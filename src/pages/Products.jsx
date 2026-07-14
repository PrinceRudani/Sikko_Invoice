import { useEffect, useRef, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { canManageProducts, getDenialReason } from "../utils/rolePermissions";
import PermissionToast from "../components/PermissionToast";

const PER_PAGE = 12;

const CATEGORY_META = {
  "Organic Certified": { label: "ORG. CERT. AGRO CHEMICALS", icon: "🌿", badge: "bg-indigo-50 text-indigo-600" },
  General: { label: "GENERAL", icon: "📦", badge: "bg-slate-100 text-slate-600" },
};

function formatCategoryLabel(category) {
  if (!category) return "GENERAL";
  const normalized = String(category).trim();
  return CATEGORY_META[normalized]?.label || normalized.toUpperCase().replace(/_/g, " ");
}

function getCategoryMeta(category) {
  const normalized = String(category || "General").trim();
  return CATEGORY_META[normalized] || {
    label: formatCategoryLabel(normalized),
    icon: "📦",
    badge: "bg-slate-100 text-slate-600",
  };
}

function getProductSubtitle(product) {
  return product?.description || product?.shortDescription || product?.note || product?.category || "Product details";
}

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function CustomDropdown({ options, value, onChange, placeholder }) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const dropRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    const handleClick = (event) => {
      if (!dropRef.current?.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const dropdownHeight = 300;
      setOpenUp(spaceBelow < dropdownHeight && spaceAbove > spaceBelow);
    }
  }, [isOpen]);

  return (
    <div className="relative" ref={dropRef}>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen((current) => !current)}
        className="flex w-full items-center justify-between rounded-xl border-2 border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-left text-sm font-medium text-gray-700 transition-all"
        style={{
          borderColor: isOpen ? "#4f46e5" : "#e5e7eb",
          boxShadow: isOpen ? "0 0 0 3px rgba(79, 70, 229, 0.1)" : "none",
        }}
      >
        <span className={value ? "font-semibold text-gray-900" : "text-gray-500"}>{value || placeholder}</span>
        <svg className={`h-5 w-5 text-indigo-600 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className={`absolute left-0 right-0 z-50 w-full max-h-72 overflow-y-auto rounded-xl border border-gray-100 bg-white shadow-2xl ${openUp ? "bottom-full mb-2 origin-bottom animate-dropdown-up" : "top-full mt-2 origin-top animate-dropdown-down"} will-change-transform`}>
          <button
            onClick={() => {
              onChange("");
              setIsOpen(false);
            }}
            className="w-full border-b border-gray-100 px-4 py-3 text-left text-sm font-medium text-gray-600 transition-colors hover:bg-indigo-50"
          >
            {placeholder}
          </button>
          {options.map((option, index) => (
            <button
              key={option}
              onClick={() => {
                onChange(option);
                setIsOpen(false);
              }}
              className={`w-full px-4 py-3 text-left text-sm font-medium transition-colors ${value === option ? "bg-indigo-600 text-white shadow-md" : "text-gray-700 hover:bg-indigo-50 hover:text-indigo-700"} ${index < options.length - 1 ? "border-b border-gray-50" : ""}`}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ProductModal({ open, onClose, onSave, initial = null }) {
  const [form, setForm] = useState(initial || { name: "", hsn: "", price: "", unit: "", category: "" });
  if (!open) return null;

  const updateField = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const inputClass = "w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-sm placeholder:text-gray-300 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";
  const categories = Object.keys(CATEGORY_META);

  return (
    <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="animate-scale-in w-full max-w-md rounded-2xl border border-gray-100 bg-white p-7 shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">{initial ? "Edit Product" : "New Product"}</h2>
          <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-50 text-lg text-gray-400 hover:bg-gray-100">×</button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-gray-400">Product Name <span className="text-red-400">*</span></label>
            <input name="name" value={form.name} onChange={updateField} placeholder="e.g. SIKKORIN" className={inputClass} />
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-gray-400">HSN Code</label>
              <input name="hsn" value={form.hsn} onChange={updateField} placeholder="3808" className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-gray-400">Unit Price (₹) <span className="text-red-400">*</span></label>
              <input name="price" value={form.price} onChange={updateField} type="number" placeholder="1200" className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-gray-400">Unit</label>
              <CustomDropdown options={["Per Roll", "Per Ton", "Per Kg", "Per Litre", "Per Ltr", "Per Pack", "Per Piece", "Per Bag", "Per Tube", "Per Bottle"]} value={form.unit} onChange={(value) => setForm({ ...form, unit: value })} placeholder="Select unit" />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-gray-400">Category</label>
              <CustomDropdown options={categories} value={form.category} onChange={(value) => setForm({ ...form, category: value })} placeholder="Select category" />
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button onClick={onClose} className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-500 hover:bg-gray-50">Cancel</button>
          <button
            onClick={() => {
              if (!form.name.trim() || !form.price) return;
              onSave({ ...form, price: parseFloat(form.price) });
              if (!initial) setForm({ name: "", hsn: "", price: "", unit: "", category: "" });
            }}
            disabled={!form.name.trim() || !form.price}
            className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-30"
          >
            {initial ? "Save Changes" : "Add Product"}
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteConfirm({ open, name, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center">
      <div className="animate-scale-in w-full max-w-sm rounded-2xl border border-gray-100 bg-white p-7 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
          <svg className="h-7 w-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>
        <h3 className="mb-1 text-base font-bold text-gray-900">Delete Product</h3>
        <p className="mb-6 text-sm text-gray-400">Remove <span className="font-semibold text-gray-600">"{name}"</span> permanently?</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-500 hover:bg-gray-50">Cancel</button>
          <button onClick={onConfirm} className="flex-1 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600">Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function Products() {
  const { products = [], addProduct: ctxAddProduct, updateProduct: ctxUpdateProduct, deleteProduct: ctxDeleteProduct } = useAppContext();
  const { user } = useAuth();
  const canManage = canManageProducts(user);

  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [page, setPage] = useState(1);
  const [view, setView] = useState("table");
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [permToast, setPermToast] = useState(null);
  const [catDropOpen, setCatDropOpen] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [search, filterCat]);

  const categories = [...new Set(products.map((product) => product.category || "General"))].sort();

  const buildCategorySummary = (items) => {
    const counts = {};
    for (const p of items) {
      const key = p.category || "General";
      counts[key] = (counts[key] || 0) + 1;
    }
    return Object.keys(counts).map((k) => ({ category: k, count: counts[k], meta: getCategoryMeta(k) }));
  };

  const summaryCards = buildCategorySummary(products);
  const hasActiveFilter = search || filterCat !== "all";

  const filtered = products.filter((product) => {
    let matchSearch = true;
    let matchCategory = true;

    if (search) {
      const query = search.toLowerCase();
      matchSearch = (product.name || "").toLowerCase().includes(query)
        || (product.hsn || "").includes(query)
        || (product.category || "").toLowerCase().includes(query);
    }

    if (filterCat !== "all") {
      matchCategory = product.category === filterCat;
    }

    return matchSearch && matchCategory;
  });

  const clearFilters = () => { setSearch(""); setFilterCat("all"); setPage(1); };

  const totalPages = Math.ceil(filtered.length / PER_PAGE) || 1;
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const EditIcon = () => (
    <svg className="h-[14px] w-[14px]" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
      <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  );

  const TrashIcon = () => (
    <svg className="h-[14px] w-[14px]" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
      <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );

  const Pagination = () => (filtered.length <= PER_PAGE ? null : (
    <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
      <span>Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}</span>
      <div className="flex items-center gap-1">
        <button onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-30">Previous</button>
        {Array.from({ length: Math.min(totalPages, 5) }, (_, index) => index + 1).map((currentPage) => (
          <button key={currentPage} onClick={() => setPage(currentPage)} className={`h-8 w-8 rounded-lg text-xs font-semibold ${page === currentPage ? "bg-indigo-600 text-white shadow-sm" : "text-slate-500 hover:bg-slate-50"}`}>{currentPage}</button>
        ))}
        {totalPages > 5 && <span className="px-1 text-slate-300">…</span>}
        {totalPages > 5 && <button onClick={() => setPage(totalPages)} className={`h-8 w-8 rounded-lg text-xs font-semibold ${page === totalPages ? "bg-indigo-600 text-white" : "text-slate-500 hover:bg-slate-50"}`}>{totalPages}</button>}
        <button onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages} className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-30">Next</button>
      </div>
    </div>
  ));

  return (
    <div className="min-h-screen p-2 sm:p-4 md:p-6 lg:p-8 bg-gray-50/50">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-4 sm:gap-5">
        <div className="flex flex-col gap-3 sm:gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Products</h1>
            </div>
            <p className="text-[11px] sm:text-sm text-slate-500">Catalog, pricing, categories, and quick inventory actions.</p>
          </div>

          <div className="flex flex-row sm:items-center justify-between xl:justify-end gap-2 sm:gap-3 w-full xl:w-auto">
            <div className="rounded-xl sm:rounded-2xl border border-slate-200/80 bg-white/90 px-3 sm:px-4 py-2 sm:py-3 shadow-sm backdrop-blur flex-1 sm:flex-none">
              <div className="text-[9px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">Total</div>
              <div className="mt-0.5 sm:mt-1 text-lg sm:text-2xl font-bold text-slate-900">{products.length}</div>
            </div>
            <button
              onClick={() => {
                if (!canManage) {
                  setPermToast({ type: "denied", message: getDenialReason("manage_products", user) });
                  return;
                }
                setAddOpen(true);
              }}
              className={`btn-press inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-indigo-600 px-3 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-colors hover:bg-indigo-700 flex-[2] sm:flex-none ${!canManage ? "opacity-60" : ""}`}
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
              <span className="hidden sm:inline">Add new product</span>
              <span className="sm:hidden">Add Product</span>
            </button>
          </div>
        </div>

        {summaryCards.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-3">
            {summaryCards.slice(0, 8).map((sc) => (
              <button
                key={sc.category}
                onClick={() => {
                  setFilterCat(sc.category);
                  setPage(1);
                  setSearch("");
                }}
                className={`group flex items-center justify-between rounded-lg sm:rounded-2xl border px-3 sm:px-4 py-2 sm:py-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${filterCat === sc.category ? "border-indigo-300 bg-indigo-50 shadow-md ring-1 ring-indigo-300" : "border-slate-200/50 bg-white shadow-sm hover:border-indigo-100"}`}
              >
                <span className={`text-[10px] sm:text-xs font-semibold truncate ${filterCat === sc.category ? "text-indigo-700" : "text-slate-500 group-hover:text-indigo-600"}`}>
                  {sc.category}
                </span>
                <span className={`ml-2 rounded-full px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold ${filterCat === sc.category ? "bg-indigo-200 text-indigo-800" : "bg-slate-100 text-slate-600"}`}>
                  {sc.count}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-4 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
            <div className="relative flex-1">
              <svg className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <input
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                placeholder="Search products..."
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-11 pr-10 text-sm text-slate-700 placeholder:text-slate-300 focus:border-indigo-300 focus:outline-none focus:ring-4 focus:ring-indigo-100"
              />
              {search && (
                <button
                  onClick={() => { setSearch(""); setPage(1); }}
                  className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-slate-200 text-[11px] text-slate-500 transition-colors hover:bg-slate-300"
                >
                  ×
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 xl:justify-end">
              <div className="relative">
                <button
                  onClick={() => setCatDropOpen((current) => !current)}
                  className="inline-flex min-w-[180px] items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                >
                  <span className="truncate">{filterCat === "all" ? "All Categories" : formatCategoryLabel(filterCat)}</span>
                  <svg className={`h-4 w-4 text-slate-400 transition-transform ${catDropOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {catDropOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setCatDropOpen(false)} />
                    <div className="absolute left-0 top-full z-50 mt-2 max-h-[320px] w-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white py-2 shadow-2xl">
                      <button
                        onClick={() => { setFilterCat("all"); setCatDropOpen(false); setPage(1); }}
                        className={`flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm transition-colors ${filterCat === "all" ? "bg-indigo-50 font-semibold text-indigo-600" : "text-slate-600 hover:bg-slate-50"}`}
                      >
                        <span className="h-2 w-2 rounded-full bg-slate-300" />
                        All Categories
                      </button>
                      <div className="my-1 h-px bg-slate-100" />
                      {categories.map((category) => {
                        const meta = getCategoryMeta(category);
                        const dotClass = meta.badge.includes("emerald") ? "bg-emerald-500" : "bg-slate-400";

                        return (
                          <button
                            key={category}
                            onClick={() => { setFilterCat(category); setCatDropOpen(false); setPage(1); }}
                            className={`flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm transition-colors ${filterCat === category ? "bg-indigo-50 font-semibold text-indigo-600" : "text-slate-600 hover:bg-slate-50"}`}
                          >
                            <span className={`h-2 w-2 rounded-full ${dotClass}`} />
                            <span className="truncate">{formatCategoryLabel(category)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1">
                {[{ key: "table", label: "Table" }, { key: "cards", label: "Cards" }].map((item) => (
                  <button
                    key={item.key}
                    onClick={() => setView(item.key)}
                    className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${view === item.key ? "bg-indigo-600 text-white shadow-sm" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {hasActiveFilter && (
            <div className="flex flex-wrap items-center gap-2 animate-fade-in">
              {search && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600">
                  Search: "{search}"
                  <button onClick={() => { setSearch(""); setPage(1); }} className="text-[11px] font-bold hover:text-indigo-800">×</button>
                </span>
              )}
              {filterCat !== "all" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-600">
                  {formatCategoryLabel(filterCat)}
                  <button onClick={() => { setFilterCat("all"); setPage(1); }} className="text-[11px] font-bold hover:text-purple-800">×</button>
                </span>
              )}
              <button onClick={clearFilters} className="ml-1 text-xs text-slate-400 underline-offset-2 transition-colors hover:text-slate-600 hover:underline">Clear all</button>
            </div>
          )}

          {view === "table" && (
            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70">
                      <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Product</th>
                      <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">HSN</th>
                      <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Price</th>
                      <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Unit</th>
                      <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Category</th>
                      <th className="px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginated.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-20 text-center text-sm text-slate-300">{search ? `No results for "${search}"` : "No products yet"}</td>
                      </tr>
                    ) : (
                      paginated.map((product) => {
                        const meta = getCategoryMeta(product.category);

                        return (
                          <tr key={product.id} className="group transition-colors hover:bg-slate-50/80">
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm ${meta.badge}`}>{meta.icon}</div>
                                <div className="min-w-0">
                                  <div className="font-semibold text-slate-900">{product.name}</div>
                                  <div className="text-xs text-slate-400">{getProductSubtitle(product)}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-4 font-mono text-[12px] text-slate-400">{product.hsn || "—"}</td>
                            <td className="px-3 py-4 font-bold text-emerald-600">{formatCurrency(product.price)}</td>
                            <td className="px-3 py-4 text-[13px] text-slate-500">{product.unit || "—"}</td>
                            <td className="px-3 py-4">{product.category ? <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${meta.badge}`}>{formatCategoryLabel(product.category)}</span> : "—"}</td>
                            <td className="px-3 py-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => {
                                    if (!canManage) { setPermToast({ type: "denied", message: getDenialReason("manage_products", user) }); return; }
                                    setEditTarget(product);
                                  }}
                                  className={`inline-flex h-9 items-center gap-1 rounded-xl border px-3 text-sm font-medium transition-colors ${canManage ? "border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600" : "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300"}`}
                                  title="Edit"
                                >
                                  <EditIcon />
                                  Edit
                                </button>
                                <button
                                  onClick={() => {
                                    if (!canManage) { setPermToast({ type: "denied", message: getDenialReason("manage_products", user) }); return; }
                                    setDeleteTarget(product);
                                  }}
                                  className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${canManage ? "border-rose-100 bg-rose-50 text-rose-400 hover:border-rose-200 hover:bg-rose-100 hover:text-rose-600" : "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300"}`}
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
              <Pagination />
            </div>
          )}

          {view === "cards" && (
            <>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {paginated.length === 0 ? (
                  <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-gradient-to-br from-slate-50 to-slate-100 py-16 text-center text-sm text-slate-400">
                    <div className="text-3xl mb-2">📭</div>
                    <p>No products found</p>
                  </div>
                ) : (
                  paginated.map((product) => {
                    const meta = getCategoryMeta(product.category);

                    const getCardGradient = (category) => {
                      const categoryLower = String(category || "").toLowerCase();
                      if (categoryLower.includes("pesticide")) return "bg-gradient-to-br from-red-50/60 to-rose-50/40 hover:from-red-50/80 hover:to-rose-50/60";
                      if (categoryLower.includes("fertilizer") || categoryLower.includes("bio")) return "bg-gradient-to-br from-emerald-50/60 to-green-50/40 hover:from-emerald-50/80 hover:to-green-50/60";
                      if (categoryLower.includes("fungicide")) return "bg-gradient-to-br from-purple-50/60 to-violet-50/40 hover:from-purple-50/80 hover:to-violet-50/60";
                      if (categoryLower.includes("herbicide")) return "bg-gradient-to-br from-orange-50/60 to-amber-50/40 hover:from-orange-50/80 hover:to-amber-50/60";
                      if (categoryLower.includes("household")) return "bg-gradient-to-br from-violet-50/60 to-indigo-50/40 hover:from-violet-50/80 hover:to-indigo-50/60";
                      if (categoryLower.includes("sprayer") || categoryLower.includes("agro")) return "bg-gradient-to-br from-cyan-50/60 to-sky-50/40 hover:from-cyan-50/80 hover:to-sky-50/60";
                      if (categoryLower.includes("pgr")) return "bg-gradient-to-br from-blue-50/60 to-indigo-50/40 hover:from-blue-50/80 hover:to-indigo-50/60";
                      return "bg-gradient-to-br from-slate-50/60 to-gray-50/40 hover:from-slate-50/80 hover:to-gray-50/60";
                    };

                    return (
                      <div key={product.id} className={`group rounded-2xl border border-slate-200/60 ${getCardGradient(product.category)} p-3.5 shadow-sm transition-all duration-300 hover:shadow-lg hover:border-slate-300/80 backdrop-blur-sm`}>
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <span className={`inline-flex rounded-lg px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] shadow-sm ${meta.badge}`}>{meta.label}</span>
                          <span className="text-lg group-hover:scale-110 transition-transform duration-300">{meta.icon}</span>
                        </div>

                        <div className="mb-3">
                          <h3 className="text-sm font-bold text-slate-900 leading-tight group-hover:text-indigo-700 transition-colors">{product.name}</h3>
                          <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{getProductSubtitle(product)}</p>
                        </div>

                        <div className="space-y-2.5 mb-3 pb-3 border-b border-slate-200/50">
                          <div className="flex items-baseline justify-between">
                            <span className="text-[9px] font-semibold uppercase text-slate-400 tracking-[0.1em]">Price</span>
                            <span className="text-sm font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">{formatCurrency(product.price)}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-semibold uppercase text-slate-400 tracking-[0.1em]">Unit/HSN</span>
                            <span className="text-xs text-slate-600 font-medium">{product.unit || "—"} • <span className="font-semibold text-slate-700">{product.hsn || "—"}</span></span>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => { if (!canManage) { setPermToast({ type: "denied", message: getDenialReason("manage_products", user) }); return; } setEditTarget(product); }}
                            className={`inline-flex h-8 items-center gap-1 rounded-lg border text-xs font-semibold transition-all duration-200 ${canManage ? "border-indigo-200/50 bg-indigo-50/60 text-indigo-700 hover:border-indigo-300 hover:bg-indigo-100/70 hover:shadow-sm shadow-sm" : "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300"}`}
                          >
                            <EditIcon />
                            Edit
                          </button>
                          <button
                            onClick={() => { if (!canManage) { setPermToast({ type: "denied", message: getDenialReason("manage_products", user) }); return; } setDeleteTarget(product); }}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-all duration-200 ${canManage ? "border-rose-200/50 bg-rose-50/60 text-rose-500 hover:border-rose-300 hover:bg-rose-100/70 hover:shadow-sm hover:text-rose-600 shadow-sm" : "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300"}`}
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {filtered.length > PER_PAGE && (
                <div className="mt-4 flex justify-center">
                  <div className="flex items-center gap-1">
                    <button onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-30">Previous</button>
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, index) => index + 1).map((currentPage) => (
                      <button key={currentPage} onClick={() => setPage(currentPage)} className={`h-8 w-8 rounded-lg text-xs font-semibold ${page === currentPage ? "bg-indigo-600 text-white" : "text-slate-500 hover:bg-slate-50"}`}>{currentPage}</button>
                    ))}
                    <button onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-30">Next</button>
                  </div>
                </div>
              )}
            </>
          )}

          <ProductModal open={addOpen} onClose={() => setAddOpen(false)} onSave={(data) => { ctxAddProduct(data, user); setAddOpen(false); }} />
          <ProductModal open={!!editTarget} initial={editTarget} onClose={() => setEditTarget(null)} onSave={(data) => { ctxUpdateProduct(editTarget.id, data, user); setEditTarget(null); }} />
          <DeleteConfirm open={!!deleteTarget} name={deleteTarget?.name} onCancel={() => setDeleteTarget(null)} onConfirm={() => { ctxDeleteProduct(deleteTarget.id, user); setDeleteTarget(null); }} />

          {permToast && (
            <PermissionToast type={permToast.type} message={permToast.message} onClose={() => setPermToast(null)} />
          )}
        </div>
      </div>
    </div>
  );
}
