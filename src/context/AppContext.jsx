import { createContext, useContext, useState, useEffect } from "react";
import {
  collection, doc, getDocs, addDoc, updateDoc,
  deleteDoc, setDoc, onSnapshot, serverTimestamp,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db, auth } from "../firebase";
import { MOCK_CUSTOMERS, MOCK_PRODUCTS, MOCK_INVOICES } from "../data/mockData";
import {
  canCreateInvoice,
  canEditInvoice,
  canDeleteInvoice,
  canManageCustomers,
  canManageProducts,
  getDenialReason,
  ROLES,
} from "../utils/rolePermissions";

const AppContext = createContext(null);

// Seed database on initialization
async function seedDatabase() {
  try {
    // Seed customers if empty
    const custSnap = await getDocs(collection(db, "customers"));
    if (custSnap.empty) {
      for (const c of MOCK_CUSTOMERS) {
        await addDoc(collection(db, "customers"), {
          name: c.name,
          email: c.email || "",
          phone: c.phone || "",
          address: c.address,
          gst: c.gst,
          createdAt: serverTimestamp(),
        });
      }
      console.log("✅ Customers seeded");
    }

    // Seed products if empty
    const prodSnap = await getDocs(collection(db, "products"));
    if (prodSnap.empty) {
      for (const p of MOCK_PRODUCTS) {
        await addDoc(collection(db, "products"), {
          name: p.name,
          category: p.category,
          hsn: p.hsn,
          price: p.price,
          unit: p.unit,
          createdAt: serverTimestamp(),
        });
      }
      console.log("✅ Products seeded");
    }

    // Seed invoices if empty
    const invSnap = await getDocs(collection(db, "invoices"));
    if (invSnap.empty) {
      for (const inv of MOCK_INVOICES) {
        const { id: _mockId, ...invoiceData } = inv;
        await addDoc(collection(db, "invoices"), {
          ...invoiceData,
          createdByRole: "admin",
          createdByUserId: "system",
          createdAt: serverTimestamp(),
        });
      }
      console.log("✅ Invoices seeded");
    }
  } catch (error) {
    console.error("❌ Seeding error:", error);
  }
}

export function AppProvider({ children }) {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // ── Real-time listeners (only when authenticated) ──────────────────
  useEffect(() => {
    let unsubCustomers = null;
    let unsubProducts = null;
    let unsubInvoices = null;
    let unsubVendors = null;
    let unsubPurchaseOrders = null;

    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // User is authenticated — start Firestore listeners
        seedDatabase();

        unsubCustomers = onSnapshot(collection(db, "customers"), (snap) => {
          const data = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
          setCustomers(data.length > 0 ? data : MOCK_CUSTOMERS);
        });

        unsubProducts = onSnapshot(collection(db, "products"), (snap) => {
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

        unsubInvoices = onSnapshot(collection(db, "invoices"), (snap) => {
          const data = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
          setInvoices(data);
        });

        // New: Vendors listener
        unsubVendors = onSnapshot(collection(db, "vendors"), (snap) => {
          const data = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
          setVendors(data);
        });

        // New: Purchase Orders listener
        unsubPurchaseOrders = onSnapshot(collection(db, "purchaseOrders"), (snap) => {
          const data = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
          setPurchaseOrders(data);
          setLoading(false);
        });
      } else {
        // User logged out — clean up listeners and reset state
        if (unsubCustomers) { unsubCustomers(); unsubCustomers = null; }
        if (unsubProducts) { unsubProducts(); unsubProducts = null; }
        if (unsubInvoices) { unsubInvoices(); unsubInvoices = null; }
        if (unsubVendors) { unsubVendors(); unsubVendors = null; }
        if (unsubPurchaseOrders) { unsubPurchaseOrders(); unsubPurchaseOrders = null; }
        setCustomers([]);
        setProducts([]);
        setInvoices([]);
        setVendors([]);
        setPurchaseOrders([]);
        setLoading(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubCustomers) unsubCustomers();
      if (unsubProducts) unsubProducts();
      if (unsubInvoices) unsubInvoices();
      if (unsubVendors) unsubVendors();
      if (unsubPurchaseOrders) unsubPurchaseOrders();
    };
  }, []);

  // ── Customers ────────────────────────────────────────
  const addCustomer = async (customer, user) => {
    if (user && !canManageCustomers(user)) {
      return { error: true, message: getDenialReason("manage_customers", user) };
    }
    const ref = await addDoc(collection(db, "customers"), {
      ...customer,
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
    if (user && existingInvoice && !canEditInvoice(user, existingInvoice)) {
      return { error: true, message: getDenialReason("edit_invoice", user) };
    }

    const updated = {
      ...stripUndefined(data),
      updatedByUserId: user?.id || "unknown",
      updatedByRole: user?.role || ROLES.SALES,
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
    if (user?.role !== ROLES.ACCOUNTANT && user?.role !== ROLES.ADMIN) {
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
    if (user?.role !== ROLES.ACCOUNTANT && user?.role !== ROLES.ADMIN) {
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

    const newPO = {
      ...stripUndefined(po),
      createdBy: po.createdBy || user?.name || "Unknown",
      createdByUserId: user?.id || "unknown",
      createdByRole: user?.role || ROLES.SALES,
      createdAt: serverTimestamp(),
      rows: po.rows.map((row) => ({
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
    if (user && existingPO && !canEditInvoice(user, existingPO)) {
      return { error: true, message: getDenialReason("edit_invoice", user) };
    }

    const updated = {
      ...stripUndefined(data),
      updatedByUserId: user?.id || "unknown",
      updatedByRole: user?.role || ROLES.SALES,
      rows: data.rows?.map((row) => ({
        ...row,
        productName:
          products.find((p) => p.id === row.productId)?.name ||
          row.productName ||
          "",
      })) || [],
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