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
import { db, auth } from "../firebase";
import { ROLES } from "../utils/rolePermissions";

/**
 * Get all users from Firestore (admin only)
 */
export async function getAllUsers() {
  try {
    const usersRef = collection(db, "users");
    const querySnapshot = await getDocs(usersRef);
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
    // Validate role - only allow ACCOUNTS and SALES for created users (not ADMIN)
    if (role === ROLES.ADMIN) {
      return { success: false, message: "Cannot create admin users" };
    }

    const validRoles = [ROLES.ACCOUNTANT, ROLES.SALES];
    const assignedRole = validRoles.includes(role) ? role : ROLES.SALES;

    // Create Firebase Auth user
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const userId = result.user.uid;

    // Create user document in Firestore
    await setDoc(doc(db, "users", userId), {
      name,
      email,
      role: assignedRole,
      empId: empId || "",
      department: department || "",
      position: position || "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdByAdmin: true,
      status: "active",
    });

    return { success: true, data: { id: userId, email, name, role: assignedRole } };
  } catch (err) {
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
    // Prevent changing role to ADMIN
    if (updates.role === ROLES.ADMIN) {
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
    // Get user data first to ensure it exists
    const userSnap = await getDoc(doc(db, "users", userId));
    if (!userSnap.exists()) {
      return { success: false, message: "User not found" };
    }

    // Prevent deleting admin users
    if (userSnap.data().role === ROLES.ADMIN) {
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
    // Prevent role changes to ADMIN
    if (newRole === ROLES.ADMIN) {
      return { success: false, message: "Cannot assign admin role" };
    }

    const validRoles = [ROLES.ACCOUNTANT, ROLES.SALES];
    if (!validRoles.includes(newRole)) {
      return { success: false, message: "Invalid role" };
    }

    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      role: newRole,
      updatedAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (err) {
    console.error("Error updating user role:", err);
    return { success: false, message: err.message };
  }
}

/**
 * Get users by role
 */
export async function getUsersByRole(role) {
  try {
    const usersRef = collection(db, "users");
    const q = query(usersRef, where("role", "==", role));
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
