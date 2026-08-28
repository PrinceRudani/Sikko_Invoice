import jsPDF from "jspdf";
import { COMPANY_DETAILS as COMPANY } from "../data/mockData";

// ─── Image loader with cache ──────────────────────────────────────────────────
const assetCache = new Map();
function loadImage(src) {
  if (assetCache.has(src)) return assetCache.get(src);
  const p = new Promise((resolve) => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      c.getContext("2d").drawImage(img, 0, 0);
      resolve(c.toDataURL("image/png"));
    };
    img.onerror = () => resolve(null);
  });
  assetCache.set(src, p);
  return p;
}

// ─── Rs. formatter ───────────────────────────────────────────────────────────
function inr(val) {
  const n = Number(val) || 0;
  if (!n) return "0";
  return n.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// ─── Date formatter ───────────────────────────────────────────────────────────
function fmtDate(d) {
  if (!d) return "";
  if (typeof d === "string" && d.includes("-")) {
    const p = d.split("-");
    if (p.length === 3) return `${p[2]}/${p[1]}/${p[0]}`;
  }
  return String(d);
}

// ═════════════════════════════════════════════════════════════════════════════
export async function generatePOPDF({ po, vendor, company = COMPANY }) {
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  const safePO = po || {};
  const safeV = vendor || {};
  const safeC = company || {};
  const rows = Array.isArray(safePO.rows) ? safePO.rows : [];

  const [logo] = await Promise.all([loadImage("/sikko.png")]);

  /* ── Page geometry ─────────────────────────────────────────────────────── */
  const PAGE_WIDTH = 210;
  const PAGE_HEIGHT = 297;
  const BORDER_MARGIN = 7;
  const L = 10;                     // Left content margin
  const R = 200;                    // Right content margin
  const CW = R - L;                 // Content width (190mm)
  const MID = L + CW / 2;

  const TOP_BORDER = BORDER_MARGIN;
  const BOTTOM_BORDER = PAGE_HEIGHT - BORDER_MARGIN;

  /* ── Colour palette ────────────────────────────────────────────────────── */
  const RED = [190, 0, 0];
  const BLUE = [0, 50, 200];
  const DARK_BLUE = [0, 32, 96];
  const BLACK = [0, 0, 0];
  const WHITE = [255, 255, 255];

  /* ── Mini helpers ──────────────────────────────────────────────────────── */
  const setTC = (c) => doc.setTextColor(...c);
  const setFC = (c) => doc.setFillColor(...c);
  const setDC = (c) => doc.setDrawColor(...c);
  const setLW = (w) => doc.setLineWidth(w);
  const fnt = (style, size) => { doc.setFont("helvetica", style); if (size) doc.setFontSize(size); };
  const t = (s, x, y, opt) => doc.text(String(s ?? ""), x, y, opt || {});
  const rct = (x, y, w, h, sty) => doc.rect(x, y, w, h, sty || "S");
  const ln = (x1, y1, x2, y2) => doc.line(x1, y1, x2, y2);
  const sp = (s, mw) => doc.splitTextToSize(String(s ?? ""), mw);

  // ══════════════════════════════════════════════════════════════════════════
  // DRAW OUTSIDE PAGE BORDER
  // ══════════════════════════════════════════════════════════════════════════
  setLW(0.5);
  setDC(BLACK);
  rct(BORDER_MARGIN, TOP_BORDER, PAGE_WIDTH - 2 * BORDER_MARGIN, PAGE_HEIGHT - 2 * BORDER_MARGIN);

  let y = TOP_BORDER + 3;

  /* ══════════════════════════════════════════════════════════════════════════
   * 1. HEADER SECTION
   * ══════════════════════════════════════════════════════════════════════════ */
  if (logo) {
    doc.addImage(logo, "PNG", L, y, 20, 20);
  }

  // Company Name
  fnt("bold", 18);
  setTC(RED);
  t("SIKKO INDUSTRIES LTD", MID, y + 4.5, { align: "center" });

  // Address lines in blue bold
  fnt("bold", 7.5);
  setTC(BLUE);
  t("Regd. Off: 508, Iscon Elegance, Near Jain Temple, Prahladnagar Cross Road, S.G.Highway, Vejalpur, Ahmedabad", MID, y + 8.5, { align: "center" });
  t("Tel: 079-66168950/51", MID, y + 11.5, { align: "center" });
  t("Email: purchase@sikkoindia.com, trade@sikkoindia.com Website: www.sikkoindia.net", MID, y + 14.5, { align: "center" });
  t("Mfg. Unit: 55-A&B, Ambica Estate, Sanand-Viramgam Highway, Village: Iyava, Taluka: Sanand, Dist: Ahmedabad", MID, y + 17.5, { align: "center" });
  t("Email Production: accountpesti@sikkoindia.com", MID, y + 20.5, { align: "center" });

  y += 24;

  // Solid black divider line
  setLW(0.5);
  setDC(BLACK);
  ln(L, y, R, y);

  y += 5;

  /* ══════════════════════════════════════════════════════════════════════════
   * 2. PO NUMBER, DATE & TITLE
   * ══════════════════════════════════════════════════════════════════════════ */
  fnt("bold", 8.5);
  setTC(BLACK);
  t(`P. O. No.: ${safePO.poNo || ""}`, L, y);
  y += 4;
  t(`Date: ${fmtDate(safePO.date)}`, L, y);

  // PURCHASE ORDER title centered in RED bold underlined
  fnt("bold", 11);
  setTC(RED);
  const poTitle = "PURCHASE ORDER";
  const titleWidth = doc.getTextWidth(poTitle);
  t(poTitle, MID, y - 2, { align: "center" });
  setLW(0.4);
  setDC(RED);
  ln(MID - (titleWidth / 2), y - 0.8, MID + (titleWidth / 2), y - 0.8);

  y += 5;

  /* ══════════════════════════════════════════════════════════════════════════
   * 3. VENDOR & BUYER BOXES
   * ══════════════════════════════════════════════════════════════════════════ */
  setLW(0.4);
  setDC(BLACK);

  const BOX_W = 90;
  const BOX_H = 38;
  const V_L = L;
  const B_L = L + BOX_W + 10; // 10mm gap

  const drawPartyBox = (x, headerText, party, isBuyer) => {
    // Outer Box Border
    rct(x, y, BOX_W, BOX_H);

    // Header
    fnt("bold", 8.5);
    setTC(DARK_BLUE);
    t(headerText, x + (BOX_W / 2), y + 4, { align: "center" });
    ln(x, y + 5.5, x + BOX_W, y + 5.5);

    // Name
    fnt("bold", 8);
    setTC(BLACK);
    t(party.name || "", x + 2, y + 9.5);

    // Address
    fnt("normal", 6.5);
    const addrLines = sp(party.address || "", BOX_W - 4);
    let ay = y + 13.5;
    addrLines.slice(0, 3).forEach((line) => {
      t(line, x + 2, ay);
      ay += 3.2;
    });

    // Contact Person
    ln(x, y + 25, x + BOX_W, y + 25);
    fnt("bold", 6.5);
    t(`Contact Person: ${party.contactPerson || ""}`, x + 2, y + 28.5);

    // Phone / C. No
    ln(x, y + 29.5, x + BOX_W, y + 29.5);
    t(`${isBuyer ? "Ph No" : "C. No"}: ${party.phone || ""}`, x + 2, y + 33);

    // GST No
    ln(x, y + 34, x + BOX_W, y + 34);
    t(`GST No: ${party.gst || ""}`, x + 2, y + 37);
  };

  // Vendor Box
  drawPartyBox(V_L, "VENDOR", {
    name: safeV.name || "",
    address: safeV.address || safeV.city || "",
    contactPerson: safeV.contactPerson || "",
    phone: safeV.phone || "",
    gst: safeV.gst || "",
  }, false);

  // Buyer Box
  drawPartyBox(B_L, "BUYER", {
    name: "SIKKO INDUSTRIES LTD.",
    address: safeC.registeredAddress || "55-A&B, Ambica Estate, Sanand-Viramgam Highway, Village: Iyava, Taluka: Sanand, Dist: Ahmedabad-382110",
    contactPerson: "Mr.Bharat Patel",
    phone: safeC.contactNo || "7069092551",
    gst: safeC.gstNo || "24AAGCS0629C1ZT",
  }, true);

  y += BOX_H + 5;

  /* ══════════════════════════════════════════════════════════════════════════
   * 4. PRODUCT TABLE
   * ══════════════════════════════════════════════════════════════════════════ */
  const COLS = [
    { x: L, w: 10, hdr: "Sr\nNo", align: "center" },
    { x: L + 10, w: 72, hdr: "Item Description", align: "left" },
    { x: L + 82, w: 20, hdr: "PCKG", align: "center" },
    { x: L + 102, w: 18, hdr: "Qt/SC", align: "center" }, // New Column
    { x: L + 120, w: 22, hdr: "Qty. in\nkg/Ltr", align: "right" },
    { x: L + 142, w: 22, hdr: "Rate/KG", align: "right" },
    { x: L + 164, w: 26, hdr: "Total\nAmount", align: "right" }
  ];

  const TH = 8;
  setLW(0.4);
  setDC(DARK_BLUE);

  // Table Header
  COLS.forEach((col) => {
    rct(col.x, y, col.w, TH);
    fnt("bold", 8);
    setTC(DARK_BLUE);
    const lines = col.hdr.split("\n");
    if (lines.length === 1) {
      t(lines[0], col.x + (col.w / 2), y + 5, { align: "center" });
    } else {
      t(lines[0], col.x + (col.w / 2), y + 3.5, { align: "center" });
      t(lines[1], col.x + (col.w / 2), y + 6.8, { align: "center" });
    }
  });

  y += TH;

  // 5 Rows in Total (fill empty rows if needed to maintain structure)
  const MIN_ROWS = 5;
  const tableRows = [...rows];
  while (tableRows.length < MIN_ROWS) {
    tableRows.push(null);
  }

  const TD_H = 6.5;
  setLW(0.3);

  tableRows.forEach((row, idx) => {
    COLS.forEach((col) => {
      rct(col.x, y, col.w, TD_H);
    });

    if (row || idx === 0) {
      fnt("bold", 7.5);
      setTC(BLACK);
      t(String(idx + 1), COLS[0].x + (COLS[0].w / 2), y + 4.8, { align: "center" });
    }

    if (row) {
      fnt("normal", 7.5);
      setTC(BLACK);

      // Product Name
      const nameLines = sp(row.productName || row.product || "", COLS[1].w - 4);
      t(nameLines[0] || "", COLS[1].x + 2, y + 4.8);

      // Package / HSN
      t(
        row.hsn || row.pckg || "3808",
        COLS[2].x + COLS[2].w / 2,
        y + 4.8,
        { align: "center" }
      );

      // Qt/SC
      const qtscVal = Number(row.qtsc) || 0;
      t(
        String(qtscVal),
        COLS[3].x + COLS[3].w - 2,
        y + 4.8,
        { align: "right" }
      );

      // Qty
      const qtyVal = Number(row.qty) || 0;
      t(
        String(qtyVal),
        COLS[4].x + COLS[4].w - 2,
        y + 4.8,
        { align: "right" }
      );

      // Rate
      const rateVal = Number(row.unitPrice) || 0;
      t(
        inr(rateVal),
        COLS[5].x + COLS[5].w - 2,
        y + 4.8,
        { align: "right" }
      );

      // Total
      const totalVal = qtyVal * rateVal;
      t(
        inr(totalVal),
        COLS[6].x + COLS[6].w - 2,
        y + 4.8,
        { align: "right" }
      );
    }

    y += TD_H;
  });

  // Summary Rows
  const SUM_LABEL_W = 50;
  const SUM_VAL_W = 28;
  const SUM_X = L + CW - SUM_LABEL_W - SUM_VAL_W; // Starts under Rate column
  const SH = 5.5;

  const drawSummaryRow = (label, value) => {
    rct(SUM_X, y, SUM_LABEL_W, SH);
    rct(SUM_X + SUM_LABEL_W, y, SUM_VAL_W, SH);

    fnt("bold", 8);
    setTC(RED);
    t(label, SUM_X + SUM_LABEL_W - 2, y + 4, { align: "right" });
    t(value, SUM_X + SUM_LABEL_W + SUM_VAL_W - 2, y + 4, { align: "right" });

    y += SH;
  };

  drawSummaryRow("Total", inr(safePO.subtotal || 0));
  drawSummaryRow(`GST@${safePO.gstRate || 18}%`, inr(safePO.gstAmount || 0));
  drawSummaryRow("GRAND TOTAL", inr(safePO.grandTotal || 0));

  y += 4;

  /* ══════════════════════════════════════════════════════════════════════════
   * 5. TERMS & CONDITIONS
   * ══════════════════════════════════════════════════════════════════════════ */
  fnt("bold", 9);
  setTC(DARK_BLUE);
  t("TERMS & CONDITIONS", L, y);
  const tcWidth = doc.getTextWidth("TERMS & CONDITIONS");
  ln(L, y + 1, L + tcWidth, y + 1);

  y += 3.5;

  const T_ROW_H = 5.2;
  const T_COL1_W = 45;
  const T_COL2_W = 85;
  const T_COL3_W = 60;

  const drawTermsRow = (label, col2Text, col3Text, col2Color = BLACK) => {
    setLW(0.3);
    setDC(BLACK);

    if (col3Text !== undefined) {
      // Row with 3 columns (e.g. Delivery)
      rct(L, y, T_COL1_W, T_ROW_H);
      rct(L + T_COL1_W, y, T_COL2_W, T_ROW_H);
      rct(L + T_COL1_W + T_COL2_W, y, T_COL3_W, T_ROW_H);

      fnt("bold", 7.5);
      setTC(col2Color);
      t(label, L + 2, y + 3.8);

      fnt("normal", 7);
      t(col2Text, L + T_COL1_W + 2, y + 3.8);

      fnt("bold", 7);
      setTC(RED);
      t(col3Text, L + T_COL1_W + T_COL2_W + 2, y + 3.8);
    } else {
      // Row with 2 columns
      rct(L, y, T_COL1_W, T_ROW_H);
      rct(L + T_COL1_W, y, T_COL2_W + T_COL3_W, T_ROW_H);

      fnt("bold", 7.5);
      setTC(BLACK);
      t(label, L + 2, y + 3.8);

      fnt("normal", 7);
      setTC(col2Color);

      // Handle custom inline colored text for "Test Report"
      if (label === "Test Report") {
        t("Must Required with all consignment along with ", L + T_COL1_W + 2, y + 3.8);
        fnt("bold", 7);
        setTC(RED);
        t("working standard.", L + T_COL1_W + 68, y + 3.8);
      } else {
        t(col2Text, L + T_COL1_W + 2, y + 3.8);
      }
    }

    y += T_ROW_H;
  };

  drawTermsRow("Delivery", "Any Reliable Transport upto Sarkhej On Transporter's Godown", "Contact Person: Mr. Dilip Ph. 9099068372", RED);
  drawTermsRow("Transport", "Any Reliable Transport upto Sarkhej On Transporter's Godown", undefined, BLACK);
  drawTermsRow("Payment", `On ${safePO.paymentTerms || 90} Days Credit`, undefined, BLACK);
  drawTermsRow("Test Report", "Must Required with all consignment along with working standard.", undefined, BLACK);
  drawTermsRow("Material", "Should not be older than 3 month", undefined, RED);
  drawTermsRow("Method of Product Approval", "At our end", undefined, BLACK);

  y += 3;

  /* ══════════════════════════════════════════════════════════════════════════
   * 6. BULLETED NOTES
   * ══════════════════════════════════════════════════════════════════════════ */
  const NOTES = [
    "Please note that all the supplies must be accompanied with delivery challan, invoice and analysis report with clear demarcation of our P. O. and copy of the PO.",
    "We reserve the right to reject the material not conforming to the specification as mentioned in this purchase order OR with the specification discussed orally of as per the technical grade.",
    "Short / Excess Qty shall be accepted by us on prior consent taken by us.",
    "Any dispute arising out of our order shall be subject to jurisdiction of competent court within the district of our works / registered office.",
    "Any leakage OR shortage during transportation, whatever will be born by the supplier.",
    "Every dispatched material should not have manufacturing date later than 2 months."
  ];

  fnt("normal", 6.8);
  setTC(BLACK);

  NOTES.forEach((note) => {
    t("→", L, y);
    const wrapped = sp(note, CW - 6);
    wrapped.forEach((line, li) => {
      t(line, L + 4, y + (li * 3));
    });
    y += Math.max(3.5, wrapped.length * 3 + 0.8);
  });

  y += 2;

  /* ══════════════════════════════════════════════════════════════════════════
   * 7. SIGNATURE BOXES
   * ══════════════════════════════════════════════════════════════════════════ */
  setLW(0.4);
  setDC(BLACK);
  const SIG_W = 75;
  const SIG_H = 12;
  const S_L1 = 20;
  const S_L2 = 115;

  const drawSigBox = (x, name, role) => {
    rct(x, y, SIG_W, SIG_H);
    ln(x, y + 8, x + SIG_W, y + 8);

    fnt("bold", 8.5);
    setTC(BLACK);
    t(name, x + (SIG_W / 2), y + 5.5, { align: "center" });

    fnt("bold", 7);
    setTC(RED);
    t(role, x + (SIG_W / 2), y + 11.2, { align: "center" });
  };

  drawSigBox(S_L1, "Mr.Bharat Patel", "Prepared By:");
  drawSigBox(S_L2, "Mr. J.M. Kumbhani", "Reviewed and Approved By:");

  y += SIG_H + 4;

  /* ══════════════════════════════════════════════════════════════════════════
   * 8. BOTTOM FOOTER
   * ══════════════════════════════════════════════════════════════════════════ */
  setLW(0.3);
  setDC(BLACK);
  ln(L, y, R, y);

  y += 4;

  fnt("bold", 7.5);
  setTC(BLACK);
  t("All correspondence should be done to our office address :", L, y);

  y += 4;

  fnt("bold", 8.5);
  setTC(RED);
  t("Sikko Industries Ltd", L, y);

  y += 4.2;

  fnt("bold", 8);
  setTC(BLUE);
  t("508,Iscon Elegance, Near Jain Temple, Prahladnagar Cross Road, S.G.Highway,", L, y);
  y += 4;
  t("Vejalpur, Ahmedabad - 380058", L, y);
  y += 4;
  t("Phone No. +91-79-66168950 /66168951 /27445950 /27445951", L, y);

  return doc;
}