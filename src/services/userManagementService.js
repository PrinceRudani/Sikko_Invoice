// src/services/userManagementService.js
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
} from "firebase/firestore";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
} from "firebase/auth";
import { db, auth, userManagementAuth } from "../firebase";
import { ROLES, isSuperAdmin } from "../utils/rolePermissions";

/**
 * Get all users from Firestore (admin only)
 */
export async function getAllUsers(currentUser) {
  try {
    const usersRef = collection(db, "users");
    const usersQuery = isSuperAdmin(currentUser)
      ? usersRef
      : query(usersRef, where("admin_id", "==", currentUser?.admin_id));
    const querySnapshot = await getDocs(usersQuery);
    const users = [];
    querySnapshot.forEach((doc) => {
      users.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    return { success: true, data: users };
  } catch (err) {
    console.error("Error fetching users:", err);
    return { success: false, message: err.message };
  }
}

/**
 * Get user by ID
 */
export async function getUserById(userId) {
  try {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      return { success: true, data: { id: userSnap.id, ...userSnap.data() } };
    }
    return { success: false, message: "User not found" };
  } catch (err) {
    console.error("Error fetching user:", err);
    return { success: false, message: err.message };
  }
}

/**
 * Create a new user (admin only)
 * @param {string} name - User full name
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {string} role - User role (accounts or sales)
 * @param {string} empId - Employee ID
 * @param {string} department - Department
 * @param {string} position - Position/Job Title
 */
export async function createUserAccount(
  name,
  email,
  password,
  role = ROLES.SALES,
  empId = "",
  department = "",
  position = ""
) {
  try {
    const creator = auth.currentUser;
    if (!creator) {
      return { success: false, message: "You must be signed in as an administrator" };
    }
    const creatorSnap = await getDoc(doc(db, "users", creator.uid));
    const creatorData = creatorSnap.exists() ? creatorSnap.data() : {};
    const creatorIsSuperAdmin = creatorData.role === ROLES.SUPER_ADMIN;

    if (role === ROLES.ADMIN && !creatorIsSuperAdmin) {
      return { success: false, message: "Cannot create admin users" };
    }

    const validRoles = creatorIsSuperAdmin
      ? [ROLES.ADMIN, ROLES.ACCOUNTANT, ROLES.SALES]
      : [ROLES.ACCOUNTANT, ROLES.SALES];
    const assignedRole = validRoles.includes(role) ? role : ROLES.SALES;

    // Create Firebase Auth user
    const result = await createUserWithEmailAndPassword(userManagementAuth, email, password);
    const userId = result.user.uid;
    await userManagementAuth.signOut();
    const adminId = assignedRole === ROLES.ADMIN || assignedRole === ROLES.SUPER_ADMIN
      ? userId
      : creatorData.admin_id || creator.uid;
    const teamId = assignedRole === ROLES.ADMIN || assignedRole === ROLES.SUPER_ADMIN
      ? userId
      : creatorData.team_id || creator.uid;

    // Create user document in Firestore
    await setDoc(doc(db, "users", userId), {
      name,
      email,
      role: assignedRole,
      admin_id: adminId,
      team_id: teamId,
      empId: empId || "",
      department: department || "",
      position: position || "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdByAdmin: true,
      status: "active",
    });

    return { success: true, data: { id: userId, email, name, role: assignedRole, admin_id: adminId, team_id: teamId } };
  } catch (err) {
    await userManagementAuth.signOut().catch(() => {});
    console.error("Error creating user:", err);
    return { success: false, message: err.message };
  }
}

/**
 * Update user details (admin only)
 * Cannot change role to ADMIN
 */
export async function updateUserAccount(userId, updates) {
  try {
    const currentUserSnap = auth.currentUser && await getDoc(doc(db, "users", auth.currentUser.uid));
    const currentIsSuperAdmin = currentUserSnap?.exists() && currentUserSnap.data().role === ROLES.SUPER_ADMIN;
    // Prevent changing role to ADMIN
    if (updates.role === ROLES.ADMIN && !currentIsSuperAdmin) {
      return { success: false, message: "Cannot assign admin role" };
    }

    const userRef = doc(db, "users", userId);
    const updateData = {
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await updateDoc(userRef, updateData);
    return { success: true };
  } catch (err) {
    console.error("Error updating user:", err);
    return { success: false, message: err.message };
  }
}

/**
 * Delete a user account (admin only)
 * This will delete both Firebase Auth and Firestore document
 */
export async function deleteUserAccount(userId) {
  try {
    const currentUserSnap = auth.currentUser && await getDoc(doc(db, "users", auth.currentUser.uid));
    const currentIsSuperAdmin = currentUserSnap?.exists() && currentUserSnap.data().role === ROLES.SUPER_ADMIN;
    // Get user data first to ensure it exists
    const userSnap = await getDoc(doc(db, "users", userId));
    if (!userSnap.exists()) {
      return { success: false, message: "User not found" };
    }

    // Prevent deleting admin users
    if (userSnap.data().role === ROLES.ADMIN && !currentIsSuperAdmin) {
      return { success: false, message: "Cannot delete admin users" };
    }

    // Delete Firestore document
    await deleteDoc(doc(db, "users", userId));

    // Note: Deleting Firebase Auth user requires that user to be the currently logged in user
    // or requires admin SDK. For web, we're just deleting the Firestore document
    // to maintain user records and prevent orphaned auth accounts.
    // In a production app, use Cloud Functions to delete auth users.

    return { success: true };
  } catch (err) {
    console.error("Error deleting user:", err);
    return { success: false, message: err.message };
  }
}

/**
 * Update user role
 */
export async function updateUserRole(userId, newRole) {
  try {
    const currentUserSnap = auth.currentUser && await getDoc(doc(db, "users", auth.currentUser.uid));
    const currentIsSuperAdmin = currentUserSnap?.exists() && currentUserSnap.data().role === ROLES.SUPER_ADMIN;
    // Prevent role changes to ADMIN
    if (newRole === ROLES.ADMIN && !currentIsSuperAdmin) {
      return { success: false, message: "Cannot assign admin role" };
    }

    const validRoles = currentIsSuperAdmin
      ? [ROLES.ADMIN, ROLES.ACCOUNTANT, ROLES.SALES, ROLES.SUPER_ADMIN]
      : [ROLES.ACCOUNTANT, ROLES.SALES];
    if (!validRoles.includes(newRole)) {
      return { success: false, message: "Invalid role" };
    }

    const userRef = doc(db, "users", userId);
    const roleUpdate = {
      role: newRole,
      updatedAt: new Date().toISOString(),
    };
    if (newRole === ROLES.ADMIN || newRole === ROLES.SUPER_ADMIN) {
      roleUpdate.admin_id = userId;
      roleUpdate.team_id = userId;
    }
    await updateDoc(userRef, roleUpdate);

    return { success: true };
  } catch (err) {
    console.error("Error updating user role:", err);
    return { success: false, message: err.message };
  }
}

/**
 * Get users by role
 */
export async function getUsersByRole(role, currentUser) {
  try {
    const usersRef = collection(db, "users");
    const q = isSuperAdmin(currentUser)
      ? query(usersRef, where("role", "==", role))
      : query(usersRef, where("role", "==", role), where("admin_id", "==", currentUser?.admin_id));
    const querySnapshot = await getDocs(q);
    const users = [];
    querySnapshot.forEach((doc) => {
      users.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    return { success: true, data: users };
  } catch (err) {
    console.error("Error fetching users by role:", err);
    return { success: false, message: err.message };
  }
}

/**
 * Deactivate/activate user
 */
export async function toggleUserStatus(userId, active) {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      status: active ? "active" : "inactive",
      updatedAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (err) {
    console.error("Error updating user status:", err);
    return { success: false, message: err.message };
  }
}
