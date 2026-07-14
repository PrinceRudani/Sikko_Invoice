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

const POS_COLLECTION = "purchaseOrders";

// Add a new purchase order
export const createPurchaseOrder = async (poData) => {
  try {
    const docRef = await addDoc(collection(db, POS_COLLECTION), {
      ...poData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: docRef.id, ...poData };
  } catch (error) {
    console.error("Error creating purchase order:", error);
    throw error;
  }
};

// Get all purchase orders
export const getAllPurchaseOrders = async () => {
  try {
    const q = query(
      collection(db, POS_COLLECTION),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const pos = [];
    querySnapshot.forEach((doc) => {
      pos.push({ id: doc.id, ...doc.data() });
    });
    return pos;
  } catch (error) {
    console.error("Error fetching purchase orders:", error);
    throw error;
  }
};

// Get POs by vendor
export const getPOsByVendor = async (vendorId) => {
  try {
    const q = query(
      collection(db, POS_COLLECTION),
      where("vendorId", "==", vendorId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const pos = [];
    querySnapshot.forEach((doc) => {
      pos.push({ id: doc.id, ...doc.data() });
    });
    return pos;
  } catch (error) {
    console.error("Error fetching vendor POs:", error);
    throw error;
  }
};

// Get POs by status
export const getPOsByStatus = async (status) => {
  try {
    const q = query(
      collection(db, POS_COLLECTION),
      where("status", "==", status),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const pos = [];
    querySnapshot.forEach((doc) => {
      pos.push({ id: doc.id, ...doc.data() });
    });
    return pos;
  } catch (error) {
    console.error("Error fetching POs by status:", error);
    throw error;
  }
};

// Get single PO by ID
export const getPurchaseOrderById = async (poId) => {
  try {
    const docRef = doc(db, POS_COLLECTION, poId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      console.log("Purchase order not found");
      return null;
    }
  } catch (error) {
    console.error("Error fetching purchase order:", error);
    throw error;
  }
};

// Update PO
export const updatePurchaseOrder = async (poId, updatedData) => {
  try {
    const poRef = doc(db, POS_COLLECTION, poId);
    await updateDoc(poRef, {
      ...updatedData,
      updatedAt: serverTimestamp(),
    });
    return { id: poId, ...updatedData };
  } catch (error) {
    console.error("Error updating purchase order:", error);
    throw error;
  }
};

// Delete PO
export const deletePurchaseOrder = async (poId) => {
  try {
    await deleteDoc(doc(db, POS_COLLECTION, poId));
    return poId;
  } catch (error) {
    console.error("Error deleting purchase order:", error);
    throw error;
  }
};
