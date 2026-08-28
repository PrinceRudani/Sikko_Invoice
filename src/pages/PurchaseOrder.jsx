// src/pages/PurchaseOrder.jsx
import { useState, useEffect, useRef, useMemo } from "react";
import { useAppContext } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { useSearchParams, useNavigate } from "react-router-dom";
import { numberToWords, formatINR } from "../utils/invoiceHelpers";
import { generatePOPDF } from "../utils/generatePOPDF";
import { COMPANY_DETAILS as COMPANY } from "../data/mockData";
import { canEditInvoice, canCreateInvoice, ROLES } from "../utils/rolePermissions";
import PermissionToast from "../components/PermissionToast";
import VendorSearch from "../components/invoice/VendorSearch";

const SpinnerIcon = () => (
  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      fill="currentColor"
    />
  </svg>
);

const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 3000);
    return () => window.clearTimeout(timer);
  }, [onClose]);
  const bgColor = type === "success" ? "bg-green-500" : "bg-red-500";
  return (
    <div className={`fixed bottom-6 right-6 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg animate-fade-in-up z-[200]`}>
      {message}
    </div>
  );
};

const STATUS_OPTIONS = ["DRAFT", "CONFIRMED", "SENT", "RECEIVED", "CANCELLED"];
const STATUS_LABELS = {
  DRAFT: "Draft",
  CONFIRMED: "Accepted",
  SENT: "Sent",
  RECEIVED: "Received",
  CANCELLED: "Cancelled",
};
const GST_RATE_OPTIONS = [0, 5, 12, 18, 28];

const getNextPONumber = (purchaseOrders = []) => {
  const currentYear = new Date().getFullYear();
  const nums = [];

  purchaseOrders.forEach((po) => {
    const match = String(po.poNo || "").match(/^PO-(\d{4})-(\d+)$/);
    if (match && Number(match[1]) === currentYear) {
      nums.push(Number(match[2]));
    }
  });

  const stored = localStorage.getItem("po_history");
  if (stored && stored !== "undefined") {
    try {
      JSON.parse(stored).forEach((po) => {
        const match = String(po.poNo || "").match(/^PO-(\d{4})-(\d+)$/);
        if (match && Number(match[1]) === currentYear) {
          nums.push(Number(match[2]));
        }
      });
    } catch (e) {
      console.error("Failed to parse po_history:", e);
    }
  }

  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `PO-${currentYear}-${String(next).padStart(4, "0")}`;
};

