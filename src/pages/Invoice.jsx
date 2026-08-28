import { useState, useEffect } from "react";
import { useInvoice } from "../hooks/useInvoice";
import { useAppContext } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { useSearchParams, useNavigate } from "react-router-dom";
import ClientSearch from "../components/invoice/ClientSearch";
import ProductRow from "../components/invoice/ProductRow";
import { numberToWords, formatINR } from "../utils/invoiceHelpers";
import { generatePDF } from "../utils/generatePDF";
import { COMPANY_DETAILS as COMPANY } from "../data/mockData";
import { validatePhoneInput } from "../utils/phoneValidation";
import { canEditInvoice, canCreateInvoice, ROLES } from "../utils/rolePermissions";
import PermissionToast from "../components/PermissionToast";
import ReactDOM from 'react-dom'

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
    ReactDOM.createPortal(
      <div className={`fixed bottom-6 z-10 right-6 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg animate-fade-in-up`}>
      {message}
    </div>,document.body
    )
    
  );
};

const STATUS_OPTIONS = ["DRAFT", "CONFIRMED", "SENT", "CANCELLED"];
const STATUS_LABELS = {
  DRAFT: "Draft",
  CONFIRMED: "Accepted",
  SENT: "Sent",
  CANCELLED: "Declined",
};
const GST_RATE_OPTIONS = [0, 5, 12, 18, 28];

