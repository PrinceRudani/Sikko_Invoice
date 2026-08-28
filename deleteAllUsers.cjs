const admin = require("firebase-admin");

if (!process.argv.includes("--confirm-delete-all-users")) {
  console.error("Refusing to delete users.");
  console.error("Run: npm run delete:users -- --confirm-delete-all-users");
  process.exit(1);
}

const serviceAccount = require(process.env.FIREBASE_SERVICE_ACCOUNT || "./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const auth = admin.auth();
const db = admin.firestore();

async function listAllAuthUsers() {
  const users = [];
  let pageToken;

  do {
    const result = await auth.listUsers(1000, pageToken);
    users.push(...result.users);
    pageToken = result.pageToken;
  } while (pageToken);

  return users;
}

async function deleteFirestoreUserDocuments() {
  const snapshot = await db.collection("users").get();
  let deleted = 0;

  for (let index = 0; index < snapshot.docs.length; index += 500) {
    const batch = db.batch();
    snapshot.docs.slice(index, index + 500).forEach((userDocument) => {
      batch.delete(userDocument.ref);
    });
    await batch.commit();
    deleted += Math.min(500, snapshot.docs.length - index);
  }

  return deleted;
}

async function main() {
  console.log(`Deleting users from Firebase project: ${serviceAccount.project_id}`);
  console.log("Business data such as invoices, customers, and products will not be deleted.");

  const authUsers = await listAllAuthUsers();
  let authDeleted = 0;

  for (let index = 0; index < authUsers.length; index += 1000) {
    const result = await auth.deleteUsers(authUsers.slice(index, index + 1000).map((user) => user.uid));
    authDeleted += result.successCount;
    if (result.errors.length > 0) {
      console.error(`Failed to delete ${result.errors.length} Auth users in one batch.`);
      result.errors.forEach((error) => console.error(error.error?.message || error));
    }
  }

  const firestoreDeleted = await deleteFirestoreUserDocuments();
  console.log(`Deleted ${authDeleted} Firebase Auth users.`);
  console.log(`Deleted ${firestoreDeleted} Firestore /users documents.`);
}

main().catch((error) => {
  console.error("User deletion failed:", error);
  process.exitCode = 1;
});