export default function PurchaseOrder() {
  const { products, vendors, purchaseOrders, addPurchaseOrder, updatePurchaseOrder } = useAppContext();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const poId = searchParams.get("id");
  const [isLoading, setIsLoading] = useState(!!poId);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [permToast, setPermToast] = useState(null);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [productSearch, setProductSearch] = useState({});
  const dropdownRefs = useRef({});

  // Basic state
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [poNo, setPoNo] = useState(() => getNextPONumber(purchaseOrders));
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [status, setStatus] = useState("DRAFT");
  const [showStatusDrop, setShowStatusDrop] = useState(false);
  const [gstType, setGstType] = useState("igst");
  const [gstRate, setGstRate] = useState(18);
  const [showGstRateDrop, setShowGstRateDrop] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("");
  const [deliveryTerms, setDeliveryTerms] = useState("");
  const [notes, setNotes] = useState("");
  const [rows, setRows] = useState([{ id: "0", productId: "", productName: "", hsn: "", qty: 0,qtsc:0, unitPrice: 0 }]);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!poId) {
      setPoNo(getNextPONumber(purchaseOrders));
    }
  }, [poId, purchaseOrders]);

  // Load PO if editing
  useEffect(() => {
    if (poId && isLoading && purchaseOrders.length > 0) {
      const existingPO = purchaseOrders.find((po) => po.id === poId);
      if (existingPO) {
        if (user && !canEditInvoice(user, existingPO)) {
          setIsReadOnly(true);
        }

        setPoNo(existingPO.poNo);
        setDate(existingPO.date);
        setStatus(existingPO.status || "DRAFT");
        setGstType(existingPO.gstType || "igst");
        setGstRate(existingPO.gstRate || 18);
        setDeliveryDate(existingPO.deliveryDate || "");
        setPaymentTerms(existingPO.paymentTerms || "");
        setDeliveryTerms(existingPO.deliveryTerms || "");
        setNotes(existingPO.notes || "");
        
        if (existingPO.vendor) {
          setSelectedVendor(existingPO.vendor);
        }

        if (existingPO.rows && existingPO.rows.length > 0) {
          setRows(existingPO.rows);
        }

        setIsLoading(false);
      }
    }
  }, [poId, purchaseOrders.length]);

  // Handle dropdown click outside
  useEffect(() => {
    const handler = (e) => {
      if (openDropdown !== null && !dropdownRefs.current[openDropdown]?.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [openDropdown]);

  // Calculate totals
  const groupedProducts = useMemo(() => {
    return products.reduce((acc, p) => {
      const cat = p.category || "General";
      acc[cat] = acc[cat] || [];
      acc[cat].push(p);
      return acc;
    }, {});
  }, [products]);

  const previewRows = rows.map((row) => {
    const qty = Number(row.qty) || 0;
    const unitPrice = Number(row.unitPrice) || 0;
    const taxable = qty * unitPrice;
    const gstAmt = (taxable * Number(gstRate || 0)) / 100;
    return {
      ...row,
      qty,
      unitPrice,
      taxable,
      gstAmt,
      total: taxable + gstAmt,
    };
  });

  const totalTaxable = previewRows.reduce((sum, row) => sum + row.taxable, 0);
  const totalGst = previewRows.reduce((sum, row) => sum + row.gstAmt, 0);
  const grandTotal = totalTaxable + totalGst;

  const statusColor = {
    DRAFT: "bg-green-100 text-green-700",
    CONFIRMED: "bg-blue-100 text-blue-700",
    SENT: "bg-indigo-100 text-indigo-700",
    RECEIVED: "bg-emerald-100 text-emerald-700",
    CANCELLED: "bg-red-100 text-red-700",
  }[status] || "bg-gray-100 text-gray-700";

  const handleSave = async () => {
    if (isReadOnly) return;
    if (!selectedVendor) {
      setToast({ type: "error", message: "Please select a vendor" });
      return;
    }

    if (rows.every((r) => !r.productId)) {
      setToast({ type: "error", message: "Please add at least one product" });
      return;
    }

    setSaving(true);
    const poData = {
      poNo,
      date,
      status,
      vendorId: selectedVendor.id,
      vendor: selectedVendor,
      gstType,
      gstRate: Number(gstRate),
      deliveryDate,
      paymentTerms,
      deliveryTerms,
      notes,
      rows: rows.filter((r) => r.productId),
      subtotal: totalTaxable,
      gstAmount: totalGst,
      grandTotal,
      createdBy: user?.name || "Unknown",
      creatorEmail: user?.email || "",
      creatorPhone: user?.phone || "",
    };

    try {
      if (poId) {
        const result = await updatePurchaseOrder(poId, poData, user);
        if (result?.error) {
          setPermToast({ type: "denied", message: result.message });
          return;
        }
        setToast({ type: "success", message: "Purchase order updated!" });
      } else {
        const result = await addPurchaseOrder(poData, user);
        if (result?.error) {
          setPermToast({ type: "denied", message: result.message });
          return;
        }
        if (result.id) {
          // Save to localStorage for tracking
          const history = JSON.parse(localStorage.getItem("po_history") || "[]");
          history.push(result);
          localStorage.setItem("po_history", JSON.stringify(history));
          setToast({ type: "success", message: "Purchase order created!" });
        } else {
          setToast({ type: "error", message: "Purchase order was not created. Please try again." });
          return;
        }
      }
      setTimeout(() => {
        navigate("/invoices/list");
      }, 1200);
    } catch (error) {
      setToast({ type: "error", message: error.message || "Error saving PO" });
    } finally {
      setSaving(false);
    }
  };

  const handleAddRow = () => {
    setRows([
      ...rows,
      { id: `${Date.now()}`, productId: "", productName: "", hsn: "", qty: 0, unitPrice: 0 },
    ]);
  };

  const handleDownloadPO = async () => {
    if (!selectedVendor) {
      setToast({ type: "error", message: "Please select a vendor" });
      return;
    }

    if (rows.every((r) => !r.productId)) {
      setToast({ type: "error", message: "Please add at least one product" });
      return;
    }

    setPdfLoading(true);
    try {
      const poData = {
        poNo,
        date,
        status,
        vendorId: selectedVendor.id,
        vendor: selectedVendor,
        gstType,
        gstRate: Number(gstRate),
        deliveryDate,
        paymentTerms,
        deliveryTerms,
        notes,
        rows: rows.filter((r) => r.productId),
        subtotal: totalTaxable,
        gstAmount: totalGst,
        grandTotal,
      };

      const doc = await generatePOPDF({ po: poData, vendor: selectedVendor });
      doc.save(`${poNo}.pdf`);
      setToast({ type: "success", message: "PO downloaded successfully!" });
    } catch (error) {
      setToast({ type: "error", message: "Error generating PDF" });
    } finally {
      setPdfLoading(false);
    }
  };

  const handleRemoveRow = (idx) => {
    setRows(rows.filter((_, i) => i !== idx));
  };

  const handleRowChange = (idx, field, value) => {
    const newRows = [...rows];
    if (field === "productId") {
      const product = products.find((p) => p.id === value);
      newRows[idx] = {
        ...newRows[idx],
        productId: value,
        productName: product?.name || "",
        hsn: product?.hsn || "",
        unitPrice: product?.price || 0,
      };
    } else {
      newRows[idx][field] = value;
    }
    setRows(newRows);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Read Only Banner */}
      {isReadOnly && (
        <div className="sticky top-0 z-50 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-2.5 flex items-center justify-center gap-2 text-sm font-semibold shadow-lg animate-fade-in">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <span>Read-Only Mode — You don't have permission to edit this Purchase Order</span>
        </div>
      )}

      {/* TOP STICKY HEADER */}
      <div className="sticky top-0 z-40 bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-4">
          <div className="leading-tight min-w-0">
            <div className="text-lg sm:text-xl font-black tracking-widest text-slate-900 uppercase drop-shadow-sm truncate">
              Sikko Industries
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
            <button
              onClick={handleDownloadPO}
              disabled={pdfLoading}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors shadow-md hover:shadow-lg min-w-0"
            >
              {pdfLoading ? <SpinnerIcon /> : "📥"}
              <span>Download PDF</span>
            </button>
            <button
              onClick={handleSave}
              disabled={saving || isReadOnly}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 border border-gray-300 bg-white rounded-lg text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60 min-w-0 ${
                isReadOnly ? "text-gray-300 cursor-not-allowed" : "text-gray-700 hover:bg-gray-50 shadow-sm"
              }`}
            >
              {saving ? <SpinnerIcon /> : "💾"}
              <span>{isReadOnly ? "Read Only" : poId ? "Update" : "Save PO"}</span>
            </button>
            <button
              onClick={() => navigate("/invoices/list")}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 rounded-lg text-xs sm:text-sm font-semibold transition-colors min-w-0 shadow-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>

      {/* PAGE TITLE */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-4 sm:pb-6">
        <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 mb-1 sm:mb-2">
          {poId ? "Edit Purchase Order" : "Create Purchase Order"}
        </h1>
        <p className="text-sm sm:text-base text-gray-500">
          {poId ? "Update the purchase order details below" : "Fill in the details below to generate your purchase order"}
        </p>
      </div>

      {/* MAIN CONTENT FORM */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-6 sm:pb-8">
        <div className="space-y-4 sm:space-y-6">
          {/* PO Fields Card */}
          <div className="bg-white rounded-xl shadow-sm p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  PO Number
                </label>
                <input
                  value={poNo}
                  readOnly
                  className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-600 font-mono font-semibold cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  disabled={isReadOnly}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none disabled:bg-gray-50 disabled:text-gray-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Status
                </label>
                <div className="relative">
                  <button
                    onClick={() => !isReadOnly && setShowStatusDrop(!showStatusDrop)}
                    disabled={isReadOnly}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold border border-gray-200 disabled:opacity-75 ${statusColor}`}
                  >
                    {STATUS_LABELS[status] || status}
                    <svg className="w-4 h-4 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {showStatusDrop && !isReadOnly && (
                    <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                      {STATUS_OPTIONS.map((s) => (
                        <button
                          key={s}
                          onClick={() => {
                            setStatus(s);
                            setShowStatusDrop(false);
                          }}
                          className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 font-medium text-gray-700"
                        >
                          {STATUS_LABELS[s] || s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Vendor Card */}
          <div className="bg-white rounded-xl shadow-sm p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-blue-600 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              Vendor Information
            </h3>
            <div className="mb-4">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Select Supplier / Vendor <span className="text-red-500">*</span>
              </label>
              <VendorSearch
                value={selectedVendor}
                onChange={setSelectedVendor}
                disabled={isReadOnly}
              />
            </div>
            {selectedVendor && (
              <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-lg">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-gray-500 text-xs">Email</div>
                    <div className="font-semibold text-gray-800">{selectedVendor.email || "—"}</div>
                  </div>
                  <div>
                    <div className="text-gray-500 text-xs">Phone</div>
                    <div className="font-semibold text-gray-800">{selectedVendor.phone || "—"}</div>
                  </div>
                  <div>
                    <div className="text-gray-500 text-xs">Payment Terms</div>
                    <div className="font-semibold text-gray-800">{selectedVendor.paymentTerms || "—"}</div>
                  </div>
                  <div>
                    <div className="text-gray-500 text-xs">Lead Time</div>
                    <div className="font-semibold text-gray-800">
                      {selectedVendor.leadTime ? `${selectedVendor.leadTime} days` : "—"}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Products List Card */}
          <div className="bg-white rounded-xl shadow-sm p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-blue-600 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                </svg>
                Product Details
              </h3>
              <button
                onClick={handleAddRow}
                disabled={isReadOnly}
                className="text-xs font-semibold px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                + Add Product
              </button>
            </div>

            <div className="overflow-x-auto border border-gray-150 rounded-lg">
              <table className="w-full min-w-[800px] sm:min-w-0">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">HSN</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider w-24">Qty</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider w-24">Qt/sc</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider w-36">Unit Price</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider w-36">Total</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider w-20">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => {
                    const rowData = previewRows[idx];
                    const selectedProduct = products.find((p) => p.id === row.productId);
                    const query = productSearch[idx] || "";
                    const filtered = query 
                      ? products.filter((p) => String(p.name || "").toLowerCase().includes(query.toLowerCase()))
                      : null;

                    return (
                      <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50 group">
                        <td className="px-4 py-2.5" ref={(el) => { if (el) dropdownRefs.current[idx] = el; }}>
                          <div className="relative w-full z-40">
                            {/* Custom Toggle Button */}
                            <div
                              onClick={() => !isReadOnly && setOpenDropdown(openDropdown === idx ? null : idx)}
                              className={`flex items-center justify-between border rounded-lg px-3 py-2 cursor-pointer bg-white transition-all text-sm
                                ${openDropdown === idx ? "border-indigo-500 ring-2 ring-indigo-100 shadow-md" : "border-gray-300 hover:border-gray-400"}`}
                            >
                              <span className={`truncate ${selectedProduct ? "text-gray-800 font-semibold" : "text-gray-400"}`}>
                                {selectedProduct?.name || "Select product"}
                              </span>
                              <svg className={`w-4 h-4 text-gray-400 ml-2 flex-shrink-0 transition-transform ${openDropdown === idx ? "rotate-180" : ""}`}
                                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </div>

                            {/* Options dropdown */}
                            {openDropdown === idx && !isReadOnly && (
                              <div className="fixed z-[150] bg-white border border-gray-200 rounded-xl shadow-2xl overflow-hidden origin-bottom animate-dropdown-up will-change-transform" 
                                style={{
                                  width: window.innerWidth < 420 ? `${window.innerWidth - 32}px` : '380px',
                                  top: 'auto',
                                  bottom: dropdownRefs.current[idx] ? window.innerHeight - dropdownRefs.current[idx].getBoundingClientRect().top : 'auto',
                                  left: window.innerWidth < 420 ? '16px' : (dropdownRefs.current[idx] ? dropdownRefs.current[idx].getBoundingClientRect().left : 'auto'),
                                }}>
                                <div className="p-2 border-b border-gray-100 bg-gray-50">
                                  <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
                                    <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                                    </svg>
                                    <input 
                                      autoFocus
                                      value={query}
                                      onChange={(e) => setProductSearch({...productSearch, [idx]: e.target.value})}
                                      placeholder="Search product..." 
                                      className="text-xs outline-none w-full bg-transparent placeholder-gray-400" 
                                    />
                                  </div>
                                </div>

                                <div className="max-h-56 overflow-y-auto">
                                  {filtered ? (
                                    filtered.length === 0 ? (
                                      <div className="px-4 py-6 text-center text-xs text-gray-400">
                                        No products found
                                      </div>
                                    ) : (
                                      <ul>
                                        {filtered.map((p) => (
                                          <li
                                            key={p.id}
                                            onClick={() => {
                                              handleRowChange(idx, "productId", p.id);
                                              setOpenDropdown(null);
                                              setProductSearch({...productSearch, [idx]: ""});
                                            }}
                                            className={`px-4 py-2.5 text-xs cursor-pointer transition-colors border-b border-gray-100 hover:bg-indigo-50 ${
                                              row.productId === p.id ? "bg-indigo-100 font-semibold text-indigo-900" : "text-gray-700"
                                            }`}
                                          >
                                            <div className="font-semibold">{p.name}</div>
                                            <div className="text-[10px] text-gray-400 mt-0.5">HSN: {p.hsn || "—"} • Price: ₹{formatINR(p.price || 0)}</div>
                                          </li>
                                        ))}
                                      </ul>
                                    )
                                  ) : (
                                    <div>
                                      {Object.entries(groupedProducts).map(([category, prods]) => (
                                        <div key={category}>
                                          <div className="sticky top-0 px-4 py-1.5 text-[9px] font-bold uppercase tracking-wider text-gray-500 bg-gray-50 border-y border-gray-100">
                                            {category}
                                          </div>
                                          <ul>
                                            {prods.map((p) => (
                                              <li
                                                key={p.id}
                                                onClick={() => {
                                                  handleRowChange(idx, "productId", p.id);
                                                  setOpenDropdown(null);
                                                }}
                                                className={`px-4 py-2.5 text-xs cursor-pointer transition-colors border-b border-gray-100 hover:bg-indigo-50 ${
                                                  row.productId === p.id ? "bg-indigo-100 font-semibold text-indigo-900" : "text-gray-700"
                                                }`}
                                              >
                                                <div className="font-semibold flex items-center justify-between">
                                                  <span>{p.name}</span>
                                                  {row.productId === p.id && (
                                                    <svg className="w-3.5 h-3.5 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
                                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                    </svg>
                                                  )}
                                                </div>
                                                <div className="text-[10px] text-gray-400 mt-0.5">HSN: {p.hsn || "—"} • Price: ₹{formatINR(p.price || 0)}</div>
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-sm font-semibold text-gray-600">{row.hsn || "—"}</td>
                        <td className="px-4 py-2.5">
                          <input
                            type="number"
                            value={row.qty}
                            onChange={(e) => handleRowChange(idx, "qty", e.target.value)}
                            disabled={isReadOnly}
                            className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm text-right focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none bg-white disabled:bg-gray-50"
                            placeholder="0"
                          />
                        </td>
                         <td className="px-4 py-2.5">
                          <input
                            type="number"
                            value={row.qtsc}
                            onChange={(e) => handleRowChange(idx, "qtsc", e.target.value)}
                            disabled={isReadOnly}
                            className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm text-right focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none bg-white disabled:bg-gray-50"
                            placeholder="0"
                          />
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="relative flex items-center">
                            <span className="absolute left-2.5 text-gray-400 text-xs">₹</span>
                            <input
                              type="number"
                              value={row.unitPrice}
                              onChange={(e) => handleRowChange(idx, "unitPrice", e.target.value)}
                              disabled={isReadOnly}
                              className="w-full px-2.5 py-1.5 pl-6 border border-gray-300 rounded-lg text-sm text-right focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none bg-white disabled:bg-gray-50"
                              placeholder="0"
                            />
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold text-gray-900 text-sm">
                          {formatINR(rowData?.total || 0)}
                        </td>
                        <td className="px-4 py-2.5 text-center">
                          <button
                            onClick={() => handleRemoveRow(idx)}
                            disabled={isReadOnly || rows.length === 1}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 disabled:text-gray-300 disabled:bg-transparent text-xs font-semibold px-2 py-1 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Calculations and Pricing Summary (Matches style of Invoice Page One) */}
            <div className="border-t mt-5 pt-5 space-y-3.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 font-medium">Subtotal</span>
                <span className="font-semibold text-gray-700">
                  {formatINR(totalTaxable)}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500 font-medium">GST Type</span>
                <div className="flex rounded-lg overflow-hidden border border-gray-200">
                  {[
                    ["igst", "IGST"],
                    ["cgst_sgst", "CGST + SGST"],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      onClick={() => !isReadOnly && setGstType(val)}
                      disabled={isReadOnly}
                      className={`px-3 py-1 text-xs font-semibold transition-colors ${gstType === val ? "bg-blue-600 text-white" : "bg-white text-gray-500 hover:bg-gray-50"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5 ml-auto">
                  <span className="text-xs text-gray-500 font-medium">Rate:</span>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => !isReadOnly && setShowGstRateDrop((open) => !open)}
                      disabled={isReadOnly}
                      className="gst-rate-trigger min-w-[4.25rem] flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-gray-700 shadow-sm hover:border-blue-300 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    >
                      <span>{gstRate}%</span>
                      <svg className="h-3.5 w-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {showGstRateDrop && !isReadOnly && (
                      <div className="gst-rate-menu absolute bottom-full left-0 z-20 mb-2 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl origin-bottom animate-dropdown-up will-change-transform">
                        {GST_RATE_OPTIONS.map((rate) => (
                          <button
                            key={rate}
                            type="button"
                            onClick={() => {
                              setGstRate(rate);
                              setShowGstRateDrop(false);
                            }}
                            className={`w-full px-3 py-2 text-left text-xs font-semibold transition-colors ${gstRate === rate ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-blue-50"}`}
                          >
                            {rate}%
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {gstType === "cgst_sgst" ? (
                <>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>CGST ({gstRate / 2}%)</span>
                    <span>{formatINR(totalGst / 2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>SGST ({gstRate / 2}%)</span>
                    <span>{formatINR(totalGst / 2)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-sm text-gray-600">
                  <span>IGST ({gstRate}%)</span>
                  <span>{formatINR(totalGst)}</span>
                </div>
              )}

              <div className="flex justify-between text-sm border-t pt-2.5">
                <span className="font-bold text-gray-800">Grand Total</span>
                <span className="font-bold text-blue-600 text-base">
                  {formatINR(grandTotal)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 font-medium">Amount in Words</span>
                <span className="text-gray-600 italic text-xs text-right max-w-xs leading-normal">
                  {numberToWords(grandTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery & Payment Terms Card */}
          <div className="bg-white rounded-xl shadow-sm p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-blue-600 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Delivery & Terms details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Delivery Date
                </label>
                <input
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  disabled={isReadOnly}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none disabled:bg-gray-50 disabled:text-gray-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Payment Terms (e.g. Net 30)
                </label>
                <input
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  disabled={isReadOnly}
                  placeholder="e.g. 90 Days Credit"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none disabled:bg-gray-50"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Additional Notes & Conditions
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                disabled={isReadOnly}
                rows={3}
                placeholder="Write any extra terms or comments here..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none disabled:bg-gray-50"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Toast Alert popups */}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {/* Permission alert */}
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
