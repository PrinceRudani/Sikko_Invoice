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

const VENDORS_COLLECTION = "vendors";

// Add a new vendor
export const createVendor = async (vendorData) => {
  try {
    const docRef = await addDoc(collection(db, VENDORS_COLLECTION), {
      ...vendorData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: docRef.id, ...vendorData };
  } catch (error) {
    console.error("Error creating vendor:", error);
    throw error;
  }
};

// Get all vendors
export const getAllVendors = async () => {
  try {
    const q = query(
      collection(db, VENDORS_COLLECTION),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const vendors = [];
    querySnapshot.forEach((doc) => {
      vendors.push({ id: doc.id, ...doc.data() });
    });
    return vendors;
  } catch (error) {
    console.error("Error fetching vendors:", error);
    throw error;
  }
};

// Get single vendor by ID
export const getVendorById = async (vendorId) => {
  try {
    const docRef = doc(db, VENDORS_COLLECTION, vendorId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      console.log("Vendor not found");
      return null;
    }
  } catch (error) {
    console.error("Error fetching vendor:", error);
    throw error;
  }
};

// Update vendor
export const updateVendor = async (vendorId, updatedData) => {
  try {
    const vendorRef = doc(db, VENDORS_COLLECTION, vendorId);
    await updateDoc(vendorRef, {
      ...updatedData,
      updatedAt: serverTimestamp(),
    });
    return { id: vendorId, ...updatedData };
  } catch (error) {
    console.error("Error updating vendor:", error);
    throw error;
  }
};

// Delete vendor
export const deleteVendor = async (vendorId) => {
  try {
    await deleteDoc(doc(db, VENDORS_COLLECTION, vendorId));
    return vendorId;
  } catch (error) {
    console.error("Error deleting vendor:", error);
    throw error;
  }
};

// Search vendors by name
export const searchVendors = async (searchTerm) => {
  try {
    const allVendors = await getAllVendors();
    return allVendors.filter((vendor) =>
      vendor.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  } catch (error) {
    console.error("Error searching vendors:", error);
    throw error;
  }
};
