import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { createRequire } from "module";
import { existsSync } from "fs";
import path from "path";
import process from "process";

const require = createRequire(import.meta.url);
const XLSX = require("xlsx");
const serviceAccount = require("./serviceAccountKey.json");

const DEFAULT_FILE = "BULK DEBTORS.xls.xlsx";
const BATCH_SIZE = 500;

const FIELD_ALIASES = {
  name: ["name", "customer name", "client name", "customer", "party name", "debtor name"],
  place: ["place", "city", "location"],
  contactPerson: ["contact person", "contact", "contact name", "person"],
  phone: ["phone", "mobile", "mobile number", "phone number", "contact number"],
  email: ["email", "email address", "e-mail"],
  employeeName: ["employee name", "employee", "staff", "salesperson", "sales person", "executive"],
  address: ["address", "billing address", "customer address"],
  pancard: ["pancard", "pan", "pan card", "pan number"],
  gst: ["gst", "gstin", "gst number", "gst no", "gst no."],
  type: ["type", "customer type"],
};

function normalizeHeader(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[._/-]+/g, " ")
    .replace(/\s+/g, " ");
}

function valueFromRow(row, aliases) {
  const normalizedRow = new Map(
    Object.entries(row).map(([key, value]) => [normalizeHeader(key), value]),
  );

  for (const alias of aliases) {
    const value = normalizedRow.get(normalizeHeader(alias));
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return String(value).trim();
    }
  }

  return "";
}

function parseArguments() {
  const argumentsList = process.argv.slice(2);
  const options = { file: DEFAULT_FILE, commit: false };

  for (let index = 0; index < argumentsList.length; index += 1) {
    const argument = argumentsList[index];
    if (argument === "--commit") {
      options.commit = true;
    } else if (argument === "--file") {
      options.file = argumentsList[++index];
    } else if (argument === "--admin-id") {
      options.adminId = argumentsList[++index];
    } else if (argument === "--team-id") {
      options.teamId = argumentsList[++index];
    } else if (argument === "--help") {
      console.log("Usage: node importCustomersFromExcel.mjs [options]");
      console.log("  --commit                 Write customers to Firestore");
      console.log("  --file <path>            Excel file (default: BULK DEBTORS.xls.xlsx)");
      console.log("  --admin-id <id>          admin_id stored on each customer");
      console.log("  --team-id <id>           team_id stored on each customer");
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${argument}`);
    }
  }

  return options;
}

function readCustomers(filePath) {
  const workbook = XLSX.readFile(filePath, { cellDates: false });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!firstSheet) {
    throw new Error("The workbook does not contain a worksheet.");
  }

  const matrix = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: "" });
  const headerIndex = matrix.findIndex((row) =>
    row.some((cell) => normalizeHeader(cell) === "client name"),
  );
  if (headerIndex < 0) {
    throw new Error("Could not find a CLIENT NAME column in the first worksheet.");
  }

  const headers = matrix[headerIndex];
  const rows = matrix.slice(headerIndex + 1).map((row) =>
    Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ""])),
  );
  const customers = rows.map((row, index) => {
    const customer = Object.fromEntries(
      Object.entries(FIELD_ALIASES).map(([field, aliases]) => [field, valueFromRow(row, aliases)]),
    );
    customer.type = customer.type || "customer";
    customer.sourceRow = headerIndex + index + 2;
    return customer;
  });

  const missingNames = customers.filter((customer) => !customer.name);
  if (missingNames.length > 0) {
    throw new Error(`Missing customer name in Excel row(s): ${missingNames.map((customer) => customer.sourceRow).join(", ")}`);
  }

  return customers;
}

async function importCustomers() {
  const options = parseArguments();
  const filePath = path.resolve(options.file);
  if (!existsSync(filePath)) {
    throw new Error(`Excel file not found: ${filePath}`);
  }

  const customers = readCustomers(filePath);
  const duplicateNames = customers
    .map((customer) => customer.name.toLowerCase())
    .filter((name, index, names) => names.indexOf(name) !== index);
  const uniqueDuplicateNames = [...new Set(duplicateNames)];

  console.log(`Found ${customers.length} customer row(s) in ${filePath}`);
  if (uniqueDuplicateNames.length > 0) {
    console.warn(`Duplicate names in workbook: ${uniqueDuplicateNames.join(", ")}`);
  }

  if (!options.commit) {
    console.log("Dry run only. Add --commit to write these customers to Firestore.");
    console.table(customers.slice(0, 10).map(({ sourceRow, ...customer }) => customer));
    return;
  }

  initializeApp({ credential: cert(serviceAccount) });
  const db = getFirestore();
  const collectionRef = db.collection("customers");
  let uploaded = 0;

  for (let index = 0; index < customers.length; index += BATCH_SIZE) {
    const batch = db.batch();
    const chunk = customers.slice(index, index + BATCH_SIZE);

    chunk.forEach(({ sourceRow, ...customer }) => {
      const document = {
        ...customer,
        createdAt: new Date().toISOString(),
      };
      if (options.adminId) document.admin_id = options.adminId;
      if (options.teamId) document.team_id = options.teamId;
      batch.set(collectionRef.doc(), document);
    });

    await batch.commit();
    uploaded += chunk.length;
    console.log(`Uploaded ${uploaded}/${customers.length} customers`);
  }

  console.log(`Successfully uploaded ${customers.length} customers.`);
}

importCustomers().catch((error) => {
  console.error("Customer import failed:", error.message);
  process.exitCode = 1;
});