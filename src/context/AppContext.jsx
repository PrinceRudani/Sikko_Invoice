import { createContext, useContext, useState, useEffect } from "react";
import {
  collection, doc, addDoc, updateDoc,
  deleteDoc, onSnapshot, serverTimestamp, query, where,
} from "firebase/firestore";
import { db } from "../firebase";
import { MOCK_CUSTOMERS, MOCK_PRODUCTS } from "../data/mockData";
import {
  canCreateInvoice,
  canEditInvoice,
  canDeleteInvoice,
  canManageCustomers,
  canManageProducts,
  getDenialReason,
  ROLES,
  isSuperAdmin,
} from "../utils/rolePermissions";
import { useAuth } from "./AuthContext";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { user: currentUser } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // ── Real-time listeners (scoped by the authenticated user's role) ──
  useEffect(() => {
    let unsubCustomers = null;
    let unsubProducts = null;
    let unsubInvoices = null;
    let unsubVendors = null;
    let unsubPurchaseOrders = null;

    if (currentUser) {
      const canUseTeamData = isSuperAdmin(currentUser) || currentUser.role === ROLES.ADMIN || currentUser.role === ROLES.SALES;
      const teamQuery = (name) => isSuperAdmin(currentUser) || currentUser.role === ROLES.ADMIN
        ? collection(db, name)
        : query(collection(db, name), where("admin_id", "==", currentUser.admin_id));
      const invoiceQuery = isSuperAdmin(currentUser) || currentUser.role === ROLES.ACCOUNTANT
        ? collection(db, "invoices")
        : currentUser.role === ROLES.SALES
          ? query(collection(db, "invoices"), where("admin_id", "==", currentUser.admin_id), where("createdByUserId", "==", currentUser.id))
          : teamQuery("invoices");
      const purchaseOrderQuery = isSuperAdmin(currentUser) || currentUser.role === ROLES.ACCOUNTANT
        ? collection(db, "purchaseOrders")
        : currentUser.role === ROLES.SALES
          ? query(collection(db, "purchaseOrders"), where("admin_id", "==", currentUser.admin_id), where("createdByUserId", "==", currentUser.id))
          : teamQuery("purchaseOrders");

      if (canUseTeamData) {
        unsubCustomers = onSnapshot(teamQuery("customers"), (snap) => {
          const data = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
          setCustomers(data.length > 0 ? data : MOCK_CUSTOMERS);
        });

        unsubProducts = onSnapshot(teamQuery("products"), (snap) => {
          const raw = snap.docs.map((d) => ({ ...d.data(), id: d.id }));

          // Dedupe products by normalized name + hsn to avoid duplicate rows
          const seen = new Map();
          const data = [];
          for (const p of raw) {
            const key = `${String(p.name || "").trim().toLowerCase()}|${String(p.hsn || "").trim()}`;
            if (!seen.has(key)) {
              seen.set(key, p.id);
              data.push(p);
            } else {
              // eslint-disable-next-line no-console
              console.warn("Duplicate product ignored in snapshot:", p.id, p.name, p.hsn);
            }
          }

          setProducts(data.length > 0 ? data : MOCK_PRODUCTS);
        });

        unsubVendors = onSnapshot(teamQuery("vendors"), (snap) => {
          const data = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
          setVendors(data);
        });
      }

      unsubInvoices = onSnapshot(invoiceQuery, (snap) => {
        const data = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
        setInvoices(data);
      });

      unsubPurchaseOrders = onSnapshot(purchaseOrderQuery, (snap) => {
          const data = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
          setPurchaseOrders(data);
          setLoading(false);
      });
    } else {
      setCustomers([]);
      setProducts([]);
      setInvoices([]);
      setVendors([]);
      setPurchaseOrders([]);
      setLoading(false);
    }

    return () => {
      if (unsubCustomers) unsubCustomers();
      if (unsubProducts) unsubProducts();
      if (unsubInvoices) unsubInvoices();
      if (unsubVendors) unsubVendors();
      if (unsubPurchaseOrders) unsubPurchaseOrders();
    };
  }, [currentUser]);

  // ── Customers ────────────────────────────────────────
  const addCustomer = async (customer, user) => {
    if (user && !canManageCustomers(user)) {
      return { error: true, message: getDenialReason("manage_customers", user) };
    }
    const ref = await addDoc(collection(db, "customers"), {
      ...customer,
      admin_id: user?.admin_id || currentUser?.admin_id || "",
      team_id: user?.team_id || currentUser?.team_id || "",
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ...customer };
  };

  const updateCustomer = async (id, data, user) => {
    if (user && !canManageCustomers(user)) {
      return { error: true, message: getDenialReason("manage_customers", user) };
    }
    await updateDoc(doc(db, "customers", id), data);
  };

  const deleteCustomer = async (id, user) => {
    if (user && !canManageCustomers(user)) {
      return { error: true, message: getDenialReason("manage_customers", user) };
    }
    await deleteDoc(doc(db, "customers", id));
  };

  // ── Products ─────────────────────────────────────────
  const addProduct = async (product, user) => {
    if (user && !canManageProducts(user)) {
      return { error: true, message: getDenialReason("manage_products", user) };
    }
    const ref = await addDoc(collection(db, "products"), {
      ...product,
      admin_id: user?.admin_id || currentUser?.admin_id || "",
      team_id: user?.team_id || currentUser?.team_id || "",
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ...product };
  };

  const updateProduct = async (id, data, user) => {
    if (user && !canManageProducts(user)) {
      return { error: true, message: getDenialReason("manage_products", user) };
    }
    await updateDoc(doc(db, "products", id), data);
  };

  const deleteProduct = async (id, user) => {
    if (user && !canManageProducts(user)) {
      return { error: true, message: getDenialReason("manage_products", user) };
    }
    await deleteDoc(doc(db, "products", id));
  };

  const stripUndefined = (value) => {
    if (Array.isArray(value)) {
      return value
        .map(stripUndefined)
        .filter((item) => item !== undefined);
    }

    if (value && typeof value === "object" && !(value instanceof Date)) {
      return Object.fromEntries(
        Object.entries(value)
          .map(([key, nestedValue]) => [key, stripUndefined(nestedValue)])
          .filter(([, nestedValue]) => nestedValue !== undefined)
      );
    }

    return value === undefined ? undefined : value;
  };

  // ── Invoices ─────────────────────────────────────────
  const addInvoice = async (invoice, user) => {
    if (user && !canCreateInvoice(user)) {
      return { error: true, message: getDenialReason("create_invoice", user) };
    }

    const newInvoice = {
      ...stripUndefined(invoice),
      createdBy: invoice.createdBy || user?.name || "Unknown",
      // Track who created this invoice and their role
      createdByUserId: user?.id || "unknown",
      createdByRole: user?.role || ROLES.SALES,
      admin_id: user?.admin_id || currentUser?.admin_id || "",
      team_id: user?.team_id || currentUser?.team_id || "",
      createdAt: serverTimestamp(),
      rows: invoice.rows.map((row) => ({
        ...row,
        productName:
          products.find((p) => p.id === row.productId)?.name ||
          row.productName ||
          "",
      })),
    };
    const ref = await addDoc(collection(db, "invoices"), newInvoice);
    return { id: ref.id, ...newInvoice };
  };

  const updateInvoice = async (id, data, user) => {
    // Find the existing invoice to check permissions
    const existingInvoice = invoices.find((inv) => inv.id === id);
    if (!existingInvoice) {
      return { error: true, message: "Invoice not found" };
    }
    if (user && existingInvoice && !canEditInvoice(user, existingInvoice)) {
      return { error: true, message: getDenialReason("edit_invoice", user) };
    }

    const updated = {
      ...stripUndefined(data),
      updatedByUserId: user?.id || "unknown",
      updatedByRole: user?.role || ROLES.SALES,
      admin_id: existingInvoice.admin_id,
      team_id: existingInvoice.team_id,
      rows: data.rows?.map((row) => ({
        ...row,
        productName:
          products.find((p) => p.id === row.productId)?.name ||
          row.productName ||
          "",
      })) || [],
    };
    await updateDoc(doc(db, "invoices", id), updated);
    return { success: true };
  };

  // ── Invoice Approval (for Accountant) ─────────────────
  const approveInvoice = async (id, comments, user) => {
    // Only Accountant can approve
    if (user?.role !== ROLES.ACCOUNTANT && user?.role !== ROLES.ADMIN && !isSuperAdmin(user)) {
      return { error: true, message: "Only Accountant and Admin can approve invoices" };
    }

    const existingInvoice = invoices.find((inv) => inv.id === id);
    if (!existingInvoice) {
      return { error: true, message: "Invoice not found" };
    }

    await updateDoc(doc(db, "invoices", id), {
      status: "CONFIRMED",
      approvalComments: comments || "",
      approvedBy: user?.name || "Unknown",
      approvedByUserId: user?.id || "unknown",
      approvedAt: serverTimestamp(),
    });
    return { success: true };
  };

  const declineInvoice = async (id, comments, user) => {
    // Only Accountant can decline
    if (user?.role !== ROLES.ACCOUNTANT && user?.role !== ROLES.ADMIN && !isSuperAdmin(user)) {
      return { error: true, message: "Only Accountant and Admin can decline invoices" };
    }

    const existingInvoice = invoices.find((inv) => inv.id === id);
    if (!existingInvoice) {
      return { error: true, message: "Invoice not found" };
    }

    await updateDoc(doc(db, "invoices", id), {
      status: "CANCELLED",
      approvalComments: comments || "",
      declinedBy: user?.name || "Unknown",
      declinedByUserId: user?.id || "unknown",
      declinedAt: serverTimestamp(),
    });
    return { success: true };
  };

  const deleteInvoice = async (id, user) => {
    // Find the existing invoice to check permissions
    const existingInvoice = invoices.find((inv) => inv.id === id);
    if (user && existingInvoice && !canDeleteInvoice(user, existingInvoice)) {
      return { error: true, message: getDenialReason("delete_invoice", user) };
    }

    await deleteDoc(doc(db, "invoices", id));
    return { success: true };
  };

  // ── Vendors ────────────────────────────────────────────
  const addVendor = async (vendor, user) => {
    if (user && !canManageCustomers(user)) {
      return { error: true, message: getDenialReason("manage_customers", user) };
    }
    const ref = await addDoc(collection(db, "vendors"), {
      ...vendor,
      admin_id: user?.admin_id || currentUser?.admin_id || "",
      team_id: user?.team_id || currentUser?.team_id || "",
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ...vendor };
  };

  const updateVendor = async (id, data, user) => {
    if (user && !canManageCustomers(user)) {
      return { error: true, message: getDenialReason("manage_customers", user) };
    }
    await updateDoc(doc(db, "vendors", id), data);
  };

  const deleteVendor = async (id, user) => {
    if (user && !canManageCustomers(user)) {
      return { error: true, message: getDenialReason("manage_customers", user) };
    }
    await deleteDoc(doc(db, "vendors", id));
  };

  // ── Purchase Orders ────────────────────────────────────
  const addPurchaseOrder = async (po, user) => {
    if (user && !canCreateInvoice(user)) {
      return { error: true, message: getDenialReason("create_invoice", user) };
    }

    const rows = Array.isArray(po.rows) ? po.rows : [];
    const newPO = {
      ...stripUndefined(po),
      createdBy: po.createdBy || user?.name || "Unknown",
      createdByUserId: user?.id || "unknown",
      createdByRole: user?.role || ROLES.SALES,
      admin_id: user?.admin_id || currentUser?.admin_id || "",
      team_id: user?.team_id || currentUser?.team_id || "",
      createdAt: serverTimestamp(),
      rows: rows.map((row) => ({
        ...row,
        productName:
          products.find((p) => p.id === row.productId)?.name ||
          row.productName ||
          "",
      })),
    };
    const ref = await addDoc(collection(db, "purchaseOrders"), newPO);
    return { id: ref.id, ...newPO };
  };

  const updatePurchaseOrder = async (id, data, user) => {
    const existingPO = purchaseOrders.find((po) => po.id === id);
    if (!existingPO) {
      return { error: true, message: "Purchase order not found" };
    }
    if (user && existingPO && !canEditInvoice(user, existingPO)) {
      return { error: true, message: getDenialReason("edit_invoice", user) };
    }

    const rows = Array.isArray(data.rows) ? data.rows : [];
    const updated = {
      ...stripUndefined(data),
      updatedByUserId: user?.id || "unknown",
      updatedByRole: user?.role || ROLES.SALES,
      admin_id: existingPO.admin_id,
      team_id: existingPO.team_id,
      rows: rows.map((row) => ({
        ...row,
        productName:
          products.find((p) => p.id === row.productId)?.name ||
          row.productName ||
          "",
      })),
    };
    await updateDoc(doc(db, "purchaseOrders", id), updated);
    return { success: true };
  };

  const deletePurchaseOrder = async (id, user) => {
    const existingPO = purchaseOrders.find((po) => po.id === id);
    if (user && existingPO && !canDeleteInvoice(user, existingPO)) {
      return { error: true, message: getDenialReason("delete_invoice", user) };
    }

    await deleteDoc(doc(db, "purchaseOrders", id));
    return { success: true };
  };


  return (
    <AppContext.Provider value={{
      customers, addCustomer, updateCustomer, deleteCustomer,
      products, addProduct, updateProduct, deleteProduct,
      invoices, addInvoice, updateInvoice, deleteInvoice, approveInvoice, declineInvoice,
      vendors, addVendor, updateVendor, deleteVendor,
      purchaseOrders, addPurchaseOrder, updatePurchaseOrder, deletePurchaseOrder,
      loading,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useAppContext = () => useContext(AppContext);
