import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const serviceAccount = require("./serviceAccountKey.json");

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

const vendors = [
  {
    "name": "AGRI LIFE INDUSTRIES AM",
    "address": "B-509 SHALIN SQUARE ,NR HATIJAN CIRCLE, HATHIJAN, ,AHMEDABAD 382445",
    "employeeName": "BP",
    "gstin": "24AKOPM3527E3Z6",
    "phone": "9825089664",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "AMBACHEM INDUSTRIES - VADODARA",
    "address": "272 GIDC EXTENSION, MAKARPURA IND ESTATE ,VADODARA -390010",
    "employeeName": "BP",
    "gstin": "24AAAFA3378B1Z1",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "AMIGO CROP SCIENCE PVT LTD-GJ",
    "address": "46 BHAGWAN ETATE, PROPERTY NO 1671, NR KANKUBA HALL,ASLALI ,AHMEDABAD",
    "employeeName": "BP",
    "gstin": "24AAZCA3487F1Z8",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "AMIGO CROP SCIENCE PVT LTD-NEW DELHI",
    "address": "KHASRA NO-36/14 FRONT HALL PORTION MUNDKA VILLAGE, MUNDKA UDHYOG NAGAR MUNDKA, NEW DELHI -07",
    "employeeName": "BP",
    "gstin": "07AAZCA3487F1Z4",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "AMISH CROP SCIENCES PVT LTD - DELHI",
    "address": "1ST FLOOR, 102 ARADHANA BHAWAN, E-2/4, NANIWALA COMMERCIAL COMPLEX, AZADPUR, NEW DELHI",
    "employeeName": "BP",
    "gstin": "07AAMCA3419J1ZK",
    "phone": "9643808740",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "APOLLO CROPSCIENCE PVT LTD - GJ",
    "address": "R.S.60 VILLAGE ZEKADA, TAL BAVLA ,DIST-AHMEDABAD",
    "employeeName": "BP",
    "gstin": "24AATCA3086G1ZH",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "ARISE CROP GUARD - IYAVA",
    "address": "PLOT NO 20/B SURVEY NO 250/A, SANAND VIRAMGAM ROAD, VASNA IYAVA ,CITY-AHMEDABAD",
    "employeeName": "BP",
    "gstin": "24ACFFA2517H1ZT",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "ASCENT CROP SCIENCE - VERAVAL",
    "address": "SIDC ROAD, SURVEY NO 135/4, NEAR PRIMOTECH IND., VERAVAL(SHAPAR) ,DIST-RAJKOT",
    "employeeName": "BP",
    "gstin": "24AAHFP2220J1ZJ",
    "phone": "9974952013",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "BIOS CROPCARE PVT LTD",
    "address": "PLOT NO-D-2, CH-128, DAHEJ INDUSTRIEAL ESTATE, DAHEJ,CITY-BHARUCH",
    "employeeName": "BP",
    "gstin": "24AAFCB3913K1ZT",
    "phone": "9687511211",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "COCREATE GLOBAL TECHNOLOGIES PVT LTD",
    "address": "2ND FLOOR 445, 17TH CROSS ROAD SEC-4, HSR LAYOT ,CITY -BANGLORE ,STATE-KARNATAKA",
    "employeeName": "BP",
    "gstin": "29AALCC3311J1ZM",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "DAGA CROP CARE PVT LTD",
    "address": "B/506, GANESH PLAZA, OPP NAVRAGPURA BUS STAND, NAVRANGPURA,CITY : AHMEDABAD",
    "employeeName": "BP",
    "gstin": "24AADCD9710A1Z7",
    "phone": "9910194247",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "DHANUKA AGRITECH LIMITED - GJ",
    "address": "A-1/A-B AJANTA IND ESTATE, SANAND VIRAMGAM HIGHWAY, VASNA IYAVA ,AHMEDABAD ,PIN CODE-382170",
    "employeeName": "BP",
    "gstin": "24AAACD0105G1ZJ",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "DHARMAJ CROP GUARD LTD.",
    "address": "PLOT NO-408-409 KERALA GIDC ESTATE, BAVLA, AHMEDABAD 382210",
    "employeeName": "BP",
    "gstin": "24AAFCD2307P1ZN",
    "phone": "9909925680",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "DROSERA INTERNATIONAL PVT LTD- DELHI",
    "address": "PLOT NO-275, GROUND FLOOR POCKET-4, DSIDC BAWANA, NORTH WEST DELHI, DELHI - 110079",
    "employeeName": "BP",
    "gstin": "07AAFCD0986N1Z6",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "EARTHGRO IMPEX SOLUTIONS SARKHEJ",
    "address": "A-411 SIGNATURE 2 SANAND SARKHEJ ROAD, SARKHEJ AHMEDABAD SARKHEJ, SARKHEJ AHMEDABAD -382210",
    "employeeName": "BP",
    "gstin": "24AALFE6177B1ZJ",
    "phone": "9023283636",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "ERA FORMULATION",
    "address": "MEHSANA 382715",
    "employeeName": "BP",
    "gstin": "24AAEFE8358F1ZF",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "GHARDA CHEMICALS LTD-",
    "address": "GHARDA HOUSE, 48, HILL ROAD, BANDRA-(W), MUMBAI MAHARASTRA",
    "employeeName": "BP",
    "gstin": "27AAACG1255E1Z1",
    "phone": "9819391774",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "GUJARAT INSECTICIDES LIMITED",
    "address": "PLOT NO-805/806  ANKLESHWAR, State: Gujarat",
    "employeeName": "BP",
    "gstin": "24AAACG8436D1ZW",
    "phone": "02646-222271",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "GURU CORPORATION",
    "address": "15,S.K.TILES ESTATE,, NR.RELIEF HOTEL,, SARKHEJ,AHMEDABAD-382210, AHMEDABAD - 382210",
    "employeeName": "BP",
    "gstin": "24AIOPD3758L1ZX",
    "phone": "9687691736",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "HEMANI INDUSTRIES LIMITED",
    "address": "UNIT-III PLOT NO CH-05 G.I.D.C, INDUSTRIAL ESTATE ,DAHEJ ,DIST-BHARUCH DAHEJ,  393021",
    "employeeName": "BP",
    "gstin": "24AAACH1117Q1ZO",
    "phone": "9987787938",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "HERANBA INDUSTRIES LTD",
    "address": "PLOT NO A2-2214/15, PHASE III, VALSAD, VAPI",
    "employeeName": "BP",
    "gstin": "24AAACH3787Q1Z0",
    "phone": "9619820258",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "HIND AGROW CARE - MUNDKA, DELHI",
    "address": "KHASRA NO. 36/14,, NR. KRISHNA DHARAM KATAN, MUNDKA UDHYOG NAGAR, MUNDKA DELHI -110641",
    "employeeName": "BP",
    "gstin": "07AAJFH2939Q1ZP",
    "phone": "9711455353",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "INDIA PESTICIDES LTD",
    "address": "OFF-56, ARYAN BUNGLOWS, B/H ANNAPURNA, HOTEL, MEHEMDABAD ROAD, JASODANAGAR, AHMEDABAD",
    "employeeName": "BP",
    "gstin": "24AAACI3591D1ZW",
    "phone": "9909508058",
    "contactPerson": "MR.R.K.PATERIA",
    "type": "supplier"
  },
  {
    "name": "INDO AMINES LTD-SAVLI BARODA",
    "address": "BLOCK NO-1723, VILLAGE-TUNDAV, TA-SAVLI BARODA, VADODARA 391775",
    "employeeName": "BP",
    "gstin": "24AAACI1374A1Z9",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "KUNDAN PESTICHEMPVT LTD.",
    "address": "PLOT NO-3730-31-32,  PHASE-IV, GIDC VATAV, VATVA ,AHMEDABAD",
    "employeeName": "BP",
    "gstin": "24AABCK2208E1Z7",
    "phone": "9825801525",
    "contactPerson": "KAMLESH PATEL",
    "type": "supplier"
  },
  {
    "name": "MAHAMAYA PAINTS & CHEMICALS",
    "address": "DELHI - MEERUT ROAD VILL UKHLARSI,, NEAR ICICI BANK, MURUDNAGAR DIST GHAZIABAD UP -11033",
    "employeeName": "BP",
    "gstin": "09AARPG6620M1Z7",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "MARUTI LABORATORY - SANAND AHM",
    "address": "33 AJANTA IND. ESTATE, VASNA IYAVA ROAD, SANAND,AHMEDABAD",
    "employeeName": "BP",
    "gstin": "24AACFM7712M1Z6",
    "phone": "9687691736",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "MEGHMANI INDUSTRIES LIMITED",
    "address": "BLOC NO.401, VILLAGE:CHARODA, TA:SANAND, AHMEDABAD",
    "employeeName": "BP",
    "gstin": "24AABCM0535G1ZZ",
    "phone": "7433966028",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "REGEN BIOTECH - IYAVA",
    "address": "196 PAIKI 1, PLOT NO 61-62, MAHALAXMI ESTATE, VASNA IYAVA ,AHMEDABAD 382110",
    "employeeName": "BP",
    "gstin": "24ABCFR8932K1ZV",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "SARVAVA AGRITEK PVT LTD - GJ",
    "address": "PLOT NO 132, HIMSON COMPOUND, OPP LUPIN GATE 1 ANKLESHWAR",
    "employeeName": "BP",
    "gstin": "24AATCS6979C1ZR",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "SHREE CHEM INDIA - DELHI",
    "address": "204 II FLR USHA KIRAN BUILDING, COMM.COMPLEX, AZADPUR,DELHI -33",
    "employeeName": "BP",
    "gstin": "07AUSPC8705A1ZS",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "SPECTRUM EITHERS LTD",
    "address": "GAT NO 367, RASEGAON VILLAGE, NASHIK-PETH ROAD, DINDORI, DIST-NASHIK ,NASHIK -422201",
    "employeeName": "BP",
    "gstin": "27AAECS0266M1Z3",
    "phone": "8484990866",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "SUNRISE CROP (INDIA) -GJ",
    "address": "A-1004 TITANIUM BUSINESS PARK, NR CORPORATE ROAD, MAKARBA,AHMEDABAD",
    "employeeName": "BP",
    "gstin": "24AJHPK8012A1ZT",
    "phone": "9871942840",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "UPL SUSTAINABLE AGRI SOLUTIONS LIMITED -GJ",
    "address": "SHED NO 2 GD FLR, B NO 505, JANGALKHATA RD,, ASLALI ,AHMEDABAD 382427",
    "employeeName": "BP",
    "gstin": "24AABCO3982H1ZE",
    "phone": "9819151652",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "VIMAL CROP CARE PVT LTD",
    "address": "PLOT NO-175/6, PHASE-1.G.I.D.C, NARODA, AHMEDABAD, AHMEDABAD",
    "employeeName": "BP",
    "gstin": "24AABCV0628F1ZQ",
    "phone": "8511174813",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "WILLOWOOD CHEMICALS LTD-MANJUSR",
    "address": "BLOK NO-69/P,VILLAGE MANJUSAR, TA-SAVLI- DIST-VADODARA, MANJUSAR",
    "employeeName": "BP",
    "gstin": "24AAECS0957K1Z7",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "TREXIL CHEMICAL INDUSTRIES",
    "address": "PLOT NO.: C-1-B-424, OPP.NAVDEEP CHMICALS PVT.LTD.GIDC ESTATE, ANKLESHWAR, DIST-BHARUCH ,GUJARAT",
    "employeeName": "MP",
    "gstin": "24AABFT3477D1ZD",
    "phone": "7984434487",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "AGFERM INNOVATIONS PVT LTD",
    "address": "PLOT NO-28 A, KIADB INDUSTRIAL AREA, BANGLORE RURAL ,HOSKOTE-562114",
    "employeeName": "KP",
    "gstin": "29AASCA3409Q1ZW",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "AGRIMYCIL BIOSCIENCE PVT LTD",
    "address": "6,KRUTI PARK SHOOPING CENTRE, OPP MAHAVIR NAGAR CHAVDAPURA JITODIYA ROAD, JITODIA ROAD ANAND 388001",
    "employeeName": "JMK",
    "gstin": "24AANCA1924D1Z2",
    "phone": "9825647247",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "CROPEX LIMITED",
    "address": "NO-83 TALAKAVERI LAYOUT, BASAVANAGAR, MARATHAHALLI - 560037",
    "employeeName": "KP",
    "gstin": "29AAECC4673L1Z6",
    "phone": "9663709237",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "DANTIWADA UNIVERSAL SEEDS",
    "address": "PLOT NO-23, AMBIKA INDUSTRIAL ESTATE, NR SUPER ATTA FLOOR FACTORY, AT-IYAVA, SANAND-VIRAMGAM HIGHWAY ,AHMEDABAD",
    "employeeName": "JMK",
    "gstin": "",
    "phone": "",
    "contactPerson": "PANKAJBHAI",
    "type": "supplier"
  },
  {
    "name": "GOLDEN ERA INDUSTRIES PVT LTD",
    "address": "3604-3606, GIDC. SACHIN, SURAT",
    "employeeName": "JMK",
    "gstin": "24AAECG4073G1ZT",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "GREENLAND BIO SCIENCE PVT LTD - VADODARA",
    "address": "SURVEY NO.627/1 PART-II, PADRA JAMBUSAR HIGHWAY, AT-VADU, TA-HALOL ,HALOL ,DIST-VADODARA 391440",
    "employeeName": "JMK",
    "gstin": "24AAICG3368A1ZX",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "GROWRICH AGROTECH INDIA PVT LTD",
    "address": "326 VIKRAM TOWER, 325,326, 2ND FLOOR, SAPNA-SANGITA ROAD, INDORE ,MADHYAPRADESH",
    "employeeName": "JMK",
    "gstin": "23AAGCG0445G1Z1",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "INDRA SEEDS PVT LTD AHMEDABAD",
    "address": "309 CIRCLE-P COMPALX, VEJAPUR, AHMEDABAD 380054",
    "employeeName": "JMK",
    "gstin": "24AACCI2775D1ZU",
    "phone": "9099099121",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "MEHTA CHEMICALS",
    "address": "42,MABNORATH IND ESTATE, SARASPPUR, AHMEDABAD 380018",
    "employeeName": "JMK",
    "gstin": "24ACXPM4681L1ZS",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "MOXEN AGRI INDIA PRIVATE LIMITED DEHGAM",
    "address": "BLOCK NO 862 PLOT NO-13, SARDAR INDUSTRIAL PARK-2 VEHLAL GAM,, DEHGAM AHMEDABAD 382330",
    "employeeName": "MP",
    "gstin": "24AAQCM2387P1ZN",
    "phone": "9725601369",
    "contactPerson": "MR.DINESHBHAI",
    "type": "supplier"
  },
  {
    "name": "NARMADA SAGAR AGRI SEEDS (P) LTD-HIMATNAGAR",
    "address": "45/46, GIDC, MOTIPURA, HIMATNAGAR 383001",
    "employeeName": "MP",
    "gstin": "",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "NEXUS AGRO INDUSTRIES",
    "address": "B-203 SIGNATURE 2, SARKHEJ SANAND CHOKADI ,AHMEDABAD",
    "employeeName": "KP",
    "gstin": "24AATFN0758M1ZO",
    "phone": "9512017772",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "PROTECTIVE MICROBES LLP -(PS)- SARKHEJ",
    "address": "111 S K TILES ESTATE, SANAND SARKHEJ ROAD ,AHMEDABAD",
    "employeeName": "KP",
    "gstin": "24AAYFP5898H1Z9",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "REDOX INDUSTRIES LTD-AHMEDABAD-(PS)",
    "address": "PLOT NO -64,MAHALAXMI INDUTRIAL ESTATE ,OPP.R.B.POLYMERS,SANAND VIRAMGAM HIGHWAY, IYAVA,SANAND,AHMEDABAD",
    "employeeName": "KP",
    "gstin": "24AADCR9406M1Z3",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "SENTOP AGRO INDUSTRIES LTD",
    "address": "A-202 SIGHNATURE 2 BUILDING,, SARKHEJ CROSS ROAD,, OPPOSITE SABAR CROSS WAY SARKHEJ AHMEDABAD 382210",
    "employeeName": "KP",
    "gstin": "24ABMCS3592H1ZZ",
    "phone": "9978257835",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "SATHYAM KISSAN CARE - MADURAI",
    "address": "1/69,KAMATCHIPURAM PIRIVU, MELIKKAI MAIN ROAD, MELAMATHUR, MADURAI-62502",
    "employeeName": "KP",
    "gstin": "33ACTFS6941H1ZM",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "ADITYA MICRODYNAMIC - BAREJA",
    "address": "4-ADITYA COMPLEX, BAREJA ,AHMEDABAD 382425",
    "employeeName": "MP",
    "gstin": "24ACSPP9613Q1ZM",
    "phone": "9898534073",
    "contactPerson": "MR.JAYDEVBHAI",
    "type": "supplier"
  },
  {
    "name": "AMBIC ORGANIC PVT LTD",
    "address": "A 711 SIDDHI VINAYAKK TOWER, NR KATARIA ARCADE, MAKARBA ,AHMEDABAD",
    "employeeName": "MP",
    "gstin": "24AAWCA7011J1ZI",
    "phone": "9825787268",
    "contactPerson": "PARESHBHAI",
    "type": "supplier"
  },
  {
    "name": "CHARBHUJA AGROCHEM PVT LTD - DHANOT",
    "address": "PLOT NO 162 KADI ROAD, DHANOT TA KALOL, DIST GANDHINAGAR",
    "employeeName": "MP",
    "gstin": "24AAACC4760C1Z7",
    "phone": "9978735353",
    "contactPerson": "NIMESHBHAI",
    "type": "supplier"
  },
  {
    "name": "EVEREST FERTI & CHEMICALS PVT LTD",
    "address": "AT- VERAVAL ,GUJARAT",
    "employeeName": "MP",
    "gstin": "24AAACE4671L1ZK",
    "phone": "9825077201",
    "contactPerson": "RENISHBHAI",
    "type": "supplier"
  },
  {
    "name": "HOLLIS CROP SCIENCE PVT LTD",
    "address": "BLOCK NO-4/A TIRUPATI ESTATE, ASLALI BYE PASS, ASLALI, AHMEDABAD 382437",
    "employeeName": "MP",
    "gstin": "24AAECH0636A1ZB",
    "phone": "9978910618",
    "contactPerson": "GAMISAHEB",
    "type": "supplier"
  },
  {
    "name": "J K FERTILIZERS - ADAS, ANAND",
    "address": "N.H. NO -8 NR.ADAS BUS STAND, AT ADAS, TA & DIST-ANAND,PIN CODE 388305",
    "employeeName": "MP",
    "gstin": "24AAFFJ7079K1ZY",
    "phone": "9712933610, 9825045894",
    "contactPerson": "BHARATBHAI",
    "type": "supplier"
  },
  {
    "name": "OASIS LIMITED",
    "address": "8, UMA INDUSTRIAL ESTATE, SANAND VIRAMGAM HIGHWAY, IYAVA- VASNA- DIST-AHMEDABAD 380170",
    "employeeName": "MP",
    "gstin": "24AABCO0688A1ZV",
    "phone": "9638400400",
    "contactPerson": "UMESHBHAI",
    "type": "supplier"
  },
  {
    "name": "PARADISE AGRO INDUSTRIES",
    "address": "PLOT NO-2202/2203/2334/2335, NR SAKATA INX, GIDC PANOLI, TA- ANKLESHWAR,  PANOLI",
    "employeeName": "MP",
    "gstin": "24AANFP4704H1Z9",
    "phone": "9727723751",
    "contactPerson": "SANJAY TANTI",
    "type": "supplier"
  },
  {
    "name": "PRASHANT AGRI SERVICE - BHARUCH",
    "address": "PLOT NO B-3123, PHASE-III, PANOLI, ANKLESHWAR",
    "employeeName": "MP",
    "gstin": "24AANFP6335L1ZT",
    "phone": "",
    "contactPerson": "",
    "type": "supplier"
  },
  {
    "name": "VR INDUSTRIES-SHAYAMAL CROSS ROAD-A'BAD",
    "address": "A-1212 UNICUS,SHYAMAL, OPP ICONIC , SHAYAMAL CROSS ROAD, AHMEDABAD",
    "employeeName": "MP",
    "gstin": "24AASFV9648K1Z6",
    "phone": "7490830135",
    "contactPerson": "VANSHIKABEN",
    "type": "supplier"
  }
];

async function uploadVendors() {
  const collectionRef = db.collection("vendors");
  const batchSize = 500;
  let uploaded = 0;

  for (let i = 0; i < vendors.length; i += batchSize) {
    const batch = db.batch();
    const chunk = vendors.slice(i, i + batchSize);

    chunk.forEach((vendor) => {
      const docRef = collectionRef.doc();
      batch.set(docRef, {
        ...vendor,
        createdAt: new Date().toISOString(),
      });
    });

    await batch.commit();
    uploaded += chunk.length;
    console.log(`✅ Uploaded ${uploaded}/${vendors.length} vendors`);
  }

  console.log(`🎉 All ${vendors.length} vendors uploaded successfully!`);
  process.exit(0);
}

uploadVendors().catch((err) => {
  console.error("❌ Error:", err);
  process.exit(1);
});
