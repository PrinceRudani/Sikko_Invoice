import jsPDF from "jspdf";
import { numberToWords } from "./invoiceHelpers";

const assetCache = new Map();

function loadImage(src) {
  if (assetCache.has(src)) {
    return assetCache.get(src);
  }

  const imagePromise = new Promise((resolve) => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve(null);
  });

  assetCache.set(src, imagePromise);
  return imagePromise;
}

async function makeWatermark(src, opacity = 0.20) {
  const cacheKey = `${src}:${opacity}`;
  if (assetCache.has(cacheKey)) {
    return assetCache.get(cacheKey);
  }

  const watermarkPromise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c1 = document.createElement("canvas");
      c1.width = img.width;
      c1.height = img.height;
      const ctx1 = c1.getContext("2d");
      ctx1.drawImage(img, 0, 0);
      const imageData = ctx1.getImageData(0, 0, c1.width, c1.height);
      const d = imageData.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] < 40 && d[i + 1] < 40 && d[i + 2] < 40) {
          d[i + 3] = 0;
        }
      }
      ctx1.putImageData(imageData, 0, 0);

      const c2 = document.createElement("canvas");
      c2.width = img.width;
      c2.height = img.height;
      const ctx2 = c2.getContext("2d");
      ctx2.globalAlpha = opacity;
      ctx2.drawImage(c1, 0, 0);

      resolve(c2.toDataURL("image/png"));
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });

  assetCache.set(cacheKey, watermarkPromise);
  return watermarkPromise;
}