export default function Invoice() {
  const { products, customers, invoices, addInvoice, updateInvoice } = useAppContext();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const invoice = useInvoice();
  const invoiceId = searchParams.get("id");
  const [isLoading, setIsLoading] = useState(!!invoiceId);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [permToast, setPermToast] = useState(null);

  // Guard: prevent unauthorized roles from accessing create invoice screen
  if (!invoiceId && !canCreateInvoice(user)) {
    navigate("/invoices/list", { replace: true });
    return null;
  }

  const [date, setDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [piValidity, setPiValidity] = useState("");
  const [billNo, setBillNo] = useState(() => {
    const nums = [];
    const stored = localStorage.getItem("invoice_history");
    if (stored && stored !== "undefined") {
      try {
        JSON.parse(stored).forEach(inv => {
          const m = (inv.invoiceNo || "").match(/PI-\d{4}-(\d+)/);
          if (m) nums.push(parseInt(m[1]));
        });
      } catch (e) {
        console.error("Failed to parse invoice_history:", e);
      }
    }
    const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
    return `PI-2026-${String(next).padStart(4, "0")}`;
  });
  const [status, setStatus] = useState("DRAFT");
  const [showStatusDrop, setShowStatusDrop] = useState(false);
  const [showGstRateDrop, setShowGstRateDrop] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [showPreviewPanel, setShowPreviewPanel] = useState(false);
  const [previewScale, setPreviewScale] = useState(1);

  useEffect(() => {
    if (!showPreviewPanel) return;
    const handleResize = () => {
      const isMobile = window.innerWidth < 1024; // lg breakpoint in Tailwind is 1024px
      const containerWidth = isMobile ? window.innerWidth : (window.innerWidth / 2);
      const padding = isMobile ? 24 : 48; // spacing around document
      const availableWidth = containerWidth - padding;
      const docDesignWidth = 793.7; // standard 210mm in pixels at 96 DPI
      
      const nextScale = Math.min(1, availableWidth / docDesignWidth);
      setPreviewScale(nextScale);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [showPreviewPanel]);

  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);

  // Load invoice data if editing
  useEffect(() => {
    if (invoiceId && isLoading && invoices.length > 0) {
      const existingInvoice = invoices.find(inv => inv.id === invoiceId);
      if (existingInvoice) {
        // ΓöÇΓöÇ Permission check: can user edit this invoice? ΓöÇΓöÇ
        if (user && !canEditInvoice(user, existingInvoice)) {
          setIsReadOnly(true);
        }

        // Get client - either from stored client object or look it up by customerId
        let clientData = existingInvoice.client;
        if (!clientData && existingInvoice.customerId) {
          clientData = customers.find(c => c.id === existingInvoice.customerId);
        }
        
        // Pre-fill all fields
        if (clientData) {
          invoice.setClient(clientData);
        }
        setDate(existingInvoice.date);
        setBillNo(existingInvoice.invoiceNo);
        setStatus(existingInvoice.status || "DRAFT");
        invoice.setTerms(existingInvoice.terms || invoice.terms);
        invoice.setNote(existingInvoice.note || "");
        invoice.setPricingSummary(existingInvoice.pricingSummary || "");
        invoice.setGstType(existingInvoice.gstType || "igst");
        invoice.setGstRate(existingInvoice.gstRate || 18);
        invoice.setCreatorName(existingInvoice.createdBy || invoice.creatorName);
        invoice.setCreatorEmail(existingInvoice.creatorEmail || invoice.creatorEmail);
        invoice.setCreatorPhone(existingInvoice.creatorPhone || invoice.creatorPhone);
        invoice.setCreatorDesignation(existingInvoice.creatorDesignation || invoice.creatorDesignation);
        invoice.setTransporterName(existingInvoice.transporterName || invoice.transporterName);
        invoice.setTransportShippingBranch(existingInvoice.transportShippingBranch || invoice.transportShippingBranch);
        invoice.setPiValidity(existingInvoice.piValidity || "");
        
        // Load all rows at once with all their data
        if (existingInvoice.rows && existingInvoice.rows.length > 0) {
          invoice.loadRows(existingInvoice.rows);
        }
        
        setIsLoading(false);
      }
    }
  }, [invoiceId, invoices.length]);

  const statusColor = {
    DRAFT: "bg-green-100 text-green-700",
    CONFIRMED: "bg-blue-100 text-blue-700",
    SENT: "bg-indigo-100 text-indigo-700",
    CANCELLED: "bg-red-100 text-red-700",
  }[status] || "bg-gray-100 text-gray-700";

  const statusOptionsForUser = user?.role === ROLES.ACCOUNTANT
    ? ["CONFIRMED", "CANCELLED"]
    : STATUS_OPTIONS;

  // Prepare rows for preview (calculate taxable, gst, totals)
  const previewRows = invoice.rows.map((row, idx) => {
    const p = products.find((pr) => pr.id === row.productId) || {};
    const qty = Number(row.qty) || 0;
    const qtsc= Number(row.qtsc) || 0
    const unitPrice = Number(row.unitPrice) || 0;
    const taxable = qty * unitPrice;
    const gstAmt = (taxable * Number(invoice.gstRate || 0)) / 100;
    const cgst = invoice.gstType === "cgst_sgst" ? gstAmt / 2 : 0;
    const sgst = invoice.gstType === "cgst_sgst" ? gstAmt / 2 : 0;
    const igst = invoice.gstType === "igst" ? gstAmt : 0;
    return {
      id: row.id || idx,
      index: idx + 1,
      productName: p.name || row.productName || "—",
      category: p.category || row.category || "",
      hsn: row.hsn || p.hsn || "—",
      packingSize: row.unit || p.unit || "—",
      qty,
      unitPrice,
      taxable,
      qtsc,
      cgst,
      sgst,
      igst,
      gstAmt,
      totalWithGst: taxable + gstAmt,
    };
  });

  const totalTaxable = Number(invoice.subtotal || 0);
  const totalGst = Number(invoice.cgst || 0) + Number(invoice.sgst || 0) + Number(invoice.igst || 0);
  const rawTotal = totalTaxable + totalGst;
  const finalTotal = Math.round(rawTotal);
  const roundOff = (finalTotal - rawTotal) || 0;

  const formatDisplayDate = (d) => {
    if (!d) return "";
    const [y, m, day] = d.split("-");
    return `${day}-${m}-${y}`;
  };

  const getPdfMissingFields = () => {
    const missing = [];
    if (!billNo) missing.push("invoice number");
    if (!date) missing.push("invoice date");
    if (!invoice.client?.name) missing.push("consignee");
    // if (!invoice.client?.contactPerson) missing.push("consignee person");

    const validRows = invoice.rows.filter((row) => row.productId || row.productName || row.hsn);
    if (!validRows.length) {
      missing.push("at least one product");
    } else {
      validRows.forEach((row, idx) => {
        const product = products.find((p) => p.id === row.productId);
        const rowLabel = `row ${idx + 1}`;
        if (!row.productId && !row.productName && !product?.name) missing.push(`${rowLabel} product`);
        if (!row.hsn && !product?.hsn) missing.push(`${rowLabel} HSN`);
        if (!(Number(row.qty) > 0)) missing.push(`${rowLabel} quantity`);
        if (!(Number(row.unitPrice) > 0)) missing.push(`${rowLabel} price`);
      });
    }

    return missing;
  };

  const buildPdfInvoice = () => ({
    ...invoice,
    rows: invoice.rows.map((row) => {
      const product = products.find((p) => p.id === row.productId);
      return {
        ...row,
        productName: product?.name || row.productName || "",
        category: product?.category || row.category || "",
        hsn: row.hsn || product?.hsn || "",
        unit: row.unit || product?.unit || "",
      };
    }),
    piValidity,
  });

  const openPreviewPanel = () => {
    // const missing = getPdfMissingFields();
    // console.log(missing)
    // if (missing.length) {
    //   setToast({ type: "error", message: `Missing PDF fields: ${missing.join(", ")}` });
    //   return
    // }
    setShowPreviewPanel(true);
  };

  const handlePDF = async (isPreview) => {
    // const missing = getPdfMissingFields();
    // console.log(missing)
    // if (missing.length) {
    //   setToast({ type: "error", message: `Missing PDF fields: ${missing.join(", ")}` });
    //   return;
    // }

    setPdfLoading(true);
    try {
      await generatePDF({
        preview: isPreview,
        invoice: buildPdfInvoice(),
        company: COMPANY,
        date,
        billNo,
        status,
      });
    } catch (error) {
      setToast({ type: "error", message: error?.message || "Failed to generate PDF" });
    } finally {
      setPdfLoading(false);
    }
  };

  const handleSaveInvoice = async () => {
    // ΓöÇΓöÇ Read-only guard ΓöÇΓöÇ
    if (isReadOnly) {
      setPermToast({ type: "denied", message: "You don't have permission to modify this invoice." });
      return;
    }

    if (!invoice.client) {
      setToast({ type: "error", message: "Please select a customer" });
      return;
    }
    if (invoice.rows.length === 0 || !invoice.rows[0].productId) {
      setToast({ type: "error", message: "Please add at least one product" });
      return;
    }
    setSaving(true);
    try {
      const invoiceData = {
        invoiceNo: billNo,
        customerId: invoice.client.id,
        client: invoice.client,
        date: date,
        status: status,
        rows: invoice.rows,
        subtotal: invoice.subtotal,
        gstType: invoice.gstType,
        gstRate: invoice.gstRate,
        gstAmount: invoice.gstAmount,
        grandTotal: invoice.grandTotal,
        terms: invoice.terms,
        note: invoice.note,
        pricingSummary: invoice.pricingSummary,
        createdBy: invoice.creatorName,
        creatorEmail: invoice.creatorEmail,
        creatorPhone: invoice.creatorPhone,
        creatorDesignation: invoice.creatorDesignation,
        transporterName: invoice.transporterName,
        transportShippingBranch: invoice.transportShippingBranch,
        piValidity: piValidity,
      };

      if (invoiceId) {
        const result = await updateInvoice(invoiceId, invoiceData, user);
        if (result?.error) {
          setPermToast({ type: "denied", message: result.message });
          setSaving(false);
          return;
        }
        setToast({ type: "success", message: "Invoice updated successfully!" });
      } else {
        await addInvoice(invoiceData, user);
        setToast({ type: "success", message: "Invoice saved successfully!" });
      }

      // Navigate to invoices list after short delay
      setTimeout(() => {
        navigate("/invoices/list");
      }, 1200);
    } catch {
      setToast({ type: "error", message: "Failed to save invoice" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* READ-ONLY BANNER for restricted users */}
      {isReadOnly && (
        <div className="sticky top-0 z-50 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-2.5 flex items-center justify-center gap-2 text-sm font-semibold shadow-lg">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <span>Read-Only Mode ΓÇö You don't have permission to edit this invoice</span>
        </div>
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}


      {/* TOP HEADER */}
      <div className="sticky top-0 z-40 bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-4">
          <div className="leading-tight min-w-0">
            <div className="text-lg sm:text-xl font-black tracking-widest text-slate-900 uppercase drop-shadow-sm truncate">
              Sikko Industries
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
            <button
              onClick={openPreviewPanel}
              disabled={pdfLoading}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2 sm:py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 min-w-0"
            >
              {pdfLoading ? (
                <SpinnerIcon />
              ) : (
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
              <span>Preview</span>
            </button>
            <button
              onClick={handleSaveInvoice}
              disabled={saving || isReadOnly}
              title={isReadOnly ? "You don't have permission to save" : ""}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 border border-gray-300 bg-white rounded-lg text-xs sm:text-sm font-medium transition-colors disabled:opacity-60 min-w-0 ${
                isReadOnly ? "text-gray-300 cursor-not-allowed" : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              {saving ? (
                <>
                  <SpinnerIcon />
                  <span className="hidden sm:inline">{invoiceId ? "Updating..." : "Saving..."}</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                  <span className="hidden sm:inline">{isReadOnly ? "Read Only" : invoiceId ? "Update" : "Save"}</span>
                  <span className="sm:hidden">Save</span>
                </>
              )}
            </button>
            <button
              onClick={() => handlePDF(false)}
              disabled={pdfLoading}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors min-w-0"
            >
              {pdfLoading ? (
                <SpinnerIcon />
              ) : (
                <svg
                  className="w-4 h-4 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
              )}
              <span>Create</span>
            </button>
          </div>
        </div>
      </div>

      {/* PAGE TITLE */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-4 sm:pb-6">
        <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 mb-1 sm:mb-2">
          {invoiceId ? "Edit Invoice" : "Create New Invoice"}
        </h1>
        <p className="text-sm sm:text-base text-gray-500">
          {invoiceId 
            ? "Update the invoice details below" 
            : "Fill in the details below to generate your invoice"}
        </p>
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-6 sm:pb-8">
        <div className="space-y-4 sm:space-y-6">
          {/* Client / Date / Bill / Status */}
          <div className="bg-white rounded-xl shadow-sm p-3 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              <div className="sm:col-span-2 md:col-span-3">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Client / Buyer (Addr.) <span className="text-red-500">*</span>
                </label>
                <ClientSearch
                  value={invoice.client}
                  onChange={invoice.setClient}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  PI Validity
                </label>
                <input
                  type="date"
                  value={piValidity}
                  onChange={(e) => setPiValidity(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Bill No. <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={billNo}
                  readOnly
                  className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-600 cursor-not-allowed"
                />
              </div>
              <div className="sm:col-span-2 md:col-span-1">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Status
                </label>
                <div className="relative">
                  <button
                    onClick={() => setShowStatusDrop(!showStatusDrop)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold border border-gray-200 ${statusColor}`}
                  >
                    {STATUS_LABELS[status] || status}
                    <svg
                      className="w-4 h-4 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>
                  {showStatusDrop && (
                    <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                      {statusOptionsForUser.map((s) => (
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

          {/* Company Details */}
          <div className="bg-white rounded-xl shadow-sm p-5">
            <h3 className="text-sm font-semibold text-blue-600 mb-3 flex items-center gap-2">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
              Company Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {[
                ["Company Name", "name"],
                ["GST No.", "gstNo"],
                ["Contact No.", "contactNo"],
                ["Address", "address"],
                ["Bank Name", "bankName"],
                ["A/C Name", "bankAccountName"],
                ["A/c. No.", "bankAccountNo"],
                ["IFSC Code", "bankIfsc"],
                ["Branch", "bankBranch"],
              ].map(([label, key]) => (
                <div key={key}>
                  <label className="block text-xs text-gray-500 mb-1">
                    {label}
                  </label>
                  {key === "address" ? (
                    <textarea
                      defaultValue={COMPANY[key]}
                      rows={2}
                      readOnly
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-700 resize-none cursor-not-allowed"
                    />
                  ) : (
                    <input
                      defaultValue={COMPANY[key]}
                      readOnly
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-700 cursor-not-allowed"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Creator Details */}
          <div className="bg-white rounded-xl shadow-sm p-5">
            <h3 className="text-sm font-semibold text-blue-600 mb-3 flex items-center gap-2">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              Invoice Created By
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                [
                  "Full Name",
                  invoice.creatorName,
                  invoice.setCreatorName,
                  "text",
                  "e.g. Mohammed Hamzah",
                ],
                [
                  "Designation",
                  invoice.creatorDesignation,
                  invoice.setCreatorDesignation,
                  "text",
                  "e.g. Sales Manager",
                ],
                [
                  "Email",
                  invoice.creatorEmail,
                  invoice.setCreatorEmail,
                  "email",
                  "e.g. hamzah@xyz.com",
                ],
                [
                  "Phone",
                  invoice.creatorPhone,
                  invoice.setCreatorPhone,
                  "tel",
                  "e.g. +91 98765 43210",
                ],
                [
                  "Transporter Name",
                  invoice.transporterName,
                  invoice.setTransporterName,
                  "text",
                  "e.g. ABC Logistics",
                ],
                [
                  "Transport Shipping Branch",
                  invoice.transportShippingBranch,
                  invoice.setTransportShippingBranch,
                  "text",
                  "e.g. Makarba Ahmedabad",
                ],
              ].map(([label, val, setter, type, placeholder]) => (
                <div key={label}>
                  <label className="block text-xs text-gray-500 mb-1">
                    {label}
                  </label>
                  <input
                    type={type}
                    value={val}
                    onChange={(e) => {
                      let value = e.target.value;
                      if (label === "Phone") {
                        value = validatePhoneInput(value);
                      }
                      setter(value);
                    }}
                    placeholder={placeholder}
                    maxLength={label === "Phone" ? "10" : undefined}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Product Details */}
          <div className="bg-white rounded-xl shadow-sm p-5">
            <h3 className="text-sm font-semibold text-blue-600 mb-3 flex items-center gap-2">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10"
                />
              </svg>
              Product Details
            </h3>
            <div className="overflow-visible">
              <div className="min-w-0 sm:min-w-[800px]">
                <div className="hidden sm:grid grid-cols-[2fr_1fr_1.2fr_1fr_0.8fr_1.2fr_32px] gap-2 px-2 mb-2">
                  {[
                    "Product *",
                    "HSN Code",
                    "Unit Price (₹)",
                    "Packing Size",
                    "Qty",
                    "Qt/sc",
                    "Total Amount (₹)",
                    "",
                  ].map((h, i) => (
                    <div
                      key={i}
                      className="text-xs font-semibold text-gray-400 uppercase tracking-wider"
                    >
                      {h}
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  {invoice.rows.map((row) => (
                    <ProductRow
                      key={row.id}
                      row={row}
                      onChange={(field, val) =>
                        invoice.updateRow(row.id, field, val)
                      }
                      onRemove={() => invoice.removeRow(row.id)}
                      showRemove={invoice.rows.length > 1}
                    />
                  ))}
                </div>
              </div>
            </div>
            <button
              onClick={invoice.addRow}
              className="mt-4 flex items-center gap-2 text-sm text-blue-600 font-semibold hover:text-blue-700 transition-colors"
            >
              <span className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center font-bold text-xs">
                +
              </span>
              Add Another Product
            </button>

            {/* GST Section */}
            <div className="border-t mt-4 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Subtotal</span>
                <span className="font-semibold text-gray-700">
                  {formatINR(invoice.subtotal)}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500">GST Type</span>
                <div className="flex rounded-lg overflow-hidden border border-gray-200">
                  {[
                    ["igst", "IGST"],
                    ["cgst_sgst", "CGST + SGST"],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      onClick={() => invoice.setGstType(val)}
                      className={`px-3 py-1 text-xs font-semibold transition-colors ${invoice.gstType === val ? "bg-blue-600 text-white" : "bg-white text-gray-500 hover:bg-gray-50"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1 ml-auto">
                  <span className="text-xs text-gray-500">Rate:</span>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowGstRateDrop((open) => !open)}
                      className="gst-rate-trigger min-w-[4.25rem] flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-gray-700 shadow-sm hover:border-blue-300 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    >
                      <span>{invoice.gstRate}%</span>
                      <svg className="h-3.5 w-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {showGstRateDrop && (
                      <div className="gst-rate-menu absolute bottom-full left-0 z-20 mb-2 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl origin-bottom animate-dropdown-up will-change-transform">
                        {GST_RATE_OPTIONS.map((rate) => (
                          <button
                            key={rate}
                            type="button"
                            onClick={() => {
                              invoice.setGstRate(rate);
                              setShowGstRateDrop(false);
                            }}
                            className={`gst-rate-option w-full px-3 py-2 text-left text-xs font-semibold transition-colors ${invoice.gstRate === rate ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-blue-50"}`}
                          >
                            {rate}%
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {invoice.gstType === "cgst_sgst" ? (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">
                      CGST ({invoice.gstRate / 2}%)
                    </span>
                    <span className="text-gray-700">
                      {formatINR(invoice.cgst)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">
                      SGST ({invoice.gstRate / 2}%)
                    </span>
                    <span className="text-gray-700">
                      {formatINR(invoice.sgst)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">
                    IGST ({invoice.gstRate}%)
                  </span>
                  <span className="text-gray-700">
                    {formatINR(invoice.igst)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm border-t pt-2">
                <span className="font-bold text-gray-800">Grand Total</span>
                <span className="font-bold text-blue-600 text-base">
                  {formatINR(invoice.grandTotal)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Amount in Words</span>
                <span className="text-gray-600 italic text-xs text-right max-w-xs">
                  {numberToWords(invoice.grandTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="bg-white rounded-xl shadow-sm p-5">
            <h3 className="text-sm font-semibold text-blue-600 mb-3 flex items-center gap-2">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Additional Information
            </h3>
            <div className="space-y-3">
              {[
                [
                  "Pricing Summary",
                  invoice.pricingSummary,
                  invoice.setPricingSummary,
                  "As per quality and quantity.",
                ],
                [
                  "Terms & Conditions",
                  invoice.terms,
                  invoice.setTerms,
                  "Payment within 7 days from the date of invoice.",
                ],
                [
                  "Note",
                  invoice.note,
                  invoice.setNote,
                  "Kindly confirm the order and share the payment details.",
                ],
              ].map(([label, val, setter, placeholder]) => (
                <div key={label}>
                  <label className="block text-xs text-gray-500 mb-1">
                    {label}
                  </label>
                  <textarea
                    rows={2}
                    value={val}
                    onChange={(e) => setter(e.target.value)}
                    placeholder={placeholder}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none resize-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT PREVIEW - Sticky side panel */}
        {showPreviewPanel && (
          <div className="fixed right-0 top-0 h-screen w-full lg:w-1/2 bg-slate-50 lg:border-l border-slate-200 shadow-xl overflow-y-auto z-[100]">
            <div className="sticky top-0 z-50 bg-slate-100 border-b border-slate-300 p-3 sm:p-4 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <h3 className="text-base sm:text-lg font-bold text-slate-800">
                  Invoice Preview
                </h3>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={() => handlePDF(false)}
                  disabled={pdfLoading}
                  className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-50"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  <span className="hidden sm:inline">Download PDF</span>
                  <span className="sm:hidden">Download</span>
                </button>
                <button
                  onClick={() => setShowPreviewPanel(false)}
                  className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm font-semibold rounded-lg transition-all shadow-md hover:shadow-lg"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  <span className="hidden sm:inline">Close Preview</span>
                  <span className="sm:hidden">Close</span>
                </button>
              </div>
            </div>

            <div className="p-2 sm:p-4 overflow-x-auto flex justify-center items-start">
              <div 
                style={{
                  width: `${793.7 * previewScale}px`,
                  height: `${1122.5 * previewScale}px`,
                  overflow: "hidden",
                  position: "relative",
                  borderRadius: "1.25rem",
                  boxShadow: "0 18px 36px rgba(15, 23, 42, 0.08)",
                }}
              >
                <div 
                  className="pdf-page" 
                  style={{
                    width: "210mm",
                    minHeight: "297mm",
                    transform: `scale(${previewScale})`,
                    transformOrigin: "top left",
                    position: "absolute",
                    top: 0,
                    left: 0,
                    boxShadow: "none",
                  }}
                  id="pdf-preview-content"
                >
                {/* Watermark */}
                <img src="/sikko.png" alt="watermark" className="pdf-watermark" />
                
                <div className="pdf-content">
                  {/* 1. Top Bar */}
                  <div className="pdf-header-row border-[0.2mm] border-[#3c3c3c] flex items-center justify-center uppercase tracking-widest text-[#000]">
                    PROFORMA INVOICE
                  </div>

                  {/* 2. Header */}
                  <div className="flex">
                    <div className="w-[30mm] h-[35mm] border-[0.2mm] border-[#3c3c3c] flex items-center justify-center border-t-0">
                      <img src="/sikko.png" alt="logo" className="w-[26mm] h-[26mm] object-contain" />
                    </div>
                    <div className="flex-1 h-[35mm] border-[0.2mm] border-[#3c3c3c] border-t-0 border-l-0 text-center flex flex-col justify-center">
                      <div className="text-[22pt] font-bold text-[#DC2626] leading-tight">
                        {COMPANY.name || 'Sikko Industries Ltd'}
                      </div>
                      <div className="text-[8pt] font-bold text-[#000064] mt-1">Reg. Office:</div>
                      <div className="text-[6.5pt] font-semibold leading-tight px-2 text-center break-words">
                        {COMPANY.address || COMPANY.city || 'Ahmedabad'}
                      </div>
                    </div>
                    <div className="w-[50mm] h-[35mm] border-r-[0.2mm] border-b-[0.2mm] border-[#3c3c3c] overflow-hidden">
                      {[
                        ["PI Number:", billNo],
                        ["PI Date:", formatDisplayDate(date).replace(/-/g, '.')],
                        ["PI Validity:", piValidity ? formatDisplayDate(piValidity).replace(/-/g, '.') : ""],
                        ["Consignor's GST No:", COMPANY.gstNo],
                        ["Consignor's Concerned Person:", invoice.creatorName || "Jay Patel"],
                        ["Contact No:", COMPANY.contactNo]
                      ].map(([label, val], idx) => (
                        <div key={idx} className="flex min-h-[7mm] border-b-[0.2mm] border-[#3c3c3c] last:border-b-0">
                          <div className="w-[20mm] border-r-[0.2mm] border-[#3c3c3c] px-1 py-0.75 text-[6pt] leading-tight font-bold text-[#000064] flex items-center">
                            {label}
                          </div>
                          <div className="flex-1 px-1 py-0.75 text-[6.5pt] leading-tight font-bold flex items-center break-words">
                            {val}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 3. Address & Bank Header */}
                  <div className="flex">
                    <div className="w-[100mm] h-[6mm] bg-[#E1F0E6] border-[0.2mm] border-[#3c3c3c] border-t-0 flex items-center justify-center text-[8pt] font-bold text-[#000064]">
                      Bill To & Ship To Address
                    </div>
                    <div className="flex-1 h-[6mm] bg-[#E1F0E6] border-[0.2mm] border-[#3c3c3c] border-t-0 border-l-0 flex items-center justify-center text-[8pt] font-bold text-[#000064]">
                      Bank Details
                    </div>
                  </div>

                  {/* 4. Address & Bank Content */}
                  <div className="flex">
                      <div className="w-[100mm] h-[48mm] border-[0.2mm] border-[#3c3c3c] border-t-0 p-1 text-[6.8pt] space-y-0.5 overflow-hidden">
                      <div className="border-b-[0.2mm] border-[#3c3c3c] py-0.5 min-h-[6.8mm] flex items-center">
                        <span className="font-bold break-words leading-tight max-w-full">Consignee: {invoice.client?.name || ""}</span>
                      </div>
                      <div className="border-b-[0.2mm] border-[#3c3c3c] py-0.5 min-h-[6.8mm] flex items-start">
                        <span className="font-bold">Address: </span>
                        <span className="ml-1 max-w-[78mm] whitespace-normal break-words leading-tight text-[6pt]">{invoice.client?.address || ""}</span>
                      </div>
                      <div className="border-b-[0.2mm] border-[#3c3c3c] py-0.5 min-h-[6.8mm] flex items-center">
                        <span className="font-bold break-words leading-tight">GST No. {invoice.client?.gst || ""}</span>
                      </div>
                      <div className="border-b-[0.2mm] border-[#3c3c3c] py-0.5 min-h-[6.8mm] flex items-center">
                        <div className="flex-1 border-r-[0.2mm] border-[#3c3c3c] pr-2">
                          <span className="font-bold break-words leading-tight">Consignee Person: {invoice.client?.contactPerson || invoice.creatorName || ""}</span>
                        </div>
                        <div className="flex-1 pl-2">
                          <div className="font-bold leading-tight">Transporter Name: {invoice.transporterName || ""}</div>
                          <div className="mt-0.5 text-[6pt] leading-tight">Transport Shipping Branch: {invoice.transportShippingBranch || ""}</div>
                        </div>
                      </div>
                      <div className="border-b-[0.2mm] border-[#3c3c3c] py-0.5 min-h-[6.8mm] flex items-center">
                        <span className="font-bold break-words leading-tight">Contact No: {invoice.client?.phone || ""}</span>
                      </div>
                      <div className="min-h-[6.8mm] flex items-start py-0.5">
                        <span className="font-bold">Delivery Location: </span>
                        <span className="ml-1 max-w-[68mm] whitespace-normal break-words leading-tight text-[6pt]">{invoice.client?.address || ""}</span>
                      </div>
                    </div>
                    <div className="flex-1 h-[48mm] border-[0.2mm] border-[#3c3c3c] border-t-0 border-l-0 flex overflow-hidden">
                      <div className="flex-1 p-1 overflow-hidden">
                        <div className="text-center font-bold mb-1 text-[8pt] leading-tight">A/C Details</div>
                        {[
                          ["Bank Name:", COMPANY.bankName],
                          ["A/C Name:", COMPANY.bankAccountName],
                          ["A/c. No.", COMPANY.bankAccountNo],
                          ["IFSC Code -", COMPANY.bankIfsc],
                          ["Branch -", COMPANY.bankBranch]
                        ].map(([label, val], idx) => (
                          <div key={idx} className="grid grid-cols-[16mm_1fr] gap-1 min-h-[5.1mm] items-center text-[5.8pt] leading-tight">
                            <span className="font-bold text-[#000] break-words">{label}</span>
                            <span className="text-[#DC2626] font-bold break-words">{val}</span>
                          </div>
                        ))}
                      </div>
                      <div className="w-[25mm] border-l-[0.2mm] border-[#3c3c3c] p-1 flex flex-col items-center">
                        <div className="text-[5pt] text-center mb-1">Scan QR Code for UPI<br/>Transaction</div>
                        <img src="/qr-code.png" alt="QR" className="w-[21mm] h-[21mm]" />
                      </div>
                    </div>
                  </div>

                  {/* 5. Table */}
                  <table className="pdf-table w-full mt-0">
                    <thead>
                      <tr className="h-[10mm]">
                        <th className="w-[8mm] text-center">Sl.<br/>No.</th>
                        <th className="w-[40mm] text-center">Product Name</th>
                        <th className="w-[14mm] text-center">HSN<br/>Code</th>
                        <th className="w-[12mm] text-center">Packing<br/>Size</th>
                        <th className="w-[12mm] text-center">Qt. S/C</th>
                        <th className="w-[14mm] text-center">Quantity in<br/>Unit</th>
                        <th className="w-[15mm] text-center">Price Per<br/>Unit</th>
                        <th className="w-[15mm] text-center">Taxable<br/>Value</th>
                        <th className="w-[10mm] text-center">CGST<br/>%</th>
                        <th className="w-[10mm] text-center">SGST<br/>%</th>
                        <th className="w-[10mm] text-center">IGST<br/>%</th>
                        <th className="w-[14mm] text-center">GST Amt.</th>
                        <th className="w-[16mm] text-center">Total amt. with<br/>GST</th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewRows.map((r, idx) => (
                        <tr key={idx} className="align-top">
                          <td className="text-center font-bold align-top">{idx + 1}</td>
                          <td className="text-center align-top whitespace-normal break-words">
                            <div className="font-bold break-words leading-tight">{r.productName}</div>
                            {r.category && <div className="text-[5.5pt] text-[#DC2626] break-words leading-tight">{r.category}</div>}
                          </td>
                          <td className="text-center align-top whitespace-normal break-words">{r.hsn}</td>
                          <td className="text-center align-top whitespace-normal break-words">{r.packingSize}</td>
                          <td className="text-center align-top">{r.qtsc}</td>
                          <td className="text-center align-top">{r.qty}</td>
                          <td className="text-center align-top">{r.unitPrice.toFixed(2)}</td>
                          <td className="text-center align-top">{r.taxable.toFixed(2)}</td>
                          <td className="text-center align-top">{invoice.gstType === "cgst_sgst" ? (invoice.gstRate / 2).toFixed(2) + "%" : ""}</td>
                          <td className="text-center align-top">{invoice.gstType === "cgst_sgst" ? (invoice.gstRate / 2).toFixed(2) + "%" : ""}</td>
                          <td className="text-center align-top">{invoice.gstType === "igst" ? invoice.gstRate.toFixed(2) + "%" : ""}</td>
                          <td className="text-center align-top">{r.gstAmt.toFixed(2)}</td>
                          <td className="text-center align-top">{r.totalWithGst.toFixed(2)}</td>
                        </tr>
                      ))}
                      {/* Total Row */}
                      <tr className="h-[6mm] font-bold">
                        <td colSpan={7} className="text-center text-[8pt]">Total</td>
                        <td className="text-center">{totalTaxable.toFixed(2)}</td>
                        <td colSpan={3}></td>
                        <td className="text-center">{totalGst.toFixed(2)}</td>
                        <td></td>
                      </tr>
                    </tbody>
                  </table>

                  {/* 6. Footer section */}
                  <div className="flex mt-0 border-l-[0.2mm] border-[#3c3c3c]">
                    <div className="flex-1">
                      <div className="flex border-b-[0.2mm] border-r-[0.2mm] border-[#3c3c3c]">
                        <div className="w-[15mm] border-r-[0.2mm] border-[#3c3c3c] p-1 flex items-center justify-center text-[6pt] text-center">
                          Amt. in<br/>Word
                        </div>
                        <div className="flex-1 p-2 flex items-center justify-center text-[8pt] font-bold text-[#DC2626] uppercase text-center">
                          {numberToWords(finalTotal)} ONLY
                        </div>
                      </div>
                      
                      {/* Terms and conditions box */}
                      <div className="pdf-terms-box flex-1 border-r-[0.2mm] !border-b-0 border-[#3c3c3c] min-h-[40mm]">
                        <div className="text-[8pt] font-bold italic text-[#DC2626] underline mb-1 uppercase">TERMS & CONDITIONS:</div>
                        <div className="text-[7pt] whitespace-pre-line break-words leading-relaxed">
                          {invoice.terms}
                        </div>
                      </div>
                    </div>

                    <div className="w-[60mm] border-r-[0.2mm] border-b-[0.2mm] border-[#3c3c3c]">
                      {[
                        ["Total Amt.", rawTotal.toFixed(2), "text-[9pt] font-bold"],
                        ["Freight Charges", "0.00", "text-[8pt]"],
                        ["Round Off.", roundOff.toFixed(2), "text-[8pt]"],
                        ["Previous Cr. Amt. (If Any)", "", "text-[8pt]"],
                      ].map(([label, val, style], idx) => (
                        <div key={idx} className="flex border-b-[0.2mm] border-[#3c3c3c] last:border-b-0">
                          <div className="w-[30mm] border-r-[0.2mm] border-[#3c3c3c] p-1.5 text-[7pt] font-bold text-[#000064] flex items-center">
                            {label}
                          </div>
                          <div className={`flex-1 p-1.5 text-center flex items-center justify-center ${style}`}>
                            {val}
                          </div>
                        </div>
                      ))}
                      <div className="flex bg-[#FAEEEE] h-[8mm]">
                        <div className="w-[30mm] border-r-[0.2mm] border-[#3c3c3c] p-1.5 text-[10pt] font-bold flex items-center">
                          Final Amt.
                        </div>
                        <div className="flex-1 p-1.5 text-center text-[#DC2626] text-[11pt] font-bold flex items-center justify-center">
                          {finalTotal.toFixed(2)}
                        </div>
                      </div>
                      
                      <div className="pdf-footer-box text-center h-[22mm] flex flex-col justify-between border-t-0 border-l-0 border-r-0 border-b-0">
                        <div className="text-[7pt]">For {COMPANY.name}</div>
                        <div className="text-[7pt] mt-auto">
                          <div className="font-bold underline">Trade Executive</div>
                          <div>({invoice.creatorName || ""})</div>
                        </div>
                      </div>

                      <div className="bg-[#E1F0E6] h-[16mm] border-t-[0.2mm] border-[#3c3c3c] p-1 text-center">
                        <div className="text-[6pt]">Proforma Confirmed & Accepted by Consignee</div>
                        <div className="text-[6pt] mt-1">(Sign & Stamp)</div>
                        <div className="text-[7pt] font-bold mt-1 break-words leading-tight">{invoice.client?.contactPerson || invoice.creatorName || ""}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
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
