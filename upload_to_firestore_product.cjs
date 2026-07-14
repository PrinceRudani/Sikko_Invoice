// ============================================================
// Firebase Firestore Bulk Upload Script
// Run this in your project: node upload_to_firestore.js
// Prerequisites: npm install firebase-admin
// ============================================================

const admin = require("firebase-admin");

// 🔴 Replace with your Firebase service account key path
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

const products = [
  {
    "name": "2-4-D AMINE SALT 58% SL",
    "hsn": "38089320",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ABAMECTIN TECHNICAL",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ACEPHATE- TECH",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ACEPHATE-75% S.P",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ACETAMIPRIDE 20% SP (BULK)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ALPHA CYPERMETHRIN- TECH",
    "hsn": "38086900",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "AMINO ACID 80%",
    "hsn": "38089340",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "AMMONIUM SALT OF GLYPHOSATE-71%- SG",
    "hsn": "38089390",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ANTI ITECHING POWDER- 15GM",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ATRAZINE 50% WP",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ATRAZINE-TECH",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "AZOXYSTROBIN 11% + TEBUCONAZOLE 18.3% SC LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "AZOXYSTROBIN 18.2% + DIFENCONAZOLE 11.4% SC",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "AZOXYSTROBIN 23% SC",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "AZOXYSTROBIN 4.8% + CHLOROTHALONIL 40% SC BULK",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "AZOXYSTROBIN TECH",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "BIFENTHRIN-TECH",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "BUPROFENZIN 25% SC",
    "hsn": "380891",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "BUPROFEZIN 15% + ACEPHATE 35% WP",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "BUPROFEZIN-TECH",
    "hsn": "380891",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CARBENDAZIM 12% +MANCOZEB 63% WP BULK",
    "hsn": "38089210",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CARBENDAZIM 50% WP.",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CARBENDAZIM TECH",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CARBENDAZIM12% +MANCOZEB 63% -500 GM",
    "hsn": "380891",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CARTAP HYDROCHLORIDE 50% SP",
    "hsn": "38089999",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CARTAP HYDROCHLORIDE TECH -25KG",
    "hsn": "38089999",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CHINA CLAY",
    "hsn": "25070010",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CHLORANTRANILIPROLE TECH",
    "hsn": "380891",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CHLORANTRANILIPROLE-9.3%+ LAMBDACYHALOTHRIN-4.06% ZC",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CHLOROPYRIPHOS 20% EC LOOSE",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CHLOROPYRIPHOS 50% + CYPERMETHRIN 5% EC",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CHLOROTHALONIL 75% WP",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CHLOROTHALONIL TECH",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CHLORPYRIFOS  TECH.",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "CLODINAFOP PROPARGYL 15% WP",
    "hsn": "38089390",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "COPPER OXYCLORIDE 50% WP.",
    "hsn": "38089250",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "DELTAMETHRIN TECHNICAL",
    "hsn": "38086900",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "DIAFENTHIURON 47.8% SC",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "DIAFENTHIURON 50% WP",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "DIFENCONAZOLE - 25% EC BULK",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "DIFENCONAZOLE TECH",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "DINOTEFURAN TECH.",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "EMAMECTIN 5% SG-500GM",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "EMAMECTIN BENZOATE 1.9 % EC",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "EMAMECTIN BENZOATE 5% SG",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "EMAMECTIN BENZOATE-TECH",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ETHEPHONE-39% SL",
    "hsn": "38089340",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ETHION 40% + CYPERMETHRIN 5% EC BULK",
    "hsn": "380891",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "FENOBUCARB TECH",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "FENOXAPROP P ETHYL TECH",
    "hsn": "38089390",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "FG POTASH DERIVED FROM RHODOPHYTES -5%",
    "hsn": "31010099",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "FIPRONIL 3.5% + EMAMECTIN 1.5% SC",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "FIPRONIL 40%+IMIDACLOPRIDE 40%-WG",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "FIPRONIL 5% SC",
    "hsn": "38089141",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "FIPRONIL TECH",
    "hsn": "38089141",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "GIBBEERELIC ACID 40% WSG",
    "hsn": "38089330",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "GIBBERELIC ACID 0.001% SL BULK",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "GIBBERRELIC ACID TECH",
    "hsn": "38089330",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "GLUFOSINATE AMMONIUM 13.5% SL",
    "hsn": "380893",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "GLYPHOSATE-TECH",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "HERBAL EXTRACT POWDER",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "HEXACONAZOLE 5% SC",
    "hsn": "380892",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "HEXACONAZOLE 75% WG",
    "hsn": "380892",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "HEXACONAZOLE-TECH",
    "hsn": "380892",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "IMAZETHAPYR TECH",
    "hsn": "34029099",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "IMIDACHLOPRIDE TECH",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "IMIDACLOPRIDE 30.5% SC",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "IMIDACLOPRIDE 70% WG",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "IMIDACLORIDE 17.8% SL LOOSE",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "INDOXACARB TECHNICAL",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "LACTOSE",
    "hsn": "17021990",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "LAMBDA CYHALOTHRIN-4.90% CS",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "LAMBDA CYHALOTHRIN-TECH",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "MANCOZEB TECHNICAL",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "METALAXYL 35% WS",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "METALAXYL 8% + MANCOZEB 64% WP",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "METALAXYL TECH",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "METSULFURON METHYL 20% WP",
    "hsn": "38089390",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "MIX  SOLVENT",
    "hsn": "38140010",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "NEEM OIL",
    "hsn": "15159020",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "NP 9.5 TECH",
    "hsn": "34021300",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ORGANIC EXTRACT POWDER-",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ORGANIC NUTRIENT POWDER",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "OXYFLUORFEN 23.5% EC",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PACLOBUTRAZOL 23% SC",
    "hsn": "38089340",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PACLOBUTRAZOL 40% SC",
    "hsn": "38089340",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PACLOBUTRAZOL TECH",
    "hsn": "38089340",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PARAQUAT DICHILORIDE-TECH",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PARAQUET DICLORIDE 24% SL(BULK)",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PENDIMETHALIN 30% E.C",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PENDIMETHALINE TECHNICAL",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PHENTHOATE 50% EC BULK",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PHENTHOATE TECH",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PICOXYSTROBIN 22.52% SC",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PICOXYSTROBIN TECH",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PRETILACHLOR 50% EC",
    "hsn": "380893",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PRETILACHLOR-TECH",
    "hsn": "380893",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PROFENOFOS TECHNICAL",
    "hsn": "380891",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PROFENOPHOS 40%+CYPER 4%EC",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PROPARGITE 57% EC",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PROPARGITE-TECH",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PROPICONAZOLE 13.9%+DIFENCONAZOLE-13.9% EC",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PROPICONAZOLE TECH -250 KG",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PROPINEB 70% WP",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PYMETROZINE 50% WG",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PYMETROZINE -TECH",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PYRIPROXYFEN TECH",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "QUINALPHOS TECH",
    "hsn": "38089132",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ROASTED BENTONITE GRANUALES",
    "hsn": "25081090",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SULPHUR 90% WDG",
    "hsn": "31029090",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SULPHUR TECH",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SUPER POTTASIUM HUMATE SHINY FLAKES",
    "hsn": "380893",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "TEBUCONAZOLE 10% + SULPHUR 65% WG",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "TEBUCONAZOLE 25.9% EC",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "TEBUCONAZOLE TECH",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "THIAMETHOXAM TECH",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "THIAMETHOXAM-12.6%+LAMBDACYHALOTHRIN-9.5% ZC",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "THIAMETHOXAM-25% WG - 500 GM",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "THIOMETHOXAM 75% WDG BULK",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "THIOMETHOXAM-25% WG BULK",
    "hsn": "38089199",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "THIOPHANATE METHYL-TECH",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "THIOPHENATE METHYL 70% WP",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "TOLFENPYRAD 15% EC",
    "hsn": "38081011",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "TOLFENPYRAD TECH",
    "hsn": "38081011",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "TRICYCLAZOLE TECHNICAL",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "TRIFLOXYSTROBIN TECH",
    "hsn": "38089290",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "VALIDAMYCIN 3% L BULK",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "VALIDAMYCIN TECHNICAL",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "XANTHAN GUM",
    "hsn": "39139090",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "AMINO ACID (L-CYSTENE)",
    "hsn": "38089340",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "AMINO ACID 50%",
    "hsn": "38089340",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "AMINO ACID 80%",
    "hsn": "38089340",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "AMINO ACID (GR)",
    "hsn": "31010099",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "AMINO PEPTIDE MIXTURE LOOSE",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "AMINO SHINY BALL (BS) BLACK",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "AMMONIUM SULPHATE",
    "hsn": "31022100",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ANIMAL REPELLANT-BGB",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ANIMAL REPELLANT-NM",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "BEEJ RAKSHAK LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "BHAGAM BHAG- (L) LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "BHAGAMBHAG LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "BHIMA LIQ. LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "BIO M 45-LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "BIO STIMULANT (ADHUNIK)",
    "hsn": "310100",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "BIOSTIMULANT (VK)",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "B-NAPUS LOOSE (BRASSINOLIDE)",
    "hsn": "38089340",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "BORON 20% POWDER",
    "hsn": "28401900",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "DA-6",
    "hsn": "29211990",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "FERROUS SULPHATE",
    "hsn": "28332910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "FLOWERING ENHANCER (MI)",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "FLOWERING STIMULANT (MI)",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "FUNGI PLUS LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "FUNGICIDE LIQ LOOSE (VL)",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "FUNGICIDE POWDER LOOSE (FNG PLUS)",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "HERBAL EXTRACT",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "HUMIC ACID LOOSE",
    "hsn": "31051090",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "JAPAN JET LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "LACTOSE",
    "hsn": "17021990",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "MAGNESIUM EDTA",
    "hsn": "28332990",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "MAGNESIUM SULPHATE",
    "hsn": "28332100",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "MAHARATHI LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "MITEWIN LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "MONO-TEJ LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "MUNDAMAR LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "NEEM OIL",
    "hsn": "15151990",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "NEEMOX LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "NIL MASTER LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ORGANIC CARBON POWDER",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ORGANIC FUNGICIDE LIQ (ORG.FUNGI)",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ORGANIC GRANULES",
    "hsn": "31010099",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ORGANIC MANURE GRANULATED",
    "hsn": "31010099",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "ORGI-FUNGU",
    "hsn": "31010099",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT BOOSTER (SG)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT BOOSTER (VK)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT BOOSTER SG (ZZ)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT BOOSTER SG LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT DISEASE GUARD (VL)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT DISEASES GAURD (FNG PLUS)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT GROWTH PROMOTER LOOSE",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT HEALTH PROTECTOR (VK)",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT HOOPER GUARD (BHI LIQ.)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT HOOPER GUARD (BHI POWDER)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT HOPPER GUARD (BPH PLUS)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT LARVA GAURD DK LOOSE( DK EC)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT LARVA GAURD DK LOOSE( DK SC)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT LARVA GUARD (KH)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT LARVA GUARD DK EC",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT LARVA GUARD DK EC LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT LARVA GUARD KH",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT MITE  GAURD (MW)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT PEST GAURD (SU)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT PROTECTOR BHI LOOSE (BH)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT PROTECTOR BPH LOOSE ( BPH LIQUID)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT PROTECTOR BPH LOOSE (BPH POWDER)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT PROTECTOR DK LOOSE (DK EC)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT PROTECTOR DK LOOSE (DK SC)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT PROTECTOR KH LOOSE (KH)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT PROTECTOR MV LOOSE (MW)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT PROTECTOR SH LOOSE (SH)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT PROTECTOR SU LOOSE (SU)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT PROTECTOR VN LOOSE (VN)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT PROTECTOR SF",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT THRIPS GAURD (SH)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT THRIPS GUARD (V)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "PLANT TOTAL GUARD (BHI)",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "POTASSIUM FULVATE",
    "hsn": "38089340",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SEA WEED EXTRACT (VB)",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SEA WEED EXTRACT DIAMOND LOOSE (LTR)",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SEA WEED EXTRACT LIQUID",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SEA WEED EXTRACT NORMAL(VK)",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SEA WEED EXTRACT POWDER",
    "hsn": "31010099",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SEA WEED GEL",
    "hsn": "31010099",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SEAWEED TABLETS",
    "hsn": "",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SIGNATIC POWER LOOSE",
    "hsn": "38089910",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SIKKO BIO NPK",
    "hsn": "31010099",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SIKKO BIO POTAS",
    "hsn": "31010099",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SILICA",
    "hsn": "38249025",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SILICON SPREADER",
    "hsn": "340211",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "SODIUM SULPHATE",
    "hsn": "28331990",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  },
  {
    "name": "WHITE POWDER DOLOMITE",
    "hsn": "25181000",
    "category": "Pesticides",
    "unit": "kg",
    "price": 0
  }
];

async function uploadProducts() {
  const collectionRef = db.collection("products");
  const batchSize = 500; // Firestore batch limit
  let uploaded = 0;

  for (let i = 0; i < products.length; i += batchSize) {
    const batch = db.batch();
    const chunk = products.slice(i, i + batchSize);

    chunk.forEach((product) => {
      const docRef = collectionRef.doc(); // auto-generate ID
      batch.set(docRef, {
        ...product,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });

    await batch.commit();
    uploaded += chunk.length;
    console.log(`✅ Uploaded ${uploaded}/${products.length} products`);
  }

  console.log("🎉 All products uploaded successfully!");
  process.exit(0);
}

uploadProducts().catch((err) => {
  console.error("❌ Error:", err);
  process.exit(1);
});
