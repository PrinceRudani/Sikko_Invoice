import { db } from "../firebase";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  serverTimestamp,
  orderBy,
} from "firebase/firestore";

const INVOICES_COLLECTION = "invoices";

// Add a new invoice
export const createInvoice = async (invoiceData) => {
  try {
    const docRef = await addDoc(collection(db, INVOICES_COLLECTION), {
      ...invoiceData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: docRef.id, ...invoiceData };
  } catch (error) {
    console.error("Error creating invoice:", error);
    throw error;
  }
};

// Get all invoices
export const getAllInvoices = async () => {
  try {
    const q = query(
      collection(db, INVOICES_COLLECTION),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const invoices = [];
    querySnapshot.forEach((doc) => {
      invoices.push({ id: doc.id, ...doc.data() });
    });
    return invoices;
  } catch (error) {
    console.error("Error fetching invoices:", error);
    throw error;
  }
};

// Get invoices by customer
export const getInvoicesByCustomer = async (customerId) => {
  try {
    const q = query(
      collection(db, INVOICES_COLLECTION),
      where("customerId", "==", customerId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const invoices = [];
    querySnapshot.forEach((doc) => {
      invoices.push({ id: doc.id, ...doc.data() });
    });
    return invoices;
  } catch (error) {
    console.error("Error fetching customer invoices:", error);
    throw error;
  }
};

// Get invoices by status
export const getInvoicesByStatus = async (status) => {
  try {
    const q = query(
      collection(db, INVOICES_COLLECTION),
      where("status", "==", status),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const invoices = [];
    querySnapshot.forEach((doc) => {
      invoices.push({ id: doc.id, ...doc.data() });
    });
    return invoices;
  } catch (error) {
    console.error("Error fetching invoices by status:", error);
    throw error;
  }
};

// Get single invoice by ID
export const getInvoiceById = async (invoiceId) => {
  try {
    const docRef = doc(db, INVOICES_COLLECTION, invoiceId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      console.log("Invoice not found");
      return null;
    }
  } catch (error) {
    console.error("Error fetching invoice:", error);
    throw error;
  }
};

// Update invoice
export const updateInvoice = async (invoiceId, updateData) => {
  try {
    const docRef = doc(db, INVOICES_COLLECTION, invoiceId);
    await updateDoc(docRef, {
      ...updateData,
      updatedAt: serverTimestamp(),
    });
    return { id: invoiceId, ...updateData };
  } catch (error) {
    console.error("Error updating invoice:", error);
    throw error;
  }
};

// Delete invoice
export const deleteInvoice = async (invoiceId) => {
  try {
    const docRef = doc(db, INVOICES_COLLECTION, invoiceId);
    await deleteDoc(docRef);
    return invoiceId;
  } catch (error) {
    console.error("Error deleting invoice:", error);
    throw error;
  }
};

// Update invoice status
export const updateInvoiceStatus = async (invoiceId, status) => {
  try {
    const docRef = doc(db, INVOICES_COLLECTION, invoiceId);
    await updateDoc(docRef, {
      status,
      updatedAt: serverTimestamp(),
    });
    return { id: invoiceId, status };
  } catch (error) {
    console.error("Error updating invoice status:", error);
    throw error;
  }
};

// Generate next invoice number
export const generateInvoiceNumber = async () => {
  try {
    const allInvoices = await getAllInvoices();
    if (allInvoices.length === 0) {
      return "INV-2026-001";
    }
    // Extract number from last invoice
    const lastInvoice = allInvoices[0];
    const lastNumber = parseInt(lastInvoice.invoiceNumber.split("-")[2]);
    const nextNumber = String(lastNumber + 1).padStart(3, "0");
    return `INV-2026-${nextNumber}`;
  } catch (error) {
    console.error("Error generating invoice number:", error);
    return "INV-2026-001";
  }
};
