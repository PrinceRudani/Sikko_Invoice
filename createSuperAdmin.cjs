const admin = require("firebase-admin");

if (!process.argv.includes("--confirm-create-super-admin")) {
  console.error("Refusing to create or promote a Super Admin.");
  console.error("Run: npm run create:super-admin -- --confirm-create-super-admin");
  process.exit(1);
}

const email = process.env.SUPER_ADMIN_EMAIL;
const password = process.env.SUPER_ADMIN_PASSWORD;
const name = process.env.SUPER_ADMIN_NAME || "Super Admin";
const empId = process.env.SUPER_ADMIN_EMP_ID || "";

if (!email || !password) {
  console.error("Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD before running the script.");
  process.exit(1);
}

const serviceAccount = require(process.env.FIREBASE_SERVICE_ACCOUNT || "./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const auth = admin.auth();
const db = admin.firestore();

async function main() {
  let authUser;

  try {
    authUser = await auth.getUserByEmail(email);
    console.log(`Using existing Auth user: ${authUser.uid}`);
  } catch (error) {
    if (error.code !== "auth/user-not-found") throw error;
    authUser = await auth.createUser({ email, password, displayName: name });
    console.log(`Created Auth user: ${authUser.uid}`);
  }

  await db.collection("users").doc(authUser.uid).set({
    name,
    email,
    empId,
    role: "super_admin",
    admin_id: authUser.uid,
    team_id: authUser.uid,
    status: "active",
    updatedAt: new Date().toISOString(),
  }, { merge: true });

  console.log(`Super Admin is ready: ${email}`);
}

main().catch((error) => {
  console.error("Super Admin creation failed:", error);
  process.exitCode = 1;
});