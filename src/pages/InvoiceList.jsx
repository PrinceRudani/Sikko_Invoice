// src/pages/InvoiceList.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { canEditInvoice, canDeleteInvoice, canCreateInvoice, canViewInvoice, ROLES } from "../utils/rolePermissions";
import PermissionToast from "../components/PermissionToast";

const STATUS_COLORS = {
  DRAFT:     { bg: "bg-amber-50",   text: "text-amber-700",  dot: "bg-amber-400",  label: "Draft" },
  CONFIRMED: { bg: "bg-emerald-50", text: "text-emerald-700",dot: "bg-emerald-400",label: "Confirmed" },
  SENT:      { bg: "bg-blue-50",    text: "text-blue-700",   dot: "bg-blue-400",   label: "Sent" },
  RECEIVED:  { bg: "bg-violet-50",  text: "text-violet-700", dot: "bg-violet-400", label: "Received" },
  CANCELLED: { bg: "bg-red-50",     text: "text-red-700",    dot: "bg-red-400",    label: "Cancelled" },
};

function StatusBadge({ status }) {
  const s = STATUS_COLORS[status] || { bg: "bg-gray-50", text: "text-gray-600", dot: "bg-gray-400", label: status };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${s.bg} ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

function RoleBadge({ role }) {
  const colors = {
    admin: "bg-indigo-50 text-indigo-600",
    accountant: "bg-emerald-50 text-emerald-600",
    sales: "bg-amber-50 text-amber-600",
  };
  const labels = { admin: "Admin", accountant: "Accountant", sales: "Sales" };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${colors[role] || "bg-gray-50 text-gray-500"}`}>
      {labels[role] || role || "-"}
    </span>
  );
}

// Approval Modal for Accountant
function ApprovalModal({ open, invoice, action, onClose, onSubmit }) {
  const [comments, setComments] = useState("");

  useEffect(() => {
    if (open) setComments("");
  }, [open]);

  if (!open || !invoice) return null;

  const isApprove = action === "approve";
  const buttonText = isApprove ? "Approve" : "Decline";
  const buttonColor = isApprove ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700";

  return (
    <div className="fixed inset-0 modal-backdrop flex items-center justify-center z-50 animate-fade-in p-3 sm:p-4" onClick={onClose}>
      <div className="bg-white p-4 sm:p-7 rounded-2xl w-full max-w-md shadow-2xl border border-gray-100 animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">
            {isApprove ? "Approve Invoice" : "Decline Invoice"}
          </h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-400 text-lg transition-colors">x</button>
        </div>
        
        <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-xs text-gray-500 uppercase tracking-wider font-medium mb-1">Invoice #{invoice.invoiceNo}</p>
          <p className="text-sm font-semibold text-gray-800">{invoice.client?.name || "Unknown Customer"}</p>
          <p className="text-xs text-gray-400 mt-1">Amount: Rs.{(invoice.grandTotal || 0).toLocaleString("en-IN")}</p>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Review Comments (Optional)</label>
          <textarea 
            value={comments} 
            onChange={(e) => setComments(e.target.value)} 
            placeholder={isApprove ? "Add any notes for approval..." : "Reason for declining..."}
            className="w-full border border-gray-200 px-3.5 py-2.5 rounded-xl text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none bg-gray-50/50 placeholder:text-gray-300 resize-none"
            rows={4}
          />
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-500 hover:bg-gray-50 font-medium transition-colors">Cancel</button>
          <button 
            onClick={() => {
              onSubmit(comments);
              onClose();
            }}
            className={`flex-1 px-4 py-2.5 ${buttonColor} text-white text-sm font-semibold rounded-xl transition-colors`}
          >
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function InvoiceList() {
  const {
    invoices,
    customers,
    purchaseOrders,
    vendors,
    deleteInvoice,
    deletePurchaseOrder,
    approveInvoice,
    declineInvoice,
  } = useAppContext();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showStatusDrop, setShowStatusDrop] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [approvalModal, setApprovalModal] = useState({ open: false, invoice: null, action: null });
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState(null);
  const PER_PAGE = 12;

  const documents = [
    ...invoices.map((invoice) => ({ ...invoice, docType: "invoice" })),
    ...purchaseOrders.map((po) => ({ ...po, docType: "purchaseOrder" })),
  ];

  const getDocumentNumber = (doc) => doc.docType === "purchaseOrder" ? doc.poNo : doc.invoiceNo;
  const getDocumentParty = (doc) => {
    if (doc.docType === "purchaseOrder") return doc.vendor || vendors.find((x) => x.id === doc.vendorId);
    return doc.client || customers.find((x) => x.id === doc.customerId);
  };
  const getDocumentAmount = (doc) => Number(doc.grandTotal || 0);

  const filtered = documents.filter(doc => {
    // Role-based visibility check
    if (!canViewInvoice(user, doc)) return false;

    const party = getDocumentParty(doc);
    const documentNo = getDocumentNumber(doc);
    const matchSearch = !search ||
      (documentNo || "").toLowerCase().includes(search.toLowerCase()) ||
      (party?.name || "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || doc.status === filterStatus;
    return matchSearch && matchStatus;
  }).sort((a, b) => {
    const aTime = a.createdAt?.seconds || new Date(a.date || 0).getTime() / 1000 || 0;
    const bTime = b.createdAt?.seconds || new Date(b.date || 0).getTime() / 1000 || 0;
    return bTime - aTime;
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE) || 1;
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // Visible totals based on role
  const viewableDocuments = documents.filter(doc => canViewInvoice(user, doc));
  const viewableInvoices = viewableDocuments.filter(doc => doc.docType === "invoice");
  const viewablePurchaseOrders = viewableDocuments.filter(doc => doc.docType === "purchaseOrder");
  const totalRev = viewableDocuments.reduce((s, i) => s + getDocumentAmount(i), 0);
  const paidRev = viewableInvoices.filter(i => i.status === "CONFIRMED").reduce((s, i) => s + getDocumentAmount(i), 0);

  const handleEditClick = (inv, e) => {
    e.stopPropagation();
    const editPath = inv.docType === "purchaseOrder" ? "/purchaseorders/edit" : "/invoices/edit";
    if (!canEditInvoice(user, inv)) {
      setToast({ type: "warning", message: "Opening read-only view for this record." });
    }
    navigate(`${editPath}?id=${inv.id}`);
  };

  const handleDeleteClick = (inv, e) => {
    e.stopPropagation();
    if (!canDeleteInvoice(user, inv)) {
      setToast({ type: "denied", message: "You can only delete invoices you created." });
      return;
    }
    setDeleteTarget(inv);
  };

  const handleApproveClick = (inv, e) => {
    e.stopPropagation();
    if (user?.role !== ROLES.ACCOUNTANT && user?.role !== ROLES.ADMIN && user?.role !== ROLES.SUPER_ADMIN) {
      setToast({ type: "denied", message: "Only Accountant can approve invoices." });
      return;
    }
    setApprovalModal({ open: true, invoice: inv, action: "approve" });
  };

  const handleDeclineClick = (inv, e) => {
    e.stopPropagation();
    if (user?.role !== ROLES.ACCOUNTANT && user?.role !== ROLES.ADMIN && user?.role !== ROLES.SUPER_ADMIN) {
      setToast({ type: "denied", message: "Only Accountant can decline invoices." });
      return;
    }
    setApprovalModal({ open: true, invoice: inv, action: "decline" });
  };

  const handleApprovalSubmit = async (comments) => {
    if (!approvalModal.invoice) return;
    try {
      let result;
      if (approvalModal.action === "approve") {
        result = await approveInvoice(approvalModal.invoice.id, comments, user);
      } else {
        result = await declineInvoice(approvalModal.invoice.id, comments, user);
      }
      // Check if function returned an error object
      if (result?.error) {
        setToast({ type: "denied", message: result.message || "Failed to update invoice status." });
        return;
      }
      // Success
      if (approvalModal.action === "approve") {
        setToast({ type: "success", message: "Invoice approved successfully!" });
      } else {
        setToast({ type: "warning", message: "Invoice declined." });
      }
    } catch (error) {
      console.error("Invoice approval error:", error);
      setToast({ type: "denied", message: error.message || "Failed to update invoice status." });
    }
  };

  const handleRowClick = (inv) => {
    // Accountant/Admin can always view invoice details for review
    if (user?.role === ROLES.ACCOUNTANT || user?.role === ROLES.ADMIN || user?.role === ROLES.SUPER_ADMIN) {
      const editPath = inv.docType === "purchaseOrder" ? "/purchaseorders/edit" : "/invoices/edit";
      navigate(`${editPath}?id=${inv.id}`);
      return;
    }
    if (!canEditInvoice(user, inv)) {
      setToast({ type: "warning", message: "Opening read-only view for this record." });
    }
    const editPath = inv.docType === "purchaseOrder" ? "/purchaseorders/edit" : "/invoices/edit";
    navigate(`${editPath}?id=${inv.id}`);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const result = deleteTarget.docType === "purchaseOrder"
      ? await deletePurchaseOrder(deleteTarget.id, user)
      : await deleteInvoice(deleteTarget.id, user);
    if (result?.error) {
      setToast({ type: "denied", message: result.message });
    }
    setDeleteTarget(null);
  };

  useEffect(() => {
    const handleClick = (e) => {
      const menu = document.getElementById('status-dropdown-menu');
      const toggle = document.getElementById('status-dropdown-toggle');
      if (menu && toggle && !menu.contains(e.target) && !toggle.contains(e.target)) {
        setShowStatusDrop(false);
      }
    };
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  return (
    <div className="min-h-screen p-2 pb-24 sm:p-4 sm:pb-24 md:p-6 md:pb-6 lg:p-8 bg-gray-50">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-2 sm:gap-3 md:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">Invoices</h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-0.5">{viewableInvoices.length} invoices · {viewablePurchaseOrders.length} purchase orders</p>
        </div>
        {canCreateInvoice(user) && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
            <button
              onClick={() => navigate("/invoices/new")}
              className="flex items-center justify-center sm:justify-start gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold shadow-sm shadow-indigo-200 transition-colors btn-press"
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              <span className="hidden sm:inline">Create Invoice</span>
              <span className="sm:hidden">Invoice</span>
            </button>
            <button
              onClick={() => navigate("/purchaseorders/new")}
              className="flex items-center justify-center sm:justify-start gap-2 bg-amber-600 hover:bg-amber-700 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold shadow-sm shadow-amber-200 transition-colors btn-press"
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              <span className="hidden sm:inline">Purchase Order</span>
              <span className="sm:hidden">PO</span>
            </button>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-6">
        {[
          { label: "Total Documents", value: viewableDocuments.length, color: "indigo", icon: "Docs" },
          { label: "Total Value", value: `Rs. ${totalRev.toLocaleString("en-IN")}`, color: "emerald", icon: "Rs" },
          { label: "Purchase Orders", value: viewablePurchaseOrders.length, color: "blue", icon: "PO" },
          { label: "Pending", value: viewableDocuments.filter(i => i.status === "DRAFT" || i.status === "SENT").length, color: "amber", icon: "Wait" },
        ].map(kpi => (
          <div key={kpi.label} className="bg-white rounded-lg sm:rounded-xl p-2.5 sm:p-3 md:p-4 border border-gray-100/80 shadow-sm card-lift">
            <div className="text-[9px] sm:text-xs font-medium text-gray-400 uppercase tracking-wider mb-1 sm:mb-2">{kpi.label}</div>
            <div className="text-sm sm:text-lg md:text-xl font-bold text-gray-900 truncate">{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 mb-4">
        <div className="relative w-full sm:w-auto">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
          </svg>
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search invoice, PO, customer..."
            className="pl-9 pr-8 py-2.5 sm:py-2 border border-gray-200 rounded-xl text-sm bg-white w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-indigo-100 placeholder:text-gray-300"
          />
          {search && (
            <button onClick={() => { setSearch(""); setPage(1); }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-500 text-[10px] flex items-center justify-center">x
            </button>
          )}
        </div>
        {/* Custom Status Dropdown */}
        <div className="relative group/dropdown">
          <button
            id="status-dropdown-toggle"
            onClick={(e) => {
              e.stopPropagation();
              setShowStatusDrop((current) => !current);
            }}
            className="flex w-full sm:w-auto items-center justify-between sm:justify-start gap-2 px-4 py-2.5 sm:py-2 border border-gray-200 rounded-xl text-sm bg-white text-gray-600 hover:border-indigo-400 hover:text-indigo-600 transition-all shadow-sm active:scale-95"
          >
            <span className={`w-2 h-2 rounded-full ${STATUS_COLORS[filterStatus]?.dot || 'bg-gray-300'}`} />
            {filterStatus === 'all' ? 'All Status' : STATUS_COLORS[filterStatus]?.label}
            <svg className="w-4 h-4 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          <div 
            id="status-dropdown-menu"
            className={`absolute top-full left-0 mt-2 w-full sm:w-48 bg-white border border-gray-100 rounded-2xl shadow-[0_10px_40px_rgba(15,23,42,0.1)] py-2 z-50 origin-top-left ${showStatusDrop ? "animate-dropdown-down" : "hidden"}`}
          >
            <button
              onClick={() => { setFilterStatus('all'); setPage(1); setShowStatusDrop(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold transition-colors ${filterStatus === 'all' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
              All Status
            </button>
            {Object.entries(STATUS_COLORS).map(([key, s]) => (
              <button
                key={key}
                onClick={() => { setFilterStatus(key); setPage(1); setShowStatusDrop(false); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold transition-colors ${filterStatus === key ? s.bg + ' ' + s.text : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                {s.label}
              </button>
            ))}
          </div>
        </div>
        {(search || filterStatus !== "all") && (
          <button onClick={() => { setSearch(""); setFilterStatus("all"); setPage(1); }}
            className="text-xs text-gray-400 hover:text-gray-600 underline underline-offset-2 transition-colors">
            Clear filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100/80 shadow-sm overflow-hidden">
        {paginated.length === 0 ? (
          <div className="py-20 text-center">
            <div className="text-4xl mb-3">Docs</div>
            <div className="text-gray-400 text-sm">
              {viewableDocuments.length === 0
                ? canCreateInvoice(user) 
                  ? <>No invoices or purchase orders yet. <button onClick={() => navigate("/invoices/new")} className="text-indigo-600 font-semibold hover:underline">Create your first invoice</button></>
                  : "No invoices or purchase orders yet."
                : "No documents match your filters"
              }
            </div>
          </div>
        ) : (
          <>
            <div className="md:hidden divide-y divide-gray-100">
              {paginated.map((inv) => {
                const party = getDocumentParty(inv);
                const docNo = getDocumentNumber(inv);
                const isPurchaseOrder = inv.docType === "purchaseOrder";
                const st = inv.status || "DRAFT";
                const creatorName = inv.createdBy || "Unknown";
                const userCanEdit = canEditInvoice(user, inv);
                const userCanDelete = canDeleteInvoice(user, inv);

                return (
                  <article
                    key={inv.id}
                    onClick={() => handleRowClick(inv)}
                    className="p-3.5 active:bg-slate-50 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                            isPurchaseOrder ? "bg-amber-50 text-amber-700" : "bg-indigo-50 text-indigo-700"
                          }`}>
                            {isPurchaseOrder ? "PO" : "Invoice"}
                          </span>
                          <StatusBadge status={st} />
                        </div>
                        <div className="text-sm font-bold text-gray-900 truncate">{docNo || "-"}</div>
                        <div className="mt-1 flex items-center gap-2 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {(party?.name || "?")[0].toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-gray-800 truncate">{party?.name || "Unknown"}</div>
                            <div className="text-[11px] text-gray-400 truncate">
                              {party?.phone || creatorName}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <div className="text-sm font-bold text-gray-900 whitespace-nowrap">
                          Rs. {getDocumentAmount(inv).toLocaleString("en-IN")}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-1">
                          {inv.date ? new Date(inv.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : "-"}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3" onClick={e => e.stopPropagation()}>
                      <RoleBadge role={inv.createdByRole} />
                      <div className="flex items-center gap-1.5">
                        {!isPurchaseOrder && (user?.role === ROLES.ACCOUNTANT || user?.role === ROLES.ADMIN || user?.role === ROLES.SUPER_ADMIN) && (st === "DRAFT" || st === "SENT") && (
                          <>
                            <button
                              onClick={(e) => handleApproveClick(inv, e)}
                              title="Approve Invoice"
                              className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-50 text-emerald-600"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            </button>
                            <button
                              onClick={(e) => handleDeclineClick(inv, e)}
                              title="Decline Invoice"
                              className="w-10 h-10 rounded-xl flex items-center justify-center bg-red-50 text-red-500"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </>
                        )}
                        <button
                          onClick={(e) => handleEditClick(inv, e)}
                          title={userCanEdit ? "Edit" : "View only"}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            userCanEdit ? "bg-indigo-50 text-indigo-600" : "bg-slate-50 text-slate-400"
                          }`}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                          </svg>
                        </button>
                        <button
                          onClick={(e) => handleDeleteClick(inv, e)}
                          title={userCanDelete ? "Delete" : "No permission to delete"}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            userCanDelete ? "bg-red-50 text-red-500" : "bg-slate-50 text-slate-300"
                          }`}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50/60">
                    <th className="px-5 py-3 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">Type</th>
                    <th className="px-5 py-3 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">Document No.</th>
                    <th className="px-5 py-3 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">Party</th>
                    <th className="px-5 py-3 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider hidden md:table-cell">Date</th>
                    <th className="px-5 py-3 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider hidden lg:table-cell">Created By</th>
                    <th className="px-5 py-3 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">Amount</th>
                    <th className="px-5 py-3 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-5 py-3 text-center text-[11px] font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {paginated.map((inv) => {
                    const c = getDocumentParty(inv);
                    const docNo = getDocumentNumber(inv);
                    const isPurchaseOrder = inv.docType === "purchaseOrder";
                    const st = inv.status || "DRAFT";
                    const creatorName = inv.createdBy || "Unknown";
                    const userCanEdit = canEditInvoice(user, inv);
                    const userCanDelete = canDeleteInvoice(user, inv);
                    return (
                      <tr key={inv.id} className="table-row-hover cursor-pointer group"
                        onClick={() => handleRowClick(inv)}>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                            isPurchaseOrder ? "bg-amber-50 text-amber-700" : "bg-indigo-50 text-indigo-700"
                          }`}>
                            {isPurchaseOrder ? "PO" : "Invoice"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="font-semibold text-gray-800">{docNo || "—"}</span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                              {(c?.name || "?")[0].toUpperCase()}
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">{c?.name || "Unknown"}</div>
                              {c?.phone && <div className="text-[11px] text-gray-400">{c.phone}</div>}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-gray-500 text-xs hidden md:table-cell">
                          {inv.date ? new Date(inv.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-"}
                        </td>
                        <td className="px-5 py-3.5 hidden lg:table-cell">
                          <div className="flex flex-col items-start gap-1">
                            <span className="text-xs font-semibold text-gray-800">{creatorName}</span>
                            <RoleBadge role={inv.createdByRole} />
                          </div>
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-gray-800">
                          Rs. {getDocumentAmount(inv).toLocaleString("en-IN")}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={st} />
                        </td>
                        <td className="px-3 sm:px-5 py-3.5" onClick={e => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-0.5 sm:gap-1">
                            {/* Approve/Decline buttons for Accountant */}
                            {!isPurchaseOrder && (user?.role === ROLES.ACCOUNTANT || user?.role === ROLES.ADMIN || user?.role === ROLES.SUPER_ADMIN) && (st === "DRAFT" || st === "SENT") && (
                              <>
                                <button
                                  onClick={(e) => handleApproveClick(inv, e)}
                                  title="Approve Invoice"
                                  className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-emerald-50 text-gray-400 hover:text-emerald-600"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                  </svg>
                                </button>
                                <button
                                  onClick={(e) => handleDeclineClick(inv, e)}
                                  title="Decline Invoice"
                                  className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-red-50 text-gray-400 hover:text-red-500"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                </button>
                              </>
                            )}
                            <button
                              onClick={(e) => handleEditClick(inv, e)}
                              title={userCanEdit ? "Edit" : "View only"}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                                userCanEdit
                                  ? "hover:bg-indigo-50 text-gray-400 hover:text-indigo-600"
                                  : "hover:bg-slate-50 text-gray-300 hover:text-slate-500"
                              }`}>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                              </svg>
                            </button>
                            <button
                              onClick={(e) => handleDeleteClick(inv, e)}
                              title={userCanDelete ? "Delete" : "No permission to delete"}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                                userCanDelete
                                  ? "hover:bg-red-50 text-gray-400 hover:text-red-500"
                                  : "text-gray-200 cursor-not-allowed"
                              }`}>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {filtered.length > PER_PAGE && (
              <div className="flex flex-col sm:flex-row items-center justify-between px-4 sm:px-5 py-3 border-t border-gray-50 text-xs text-gray-400 gap-2">
                <span className="text-center sm:text-left">Showing {(page-1)*PER_PAGE+1}-{Math.min(page*PER_PAGE, filtered.length)} of {filtered.length}</span>
                <div className="flex flex-wrap items-center justify-center gap-1">
                  <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 font-medium text-gray-500">Previous</button>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setPage(p)}
                      className={`w-8 h-8 rounded-lg text-xs font-semibold ${page === p ? "bg-indigo-600 text-white" : "text-gray-500 hover:bg-gray-50"}`}>{p}</button>
                  ))}
                  {totalPages > 5 && <span className="px-1 text-gray-300">...</span>}
                  {totalPages > 5 && <button onClick={() => setPage(totalPages)}
                    className={`w-8 h-8 rounded-lg text-xs font-semibold ${page === totalPages ? "bg-indigo-600 text-white" : "text-gray-500 hover:bg-gray-50"}`}>{totalPages}</button>}
                  <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page>=totalPages}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 font-medium text-gray-500">Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 modal-backdrop flex items-center justify-center z-50 animate-fade-in p-3 sm:p-4">
          <div className="bg-white p-4 sm:p-7 rounded-2xl w-full max-w-sm shadow-2xl border border-gray-100 text-center animate-scale-in">
            <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </div>
            <h3 className="text-base font-bold text-gray-900 mb-1">
              Delete {deleteTarget.docType === "purchaseOrder" ? "Purchase Order" : "Invoice"}?
            </h3>
            <p className="text-sm text-gray-400 mb-6">
              {deleteTarget.docType === "purchaseOrder" ? "Purchase order" : "Invoice"}{" "}
              <span className="font-semibold text-gray-600">{getDocumentNumber(deleteTarget)}</span> will be permanently deleted.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteTarget(null)}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-500 hover:bg-gray-50 font-medium transition-colors">Cancel</button>
              <button onClick={confirmDelete}
                className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-xl transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Approval Modal */}
      <ApprovalModal 
        open={approvalModal.open} 
        invoice={approvalModal.invoice} 
        action={approvalModal.action}
        onClose={() => setApprovalModal({ open: false, invoice: null, action: null })}
        onSubmit={handleApprovalSubmit}
      />

      {/* Permission Toast */}
      {toast && (
        <PermissionToast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}