export async function generatePDF({ invoice, company, date, billNo, preview = false }) {
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  const safeInvoice = invoice || {};
  const safeCompany = company || {};
  const rows = Array.isArray(safeInvoice.rows) ? safeInvoice.rows : [];
  const consigneePerson = safeInvoice.client?.contactPerson || safeInvoice.creatorName || "";

  const formatDate = (d) => {
    if (!d) return "";
    // Handle multiple date formats
    if (typeof d === "string") {
      // Format: YYYY-MM-DD
      if (d.includes("-")) {
        const parts = d.split("-");
        if (parts.length === 3) {
          const [yr, m, day] = parts;
          return `${day}.${m}.${yr}`;
        }
      }
      // Format: DD-MM-YYYY
      if (d.match(/^\d{2}-\d{2}-\d{4}$/)) {
        return d;
      }
      // Format: YYYY/MM/DD
      if (d.includes("/")) {
        const parts = d.split("/");
        if (parts.length === 3) {
          const [yr, m, day] = parts;
          return `${day}.${m}.${yr}`;
        }
      }
    }
    return d;
  };

  const [logoIcon, qrImg, watermarkData] = await Promise.all([
    loadImage("/sikko.png"),
    loadImage("/qr-code.png"),
    makeWatermark("/sikko.png", 0.15),
  ]);

  const drawCell = (x, yPos, w, h, txt, fill = null, font = {}, textColor = [0, 0, 0], align = "center") => {
    if (fill) {
      doc.setFillColor(...fill);
      doc.rect(x, yPos, w, h, "FD");
    } else {
      doc.rect(x, yPos, w, h, "S");
    }
    if (txt) {
      doc.setFont("helvetica", font.style || "normal");
      doc.setFontSize(font.size || 8);
      doc.setTextColor(...textColor);

      const lines = txt.split('\n');
      const fontSizeMm = (font.size || 8) * 0.352777;
      const totalHeight = lines.length * fontSizeMm * 1.2;
      let startY = yPos + (h - totalHeight) / 2 + fontSizeMm;

      lines.forEach(line => {
        let tx = x + w / 2;
        let txtAlign = "center";
        if (align === "left") { tx = x + 2; txtAlign = "left"; }
        if (align === "right") { tx = x + w - 2; txtAlign = "right"; }
        doc.text(line, tx, startY, { align: txtAlign });
        startY += fontSizeMm * 1.2;
      });
    }
  };

  const splitCellText = (text, width) => doc.splitTextToSize(String(text || ""), Math.max(width - 4, 1));

  doc.setDrawColor(60, 60, 60);
  doc.setLineWidth(0.2);

  const W = 210;
  const margin = 10;
  let y = margin;

  const drawWatermark = () => {
    if (watermarkData) {
      const wmSize = 140;
      const wmX = (W - wmSize) / 2;
      const wmY = (297 - wmSize) / 2 + 10;
      doc.addImage(watermarkData, "PNG", wmX, wmY, wmSize, wmSize);
    }
  };

  drawWatermark();

  // 1. Top Bar
  drawCell(10, y, 190, 6, "PROFORMA INVOICE", [225, 240, 230], { style: "bold", size: 10 });
  y += 6;

  // 2. Header
  doc.rect(10, y, 30, 38, "S");
  if (logoIcon) doc.addImage(logoIcon, "PNG", 12, y + 4.5, 26, 26);

  doc.rect(40, y, 110, 38, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(220, 38, 38);
  doc.text(safeCompany.name || "Sikko Industries", 95, y + 15, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(0, 0, 100);
  doc.text(`Reg. Office:`, 95, y + 24, { align: "center" });
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(6.2);
  const officeAddressLines = splitCellText(safeCompany.address || safeCompany.city || "", 104).slice(0, 3);
  doc.text(officeAddressLines, 95, y + 27, { align: "center" });

  const rtX = 150;
  const headerRowH = 7;

  // Improved Header Layout - PI Details (cleaner spacing)
  // Row 1: PI Number
  doc.rect(rtX, y, 22, headerRowH, "S");
  doc.rect(rtX + 22, y, 28, headerRowH, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(0, 0, 100);
  doc.text("PI Number:", rtX + 1.5, y + 4.3);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");
  doc.text(String(billNo || ""), rtX + 23.5, y + 4.3);

  // Row 2: PI Date
  doc.rect(rtX, y + headerRowH, 22, headerRowH, "S");
  doc.rect(rtX + 22, y + headerRowH, 28, headerRowH, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(0, 0, 100);
  doc.text("PI Date:", rtX + 1.5, y + headerRowH + 4.3);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");
  doc.text(formatDate(date) || "", rtX + 23.5, y + headerRowH + 4.3);

  // Row 3: PI Validity (IMPROVED - ensure date displays)
  doc.rect(rtX, y + headerRowH * 2, 22, headerRowH, "S");
  doc.rect(rtX + 22, y + headerRowH * 2, 28, headerRowH, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.3);
  doc.setTextColor(0, 0, 100);
  doc.text("PI Validity:", rtX + 1.5, y + headerRowH * 2 + 4.3);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  const piValidityDate = safeInvoice.piValidity ? formatDate(safeInvoice.piValidity) : "—";
  doc.text(piValidityDate, rtX + 23.5, y + headerRowH * 2 + 4.3);

  // Row 4: GST Number
  doc.rect(rtX, y + headerRowH * 3, 22, headerRowH, "S");
  doc.rect(rtX + 22, y + headerRowH * 3, 28, headerRowH, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.3);
  doc.setTextColor(0, 0, 100);
  doc.text("GSTIN:", rtX + 1.5, y + headerRowH * 3 + 4.3);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(5.8);
  doc.text(safeCompany.gstNo ? safeCompany.gstNo.substring(0, 12) : "—", rtX + 23.5, y + headerRowH * 3 + 4.3);

  // Row 5: Concerned Person
  doc.rect(rtX, y + headerRowH * 4, 22, headerRowH, "S");
  doc.rect(rtX + 22, y + headerRowH * 4, 28, headerRowH, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.2);
  doc.setTextColor(0, 0, 100);
  doc.text("Person:", rtX + 1.5, y + headerRowH * 4 + 4.3);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6);
  doc.text((safeInvoice.creatorName || "—").substring(0, 18), rtX + 23.5, y + headerRowH * 4 + 4.3);

  // Row 6: Contact
  doc.rect(rtX, y + headerRowH * 5, 22, headerRowH, "S");
  doc.rect(rtX + 22, y + headerRowH * 5, 28, headerRowH, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(0, 0, 100);
  doc.text("Contact:", rtX + 1.5, y + headerRowH * 5 + 4.3);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");
  doc.text((safeCompany.contactNo || "—").substring(0, 14), rtX + 23.5, y + headerRowH * 5 + 4.3);

  y += 42;

  // 3. Bill To & Bank Header
  drawCell(10, y, 100, 5, "Bill To & Ship To Address", [225, 240, 230], { style: "bold", size: 8 }, [0, 0, 100]);
  drawCell(110, y, 90, 5, "Bank Details", [225, 240, 230], { style: "bold", size: 8 }, [0, 0, 100]);
  y += 5;

  // 4. Address & Bank - IMPROVED LAYOUT
  const addrH = 48;
  doc.rect(10, y, 100, addrH, "S");

  // Cleaner address layout with better spacing
  const addrRowH = 6.8;
  doc.line(10, y + addrRowH, 110, y + addrRowH);
  doc.line(10, y + addrRowH * 2, 110, y + addrRowH * 2);
  doc.line(10, y + addrRowH * 3, 110, y + addrRowH * 3);
  doc.line(10, y + addrRowH * 4, 110, y + addrRowH * 4);
  doc.line(10, y + addrRowH * 5, 110, y + addrRowH * 5);
  doc.line(10, y + addrRowH * 6, 110, y + addrRowH * 6);
  doc.line(55, y + addrRowH * 3, 55, y + addrRowH * 4); // Vertical divider

  const addrTxt = safeInvoice.client?.address || "";
  const addressLines = splitCellText(addrTxt, 75).slice(0, 2);
  const deliveryLines = splitCellText(addrTxt, 72).slice(0, 2);
  doc.setFontSize(6.8);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.text("Consignee: " + (safeInvoice.client?.name || ""), 12, y + 4.1);

  doc.text("Address:", 12, y + addrRowH + 3.8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(5.8);
  doc.text(addressLines, 25, y + addrRowH + 3.1);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.8);
  doc.text("GST No: " + (safeInvoice.client?.gst || ""), 12, y + addrRowH * 2 + 4.1);

  doc.text("Consignee Person: " + consigneePerson, 12, y + addrRowH * 3 + 4.1);
  doc.text("Transporter: " + (safeInvoice.transporterName || ""), 57, y + addrRowH * 3 + 4.1);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.2);
  doc.text("Transport Shipping Branch: " + (safeInvoice.transportShippingBranch || ""), 82.5, y + addrRowH * 4 + 4.1, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.8);
  doc.text("Contact: " + (safeInvoice.client?.phone || ""), 12, y + addrRowH * 5 + 4.1);

  doc.text("Delivery:", 12, y + addrRowH * 6 + 3.8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(5.8);
  doc.text(deliveryLines, 28, y + addrRowH * 6 + 3.1);

  // Bank Details Section - IMPROVED
  doc.rect(110, y, 90, addrH, "S");
  doc.line(175, y, 175, y + addrH);

  doc.setFontSize(7.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(0, 0, 0);
  doc.text("A/C Details", 142.5, y + 3.5, { align: "center" });

  doc.setFontSize(6.2);
  const bankLines = [
    { label: "Bank:", value: company.bankName || "—" },
    { label: "A/C Name:", value: company.bankAccountName || "—" },
    { label: "A/C No.:", value: company.bankAccountNo || "—" },
    { label: "IFSC:", value: company.bankIfsc || "—" },
    { label: "Branch:", value: company.bankBranch || "—" },
  ];

  let bankY = y + 9;
  bankLines.forEach(({ label, value }) => {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 100);
    doc.text(label, 112, bankY);
    doc.setTextColor(220, 38, 38);
    doc.setFont("helvetica", "normal");
    doc.text(String(value).substring(0, 20), 130, bankY);
    bankY += 5.2;
  });

  doc.setFontSize(4.5);
  doc.setTextColor(0, 0, 0);
  doc.text("Scan QR Code for UPI\nTransaction", 187.5, y + 3, { align: "center" });
  if (qrImg) doc.addImage(qrImg, "PNG", 177, y + 9, 21, 21);
  y += addrH;

  // 5. Table Header
  const colW = [8, 40, 14, 12, 12, 14, 15, 15, 10, 10, 10, 14, 16];
  const colX = []; let currentX = 10; colW.forEach(w => { colX.push(currentX); currentX += w; });
  const headers = ["Sl.\nNo.", "Product Name", "HSN\nCode", "Packing\nSize", "Qt. SC", "Quantity in\nUnit", "Price Per\nUnit", "Taxable\nValue", "CGST\n%", "SGST\n%", "IGST\n%", "GST Amt.", "Total amt. with\nGST"];

  const drawHeaders = () => {
    headers.forEach((h, i) => { drawCell(colX[i], y, colW[i], 10, h, null, { style: "bold", size: 6.5 }); });
    y += 10;
  };
  drawHeaders();

  // 6. Rows
  let totalTaxable = 0; let totalGst = 0;


  const pageHeight = doc.internal.pageSize.getHeight(); // 297 for A4
  const footerReserve = 10; // Space required for footer
  const maxRowY = pageHeight - footerReserve;
  rows.forEach((row, idx) => {
    const pName = row.productName || ""; const pCat = row.category || "";
    const productLines = splitCellText(pName, colW[1]);
    const categoryLines = pCat ? splitCellText(pCat, colW[1]) : [];
    const rowTextLineCount = Math.max(productLines.length + categoryLines.length, 1);
    const rowH = Math.max(10, (rowTextLineCount * 3.1) + 2.2);
    if (y + rowH > maxRowY) {
      doc.addPage();
      drawWatermark();
      y = margin;
      drawHeaders();
    }
    const qtsc = Number(row.qtsc) || 0;
    const qty = Number(row.qty) || 0; const price = Number(row.unitPrice) || 0;
    const taxable = qty * price; totalTaxable += taxable;
    let cgstPct = "", sgstPct = "", igstPct = "";
    if (safeInvoice.gstType === "cgst_sgst") {
      cgstPct = (safeInvoice.gstRate / 2).toFixed(2) + "%"; sgstPct = (safeInvoice.gstRate / 2).toFixed(2) + "%";
    } else { igstPct = safeInvoice.gstRate.toFixed(2) + "%"; }
    const gstAmt = (taxable * safeInvoice.gstRate) / 100; totalGst += gstAmt;
    const totalRowAmt = taxable + gstAmt;

    for (let i = 0; i < colW.length; i++) doc.rect(colX[i], y, colW[i], rowH, "S");
    doc.setFont("helvetica", "bold"); doc.setFontSize(7); doc.setTextColor(0, 0, 0);
    const centeredY = y + (rowH / 2) + 1.1;
    doc.text(String(idx + 1), colX[0] + colW[0] / 2, centeredY, { align: "center" });

    const textLineHeight = 2.8;
    const productBlockHeight = productLines.length * textLineHeight;
    const categoryBlockHeight = categoryLines.length * textLineHeight;
    let textY = y + (rowH - (productBlockHeight + categoryBlockHeight)) / 2 + 2.0;
    productLines.forEach((line) => {
      doc.text(line, colX[1] + colW[1] / 2, textY, { align: "center" });
      textY += textLineHeight;
    });
    if (categoryLines.length) {
      doc.setFontSize(5.5); doc.setTextColor(220, 38, 38);
      categoryLines.forEach((line) => {
        doc.text(line, colX[1] + colW[1] / 2, textY, { align: "center" });
        textY += textLineHeight;
      });
    }
    doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(0, 0, 0);
    doc.text(row.hsn || "", colX[2] + colW[2] / 2, centeredY, { align: "center" });
    doc.text(row.unit || "", colX[3] + colW[3] / 2, centeredY, { align: "center" });
    doc.text(String(qtsc), colX[4] + colW[4] / 2, centeredY, { align: "center" });
    doc.text(String(qty), colX[5] + colW[5] / 2, centeredY, { align: "center" });
    doc.text(price.toFixed(2), colX[6] + colW[6] / 2, centeredY, { align: "center" });
    doc.text(taxable.toFixed(2), colX[7] + colW[7] / 2, centeredY, { align: "center" });
    doc.text(cgstPct, colX[8] + colW[8] / 2, centeredY, { align: "center" });
    doc.text(sgstPct, colX[9] + colW[9] / 2, centeredY, { align: "center" });
    doc.text(igstPct, colX[10] + colW[10] / 2, centeredY, { align: "center" });
    doc.text(gstAmt.toFixed(2), colX[11] + colW[11] / 2, centeredY, { align: "center" });
    doc.text(totalRowAmt.toFixed(2), colX[12] + colW[12] / 2, centeredY, { align: "center" });
    y += rowH;
  });

  // 7. Total Row
  doc.rect(10, y, 115, 6, "S");
  drawCell(125, y, 15, 6, totalTaxable.toFixed(2), null, { style: "bold", size: 7 });
  doc.rect(140, y, 30, 6, "S");
  drawCell(170, y, 14, 6, totalGst.toFixed(2), null, { style: "bold", size: 7 });
  doc.rect(184, y, 16, 6, "S");
  doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.text("Total", 67.5, y + 4.5, { align: "center" });
  y += 6;

  if (y > pageHeight - footerReserve) {
    doc.addPage();
    drawWatermark();
    y = margin;
  }

  // 8. Footer
  const footerY = y; const rawTotal = totalTaxable + totalGst;
  const finalTotal = Math.round(rawTotal); const roundOff = finalTotal - rawTotal;

  doc.rect(10, y, 15, 8, "S"); doc.setFont("helvetica", "normal"); doc.setFontSize(6);
  doc.text("Amt. in\nWord", 17.5, y + 3.5, { align: "center" });
  doc.rect(25, y, 115, 8, "S"); doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(220, 38, 38);
  doc.text(numberToWords(finalTotal).toUpperCase(), 82.5, y + 5, { align: "center" });
  drawCell(140, y, 30, 8, "Total Amt.", null, { style: "bold", size: 8 });
  drawCell(170, y, 30, 8, rawTotal.toFixed(2), null, { style: "bold", size: 9 });
  y += 8;

  drawCell(140, y, 30, 6, "Freight Charges", null, { style: "bold", size: 7 }, [0, 0, 100], "left");
  drawCell(170, y, 30, 6, "0.00", null, { style: "bold", size: 8 });
  y += 6;
  drawCell(140, y, 30, 6, "Round Off.", null, { style: "bold", size: 7 }, [0, 0, 100], "left");
  drawCell(170, y, 30, 6, roundOff.toFixed(2), null, { style: "bold", size: 8 });
  y += 6;
  drawCell(140, y, 30, 6, "Previous Cr. Amt. (If Any)", null, { style: "bold", size: 7 }, [0, 0, 100], "left");
  drawCell(170, y, 30, 6, "", null, { style: "bold", size: 8 });
  y += 6;
  drawCell(140, y, 30, 8, "Final Amt.", [250, 235, 235], { style: "bold", size: 10 });
  drawCell(170, y, 30, 8, finalTotal.toFixed(2), [250, 235, 235], { style: "bold", size: 11 }, [220, 38, 38]);
  y += 8;

  doc.rect(140, y, 60, 22, "S"); doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(0, 0, 0);
  doc.text("For " + (safeCompany.name || "Sikko Industries"), 170, y + 4, { align: "center" });
  doc.setFontSize(6.5);
  doc.text(safeInvoice.creatorDesignation || "Trade Executive", 170, y + 16.3, { align: "center" });
  doc.text("(" + (safeInvoice.creatorName || "") + ")", 170, y + 20, { align: "center" });
  y += 22;

  doc.setFillColor(225, 240, 230); doc.rect(140, y, 60, 16, "FD");
  doc.setFont("helvetica", "normal"); doc.setFontSize(6); doc.setTextColor(0, 0, 0);
  doc.text("Proforma Confirmed & Accepted by Consignee", 170, y + 4, { align: "center" });
  doc.text("(Sign & Stamp)", 170, y + 8, { align: "center" });
  doc.setFont("helvetica", "bold"); doc.setFontSize(6.5); doc.text(splitCellText(consigneePerson, 54), 170, y + 12.7, { align: "center" });
  y += 16;

  const termsH = y - (footerY + 8);
  doc.rect(10, footerY + 8, 130, termsH, "S");
  doc.setFont("helvetica", "bolditalic"); doc.setFontSize(7.5); doc.setTextColor(220, 38, 38);
  doc.text("TERMS & CONDITIONS:", 12, footerY + 13);
  doc.setDrawColor(220, 38, 38); doc.line(12, footerY + 14, 45, footerY + 14);
  doc.setFont("helvetica", "normal"); doc.setFontSize(6.4); doc.setTextColor(0, 0, 0);
  const termsLines = doc.splitTextToSize(safeInvoice.terms || "", 122);
  doc.text(termsLines, 12, footerY + 18);

  if (preview) {
    const blob = doc.output("blob");
    const previewUrl = URL.createObjectURL(blob);
    const previewWindow = window.open(previewUrl, "_blank", "noopener,noreferrer");
    if (!previewWindow) {
      URL.revokeObjectURL(previewUrl);
      throw new Error("PDF preview was blocked. Please allow popups for this site.");
    }
    setTimeout(() => URL.revokeObjectURL(previewUrl), 60000);
  } else { doc.save(`performa-invoice-${billNo}.pdf`); }
}
