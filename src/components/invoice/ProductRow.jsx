import { useState, useRef, useEffect, useMemo } from "react";
import { useAppContext } from "../../context/AppContext";

export default function ProductRow({ row, onChange, onRemove, showRemove }) {
  const { products, addProduct } = useAppContext();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: "", hsn: "", price: "", unit: "" });

  const containerRef = useRef(null);
  const searchRef = useRef(null);

  const selectedProduct = useMemo(() => products.find((p) => p.id === row.productId), [products, row.productId]);

  const grouped = useMemo(() => {
    return products.reduce((acc, p) => {
      const cat = p.category || "General";
      acc[cat] = acc[cat] || [];
      acc[cat].push(p);
      return acc;
    }, {});
  }, [products]);

  const filtered = useMemo(() => {
    if (!query) return null;
    const lowered = query.toLowerCase();
    return products.filter((p) => p.name.toLowerCase().includes(lowered));
  }, [products, query]);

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

  const handleSelect = (product) => {
    onChange("productId", product.id);
    onChange("hsn", product.hsn);
    onChange("unitPrice", product.price);
    onChange("unit", product.unit);
    setOpen(false);
    setQuery("");
  };

  const handleAddProduct = () => {
    if (!newProduct.name.trim()) return;
    const created = {
      id: `p${Date.now()}`,
      name: newProduct.name.trim(),
      category: "Custom",
      hsn: newProduct.hsn.trim(),
      price: parseFloat(newProduct.price) || 0,
      unit: newProduct.unit.trim(),
    };
    addProduct(created);
    handleSelect(created);
    setNewProduct({ name: "", hsn: "", price: "", unit: "" });
    setShowAddModal(false);
  };

  return (
    <>
      <div className="flex flex-col sm:grid sm:grid-cols-[2fr_1fr_1.2fr_1fr_0.8fr_1.2fr_32px] gap-3 sm:gap-2 items-start sm:items-center bg-gray-50 sm:bg-transparent sm:hover:bg-blue-50/30 border border-gray-200 sm:border-transparent sm:border-b-gray-200 rounded-xl sm:rounded-none p-3 sm:px-2 sm:py-2 transition-all group relative">

        {/* Product dropdown */}
        <div className="relative w-full sm:w-auto" ref={containerRef}>
          <div className="sm:hidden text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Product *</div>
          <div
            onClick={() => setOpen(true)}
            className={`flex items-center justify-between border rounded-lg px-3 py-2 cursor-pointer bg-white transition-all
              ${open ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300 hover:border-gray-400"}`}
          >
            <span className={`text-sm truncate ${selectedProduct ? "text-gray-800 font-semibold" : "text-gray-400"}`}>
              {selectedProduct?.name || "Select product"}
            </span>
            <svg className={`w-3.5 h-3.5 text-gray-400 ml-2 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>

          {open && (
            <div className="absolute z-[100] mb-2 w-full sm:w-[350px] bg-white border border-gray-200 rounded-xl shadow-2xl overflow-hidden left-0 bottom-full origin-bottom animate-dropdown-up will-change-transform">
              <div className="p-2 border-b border-gray-100 bg-gray-50">
                <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 focus-within:border-blue-400 transition-all">
                  <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                  </svg>
                  <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search product..." className="text-sm outline-none w-full bg-transparent" />
                </div>
              </div>

              <div className="max-h-52 overflow-y-auto">
                {filtered ? (
                  filtered.length === 0 ? (
                    <div className="px-4 py-6 text-center text-sm text-gray-400">No products found</div>
                  ) : (
                    <ul>{filtered.map((p) => <ProductOption key={p.id} product={p} selected={row.productId === p.id} onSelect={handleSelect} />)}</ul>
                  )
                ) : (
                  Object.entries(grouped).map(([category, prods]) => (
                    <div key={category}>
                      <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-400 bg-gray-50 border-y border-gray-100">{category}</div>
                      <ul>{prods.map((p) => <ProductOption key={p.id} product={p} selected={row.productId === p.id} onSelect={handleSelect} />)}</ul>
                    </div>
                  ))
                )}
              </div>

              <div onClick={() => { setOpen(false); setShowAddModal(true); }}
                className="px-3 py-2.5 text-sm text-blue-600 font-semibold hover:bg-blue-50 cursor-pointer flex items-center gap-2 border-t border-gray-100 transition-colors">
                <span className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center font-bold leading-none">+</span>
                Add New Product
              </div>
            </div>
          )}
        </div>

        {/* HSN */}
        <div className="w-full sm:w-auto">
          <div className="sm:hidden text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1">HSN Code</div>
          <input value={row.hsn} onChange={(e) => onChange("hsn", e.target.value)} placeholder="0000"
            className="border border-gray-300 rounded-lg px-2.5 py-2 text-sm sm:text-center focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none bg-white w-full" />
        </div>

        {/* Unit Price */}
        <div className="w-full sm:w-auto">
          <div className="sm:hidden text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Unit Price (₹)</div>
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
            <input type="number" min={0} value={row.unitPrice}
              onChange={(e) => onChange("unitPrice", parseFloat(e.target.value) || 0)}
              className="border border-gray-300 rounded-lg pl-6 pr-2 py-2 text-sm sm:text-right focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none bg-white w-full" />
          </div>
        </div>

        {/* Unit */}
        <div className="grid grid-cols-1 gap-3 w-full sm:flex sm:w-auto sm:gap-2">
          <div className="w-full sm:w-auto">
            <div className="sm:hidden text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Unit</div>
            <input value={row.unit} onChange={(e) => onChange("unit", e.target.value)} placeholder="Per Piece"
              className="border border-gray-300 rounded-lg px-2.5 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none bg-white w-full" />
          </div>
        </div>


        {/* Qty */}
        <div className="grid grid-cols-1 gap-3 w-full sm:flex sm:w-auto sm:gap-2">
          <div className="w-full sm:w-auto">
            <div className="sm:hidden text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Qty</div>
            <input type="number" min={1} value={row.qty === 0 || row.qty === "" ? "" : row.qty}
              onChange={(e) => onChange("qty", e.target.value)}
              className="border border-gray-300 rounded-lg px-2 py-2 text-sm sm:text-center focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none bg-white w-full" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 w-full sm:flex sm:w-auto sm:gap-2">
          {/* Qt/sc */}
          <div className="w-full sm:w-auto">
            <div className="sm:hidden text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Qt/sc</div>
            <input type="number" min={1} value={row.qtsc === 0 || row.qtsc === "" ? "" : row.qtsc}
              onChange={(e) => onChange("qtsc", e.target.value)}
              className="border border-gray-300 rounded-lg px-2 py-2 text-sm sm:text-center focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none bg-white w-full" />
          </div>
        </div>

        {/* Total */}
        <div className="w-full sm:w-auto flex justify-between sm:block items-center mt-1 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-0 border-gray-200">
          <div className="sm:hidden text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Total Amount</div>
          <div className="text-right">
            <span className="text-sm font-bold text-gray-800">
              {row.total > 0 ? `₹${row.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}` : "—"}
            </span>
          </div>
        </div>

        {/* Delete */}
        <div className="absolute top-3 right-3 sm:relative sm:top-0 sm:right-0 flex items-center justify-center">
          {showRemove ? (
            <button onClick={onRemove}
              className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 sm:bg-transparent text-red-500 sm:text-gray-300 sm:hover:text-red-500 flex items-center justify-center transition-all sm:opacity-0 group-hover:opacity-100">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          ) : <div className="hidden sm:block w-7 h-7" />}
        </div>
      </div>

      {/* Add New Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-800">Add New Product</h3>
              <button onClick={() => setShowAddModal(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500">×</button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input value={newProduct.name} onChange={(e) => setNewProduct((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. HEN"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">HSN Code</label>
                  <input value={newProduct.hsn} onChange={(e) => setNewProduct((p) => ({ ...p, hsn: e.target.value }))}
                    placeholder="e.g. 0407"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Unit Price (₹)</label>
                  <input type="number" value={newProduct.price} onChange={(e) => setNewProduct((p) => ({ ...p, price: e.target.value }))}
                    placeholder="e.g. 1200"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Unit</label>
                <input value={newProduct.unit} onChange={(e) => setNewProduct((p) => ({ ...p, unit: e.target.value }))}
                  placeholder="e.g. Per Fitter"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none" />
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 font-medium">Cancel</button>
              <button onClick={handleAddProduct} disabled={!newProduct.name.trim()}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-sm font-semibold rounded-lg">Add Product</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ProductOption({ product, selected, onSelect }) {
  return (
    <li onClick={() => onSelect(product)}
      className={`px-3 py-2.5 cursor-pointer flex items-center justify-between hover:bg-blue-50 transition-colors ${selected ? "bg-blue-50" : ""}`}>
      <div>
        <div className="text-sm font-medium text-gray-800">{product.name}</div>
        <div className="text-xs text-gray-400">HSN: {product.hsn} · {product.unit}</div>
      </div>
      <div className="text-right ml-3">
        <div className="text-sm font-semibold text-gray-700">₹{product.price.toLocaleString("en-IN")}</div>
        {selected && (
          <svg className="w-4 h-4 text-blue-500 ml-auto mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414L8.414 15 3.293 9.879a1 1 0 011.414-1.414L8.414 12.172l6.879-6.879a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        )}
      </div>
    </li>
  );
}