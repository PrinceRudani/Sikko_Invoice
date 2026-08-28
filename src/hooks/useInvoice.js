import { useState, useCallback } from "react";
import { useAppContext } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";

const DEFAULT_TERMS = `1. Once this proforma invoice is confirmed by the consignee, it cannot be changed or cancelled.
2. Payment Terms: 100% Advanced.
3. All goods sent outstation are at buyer's risk.
4. All disputes will be settled at court of law - Ahmedabad (Gujarat) jurisdiction.
5. Above quoted prices are all exfactory (Ahmedabad-Gujarat).
6. Goods sold once will not be taken back under any circumstances.
7. Material will be dispatched within 15 days after payment procedure.`;

const newRow = () => ({
  id: Date.now(),
  productId: "",
  hsn: "",
  unitPrice: 0,
  unit: "",
  qty: 1,
  total: 0,
});

export function useInvoice() {
  const { products } = useAppContext();
  const { user } = useAuth();

  const [client, setClient] = useState(null);
  const [rows, setRows] = useState([newRow()]);
  const [pricingSummary, setPricingSummary] = useState("");
  const [terms, setTerms] = useState(DEFAULT_TERMS);
  const [note, setNote] = useState("");
  const [gstType, setGstType] = useState("igst"); // "igst" | "cgst_sgst"
  const [gstRate, setGstRate] = useState(18);

  // Creator details pre-filled from logged in user
  const [creatorName, setCreatorName] = useState(user?.name || "");
  const [creatorEmail, setCreatorEmail] = useState(user?.email || "");
  const [creatorPhone, setCreatorPhone] = useState("");
  const [creatorDesignation, setCreatorDesignation] = useState("");
  const [transporterName, setTransporterName] = useState("");
  const [transportShippingBranch, setTransportShippingBranch] = useState("");
  const [piValidity, setPiValidity] = useState("");

  const addRow = () => setRows((prev) => [...prev, newRow()]);
  const removeRow = (id) => setRows((prev) => prev.filter((r) => r.id !== id));

  const loadRows = (rowsData) => {
    if (!rowsData || rowsData.length === 0) {
      setRows([newRow()]);
      return;
    }
    setRows(rowsData.map(row => ({
      id: row.id || Date.now() + Math.random(),
      productId: row.productId || "",
      hsn: row.hsn || "",
      unitPrice: row.unitPrice || 0,
      unit: row.unit || "",
      qty: row.qty || 0,
      qtsc:row.qtsc || 0,
      total: (row.unitPrice || 0) * (row.qty || 0),
    })));
  };

  const updateRow = useCallback(
    (id, field, value) => {
      setRows((prev) =>
        prev.map((row) => {
          if (row.id !== id) return row;
          const updated = { ...row, [field]: value };
          if (field === "productId") {
            const product = products.find((p) => p.id === value);
            if (product) {
              updated.hsn = product.hsn || "";
              updated.unitPrice = product.price || 0;
              updated.unit = product.unit || "";
              if (!updated.qty || updated.qty < 1) {
                updated.qty = 1;
              }
            }
          } else if (field === "qty") {
            updated.qty = value === "" ? "" : Math.max(0, Number(value) || 0);
          }
          const numericQty = Number(updated.qty) || 0;
          updated.total = (updated.unitPrice || 0) * numericQty;
          return updated;
        })
      );
    },
    [products]
  );

  const subtotal = rows.reduce((sum, r) => sum + (r.total || 0), 0);
  const gstAmount = (subtotal * gstRate) / 100;
  const cgst = gstType === "cgst_sgst" ? gstAmount / 2 : 0;
  const sgst = gstType === "cgst_sgst" ? gstAmount / 2 : 0;
  const igst = gstType === "igst" ? gstAmount : 0;
  const grandTotal = subtotal + gstAmount;

  return {
    client, setClient,
    rows, addRow, removeRow, updateRow, loadRows,
    pricingSummary, setPricingSummary,
    terms, setTerms,
    note, setNote,
    gstType, setGstType,
    gstRate, setGstRate,
    subtotal, cgst, sgst, igst, gstAmount, grandTotal,
    creatorName, setCreatorName,
    creatorEmail, setCreatorEmail,
    creatorPhone, setCreatorPhone,
    creatorDesignation, setCreatorDesignation,
    transporterName, setTransporterName,
    transportShippingBranch, setTransportShippingBranch,
    piValidity, setPiValidity,
  };
}