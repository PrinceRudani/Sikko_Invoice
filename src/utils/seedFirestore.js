import { collection, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { MOCK_CUSTOMERS, MOCK_PRODUCTS, MOCK_INVOICES } from "../data/mockData";

export async function seedFirestore() {
  // Seed customers if empty
  const custSnap = await getDocs(collection(db, "customers"));
  if (custSnap.empty) {
    for (const c of MOCK_CUSTOMERS) {
      await addDoc(collection(db, "customers"), {
        name: c.name,
        address: c.address,
        gst: c.gst,
        phone: c.phone || "",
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
      await addDoc(collection(db, "invoices"), {
        ...inv,
        createdAt: serverTimestamp(),
      });
    }
    console.log("✅ Invoices seeded");
  }
}